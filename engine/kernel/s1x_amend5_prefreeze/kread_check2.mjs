// Follow-up to kread_check.mjs: landings of proposed replacement plants (same stand-in, same off-point grid).
import { readFileSync, writeFileSync } from 'node:fs';
let src = readFileSync(new URL('./kread_check.mjs', import.meta.url), 'utf8');
src = src.slice(0, src.indexOf('// ================================================================================================================'));
src = src.replace('if (plantC1) { const z = y * y; kc += 1e-12 * C1 * z * z; }', 'if (plantC1) { const z = y * y; kc += globalThis.C1REL * C1 * z * z; }');
// transposed dag (no conj) and falling-k left product, as options of kread
src = src.replace("const Y = mul(mul(K.K0, rho, n, { noskip: opt.noskip }), dag(K.K0, n), n, { noskip: opt.noskip });",
  "const tr = (X) => opt.noConj ? scale(dag(X, n).map((v, i) => (i % 2 ? -v : v)), 1, 0) : dag(X, n);\n  const Y = mul(mul(K.K0, rho, n, { noskip: opt.noskip, falling: opt.fallingLeft }), tr(K.K0), n, { noskip: opt.noskip });");
src = src.replace("opt.noDagK1 ? K.K1 : dag(K.K1, n)", "opt.noDagK1 ? K.K1 : tr(K.K1)");
src = "import { writeFileSync } from 'node:fs';\n" + src;
src += `
const out = []; const P = (...a) => { const s = a.join(' '); out.push(s); console.log(s); };
const AXES = { '(2,2,1)/3': [2 / 3, 2 / 3, 1 / 3], '(0.6,0,0.8)': [0.6, 0.0, 0.8], '(1,1,1)/sqrt3': [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)] };
function runScript(L, axis, h, kind, opt, mode = 'platform', plantC1 = false, hW = null) {
  seed = BigInt(0x5358_2026 + 1009 * L + 7 * kind + Math.round(h * 512)); const B = randomWalk(2 * L); const psi = randState(L, kind);
  let rho = pureVec(psi); const snaps = {}; const fids = [];
  for (let b = 0; b < 16; b++) { const sigma2 = (18 * b + 1) % (2 * L);
    const PHI = mode === 'platform' ? phiPlatform(L, sigma2) : phiKernel(L, sigma2, plantC1);
    const ex = mode === 'platform' ? Math.exp : kexp;
    const [c0, s1] = weights(hW ?? h, ex); rho = kread(rho, kreadK(PHI, axis, c0, s1, opt), opt);
    walk(rho, B); fids.push(fid(rho, psi)); if (b === 0 || b === 1 || b === 15) snaps[b + 1] = Float64Array.from(rho); }
  return { snaps, fids };
}
for (const [name, opt] of Object.entries({ 'dag read without conj (K^T)': { noConj: true }, 'K0 RHO summed in falling k (fragment only)': { fallingLeft: true } })) {
  let tot = 0, ent = 0, hit = 0, recs = 0;
  for (const L of [4, 8, 9, 16]) for (const axis of Object.values(AXES)) for (const h of [3 / 512, 5 / 512]) for (const kind of [0, 1]) {
    const c = runScript(L, axis, h, kind, {}); const p = runScript(L, axis, h, kind, opt); let any = false;
    for (const t of [1, 2, 16]) { const d = bitDiffs(c.snaps[t], p.snaps[t]); tot += d; ent += c.snaps[t].length; if (d) any = true; } recs++; if (any) hit++; }
  P('proposed plant ' + name + ': RHO parts differing ' + tot + ' of ' + ent + '; records ' + hit + ' of ' + recs);
}
// host weights of h/2 against kraus at h (XK2 redefined), largest |difference|
{ let w = 0; for (const L of [4, 16]) for (const h of [3 / 512, 5 / 512]) { const c = runScript(L, AXES['(2,2,1)/3'], h, 1, {}); const p = runScript(L, AXES['(2,2,1)/3'], h, 1, {}, 'platform', false, h / 2); w = Math.max(w, maxAbsDiff(c.snaps[1], p.snaps[1])); }
  P('proposed plant host weights of h/2: largest RHO part moved after one period ' + w.toExponential(3)); }
// XK-P5's landing against the size of the C1 move
for (const rel of [1e-12, 1e-11, 1e-10, 1e-9]) { globalThis.C1REL = rel; let worst = 0, worstPlantOnly = 0;
  for (const L of [4, 8, 9, 16]) for (const axis of Object.values(AXES)) for (const h of [3 / 512, 5 / 512]) for (const kind of [0, 1]) {
    const p = runScript(L, axis, h, kind, {}, 'platform'); const k0 = runScript(L, axis, h, kind, {}, 'kernel', false); const k = runScript(L, axis, h, kind, {}, 'kernel', true);
    for (const t of [1, 2, 16]) { worst = Math.max(worst, maxAbsDiff(p.snaps[t], k.snaps[t]) / (1.4e-14 * t)); worstPlantOnly = Math.max(worstPlantOnly, maxAbsDiff(k0.snaps[t], k.snaps[t]) / (1.4e-14 * t)); }
    p.fids.forEach((f, i) => { worst = Math.max(worst, Math.abs(f - k.fids[i]) / (1.4e-14 * (i + 1))); }); }
  P('XK-P5 with C1 moved ' + rel + ' relative: largest XK3 ratio ' + worst.toExponential(3) + ' (the plant alone ' + worstPlantOnly.toExponential(3) + ')'); }
writeFileSync(new URL('./kread_check2.txt', import.meta.url), out.join('\\n') + '\\n');
`;
writeFileSync(new URL('./_kread_check2_body.mjs', import.meta.url), src);
await import('./_kread_check2_body.mjs');
