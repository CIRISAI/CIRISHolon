// halt5.mjs: where the framed half of horizon5 ends on a module. Reported; it gates nothing.
// usage: node halt5.mjs [path/to/module.wasm]      (default ./kernel_s5.wasm)
//   reads ./pins5.json for SCENE1's digest. The script is horizon5's framed half (SPEC_S5 Amendment 13 item 8):
//   m_boot; m_init(1, fnv1); m_set_frame(side/2, side/2, cz, side/4), cz the mean of the oxygens' z; then one
//   m_frame(1) a frame, to 128 frames or to the frame in which the module traps (Amendment 15 item 2).
// It runs on S5a's shipped module too, which has no m_drain: the rows the frames before the halt post (114)
// stay under the ledger's 256. Where m_drain is exported it is called after every frame, as horizon5 does.
import { readFileSync } from 'node:fs';
const here = new URL('.', import.meta.url);
const arg = process.argv[2];
const bytes = readFileSync(arg ?? new URL('kernel_s5.wasm', here));
const fnv1 = BigInt(JSON.parse(readFileSync(new URL('pins5.json', here), 'utf8')).const5.fnv1);
const X = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
const mem = Object.values(X).find((v) => v instanceof WebAssembly.Memory);
const R5 = 0x1E70000, V5 = 0x1E73000, STEPS5 = 672, FRAMES = 128;
const view = () => new DataView(mem.buffer);
X.m_boot();
X.m_init(1, fnv1);
const side = X.m_side(), n = X.m_n();
let cz = 0.0;
for (let m = 0; m < n; m++) cz = cz + view().getFloat64(R5 + 24 * (3 * m) + 16, true);
cz = cz / 144.0;
X.m_set_frame(0.5 * side, 0.5 * side, cz, 0.25 * side);
// the largest |component| of a site's position and of its velocity, a NaN counted as the largest
const worst = () => {
  const d = view();
  let p = 0.0, v = 0.0, mol = -1;
  for (let s = 0; s < 3 * n; s++) for (let a = 0; a < 3; a++) {
    const x = Math.abs(d.getFloat64(R5 + 24 * s + 8 * a, true)), w = Math.abs(d.getFloat64(V5 + 24 * s + 8 * a, true));
    if (!(x <= p)) { p = x; mol = Math.floor(s / 3); }
    if (!(w <= v)) v = w;
  }
  return `largest |r| ${p.toExponential(3)} A (molecule ${mol}), largest |v| ${v.toExponential(3)} A/ps`;
};
console.log(`halt5: ${arg ?? 'kernel_s5.wasm'}, ${bytes.length} bytes; m_drain ${X.m_drain ? 'exported' : 'not exported'}`);
let hottest = [0.0, 0];
for (let h = 1; h <= FRAMES; h++) {
  try { X.m_frame(1); } catch (e) {
    if (!(e instanceof WebAssembly.RuntimeError)) throw e;
    const where = String(e.stack).split('\n').slice(1).map((l) => (/\$?(m_[a-z0-9_]+)/.exec(l) ?? [])[1]).filter(Boolean);
    console.log(`halt5: traps in the m_frame of frame ${h} (${e.message}) at steps5 ${view().getBigInt64(STEPS5, true)}, frame ${h}'s steps being ${8 * (h - 1) + 1} to ${8 * h}; wasm frames ${where.slice(0, 3).join(' < ') || 'not named'}; ${worst()}`);
    console.log(`halt5: frames read ${h - 1}; largest m_temp ${hottest[0].toFixed(2)} K after frame ${hottest[1]}`);
    process.exit(0);
  }
  if (X.m_drain) X.m_drain();
  const t = X.m_temp();
  if (!(t <= hottest[0])) hottest = [t, h];
  if (h === 16 || h === 42 || h === 43 || h >= 57) console.log(`  frame ${String(h).padStart(3)}: m_temp ${t.toFixed(2)} K; ${worst()}`);
}
console.log(`halt5: ${FRAMES} frames, no trap; largest m_temp ${hottest[0].toFixed(2)} K after frame ${hottest[1]}`);
