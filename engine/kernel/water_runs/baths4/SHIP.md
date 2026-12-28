# S5g, fourth edition: the ship note

For the session that ships the tier. The register, `CAMPAIGNS.md` and the CI block are not touched on this branch.
The results are `engine/kernel/S5G_RESULTS.md`. The walks one by one are `REPORT.md` beside this file.

## What ships

| file, under `engine/` | what |
|---|---|
| `kernel/kernel_s5g.wasm` | the module, sha256 `315221ec2f2fcb800d3206a2c657de9526f83b40f086327a21bd24ed559ecc2b` |
| `kernel/src_s5g/`, `kernel/build_s5g.sh` | its text and its build |
| `kernel/pins5g.json`, `kernel/pins5g.sha256` | the referee's pins, and six digests |
| `crates/holon-kernel-ref/src/water5.rs`, `src/water5/spread5g.rs` | the referee |
| `crates/holon-kernel-ref/examples/pin5g.rs`, `tests/kernel5g_ref.rs` | the pins' maker and the referee's test |
| `kernel/gate5g.mjs`, `heats5g.mjs`, `scripts5g.mjs`, `wells5g.mjs`, `step_time5g.mjs`, `walk5g.mjs` | the gate |
| `kernel/plants5g.mjs` | the sixteen planted faults |
| `kernel/map5g.json`, `kernel/s5g_runs/` | the published water, and the walks that N3 and N4 read |
| `kernel/briefs/SPREAD.md`, `kernel/PINS5G_SHAPE.md`, `kernel/S5G_RESULTS.md` | the brief, the pins' shape, the results |

`s5g_runs/mend/` holds edition 3b's walks. No gate reads them.

## What is red or open, for the shipping session's word

1. **N3's energy.** -54.991 ± 0.017 kJ/mol a molecule against -54.90 ± 0.05. The bar is not moved. The trial's own
   host, four seeds, reads -54.977 ± 0.028.
2. **T6, the cost.** 2.28 and 2.13 of a step of S5s in two whole runs, and 2.16 to 2.18 alone, against 2.2. It is
   at the bar's edge on this machine, so a run reads it red or green.
3. **T4 holds the control to its older bar**, -55.03 ± 0.05 kJ/mol, and passes on the walks that N3 misses. The two
   bars are 0.13 kJ/mol apart, and one of them is to go.
4. **T3, T6 and N5 have no planted fault that turns them red.** Every other test has one.

N2 is met, and two of its turnings stand over the bath: 0.8 and 1.2 K of 300 K, 2.6 and 4.7 of their errors.

## The checks, from `engine/`

The CI's form takes no cost. It reads 13 of 14 at 373 records with N3 red, so a CI line greps
`S5g kernel gates: 13/14 (373 records)` and is to say that N3 is the red one. N2 walks 280 ps
in it, four processes at once, and the gate takes 250 s on four cores.

```
cargo run -q --release -p holon-kernel-ref --example pin5g >/dev/null
cd kernel && sha256sum -c --quiet pins5g.sha256
node gate5g.mjs --no-cost
```

On a quiet machine, `node gate5g.mjs --second FILE` takes N5's cost against the second edition's module, FILE. That
module is `kernel_s5g.wasm` at the commit `2c94801c`, sha256 `78735eee…`. With no FILE, N5 holds a step under the
noise to the same module's step at rates of zero.

## A register's text, drafted

> S5g is the spread walk: one copy of each rigid water that keeps its nuclei's spread. Each step lays every molecule
> to both sides of its place by its own widths and moves it under the mean of the two pushes. Travel and the three
> turnings have a bath each, and a bath's noise is drawn between the two halves of the move, where it places a spring
> exactly. A published ice at 240 K holds its density and its energy under the step and the baths' rates.

## Not in the tier

- Coins stay the default. Coins against three values under this step is not read.
- Law 7's own numbers with its nuclei right, part 6 of the brief, are not read here.
- The live page does not use this module.
