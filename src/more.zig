//! "More techno": a second track built from the same parts as some.zig
//! (phasor, envelope, saw6f, delay), plus noise for hi-hats and a clap.
//! Faster, with a sparse syncopated bass and minor 7th chord stabs over
//! a 4-bar progression. Alternating 16-bar phrases: stripped (kick, bass,
//! delay cascade) and full, with a near-silent breakdown bar before each
//! transition.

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

// Sparse, syncopated bass pattern in sixteenth notes: 1 = play, 0 = rest
pub const bass_pattern = [_]u8{
    1, 0, 0, 1,
    0, 0, 1, 0,
    0, 1, 0, 0,
    1, 0, 1, 0,
};

// Chord stab pattern in sixteenth notes: 1 = play, 0 = rest
pub const chord_pattern = [_]u8{
    1, 0, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 0,
    0, 0, 0, 0,
};

// Chord root for each bar: A, F, G, E (just intonation from A3)
const root: f32 = 220.0;

pub const chord_roots = [_]f32{
    root,
    root * 0.8,
    root * (8.0 / 9.0),
    root * 0.75,
};

// Minor 7th chord: root, minor 3rd, 5th, minor 7th
const chord_ratios = [_]f32{
    1.0,
    6.0 / 5.0,
    3.0 / 2.0,
    9.0 / 5.0,
};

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

    return @as(f32, @floatFromInt(rng >> 8)) / @as(f32, 1 << 24) * 2.0 - 1.0;
}

// Second decorrelated noise source for the clap — intentionally a
// separate generator; do not merge with noise() above.
var rng2: u32 = 0x85ebca6b;
var prev_noise2: f32 = 0.0;

fn noise2() f32 {
    rng2 ^= rng2 << 13;
    rng2 ^= rng2 >> 17;
    rng2 ^= rng2 << 5;

    return @as(f32, @floatFromInt(rng2 >> 8)) / @as(f32, 1 << 24) * 2.0 - 1.0;
}

/// Keep time in f64 so the groove doesn't drift on long runs.
fn beatTime(i: u64) struct {
    beat_frac: f32,
    step_frac: f32,
    t_steps: f64,
    step: u64,
    beat: u64,
} {
    const t_beats: f64 = @as(f64, @floatFromInt(i)) / sample_rate * (tempo_bpm / 60.0);
    const t_steps: f64 = t_beats * steps_per_beat;

    return .{
        .beat_frac = @floatCast(t_beats - @floor(t_beats)),
        .t_steps = t_steps,
        .step = @intFromFloat(t_steps),
        .step_frac = @floatCast(t_steps - @floor(t_steps)),
        .beat = @intFromFloat(t_beats),
    };
}

pub fn render() [*]f32 {
    for (&output_buffer) |*out| {
        const tm = beatTime(t_samples);

        t_samples += 1;

        const step_in_beat = tm.step % steps_per_beat;
        const bar = tm.beat / beats_per_bar;
        const chord_freq = chord_roots[@intCast(bar % chord_roots.len)];

        // Alternating 16-bar phrases: even phrases are stripped to kick,
        // bass and the delay cascade; odd phrases bring everything back
        const phrase = bar / 16;
        const stripped = phrase % 2 == 0;

        // Breakdown: last bar of every 16-bar phrase drops to near silence
        const breakdown = bar % 16 == 15;

        // Kick, four on the floor — phase must persist across samples
        kick_phase = phasor(kick_phase, 50.0 + envelope(tm.beat_frac, 900.0, 50.0));

        const kick = @sin(kick_phase * two_pi) * envelope(tm.beat_frac, 0.2, 3.0);

        // Everything but the kick and closed hats ducks under the kick
        var duck = 1.0 - envelope(tm.beat_frac, 0.8, 3.0);

        if (breakdown) duck *= 0.15;

        // Sparse syncopated bass, two octaves below the chord root
        bass_phase = phasor(bass_phase, chord_freq / 4.0);

        var bass = saw6f(bass_phase * two_pi);

        bass = @floatCast(std.math.tanh(@as(f64, bass * 0.8))); // Saturate
        bass *= envelope(tm.step_frac, 0.22, 1.5) *
            @as(f32, @floatFromInt(bass_pattern[@intCast(tm.step % bass_pattern.len)]));

        // Hi-hats: high-passed noise (difference of consecutive samples)
        const n = noise();
        const hiss = n - prev_noise;

        prev_noise = n;

        const closed_hat = hiss * envelope(tm.step_frac, 0.018, 12.0);

        // Open hat on the offbeat 8th, ringing until the next beat
        const open_t: f32 = @floatCast(@mod(tm.t_steps, steps_per_beat) - 2.0);
        const open_hat = if (!stripped and open_t >= 0.0)
            hiss * envelope(open_t / 2.0, 0.05, 2.0)
        else
            0.0;

        const n2 = noise2();
        const clap_hiss = n2 - prev_noise2;

        prev_noise2 = n2;

        // Clap on beats 2 and 4, only in full phrases
        const clap = if (!stripped and tm.beat % 2 == 1)
            clap_hiss * envelope(tm.beat_frac, 0.12, 14.0)
        else
            0.0;

        // Chord stabs — phases only advance on hit steps, so each stab
        // resumes where the previous one left off
        const chord_hit = chord_pattern[@intCast(tm.step % chord_pattern.len)] != 0;

        // Microvariation: one extra stab at the last step of every 4th bar
        // (sustains for the length of that step — the fast envelope makes it
        // a click, not a chord)
        const extra = bar % 4 == 3 and step_in_beat == steps_per_beat - 1;

        var chord: f32 = 0.0;

        if (chord_hit or extra) {
            for (&chord_phases, chord_ratios) |*phase, ratio| {
                phase.* = phasor(phase.*, chord_freq * ratio);
                chord += saw6f(phase.* * two_pi);
            }

            // Short stab: the delay echoes, not the stab itself, carry
            // the melodic content
            chord *= envelope(tm.step_frac, 0.03, 14.0);
        }

        // Feed every sample (silence included) so the echo tail keeps
        // sounding through the rests — the delay does most of the
        // rhythmic work here.
        chord += delay.process(chord, 0.55, delay_time) * 0.45; // Dotted 8th delay

        // Master saturator: glues the mix and clips safely. Note that any
        // level change above alters the drive character of the whole
        // track, not just the changed element.
        out.* = std.math.tanh(kick + (bass + open_hat + clap + chord) * duck + closed_hat);
    }

    return &output_buffer;
}
