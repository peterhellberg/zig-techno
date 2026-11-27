class TechnoProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.track = 0;
    this.rendered = []; // Samples rendered so far, per track
    this.announce = true;
    this.port.onmessage = async ({ data }) => {
      if ("track" in data) {
        this.track = data.track;
        this.announce = true;
      }
      if ("wasmCode" in data) {
        let {
          instance: { exports },
        } = await WebAssembly.instantiate(data.wasmCode);
        this.wasm = exports;
        this.mem = this.wasm.memory.buffer;
        this.renderers = [exports.makeSomeTechno, exports.makeMoreTechno];
      }
    };
  }

  process(_inputs, outputs) {
    if (!this.wasm) return true;
    let track = this.track;
    let rendered = this.rendered[track] ?? 0;
    if (this.announce) {
      // Tell the page when this track starts sounding and how far into the
      // track it is (each track keeps its own clock), so it can follow the beat.
      this.announce = false;
      this.port.postMessage({
        track,
        contextTime: currentTime,
        trackTime: rendered / sampleRate,
      });
    }
    let ptr = this.renderers[track]();
    this.rendered[track] = rendered + 128;
    outputs[0][0].set(new Float32Array(this.mem, ptr, 128));
    return true;
  }
}

registerProcessor("techno-processor", TechnoProcessor);
