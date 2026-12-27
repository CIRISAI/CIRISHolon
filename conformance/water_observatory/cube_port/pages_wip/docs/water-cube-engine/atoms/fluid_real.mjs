// Real water's pressure at the states of the runs of the fluid over the critical point, beside the model's mean
// pressure there (the runs' logs). Real water is IAPWS-95 as k5/iapws95.mjs writes it.
//   node fluid_real.mjs
import fs from 'node:fs';
const I = await import(new URL('../k5/iapws95.mjs', import.meta.url).href);
const names = fs.readFileSync(new URL('runs.list', import.meta.url), 'utf8').split('\n').map((l) => l.split('|')[0]).filter((n) => n.startsWith('f_'));
const atm = (p) => p.toFixed(p < 10 ? 2 : 0);
for (const name of names) {
  const L = fs.readFileSync(new URL(`runs/${name}.txt`, import.meta.url), 'utf8').split('\n'), d = JSON.parse(L[0].slice(6, L[0].indexOf('}') + 1));
  const model = Number(/P mean ([-0-9.]+) atm/.exec(L.find((l) => l.startsWith('end')))[1]), p = I.state(d.rho, d.T).p / 101325;
  console.log(`${d.T} K, ${d.rho} kg/m3, begun from ${d.phase === 'water' ? 'the liquid' : 'a gas'} | real water ${atm(p)} atm | the model ${atm(model)} atm | the model over real water ${(model / p).toFixed(3)}`);
}
