//! Root of techno.wasm: the tracks' render functions and what the page needs
//! to draw each track's pattern in time with the audio.

const some = @import("some.zig");
const more = @import("more.zig");

export fn makeSomeTechno() [*]f32 {
    return some.render();
}

export fn makeMoreTechno() [*]f32 {
    return more.render();
}

// What the page needs to draw a track's pattern in time with the audio.
// The page reads this with a DataView, so the layout is fixed (wasm32,
// little-endian, 4 bytes per field) and checked below:
//
//   offset  0  bpm                f32
//   offset  4  steps_per_beat     u32
//   offset  8  beats_per_bar      u32
//   offset 12  chord_pattern      pointer to u8[chord_pattern_len]
//   offset 16  chord_pattern_len  u32
//   offset 20  chord_roots        pointer to f32[chord_roots_len]
//   offset 24  chord_roots_len    u32
const TrackInfo = extern struct {
    bpm: f32,
    steps_per_beat: u32,
    beats_per_bar: u32,
    chord_pattern: [*]const u8,
    chord_pattern_len: u32,
    chord_roots: [*]const f32,
    chord_roots_len: u32,

    fn of(comptime track: type) TrackInfo {
        return .{
            .bpm = track.tempo_bpm,
            .steps_per_beat = track.steps_per_beat,
            .beats_per_bar = track.beats_per_bar,
            .chord_pattern = &track.chord_pattern,
            .chord_pattern_len = track.chord_pattern.len,
            .chord_roots = &track.chord_roots,
            .chord_roots_len = track.chord_roots.len,
        };
    }
};

comptime {
    const expected = .{
        .{ "bpm", 0 },
        .{ "steps_per_beat", 4 },
        .{ "beats_per_bar", 8 },
        .{ "chord_pattern", 12 },
        .{ "chord_pattern_len", 16 },
        .{ "chord_roots", 20 },
        .{ "chord_roots_len", 24 },
    };
    for (expected) |field| {
        if (@offsetOf(TrackInfo, field[0]) != field[1]) {
            @compileError("TrackInfo." ++ field[0] ++ " moved; update readTracks() in web/index.html");
        }
    }
    if (@sizeOf(TrackInfo) != 28) @compileError("TrackInfo changed size; update readTracks() in web/index.html");
}

// Indexed by the track number the page and worklet use
const tracks = [_]TrackInfo{
    .of(some), // 0: makeSomeTechno
    .of(more), // 1: makeMoreTechno
};

// Info for one track, or null (0) past the last one.
export fn trackInfo(track: u32) ?*const TrackInfo {
    return if (track < tracks.len) &tracks[track] else null;
}
