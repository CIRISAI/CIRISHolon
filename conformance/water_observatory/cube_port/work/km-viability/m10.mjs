// The page's frame time on S5a's own kernel step, read from the first kernel gate run.
// Source of the step: engine/kernel/s5_runs/gate5_run1.log:25 (M10, scene 1, 2026-12-21T20:10:36Z,
// 3 of 8 gates green, pins5.json absent; uncommitted). Other anchors as cited per line.
// Run: nice -n 19 node m10.mjs
const f = (x, d = 4) => Number(x).toPrecision(d);
const YEAR = 365.25 * 86400;                 // Julian year, as km.mjs
const unframed = 1.6411e-3, framed = 1.3337e-3; // s a step (gate5_run1.log:25)
const rust = 11.2 / 19000;                   // s a step, the Rust referee path (s5-build.md:447)
const est = 0.5e-3;                          // s a step, estimate (SCAFFOLD.md:508)
const FSUB5 = 8;                             // steps a check (SPEC_S5.md:192)
const frame60 = 1 / 60;
const hop18 = 0.211e-3, hop54 = 7.327e-3;    // s a hop: cube-port.md:525; ab/proto_checks.out:11 (four tiers)
const out = [];
const p = (k, v, how) => out.push(`${k} = ${v}${how ? `\n    ${how}` : ''}`);

p('step', `unframed ${f(unframed * 1e3)} ms, framed ${f(framed * 1e3)} ms; Rust ${f(rust * 1e3)} ms; estimate ${f(est * 1e3)} ms`);
p('kernel over Rust', `${f(unframed / rust)} unframed, ${f(framed / rust)} framed`);
p('kernel over estimate', `${f(unframed / est)} unframed, ${f(framed / est)} framed`);
const chkU = FSUB5 * unframed, chkF = FSUB5 * framed;
p('a check of 8 steps', `${f(chkU * 1e3)} ms unframed, ${f(chkF * 1e3)} ms framed; a 60 Hz frame ${f(frame60 * 1e3)} ms`);
for (const r of [8, 64, 240]) p(`kernel a wall second at ${r} steps a second`, `${f(r * unframed * 1e3)} ms unframed, ${f(r * framed * 1e3)} ms framed`);
p('water view, worst drawn frame (one check; the canvas shows one row at a time, cube-on-s5.md:326)', `${f(chkF * 1e3)} to ${f(chkU * 1e3)} ms`);
p('both rows in one frame (one check and one hop), side 18; side 54 four tiers', `${f((chkF + hop18) * 1e3)} to ${f((chkU + hop18) * 1e3)} ms; ${f((chkF + hop54) * 1e3)} to ${f((chkU + hop54) * 1e3)} ms`);
// The record's phone emulation: 6x CPU throttle (ATOMS_BEFORE_AFTER.md:52)
p('6x emulation: a check', `${f(6 * chkF * 1e3)} ms framed, ${f(6 * chkU * 1e3)} ms unframed; over a 60 Hz frame ${f(6 * chkF / frame60)} to ${f(6 * chkU / frame60)} times`);
p('6x emulation: kernel a wall second at 64 steps a second', `${f(6 * 64 * framed * 1e3)} to ${f(6 * 64 * unframed * 1e3)} ms`);
// One simulated second of S5a's own 144 molecules: 1 s / 2.5 fs = 4e14 steps (SPEC_S5.md:210)
const steps = 1 / 2.5e-15;
p("one simulated second of S5a's 144 molecules", `${f(steps * unframed)} s = ${f(steps * unframed / YEAR, 5)} years unframed; ${f(steps * framed)} s = ${f(steps * framed / YEAR, 5)} years framed`);
// 1 km^3 at 33.4 a cubic nm (tip3p.rs:52): 3.34e37 molecules, 2.31944e35 slabs of 144
const slabs = 3.34e37 / 144;
p('one simulated second of 1 km^3, slabs tiled, on the kernel step', `${f(slabs * steps * unframed)} s unframed`);
p('quench5 and framed5 wall (gate5_run1.log:25)', '25,550 ms and 388 ms');
console.log(out.join('\n'));
