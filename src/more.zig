//! "More techno": a second track built from the same parts as some.zig
//! (phasor, envelope, saw6f, delay), plus noise for hi-hats and a clap.
//! Faster, with a rolling bass and minor 7th chord stabs over a 4-bar
//! progression.

const std = @import("std");
const dsp = @import("dsp.zig");

const phasor = dsp.phasor;
const envelope = dsp.envelope;
const saw6f = dsp.saw6f;
const two_pi = dsp.two_pi;
const sample_rate = dsp.sample_rate;

// Tempo and meter
pub const tempo_bpm: f32 = 126.0;
pub const steps_per_beat = 4; // Sixteenth notes
pub const beats_per_bar = 4; // 4/4 time

// Chord stab pattern in sixteenth notes, 1 = play
pub const chord_pattern = [_]u8{
    1, 0, 0, 1,
    0, 0, 1, 0,
    0, 1, 0, 0,
    1, 0, 1, 0,
};

// Chord root for each bar: A, F, G, E (just intonation from A3)
const root: f32 = 220.0;
pub const chord_roots = [_]f32{ root, root * 0.8, root * (8.0 / 9.0), root * 0.75 };

// Minor 7th chord: root, minor 3rd, 5th, minor 7th
const chord_ratios = [_]f32{ 1.0, 6.0 / 5.0, 3.0 / 2.0, 9.0 / 5.0 };

// Dotted 8th note at this tempo
const delay_time: f32 = 0.75 * 60.0 / tempo_bpm;

var output_buffer: [dsp.block_len]f32 = undefined;

var t_samples: u64 = 0;
var kick_phase: f32 = 0.0;
var bass_phase: f32 = 0.0;
var chord_phases: [chord_ratios.len]f32 = @splat(0.0);
var delay: dsp.DelayLine = .{};

// White noise from a xorshift PRNG, in [-1, 1)
var rng: u32 = 0x9e3779b9;
var prev_noise: f32 = 0.0;
fn noise() f32 {
    rng ^= rng << 13;
    rng ^= rng >> 17;
    rng ^= rng << 5;
    return @as(f32, @floatFromInt(rng)) / 2147483648.0 - 1.0;
}

pub fn render() [*]f32 {
    for (&output_buffer) |*out| {
        // Keep time in f64 so the groove doesn't drift on long runs
        const samples: f64 = @floatFromInt(t_samples);
        const t_seconds = samples / sample_rate;
        t_samples += 1;
        const t_beats = t_seconds * (tempo_bpm / 60.0);
        const beat: u64 = @intFromFloat(t_beats);
        const beat_frac: f32 = @floatCast(t_beats - @floor(t_beats));
        const t_steps = t_beats * steps_per_beat;
        const step: u64 = @intFromFloat(t_steps);
        const step_frac: f32 = @floatCast(t_steps - @floor(t_steps));
        const step_in_beat = step % steps_per_beat;
        const bar = beat / beats_per_bar;
        const chord_freq = chord_roots[@intCast(bar % chord_roots.len)];

        // Kick, four on the floor, same as makeSomeTechno
        const kick_freq = 50.0 + envelope(beat_frac, 900.0, 50.0); // Freq decay 950->50Hz
        kick_phase = phasor(kick_phase, kick_freq);
        const kick = @sin(kick_phase * two_pi) * envelope(beat_frac, 0.2, 3.0);

        // Everything but the kick and closed hats ducks under the kick
        const duck = 1.0 - envelope(beat_frac, 0.8, 3.0);

        // Rolling bass on the three sixteenths after each kick, two octaves
        // below the chord root
        bass_phase = phasor(bass_phase, chord_freq / 4.0);
        const bass_on: f32 = if (step_in_beat != 0) 1.0 else 0.0;
        var bass = saw6f(bass_phase * two_pi);
        bass = @floatCast(std.math.tanh(@as(f64, bass * 0.8))); // Saturate
        bass *= envelope(step_frac, 0.22, 1.5) * bass_on;

        // Hi-hats: high-passed noise (difference of consecutive samples)
        const n = noise();
        const hiss = n - prev_noise;
        prev_noise = n;
        const closed_hat = hiss * envelope(step_frac, 0.025, 12.0);
        // Open hat on the offbeat 8th, ringing until the next beat
        const open_t: f32 = @floatCast(@mod(t_steps, steps_per_beat) - 2.0);
        const open_hat = if (open_t >= 0.0) hiss * envelope(open_t / 2.0, 0.05, 2.0) else 0.0;

        // Clap on beats 2 and 4
        const clap = if (beat % 2 == 1) n * envelope(beat_frac, 0.12, 14.0) else 0.0;

        // Chord stabs
        var chord: f32 = 0.0;
        for (&chord_phases, chord_ratios) |*phase, ratio| {
            phase.* = phasor(phase.*, chord_freq * ratio);
            chord += saw6f(phase.* * two_pi);
        }
        const chord_hit: f32 = @floatFromInt(chord_pattern[@intCast(step % chord_pattern.len)]);
        chord *= envelope(step_frac, 0.05, 4.0) * chord_hit;
        chord += delay.process(chord, 0.55, delay_time) * 0.45; // Dotted 8th feedback delay

        out.* = kick + (bass + open_hat + clap + chord) * duck + closed_hat;
    }
    return &output_buffer;
}
