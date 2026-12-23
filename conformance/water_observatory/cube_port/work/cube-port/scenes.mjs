// scratch: the page's three scenes at L = 18, heading +y, free walk fd_init(18, 1, 0, -1/3, 0) on proto.wasm.
// Prints what the page's HUD rows would read: lit sites, kept share at 27-to-1 and 729-to-1, drawn share under budgets.
import { readFileSync } from 'node:fs';
const bytes = readFileSync('/tmp/claude-0/s/139123152730/scratchpad/proto/proto.wasm');
const L = 18, V = L ** 3, R = 0.19245008972987526;
async function scene(name) {
  const { instance } = await WebAssembly.instantiate(bytes, {}); const e = instance.exports;
  e.fd_init(L, 1, 0, -1 / 3, 0); e.rd_phase_reset();
  let n = 0; const amp = new Float64Array(V);
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const d = (u) => u + 0.5 - L / 2; let a = 1;
    if (name === 'packet') a = Math.exp(-(d(x) ** 2 + d(y) ** 2 + d(z) ** 2) / 36);
    if (name === 'site') a = (x === 9 && y === 9 && z === 9) ? 1 : 0;
    amp[x + L * (y + L * z)] = a; n += a * a; }
  const s = Math.SQRT1_2 / Math.sqrt(n);
  for (let i = 0; i < V; i++) if (amp[i] !== 0) { const x = i % L, y = Math.floor(i / L) % L, z = Math.floor(i / (L * L)); e.fd_set_cell(x, y, z, 0, 0, amp[i] * s, 0); e.fd_set_cell(x, y, z, 1, 0, 0, amp[i] * s); }
  return e;
}
const field = (e) => new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12 * V);
function reads(e) {
  let f = field(e), M = L, W = new Float64Array(V); for (let i = 0; i < V; i++) { let t = 0; for (let c = 0; c < 12; c++) t += f[12 * i + c] ** 2; W[i] = t; }
  const out = []; const total = W.reduce((a, b) => a + b, 0);
  for (let j = 0; j <= 2; j++) {
    let kept = 0, lit = 0; const ws = []; for (let i = 0; i < M ** 3; i++) { let A = 0; for (let c = 0; c < 12; c++) A += f[12 * i + c] ** 2; kept += A; if (W[i] > 1e-8) { lit++; ws.push(W[i]); } }
    ws.sort((a, b) => b - a); const share = (B) => ws.slice(0, B).reduce((a, b) => a + b, 0) / total;
    out.push({ j, sites: M ** 3, lit, kept: kept / total, d8: share(8), d216: share(216), d2048: share(2048) });
    if (j < 2) { const N = M / 3, g = new Float64Array(12 * N ** 3), w = new Float64Array(N ** 3);
      for (let Z = 0; Z < N; Z++) for (let Y = 0; Y < N; Y++) for (let X = 0; X < N; X++) { const o = X + N * (Y + N * Z);
        for (let dz = 0; dz < 3; dz++) for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) { const i = (3 * X + dx) + M * ((3 * Y + dy) + M * (3 * Z + dz)); for (let c = 0; c < 12; c++) g[12 * o + c] += f[12 * i + c]; w[o] += W[i]; }
        for (let c = 0; c < 12; c++) g[12 * o + c] *= R; }
      f = g; W = w; M = N; } }
  return out;
}
for (const name of ['stripes', 'packet', 'site']) {
  const e = await scene(name);
  if (name === 'stripes') { const f = field(e); for (let i = 0; i < V; i++) { const y = Math.floor(i / L) % L, phi = 0.4 * Math.cos(2 * Math.PI * y / L), C = Math.cos(phi), S = Math.sin(phi), o = 12 * i, ur = f[o], ui = f[o + 1], dr = f[o + 6], di = f[o + 7]; f[o] = C * ur - S * di; f[o + 1] = C * ui + S * dr; f[o + 6] = C * dr - S * ui; f[o + 7] = C * di + S * ur; } }
  console.log(`scene ${name}: norm ${e.fd_norm2()}`);
  for (const h of [0, 3, 5, 10, 15, 30, 45]) { if (h) e.rd_hop(h - (reads.last || 0)); reads.last = h;
    const r = reads(e); console.log(`  hop ${String(h).padStart(2)}: ` + r.map((t) => `acuity ${3 ** t.j} site${t.j ? 's' : ''}: lit ${t.lit}/${t.sites} kept ${t.kept.toFixed(6)} drawn@8 ${t.d8.toFixed(4)} @216 ${t.d216.toFixed(4)} @2048 ${t.d2048.toFixed(4)}`).join(' | ')); }
  reads.last = 0;
}
