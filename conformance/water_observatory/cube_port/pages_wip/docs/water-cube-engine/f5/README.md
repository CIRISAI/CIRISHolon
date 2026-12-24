# The flow's reference, on whole numbers

Work in progress. Nothing here is certified and nothing here is the kernel. This folder is the rules of brief 4
(`engine/kernel/briefs/FLOW.md`) run once in JavaScript before the referee and the kernel are written from the
brief, with the logs of that run. A composite's mass and energy and each face's momentum are integers held in
doubles, which hold an integer exactly under 2^53.

## Files

| file | what it is |
|---|---|
| `flow5.mjs` | the reference: the stores, the passes of a tick, the pool, the settle, the ledgers, the digest, and a counter for every rule |
| `flow_model.mjs` | the brief's calls (`f_begin` to `f_digest`) and refusals on the reference |
| `reader_wasm.mjs`, `paths.mjs` | the phases module's own reader (`engine/kernel/kernel_s5p.wasm`) behind the model's interface |
| `ref5f.mjs` | writes `engine/kernel/ref5f.json`: the digest at every record of every script the reference stands for, on the module's reader: 32 scripts, 314 records |
| `t_books5.mjs` | a script with the five ledgers summed after every tick |
| `t_cover5.mjs` | which rules the scripts reach |
| `t_scenes5.mjs`, `t_checks5.mjs` | the scenes with their rows, and with their tests |
| `t_scripts.mjs`, `t_try5.mjs`, `t_refuse5.mjs`, `t_wamp.mjs` | a script's records; a script given as JSON; the refusals; a wave's swing period by period |

The scripts, the refusals and the scenes' readings and tests are the build's own files, beside the kernel:
`engine/kernel/scripts5f.mjs` (23 short scripts at 5 a side, nine scenes and the bench column), `refuse5f.mjs`
(71 calls, 54 refused), `scenes5f.mjs` and `checks5f.mjs` (the brief's F4 to F11).

Run from this folder, for example `node t_checks5.mjs wave9 freeze9` or `node t_books5.mjs rest5 boil5`. The
reference reads the sheet through `../k5/phases_model.mjs`; `ref5f.mjs` and `t_scripts.mjs wasm` read it through
the module. The two readers give the same digest at each of the 161 records of 15 scripts. The referee in Rust
(`engine/crates/holon-kernel-ref/src/water5/flow.rs`), on 64-bit integers, gives `ref5f.json`'s digest at each of
the 314 records.

## What the logs hold (`out/`)

- `books.txt`: 21 of the 23 short scripts close all five ledgers (mass, energy, three momenta) to 0 after every
  tick. `off5` and `clip5` drive a store past 2^53, 2^53.4 and 2^60.7, and open there: a double no longer holds
  the integer. The kernel and the referee hold 64-bit integers.
- `cover.txt`: every rule is reached by a script; no counter reads 0.
- `refuse.txt`: every return and code as the brief lists them; the thirty calls refused with a state held leave
  the digest as it was.
- `scenes_9.txt`, `scenes_long.txt`: the rows of the nine scenes and of the column: digest, ticks, ice and steam
  by mass, each layer's temperature.
- `checks_9.txt`, `checks_long.txt`: the scenes' tests, all green:

| scene | read |
|---|---|
| `rest9`, 2,000 ticks | no level face holds momentum; no z face holds more than 1 unit; a full composite's pressure is the weight above it within 8.5e-13 |
| `wave9`, `wave15` | mean period 45.188 s and 45.470 s against the theory's 45.663 s, 1.04% and 0.42% under; first swing 10.321 m and 10.363 m against 10.372 m; the sixth swing 0.81 and 0.86 of the first |
| `freeze9` | ice 36.7%, 59.1%, 80.2%, 100% at 30, 60, 90, 120 s from the top down; 37.4%, 10.8%, none at 150, 180, 210 s over the hot floor, from below |
| `boil9` | steam 0.47%, 0.76%, 1.04% at 90, 120, 150 s; the lid returns 3.11% of the water |
| `triple9` | at 150 s ice in 28 composites, 93 mostly steam, 324 liquid alone, each within 0.183 K of 273.16 K |
| `ice6_9`, `ice7_9` | ice VI all at 210 s at 310.00 K to 310.95 K; ice VII 94.0% at 60 s and all at 150 s at 449.981 K to 450.011 K |
| `sc9` | one phase in each of the 729 composites from 90 s; 664.49 K to 668.31 K at 150 s |
| `pump` | a column 9 cm tall, its vapour let out to 300 Pa: all ice at 264.8 K at 36 s after 12,204,565 ticks to 40 s; 16.26% of the water gone at 36 s against a heat balance of 16.25% |

In every scene 0 reads leave the sheet, 0 amounts are refused, and each ledger is 0 after every tick.
