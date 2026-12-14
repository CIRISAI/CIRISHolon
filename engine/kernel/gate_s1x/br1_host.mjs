// Campaign 131, BREAK-RANK-ONE-1 (conformance/unify/BREAK_RANK_ONE1_STAKE.md, frozen at 13ffec5b): the Node host. It holds what
// the stake gives the host: the plane schedules, the dose slopes sigma_l(N), the fits, the bars and the branch table. The states,
// the requests and the referee's answers are holon-kernel-ref/examples/br1ref.rs (the referee stage); lane R's answers are
// gate_s1x/mr1_run.mjs on the WebAssembly kernel.
//
// usage:
//   node br1_host.mjs sched <out>                       the schedules (AS1, D7a and D7b at N = 1, 8, 64, 256, 512, D8)
//   node br1_host.mjs gsched [--plant]                  G-SCHED (plant: the drift term dropped)
//   node br1_host.mjs garith <br1ref-arith.txt> [--plant]   G-ARITH against the referee's printout (plant: classes 0, 1, 2)
//   node br1_host.mjs gb2 [--plant]                     G-B2 (plant: a one-half-cell hop must move 3 of 3)
//   node br1_host.mjs draw                              G-PIN's 32 drawn modes (splitmix64, seed 0x131, fixed before any run)
//   node br1_host.mjs gpin <lane table> <referee kernel-mode table>
//   node br1_host.mjs gpinx <lane table>                 G-PIN's plant (amendment 1): AS1 (iii)'s test on carrier X must fail
//   node br1_host.mjs goct <oct printout> <lane D table, ch 0> <lane D table, ch 2 (the plant)>
//   node br1_host.mjs d7 <lane table> <schedule name> <N>
// exit 0: the gate green (plant convicted where one is given), or the read printed; 1: red, or the plant not convicted
import { readFileSync, writeFileSync } from 'node:fs';

const L = 12, NQ = 2 * L, f = 1 / (2 * L), ell = 3 * f * (1 - f), n = 4 * L, eps = 2 ** -52, H = 2 / 512, T = 512;
const zR = (5 * n * eps) / H, zW = n * eps * T;
const NS = [1, 8, 64, 256, 512];
const plant = process.argv.includes('--plant');
const SEQ = plant && process.argv[2] === 'garith' ? [0, 1, 2] : [0, 2, 1];

// V-C at L = 12: the front is 27 cells a period, front_partial(subs, 0) = 0; c = 0, d = +3 (MOVING-READ-1's Plane::sigma)
const FRONT = 27;
const remE = (x, m) => ((x % m) + m) % m;
const sigAS1 = (b) => remE(0 + (3 / 3) * (FRONT * b), L);
const drift = (b, N) => (plant && process.argv[2] === 'gsched' ? 0 : Math.floor(b / N));
const sigD7a = (b, N) => remE(sigAS1(b) + drift(b, N), L);
const sigD7b = (b, N) => remE(0 + drift(b, N), L);
const s2of = (s) => { const x = 2 * s; if (x !== Math.round(x)) throw new Error(`2 sigma = ${x} not an integer`); return remE(x, 2 * L); };
const cls = (s2) => remE(s2, 3);

function schedules() {
  const out = [];
  out.push(['AS1', Array.from({ length: T }, (_, b) => `${s2of(sigAS1(b))}`)]);
  for (const N of NS) out.push([`D7a_N${N}`, Array.from({ length: T }, (_, b) => `${s2of(sigD7a(b, N))}`)]);
  for (const N of NS) out.push([`D7b_N${N}`, Array.from({ length: T }, (_, b) => `${s2of(sigD7b(b, N))}`)]);
  out.push(['D8', Array.from({ length: T }, (_, b) => { const a = s2of(sigAS1(b)); return `${a},${remE(a + 4, 2 * L)}`; })]);
  return out;
}

// the least-squares slope of y(t) over t = 64 .. 512
function slope(y) {
  let sx = 0, sy = 0, sxx = 0, sxy = 0, m = 0;
  for (let t = 64; t <= 512; t++) { const x = t, v = y(t); sx += x; sy += v; sxx += x * x; sxy += x * v; m += 1; }
  return (m * sxy - sx * sy) / (m * sxx - sx * sx);
}
const doseSlope = (N, c) => slope((t) => { let k = 0; for (let b = 0; b < t; b++) if (SEQ[Math.floor(b / N) % 3] === c) k++; return k; });
// rate_fit: minus the slope of ln F(t), F indexed from t = 1
const G = (F) => -slope((t) => Math.log(F[t - 1]));

function table(path) {
  const m = new Map();
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    if (!line) continue;
    const i = line.indexOf(' ');
    m.set(line.slice(0, i), line.slice(i + 1).split(' '));
  }
  return m;
}
const fx = (w) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + w), true); return d.getFloat64(0, true); };
const e = (x, p = 6) => x.toExponential(p);

const cmd = process.argv[2];
let red = false;
if (cmd === 'sched') {
  const s = schedules();
  writeFileSync(process.argv[3], s.map(([nm, t]) => nm + ' ' + t.join(' ')).join('\n') + '\n');
  console.log(`br1_host sched: ${s.length} schedules of ${T} beats written`);
} else if (cmd === 'gsched') {
  const s = new Map(schedules());
  for (const pl of ['D7a', 'D7b']) {
    for (const N of NS) {
      const tok = s.get(`${pl}_N${N}`);
      const show = Array.from({ length: 24 }, (_, b) => cls(+tok[b]));
      const at = [N - 1, N, 2 * N - 1, 2 * N].filter((b) => b < T);
      const want = (b) => [0, 2, 1][Math.floor(b / N) % 3];
      const ok = show.every((c, b) => c === want(b)) && at.every((b) => cls(+tok[b]) === want(b));
      console.log(`G-SCHED ${pl} N = ${N}: classes 0..23 ${show.join('')}; at ${at.join(', ')}: ${at.map((b) => cls(+tok[b])).join(', ')} -> ${ok ? 'as staked' : 'NOT as staked'}`);
      if (!ok) red = true;
    }
  }
  const d8 = s.get('D8');
  const ok8 = d8.every((t) => { const [a, b] = t.split(',').map(Number); return cls(a) === 0 && cls(b) === 1; });
  console.log(`G-SCHED D8: classes {0, 1} at every beat: ${ok8}; 2 sigma an integer at every application: true (checked at each)`);
  if (!ok8) red = true;
  console.log(plant ? `G-SCHED plant (drift dropped): ${red ? 'CONVICTED' : 'NOT CONVICTED'}` : `G-SCHED ${red ? 'RED' : 'GREEN'}`);
  process.exit(plant ? (red ? 0 : 1) : red ? 1 : 0);
} else if (cmd === 'garith') {
  const ref = readFileSync(process.argv[3], 'utf8');
  const mine = [`G-ARITH f ${f.toExponential(7)} ell ${ell.toExponential(7)} f(1-3f) ${(f * (1 - 3 * f)).toExponential(7)} z_R ${zR.toExponential(7)} z_W ${zW.toExponential(7)}`];
  for (const N of NS) {
    const sl = [0, 1, 2].map((c) => doseSlope(N, c));
    const fmt = (x) => (x === 0 ? '0.0000000e0' : x.toExponential(7));
    mine.push(`G-ARITH N ${N} sigma ${sl.map((x) => x.toFixed(6)).join(' ')} pred ${sl.map((x) => fmt(ell * x)).join(' ')}`);
  }
  const theirs = ref.split('\n').filter((x) => x.startsWith('G-ARITH'));
  const norm = (s) => s.replace(/e\+?(-?)0*(\d)/g, 'e$1$2');
  let bad = 0;
  mine.forEach((m, i) => { const same = norm(m) === norm(theirs[i] || ''); if (!same) { bad++; console.log(`  host:    ${m}\n  referee: ${theirs[i]}`); } });
  console.log(`G-ARITH ${mine.length} lines, ${mine.length - bad} agree to seven figures`);
  red = bad > 0;
  console.log(plant ? `G-ARITH plant (class sequence 0, 1, 2): ${red ? 'CONVICTED' : 'NOT CONVICTED'}` : `G-ARITH ${red ? 'RED' : 'GREEN'}`);
  process.exit(plant ? (red ? 0 : 1) : red ? 1 : 0);
} else if (cmd === 'gb2') {
  // classes l = (n1 + n2 + n3) mod 3, n in half-cells; a map moves class l if some point of class l lands in another class
  const moved = (map) => {
    const mv = [false, false, false];
    for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) for (let c = -6; c <= 6; c++) {
      const l = remE(a + b + c, 3), m = map([a, b, c]);
      if (remE(m[0] + m[1] + m[2], 3) !== l) mv[l] = true;
    }
    return mv.filter(Boolean).length;
  };
  // the screw: the axes permuted, then one frame of V-C's walk (sub-steps (axis, size) 0:3, 1:3, 2:6, 1:3, 0:3, each a hop of
  // `size` half-cells along its axis, either sign)
  const frame = [[0, 3], [1, 3], [2, 6], [1, 3], [0, 3]];
  let screw = 0;
  for (let sgn = 0; sgn < 32; sgn++) {
    screw = Math.max(screw, moved((p) => { const q = [p[1], p[2], p[0]]; frame.forEach(([ax, sz], j) => { q[ax] += ((sgn >> j) & 1 ? -1 : 1) * sz; }); return q; }));
  }
  const rev = moved((p) => p.map((x) => -x));
  const shift = moved((p) => [p[0] + 2, p[1], p[2]]);
  const half = moved((p) => [p[0] + 1, p[1], p[2]]);
  console.log(`G-B2: classes moved: the screw ${screw} of 3, the reversal ${rev} of 3, the one-cell shift ${shift} of 3; plant (one-half-cell hop) ${half} of 3`);
  const ok = screw === 0 && rev === 2 && shift === 3;
  console.log(`G-B2 ${ok ? 'GREEN: B2 closed by count' : 'RED: B2 reopened'}; plant ${half === 3 ? 'CONVICTED' : 'NOT CONVICTED'}`);
  process.exit(ok && half === 3 ? 0 : 1);
} else if (cmd === 'draw') {
  let st = 0x131n; const M = (1n << 64n) - 1n;
  const next = () => { st = (st + 0x9E3779B97F4A7C15n) & M; let z = st; z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & M; z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & M; return z ^ (z >> 31n); };
  const pick = new Set(); while (pick.size < 32) pick.add(Number(next() % 1296n));
  console.log([...pick].sort((a, b) => a - b).join(' '));
} else if (cmd === 'gpin') {
  const lane = table(process.argv[3]), refk = table(process.argv[4]);
  let n1 = 0, zmax = 0, gmin = Infinity, gmax = -Infinity, modes = 0;
  for (let mi = 0; ; mi++) {
    if (!lane.has(`AS1|0|${mi}|0`)) break;
    modes++;
    const a = [0, 1, 2].map((l) => { const F0 = lane.get(`AS1|0|${mi}|${l}`).slice(0, T).map(fx), F1 = lane.get(`AS1|1|${mi}|${l}`).slice(0, T).map(fx); return (4 * G(F1) - G(F0)) / H; });
    gmin = Math.min(gmin, a[0]); gmax = Math.max(gmax, a[0]);
    zmax = Math.max(zmax, Math.abs(a[1]), Math.abs(a[2]));
    if (e(a[0]) === '1.194707e-1' && Math.abs(a[1]) <= zR && Math.abs(a[2]) <= zR) n1++;
  }
  let bits = 0, bitsN = 0;
  for (const [k, v] of refk) { bitsN++; if (lane.has(k) && lane.get(k).join(' ') === v.join(' ')) bits++; }
  console.log(`G-PIN: (1.194707e-1, <= z_R, <= z_R) on ${n1} of ${modes} modes; Gamma_1 in [${e(gmin)}, ${e(gmax)}]; largest |Gamma_1| of the other two classes ${e(zmax, 3)} (z_R ${e(zR, 3)}); beside, deciding nothing (amendment 1): against the record's printed 3.248e-13 ratio ${(zmax / 3.248e-13).toFixed(3)}, against the zero bar 3.543e-13 ratio ${(zmax / 3.543e-13).toFixed(3)}`);
  console.log(`G-PIN bits: ${bits} of ${bitsN} referee series (kernel mode, 32 drawn modes) equal to lane R's bit for bit`);
  red = !(n1 === 1296 && modes === 1296 && bits === bitsN && bitsN > 0);
  console.log(`G-PIN ${red ? 'RED' : 'GREEN'}`);
  process.exit(red ? 1 : 0);
} else if (cmd === 'gpinx') {
  // BREAK-RANK-ONE-1 amendment 1: AS1 (iii)'s test, (Gamma, <= z_R, <= z_R), on carrier X with G-PIN's reads; it must NOT hold on
  // every mode. Printed: the modes that fail, and the smallest unread-class |a(h)| against its allowance z_R
  const lane = table(process.argv[3]);
  let modes = 0, fail = 0, smin = Infinity, emax = 0;
  for (let mi = 0; mi < 1296; mi++) {
    if (!lane.has(`X_AS1|0|${mi}|0`)) continue;
    modes++;
    const a = [0, 1, 2].map((l) => { const F0 = lane.get(`X_AS1|0|${mi}|${l}`).slice(0, T).map(fx), F1 = lane.get(`X_AS1|1|${mi}|${l}`).slice(0, T).map(fx); return (4 * G(F1) - G(F0)) / H; });
    const un = Math.max(Math.abs(a[1]), Math.abs(a[2]));
    smin = Math.min(smin, un); emax = Math.max(emax, un);
    if (!(a[0] > zR && Math.abs(a[1]) <= zR && Math.abs(a[2]) <= zR)) fail++;
  }
  console.log(`G-PIN plant (carrier X): ${fail} of ${modes} modes fail (Gamma, <= z_R, <= z_R); the larger unread-class |a(h)| per mode runs from ${e(smin, 3)} to ${e(emax, 3)} against the allowance z_R ${e(zR, 3)} (sector: classes 1 and 2, which X's one-half-cell hop moves)`);
  console.log(`G-PIN plant ${fail > 0 ? 'CONVICTED' : 'NOT CONVICTED'}`);
  process.exit(fail > 0 ? 0 : 1);
} else if (cmd === 'goct') {
  const oct = readFileSync(process.argv[3], 'utf8');
  const bins = oct.split('\n').filter((x) => x.startsWith('  bin'));
  const one = bins.length === 1 && /cos\^2 = 0\.333333333, angle = 3\.141592654/.test(bins[0]) && / 1296 modes/.test(bins[0]);
  const check = (path) => {
    const t = table(path); let ok = 0, m = 0, worst0 = 0, worstO = 0;
    for (let mi = 0; t.has(`D|${path.includes('ch2') ? 2 : 0}|${mi}|0`) || t.has(`D|0|${mi}|0`) || t.has(`D|2|${mi}|0`); mi++) {
      const ch = t.has(`D|0|${mi}|0`) ? 0 : 2;
      const v = [0, 1, 2].map((l) => -fx(t.get(`D|${ch}|${mi}|${l}`)[0]));
      const r0 = Math.abs(v[0] - ell) / ell; worst0 = Math.max(worst0, r0); worstO = Math.max(worstO, Math.abs(v[1]), Math.abs(v[2]));
      if (r0 <= zR && Math.abs(v[1]) <= zR && Math.abs(v[2]) <= zR) ok++;
      m++;
    }
    return { ok, m, worst0, worstO };
  };
  const a = check(process.argv[4]), p = check(process.argv[5]);
  console.log(`G-OCT histogram: ${bins.length} bin(s): ${bins.map((x) => x.trim()).join(' | ')} -> ${one ? 'one bin (1/3, pi)' : 'NOT one bin'}`);
  console.log(`G-OCT ell: ${a.ok} of ${a.m} modes with the read class within z_R relative of ${e(ell)} and the others within z_R; largest relative miss ${e(a.worst0, 3)}, largest other ${e(a.worstO, 3)}`);
  console.log(`G-OCT plant (diluted read): ${p.ok} of ${p.m} modes pass the ell check; largest relative miss ${e(p.worst0, 3)} -> ${p.ok < p.m ? 'CONVICTED' : 'NOT CONVICTED'}`);
  red = !(one && a.ok === a.m && a.m === 1296 && p.ok < p.m);
  console.log(`G-OCT ${red ? 'RED' : 'GREEN'}`);
  process.exit(red ? 1 : 0);
} else if (cmd === 'd7') {
  const lane = table(process.argv[3]); const nm = process.argv[4]; const N = +process.argv[5];
  const sig = [0, 1, 2].map((c) => doseSlope(N, c));
  const pred = sig.map((s) => ell * s);
  console.log(`== ${nm}: V-C L = 12, place 0, c = 0, d = +3, the plane one cell further every ${N} beat(s); h = 2/512, h/2, h/4; 512 beats, fit 64..512`);
  console.log(`dose slopes sigma_l(N) ${sig.map((x) => x.toFixed(6)).join(' ')}; predictions ell sigma_l ${pred.map((x) => e(x)).join(' ')}; z_R ${e(zR, 4)}, z_W ${e(zW, 4)}`);
  let modes = 0, miss = [], mix = 0, lamMax = 0, spreadMax = 0;
  const per = [0, 1, 2].map(() => ({ Amin: Infinity, Amax: -Infinity, dev: 0, rmax: 0, margin: Infinity, amin: Infinity, amax: -Infinity }));
  for (let mi = 0; lane.has(`${nm}|0|${mi}|0`); mi++) {
    modes++;
    const as = [];
    for (let l = 0; l < 3; l++) {
      const s = [0, 1, 2].map((hi) => lane.get(`${nm}|${hi}|${mi}|${l}`));
      const Gs = s.map((x) => G(x.slice(0, T).map(fx)));
      const aH = (4 * Gs[1] - Gs[0]) / H, aH2 = (4 * Gs[2] - Gs[1]) / (H / 2), A = (4 * aH2 - aH) / 3, r = Math.abs(aH - A);
      as.push(aH);
      const fin = s[0].slice(T).map(fx);
      for (let l2 = 0; l2 < 3; l2++) if (l2 !== l) { lamMax = Math.max(lamMax, fin[l2]); if (fin[l2] > zW) mix++; }
      const q = per[l];
      if (sig[l] > 0) {
        const dev = Math.abs(A - pred[l]), bar = r + 3 * zR;
        q.dev = Math.max(q.dev, dev); q.rmax = Math.max(q.rmax, r); q.margin = Math.min(q.margin, bar - dev);
        if (dev > bar) miss.push(`mode ${mi} class ${l}: |A - ell sigma| = ${e(dev, 3)} > ${e(bar, 3)}`);
      } else if (Math.abs(aH) > zR) miss.push(`mode ${mi} class ${l} (untouched): |a(h)| = ${e(Math.abs(aH), 3)} > z_R`);
      q.Amin = Math.min(q.Amin, A); q.Amax = Math.max(q.Amax, A); q.amin = Math.min(q.amin, aH); q.amax = Math.max(q.amax, aH);
    }
    spreadMax = Math.max(spreadMax, Math.max(...as) / Math.min(...as) - 1);
  }
  for (let l = 0; l < 3; l++) {
    const q = per[l];
    console.log(`class ${l}: a(h) in [${e(q.amin)}, ${e(q.amax)}]; A in [${e(q.Amin, 7)}, ${e(q.Amax, 7)}] against ${e(pred[l], 7)}; largest |A - ell sigma| ${e(q.dev, 3)}; largest residual r ${e(q.rmax, 3)}; smallest margin (r + 3 z_R) - |A - ell sigma| ${e(q.margin, 3)}`);
  }
  console.log(`modes ${modes}; leakage: largest lambda_{l l'} ${e(lamMax, 3)} (z_W ${e(zW, 3)}), ${mix} above; beside: spread max_l a_l / min_l a_l - 1 up to ${e(spreadMax, 3)}`);
  console.log(`misses: ${miss.length}${miss.length ? ' (first: ' + miss.slice(0, 5).join('; ') + ')' : ''}`);
  const branch = mix > 0 ? 'D-MIXES' : miss.length ? 'D7-OFF-DOSE' : 'on the dose law at this N and plane (D7-DOSE needs both planes at all five N)';
  console.log(`BRANCH ${nm}: ${branch}`);
} else {
  console.log('commands: sched gsched garith gb2 draw gpin goct d7');
  process.exit(2);
}
