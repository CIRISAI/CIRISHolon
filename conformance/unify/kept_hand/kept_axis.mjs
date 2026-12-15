// KEPT-HAND K12 host (forms committed alone): the beat's cones at the axis points the electron's ln 3 comes from.
// usage: node kept_axis.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.join(here, 'kept_flow.mjs'), 'utf8').split("console.log('KEPT-HAND flow")[0];
const { cone, beatQ } = new Function(src + '; return { cone, beatQ };')();
const PI = Math.PI;
console.log('KEPT-HAND K12: the word at l and the photon at l/2, l = (2 pi/3) e_a');
const w = cone([2 * PI / 3, 0, 0]), p = cone([PI / 3, 0, 0]);
console.log(`word's cone, beat node (2pi/3) e_a: U ${beatQ([2 * PI / 3, 0, 0])[0].toFixed(9)}, speeds ${w.speeds.map((v) => v.toFixed(9)).join(', ')}`);
console.log(`photon's cone, beat node (pi/3) e_a: U ${beatQ([PI / 3, 0, 0])[0].toFixed(9)}, speeds ${p.speeds.map((v) => v.toFixed(9)).join(', ')}`);
console.log(`ratio across, word over photon: ${(w.speeds[1] / p.speeds[1]).toFixed(9)}; along: ${(w.speeds[0] / p.speeds[0]).toFixed(9)}`);
console.log(`light's corner coefficient with the partners (3/2)(32/9)/(24 pi^2) = ${(1.5 * 32 / 9 / (24 * PI * PI)).toFixed(9)}; 2/(9 pi^2) = ${(2 / (9 * PI * PI)).toFixed(9)}; the electron's (16 ln 3 - 3)/(72 pi^2) = ${((16 * Math.log(3) - 3) / (72 * PI * PI)).toFixed(9)} = (2/(9 pi^2)) ln 3 - 1/(24 pi^2) = ${(2 / (9 * PI * PI) * Math.log(3) - 1 / (24 * PI * PI)).toFixed(9)}`);
