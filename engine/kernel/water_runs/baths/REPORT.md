# Line baths (machine 15): the spread walk's four baths draw noise (S5g, third edition)

The task is `engine/kernel/water_runs/notes/BATHS.md`. A line is a result as it stands. The machine is x86-64 Linux
with 4 cores, rustc 1.95.0, Node 22, wasm-tools 1.264.0.

## The modules

| edition | `kernel_s5g.wasm`, sha256 | bytes |
|---|---|---|
| second | `78735eee2dfeab9b0470dc678b2075f49dcfc0310280e5f861808264c4128496` | 1,817,465 |
| third (B8') | `ebc4c28961a81afbd91aa55d630abf76ee72eb2ff0c5674c2a769054a1616819` | 1,819,016 |

## Task 1: what stands on this machine, the second edition

- `bash build_s5g.sh` gives the second edition's module by bits, sha256 `78735eee…`.
- `cargo test --release -p holon-kernel-ref --test kernel5g_ref` passes 6 of 6.
- `node gate5g.mjs --no-cost --no-walks` reads 7 of 7 green, 288 records. T6 and the long walks are left out by
  the flags.

## Tasks 2 and 3: B8' in the referee and in the module

- The referee is `Mirror::g_noise`, `g_noises` and `g_bath` in `water5/spread5g.rs`. The module is `$g_noise`,
  `$g_noises`, `$g_rate` and `$g_bath` in `src_s5g/9z_spread5.wat`.
- The call is `g_noise(g0, g1) -> i32`: the rates a ps, travel's and the three turnings'. It returns 0. It refuses
  with code 3 before a start and with code 4 where a rate is not from 0 to 1,000 a ps. A start sets both to 0.
- `g_read(28)` and `g_read(29)` give the two rates. The baths' draws stand at `g_base() + 0xE0000`, six f64 a
  molecule. The words of the rates are at 368 and 376 of the spread's page.
- **N0, the bar: by bits, every record.** The second edition's 288 records of six scripts are the third edition's
  referee's by bits, and the third edition's module's by bits. Met.
- N0's planted fault, a rate of 0 read as 1 a ps: five scripts are red, the first at `spread` call 13. Caught.
- **N1, the bar: by bits.** The script `noise` is 120 waters of law 7, coins, the trial's four widths, rates of 10
  and 40 a ps, 40 steps, then one kind's rate at 0, the classical walk, the drift free and the rates' bounds: 85
  records. The module is the referee's by bits on all 85 at its first run. 373 records in all. Met.
- N1's planted fault, the turnings' draws keyed as travel's: `noise` is red at call 15, the first step. Caught.
- The referee's test passes 6 of 6 on the third edition's pins.
- `pins5g.json` is sha256 `1519abe9bfbd294d…`, 77,554 bytes. `pins5g.sha256` holds the six digests.

## Choices made in the build, each for the leading session to overrule

1. **A bath's key stands in a plane of its own.** `BATHS.md` keys a bath's draw by the motions 6 to 11. A side's
   key is the number `6 molecule + motion + 1`, so motion 6 of molecule `m` is motion 0 of molecule `m + 1`: under
   three values the bath's draw on one molecule is its neighbour's side. The bath's key is that number with bit 32
   set. No side's key has bit 32, so no bath's draw shares a word with a side's at any step.
2. **A kind's heat under noise is the mean of the two heats.** `g_read(5..8)` and their sums hold half the sum of
   the kind's heat before the bath's step and after it, which is the heat that the steer takes. A kind whose rate
   is 0 holds the heat before its factor, as in the second edition.
3. **A rate is a kind's own.** With `g0` over 0 and `g1` at 0 travel draws noise and the turnings keep factors.
4. **The classical twin has rates of 0** where `--bath` is not given: its four baths are the second edition's.

## The host

`node walk5g.mjs NAME KELVIN PS HOT ... [--bath g0,g1]`: the rates a ps, travel's then the turnings'. Where the
flag is not given `--mode spread` has `10,40` and `--mode classical` has `0,0`. `--bath 0,0` gives the second
edition's baths. A walk's first line names the rates. `scripts5g.mjs`'s `spread(m, { bath: [g0, g1] })` makes the
call after `g_baths`.

## Not done yet

Tasks 4 to 7: N2, N3, N4, N5, the walks with three values, the gate's and the plants' new rows, the brief.
