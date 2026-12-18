// The lines of HAND-5 light's read at lam = 1 and of its integral gates and plants (HAND5_STAKE.md sections 3 and 4,
// HAND5_AMEND1.md section 4, SPEC_HAND5_DRIVE.md section 3 with amendments 2 and 3), as hand5_gdrive.mjs arguments.
// One line a row: <id> <TAB> <args>. An argument I0:<field>:<plants> is the bits of that I0 line's result, filled in
// by run_lines.sh from the results file when the line runs. Caps and limits as COST_AMEND1.txt: max_evals four times
// the forecast 1.51e9 (r / 2.56e-6)^-0.64 rule points (r = tol / q^2), never below 4e8; the timeout twice the forecast
// at the measured rate (points a second for the field, --rate0 and --rate1), in card seconds (the driver's --slice).
// usage: node light_lines.mjs <set> [--rate0 pts_per_s] [--rate1 pts_per_s]
//   sets: i0 (the link I0s, forward and reversed), gates (G-W4, G-W9 and P-W8, P-W3, P-W10), read (the 108 lines),
//         gw6b (G-W6 part (b)'s reversed lines and P-W10's, HAND5_AMEND2), pw7 (P-W7's 54 lines); gw6 (the stake's 54
//         reversed lines) is not taken (HAND5_AMEND2 section 5)
const args = process.argv.slice(2);
const set = args[0];
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? Number(args[i + 1]) : d; };
const rate0 = opt('--rate0', 3.6e6); // scalar rule points a second on the device (register layout, GATE_HAND5_GPU_reg1)
const rate1 = opt('--rate1', 6.0e5); // link rule points a second (1.77M calls, about 3 a point)
const rateI0 = 2.22e6; // I0 rule points a second (COST_I0.txt)
const LAM = '1';
const QS = ['0.035', '0.025', '0.0175', '0.0125', '0.00875', '0.00625'];
const QMIN = 0.00625;
const T = (q) => 1e-10 * (q / QMIN) * (q / QMIN);
const T2 = (q) => 10 * T(q);
const fmt = (x) => String(Number(x.toPrecision(12)));
const forecast = (tol, q) => (q > 0 ? 1.51e9 * Math.pow((tol / (q * q)) / 2.56e-6, -0.64) : 0);
const rows = [];
const line = (id, field, axis, q, tol, plants, extra, fpts) => {
  const fp = fpts ?? forecast(tol, Number(q));
  const cap = Math.max(4e8, 4 * fp);
  const rate = extra.startsWith('--i0') && !extra.includes('I0:') ? rateI0 : (field === 0 ? rate0 : rate1);
  const to = Math.max(3600, Math.ceil(2 * fp / rate));
  rows.push(`${id}\t${LAM} ${field} ${axis} ${q} ${fmt(tol)} ${plants} 4 ${Math.round(cap)} ${extra} --timeout ${to}`.trim());
};
const trans = (a) => [((a + 1) % 3) + 1, ((a + 2) % 3) + 1];
const I0TOL = T(QMIN) / 4; // one quarter of the smallest tolerance any link line is read at
const I0FP = 2.4e10; // COST_I0.txt: 7.14e8 (tol / 2.5e-8)^-0.51 at 2.5e-11
if (set === 'i0') {
  for (const pl of [0, 16]) for (const f of [1, 2, 3]) line(`I0_f${f}_p${pl}`, f, 0, '0.035', I0TOL, pl, '--i0', I0FP);
} else if (set === 'gates') {
  // G-W9: the scalar's mass term at q = 0, tol 1e-13; P-W8 the same with plants 0x08 (forecast: the spike's I0 law)
  line('GW9', 0, 0, '0.035', 1e-13, 0, '--i0', 1e8);
  // P-W8's line at 1e-6 (SPEC_HAND5_DRIVE_AMEND6): it convicts at 1e-3
  line('PW8', 0, 0, '0.035', 1e-6, 8, '--i0', 7.14e8 * Math.pow(1e-6 / 2.5e-8, -0.5));
  // G-W4: the longitudinal link (field a + 1 along a) at 3e-6 q^2, ID at three quarters; Z_B at q = 0.05 from the
  // first transverse link at the same tolerance
  for (let a = 0; a < 3; a++) {
    for (const q of ['0.05', '0.1', '0.2']) {
      const tol = 0.75 * 3e-6 * Number(q) * Number(q);
      line(`GW4_long_a${a}_q${q}`, a + 1, a, q, tol, 0, `--i0 I0:${a + 1}:0`);
    }
    const f = trans(a)[0];
    line(`GW4_trans_a${a}_q0.05`, f, a, '0.05', 0.75 * 3e-6 * 0.0025, 0, `--i0 I0:${f}:0`);
  }
  // P-W3: the pair sum of E's contact left out, the link A_1 on axis 0 at the window's q, at T2(q), its own I0
  line('PW3_I0', 2, 0, '0.035', T2(QMIN) / 4, 2, '--i0', 7.14e8 * Math.pow((T2(QMIN) / 4) / 2.5e-8, -0.51));
  for (const q of QS) line(`PW3_q${q}`, 2, 0, q, 0.75 * T2(Number(q)), 2, '--i0 I0:2:2');
  // P-W10's line is in the gw6b set (HAND5_AMEND2 section 4)
} else if (set === 'gw6b') {
  // G-W6 part (b) (HAND5_AMEND2 section 3): the reversed lines of the three pairs, whose forward lines are read lines;
  // P-W10's line on the scalar pair (section 4)
  line('gw6b_s_a0_q0.035_T', 0, 0, '0.035', T(0.035), 16, '--abs-mass --box-digest');
  line('gw6b_f2_a0_q0.035_T', 2, 0, '0.035', 0.75 * T(0.035), 16, '--i0 I0:2:16 --abs-mass --box-digest');
  line('gw6b_f3_a0_q0.00625_T', 3, 0, '0.00625', 0.75 * T(0.00625), 16, '--i0 I0:3:16 --abs-mass --box-digest');
  line('gw6b_PW10_s_a0_q0.035_T', 0, 0, '0.035', T(0.035), 32, '--abs-mass --box-digest');
} else if (set === 'read' || set === 'gw6' || set === 'pw7') {
  // the scalar lines first (they need no I0), then the links; every read line carries the absolute mass and the box
  // digest (extra fields only), which G-W6 part (b) reads on three of them
  const pl = set === 'gw6' ? 16 : 0;
  const ex = set === 'read' ? '--abs-mass --box-digest' : '';
  const tolsOf = (q) => (set === 'pw7' ? [['T2', 1e-4]] : (set === 'gw6' ? [['T', T(Number(q))]] : [['T', T(Number(q))], ['T2', T2(Number(q))]]));
  for (const q of QS) for (let a = 0; a < 3; a++) for (const [tn, tol] of tolsOf(q)) line(`${set}_s_a${a}_q${q}_${tn}`, 0, a, q, tol, pl, ex);
  for (const q of QS) for (let a = 0; a < 3; a++) for (const [tn, tol] of tolsOf(q)) {
    for (const f of trans(a)) line(`${set}_f${f}_a${a}_q${q}_${tn}`, f, a, q, 0.75 * tol, pl, `--i0 I0:${f}:${pl} ${ex}`.trim());
  }
} else {
  console.error('usage: node light_lines.mjs <i0|gates|read|gw6b|pw7> [--rate0 r] [--rate1 r]');
  process.exit(2);
}
console.log(rows.join('\n'));
