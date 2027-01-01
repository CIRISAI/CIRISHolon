// The beat's 35 slow cones on one reader kept across the beat: each cone's gap against the meeting scale, and what the
// cones under it do to light's speed and to the three couplings, for every place the read can be taken in a frame.
// One-body data only: no loop, no integral of any carrier. usage: node cones.mjs [plant]   (plants: scale, sign, turn, corner)
import { leak, W, subsFrom, PLACE } from '../kept_hand/kept_nodes.mjs';
const PI = Math.PI, plant = process.argv[2] || '';
// The meeting scale a beat (three frames), from SLOW_NODES.md section 1; the cell in GeV.
const CELL = 1.0999e19, MEET = 3 * 1.3529e16 / CELL * (plant === 'scale' ? 1 / 3 : 1);
// The room HALF-1 leaves the run of the unified coupling (GaugeCarryPaid.room_holds_zero): 0.111 over the cell's 6.70 e-folds.
const ROOM = 0.111 * Math.log(CELL / 1.3529e16) / (2 * PI);
const th0 = Math.asin((Math.sqrt(5) - 1) / 2);
const nodes = [];
for (let a = 0; a < 3; a++) for (const s of [1, -1]) for (const m of [1, 2]) { const k = [0, 0, 0]; k[a] = s * m * PI / 3; nodes.push([m === 1 ? '(pi/3) e' : '(2pi/3) e', k]); }
for (let m = 0; m < 8; m++) { const e = [m & 1 ? 1 : -1, m & 2 ? 1 : -1, m & 4 ? 1 : -1], pr = e[0] * e[1] * e[2];
  nodes.push([pr > 0 ? '(pi/2)^3 +' : '(pi/2)^3 -', e.map((x) => x * PI / 2)]);
  if (pr < 0) { nodes.push(['theta', e.map((x) => x * th0)]); nodes.push(['pi - theta', e.map((x) => x * (PI - th0))]); } }
for (let m = 1; m < 8; m++) { const k = [m & 1 ? PI : 0, m & 2 ? PI : 0, m & 4 ? PI : 0], c = k.filter((x) => x > 0).length; nodes.push([['', 'pi e', '(pi,pi,0)', '(pi,pi,pi)'][c], k]); }
// A cone's sign and its two shares from its own velocities, in light's units (KEPT_HAND_NOTE.md section 6).
const det = (V) => V[0][0] * (V[1][1] * V[2][2] - V[1][2] * V[2][1]) - V[0][1] * (V[1][0] * V[2][2] - V[1][2] * V[2][0]) + V[0][2] * (V[1][0] * V[2][1] - V[1][1] * V[2][0]);
const shares = (k) => { const h = 1e-5, q0 = W(k, 1, 0, 'END', 0), V = [[], [], []];
  for (let j = 0; j < 3; j++) { const a = k.slice(), b = k.slice(); a[j] += h; b[j] -= h; const u = W(a, 1, 0, 'END', 0), v = W(b, 1, 0, 'END', 0); for (let i = 0; i < 3; i++) V[i][j] = (u[i + 1] - v[i + 1]) / (6 * h); }
  let sq = 0, mn = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = (i + 1) % 3, b = (i + 2) % 3, p = (j + 1) % 3, q = (j + 2) % 3; sq += V[i][j] ** 2; mn += (V[a][p] * V[b][q] - V[a][q] * V[b][p]) ** 2; }
  const D = Math.abs(det(V)); return { s: Math.sign(q0[0]), e: sq / (3 * D), b: mn / (3 * D) }; };
const cone = nodes.map(([n, k]) => ({ n, k, ...shares(k) }));
if (plant === 'sign') for (const c of cone) if (c.n === '(pi/2)^3 +') c.s = -c.s;
// A frame's twelfth shared among its five hops as w (the five add to one).
const placed = (w) => { PLACE.NOW = () => [0, ...Array.from({ length: 15 }, (_, i) => w[i % 5] * PI / 12)]; return cone.map((c) => ({ ...c, g: leak(c.k, 0, 'NOW') })); };
const read = (w) => { const all = placed(w), u = all.filter((c) => c.g < MEET).sort((x, y) => x.g - y.g); let light = 0, force = 0;
  // A cone with no gap at all runs without end: no number stands for it.
  const open = u.filter((c) => c.g < 1e-15).length; if (open) return { all, u, open, light: NaN, inv: NaN };
  for (const c of u) { const l = Math.log(MEET / c.g); light += c.s * (c.e - c.b) * l; force += c.s * (c.e + c.b) / 2 * l; }
  return { all, u, open, light, inv: 6 * force / (2 * PI) }; };
const five = (S) => [0, 1, 2, 3, 4].map((i) => S.includes(i) ? 1 / S.length : 0);
const even = (S) => { const T = S.map((i) => i < 4 ? 3 - i : 4); return T.every((i) => S.includes(i)); };
const sets = []; for (let m = 1; m < 32; m++) sets.push([0, 1, 2, 3, 4].filter((i) => m >> i & 1)); sets.sort((a, b) => a.length - b.length || a.join() < b.join() ? -1 : 1);
let bad = 0; const must = (name, got, want, tol) => { const ok = Math.abs(got - want) <= tol; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'MISS'} ${name}: ${typeof got === 'number' ? got.toPrecision(6) : got}, want ${want} within ${tol}`); };
console.log(`the meeting scale ${MEET.toExponential(4)} a beat; the room for the unified coupling ${ROOM.toFixed(4)} in 1/alpha`);
console.log('\n1. The cones under the meeting scale with the read at every hop, pi/60 each (the ruled reader)');
const ruled = read(five([0, 1, 2, 3, 4]));
for (const c of ruled.u) console.log(`   ${c.n.padEnd(11)} gap ${c.g.toExponential(4)} a beat, ${(c.g / MEET).toFixed(4)} of the scale, ${(c.g / 3 * CELL).toExponential(3)} GeV; sign ${c.s}, electric ${c.e.toFixed(4)}, magnetic ${c.b.toFixed(4)}`);
console.log(`   together, from the meeting scale down: light's price ${(ruled.light / (24 * PI * PI)).toFixed(4)} per unit of coupling, 1/alpha ${ruled.inv.toFixed(2)} for three sixteens with their partners`);
console.log('\n2. The read at equal shares on each set of a frame\'s five hops (even: the frame read backward has it at the same places)');
const pass = []; for (const S of sets) { const r = read(five(S)), ok = Math.abs(r.inv) <= ROOM; if (ok) pass.push(S);
  const name = `   hops ${S.map((i) => i + 1).join(',').padEnd(10)}${even(S) ? 'even' : '    '} under ${String(r.u.length).padStart(2)}, `;
  console.log(name + (r.open ? `${r.open} of them with no gap: they run without end` : `least ${Math.min(...r.all.map((c) => c.g)).toExponential(3)}, light's price ${(r.light / (24 * PI * PI)).toFixed(4).padStart(8)}, 1/alpha ${r.inv.toFixed(3).padStart(8)}${ok ? '  within the room' : ''}`)); }
const ev = sets.filter(even); console.log(`   within the room: ${pass.length} of ${sets.length} (${pass.map((S) => '{' + S.map((i) => i + 1) + '}').join(' ')}); of the ${ev.length} even ones ${pass.filter(even).length} (${pass.filter(even).map((S) => '{' + S.map((i) => i + 1) + '}').join(' ')})`);
console.log('\n3. Even shares of any size: a at hops 1 and 4, b at hops 2 and 3, the rest at the frame\'s end, in steps of 1/120');
let n = 0, clear = 0, room = 0, best = 0, ends = [9, -9, 9, -9]; for (let i = 0; i <= 120; i++) for (let j = 0; i + j <= 120; j++) { const a = i / 240, b = j / 240, r = read([a, b, b, a, 1 - 2 * a - 2 * b]); n++; if (!r.u.length) clear++; best = Math.max(best, Math.min(...r.all.map((c) => c.g))); if (Math.abs(r.inv) <= ROOM) { room++; ends = [Math.min(ends[0], 2 * a), Math.max(ends[1], 2 * a), Math.min(ends[2], 2 * b), Math.max(ends[3], 2 * b)]; } }
console.log(`   ${n} sharings: with no cone under the meeting scale ${clear}; the largest least gap ${best.toExponential(4)}, ${(best / MEET).toFixed(3)} of the scale; within the coupling's room ${room} (2a from ${ends[0].toFixed(3)} to ${ends[1].toFixed(3)}, 2b from ${ends[2].toFixed(3)} to ${ends[3].toFixed(3)})`);
console.log('\n4. Against the record');
const g = (w, name) => Math.min(...placed(w).filter((c) => c.n === name).map((c) => c.g));
must('(pi,pi,pi), every hop (KEPT_NODES.txt)', g(five([0, 1, 2, 3, 4]), '(pi,pi,pi)'), 3.603584728556e-5, 1e-16);
must('(pi,pi,pi), hops 2 and 3 (ASTRA-SCREEN-1)', g(five([1, 2]), '(pi,pi,pi)'), 5.0808e-3, 5e-7);
// A second instrument for every gap, from the definition: the beat as a turn of three-space (Rodrigues' formula, real
// three by three), and the chance that a spin set along colour's axis is found off it, half of one less the cosine.
const spin = (u, t) => { const c = Math.cos(t), s = Math.sin(t), [x, y, z] = u; return [[c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s], [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s], [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)]]; };
const act = (M, v) => M.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]), E3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], N = [1, 1, 1].map((x) => x / Math.sqrt(3));
const chance = (k, w) => { let t = 0; for (const mark of [1, -1]) { let v = N; subsFrom(0).forEach(([a, size], i) => { v = act(spin(E3[a], size * k[a]), v); v = act(spin(N, -2 * mark * w[i % 5] * PI / 12 * (plant === 'turn' ? 0.99 : 1)), v); }); t += (1 - (v[0] + v[1] + v[2]) / Math.sqrt(3)) / 4; } return t; };
let worst = 0; for (const S of sets) { const w = five(S); for (const c of placed(w)) worst = Math.max(worst, Math.abs(c.g - chance(c.k, w))); }
must('every gap of every set of hops, from the definition, largest difference', worst, 0, 1e-14);
// The far corner exactly (lean/CIRISHolon/SlowCones.lean): in x, the square of the sine of the reader's turn a hop.
const corner = (x) => 128 / 531441 * x ** 2 * (1 - x) * (9 - 12 * x + 16 * x ** 2) * (x * (135 - 360 * x + 528 * x ** 2 - 128 * x ** 3 - 256 * x ** 4) ** 2 + (plant === 'corner' ? 1 : 3) * (1 - x) * (9 - 12 * x + 16 * x ** 2) ** 2 * (3 + 4 * x - 16 * x ** 2) ** 2);
must('(pi,pi,pi), every hop, against SlowCones.far_corner', g(five([0, 1, 2, 3, 4]), '(pi,pi,pi)') - corner(Math.sin(PI / 60) ** 2), 0, 1e-18);
must('(pi,pi,pi), either pair, against SlowCones.corner_pairs', Math.max(...[[0, 3], [1, 2]].map((S) => Math.abs(g(five(S), '(pi,pi,pi)') - (16 - 9 * Math.sqrt(3)) / 81))), 0, 1e-16);
must('least gap, hops 1 and 4 (ASTRA-SCREEN-1)', g(five([0, 3]), '(pi/2)^3 -'), 1.0050e-3, 5e-8);
must('least gap, hops 2 and 3 (ASTRA-SCREEN-1)', g(five([1, 2]), '(pi/2)^3 -'), 1.3221e-3, 5e-8);
must('the seven corners at the frame\'s end, largest (KeptLeak)', Math.max(...placed(five([4])).filter((c) => /pi e|pi,pi/.test(c.n)).map((c) => Math.abs(c.g))), 0, 1e-15);
must('the 35 cones\' electric less magnetic shares, added (HAND1)', cone.reduce((t, c) => t + c.s * (c.e - c.b), 0), -218.5695, 1e-3);
must('even sets within the room', pass.filter(even).length, 1, 0); must('cones under the scale, every hop', ruled.u.length, 3, 0);
console.log(bad ? `\n${bad} MISSED` : '\nall as recorded'); process.exit(bad ? 1 : 0);
