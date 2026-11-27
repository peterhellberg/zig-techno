const std = @import("std");

pub fn build(b: *std.Build) void {
    const target = b.resolveTargetQuery(.{
        .cpu_arch = .wasm32,
        .os_tag = .freestanding,
    });
    // Default to fast to match the emscripten `-O3` build.
    const optimize = b.option(std.builtin.Optimize, "optimize", "Optimization mode (default: fast)") orelse .fast;

    const exe = b.addExecutable(.{
        .name = "techno",
        .root_module = b.createModule(.{
            .root_source_file = b.path("src/techno.zig"),
            .target = target,
            .optimize = optimize,
            .strip = true,
        }),
    });
    exe.entry = .disabled;
    // Export only what the page and worklet use (rdynamic would also export
    // __stack_pointer).
    exe.root_module.export_symbol_names = &.{
        "makeSomeTechno",
        "makeMoreTechno",
        "trackCount",
        "bpm",
        "stepsPerBeat",
        "beatsPerBar",
        "chordPattern",
        "chordPatternLength",
        "chordRoots",
        "chordRootsLength",
    };
    // Match the emscripten build: fixed 16 MiB memory.
    exe.initial_memory = 16 * 1024 * 1024;
    exe.max_memory = 16 * 1024 * 1024;

    // `zig build` writes web/techno.wasm, next to the page and worklet that load it.
    const update = b.addUpdateSourceFiles();
    update.addCopyFileToSource(exe.getEmittedBin(), "web/techno.wasm");
    b.getInstallStep().dependOn(&update.step);

    // `zig build run` builds techno.wasm, then serves web/ with
    // https://github.com/peterhellberg/live (extra flags after `--`).
    const live = b.addSystemCommand(&.{"live"});
    live.setCwd(b.path("web"));
    live.addPassthruArgs();
    live.step.dependOn(&update.step);

    const run = b.step("run", "Build techno.wasm and serve it with live");
    run.dependOn(&live.step);
}
