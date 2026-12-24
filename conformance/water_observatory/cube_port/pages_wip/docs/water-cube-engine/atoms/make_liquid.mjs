// The liquid the page's molecules start from: 360 TIP4P/2005 molecules at 300 K and 997 kg/m3, made by melting the
// ordinary-ice crystal in this engine. 12 ps at 450 K, 8 ps at 350 K, then 40 ps at 300 K. The file: four float32
// (molecules, the box's three sides in angstroms), then nine a molecule (O, H, H), each molecule whole.
//   node make_liquid.mjs <out.bin> [log]
import fs from 'node:fs';
const M = await import(new URL('../../../../../../../docs/water-cube/cube-atoms.js', import.meta.url).href);
const out = process.argv[2], C = M.crystal('Ih', 997, 1), A = new M.Atoms({ box: C.box, mols: C.mols, T: 450, seed: 5, energies: true });
const say = (...a) => console.log(...a);
const stretch = (T, ps, label) => { A.T = T; for (let w = 0; w < ps / 2; w++) { let u = 0, p = 0, t = 0, c = 0; for (let s = 0; s < 1000; s += 20) { A.step(20); u += A.energyPaper(); p += A.pressure(); t += A.temperature(); c++; }
  const W = new M.CrystalWatch(A, C); const r = W.read(); say(label, 't', A.time.toFixed(0), 'ps  T', (t / c).toFixed(1), 'U', (u / c).toFixed(2), 'kJ/mol  P', (p / c / 1.01325).toFixed(0), 'atm  hbonds given', (M.hbonds(A).length / A.nm).toFixed(2), 'oxygens off their ice sites', r.left, 'of', A.nm); } };
stretch(450, 12, 'melt 450 K'); stretch(350, 8, 'cool 350 K'); stretch(300, 40, 'hold 300 K');
// whole molecules, each with its oxygen inside the box
const f = new Float32Array(4 + 9 * A.nm); f[0] = A.nm; f[1] = A.box[0]; f[2] = A.box[1]; f[3] = A.box[2];
for (let i = 0; i < A.nm; i++) { const a = A.a0[i], sh = [0, 1, 2].map((d) => -A.box[d] * Math.floor(A.x[3 * a + d] / A.box[d])); for (let k = 0; k < 3; k++) for (let d = 0; d < 3; d++) f[4 + 9 * i + 3 * k + d] = A.x[3 * (a + k) + d] + sh[d]; }
fs.writeFileSync(out, Buffer.from(f.buffer));
const g = M.spread(A, 0.05, 8); let pk = 0; for (let k = 0; k < g.length; k++) if (g[k] > g[pk]) pk = k;
say('written', out.split('/').pop(), f.byteLength, 'bytes;', A.nm, 'molecules; box', Array.from(A.box, (v) => v.toFixed(3)).join(' x '), 'A; density', A.density().toFixed(1), 'kg/m3; first peak of the oxygens at', ((pk + 0.5) * 0.05).toFixed(3), 'A, height', g[pk].toFixed(2));
process.exit(0);
