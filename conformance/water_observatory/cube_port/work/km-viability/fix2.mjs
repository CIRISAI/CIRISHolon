// Figures added in the second pass of km-viability.md (the checker's faults of 2026-12-21).
// Every input is a record line, cited beside it. Run: nice -n 19 node fix2.mjs
const f = (x, d = 4) => Number(x).toPrecision(d);
const YEAR = 365.25 * 86400;                      // Julian year, as km.mjs
const out = [];
const p = (k, v, how) => out.push(`${k} = ${v}${how ? `\n    ${how}` : ''}`);

// 1. The drift on the 1 km wave at tiers 72 to 74 (km.mjs constants).
const lP = 1.616255e-35, K = 4 * Math.sqrt(Math.log(2)) / 3;   // ClosedGroup.lean:342-369; frame.rs:39-40
const cell = K * lP, site = cell / 2;                          // SPEC_READER.md:148
const frame = cell / 299792458;                                // one cell a frame
const S = 0.36 ** 2 * 0.48 ** 2 + 0.36 ** 2 * 0.8 ** 2 + 0.48 ** 2 * 0.8 ** 2;  // one_walk.tex:1402; tier-reader/REPORT.md:64
const k = 2 * Math.PI / 1000;
for (const J of [72, 73, 74]) {
  const r = k * 3 ** (J - 1) * site;                           // r per site of the tier below (the pin's r: side 18 -> 6, per side-18 site)
  const kc = k * 3 ** J * cell;                                // k cell_J = 6 r
  const tf = (1 / 60) / (3 ** J * frame);                      // tier frames in a 60 Hz drawn frame
  p(`tier ${J}`, `r (per site of tier ${J - 1}) ${f(r)}; k cell_J ${f(kc)} = ${f(kc / r)} r; price 30.9561 r^3 ${f(30.9561 * r ** 3)}; `
    + `against the walk (S/6)(k cell_J)^3 = 36 S r^3: ${f(36 * S * r ** 3)} a tier frame, ${f(36 * S * r ** 3 * tf)} rad a drawn frame; `
    + `against the view below 32 S r^3: ${f(32 * S * r ** 3 * tf)} rad a drawn frame; the view below against the walk 4 S r^3: ${f(4 * S * r ** 3 * tf)} rad`);
}
p('S; 36 S; 32 S; 4 S', `${f(S, 6)}; ${f(36 * S, 6)}; ${f(32 * S, 6)}; ${f(4 * S, 6)}`, 'fine tier over a tier frame: 3 x (S/6)(2r)^3 = 4 S r^3; 36 S - 4 S = 32 S');

// 2. Side 54 a hop: the runs and their regimes (ab/proto_checks.out:11; gates_final.txt:15; t_reader.mjs:356-363).
const hop54free1 = 86.0 / 15, hop54puls4 = 109.9 / 15, hopRD12 = 98.4 / 15, hop18 = 0.211;
p('side 54 ms a hop', `one tier free ${f(hop54free1)}; four tiers, pulses on tier 0: run ${f(hop54puls4)}, G-RD12 ${f(hopRD12)} (rd_init(54, 4, 1, ...): encmask 1)`);
const t0 = 54 ** 3 * 15, extra = 18 ** 3 * 5 + 6 ** 3 * 1;      // 15 fine hops: tier 1 hops 5 times, tier 2 once, tier 3 not at all
p('tiers 1 to 3 site-hops over tier 0 in 15 fine hops at side 54', `${extra} / ${t0} = ${f(100 * extra / t0, 3)} %`);
p('kernel ms a wall second at 60 hops', `side 18 ${f(60 * hop18)}; side 54 one free tier ${f(60 * hop54free1)}; four tiers, pulses on tier 0 ${f(60 * hop54puls4)}`);
p('6x emulation, side 54', `one free tier ${f(6 * hop54free1)} ms a hop, at most ${f(1000 / (6 * hop54free1))} hops a second; four tiers, pulses on tier 0 ${f(6 * hop54puls4)} ms, at most ${f(1000 / (6 * hop54puls4))}`, 'ATOMS_BEFORE_AFTER.md:52');

// 3. S5a's kernel step, two M10 reads (scene 1, Node, one thread, nice -n 19, pins5.json absent).
const rust = 11.2 / 19000;                                     // s5-build.md:447 prints 11.2 s for 19,000 steps and 0.59 ms a step
p('the referee step', `${f(rust * 1e3)} ms (11.2 s / 19,000); one simulated second of S5a, 4e14 steps: ${f(4e14 * rust, 3)} s = ${f(4e14 * rust / YEAR, 3)} years`);
for (const [name, us] of [['gate5_run1.log:25 (20:10:36Z)', [1641.1, 1333.7]], ['plants5_run1.log:26 (control, 20:26:02Z)', [1289.6, 1022.7]]]) {
  const [u, fr] = us.map((x) => x * 1e-6);
  p(`M10 ${name}`, `step ${f(fr * 1e3)} framed to ${f(u * 1e3)} ms unframed; over the referee ${f(fr / rust)} to ${f(u / rust)}; `
    + `a check of 8 steps ${f(8 * fr * 1e3)} to ${f(8 * u * 1e3)} ms; at 64 steps a second ${f(64 * fr * 1e3)} to ${f(64 * u * 1e3)} ms; `
    + `at 240 ${f(240 * fr * 1e3)} to ${f(240 * u * 1e3)} ms; 6x emulation a check ${f(48 * fr * 1e3)} to ${f(48 * u * 1e3)} ms; `
    + `one simulated second of S5a ${f(4e14 * fr / YEAR, 5)} to ${f(4e14 * u / YEAR, 5)} years`);
}

// 4. The molecules one wasm32 memory holds at S5a's layout (km.mjs:441-443; SPEC_S5.md:44, :56-70).
const PAGE = 65536, B_MOL = 5 * 72 + 32 + 48 + 4 + 4, B_FIXED = 36 * 32 + 15 * 8 + 640 * 52;
p('one memory', `(2^32 - 486 pages (${486 * PAGE} B, S0 to S4) - ${B_FIXED} B (ELEM5 1,152 + ROW5 120 + MARKS5 33,280)) / ${B_MOL} B = ${Math.floor((2 ** 32 - 486 * PAGE - B_FIXED) / B_MOL)}`);

// 5. The cell chart's two drives (RESPONSE1_RESULTS.md:12, :179, :180, :214).
p('cell chart, pooled 36 cycles', '50 m/s, three longitudinal seeds: D 0.622 against floor 0.492 (branch (b), OPEN); 200 m/s control: D 0.310 against floor 0.342 (AT FLOOR)');
console.log(out.join('\n'));
