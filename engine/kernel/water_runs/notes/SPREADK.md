# Lines spread A and spread B (machines 12 and 13): the kernel's spread walk on its long walks, issue #547

The spread walk is built into the kernel on the leading machine as tier S5g (brief 34, `briefs/SPREAD.md`: read
it whole). This branch holds that line's files as they stood at 22:15 UTC on 27 December 2026:
`kernel_s5g.wasm` (sha256 `5b2bbf2f6832b701cc588287ef78094376f7da54e5f7e879253d82b3d282eb5d`), `src_s5g/`,
`build_s5g.sh`, the referee `crates/holon-kernel-ref/src/water5/spread5g.rs` with its test and `pin5g`, and the
hosts `walk5g.mjs`, `scripts5g.mjs`, `map5g.mjs`, `map5g.json`, `wells5g.mjs`. The building line still writes the
gate, its planted faults and the pins, and runs T0, T2, T3 and T6 of the brief. The long walks wait in a queue
there. These two lines walk them now: T4 and T5 on machine 12, the brief's part 6 on machine 13.

## What these lines do and do not do
- They walk and read. They change none of the tier's files (the list above). Where a host fails on the machine,
  the smallest mend goes into a copy under `water_runs/spread/` and the report says which line was mended and why.
- A fault of the module or the host that a walk shows is written in the report with the walk that shows it. The
  lead carries it to the building line. The same for the referee: where it does not compile or a pin misses, the
  report says where, and the walks go on.
- Every walk's row names the module's sha256. Where the lead sends a newer module, the older module's walks are
  kept and marked.
- Walks go to `--out` folders of the line: `water_runs/spread/a/` (machine 12), `water_runs/spread/b/` (machine
  13). The host's own folder `s5g_runs/` is the building line's and stays empty here.
- A spread group's name begins with `s` and its classical twin's with `c`, the rest alike: `walk5g.mjs read` pairs
  them so and reads the free energy that the spread adds. Read the host's first lines and its `read` before naming.
- Real water is not set beside these numbers by these lines. The lead looks at it once, when the walks stand.
- Four walks at once, one thread each, under `nice -n 19`. Commit and push the walks' records as each ends.

## What is known (the leading machine, on trial)
- The host's usage: `node walk5g.mjs NAME KELVIN PS HOT [--mode spread|classical] [--kind 1|2] [--widths own|a,b,c,d]`
  `[--ice] [--side A] [--map FILE] [--hold ps] [--seed n] [--out DIR]`, and `node walk5g.mjs read [--from ps]`.
  `--kind 1` draws coins, `--kind 2` three values. `--map map5g.json` lays a published rigid water (TIP4PQ/2005, our
  arithmetic on its published numbers) in the place of law 7: the control.
- The building line's first looks: with widths of zero the module walks as `kernel_s5s.wasm` by bits over 40
  steps of 120 waters; with no bath the coins' walk gains 0.7 kJ/mol a molecule a ps at 5 fs (three values 0.9);
  with the four baths steered over 1 ps the four mean heats of 20 ps stand within 1 K of 300 K.
- The trial hosts (JavaScript, before the kernel) on the published ice at 240 K, 600 molecules: 0.9251 ± 0.0006
  g/cm3 where nothing pushes; -55.034 ± 0.029 kJ/mol and a push of +64.8 ± 8.0 MPa at a side of 22.0 A; the
  classical walk 0.9522 ± 0.0005 g/cm3. Rings of eight copies carried to all copies take 2.87 ± 0.15% off the
  classical density. On the published liquid at 300 K, 20 ps: 0.997 ± 0.004 g/cm3 and -47.35 ± 0.03 kJ/mol.
- The building line's list for T4 names its walks `sq240w220_1 240 60 10 --ice --side 22.0 --map map5g.json
  --widths 0.000908,0.02083,0.00776,0.01161` and `cq240w220_1 ... --mode classical ...`: 60 ps past 10 ps hot, the
  four widths' squares of the trial (angstrom^2 for the travel, rad^2 for the three turnings).
- A ps of 600 molecules of law 7 costs 18.5 s under the classical walk on the leading machine; the brief's bar for
  the spread walk is at most 2.2 of it.

## Machine 12, spread A: the published water, the control
A1. Set up. Build the referee: `cargo build --release -p holon-kernel-ref --example pin5g --test kernel5g_ref`,
    run `pin5g` and the test. Report what stands. Then one walk of 2 ps of 120 waters to see the host run.
A2. Two checks of the reading, before the long walks. (i) The published ice at 240 K, side 22.0 A, 2 ps,
    `--mode spread --widths 0,0,0,0`: its lines are the classical walk's of the same seed, by the digits printed.
    (ii) The planted fault: the same walk of 20 ps with each width's square doubled reads outside T4's bar on the
    energy. A reading inside the bar is reported as a bar that cannot fail.
A3. T4, the brief's bar, written before the kernel's build: the published ice, 600 molecules, 240 K, reads
    0.925 ± 0.002 g/cm3 where nothing pushes and -55.03 ± 0.05 kJ/mol at 22.0 A. Walk sides 21.9, 22.0, 22.1 and
    22.3 A, 60 ps past 10 ps hot, with the trial's four widths: the spread walk with coins, the spread walk with
    three values, and the classical walk. Twelve walks. `read` tells the side where nothing pushes by a line.
A4. Coins against three values, the bar written here before the run: on A3's ice the two kinds' densities where
    nothing pushes and their energies at 22.0 A agree within two of their joint errors. A difference over three
    joint errors is news: say which kind stands nearer the rings' 2.87 ± 0.15% and the trial's energy.
A5. Each molecule's own widths: A3's sides 22.0 and 22.3 A again with `--widths own`, coins. The bar: the own
    widths' means a kind stand within 0.2 of the trial's four (as ratios to them), and the density where nothing
    pushes meets T4's bar.
A6. The published liquid at 300 K: four slabs of 600 molecules, 40 ps past 10 ps hot, `--widths own`, coins; two
    slabs with three values; four classical slabs. The bar, from the trial: -47.35 ± 0.06 kJ/mol and
    0.997 ± 0.004 g/cm3 on the spread walk.
A7. T5 on every long walk: each kind's mean heat stands within 1 K of the bath. A walk that misses is walked
    again with `--hold 0.2` and both are reported.
A8. The cost: the seconds a ps of each long walk as the logs give them, spread over classical. This is not the
    brief's T6 (a median of five quiet processes): it is a reading of four walks at once, and is said so.

## Machine 13, spread B: law 7, the first measurements of the brief's part 6
B1. Set up as A1 without the referee. One walk of 2 ps of 120 waters of law 7 to see the host run.
B2. Law 7's liquid in a bath of 300 K: four slabs of 600 molecules (four seeds), 60 ps past 10 ps hot,
    `--widths own`, coins. The brief's bar: the density's error at most 0.003 g/cm3. Foretold on trial:
    0.996 ± 0.003 g/cm3.
B3. The classical twins of B2, the same baths: four slabs. The brief names 1.007 ± 0.001 g/cm3 by S5s's bath.
B4. Law 7's ice at 240 K, sides 22.1 and 22.3 A, spread (own widths, coins) and classical. The brief's bar: the
    error of the density where nothing pushes at most 0.003 g/cm3; a third side, 22.2 A, where it is over.
    Foretold on trial: 0.902 ± 0.003 g/cm3 at 235 K; the classical ice 0.927 ± 0.001.
B5. The molecules' own widths in B4's ice, their mean a kind, over the count's widths on the same walk: the
    brief's bar is within 0.2 of 1.
B6. The free energy that the spread adds, by the mean of the two ends, for the liquid and the ice, with its
    error, as `read` gives it from each spread group and its classical twin.
B7. More baths: the liquid at 260, 280 and 350 K, two slabs each, spread and classical; the ice at 200 K at two
    sides, spread and classical. One width a kind overshoots in cold ice (on trial 2.7% of the quantum energy at
    200 K), so 200 K is the walk's lower edge: report the own widths there beside 240 K's.
B8. T5 on every long walk, as A7.
B9. Where machine 12's A4 reports a difference over three joint errors, the lead sends word, and B2 and B4 are
    walked again with three values.

## The report
`water_runs/spread/REPORT_A.md` and `REPORT_B.md`, kept current: each walk's name, the module's sha256, the kind,
the widths, the side or the slab, the ps read, the density, the energy, the four heats, the mean of V_s - V, each
with its error and how the error is formed; each bar with its reading and met or missed, of either sign; what is
not done and why. Lines of at most 118 characters.
