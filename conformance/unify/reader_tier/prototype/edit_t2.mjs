// edit_t2.mjs: put the contract's derived bars into the prototype gate host, add G-RD3 (the twin) and the
// reference-speed half of G-RD12. Every replacement must match exactly once.
import fs from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
let s = fs.readFileSync(`${W}/t_reader.mjs`, 'utf8');
const rep = (a, b) => { const k = s.split(a).length - 1; if (k !== 1) throw new Error(`matches ${k} times: ${a.slice(0, 70)}`); s = s.replace(a, () => b); };

rep(`import { readFileSync } from 'node:fs';`, `import { readFileSync } from 'node:fs';\nimport { spawnSync } from 'node:child_process';`);
rep(`const TH = Math.PI / 24, Q = -1 / 3, MIX = 0.25;`, `const TH = Math.PI / 24, Q = -1 / 3, MIX = 0.25, U53 = 2 ** -53;
// the contract's cis (section 3.1), for the read's table
const nearest = (x) => { const t = Math.trunc(x); if (Math.abs(x - t) === 0.5) return 2 * Math.round(x / 2); return Math.round(x); };
function cis(x) { const n = nearest(x * 0.63661977236758134308), r = (x - n * 1.57079632673412561417) - n * 6.07710050650619224932e-11, q = (n | 0) & 3, u = r * r; let c = 1, sn = 1; for (let k = 12; k >= 1; k--) { const d = 2 * k; c = 1 - (u * c) / (d * (d - 1)); sn = 1 - (u * sn) / (d * (d + 1)); } let v = [c, r * sn]; if (q & 1) v = [v[1] * -1, v[0]]; if (q & 2) v = [-v[0], -v[1]]; return v; }`);

// G-RD3: the twin, a program of its own
rep(`// ---------------------------------------------------------------- G-RD10: the clocks`, `// ---------------------------------------------------------------- G-RD3: the twin over every export that computes
gate('G-RD3', () => {
  const r = spawnSync(process.execPath, [\`\${W}/t_twin.mjs\`, READER], { encoding: 'utf8', maxBuffer: 1 << 24 });
  const line = (r.stdout.split('\\n').find((l) => l.startsWith('twin of')) ?? 'no line: ' + (r.stderr || '').slice(0, 100));
  say('G-RD3', 'a twin written in the contract\\'s order, trig included, nothing taken from kernel memory: ' + line.replace('twin of the rd_ exports, ', ''), r.status === 0, r.status === 0 ? '0' : 'differs');
});

// ---------------------------------------------------------------- G-RD10: the clocks`);

// G-RD10
rep(`  let back = 0; for (let j = 0; j < 3; j++) back = Math.max(back, R.maxdiff(field(e, j), start[j]));`, `  let back = 0; for (let j = 0; j < 3; j++) back = Math.max(back, R.maxdiff(field(e, j), start[j])); const back2 = R.dist(field(e, 0), start[0]), bar10 = 2040 * U53;`);
rep(`  say('G-RD10', 'the clocks over 225 hops out and back: wrong clock words, largest return error (bar 1e-13), the step before zero', bad === 0 && back <= 1e-13 && neg, \`\${bad} \${e3(back)} \${neg ? 'ok' : 'wrong'}\`);`, `  say('G-RD10', \`the clocks over 225 hops out and back: wrong clock words; the return error of tier 0 in 2-norm and the largest component over the three tiers (bar 2040 u = \${e3(bar10)}); the step before zero\`, bad === 0 && back2 <= bar10 && back <= bar10 && neg, \`\${bad} \${e3(back2)} \${e3(back)} \${neg ? 'ok' : 'wrong'}\`);`);

// G-RD4
rep(`  let worst = 0, n = 0;
  for (const L of [6, 12, 18]) for (const [enc, tw]`, `  let worst = 0, n = 0, ratio = 0, kmax = 0;
  for (const L of [6, 12, 18]) for (const [enc, tw]`);
rep(`    e.rd_defect(1); const r = res(e); worst = Math.max(worst, Math.sqrt(r[0] / r[1])); n++;
  }
  say('G-RD4', \`the driven frame closes, \${n} cases: largest |view - coarse frame| per unit kept norm (bar 1.42e-14)\`, worst <= 1.42e-14, e3(worst));`, `    e.rd_defect(1); const r = res(e), d = Math.sqrt(r[0] / r[1]), kap = Math.sqrt(r[2] / r[1]); worst = Math.max(worst, d); ratio = Math.max(ratio, d / ((95 * kap + 41) * U53)); kmax = Math.max(kmax, kap); n++;
  }
  say('G-RD4', \`the driven frame closes, \${n} cases: largest |view - coarse frame| per unit kept norm, and the largest value over its bar (95 kappa + 41) u, kappa the fine norm over the kept norm (largest kappa \${kmax.toFixed(3)}, bar there \${e3((95 * kmax + 41) * U53)})\`, ratio <= 1, \`\${e3(worst)} \${ratio.toFixed(4)}\`);`);

// G-RD5
rep(`  const L = 18; let worst = 0, n = 0; const rows = [];`, `  const L = 18; let worst = 0, n = 0, ratio = 0, dmax = 0; const rows = [];`);
rep(`    worst = Math.max(worst, Math.abs(d - alg)); n++;
    if (r === 0.0125) rows.push(\`\${name}:\${(d / r ** 3).toFixed(4)}\`);
  }
  say('G-RD5', \`the third-order law, \${n} twisted plane waves on 18 -> 6: largest |lattice - algebra| (bar 1e-13); d/r^3 at r 0.0125 \${rows.join(' ')}\`, worst <= 1e-13, e3(worst));`, `    worst = Math.max(worst, Math.abs(d - alg)); ratio = Math.max(ratio, Math.abs(d - alg) / ((812 + 1306 * alg) * U53)); dmax = Math.max(dmax, alg); n++;
    if (r === 0.0125) rows.push(\`\${name}:\${(d / r ** 3).toFixed(4)}\`);
  }
  say('G-RD5', \`the third-order law, \${n} twisted plane waves on 18 -> 6: largest |lattice - algebra|, and the largest value over its bar (812 + 1306 d) u (\${e3(812 * U53)} at d = 0, \${e3((812 + 1306 * dmax) * U53)} at the largest d \${dmax.toFixed(4)}); d/r^3 at r 0.0125 \${rows.join(' ')}\`, ratio <= 1, \`\${e3(worst)} \${ratio.toFixed(4)}\`);`);

// G-RD6
rep(`  const s1 = tot(view(e, 1)), s2 = tot(view(e, 2)); led = Math.max(led, Math.abs(s1[0] - 1 / 27), Math.abs(s2[0] - 1 / 729), Math.abs(s1[2] - 26 / 27), Math.abs(s2[2] - 728 / 729));`, `  const s1 = tot(view(e, 1)), s2 = tot(view(e, 2)); const site1 = Math.max(Math.abs(s1[0] - 1 / 27), Math.abs(s2[0] - 1 / 729), Math.abs(s1[2] - 26 / 27), Math.abs(s2[2] - 728 / 729));`);
rep(`for (let k = 12; k < 18; k++) orgW = Math.max(orgW, Math.abs(got[24 * I + k] - want2[24 * I + k])); }`, `for (let k = 12; k < 18; k++) orgW = Math.max(orgW, Math.abs(got[24 * I + k] - want2[24 * I + k]) / (want2[24 * I + k] * U53)); }`);
rep(`  say('G-RD6', 'the view: differing bytes against reduce27 at tier 1, largest ledger error (bar 1e-13), an origin as a translation: differing amplitude bytes and largest W error', d1 === 0 && led <= 1e-13 && org === 0 && orgW <= 1e-15, \`\${d1} \${e3(led)} \${org} \${e3(orgW)}\`);`, `  const barField = (13 * L ** 3 + 124) * U53;
  say('G-RD6', \`the view: differing bytes against reduce27 at tier 1; the whole-field ledger (bar (13 V + 124) u = \${e3(barField)}); one site keeps 1/27 then 1/729 (bar 2 u = \${e3(2 * U53)}); an origin as a translation: differing amplitude bytes, and the largest W difference in units of u W (bar 108)\`, d1 === 0 && led <= barField && site1 <= 2 * U53 && org === 0 && orgW <= 108, \`\${d1} \${e3(led)} \${e3(site1)} \${org} \${orgW.toFixed(2)}\`);`);

// G-RD7
rep(`  for (let a = 0; a < 3; a++) { e.rd_init(L, 1, 0, 1, TH, Q, MIX); const f = randomState(L, 40 + a); field(e, 0).set(f); if (e.rd_kick(0, a, 1, -2, 3, 0.37, 0.2)) throw new Error('rd_kick'); const g = field(e, 0); worst = Math.max(worst, Math.abs(R.norm2(g) - 1)); if (R.maxdiff(g, f) < 1e-3) worst = 1; e.rd_kick(0, a, 1, -2, 3, -0.37, 0.2); back = Math.max(back, R.maxdiff(field(e, 0), f)); }`, `  const scw = (v, o, k) => (v[o + 2 * k] ** 2 + v[o + 2 * k + 1] ** 2) + (v[o + 6 + 2 * k] ** 2 + v[o + 7 + 2 * k] ** 2);
  for (let a = 0; a < 3; a++) { e.rd_init(L, 1, 0, 1, TH, Q, MIX); const f = randomState(L, 40 + a); field(e, 0).set(f); if (e.rd_kick(0, a, 1, -2, 3, 0.37, 0.2)) throw new Error('rd_kick'); const g = Float64Array.from(field(e, 0));
    for (let o = 0; o < f.length; o += 12) for (let k = 0; k < 3; k++) { const w0 = scw(f, o, k), w1 = scw(g, o, k); worst = Math.max(worst, Math.abs(w1 - w0) / (w0 * U53)); }
    if (R.maxdiff(g, f) < 1e-3) worst = 1e9;
    e.rd_kick(0, a, 1, -2, 3, -0.37, 0.2); const b = field(e, 0);
    for (let o = 0; o < f.length; o += 12) for (let k = 0; k < 3; k++) { const amp = Math.sqrt(scw(f, o, k)); for (const i of [2 * k, 2 * k + 1, 6 + 2 * k, 7 + 2 * k]) back = Math.max(back, Math.abs(b[o + i] - f[o + i]) / (amp * U53)); } }`);
rep(`  say('G-RD7', 'the kick and the mode read: norm error, kick undone, mode zero against fd totals, density waves, Bessel identity about z, about x and y (bar 1e-13 each)', worst <= 1e-13 && back <= 1e-13 && tot <= 1e-13 && wave <= 1e-13 && bes <= 1e-13 && ax <= 1e-13, \`\${e3(worst)} \${e3(back)} \${e3(tot)} \${e3(wave)} \${e3(bes)} \${e3(ax)}\`);`, `  const V = L ** 3, barTot = 2 * (V + 6) * U53, barSum = (V + 45) * U53;
  say('G-RD7', \`the kick and the mode read: the weight of a site and copy kept by a kick, in units of u times the weight (bar 26); a kick undone, in units of u times the site's amplitude (bar 20); mode zero against the family's totals (bar 2 (V + 6) u = \${e3(barTot)}); density waves, the Bessel identity about z, about x and y (bar (V + 45) u = \${e3(barSum)} each)\`, worst <= 26 && back <= 20 && tot <= barTot && wave <= barSum && bes <= barSum && ax <= barSum, \`\${worst.toFixed(2)} \${back.toFixed(2)} \${e3(tot)} \${e3(wave)} \${e3(bes)} \${e3(ax)}\`);`);

// G-RD13: the table against the twin, exact; closed form bars from the count
rep(`  const tb = f64(e, 0x301000, 5), co = tb[0], si = tb[1], ax = tb[2], ay = tb[3], az = tb[4]; const twin = new Float64Array(f0.length);`, `  const tb = f64(e, 0x301000, 5), rr = Math.sqrt((n[0] * n[0] + n[1] * n[1]) + n[2] * n[2]), [co, si] = cis(ang), ax = n[0] / rr, ay = n[1] / rr, az = n[2] / rr; const twin = new Float64Array(f0.length);
  const tabBytes = diffBytes(f64bytes(Float64Array.from(tb)), f64bytes(new Float64Array([co, si, ax, ay, az])));`);
rep(`  say('G-RD13', \`the read: differing bytes against the contract's order; table error, closed-form error, undo and four quarter turns in units of u times the largest amplitude (bars 2, 12, 12, 48); the record \${rec[0].toFixed(6)} + \${rec[1].toFixed(6)} i and spreads \${acc.slice(1).map((v) => v.toFixed(6)).join(' ')} against the explorer's (bar 5e-7)\`, code === 0 && bytes === 0 && tabErr <= 2 && closed <= 12 && undo <= 12 && four <= 48 && seen < 5e-7, \`\${bytes} \${tabErr.toFixed(2)} \${closed.toFixed(2)} \${undo.toFixed(2)} \${four.toFixed(2)} \${seen.toExponential(2)}\`);`, `  say('G-RD13', \`the read: differing bytes of the field and of the table against the contract's order with the contract's cis; closed-form error, undo and four quarter turns in units of u times the largest amplitude (bars 23, 44, 72); the record \${rec[0].toFixed(6)} + \${rec[1].toFixed(6)} i and spreads \${acc.slice(1).map((v) => v.toFixed(6)).join(' ')} against the explorer's six printed decimals (bar 5e-7); the table against the host's cosine and sine, in units of u, no bar: \${tabErr.toFixed(2)}\`, code === 0 && bytes === 0 && tabBytes === 0 && closed <= 23 && undo <= 44 && four <= 72 && seen < 5e-7, \`\${bytes} \${tabBytes} \${closed.toFixed(2)} \${undo.toFixed(2)} \${four.toFixed(2)} \${seen.toExponential(2)}\`);`);

// G-RD12: the bar from the plant's cell, and the reference's speed
rep(`  const c = time(() => e.rd_hop(15)), d = time(() => e.rd_view()), m = time(() => e.rd_marks(2048, 0, 0, 0.05));
  say('G-RD12', \`cost, best of 5: 20 fd_beat at side 24 \${a.toFixed(2)} ms, 300 rd_hop \${b.toFixed(2)} ms; at side 54 with four tiers: 15 hops \${c.toFixed(1)} ms, the views \${d.toFixed(1)} ms, 2,048 marks \${m.toFixed(1)} ms; ratio rd_hop over fd_beat (bar 1.25)\`, b / a <= 1.25, (b / a).toFixed(3));`, `  const c = time(() => e.rd_hop(15)), d = time(() => e.rd_view()), m = time(() => e.rd_marks(2048, 0, 0, 0.05));
  const P = kparams(e, 1); let g = randomState(54, 6); const t0 = process.hrtime.bigint(); for (let h = 0; h < 15; h++) g = R.hop(g, 54, h, P); const ref = Number(process.hrtime.bigint() - t0) / 1e6;
  say('G-RD12', \`cost, best of 5: 20 fd_beat at side 24 \${a.toFixed(2)} ms, 300 rd_hop \${b.toFixed(2)} ms; at side 54 with four tiers: 15 hops \${c.toFixed(1)} ms, the views \${d.toFixed(1)} ms, 2,048 marks \${m.toFixed(1)} ms; the hop reference in Node, tier 0 alone, 15 hops once: \${ref.toFixed(1)} ms; ratio rd_hop over fd_beat (bar 1.24), reference over kernel (bar: above 1)\`, b / a <= 1.24 && ref / c > 1, \`\${(b / a).toFixed(3)} \${(ref / c).toFixed(2)}\`);`);

fs.writeFileSync(`${W}/t_reader.mjs`, s);

// the twin takes the wasm path as its argument
let t = fs.readFileSync(`${W}/t_twin.mjs`, 'utf8');
const a = "const e = (await WebAssembly.instantiate(readFileSync(`${W}/kernel_reader_simd.wasm`), {})).instance.exports;";
if (t.split(a).length !== 2) throw new Error('twin anchor');
t = t.replace(a, () => "const e = (await WebAssembly.instantiate(readFileSync(process.argv[2] ?? `${W}/kernel_reader_simd.wasm`), {})).instance.exports;");
fs.writeFileSync(`${W}/t_twin.mjs`, t);

// the plants host: P-RD3 names G-RD3
let p = fs.readFileSync(`${W}/plants_reader_proto.mjs`, 'utf8');
const pa = "['P-RD3', 'the view divided by root 27 in place of multiplied by its reciprocal (a last-bit change)', 'G-RD6', A,";
if (p.split(pa).length !== 2) throw new Error('plants anchor');
p = p.replace(pa, () => "['P-RD3', 'the view divided by root 27 in place of multiplied by its reciprocal (a last-bit change)', 'G-RD3', A,");
fs.writeFileSync(`${W}/plants_reader_proto.mjs`, p);
console.log('edited');
