// holon-draw: marks from the kernel, drawn as the kernel writes them.
//
// The kernel is a hand-written WebAssembly module (engine/kernel/kernel.wasm, text in
// engine/kernel/src/*.wat) with no imports and a fixed memory. Every frame it writes its
// picture of itself into its own memory as a list of 52-byte records. The record is the
// kernel's own and it is exactly holon-draw's instance record (engine/kernel/SPEC.md section 7;
// the record's fields are in ./draw.js's header, THE RECORD). So this file hands the kernel's
// bytes to ./draw.js as they stand: a batch's `bytes` is a view over the kernel's memory, and
// nothing is copied or repacked in script.
//
//   const k = await loadKernel('kernel.wasm');            // URL, Response, or bytes
//   k.exports.init(0.9); k.exports.frame(1);
//   drawer.draw(k.tile({ params }), vp, opts);             // one tile: an array of batches
//
// WHERE THE MARKS ARE (`layout`, the second argument), one of two forms, each part on its own:
//   { marksPtr, countPtr }            constants: the byte offset of the first record, and the
//                                     byte offset of an i32 holding the number of records.
//                                     The default is the S0 kernel's: 0x12000 and 56.
//   { marksPtrExport, countExport }   the names of exports that return them, for a tier that
//                                     says where its marks are itself.
// A layout may also name `memoryExport` (default 'memory'). A tier with another layout passes
// its own; nothing in this file changes.
//
// Rust twin: engine/crates/holon-draw/src/kernel.rs (decode, tile, batches). The check is
// ./checks/kernel_marks.mjs.

export const RECORD_BYTES = 52;

/** The S0 kernel's layout (engine/kernel/SPEC.md section 3): MARKS at 0x12000, mark_count at 56. */
export const S0_LAYOUT = Object.freeze({ marksPtr: 0x12000, countPtr: 56 });

async function bytesOf(source) {
  if (typeof Response !== 'undefined' && source instanceof Response) return new Uint8Array(await source.arrayBuffer());
  if (typeof source === 'string' || source instanceof URL) {
    const r = await fetch(source);
    if (!r.ok) throw new Error('holon-draw kernel: fetch ' + source + ' answered ' + r.status);
    return new Uint8Array(await r.arrayBuffer());
  }
  if (source instanceof ArrayBuffer) return new Uint8Array(source);
  if (ArrayBuffer.isView(source)) return new Uint8Array(source.buffer, source.byteOffset, source.byteLength);
  throw new Error('holon-draw kernel: source is a URL, a Response, or bytes');
}

function reader(exports, layout, part) {
  // the export that says where the marks are is named `marksPtrExport` (the header's form); `marksExport` is read too
  const exp = layout[part + 'Export'] ?? (part === 'marks' ? layout.marksPtrExport : undefined), at = layout[part + 'Ptr'];
  if (exp !== undefined) {
    const f = exports[exp];
    if (typeof f !== 'function') throw new Error('holon-draw kernel: layout names export `' + exp + '`, which the module does not have');
    return () => Number(f());
  }
  if (at === undefined) throw new Error('holon-draw kernel: layout gives neither ' + part + 'Ptr nor ' + part + 'Export');
  return part === 'marks' ? () => at : null; // the count constant is a place to read, below
}

/**
 * Instantiates the kernel with no imports and returns what reads its marks.
 * @param {string|URL|Response|ArrayBuffer|ArrayBufferView} source
 * @param {{marksPtr?:number, countPtr?:number, marksPtrExport?:string, countExport?:string, memoryExport?:string}} [layout]
 */
export async function loadKernel(source, layout = S0_LAYOUT) {
  const bytes = await bytesOf(source);
  const { instance } = await WebAssembly.instantiate(bytes, {});
  const exports = instance.exports;
  const memory = exports[layout.memoryExport ?? 'memory'];
  if (!(memory instanceof WebAssembly.Memory)) throw new Error('holon-draw kernel: no exported memory `' + (layout.memoryExport ?? 'memory') + '`');
  const marksPtr = reader(exports, layout, 'marks');
  const countFn = reader(exports, layout, 'count');
  const countAt = layout.countPtr;
  const count = countFn ?? (() => new DataView(memory.buffer).getInt32(countAt, true));

  /** The kernel's records now: a view over its memory, exactly count * 52 bytes. */
  function marks() {
    const ptr = marksPtr(), n = count();
    if (!(n >= 0) || n !== (n | 0)) throw new Error('holon-draw kernel: mark count ' + n + ' is not a whole number');
    if (ptr < 0 || ptr + n * RECORD_BYTES > memory.buffer.byteLength) throw new Error('holon-draw kernel: ' + n + ' records at ' + ptr + ' run past the memory');
    return { bytes: new Uint8Array(memory.buffer, ptr, n * RECORD_BYTES), count: n };
  }

  /** Record i as a plain object: the fields of holon_draw::Instance, and `coarse`. */
  function decode(i) {
    const { bytes, count: n } = marks();
    if (!(i >= 0 && i < n)) throw new Error('holon-draw kernel: record ' + i + ' of ' + n);
    const d = new DataView(bytes.buffer, bytes.byteOffset + i * RECORD_BYTES, RECORD_BYTES);
    const f = (k) => d.getFloat32(4 * k, true);
    const flags = d.getUint8(50);
    return {
      kind: d.getUint8(48),
      pos: [f(0), f(1), f(2)],
      size: [f(3), f(4), f(5)],
      aux: [f(6), f(7), f(8)],
      angle: f(9),
      rgba: [d.getUint8(40), d.getUint8(41), d.getUint8(42), d.getUint8(43)],
      tag: d.getUint32(44, true),
      detail: d.getUint8(49),
      pin: (flags & 1) !== 0,
      variant: d.getUint8(51),
      coarse: (flags & 2) !== 0,
      flags,
    };
  }

  /**
   * What the Rust decode refuses, for the records now: null when every record is one, else
   * { index, why } for the first that is not (a kind outside 1 to 12, a flags bit above bit 1,
   * a float that is not finite).
   */
  function refusal() {
    const { bytes, count: n } = marks();
    const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let i = 0; i < n; i++) {
      const o = i * RECORD_BYTES, kind = d.getUint8(o + 48), flags = d.getUint8(o + 50);
      if (kind < 1 || kind > 12) return { index: i, why: 'kind byte ' + kind + ' is outside 1 to 12' };
      if (flags & ~3) return { index: i, why: 'flags byte ' + flags + ' sets a bit above bit 1' };
      for (let k = 0; k < 10; k++) if (!Number.isFinite(d.getFloat32(o + 4 * k, true))) return { index: i, why: 'float ' + k + ' is not finite' };
    }
    return null;
  }

  /**
   * The marks as one tile for draw.js: an array of batches, one for each run of records of one
   * kind, in the kernel's order. Each batch's `bytes` is a view over the kernel's memory (no
   * copy), valid until the kernel's next frame. Pass the array to drawer.draw(batches, vp, opts).
   * @param {{offset?:ArrayLike<number>, params?:ArrayLike<number>, byKind?:Object<number, Object>, screen?:boolean}} [opts]
   *   `byKind[k]` gives the batches of kind k their own batch fields (offset, params, vp,
   *   pixelsPerUnit, blend: a faint holon disc under bright cells, for one). It never sets
   *   kind, count, bytes or coarse: the records stay as the kernel wrote them.
   */
  function tile(opts = {}) {
    const { bytes, count: n } = marks();
    const out = [];
    let s = 0;
    while (s < n) {
      const kind = bytes[s * RECORD_BYTES + 48];
      let e = s + 1, coarse = (bytes[s * RECORD_BYTES + 50] & 2) !== 0;
      while (e < n && bytes[e * RECORD_BYTES + 48] === kind) { coarse = coarse && (bytes[e * RECORD_BYTES + 50] & 2) !== 0; e++; }
      const own = (opts.byKind && opts.byKind[kind]) || {};
      const b = { offset: opts.offset ?? [0, 0, 0], screen: opts.screen === true };
      if (opts.params) b.params = opts.params;
      Object.assign(b, own, { kind, count: e - s, bytes: bytes.subarray(s * RECORD_BYTES, e * RECORD_BYTES), coarse });
      out.push(b);
      s = e;
    }
    return out;
  }

  return { exports, memory, marks, decode, refusal, tile, layout };
}
