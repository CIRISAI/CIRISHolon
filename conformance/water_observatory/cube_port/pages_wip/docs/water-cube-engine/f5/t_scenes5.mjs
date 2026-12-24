// Scratch: the scenes on the JavaScript reference with the readings the gate takes.  node t_scenes5.mjs <scene> ...
import { bootSheet } from './flow5.mjs';
import { SHEET } from './paths.mjs';
import { FlowModel } from './flow_model.mjs';
import { SCRIPTS, run, G0 } from '../../../../../../../engine/kernel/scripts5f.mjs';
import { shares, layers, xCentre, weightLaw, sloshPeriod, periods } from '../../../../../../../engine/kernel/scenes5f.mjs';
const ph = bootSheet(SHEET);
const view = (F) => ({ nx: F.nx, ny: F.ny, nz: F.nz, dx: F.dx, dz: F.dz, M: F.M, T: F.T, PT: F.PT, XI: F.XI, XV: F.XV, ST: F.ST, ICE: F.ICE });
for (const name of process.argv.slice(2)) {
  const K = new FlowModel(ph); const t0 = performance.now(); let worst = 0n, kc = 0, umax = 0, wmax = 0, big = 0; const ab = (x) => x < 0n ? -x : x; const series = [];
  const books = () => { for (let i = 0; i < 5; i++) { const v = ab(K.f_book(i)); if (v > worst) worst = v; } };
  console.log(`== ${name}`);
  run(K, SCRIPTS[name], (label) => { const F = K.F; books(); if (!F.ticks && label !== 'settle') return; const V = view(F), s = shares(V);
    const L = layers(V).filter((l) => l.wet).reverse().map((l) => `${l.k}:${l.T.toFixed(1)}${l.ice > 1e-4 ? ' i' + (100 * l.ice).toFixed(0) : ''}${l.steam > 1e-4 ? ' v' + (100 * l.steam).toFixed(0) : ''}`).join(' | ');
    console.log(`${label.padEnd(11)} ${K.f_digest().toString(16).padStart(16, '0')} t ${F.time.toFixed(2)} ticks ${F.ticks} p ${F.pamb.toPrecision(5)} ice ${(100 * s.ice).toFixed(1)}% ${JSON.stringify(Object.fromEntries(Object.entries(s.iceBy).map(([k, v]) => [k, +(100 * v).toFixed(1)])))} steam ${(100 * s.steam).toFixed(2)}% T ${s.tLow.toFixed(2)}..${s.tHigh.toFixed(2)} E/S/F ${s.cells.join('/')} | ${L}`); },
  () => { const F = K.F; if (++kc % 32 === 0) books();
    if (name.startsWith('wave')) series.push([F.time, xCentre(view(F))]);
    if (name.startsWith('rest')) { for (const u of F.UX) if (Math.abs(u) > umax) umax = Math.abs(u); for (const u of F.UY) if (Math.abs(u) > umax) umax = Math.abs(u); for (const u of F.UZ) if (Math.abs(u) > wmax) wmax = Math.abs(u); }
    if (kc % 64 === 0) for (const A of [F.M, F.E, F.PX, F.PY, F.PZ]) for (const x of A) { const a = Math.abs(x); if (a > big) big = a; } });
  const F = K.F; books();
  if (name.startsWith('wave')) { const p = periods(series, 8.0), mean = p.reduce((a, b) => a + b, 0) / p.length, T0 = sloshPeriod(F.nx * F.dx, 0.5 * F.nz * F.dz, G0); let amp = 0; for (const [t, x] of series) if (t > 8 && Math.abs(x) > amp) amp = Math.abs(x);
    console.log(`   periods ${p.map((x) => x.toFixed(3)).join(' ')}; mean ${mean.toFixed(3)} s against ${T0.toFixed(3)} s: ${(100 * (mean / T0 - 1)).toFixed(2)}%; the centre of mass swings ${amp.toFixed(2)} m`); }
  if (name.startsWith('rest')) console.log(`   the fastest level face ${umax.toExponential(2)} m/s, the fastest z face ${wmax.toExponential(2)} m/s, the weight law's worst miss ${weightLaw(view(F), F.pamb, F.g).toExponential(2)}`);
  console.log(`   ${name}: ticks ${F.ticks}, off ${F.off}, isobar fails ${F.isoFail}, guards ${F.guards}, bad ${F.bad}, the worst book ${worst}, the largest store 2^${Math.log2(big || 1).toFixed(1)}, lid ${(Number(F.acc.lidM.v) / Number(F.sums().m) * 100).toFixed(2)}%, out ${(Number(F.acc.outM.v) / Number(F.sums().m) * 100).toFixed(3)}%, ${((performance.now() - t0) / 1e3).toFixed(1)} s of the host`);
}
process.exit(0);
