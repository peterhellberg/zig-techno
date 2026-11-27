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

const TrackInfo = struct {
    bpm: f32,
    steps_per_beat: u32,
    beats_per_bar: u32,
    chord_pattern: []const u8,
    chord_roots: []const f32,

    fn of(comptime track: type) TrackInfo {
        return .{
            .bpm = track.tempo_bpm,
            .steps_per_beat = track.steps_per_beat,
            .beats_per_bar = track.beats_per_bar,
            .chord_pattern = &track.chord_pattern,
            .chord_roots = &track.chord_roots,
        };
    }
};

// Indexed by the track number the page and worklet use
const tracks = [_]TrackInfo{
    .of(some), // 0: makeSomeTechno
    .of(more), // 1: makeMoreTechno
};

fn trackInfo(track: u32) *const TrackInfo {
    return &tracks[@min(track, tracks.len - 1)];
}

export fn trackCount() u32 {
    return tracks.len;
}

export fn bpm(track: u32) f32 {
    return trackInfo(track).bpm;
}

export fn stepsPerBeat(track: u32) u32 {
    return trackInfo(track).steps_per_beat;
}

export fn beatsPerBar(track: u32) u32 {
    return trackInfo(track).beats_per_bar;
}

export fn chordPattern(track: u32) [*]const u8 {
    return trackInfo(track).chord_pattern.ptr;
}

export fn chordPatternLength(track: u32) u32 {
    return @intCast(trackInfo(track).chord_pattern.len);
}

export fn chordRoots(track: u32) [*]const f32 {
    return trackInfo(track).chord_roots.ptr;
}

export fn chordRootsLength(track: u32) u32 {
    return @intCast(trackInfo(track).chord_roots.len);
}
