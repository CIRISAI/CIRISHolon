// An authoring aid, run once by hand (not a build step): it typed the straight-line sections of src/d0_modex.wat that the bound order
// fixes completely (SUBS is a constant, so beat_grad's fifteen sub-steps and the jets' pair lists are known when the fragment is
// written). A leaf may not load or store (SPEC_S1X section 5), so these products live in locals, unrolled. The fragment is the source;
// this file records how its long sections were typed. usage: node author_unrolled.mjs > unrolled.wat
const SUBS = [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1], [1, 1], [2, 1], [0, 2], [2, 1], [1, 1], [2, 1], [0, 1], [1, 2], [0, 1], [2, 1]];
const L = [];
const w = (s) => L.push(s);
const q = (p, i) => `(local.get $${p}${i})`;
const loc = (names) => names.map((n) => `(local $${n} f64)`).join(' ');
const set4 = (p) => `(local.set $${p}3) (local.set $${p}2) (local.set $${p}1) (local.set $${p}0)`;
const args4 = (p) => [0, 1, 2, 3].map((i) => q(p, i)).join(' ');

// ---------------------------------------------------------------------------------------------------------------------------
// beat_grad(k): t[s] = rot(ax, th_s), dt[s] = (-c sin th_s at 0, c cos th_s at ax + 1), prefix, suffix, terms, dq summed in s order.
// th_s = c_s k[ax_s]; the six distinct (axis, c) arguments are taken once each (the same operation on the same operand bits).
w(';; drift::beat_grad(k): (prefix[15], dq[0], dq[1], dq[2]) and bad. Straight line (typed by gate_s1x/author_unrolled.mjs).');
w(';; th_s = c_s k[ax_s] (c_s = SUBS[s].1 / 2, from the table); one l1_sincos per distinct (axis, c).');
w('(func $sx_bgrad (param $k0 f64) (param $k1 f64) (param $k2 f64)');
w('  (result f64 f64 f64 f64 f64 f64 f64 f64 f64 f64 f64 f64 f64 f64 f64 f64 i32)');
const names = [];
for (let a = 0; a < 3; a++) for (const h of ['h', 'f']) names.push(`s${a}${h}`, `c${a}${h}`, `th${a}${h}`);
for (let s = 0; s <= 15; s++) for (let i = 0; i < 4; i++) names.push(`p${s}_${i}`);
for (let s = 1; s <= 15; s++) for (let i = 0; i < 4; i++) names.push(`u${s}_${i}`);
for (let i = 0; i < 4; i++) names.push(`m${i}`, `t${i}`, `ta${i}`, `tb${i}`);
for (let a = 0; a < 3; a++) for (let i = 0; i < 4; i++) names.push(`dq${a}_${i}`);
w('  ' + loc(names) + ' (local $bad i32) (local $x i32)');
const kx = (a) => `(local.get $k${a})`;
for (let a = 0; a < 3; a++) {
  for (const [h, cg] of [['h', 'SX_C0'], ['f', 'SX_C2']]) {
    // c = 1/2 (SUBS size 1) is $SX_C0's value; c = 1 (size 2) is $SX_C2's: SUBS[0] = (0, 1), SUBS[2] = (2, 2)
    w(`  (local.set $th${a}${h} (f64.mul (global.get $${cg}) ${kx(a)}))`);
    w(`  (call $sx_sc (local.get $th${a}${h})) (local.set $x) (local.set $c${a}${h}) (local.set $s${a}${h})`);
    w('  (local.set $bad (i32.or (local.get $bad) (local.get $x)))');
  }
}
const hf = (s) => (SUBS[s][1] === 1 ? 'h' : 'f');
const cconst = (s) => `(global.get $SX_C${s})`;
// t[s] as four values
const tq = (s) => { const a = SUBS[s][0]; const h = hf(s); return [0, 1, 2, 3].map((i) => (i === 0 ? `(local.get $c${a}${h})` : i === a + 1 ? `(local.get $s${a}${h})` : '(f64.const 0)')).join(' '); };
// dt[s]: d[0] = -c sin, d[ax + 1] = c cos, others +0
const dq_ = (s) => { const a = SUBS[s][0]; const h = hf(s); return [0, 1, 2, 3].map((i) => (i === 0 ? `(f64.mul (f64.neg ${cconst(s)}) (local.get $s${a}${h}))` : i === a + 1 ? `(f64.mul ${cconst(s)} (local.get $c${a}${h}))` : '(f64.const 0)')).join(' '); };
w('  ;; prefix[0] = 1; prefix[s + 1] = mul(t[s], prefix[s])');
w('  (local.set $p0_0 (f64.const 1)) (local.set $p0_1 (f64.const 0)) (local.set $p0_2 (f64.const 0)) (local.set $p0_3 (f64.const 0))');
for (let s = 0; s < 15; s++) w(`  (call $sx_mul ${tq(s)} ${args4(`p${s}_`)}) ${set4(`p${s + 1}_`)}`);
w('  ;; suffix[15] = 1 (u15); suffix[s] = mul(suffix[s + 1], t[s]), held for s = 1 .. 14 as u1 .. u14');
w('  (local.set $u15_0 (f64.const 1)) (local.set $u15_1 (f64.const 0)) (local.set $u15_2 (f64.const 0)) (local.set $u15_3 (f64.const 0))');
for (let s = 14; s >= 1; s--) w(`  (call $sx_mul ${args4(`u${s + 1}_`)} ${tq(s)}) ${set4(`u${s}_`)}`);
w('  ;; dq = 0; for s in 0..15: term = mul(suffix[s + 1], mul(dt[s], prefix[s])); dq[ax][c] += term[c]');
for (let a = 0; a < 3; a++) for (let i = 0; i < 4; i++) w(`  (local.set $dq${a}_${i} (f64.const 0))`);
for (let s = 0; s < 15; s++) {
  const a = SUBS[s][0];
  w(`  (call $sx_mul ${dq_(s)} ${args4(`p${s}_`)}) ${set4('m')}`);
  w(`  (call $sx_mul ${args4(`u${s + 1}_`)} ${args4('m')}) ${set4('t')}`);
  for (let i = 0; i < 4; i++) w(`  (local.set $dq${a}_${i} (f64.add (local.get $dq${a}_${i}) (local.get $t${i})))`);
}
w(`  ${args4('p15_')}`);
w(`  ${[0, 1, 2].map((a) => args4(`dq${a}_`)).join(' ')}`);
w('  (local.get $bad))');
w('');

// ---------------------------------------------------------------------------------------------------------------------------
// the jets: monomials e[n] by degree d = 0..3, i = 0..d, j = 0..d-i: (i, j, d-i-j); the pairs (p, q) in p-major order with
// deg(e[p] + e[q]) <= 3, r = the index of the sum. qjmul(f, acc): o[r] += mul(f[p], acc[q]) in pair order; f is the rotation jet of
// one axis and is +0 outside the four monomials (n e_ax), n = 0..3, whose products with a finite acc are +-0 and leave every sum's
// bits unchanged (a sum that starts at +0 is never -0), so only those p are written. sjmul likewise skips pairs where a factor is a
// structural +0 (dl[0], and d2 at degree 0 and 1).
const E = [];
for (let d = 0; d <= 3; d++) for (let i = 0; i <= d; i++) for (let j = 0; j <= d - i; j++) E.push([i, j, d - i - j]);
const mono = (e) => E.findIndex((x) => x[0] === e[0] && x[1] === e[1] && x[2] === e[2]);
const deg = (e) => e[0] + e[1] + e[2];
const PAIRS = [];
for (let p = 0; p < 20; p++) for (let qq = 0; qq < 20; qq++) { const s = [E[p][0] + E[qq][0], E[p][1] + E[qq][1], E[p][2] + E[qq][2]]; if (deg(s) <= 3) PAIRS.push([p, qq, mono(s)]); }
for (let ax = 0; ax < 3; ax++) {
  const P = [0, 1, 2, 3].map((n) => { const e = [0, 0, 0]; e[ax] = n; return mono(e); });
  w(`;; qjmul(rot_jet(${ax}, c, k_${ax}), acc), acc as 80 values (monomial-major, then quaternion component); and bad.`);
  w(`;; rot_jet: th = c k; rots = [[co, s], [-s, co], [-co, -s], [s, -co]]; w_n = c^n / n! (c^n exact: c is 1/2 or 1); j[n e_ax][0] = w_n rots[n][0], j[..][ax + 1] = w_n rots[n][1].`);
  const ps = [];
  for (let m = 0; m < 20; m++) for (let i = 0; i < 4; i++) ps.push(`(param $a${m}_${i} f64)`);
  w(`(func $sx_qj${ax} (param $c f64) (param $kx f64) ${ps.join(' ')}`);
  w(`  (result ${new Array(80).fill('f64').join(' ')} i32)`);
  const ln = ['th', 'sn', 'co', 'w0', 'w1', 'w2', 'w3', 'f0a', 'f0b', 'f1a', 'f1b', 'f2a', 'f2b', 'f3a', 'f3b', 'm0', 'm1', 'm2', 'm3'];
  for (let m = 0; m < 20; m++) for (let i = 0; i < 4; i++) ln.push(`o${m}_${i}`);
  w('  ' + loc(ln) + ' (local $bad i32)');
  w('  (local.set $th (f64.mul (local.get $c) (local.get $kx)))');
  w('  (call $sx_sc (local.get $th)) (local.set $bad) (local.set $co) (local.set $sn)');
  w('  (local.set $w0 (f64.div (f64.const 1) (f64.const 1)))');
  w('  (local.set $w1 (f64.div (local.get $c) (f64.const 1)))');
  w('  (local.set $w2 (f64.div (f64.mul (local.get $c) (local.get $c)) (f64.const 2)))');
  w('  (local.set $w3 (f64.div (f64.mul (f64.mul (local.get $c) (local.get $c)) (local.get $c)) (f64.const 6)))');
  const rots = [['(local.get $co)', '(local.get $sn)'], ['(f64.neg (local.get $sn))', '(local.get $co)'], ['(f64.neg (local.get $co))', '(f64.neg (local.get $sn))'], ['(local.get $sn)', '(f64.neg (local.get $co))']];
  for (let n = 0; n < 4; n++) {
    w(`  (local.set $f${n}a (f64.mul (local.get $w${n}) ${rots[n][0]}))`);
    w(`  (local.set $f${n}b (f64.mul (local.get $w${n}) ${rots[n][1]}))`);
  }
  const fq = (n) => [0, 1, 2, 3].map((i) => (i === 0 ? `(local.get $f${n}a)` : i === ax + 1 ? `(local.get $f${n}b)` : '(f64.const 0)')).join(' ');
  for (let m = 0; m < 20; m++) for (let i = 0; i < 4; i++) w(`  (local.set $o${m}_${i} (f64.const 0))`);
  for (const [p, qq, r] of PAIRS) {
    const n = P.indexOf(p); if (n < 0) continue;
    w(`  (call $sx_mul ${fq(n)} ${args4(`a${qq}_`)}) ${set4('m')}`);
    for (let i = 0; i < 4; i++) w(`  (local.set $o${r}_${i} (f64.add (local.get $o${r}_${i}) (local.get $m${i})))`);
  }
  const outs = []; for (let m = 0; m < 20; m++) for (let i = 0; i < 4; i++) outs.push(`(local.get $o${m}_${i})`);
  w('  ' + outs.join(' '));
  w('  (local.get $bad))');
  w('');
}
// the scalar jets after the product: u[m] = acc[m][0]; dl = u with dl[0] = 0; d2 = sjmul(dl, dl); d3 = sjmul(d2, dl);
// w[m] = f1 dl[m] + f2 / 2 d2[m] + f3 / 6 d3[m]; w[0] = acos(clamp(u0)); the derivatives in fn 4's order.
w(';; omega_jets after the product: u (20 values, acc[m][0]) in; fn 4\'s outputs O0..O29 out.');
w(`(func $sx_jets_tail ${E.map((_, m) => `(param $u${m} f64)`).join(' ')}`);
w(`  (result ${new Array(30).fill('f64').join(' ')})`);
const tl = ['s', 's5', 'f1', 'f2', 'f3', 'cl'];
for (let m = 0; m < 20; m++) tl.push(`dl${m}`, `d2_${m}`, `d3_${m}`, `w${m}`);
w('  ' + loc(tl));
w('  (local.set $s (f64.sqrt (f64.sub (f64.const 1) (f64.mul (local.get $u0) (local.get $u0)))))');
w('  ;; s.powi(5) = s ((s s) (s s))');
w('  (local.set $s5 (f64.mul (local.get $s) (f64.mul (f64.mul (local.get $s) (local.get $s)) (f64.mul (local.get $s) (local.get $s)))))');
w('  (local.set $f1 (f64.div (f64.const -1) (local.get $s)))');
w('  (local.set $f2 (f64.div (f64.neg (local.get $u0)) (f64.mul (f64.mul (local.get $s) (local.get $s)) (local.get $s))))');
w('  ;; f3 = -(1 + 2 u0 u0) / s^5');
w('  (local.set $f3 (f64.div (f64.neg (f64.add (f64.const 1.0) (f64.mul (f64.mul (f64.const 2.0) (local.get $u0)) (local.get $u0))))');
w('    (local.get $s5)))');
w('  (local.set $dl0 (f64.const 0))');
for (let m = 1; m < 20; m++) w(`  (local.set $dl${m} (local.get $u${m}))`);
const z2 = new Set([0]); // d2 is a structural +0 at degree 0 and 1
for (let m = 0; m < 20; m++) if (deg(E[m]) <= 1) z2.add(m);
for (let m = 0; m < 20; m++) { w(`  (local.set $d2_${m} (f64.const 0))`); w(`  (local.set $d3_${m} (f64.const 0))`); }
for (const [p, qq, r] of PAIRS) { if (p === 0 || qq === 0) continue; w(`  (local.set $d2_${r} (f64.add (local.get $d2_${r}) (f64.mul (local.get $dl${p}) (local.get $dl${qq}))))`); }
for (const [p, qq, r] of PAIRS) { if (z2.has(p) || qq === 0) continue; w(`  (local.set $d3_${r} (f64.add (local.get $d3_${r}) (f64.mul (local.get $d2_${p}) (local.get $dl${qq}))))`); }
for (let m = 0; m < 20; m++) w(`  (local.set $w${m} (f64.add (f64.add (f64.mul (local.get $f1) (local.get $dl${m})) (f64.mul (f64.div (local.get $f2) (f64.const 2.0)) (local.get $d2_${m}))) (f64.mul (f64.div (local.get $f3) (f64.const 6.0)) (local.get $d3_${m}))))`);
w('  ;; w[0] = acos(clamp(u0, -1, 1)), the clamp as comparisons');
w('  (local.set $cl (local.get $u0))');
w('  (if (f64.lt (local.get $cl) (f64.const -1)) (then (local.set $cl (f64.const -1))))');
w('  (if (f64.gt (local.get $cl) (f64.const 1)) (then (local.set $cl (f64.const 1))))');
w('  (local.set $w0 (call $sx_acos (local.get $cl)))');
// deriv(c, idx) = c[mono(e)] * f(e0) * f(e1) * f(e2), f(n) = n! as a product of 1..n
const fact = (n) => [1, 1, 2, 6][n];
const factExpr = (n) => (n <= 1 ? (n === 0 ? '(f64.const 1)' : '(f64.const 1)') : n === 2 ? '(f64.mul (f64.const 1) (f64.const 2))' : '(f64.mul (f64.mul (f64.const 1) (f64.const 2)) (f64.const 3))');
const der = (arr, idx) => { const e = [0, 0, 0]; idx.forEach((i) => e[i]++); const m = mono(e); return `(f64.mul (f64.mul (f64.mul (local.get $${arr}${m}) ${factExpr(e[0])}) ${factExpr(e[1])}) ${factExpr(e[2])})`; };
void fact;
const outs = [];
outs.push('(local.get $w0)', '(local.get $u0)');
for (let a = 0; a < 3; a++) outs.push(der('w', [a]));
for (const [a, b] of [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 2]]) outs.push(der('w', [a, b]));
for (const [a, b, c] of [[0, 0, 0], [0, 0, 1], [0, 0, 2], [0, 1, 1], [0, 1, 2], [0, 2, 2], [1, 1, 1], [1, 1, 2], [1, 2, 2], [2, 2, 2]]) outs.push(der('w', [a, b, c]));
for (let a = 0; a < 3; a++) outs.push(der('u', [a]));
for (const [a, b] of [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 2]]) outs.push(der('u', [a, b]));
for (const o of outs) w('  ' + o);
w(')');
// ---------------------------------------------------------------------------------------------------------------------------
// omega_jets(k): acc = [1, 0 ..]; acc = qjmul(rot_jet(ax_s, c_s, k[ax_s]), acc) for s = 0..14; then the tail. And bad.
w('');
w(';; drift::omega_jets(k): fn 4\'s 30 outputs, and bad.');
w('(func $sx_jets (param $k0 f64) (param $k1 f64) (param $k2 f64)');
w(`  (result ${new Array(30).fill('f64').join(' ')} i32)`);
{
  const ln = []; for (let m = 0; m < 20; m++) for (let i = 0; i < 4; i++) ln.push(`a${m}_${i}`);
  w('  ' + loc(ln) + ' (local $bad i32) (local $x i32)');
  for (let m = 0; m < 20; m++) for (let i = 0; i < 4; i++) w(`  (local.set $a${m}_${i} (f64.const ${m === 0 && i === 0 ? 1 : 0}))`);
  const all = []; for (let m = 0; m < 20; m++) for (let i = 0; i < 4; i++) all.push(`(local.get $a${m}_${i})`);
  const setAll = []; for (let m = 19; m >= 0; m--) for (let i = 3; i >= 0; i--) setAll.push(`(local.set $a${m}_${i})`);
  for (let st = 0; st < 15; st++) {
    const ax = SUBS[st][0];
    w(`  (call $sx_qj${ax} (global.get $SX_C${st}) (local.get $k${ax}) ${all.join(' ')})`);
    w(`  (local.set $x) ${setAll.join(' ')}`);
    w('  (local.set $bad (i32.or (local.get $bad) (local.get $x)))');
  }
  w(`  (call $sx_jets_tail ${E.map((_, m) => `(local.get $a${m}_0)`).join(' ')})`);
  w('  (local.get $bad))');
}
// c1c2(k, a) from the jets: c1[b] = kro d1[a] / 3 + k[a] h, h = d2[a][b] / 3; c2[b] = k[a] k[a] / 6 d3[a][a][b] + kro k[a] d2[a][a] / 3
w('');
w(';; drift::c1c2(k, a), Fault::NONE: (c1, c2), and bad. The jets\' outputs by fn 4\'s index; one branch per driven axis.');
{
  const s2 = [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 2]];
  const s3 = [[0, 0, 0], [0, 0, 1], [0, 0, 2], [0, 1, 1], [0, 1, 2], [0, 2, 2], [1, 1, 1], [1, 1, 2], [1, 2, 2], [2, 2, 2]];
  const i2 = (a, b) => 5 + s2.findIndex(([x, y]) => x === Math.min(a, b) && y === Math.max(a, b));
  const i3 = (a, b, c) => { const t = [a, b, c].sort(); return 11 + s3.findIndex((x) => x[0] === t[0] && x[1] === t[1] && x[2] === t[2]); };
  w('(func $sx_c1c2 (param $k0 f64) (param $k1 f64) (param $k2 f64) (param $a i32) (result f64 f64 f64 f64 f64 f64 i32)');
  const jl = []; for (let j = 0; j < 30; j++) jl.push(`j${j}`);
  w('  ' + loc(jl) + ' (local $bad i32) (local $ka f64)');
  w(`  (call $sx_jets (local.get $k0) (local.get $k1) (local.get $k2))`);
  w(`  (local.set $bad) ${jl.slice().reverse().map((n) => `(local.set $${n})`).join(' ')}`);
  for (let a = 0; a < 3; a++) {
    w(`  (if (i32.eq (local.get $a) (i32.const ${a}))`);
    w('    (then');
    w(`      (local.set $ka (local.get $k${a}))`);
    const c1 = [], c2 = [];
    for (let b = 0; b < 3; b++) {
      const kro = b === a ? '(f64.const 1.0)' : '(f64.const 0.0)';
      c1.push(`(f64.add (f64.div (f64.mul ${kro} (local.get $j${2 + a})) (f64.const 3.0)) (f64.mul (local.get $ka) (f64.div (local.get $j${i2(a, b)}) (f64.const 3.0))))`);
      c2.push(`(f64.add (f64.mul (f64.div (f64.mul (local.get $ka) (local.get $ka)) (f64.const 6.0)) (local.get $j${i3(a, a, b)})) (f64.div (f64.mul (f64.mul ${kro} (local.get $ka)) (local.get $j${i2(a, a)})) (f64.const 3.0)))`);
    }
    w(`      (return ${c1.join(' ')} ${c2.join(' ')} (local.get $bad))))`);
  }
  w('  (unreachable))');
}
// the record leaves
const IN = []; for (let i = 0; i < 16; i++) IN.push(`(param $i${i} f64)`);
const INGET = []; for (let i = 0; i < 16; i++) INGET.push(`(local.get $i${i})`);
const zeros = (n) => new Array(n).fill('(f64.const 0)').join(' ');
const leaf = (fn, nout, body) => {
  w('');
  w(`;; fn ${fn}: the record leaf (O0..${nout - 1}, refused)`);
  w(`(func $sxm_r${fn} ${IN.join(' ')} (param $lams_n i32) (result ${new Array(nout).fill('f64').join(' ')} i32)`);
  const ol = []; for (let j = 0; j < nout; j++) ol.push(`o${j}`);
  w('  (local $k0 f64) (local $k1 f64) (local $k2 f64) (local $a i32) (local $bad i32) ' + loc(ol));
  w(`  (if (i32.eqz (call $sxm_valid (i32.const ${fn}) ${INGET.join(' ')} (local.get $lams_n)))`);
  w(`    (then (return ${zeros(nout)} (i32.const 1))))`);
  w('  (call $sxm_k (local.get $i0) (local.get $i1) (local.get $i2) (local.get $i3)) (local.set $k2) (local.set $k1) (local.set $k0)');
  w('  (local.set $a (call $sxm_a (local.get $i4)))');
  w(`  ${body}`);
  w(`  (local.set $bad) ${ol.slice().reverse().map((n) => `(local.set $${n})`).join(' ')}`);
  w(`  (if (local.get $bad) (then (return ${zeros(nout)} (i32.const 1))))`);
  w(`  ${ol.map((n) => `(local.get $${n})`).join(' ')} (i32.const 0))`);
};
const K3 = '(local.get $k0) (local.get $k1) (local.get $k2)';
leaf(3, 16, `(call $sx_bgrad ${K3})`);
leaf(4, 30, `(call $sx_jets ${K3})`);
leaf(5, 3, `(call $sx_vof ${K3})`);
leaf(6, 3, `(call $sx_vdriven ${K3} (local.get $a) (local.get $i5))`);
leaf(7, 6, `(call $sx_c1c2 ${K3} (local.get $a))`);
leaf(9, 12, `(call $sx_eig9 ${K3} (local.get $a) (local.get $i5))`);
leaf(11, 1, `(call $sx_rk ${K3} (local.get $a) (local.get $i5) (i32.trunc_f64_s (local.get $i6)))`);
leaf(12, 1, `(call $sx_rk0 ${K3} (local.get $a) (local.get $i5))`);
leaf(13, 3, `(call $sx_bandvel ${K3} (local.get $a) (local.get $i5) (call $sxm_a (local.get $i6)))`);
leaf(20, 3, `(call $sx_shift ${K3} (local.get $a) (local.get $i5))`);
leaf(21, 3, `(call $sx_phase ${K3} (local.get $a) (local.get $i5) (i32.trunc_f64_s (local.get $i6)))`);
w('');
w(';; fn 22 init: (refused, k0, k1, k2, a, offset, count, lam_end, psi = eig_plus(beat_driven(k, a, lam_start)))');
w(`(func $sxm_r22_init ${IN.join(' ')} (param $lams_n i32) (result i32 f64 f64 f64 i32 i32 i32 f64 f64 f64 f64 f64)`);
w('  (local $k0 f64) (local $k1 f64) (local $k2 f64) (local $a i32) (local $h0 f64) (local $h1 f64) (local $h2 f64) (local $h3 f64) (local $bad i32)');
w(`  (if (i32.eqz (call $sxm_valid (i32.const 22) ${INGET.join(' ')} (local.get $lams_n)))`);
w(`    (then (return (i32.const 1) (f64.const 0) (f64.const 0) (f64.const 0) (i32.const 0) (i32.const 0) (i32.const 0) ${zeros(5)})))`);
w('  (call $sxm_k (local.get $i0) (local.get $i1) (local.get $i2) (local.get $i3)) (local.set $k2) (local.set $k1) (local.set $k0)');
w('  (local.set $a (call $sxm_a (local.get $i4)))');
w(`  (call $sx_eig_bd ${K3} (local.get $a) (local.get $i6)) (local.set $bad) (local.set $h3) (local.set $h2) (local.set $h1) (local.set $h0)`);
w(`  (local.get $bad) ${K3} (local.get $a) (i32.trunc_f64_s (local.get $i8)) (i32.trunc_f64_s (local.get $i9)) (local.get $i7)`);
w('  (local.get $h0) (local.get $h1) (local.get $h2) (local.get $h3))');
// the init leaves of the two functions over LAMS
w('');
w(';; fn 8 init: (refused, k0, k1, k2, a, offset, count, v0 = v_of(k))');
w(`(func $sxm_r8_init ${IN.join(' ')} (param $lams_n i32) (result i32 f64 f64 f64 i32 i32 i32 f64 f64 f64)`);
w('  (local $k0 f64) (local $k1 f64) (local $k2 f64) (local $v0 f64) (local $v1 f64) (local $v2 f64) (local $bad i32)');
w(`  (if (i32.eqz (call $sxm_valid (i32.const 8) ${INGET.join(' ')} (local.get $lams_n)))`);
w('    (then (return (i32.const 1) (f64.const 0) (f64.const 0) (f64.const 0) (i32.const 0) (i32.const 0) (i32.const 0) (f64.const 0) (f64.const 0) (f64.const 0))))');
w('  (call $sxm_k (local.get $i0) (local.get $i1) (local.get $i2) (local.get $i3)) (local.set $k2) (local.set $k1) (local.set $k0)');
w(`  (call $sx_vof ${K3}) (local.set $bad) (local.set $v2) (local.set $v1) (local.set $v0)`);
w(`  (local.get $bad) ${K3} (call $sxm_a (local.get $i4)) (i32.trunc_f64_s (local.get $i8)) (i32.trunc_f64_s (local.get $i9))`);
w('  (local.get $v0) (local.get $v1) (local.get $v2))');
w('');
w(';; fn 10 init: (refused, k0, k1, k2, a, offset, count, lam_end, chi0 = eig_plus(beat_driven(k, a, lam_start)))');
w(`(func $sxm_r10_init ${IN.join(' ')} (param $lams_n i32) (result i32 f64 f64 f64 i32 i32 i32 f64 f64 f64 f64 f64)`);
w('  (local $k0 f64) (local $k1 f64) (local $k2 f64) (local $a i32) (local $h0 f64) (local $h1 f64) (local $h2 f64) (local $h3 f64) (local $bad i32)');
w(`  (if (i32.eqz (call $sxm_valid (i32.const 10) ${INGET.join(' ')} (local.get $lams_n)))`);
w(`    (then (return (i32.const 1) (f64.const 0) (f64.const 0) (f64.const 0) (i32.const 0) (i32.const 0) (i32.const 0) ${zeros(5)})))`);
w('  (call $sxm_k (local.get $i0) (local.get $i1) (local.get $i2) (local.get $i3)) (local.set $k2) (local.set $k1) (local.set $k0)');
w('  (local.set $a (call $sxm_a (local.get $i4)))');
w(`  (call $sx_eig_bd ${K3} (local.get $a) (local.get $i6)) (local.set $bad) (local.set $h3) (local.set $h2) (local.set $h1) (local.set $h0)`);
w(`  (local.get $bad) ${K3} (local.get $a) (i32.trunc_f64_s (local.get $i8)) (i32.trunc_f64_s (local.get $i9)) (local.get $i7)`);
w('  (local.get $h0) (local.get $h1) (local.get $h2) (local.get $h3))');

// the record loop: every output +0; the function's leaf (or init, the beats over LAMS, the end); the outputs; O47
w('');
w(';; one record at address $rec: every output +0, then the function\'s outputs and O47; 1 if not refused');
w('(func $sxm_rec (param $fn i32) (param $rec i32) (result i32)');
const NOUT = { 1: 5, 2: 5, 3: 16, 4: 30, 5: 3, 6: 3, 7: 6, 9: 12, 11: 1, 12: 1, 13: 3, 20: 3, 21: 3 };
{
  const ol = []; for (let j = 0; j < 30; j++) ol.push(`o${j}`);
  const st = []; for (let j = 0; j < 32; j++) st.push(`s${j}`);
  w('  (local $j i32) (local $ref i32) (local $x i32) (local $t i32) (local $off i32) (local $cnt i32) (local $a i32) (local $l f64) (local $le f64)');
  w('  (local $k0 f64) (local $k1 f64) (local $k2 f64) (local $h0 f64) (local $h1 f64) (local $h2 f64) (local $h3 f64)');
  w('  (local $w0 f64) (local $w1 f64) (local $w2 f64) (local $d0 f64) (local $d1 f64) (local $d2 f64)');
  w('  ' + loc(ol));
  w('  ' + loc(st));
  w('  (local.set $j (i32.const 0))');
  w('  (loop $z');
  w('    (call $sx_out (local.get $rec) (local.get $j) (f64.const 0.0))');
  w('    (local.set $j (i32.add (local.get $j) (i32.const 1)))');
  w('    (br_if $z (i32.lt_u (local.get $j) (i32.const 48))))');
  const ins = []; for (let i = 0; i < 16; i++) ins.push(`(call $sx_in (local.get $rec) (i32.const ${i}))`);
  const lamsn = '(i32.load offset=20 (global.get $HEADX))';
  w('  (block $done');
  for (const fn of Object.keys(NOUT).map(Number)) {
    const n = NOUT[fn];
    w(`    (if (i32.eq (local.get $fn) (i32.const ${fn}))`);
    w('      (then');
    w(`        (call $sxm_r${fn} ${ins.join(' ')} ${lamsn})`);
    w(`        (local.set $ref) ${ol.slice(0, n).reverse().map((x) => `(local.set $${x})`).join(' ')}`);
    for (let j = 0; j < n; j++) w(`        (call $sx_out (local.get $rec) (i32.const ${j}) (local.get $o${j}))`);
    w('        (br $done)))');
  }
  // fn 8
  w('    (if (i32.eq (local.get $fn) (i32.const 8))');
  w('      (then');
  w(`        (call $sxm_r8_init ${ins.join(' ')} ${lamsn})`);
  w('        (local.set $w2) (local.set $w1) (local.set $w0) (local.set $cnt) (local.set $off) (local.set $a) (local.set $k2) (local.set $k1) (local.set $k0) (local.set $ref)');
  w('        (local.set $d0 (f64.const 0)) (local.set $d1 (f64.const 0)) (local.set $d2 (f64.const 0))');
  w('        (local.set $t (i32.const 0))');
  w('        (block $e8 (loop $b8');
  w('          (br_if $e8 (i32.ge_s (local.get $t) (local.get $cnt)))');
  w('          (local.set $l (f64.load (i32.add (global.get $SX_LAMS) (i32.shl (i32.add (local.get $off) (local.get $t)) (i32.const 3)))))');
  w('          (call $sx_adia_beat (local.get $k0) (local.get $k1) (local.get $k2) (local.get $a) (local.get $l) (local.get $w0) (local.get $w1) (local.get $w2) (local.get $d0) (local.get $d1) (local.get $d2))');
  w('          (local.set $x) (local.set $d2) (local.set $d1) (local.set $d0)');
  w('          (local.set $ref (i32.or (local.get $ref) (local.get $x)))');
  w('          (local.set $t (i32.add (local.get $t) (i32.const 1)))');
  w('          (br $b8)))');
  w('        (if (i32.eqz (local.get $ref)) (then');
  w('          (call $sx_out (local.get $rec) (i32.const 0) (local.get $d0)) (call $sx_out (local.get $rec) (i32.const 1) (local.get $d1)) (call $sx_out (local.get $rec) (i32.const 2) (local.get $d2))))');
  w('        (br $done)))');
  // fn 10
  const sget = st.map((x) => `(local.get $${x})`).join(' ');
  w('    (if (i32.eq (local.get $fn) (i32.const 10))');
  w('      (then');
  w(`        (call $sxm_r10_init ${ins.join(' ')} ${lamsn})`);
  w('        (local.set $h3) (local.set $h2) (local.set $h1) (local.set $h0) (local.set $le) (local.set $cnt) (local.set $off) (local.set $a) (local.set $k2) (local.set $k1) (local.set $k0) (local.set $ref)');
  w('        ;; U = M2_ID (s0..7), dU[0..2] = 0 (s8..31)');
  for (let j = 0; j < 32; j++) w(`        (local.set $s${j} (f64.const ${j === 0 || j === 6 ? 1 : 0}))`);
  w('        (local.set $t (i32.const 0))');
  w('        (block $e10 (loop $b10');
  w('          (br_if $e10 (i32.ge_s (local.get $t) (local.get $cnt)))');
  w('          (local.set $l (f64.load (i32.add (global.get $SX_LAMS) (i32.shl (i32.add (local.get $off) (local.get $t)) (i32.const 3)))))');
  w(`          (call $sx_run_beat (local.get $k0) (local.get $k1) (local.get $k2) (local.get $a) (local.get $l) ${sget})`);
  w('          ;; returned: dU[0], dU[1], dU[2], U, bad');
  w(`          (local.set $x) ${st.slice(0, 8).reverse().map((x) => `(local.set $${x})`).join(' ')} ${st.slice(8).reverse().map((x) => `(local.set $${x})`).join(' ')}`);
  w('          (local.set $ref (i32.or (local.get $ref) (local.get $x)))');
  w('          (local.set $t (i32.add (local.get $t) (i32.const 1)))');
  w('          (br $b10)))');
  w(`        (call $sx_run_end (local.get $k0) (local.get $k1) (local.get $k2) (local.get $a) (local.get $le) (local.get $h0) (local.get $h1) (local.get $h2) (local.get $h3) ${sget})`);
  w('        (local.set $x) (local.set $o3) (local.set $o2) (local.set $o1) (local.set $o0)');
  w('        (local.set $ref (i32.or (local.get $ref) (local.get $x)))');
  w('        (if (i32.eqz (local.get $ref)) (then');
  for (let j = 0; j < 4; j++) w(`          (call $sx_out (local.get $rec) (i32.const ${j}) (local.get $o${j}))`);
  w('        ))');
  w('        (br $done)))');
  // fn 22
  w('    (if (i32.eq (local.get $fn) (i32.const 22))');
  w('      (then');
  w(`        (call $sxm_r22_init ${ins.join(' ')} ${lamsn})`);
  w('        (local.set $h3) (local.set $h2) (local.set $h1) (local.set $h0) (local.set $le) (local.set $cnt) (local.set $off) (local.set $a) (local.set $k2) (local.set $k1) (local.set $k0) (local.set $ref)');
  w('        (local.set $t (i32.const 0))');
  w('        (block $e22 (loop $b22');
  w('          (br_if $e22 (i32.ge_s (local.get $t) (local.get $cnt)))');
  w('          (local.set $l (f64.load (i32.add (global.get $SX_LAMS) (i32.shl (i32.add (local.get $off) (local.get $t)) (i32.const 3)))))');
  w('          (call $sx_train_beat (local.get $k0) (local.get $k1) (local.get $k2) (local.get $a) (local.get $l) (local.get $h0) (local.get $h1) (local.get $h2) (local.get $h3))');
  w('          (local.set $x) (local.set $h3) (local.set $h2) (local.set $h1) (local.set $h0)');
  w('          (local.set $ref (i32.or (local.get $ref) (local.get $x)))');
  w('          (local.set $t (i32.add (local.get $t) (i32.const 1)))');
  w('          (br $b22)))');
  w('        (call $sx_train_end (local.get $k0) (local.get $k1) (local.get $k2) (local.get $a) (local.get $le) (local.get $h0) (local.get $h1) (local.get $h2) (local.get $h3))');
  w('        (local.set $x) (local.set $o3) (local.set $o2) (local.set $o1) (local.set $o0)');
  w('        (local.set $ref (i32.or (local.get $ref) (local.get $x)))');
  w('        (if (i32.eqz (local.get $ref)) (then');
  for (let j = 0; j < 4; j++) w(`          (call $sx_out (local.get $rec) (i32.const ${j}) (local.get $o${j}))`);
  w('        ))');
  w('        (br $done)))');
  w('    (unreachable))');
  w('  (if (local.get $ref) (then');
  w('    (local.set $j (i32.const 0))');
  w('    (loop $z2');
  w('      (call $sx_out (local.get $rec) (local.get $j) (f64.const 0.0))');
  w('      (local.set $j (i32.add (local.get $j) (i32.const 1)))');
  w('      (br_if $z2 (i32.lt_u (local.get $j) (i32.const 48))))');
  w('    (call $sx_out (local.get $rec) (i32.const 47) (f64.const 1.0))');
  w('    (return (i32.const 0))))');
  w('  (i32.const 1))');
}
console.log(L.join('\n'));

