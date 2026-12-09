# DRIVE-PROGRAM-1 results: the drive is the hand that picks the walk's frames

Stake `DRIVE_PROGRAM1_STAKE.md`, frozen `344bd2e9` (draft `8cc59ec6`, blind review `af391aed`, applied in one pass; audit
ADMITTED). Instrument `da96ad27`, harness fix `adf2b547` (a trap read as G3 RED; no criterion changed, nothing read).
Tier DP1 `engine/kernel/dp1/86_drive_program1.wat` (hand-written WebAssembly, 0 imports, 11,439 bytes, CPU only),
referee `engine/crates/holon-closure/examples/drive_program1.rs` on `frames_exact`. Run 2026-12-09, exact arithmetic in
`Z[zeta]`, `zeta = exp(i pi / 32)`. Records: `drive_program1/` (`gates.txt`, `plants.txt`, `reads.txt`, `reported.txt`
and the referee's JSON).

## The finding

**Set how long the hops are, and a thing that never changes its momentum feels another mode's frame, exactly. A
schedule of drive settings is a program: BARRINGTON-1's NAND trees run with the drive's setting as the only input per
frame, on a kernel tier, with no bench.**

1. **The drive picks a mode (L1, forced and gated).** A thing at mode `k` under setting `m` (every hop on axis `a`
   `m_a` times as long) feels `U(m1 k1, m2 k2, m3 k3 mod 32)`: 524,288 of 524,288 on all 32,768 modes and 16 settings,
   in the tier and the referee, the driven frame built as the hop repeated and compared with the closed form at the
   scaled mode.
2. **The program runs (L2-RUNS).** 125,887,462 driven frames; 70,738 of 70,738 values exactly `c` where the NAND tree is
   true and exactly `1` where it is false: depths 1 to 4 on every input and depth 5 on 4,098 inputs from
   `k* = (8, 4, 2)`, depths 1 to 3 from `(1,1,1)`, `(24,12,6)` and `(8,28,30)`. `6 * 4^d - 5` frames per input, the mode
   read back unchanged after every run. From `k*` every setting is at most 4: the thing's hops run at most 4 cells per
   frame on axis 3 and 1 on the others.
3. **The start fixes the class (L2B-AS-DERIVED).** From a 4-grid start `(8,8,8)` the drive reaches 8 distinct frames,
   generating a group of order 8 whose largest element order is 4 (`Q_8`). From `(4,4,4)` with one axis driven at a time
   it reaches 20 distinct frames generating order 48, largest element order 8 (`2O`). From `(4,4,4)` with every setting
   it reaches 80 distinct frames; their closure passes 128 elements; 64 of the 512 driven frames have a trace outside
   `Z[zeta]`, so infinite order; BARRINGTON-1's 8-grid triple holds as driven frames. Seven of seven.
4. **The drive gives the kick's frames with the mode unchanged (L3-SAME).** X2's 15 frames are reached from every one of
   the 11,520 starts of `U8`, 172,800 of 172,800 exact. By mode, exactly those 11,520 starts reach all 15. From `(1,1,1)`
   the settings in `(-16, 16]^3` give the frames of all 32,768 modes, 32,768 of 32,768. Their list digest
   `cbcd4ca348280a85` is the closed-form frame list's in G1.
5. **The cone (L4-FILLED).** Driven by `M`, the front is exactly `M T` cells, nothing lies beyond it, and the walk is the
   undriven walk dilated by `M` (G7). At the staked transverse mode `(5, 3)` the undriven cone has no hole through 8
   frames. So a function of `n` cells on a line is first read at `T*(n) = (n - 1)/2` frames, `n = 3, 5, ..., 17`, for
   inputs spaced `M` apart at every `M = 1..4`, and never for inputs spaced 1 apart under a constant `M >= 2`. The drive
   buys `M` cells of distance per frame, not inputs per frame. D4's bound `T >= (n^(1/D) - 1)/(2 M)` holds for a
   schedule whose largest setting is `M`.

## What it answers

The research lead asked how drive applies to Barrington and whether drive can be tested in silicon without the bench.
BARRINGTON-1 needed something outside the thing to pick each frame's mode. The drive does it without touching the thing:
in momentum, a hop `m` times as long is the sub-step's turn applied `m` times, so the frame the thing feels is the frame
of mode `m k`. The setting is the instruction. The NAND trees ran on that basis, every value exact, on hand-written
WebAssembly, bit for bit with a referee.

Where the drive stops short of the kick is the start mode. A thing at rest feels the identity under every setting. From a
start with an even component the drive reaches only the frames of a sublattice of modes. From a 4-grid start that is
`Q_8`, and from a single-axis schedule on an 8-grid start it is `2O`; both are solvable, so no NAND tree of BARRINGTON-1's
form runs there. Programs over them compute within `ACC^0[2]` and `ACC^0[6]` (BARRINGTON-4 R1; Barrington, Straubing and
Therien 1990). From an 8-grid start with every setting, or from any start with an odd component on every axis, the drive
reaches a dense set and runs all of NC1.

## Gates and plants

All nine gates were GREEN before any read (`drive_program1/gates.txt`, 8.1 s). All ten plants were CONVICTED
(`drive_program1/plants.txt`).

| gate | read | plant | plant read |
|---|---|---|---|
| G0 regime | 0 imports, validated, `src/` and `kernel.wasm` identical to `origin/main` | one added import | CONVICTED (imports 1) |
| G1 bits | 18 of 18 list digests equal the referee's (turns `2f3de92d899b2fac`, frames `cbcd4ca348280a85`, 16 driven) | sine of `turn(1, j)` negated | CONVICTED (4 of 18 equal) |
| G2 unitarity | 32,960 of 32,960 | `turn(0, j)` off-diagonals set to the diagonal | CONVICTED (128 of 32,960) |
| G3 overflow | no trap anywhere | reduction a no-op, `D((16,16,16); 0)` | CONVICTED (trap) |
| G4 the drive picks a mode | 524,288 of 524,288, tier and referee | axis-2 driven turn at `k3` in place of `2 k3` | CONVICTED (120,832 of 524,288) |
| G5 the drive program | lengths `1, 19, 91, 379, 1531, 6139`; settings solve and are D3's representatives; largest `4, 8, 5, 4`; referee 20 of 20 against `frames_exact::run` | setting of `c` written `(0,0,-3)` | CONVICTED (settings fail; depth-1 values wrong) |
| G6 line walk unitary | 32 of 32 norms exactly 2 | `P+` on the left hop | CONVICTED (0 of 32) |
| G7 front, attainment, dilation | all four hold on 32 fields; 4 of 4 digests equal | (a) second hop `M + 1`; (b) transverse turns driven | (a) CONVICTED, all four fail; (b) CONVICTED, dilation fails |
| G8 line walk is the frame | 32,768 of 32,768; digest equal | projectors on `s_1` | CONVICTED (3,068 of 32,768) |

## Every branch that fired

| line | branch | deciding numbers |
|---|---|---|
| L1 | **L1-GATE** | G4 524,288 of 524,288; G1 18 of 18 |
| L2a | **L2-RUNS** | 125,887,462 frames; 70,738 of 70,738 values; 14 of 14 run digests equal the referee's; mode unchanged; counts `6 * 4^d - 5` per input |
| L2b | **L2B-AS-DERIVED** | orders 8 and 48, largest element orders 4 and 8; dense closure passes 128; 64 traces outside `Z[zeta]`; triple holds; digest `f1c72d1199cc3532` equal |
| L3 | **L3-SAME** | 172,800 of 172,800; 11,520 starts reach all 15 by mode, those of `U8` and no other; 32,768 of 32,768 from `(1,1,1)`; digests `e7c1d0a9c4712b25`, `0013a02736111e25`, `cbcd4ca348280a85` equal |
| L4 | **L4-FILLED** | no hole at `(5, 3)` through `T = 8`; `T*(n) = 1, ..., 8` for `n = 3, ..., 17` at spacing `M`; "none" at spacing 1 for `M = 2, 3, 4`; digest `342747653a1d7c57` equal |

Run digests for L2a, per start and depth, are in `drive_program1/reads.txt` and `referee_reads.json`.

## Reported, not staked

- **NAND trees from the 8-grid start.** BARRINGTON-1's 8-grid triple meets its NOT condition (`a c a^-1 = c^-1`), and `c`
  is the driven frame of setting `(-3, -2, 1)` at `(4, 4, 4)`. The NAND trees at depths 1 to 3 run exactly from
  `(4, 4, 4)` on every input: 276 of 276, settings of size at most 3, digests equal in the tier and the referee
  (`reported.txt`).
- **Reach by matrix.** The 32,768 modes carry 7,232 distinct frames. Counted by matrix over the 216 gcd profiles, the
  starts that reach all 15 X2 frames are again exactly 11,520: the fibre identities add no start.
- **The cone census at `M = 1`, `T <= 8`.** 880 transverse modes are filled, 124 are short (D6: `t2` or `t3` in
  `{8, 24}`, forced), and 20 have holes: `(0,0) (0,4) (0,12) (0,16) (0,20) (0,28) (4,0) (4,16) (12,0) (12,16) (16,0)
  (16,4) (16,12) (16,16) (16,20) (16,28) (20,0) (20,16) (28,0) (28,16)`, each with `t2` or `t3` in `{0, 16}`. At
  `(0, 0)` every interior cell is a hole, 64 in all, as derived.
- **The three-dimensional point source along axis 0** (the sum over all 1,024 transverse modes): zero at every cell at
  odd `T` and at every odd cell at even `T`. The axis-2 hop always moves one cell, so after an odd number of frames
  nothing is on the axis; these are the parity zeros BARRINGTON-4 R6 printed.
- **Times.** Tier reads 23.2 s (L2a 15.2 s on 4 workers); referee reads 9.8 s (L2a 6.9 s on 4 threads); gates 8.1 s
  and 1.7 s. No benchmark was staked; the referee is the faster on this run.

## What silicon showed and what it did not

The kernel run reads what the walk's rules give when driven: the frame a driven thing feels, the programs a schedule of
settings computes, and where the driven walk's amplitude can be. Whether a physical wave follows the turned walk is the
bench's question (campaign 110's switched line), not read here. The chip line (campaign 133's lockstep walk medium on the
GPU, running a schedule of settings and reading the program's output bit for bit with its twin) is a later run.

## What was already seen

D1 to D6 follow from the definitions, and BARRINGTON-1, BARRINGTON-4 R1 and R6, DRIFT-2's A8 and X2's XG2 were on the
record. The review's off-point numbers were seen before the freeze. L2, L2b and L3 therefore came out as derived. What the
run adds is the instrument: the drive as the only per-frame input, on a kernel tier, bit for bit with the referee. The
fill at `(5, 3)`, the census, the NOT condition on the 8-grid triple and the NAND trees from `(4, 4, 4)` were not derived
before the run.

## Credits

A convergent finding on the programs: Barrington (1989); Ablayev, Moore and Pollett (arXiv:quant-ph/0201139); Barrington
and Therien (1988); Barrington, Straubing and Therien (1990). The frame and its speed bound are Cedzich, Joye, Werner and
Werner (arXiv:2408.02108), with the palindromic order of Fillion-Gourdeau, MacLean and Laflamme (2017). The light-cone
placement is Bravyi, Gosset and Konig (2018). D5 is the scaling property of the Fourier transform. A search of the
quantum-walk literature for walks whose step length is set per step as a control is owed before any claim of novelty;
none is made here.

## Owed, each a run

- The Lean lemma `CIRISHolon.Drive.driven_frame_scaled_mode`, with `frame_period_32` (D1).
- The two-thing line: X2 with a drive call in place of E-SHIFT, reading BARRINGTON-2's `W(a), W(x), W(y), W(c)` with each
  side's mode fixed.
- The chip line of campaign 133.
