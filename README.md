# zig-techno

Minimal techno, generated sample by sample in [Zig](https://ziglang.org/), compiled to [WebAssembly](https://webassembly.org/) & played through an [AudioWorklet](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorklet).

## Background

This is a port of Tero Parviainen's
[Making Minimal Techno with WebAssembly and a C Compiler](https://wasmtechno.teropa.info/)
talk _(JSHeroes 2024)_ and its accompanying code at
[teropa/wasm-techno](https://github.com/teropa/wasm-techno).

> [!Important]
> The original builds the kick, bass, chords and delay in C and compiles them with
> Emscripten. I wanted to see how the same code would look in Zig instead of C,
> and whether Zig could produce the same result without Emscripten.

**It does**: `src/some.zig` (with the helpers in `src/dsp.zig`) is a line-by-line
translation of `techno.c`, and the resulting `techno.wasm` produces output that
is bit-identical to the Emscripten build.

Getting there meant mirroring a few C details explicitly:

- C silently does some of its math in `double` (`1.0 - t`, `sin`, `tanh`,
  `tBeats * 4.0`); the Zig code spells those conversions out.
- `powf` is a port of musl's implementation (`src/powf.zig`), since that is what
  Emscripten links and `std.math.pow` differs in the last bits.
- clang rewrites `powf(x, 0.5f)` as `sqrtf(x)`, so `envelope` does the same.

The module has no imports and exports three functions: `makeSomeTechno`, the
port of the original (`src/some.zig`), `makeMoreTechno` (`src/more.zig`), a
faster second track with a rolling bass, noise hi-hats, a clap and minor 7th
chord stabs, and `trackInfo(track)`.

That last one returns a pointer to a small fixed-layout struct with the 
track's tempo, chord pattern and chord root per bar (or 0 past the last track), 
so the page can draw the pattern in time without duplicating any of it. 

The layout is documented and checked at compile
time in `src/techno.zig`. 

`TechnoProcessor.js` started as the original worklet; 
it no longer calls `_initialize`, which only an Emscripten module needs, 
and it switches between the tracks when the page asks.

## Building

Requires Zig 0.17.x

```sh
zig build
```

This compiles `src/techno.zig` for `wasm32-freestanding` 
_(optimized for speed by default)_ and writes `web/techno.wasm` 

Use `-Doptimize=safe` for a build with runtime safety checks.

## Running

```sh
zig build run
```

This builds `web/techno.wasm` and serves the `web/` directory with
[live](https://github.com/peterhellberg/live)

_(which opens a browser and reloads the page when files change)_

> [!Tip]
> Install it with `go install github.com/peterhellberg/live@latest` 
>
> Flags after `--` are passed on to `live`,
> e.g. `zig build run -- -open=false -addr 127.0.0.1:8080`.

Any other static HTTP server pointed at `web/` works too, such as `npx serve web`.

Open the page and press play. The switch in the header flips between the two
tracks, and the [weq8](https://github.com/teropa/weq8) equalizer at the bottom
can be used to shape the output.

## Deployment

`.github/workflows/pages.yml` builds the project with Zig 0.17.1 and deploys
`web/` to GitHub Pages on pushes to `main` that touch `src/`, `web/`,
`build.zig` or the workflow itself, and on demand from the Actions tab.

## Layout

```
build.zig              build and run steps
.github/workflows/
  pages.yml            builds and deploys web/ to GitHub Pages
src/
  techno.zig           root module: the wasm exports and the track table
  dsp.zig              shared building blocks: phasor, envelope, saw6f, delay line
  some.zig             the original track, makeSomeTechno (port of techno.c)
  more.zig             the second track, makeMoreTechno
  powf.zig             port of musl's powf (Arm optimized-routines, MIT)
web/
  index.html           page that loads the worklet and the equalizer UI
  TechnoProcessor.js   Audio Worklet that calls into the wasm module
  techno.wasm          build output, written by `zig build` (not committed)
  vendor/weq8.js       weq8 + lit bundled into one local file (rebuild steps inside)
  vendor/LICENSE       licenses for the bundled code
```

## Credits

Original design, C code, worklet and page by
[Tero Parviainen](https://github.com/teropa) in
[teropa/wasm-techno](https://github.com/teropa/wasm-techno) (ISC).

`powf.zig` is derived from musl / Arm optimized-routines (MIT).

## License

MIT, see [LICENSE](LICENSE), which also includes the notices for the
ISC-licensed original and the Arm-derived `powf`.
