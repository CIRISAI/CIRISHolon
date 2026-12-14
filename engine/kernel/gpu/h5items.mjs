// h5items.mjs -- the item and output files of hand5_gpu.cu and h5host.cpp, and the rows of pins_hand5.json as items.
// Item (96 bytes): u32 mode (0 point, 1 box64), field, plants, pad; f64 lam, q[3], x[3] (k, or the box's centre),
// h[3] (the box's half-widths). Output (24 bytes): f64 re, im; u32 rc, refusals.
import { readFileSync, writeFileSync } from 'node:fs';

const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
export const F = (s) => { bb[0] = BigInt(s); return ff[0]; };
export const hexU64 = (v) => '0x' + v.toString(16).padStart(16, '0');

export const ITEM_BYTES = 96;
export const OUT_BYTES = 24;

export function writeItems(path, rows) {
  const buf = Buffer.alloc(4 + rows.length * ITEM_BYTES);
  buf.writeUInt32LE(rows.length, 0);
  rows.forEach((r, i) => {
    const o = 4 + i * ITEM_BYTES;
    buf.writeUInt32LE(r.mode | 0, o);
    buf.writeUInt32LE(r.field >>> 0, o + 4);
    buf.writeUInt32LE(r.plants >>> 0, o + 8);
    buf.writeUInt32LE(0, o + 12);
    const xs = [r.lam, ...r.q, ...r.x, ...(r.h || [0, 0, 0])];
    xs.forEach((v, j) => buf.writeDoubleLE(v, o + 16 + 8 * j));
  });
  writeFileSync(path, buf);
}

export function readOuts(path, n) {
  const b = readFileSync(path);
  if (b.length !== n * OUT_BYTES) throw new Error(`output ${path}: ${b.length} bytes, want ${n * OUT_BYTES}`);
  const v = [];
  for (let i = 0; i < n; i++) {
    const o = i * OUT_BYTES;
    v.push({ re: hexU64(b.readBigUInt64LE(o)), im: hexU64(b.readBigUInt64LE(o + 8)), rc: b.readUInt32LE(o + 16), refusals: b.readUInt32LE(o + 20) });
  }
  return v;
}

// the pins' sets as items with what each must return
export function pinSets(pins) {
  const lams = pins.lams.map(F);
  const qs = pins.qs.map(F);
  const qv = (axis, qi) => { const q = [0, 0, 0]; q[axis] = qs[qi]; return q; };
  const pt = ([field, li, axis, qi, k0, k1, k2, pre, pim]) => ({
    mode: 0, field, plants: 0, lam: lams[li], q: qv(axis, qi), x: [F(k0), F(k1), F(k2)], want: { re: pre, im: pim, rc: 1 },
  });
  const sets = {
    points: pins.points.map(pt),
    special: pins.special.map(pt),
    // refusals run in order on one instance: the count after each is the pins' (seq)
    refuse: pins.refuse.map((c) => {
      const [field, plants, lam, q0, q1, q2, k0, k1, k2] = c.a;
      return {
        mode: 0, field, plants, lam: F(lam), q: [F(q0), F(q1), F(q2)], x: [F(k0), F(k1), F(k2)],
        want: { re: '0x0000000000000000', im: '0x0000000000000000', rc: c.ret, refusals: c.refusals },
      };
    }),
    box64: pins.box64.map(([field, li, axis, bits, c0, c1, c2, h0, h1, h2, pre, pim]) => ({
      mode: 1, field, plants: bits, lam: lams[li], q: qv(axis, 1), x: [F(c0), F(c1), F(c2)], h: [F(h0), F(h1), F(h2)],
      want: { re: pre, im: pim, rc: 1 },
    })),
  };
  return sets;
}

// the plant set: the 72 base points under each plant mask, with the planted referee's outputs, the unplanted ones
// (or, for P-W10, REV's) that a caught plant must differ from
export function plantSets(pins) {
  const lams = pins.lams.map(F);
  const qs = pins.qs.map(F);
  const qv = (axis, qi) => { const q = [0, 0, 0]; q[axis] = qs[qi]; return q; };
  const base = pins.plants.base;
  const out = [];
  for (const name of ['P-W2', 'P-W3', 'P-W5', 'P-W8', 'REV', 'P-W10']) {
    const p = pins.plants[name];
    const against = name === 'P-W10' ? pins.plants['REV'].out : base.map((r) => [r[7], r[8]]);
    out.push({
      name, mask: p.mask,
      rows: base.map(([field, li, axis, qi, k0, k1, k2], i) => ({
        mode: 0, field, plants: p.mask, lam: lams[li], q: qv(axis, qi), x: [F(k0), F(k1), F(k2)],
        want: { re: p.out[i][0], im: p.out[i][1], rc: 1 }, other: { re: against[i][0], im: against[i][1] },
      })),
    });
  }
  return out;
}

export function compare(rows, outs) {
  let diff = 0, first = null;
  rows.forEach((r, i) => {
    const o = outs[i], w = r.want;
    const bad = o.rc !== w.rc || o.re !== w.re || o.im !== w.im || (w.refusals !== undefined && o.refusals !== w.refusals);
    if (bad) { diff++; if (!first) first = { i, got: o, want: w }; }
  });
  return { diff, first };
}
