//! "Some techno": the original track, a line-by-line port of makeSomeTechno
//! in techno.c (with the helpers in dsp.zig). Its output is bit-identical to
//! the Emscripten build.

const std = @import("std");
const dsp = @import("dsp.zig");

const timesSampleDur = dsp.timesSampleDur;
const phasor = dsp.phasor;
const envelope = dsp.envelope;
const saw6f = dsp.saw6f;
const two_pi = dsp.two_pi;

// Tempo and meter
pub const tempo_bpm: f32 = 120.0;
pub const steps_per_beat = 4; // Sixteenth notes
pub const beats_per_bar = 4; // 4/4 time

// Rhythm pattern in sixteenth notes
// 1 = play chord, 0 = don't play chord
pub const chord_pattern = [16]u8{
    0, 1, 0, 0,
    0, 0, 1, 0,
    1, 0, 0, 1,
    0, 0, 1, 0,
};

// Chord root frequency for each bar, repeating
const bass_freq: f32 = 50.0; // Hz
const chord_root: f32 = bass_freq * 4.0; // 200Hz, 2 octaves above bass
const fifth_down: f32 = @as(f32, 2.0) / 3.0; // Perfect 5th down
pub const chord_roots = [4]f32{ chord_root, chord_root, chord_root * fifth_down, chord_root * fifth_down };

var delay: dsp.DelayLine = .{};

var output_buffer: [128]f32 = undefined; // Array of samples

var t_samples: u64 = 0; // Accumulated samples
// Accumulate phase over time
var kick_phase: f32 = 0.0;
var bass_phase: f32 = 0.0;
var chord_phase1: f32 = 0.0;
var chord_phase2: f32 = 0.0;
var chord_phase3: f32 = 0.0;

pub fn render() [*]f32 {
    // Process 128 samples into the array
    for (&output_buffer) |*out| {
        const t_seconds = timesSampleDur(@floatFromInt(t_samples)); // Current time
        t_samples += 1;
        const t_beats = t_seconds * (tempo_bpm / 60.0); // Current beat
        const t_beat_frac = t_beats - @trunc(t_beats); // Time within beat (0-1)
        const bar: i32 = @intFromFloat(t_beats / beats_per_bar); // Current bar
        const t_sixteenths: f32 = @floatCast(@as(f64, t_beats) * steps_per_beat); // Current 16th note
        const t_sixteenth_frac = t_sixteenths - @trunc(t_sixteenths); // Time within 16th (0-1)

        // Kick
        const kick_freq = 50.0 + envelope(t_beat_frac, 900.0, 50.0); // Freq decay 950->50Hz
        kick_phase = phasor(kick_phase, kick_freq);
        var kick: f32 = @floatCast(@sin(@as(f64, kick_phase * two_pi))); // Sine wave
        kick *= envelope(t_beat_frac, 0.15, 3.0); // Shape the amplitude

        // Bass
        bass_phase = phasor(bass_phase, bass_freq);
        var bass = @sin(bass_phase * two_pi); // Sine wave
        bass = @floatCast(std.math.tanh(@as(f64, bass * 1.5))); // More saturation
        bass *= (0.2 - envelope(t_beat_frac, 0.2, 0.5)); // "Sidechaining"

        // Chords
        const chord_freq = chord_roots[@intCast(@rem(bar, chord_roots.len))];
        chord_phase1 = phasor(chord_phase1, chord_freq);
        chord_phase2 = phasor(chord_phase2, chord_freq * 3.0 / 2.0); // Perfect 5th
        chord_phase3 = phasor(chord_phase3, chord_freq * 6.0 / 5.0); // Minor 3rd
        var chord =
            saw6f(chord_phase1 * two_pi) +
            saw6f(chord_phase2 * two_pi) +
            saw6f(chord_phase3 * two_pi);
        const chord_pattern_index: usize = @intCast(@rem(@as(i32, @intFromFloat(t_sixteenths)), chord_pattern.len)); // 0-15
        const chord_hit: f32 = @floatFromInt(chord_pattern[chord_pattern_index]); // 0 or 1 if chord should play
        chord *= envelope(t_sixteenth_frac, 0.1, 3.0) * chord_hit;
        chord = chord + delay.process(chord, 0.5, 0.375) * 0.4; // Dotted 8th feedback delay

        out.* = kick + bass + chord; // Output
    }
    // Return pointer to the array
    return &output_buffer;
}
