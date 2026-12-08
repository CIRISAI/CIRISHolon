// The clear-surface referee's page half, backend-agnostic: it turns web/surface_ref.json (written by
// src/shade.rs, `referee_json()`) into batches, draws them through a backend's two functions and reports the
// pixels at the fixture's points. It holds NO shading arithmetic: every expected colour is the fixture's, and
// the verdict is tools/surface_referee.mjs's. The fixture's records carry the geometry, the batches carry the
// declared `surface`; the refusals below are the combinations draw() must throw on.
//
//   backend = { draw(batches, vp, opts), async read() -> Uint8Array of the canvas, RGBA, top row first, width x height }
//
// ?plant=absorb declares every surface with its red and blue absorption swapped, which the referee must fail.

export const INSTANCE_BYTES = 52;

export function packRecords(records, kind, variant) {
  const buf = new ArrayBuffer(records.length * INSTANCE_BYTES), f = new DataView(buf), u = new Uint8Array(buf);
  records.forEach((r, i) => {
    const o = i * INSTANCE_BYTES;
    for (let k = 0; k < 3; k++) { f.setFloat32(o + 4 * k, r.pos[k], true); f.setFloat32(o + 12 + 4 * k, r.size[k], true); f.setFloat32(o + 24 + 4 * k, r.aux[k], true); }
    f.setFloat32(o + 36, r.angle, true);
    for (let k = 0; k < 4; k++) u[o + 40 + k] = r.rgba[k];
    u[o + 48] = kind; u[o + 49] = 0; u[o + 50] = 0; u[o + 51] = variant;
  });
  return u;
}

const declare = (b, plant) => {
  if (!b.surface) return undefined;
  const s = JSON.parse(JSON.stringify(b.surface));
  if (plant === 'absorb') { const a = s.absorb; [a[0], a[2]] = [a[2], a[0]]; }
  return s;
};

export function sceneBatches(sc, plant) {
  return sc.batches.map((b) => ({
    kind: b.kind, count: b.records.length, bytes: packRecords(b.records, b.kind, b.variant),
    shade: b.shade, surface: declare(b, plant),
  }));
}

// What draw() must refuse, each built from a valid fixture batch (a good one comes first, so the throw has
// state to leave alone). `expect` is a word the message must contain.
export function refusalCases(fx) {
  const sc = fx.scenes[0], good = sceneBatches(sc, null), surf = good.find((b) => b.surface), vp = new Float32Array(sc.vp);
  const clone = (s) => JSON.parse(JSON.stringify(s));
  const withSurface = (mut, batchMut, opts) => {
    const s = clone(surf.surface); if (mut) mut(s);
    const b = { ...surf, surface: s }; if (batchMut) batchMut(b);
    return { batches: [good[0], b], vp, opts: opts || {} };
  };
  const line = () => packRecords([{ pos: [0, 0, 0], size: [0.1, 0, 0], aux: [1, 1, 0], angle: 0, rgba: [200, 200, 200, 255] }], 2, 0);
  return [
    ['shadow', 'surface', withSurface(null, null, { shadow: { center: [0, 0, 0], radius: 5 } })],
    ['globe', 'surface', withSurface(null, (b) => { b.globe = { sun: [0, 0, 1] }; })],
    ['screen', 'surface', withSurface(null, (b) => { b.screen = true; b.kind = 4; b.count = 1; b.bytes = packRecords([{ pos: [20, 20, 0], size: [5, 0, 0], aux: [0, 0, 0], angle: 0, rgba: [200, 200, 200, 255] }], 4, 0); })],
    ['kind-line', 'surface', withSurface(null, (b) => { b.kind = 2; b.bytes = line(); b.count = 1; })],
    ['blend-add', 'surface', withSurface(null, (b) => { b.blend = 'add'; })],
    ['blend-multiply', 'surface', withSurface(null, (b) => { b.blend = 'multiply'; })],
    ['no-sky', 'sky', withSurface((s) => { delete s.sky; })],
    ['sky-short', 'zenith', withSurface((s) => { s.sky.zenith = [0.1, 0.2]; })],
    ['sky-nan', 'horizon', withSurface((s) => { s.sky.horizon = [0.1, NaN, 0.3]; })],
    ['sun-zero', 'sun', withSurface((s) => { s.sky.sun = { dir: [0, 0, 0], rgb: [1, 1, 1], power: 8 }; })],
    ['f0-range', 'f0', withSurface((s) => { s.f0 = 1.5; })],
    ['f0-missing', 'f0', withSurface((s) => { delete s.f0; })],
    ['absorb-short', 'absorb', withSurface((s) => { s.absorb = [0.1, 0.2]; })],
    ['absorb-negative', 'absorb', withSurface((s) => { s.absorb = [0.1, -0.2, 0.3]; })],
    ['not-object', 'surface', withSurface(null, (b) => { b.surface = 'water'; })],
  ];
}

export async function runReferee(fx, backend, plant) {
  const px = async (sc) => {
    const data = await backend.read(), out = {};
    for (const p of sc.points) { const o = (p.px[1] * fx.viewport[0] + p.px[0]) * 4; out[p.id] = [data[o], data[o + 1], data[o + 2]]; }
    return out;
  };
  const scenes = [];
  for (const sc of fx.scenes) {
    backend.draw(sceneBatches(sc, plant), new Float32Array(sc.vp), { ambient: sc.ambient, viewport: [0, 0, fx.viewport[0], fx.viewport[1]] });
    scenes.push({ name: sc.name, pixels: await px(sc) });
  }
  // the refusals, then the first scene again: a draw() that threw must have changed nothing
  const first = fx.scenes[0], before = scenes[0].pixels;
  const refusals = [];
  for (const [name, expect, c] of refusalCases(fx)) {
    let message = null;
    try { backend.draw(c.batches, c.vp, { ...c.opts, ambient: first.ambient, viewport: [0, 0, fx.viewport[0], fx.viewport[1]] }); } catch (e) { message = String(e && e.message || e); }
    refusals.push({ name, expect, threw: message !== null, message });
  }
  backend.draw(sceneBatches(first, plant), new Float32Array(first.vp), { ambient: first.ambient, viewport: [0, 0, fx.viewport[0], fx.viewport[1]] });
  const after = await px(first);
  const unchanged = Object.keys(before).every((id) => before[id].every((v, k) => v === after[id][k]));
  return { scenes, refusals, unchanged };
}
