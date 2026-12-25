# KA, a small arm on the table: results (R41)

REASON.md part 6.3, row "KA a small arm on the table" (bars written at 11d509502, before any read).
Regime of every number here: seed 9, 1,500 steps of F2's recipe, ORIGIN-1's 400 scoring windows of 129 bytes, one
text (TinyStories), the table counted on the first 3,072,000 bytes of TinyStories-valid, which the arm never trains on.

## The finding

**At a width of 36, arm (f) on the 5-byte table meets both bars.** It reads 1.5089 bits a character against the
table's 1.5121 alone: under it by 0.0032 +- 0.0006 a window (ratio 5.53). Its far gain is over the table's by
0.0049 +- 0.0011 (ratio 4.63): the small arm carries context across the window. It pays 54,792 multiply-adds a byte at
the 43rd position and holds 49,011 numbers, under the 65,000 that 20,000 bytes a second leave on this machine.

The bar lines, as the instrument printed them:

```
KA bits bar: D=24 on table 5: 1.5118 bits; table alone 1.5121; table less KA 0.0003 +- 0.0004; ratio 0.74; bar (ratio over 3): MISSED
KA far bar: D=24: G(KA) - G(table) = 0.0008 +- 0.0007; ratio 1.17; bar (ratio over 3): MISSED
KA: at D=24 both bars MISSED
KA bits bar: D=36 on table 5: 1.5089 bits; table alone 1.5121; table less KA 0.0032 +- 0.0006; ratio 5.53; bar (ratio over 3): MET
KA far bar: D=36: G(KA) - G(table) = 0.0049 +- 0.0011; ratio 4.63; bar (ratio over 3): MET
KA: both bars MET at D=36
```

The row allows two cells (24 and 36); the bars are met at 36. The pursuit's row for KA fires: the phone's model is
the table with the small arm on it, and its next runs are seeds 10, 11 and 12, 6,000 steps, the 7-byte table cut to
4.4 MB counted on text the arm does not train on, its forward in WebAssembly beside the table's lookup, and the
counted tier's brief's second part.

Printed with no bar:

```
D=48 on the table: 1.5049 bits; table less KA 0.0073 +- 0.0009 (ratio 8.41); G(KA) - G(table) = 0.0098 +- 0.0018 (ratio 5.52)
D=36 alone (no table, the same windows): 2.1207 bits; it less D=36 on the table 0.6118 +- 0.0099 (ratio 62.06)
D=36 alone against the table: the table under it by 0.6086 +- 0.0099; G(alone) - G(table) = 0.0479 +- 0.0250 (ratio 1.92)
G(D=36 on the table) - G(D=36 alone) = -0.0430 +- 0.0250 (ratio -1.72)
D=96 on the table: 1.5085 bits; table less KA 0.0036 +- 0.0005 (ratio 7.22); G(KA) - G(table) = 0.0045 +- 0.0010 (ratio 4.31)
D=96 against D=48 on the table: D=48 under D=96 by 0.0037 +- 0.0006 (ratio 6.49); G(D=96) - G(D=48) = -0.0053 +- 0.0013
```

At 1,500 steps an arm of width 36 alone is 0.61 bits over the table it is set on; on the table it is under the table.
What the arm adds grows with its width from 24 to 48: 0.0003, 0.0032 and 0.0073 bits. At 96 it adds 0.0036, less
than at 48: at 1,500 steps of F2's recipe the widest arm is the less trained one (D = 96's cell was made after the
02:11 UTC restart, `/home/user/runs/ka/read_f96t.txt` and `read_f96_vs_f48.txt`; its training losses at steps 1,200
and 1,225 equal those the run cut by the restart printed, 1.497 and 1.483).

## The cells

| cell | numbers held | multiply-adds a byte (T = 43; T = 128) | bits | table less the cell | G | bits at step 0 | seconds a step | weights sha256 |
|---|---:|---|---:|---|---:|---:|---:|---|
| table alone (KN, c = 5) | 3,056,704 bytes | none: six lookups | 1.5121 | | -0.0066 | | | |
| D = 24 on the table | 24,611 | 28,464; 40,704 | 1.5118 | 0.0003 +- 0.0004 | -0.0058 | 1.5147 | 0.976 | 2037161c... |
| D = 36 on the table | 49,011 | 54,792; 73,152 | 1.5089 | 0.0032 +- 0.0006 | -0.0017 | 1.5175 | 1.127 | f318db91... |
| D = 48 on the table | 81,475 | 89,184; 113,664 | 1.5049 | 0.0073 +- 0.0009 | 0.0031 | 1.5202 | 1.491 | 2d625409... |
| D = 36 alone | 49,011 | 54,792; 73,152 | 2.1207 | -0.6086 +- 0.0099 | 0.0413 | 8.0038 | 1.304 | 8941cab9... |
| D = 96 on the table (no bar) | 291,971 | 307,392; 356,352 | 1.5085 | 0.0036 +- 0.0005 | -0.0022 | 1.5320 | 5.313 * | d299c632... |

\* D = 96's seconds a step were read on the processor after the restart (Intel Xeon @ 2.80GHz, model 85, stepping 7)
at a load of 11 to 17 on 4 cores; the other cells' on the processor before it (Intel Xeon @ 2.10GHz) at a lighter
load. The two columns are readings on two processors and are not compared.

Bands `m(1..8), m(9..32), m(33..64), m(65..128)` (KP's, as `kn place` forms them): table 1.8962, 1.4753, 1.5040,
1.4820; D = 24 1.8941, 1.4759, 1.5033, 1.4817; D = 36 1.8947, 1.4753, 1.5016, 1.4770; D = 48 1.8932, 1.4747, 1.4971,
1.4715; D = 36 alone 2.4689, 2.1255, 2.1031, 2.0842. The arm's gain on the table sits in the far bands: at D = 36 it
is 0.0000 in places 9 to 32 and 0.0050 in places 65 to 128.

The bits at step 0 are the table's own bits with the arm's start logits added (spread 0.02 a weight, so the start
costs the table 0.0025 to 0.0081 bits). Seconds a step are the training's, one core, on this machine with three to
seven other jobs beside it, so they are a look and not the brief's speed read; the table's own share is read apart:
25 steps of D = 24 back to back gave 0.598 s a step with the table and 0.471 without, so forming the table's rows
(16 windows of 384 predictions a step, a whole 256-way distribution and its logarithms each) costs 0.127 s a step.
The scoring windows' rows are formed once and kept (400 x 128 x 256 f64).

Full weights' digests: D24t `2037161cf6be0547b5fe51f0ca2497065e2ccbd132da4cef0dc8b1b62f8c078c`, D36t
`f318db91b3ace1d3df85827b0ab1fc6f0969a4cda23e979e0d53a133252c743b`, D48t
`2d625409e45741b36f7d93688bba758697cdc22a79adb593e6599c1d91987710`, D36 alone
`8941cab9a9f1adaa859bead5915c69b835da540d3873c750a9aab193e2cdac3a`. Files under `/home/user/runs/ka/cells/`: weights
`arm_f<D>[t].s9.1500.bin`, each place's bits `*.places` (KAP1: u32 windows, u32 places, f64 bits), each window's bits
and G `*.windows.tsv`, the run log `<cell>.log`; the table's places `/home/user/runs/ka/table_c5.places`.

## What it means for a phone

A table of counts and an arm of 49,011 numbers that does 54,792 multiply-adds a byte read text better together than
the table alone, and the arm brings what the table cannot hold, the bytes further back in the window. A phone core can
run that arm at about 20,000 bytes a second, so the fast model is the table with the small arm on it.

## How it is built

- **The width switch** is a cargo feature for each width (`d24`, `d36`, `d48`, `d96`, each turning on `narrow`):
  `D`, `FF = 4 D`, `HD = D / 4` and `G = D / 3` are constants read across `src/beat.rs`, so a feature changes them
  where they are and threads nothing through 1,300 lines. With no feature the constants are the ones every pin was
  made on and no operation changes. A narrow build sums the columns of a table past its last whole 16 one by one over
  `b` in order, as the tiles sum theirs (at D = 24 a head is 6 wide), and counts every matrix product's
  multiply-adds.
- **The table under the arm**: for prediction `j` of a window the table's 256 natural logs of `p_5(. | win[..j])`
  (the window's own bytes before the byte, cut at its first) are added to the arm's logits; the soft-max of the sum is
  formed in f64 and kept in f32 for the reverse pass, which takes the soft-max of the sum less the one-hot. Arm (f)
  predicts symbol `j` at read `(j - 1) mod 3` of position `(j - 1) / 3`, so in a scoring window prediction `j` is KN's
  place `t = j - 1`. With the arm's logits at zero (`wte` = 0) the model reads 1.512135718 on ORIGIN-1's 400 windows,
  the table's 1.512135718 by KN's own path, to the last printed digit.
- **The draw**: the trainer's stream `(9, "windows")`, arm (f)'s 385-symbol window by `train::window_start`; a start
  under 3,072,000 is refused and the next draw taken. At 1,500 steps 24,000 windows were drawn, 4,545 starts refused,
  the least start 3,072,232. The cell with no table draws the same windows.
- **The cost**: `28 D^2 + 6 T D + 256 D` a byte. The code's own count of a forward over `t` built positions is
  `t (84 D^2 + 768 D) + 18 t^2 D`, equal at every width at 48 and 128 positions (D = 24: 4,202,496 and 15,630,336;
  D = 36: 8,045,568 and 28,090,368; D = 48: 13,049,856 and 43,646,976; D = 96: 44,679,168 and 136,839,168): the same
  projection and read-out terms a position, and the whole `t x t` table of scores, of which the causal count keeps
  `t (t + 1) / 2` entries.

## Commands and commits

Code at lane/ka `b44c115b8`; arm (f)'s lane at lane/armf `ba76ee55f` (its head, merged in lane/ka). Binaries built
per width (`cargo build --release -p holon-reason-train --features d<D> --example ka`, target
`/home/user/targets/ka-d<D>`), copied with their digests to `/home/user/runs/ka/bin/`.

```
ka-d24 table                                               # 1.512135718 both ways
ka-d<D> train --seed 9 --table --steps 1500 --out /home/user/runs/ka/cells   # D = 24, 36, 48 (/home/user/runs/ka/cells.sh)
ka-d36 train --seed 9 --steps 1500 --out /home/user/runs/ka/cells            # D = 36 alone
ka-d<D> read --a cells/arm_f<D>t.s9.1500.places --b table_c5.places --bar <D>
ka-d96 train --seed 9 --table --steps 1500 --out /home/user/runs/ka/cells   # D = 96, no bar (/home/user/runs/ka/cells2r.sh, job ag-ka-cells2-r)
ka-d96 read --a cells/arm_f96t.s9.1500.places --b table_c5.places            # no --bar: printed with no bar
```

Not read: D = 24 and D = 36 on the table at 6,000 steps (`--recipe-steps 6000`). The restart at 02:11 UTC cut the
first job (ag-ka-cells2) inside D = 96's cell; the job made again (ag-ka-cells2-r) made D = 96 and is training D = 24
at 6,000 steps (about 2 s a step at a load of 17 to 24 on 4 cores), then D = 36; their logs and places land in
`/home/user/runs/ka/cells/f24t.r6000.log` and `f36t.r6000.log` and are read by the same `ka read` with no bar.

## Tests and planted faults

- Pins (`pins_ka.sh`, default build): after 25 steps arm (a) seed 1 `6f4d4ebb...`, arm (b) seed 1 `879f53db...` and
  arm (f) seed 9 `5cb9ea30626b21b9785c0ccc8c30fada908e42c4786dea095243185362c025a8` (the file made before any edit),
  all three equal.
- `tests/ka.rs`: the width's shapes and count; the row's printed costs and the code's own count; with the arm's logits
  at zero each prediction's nats equal the table's `-ln p`, prediction by prediction (worst 1.42e-14 under the
  derived bound 6.90e-13); the gradient with the table on, worst relative error at h = 0.004: 3.61e-4 (D = 24),
  4.08e-5 (D = 48), under ORIGIN-1's 0.01; no training window of seed 9 at 1,500 or 6,000 steps starts under
  3,072,000; the far statistic by hand. `tests/gradient.rs`'s `armf_gradient` passes at each width (D = 48: worst
  2.77e-3).
- `plants_ka.sh` (FEATURE=d24): 8 of 8 caught: the bias left out of the backward's soft-max (the gradient check), the
  table's row one byte late (zero logits), no refusal (the draw), the band one place late (by hand), the feed-forward
  at 3 D (the shapes and the count), the formula's position one on (the cost), the count without the narrow columns
  (the count), the narrow columns not summed (the gradient).
- `suite_ka.sh`: the crate's whole suite with no feature (every binary green, `pins` among them) and with each width.
  Under a width feature seven tests that read objects of width 192 are marked ignored (`cfg_attr(feature = "narrow",
  ignore)`): the counts 1,100,035 of arms (e) and (f), the pins, RATCHET's engine against v6, two tests that load
  192-wide weights, and `turn_scale_angle_and_common_position`, whose arm (c) direction at a narrow width has
  `gradient . u` of 2.8e-4, where the loss's f32 rounding swamps the quotient (the error grows as `h` falls: 7.4e-3,
  1.7e-2, 5.8e-2).
  The first run of the suite (job ag-ka-suite, on the processor before the restart) was green for no feature, d24,
  d36 and d48 at every binary and for d96 at `lib`, `arm_e`, `arm_f` and `f2r` when the restart cut it. Made again
  from its start on the processor after the restart (job ag-ka-suite-r, logs `/home/user/targets/ka/suite_ka_r/`):
  green for no feature at every binary (`pins` among them: arms (a), (b) and (f) after 25 steps equal their pins on
  this processor), for d24 and d36 at every binary, and for d48 through `kproc` at 07:26 UTC. Its remaining items (d48
  `ntable`, `origin`, `pins`; every d96 binary) wait for a slot at a load of 30 to 36 on 4 cores; their lines land
  in `/home/user/sched/logs/ag-ka-suite-r.log`. d96's `flags`, `gradient`, `ka`, `kproc`, `ntable`, `origin` and
  `pins` have no green line on either processor at 07:26 UTC.

## Credits

A net trained beside a count model, its output added to the count model's in the log domain: Mikolov and co-authors
(2011), a recurrent net trained jointly with a maximum-entropy n-gram model. The table: Cleary and Witten's PPM (1984)
with Witten and Bell's escape (1991), as KN reads it. The arm: this brief's arm (f) (part 6.2), a read at each frame's
close.

## Not claimed

One seed. No WebAssembly speed read of the arm. The table and the arm see different text (the first 3,072,000 bytes
and the rest of the file).
