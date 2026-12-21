// wm12: checks made when the sibling design (cube-port.md) appeared. Scratch only; writes no file.
// A. mix 0 against mix 0.25 at theta 0: are the field bytes the same?
// B. the one-site seed of stations I, II (8,8,8), spin up: lit sites above 0 and above the floor 1e-8.
// C. the SIMD probe of cube-port B8 validates here.
// D. loadKernel per instance: time of five instantiations of the prototype.
// E. records in K6's order (coarse blocks, twelve lines, fine blocks) through kernel.js tile() and refusal().
// F. the twelve phase hues, as bytes.
// G. the radius factor of A.2 step 5 from the exponent bits.
import { readFileSync } from 'node:fs';
import { PROTO, load, view, idx, norm2, rng, reduce27 } from './wmlib.mjs';
const WT = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel';
const { loadKernel } = await import('file://' + WT + '/docs/holon-draw/kernel.js');
let fails = 0; const ok = (c, s) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + s); };

// A
{
  for (const L of [6, 18]) {
    const a = await load(), b = await load();
    a.fd_init(L, 1, 0, -1 / 3, 0); b.fd_init(L, 1, 0, -1 / 3, 0.25);
    a.fd_set_twist(0.3, -0.7, 1.1); b.fd_set_twist(0.3, -0.7, 1.1);
    const r = rng(11);
    for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) for (let s = 0; s < 2; s++) for (let c = 0; c < 3; c++) {
      const re = r(), im = r(); a.fd_set_cell(x, y, z, s, c, re, im); b.fd_set_cell(x, y, z, s, c, re, im);
    }
    a.rd_phase_reset(); b.rd_phase_reset();
    let diff = 0;
    for (let n = 1; n <= 45; n++) {
      a.rd_hop(1); b.rd_hop(1);
      const fa = new Uint8Array(a.memory.buffer, a.fd_field_ptr(), a.fd_field_bytes()), fb = new Uint8Array(b.memory.buffer, b.fd_field_ptr(), b.fd_field_bytes());
      for (let i = 0; i < fa.length; i++) if (fa[i] !== fb[i]) diff++;
    }
    ok(diff === 0, `A  side ${L}: mix 0 against mix 0.25 at theta 0, 45 steps, differing bytes summed over the steps: ${diff}`);
  }
}

// B
{
  for (const L of [18, 24]) {
    const e = await load(); e.fd_init(L, 1, 0, -1 / 3, 0); e.rd_phase_reset(); e.fd_set_cell(8, 8, 8, 0, 0, 1, 0);
    const rows = [];
    for (let n = 1; n <= 45; n++) {
      e.rd_hop(1);
      if (n <= 15 || n === 30 || n === 45) {
        const f = view(e); let any = 0, fl = 0, lo = Infinity;
        for (let i = 0; i < f.length; i += 12) { let w = 0; for (let k = 0; k < 12; k++) w += f[i + k] * f[i + k]; if (w > 0) { any++; if (w < lo) lo = w; } if (w > 1e-8) fl++; }
        let b1 = '', b2 = '';
        if (L === 18) {
          const r1 = reduce27(f, L); let c1 = 0; for (let i = 0; i < r1.W.length; i += 6) { let w = 0; for (let k = 0; k < 6; k++) w += r1.W[i + k]; if (w > 1e-8) c1++; }
          b1 = ` blocks above the floor at tier 1: ${c1}`;
        }
        rows.push(`step ${n}: lit ${any}, above 1e-8 ${fl}, least weight ${lo.toExponential(3)}${b1}${b2}`);
      }
    }
    console.log(`B  side ${L}, one site lit at (8,8,8), spin up, free walk`); for (const r of rows) console.log('     ' + r);
    console.log('     norm ' + norm2(view(e)).toFixed(15));
  }
}

// C
{
  const SIMD_PROBE = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);
  ok(WebAssembly.validate(SIMD_PROBE) === true, 'C  the SIMD probe validates under this Node: ' + WebAssembly.validate(SIMD_PROBE));
}

// D
{
  const bytes = readFileSync(PROTO);
  const t0 = performance.now(); const ks = [];
  for (let i = 0; i < 5; i++) ks.push(await loadKernel(bytes, { marksPtrExport: 'rs_marks_ptr', countExport: 'rs_mark_count' }));
  const t1 = performance.now();
  ok(ks.length === 5 && ks[0].memory !== ks[1].memory, `D  five loadKernel(bytes) of the prototype: ${(t1 - t0).toFixed(2)} ms in all, five memories apart`);
}

// E
{
  const bytes = readFileSync(PROTO);
  const k = await loadKernel(bytes, { marksPtrExport: 'rs_marks_ptr', countExport: 'rs_mark_count' });
  const x = k.exports; x.fd_init(18, 1, 0, -1 / 3, 0);
  const base = x.rs_marks_ptr();
  const put = (i, kind, pos, size, aux, rgba, tag, detail, flags, variant) => {
    const d = new DataView(k.memory.buffer, base + 52 * i, 52);
    for (let a = 0; a < 3; a++) { d.setFloat32(4 * a, pos[a], true); d.setFloat32(12 + 4 * a, size[a], true); d.setFloat32(24 + 4 * a, aux[a], true); }
    d.setFloat32(36, 0, true); for (let a = 0; a < 4; a++) d.setUint8(40 + a, rgba[a]);
    d.setUint32(44, tag, true); d.setUint8(48, kind); d.setUint8(49, detail); d.setUint8(50, flags); d.setUint8(51, variant);
  };
  let n = 0;
  // run 1: seven coarse blocks of tier 1 (side 6 blocks of 3 sites), flags bit 1
  for (let b = 0; b < 7; b++) put(n++, 7, [(b + 0.5) * 3 / 18 - 0.5, 0, 0], [0.45 * 3 / 18, 0, 0], [0, 0, 0], [0x38, 0xBD, 0xF8, 255], b + 1, 1, 2, 0);
  // run 2: the box, twelve lines
  const C = [-0.5, 0.5]; const E = [];
  for (const a of C) for (const b of C) { E.push([[-0.5, a, b], [0.5, a, b]]); E.push([[a, -0.5, b], [a, 0.5, b]]); E.push([[a, b, -0.5], [a, b, 0.5]]); }
  for (const [p, q] of E) put(n++, 2, p, [0.004, 0, 0], q, [143, 176, 199, 255], 0, 0, 0, 0);
  // run 3: twenty-seven fine sites of tier 0
  for (let s = 0; s < 27; s++) put(n++, 7, [(s % 3 + 0.5) / 18 - 0.5, (Math.floor(s / 3) % 3 + 0.5) / 18 - 0.5, (Math.floor(s / 9) + 0.5) / 18 - 0.5], [0.45 / 18, 0, 0], [0, 0, 0], [0xF5, 0x9E, 0x0B, 255], s + 1, 0, 0, 0);
  new DataView(k.memory.buffer).setInt32(16, n, true);            // the prototype keeps its mark count at byte 16 (proto.wat, rs_mark_count)
  ok(x.rs_mark_count() === n, `E  ${n} records written into the prototype's mark buffer by this script`);
  ok(k.refusal() === null, 'E  refusal() is null');
  const t = k.tile({ params: [1] });
  ok(t.length === 3 && t[0].kind === 7 && t[0].coarse === true && t[0].count === 7 && t[1].kind === 2 && t[1].count === 12 && t[2].kind === 7 && t[2].coarse === false && t[2].count === 27,
    'E  tile(): ' + t.map((b) => `${b.kind}x${b.count}${b.coarse ? ':coarse' : ''}`).join(' '));
  // without the lines between them the two sphere runs are one batch and it is not coarse
  new DataView(k.memory.buffer).setInt32(16, 7, true);
  const only = k.tile(); ok(only.length === 1 && only[0].coarse === true, 'E  seven coarse blocks alone: one batch, coarse ' + only[0].coarse);
  // plant: a flags byte with bit 2
  new DataView(k.memory.buffer).setInt32(16, n, true); new DataView(k.memory.buffer).setUint8(base + 50, 4);
  const r = k.refusal(); ok(r && r.index === 0, 'E  plant, flags byte 4 on record 0: ' + JSON.stringify(r));
}

// F
{
  // twelve hues, 30 degrees apart, from red: HSL(h, 70%, 60%) rounded to bytes
  const hsl = (h, s, l) => { const c = (1 - Math.abs(2 * l - 1)) * s, hp = h / 60, xx = c * (1 - Math.abs(hp % 2 - 1)); const [r, g, b] = hp < 1 ? [c, xx, 0] : hp < 2 ? [xx, c, 0] : hp < 3 ? [0, c, xx] : hp < 4 ? [0, xx, c] : hp < 5 ? [xx, 0, c] : [c, 0, xx]; const m = l - c / 2; return [r, g, b].map((v) => Math.round(255 * (v + m))); };
  const rows = []; for (let s = 0; s < 12; s++) { const [r, g, b] = hsl(30 * s, 0.7, 0.6); rows.push(`sector ${s} (${30 * s} deg): ${r} ${g} ${b}  0x${[r, g, b].map((v) => v.toString(16).padStart(2, '0').toUpperCase()).join(' 0x')}`); }
  console.log('F  phase hue table'); for (const r of rows) console.log('     ' + r);
}

// G
{
  const E = (v) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, v, true); return ((d.getUint32(4, true) >>> 20) & 0x7ff) - 1023; };
  const fac = (rho, ref) => Math.min(1, Math.max(0.15, 1 + (E(rho) - E(ref)) / 16));
  const rows = [[1, 1], [0.5, 1], [2 ** -5, 1], [2 ** -13, 1], [2 ** -14, 1], [2 ** -15, 1], [2 ** -26, 1], [1 / 5832, 1 / 5832], [3 / 1728, 1 / 1728], [1e-8, 1]];
  console.log('G  radius factor'); for (const [a, b] of rows) console.log(`     rho ${a.toExponential(3)} ref ${b.toExponential(3)}: E ${E(a)} against ${E(b)}, factor ${fac(a, b)}`);
  ok(E(1) === 0 && E(0.75) === -1 && E(2 ** -15) === -15 && Math.floor(Math.log2(1e-8)) === E(1e-8), 'G  the exponent bits give floor(log2 x) for a normal number: E(1e-8) = ' + E(1e-8));
}
// H. batches(): as tile(), with a run also ending where the coarse bit or the variant byte changes.
{
  const bytesW = readFileSync(PROTO);
  const k = await loadKernel(bytesW, { marksPtrExport: 'rs_marks_ptr', countExport: 'rs_mark_count' });
  k.exports.fd_init(18, 1, 0, -1 / 3, 0);
  const base = k.exports.rs_marks_ptr(), mem = new DataView(k.memory.buffer);
  const rec = (i, kind, flags, variant, alpha) => { const o = base + 52 * i; for (let a = 0; a < 10; a++) mem.setFloat32(o + 4 * a, a === 3 ? 0.02 : 0, true); mem.setUint8(o + 40, 200); mem.setUint8(o + 41, 225); mem.setUint8(o + 42, 255); mem.setUint8(o + 43, alpha); mem.setUint32(o + 44, i + 1, true); mem.setUint8(o + 48, kind); mem.setUint8(o + 49, 0); mem.setUint8(o + 50, flags); mem.setUint8(o + 51, variant); };
  let n = 0;
  for (let i = 0; i < 7; i++) rec(n++, 7, 2, 0, 255);        // blocks above the reader's tier
  for (let i = 0; i < 27; i++) rec(n++, 7, 0, 0, 255);       // blocks at the reader's tier, straight after them
  for (let i = 0; i < 12; i++) rec(n++, 2, 0, 0, 255);       // the box
  for (let i = 0; i < 7; i++) rec(n++, 7, 2, 0x30, 20);      // bubbles of the coarse blocks
  mem.setInt32(16, n, true);
  const batches = (kk, params) => {
    const { bytes, count } = kk.marks(), out = [];
    let s = 0;
    while (s < count) {
      const kind = bytes[s * 52 + 48], coarse = bytes[s * 52 + 50] & 2, variant = bytes[s * 52 + 51];
      let e = s + 1;
      while (e < count && bytes[e * 52 + 48] === kind && (bytes[e * 52 + 50] & 2) === coarse && bytes[e * 52 + 51] === variant) e++;
      out.push({ kind, count: e - s, bytes: bytes.subarray(s * 52, e * 52), coarse: coarse !== 0, variant, offset: [0, 0, 0], screen: false, params });
      s = e;
    }
    return out;
  };
  const b = batches(k, [1]);
  const shape = b.map((x) => `${x.kind}x${x.count}${x.coarse ? ':coarse' : ''}${x.variant ? ':v' + x.variant.toString(16) : ''}`).join(' ');
  ok(shape === '7x7:coarse 7x27 2x12 7x7:coarse:v30', 'H  batches(): ' + shape);
  ok(b.reduce((a, x) => a + x.count, 0) === n && b[1].bytes.byteOffset === base + 7 * 52, 'H  every record is in one batch, in order, as views over the kernel memory');
  const t = k.tile(); ok(t.length === 3 && t[0].count === 34 && t[0].coarse === false, 'H  tile() on the same records: ' + t.map((x) => `${x.kind}x${x.count}${x.coarse ? ':coarse' : ''}`).join(' '));
  ok(k.refusal() === null, 'H  refusal() is null');
}
console.log(fails === 0 ? 'wm12: PASS' : 'wm12: ' + fails + ' FAIL');
