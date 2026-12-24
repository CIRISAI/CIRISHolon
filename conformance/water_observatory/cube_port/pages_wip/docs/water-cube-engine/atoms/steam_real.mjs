// Real steam's pressure against an ideal gas's at the states of the steam runs, beside the model's (the runs' logs).
// Real steam is IAPWS-95 as k5/iapws95.mjs writes it.
//   node steam_real.mjs
import fs from 'node:fs';
const I = await import(new URL('../k5/iapws95.mjs', import.meta.url).href);
for (const name of ['s_373', 's_450', 's_500', 's_585', 's_600', 's_620', 's_640_58']) {
  const L = fs.readFileSync(new URL(`runs/${name}.txt`, import.meta.url), 'utf8').split('\n'), d = JSON.parse(L[0].slice(6, L[0].indexOf('}') + 1));
  const model = Number(/\(([-0-9.]+) of the ideal gas's\)/.exec(L.find((l) => l.startsWith('end')))[1]), p = I.state(d.rho, d.T).p;
  console.log(`${d.T} K, ${d.rho} kg/m3 | real steam ${(p / 101325).toFixed(2)} atm, ${(p / (d.rho * I.R * d.T)).toFixed(3)} of the ideal gas's | the model ${model.toFixed(3)} of the ideal gas's | the model over real steam ${(model / (p / (d.rho * I.R * d.T))).toFixed(3)}`);
}
