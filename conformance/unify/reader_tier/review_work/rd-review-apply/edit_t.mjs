// edits to the gate host t_reader.mjs for the review's items (F2, F3, F5, N2, N6, N7, N8)
import fs from 'node:fs';
const f = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake/t_reader.mjs';
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b) => { const k = s.split(a).length - 1; if (k !== 1) throw new Error(`${k} matches: ${a.slice(0, 90)}`); s = s.replace(a, () => b); };

// F2: G-RD3 prints the total of differing bytes and returns over the bytes it lists
rep(`  say('G-RD3', 'a twin written in the contract\\'s order, trig included, nothing taken from kernel memory: ' + line.replace('twin of the rd_ exports, ', ''), r.status === 0, r.status === 0 ? '0' : 'differs');`,
`  const total = (line.match(/total (\\d+)/) ?? [])[1] ?? 'none';
  say('G-RD3', 'a twin written in the contract\\'s order, trig included, nothing taken from kernel memory, compared after every step on the header, both buffers of every tier, every view, TW, ROT, RDTAB after rd_mode, rd_kick and rd_read, and the records, count and cap after rd_marks: ' + line.replace('twin of the rd_ exports, ', ''), r.status === 0, total);`);

// F3: G-RD5 syncs inside the beat, after rd_hop(p) for p = 1 to 14, against the algebra from hop p
rep(`  say('G-RD5', \`the third-order law, \${n} twisted plane waves on 18 -> 6: largest |lattice - algebra|, and the largest value over its bar (560 + 1306 d) u (\${e3(560 * U53)} at d = 0, \${e3((560 + 1306 * dmax) * U53)} at the largest d \${dmax.toFixed(4)}); d/r^3 at r 0.0125 \${rows.join(' ')}\`, ratio <= 1, \`\${e3(worst)} \${ratio.toFixed(4)}\`);`,
`  // the reader begins inside the beat: rd_hop(p) on the zero field, then the plane wave, rd_sync, fifteen hops
  let n2 = 0; const inside = [];
  for (let p = 1; p < 15; p++) for (const [name, dir] of Object.entries(DIRS)) for (const r of [0.4, 0.1, 0.0125]) {
    const kappa = dir.map((v) => v * r);
    e.rd_init(L, 2, 0, 1, TH, Q, MIX); e.fd_set_twist(kappa[0] * L, kappa[1] * L, kappa[2] * L); e.rd_hop(p);
    field(e, 0).set(planeWave(L, kappa, 600 + n2)); e.rd_sync(); e.rd_hop(15); e.rd_defect(1);
    const q = res(e), d = Math.sqrt(q[0] / q[1]), alg = opnorm(walk2(kappa, p, p + 15, 1), walk2(kappa, 0, 5, 3));
    worst = Math.max(worst, Math.abs(d - alg)); ratio = Math.max(ratio, Math.abs(d - alg) / ((560 + 1306 * alg) * U53)); dmax = Math.max(dmax, alg); n2++;
    if (r === 0.0125 && name === '.36.48.8') inside.push(\`\${p}:\${(d / r ** 2).toFixed(4)}\`);
  }
  say('G-RD5', \`the third-order law, \${n} twisted plane waves on 18 -> 6 synced at hop 0 and \${n2} synced at hops 1 to 14: largest |lattice - algebra|, and the largest value over its bar (560 + 1306 d) u (\${e3(560 * U53)} at d = 0, \${e3((560 + 1306 * dmax) * U53)} at the largest d \${dmax.toFixed(4)}); d/r^3 at r 0.0125, sync at hop 0: \${rows.join(' ')}; d/r^2 at r 0.0125 on (0.36,0.48,0.8), sync at hop p: \${inside.join(' ')}\`, ratio <= 1, \`\${e3(worst)} \${ratio.toFixed(4)}\`);`);
// the phase note is now the gate's; the order note stays a note
rep(`  // the reader's phase: sync at fine hop p, read after fifteen hops
  const ph = [];
  for (let p = 0; p < 15; p++) { const r = 0.0125, kappa = DIRS['.36.48.8'].map((v) => v * r); e.rd_init(L, 2, 0, 1, TH, Q, MIX); e.fd_set_twist(kappa[0] * L, kappa[1] * L, kappa[2] * L); field(e, 0).set(planeWave(L, kappa, 79)); e.rd_hop(p); e.rd_sync(); e.rd_hop(15); e.rd_defect(1); const q = res(e), d = Math.sqrt(q[0] / q[1]); ph.push((d / r ** 2).toFixed(3)); }
  console.log(\`G-RD5 note the reader's phase, d/r^2 at r 0.0125 on (0.36,0.48,0.8), sync at fine hop 0..14: \${ph.join(' ')}\`);
`, '');

// F5 and N6: G-RD7's bars, each with its count
rep(`    for (let a = 0; a < 3; a++) { e.rd_mode(0, 0, 0, 0, a); const q = res(e); tot = Math.max(tot, Math.abs(q[0] - e.fd_norm2()), Math.abs(q[1]), Math.abs(q[2] - e.fd_charge_current(a)), Math.abs(q[3])); } }`,
`    for (let a = 0; a < 3; a++) { e.rd_mode(0, 0, 0, 0, a); const q = res(e), V = L ** 3; const r0 = Math.abs(q[0] - e.fd_norm2()) / ((7 * V + 5) * U53), r2 = Math.abs(q[2] - e.fd_charge_current(a)) / ((a === 2 ? 4 * V + 6 : 4 * V + 4) * U53); tot = Math.max(tot, r0, r2); if (!(Object.is(q[1], 0) && Object.is(q[3], 0))) tot = Infinity; } }`);
rep(`  const V = L ** 3, barTot = 2 * (V + 6) * U53, barSum = (V + 45) * U53;
  say('G-RD7', \`the kick and the mode read: the weight of a site and copy kept by a kick, in units of u times the weight (bar 26); a kick undone, in units of u times the site's amplitude (bar 20); mode zero against the family's totals (bar 2 (V + 6) u = \${e3(barTot)}); density waves, the Bessel identity about z, about x and y (bar (V + 45) u = \${e3(barSum)} each)\`, worst <= 26 && back <= 20 && tot <= barTot && wave <= barSum && bes <= barSum && ax <= barSum, \`\${worst.toFixed(2)} \${back.toFixed(2)} \${e3(tot)} \${e3(wave)} \${e3(bes)} \${e3(ax)}\`);`,
`  const V = L ** 3, barWave = (V + 51) * U53, barBes = (V + 55) * U53;
  say('G-RD7', \`the kick and the mode read: the weight of a site and copy kept by a kick, in units of u times the weight (bar 23); a kick undone, in units of u times the 2-norm of the site and copy (bar 17); mode zero against the family's totals, the larger of the two as a share of its bar (res0 (7 V + 5) u = \${e3((7 * V + 5) * U53)}, res2 (4 V + 4) u = \${e3((4 * V + 4) * U53)} and (4 V + 6) u along z; res1 and res3 zero on bits); density waves (bar (V + 51) u = \${e3(barWave)}), the Bessel identity about z, about x and y (bar (V + 55) u = \${e3(barBes)} each)\`, worst <= 23 && back <= 17 && tot <= 1 && wave <= barWave && bes <= barBes && ax <= barBes, \`\${worst.toFixed(2)} \${back.toFixed(2)} \${tot.toFixed(4)} \${e3(wave)} \${e3(bes)} \${e3(ax)}\`);`);

// N8: G-RD9's title
rep(`  say('G-RD9', 'a read moves no field, no clock and no family byte: reads that moved something, walk with reads against walk without', moved === 0 && withReads === without, \`\${moved} \${withReads === without ? 'equal' : 'differ'}\`);`,
`  say('G-RD9', 'a view, a price, a mode read and a draw move nothing (no field, no clock, no family byte): calls that moved something, walk with these calls against walk without', moved === 0 && withReads === without, \`\${moved} \${withReads === without ? 'equal' : 'differ'}\`);`);

// N2: an axis shorter than 1e-150 is refused
rep(`e.rd_read(0, NaN, 0, 1, 0.1), e.rd_read(0, 1, 0, 0, 1e7), e.rd_read(3, 1, 1, 1, 0.1), e.rd_hopcode(15), e.rd_hopcode(-1)];
  const want3 = [1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 0, 0, 0, 1, 2, 2, 2, 2, 0, -1, -1];`,
`e.rd_read(0, NaN, 0, 1, 0.1), e.rd_read(0, 1, 0, 0, 1e7), e.rd_read(0, 1e-160, 0, 0, 0.3), e.rd_read(3, 1, 1, 1, 0.1), e.rd_hopcode(15), e.rd_hopcode(-1)];
  const want3 = [1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 0, 0, 0, 1, 2, 2, 2, 2, 2, 0, -1, -1];`);

// N6: G-RD13(c)'s bars, each with its count
rep(`closed-form error, undo and four quarter turns in units of u times the largest amplitude (bars 23, 44, 72)`,
`closed-form error, undo and four quarter turns in units of u times the largest amplitude (bars 23, 20, 30)`);
rep(`code === 0 && bytes === 0 && tabBytes === 0 && closed <= 23 && undo <= 44 && four <= 72 && seen < 5e-7`,
`code === 0 && bytes === 0 && tabBytes === 0 && closed <= 23 && undo <= 20 && four <= 30 && seen < 5e-7`);

// N7: the call is rd_hop(300), one call of 300 fine hops
rep(`20 fd_beat at side 24 \${a.toFixed(2)} ms, 300 rd_hop \${b.toFixed(2)} ms;`, `20 fd_beat at side 24 \${a.toFixed(2)} ms, rd_hop(300) \${b.toFixed(2)} ms;`);
rep(`ratio rd_hop over fd_beat (bar 1.24)`, `ratio rd_hop(300) over fd_beat(20) (bar 1.24, a placed bar put to the research lead)`);

fs.writeFileSync(f, s);
console.log('t_reader.mjs edited');
