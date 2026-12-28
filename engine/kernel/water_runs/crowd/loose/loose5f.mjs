// The waters that float loose of a slab, and how they are laid back on it. Read by walk5n.mjs and ring5n.mjs.
// r holds nine numbers a water: O, H, H, each x, y, z, in angstrom; the sides of the slab repeat, its height does not.
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;

// the waters outside the largest body; two waters are of one body where their oxygens stand under 4.2 A
export function looseOf(r, n, side) {
  const at = Int32Array.from({ length: n }, (_, i) => i);
  const root = (i) => { let k = i; while (at[k] !== k) { at[k] = at[at[k]]; k = at[k]; } return k; };
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) {
    const dz = r[(9 * i) + 2] - r[(9 * j) + 2];
    if (Math.abs(dz) > 4.2) continue;
    let dx = r[9 * i] - r[9 * j], dy = r[(9 * i) + 1] - r[(9 * j) + 1];
    dx -= side * Math.round(dx / side); dy -= side * Math.round(dy / side);
    if ((dx * dx) + (dy * dy) + (dz * dz) < 17.64) at[root(i)] = root(j);
  }
  const body = new Map();
  for (let i = 0; i < n; i++) { const k = root(i); if (!body.has(k)) body.set(k, []); body.get(k).push(i); }
  const all = [...body.values()].sort((a, b) => b.length - a.length);
  return { slab: all[0], loose: all.slice(1).flat() };
}

// each loose water is carried whole in height to 2.9 A over the slab's face on its own side
export function laidBack(r, n, side) {
  const { slab, loose } = looseOf(r, n, side), mid = mean(slab.map((i) => r[(9 * i) + 2]));
  for (const i of loose) {
    const s = r[(9 * i) + 2] > mid ? 1 : -1;
    const near = slab.filter((j) => {
      let dx = r[9 * i] - r[9 * j], dy = r[(9 * i) + 1] - r[(9 * j) + 1];
      dx -= side * Math.round(dx / side); dy -= side * Math.round(dy / side);
      return (dx * dx) + (dy * dy) < 12.25;
    });
    const face = Math.max(...near.map((j) => s * r[(9 * j) + 2])), dz = (s * (face + 2.9)) - r[(9 * i) + 2];
    for (const a of [2, 5, 8]) r[(9 * i) + a] += dz;
    slab.push(i);   // the next loose water over the same place lies on this one, not in it
  }
  return loose.length;
}
