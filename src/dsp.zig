//! Building blocks shared by the tracks, ported from techno.c.

const powf = @import("powf.zig").powf;

// Determine duration of one sample
pub const sample_rate: f32 = 48000.0;
pub const two_pi: f32 = 6.2831853;

// Samples rendered per call: one Web Audio render quantum
pub const block_len = 128;

// One sample's worth of time (~0.02ms). Mirrors the C macro
// `1.0f / SAMPLERATE`, which expands unparenthesized: `x * 1.0f / SAMPLERATE`.
pub inline fn timesSampleDur(x: f32) f32 {
    return x * 1.0 / sample_rate;
}

// Define a phasor that runs from 0 to 1 at a given frequency
pub fn phasor(phase: f32, freq: f32) f32 {
    var p = phase + timesSampleDur(freq); // Increment by one sample
    p -= @trunc(p); // When it reaches 1 go back to 0
    return p;
}

// Additive sawtooth wave
pub fn saw6f(phase: f32) f32 {
    // Add harmonics
    return @sin(phase) +
        @sin(phase * 2.0) * 0.5 +
        @sin(phase * 3.0) * 0.33 +
        @sin(phase * 4.0) * 0.25 +
        @sin(phase * 5.0) * 0.2 +
        @sin(phase * 6.0) * 0.16;
}

pub fn envelope(t: f32, amp: f32, comptime exp: f32) f32 {
    // Exponentially decay from 1 to 0 (C computes `1.0 - t` in double)
    const x: f32 = @floatCast(1.0 - @as(f64, t));
    // clang rewrites powf(x, 0.5f) to sqrtf; mirror that to stay bit-identical.
    var env = if (exp == 0.5) @sqrt(x) else powf(x, exp);
    env *= amp; // Decay from amp to 0
    return env;
}

// Ring buffer delay line, one per track
pub const DelayLine = struct {
    line: [@intFromFloat(sample_rate)]f32 = @splat(0.0), // Store max 1 second of samples
    index: usize = 0,

    pub fn process(self: *DelayLine, input: f32, feedback: f32, delay_time: f32) f32 {
        const len: usize = @intFromFloat(delay_time * sample_rate);
        // Write current input retaining some of the previous output as feedback
        self.line[self.index] = input + self.line[self.index] * feedback;
        self.index = (self.index + 1) % len; // Move to next sample, wrap at delay time
        return self.line[self.index]; // Read delayed output
    }
};
