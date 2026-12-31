# PRICE-FORM-2 amendment 3: the owed cells are computed on the certified WASM kernel, on the CPU

Written 2026-12-31 (UTC) and committed alone, before any cell that is not already on disk is computed. It amends the tier of
`PRICE_FORM2_STAKE.md` (frozen `c71748fd`; amendments 1 and 2) for the cells still owed.

**The word.** On 2026-12-30 (UTC) the research lead wrote, after reading that the stake's remaining rows wait on a GPU:
"spin an agent to certify run and read on CPU".

**What changes: one thing.** For the cells still owed, the production path is the certified WASM kernel
`f48c20f79387a8f1edc15fb8a053f8d79d3e6f7ff939ccc35165be4cd21c74ac` itself, run on the CPU by worker threads, in place of
the GPU-native lane. **No cell, rung, arm, estimator, bar, gate, plant, branch or order of work changes, and the
prediction on record is the research lead's, IS-32/9.**

## 1. The cells

Owed on P: W10_18; row C at depths 12, 15, 18, 21; SPLIT15_18 and SPLIT18_15; `3,758,547,264` points. Then the controls
d6, d7, d9, `12,683,907,072` points. The calibration is whole on disk, row C and W10_18 included. No committed cell is
recomputed in place of its record.

## 2. The tier, certified on this machine

x86-64 Linux, 4 cores, Node v22.24.0, no GPU, no `grace-sched`. `SPEC_L2.md` section 11 names this path: a certified
kernel without a lane serves the campaigns.

| check | read here |
|---|---|
| the kernel's digest | `f48c20f7...` equals `engine/kernel/certified/SHA256SUMS`, and the source at `676ec4e1` assembled here gives the same bytes |
| the referee against main's pins | `pinl2` and `pinl2 j` write `pinsl2.json` (`450218a7...`, 13,957 calls) and `pinsl2j.json` (`e3477620...`, 11,960 calls) byte for byte, and `c1_table_l2.wat` unchanged |
| LJ1, LJ2 (a), LJ5, LJ3 (b) kernel side, LJ6 regime | PASS, 11,800 calls; the output equals the certification's of 2026-12-07 line for line |
| L2G1, L2G4 kernel side | PASS, 13,957 calls; 0 imports, 499 pages |
| LJ3 (a), LJ3 (b), LJ7 on the referee | PASS, 0 differ; LJ7's three values equal the certification's |
| LJ1 totals, P level 2 | 60,000 directions, 11,400,000 points: the 24 partials and the count of each, host against referee, 0 differ; one flipped bit in the referee's file reads 1 differs |
| kernel plants JP1, 2, 3, 5, 7, 8, 9, 10, 11, 14; referee plants JP1, 4, 8, 13 | each turned its gate red |
| the device's calibration cells replayed (`pf2_replay.mjs`) | 32 of 32 bit-equal, `7,769,062,848` points |
| the device's band cells replayed | 3 of 3 bit-equal: G-OLD's `rule2_L2` (11,400,000 points) and `arm_FP_coarse` (25,920,000), and A9 (34,214,400), every total and the lane digest |
| the replay's plants | one hex digit of a committed record; one setting of its rule: each reads DIFFERS |

On 2026-12-19 the same host replayed 37 committed cells on another machine, 37 bit-equal (`price_form2/run2/`).

## 3. How each instrument gate is read on a cell of this tier

- **G-TIER.** The record names the kernel's digest (EXACT, `f48c20f7...`), `tier: wasm-cpu` and the digest of the referee binary. It carries no
  GPU digest, because no device ran. The gate accepts a band cell in this form or in the lane's form. Section 2 stands in
  the place of the lane's own bit gate (LJ1 on the device, LJ2 (c), JP6, JP15, the pause gates), which needs a device.
- **G-AUDIT.** L2G7 compares the lane with the kernel. Here the kernel is the production path, so each comparison is made
  twice, in bits: against a fresh instance of the kernel, and against the Rust referee (`beat2.rs`, kernel mode). They are
  every direction's volume, and the 24 partials and count of every direction `d = s + 1009 i`. Coverage and the quadrupole
  read as before. A red audit voids the record.
- **G-COUNT, G-VOL, G-CAL2, G-ORDER, G-OLD** read as written. G-OLD's cells are the lane's, on disk.
- **G-PLANTS.** P1 to P4, P11, P12 and P14 are planted on this path. P2 to P4, P12 and P14 are read on a slice of their
  cell's directions, as SPEC_L2 amendment 3's JP11 was; each names the same gate as in the stake.
- **Mixed devices.** Amendment 2 says that no cell mixes devices. That holds: a cell is computed on one path from its first
  direction to its last. The grid then holds cells of two paths, tied by the bit equality of section 2.

**How jobs run.** The stake sends every job through the scheduler, never detached. This machine has no scheduler and a
cell outlasts a session's command, so the queue (`engine/kernel/gpu/pf2_cpu.sh`) runs detached: one cell at a time, at
most 4 threads, `nice -n 19`, its process group on file, with a status command and a stop command, and a stop when free
disk is under 31 GB. Each chunk of 256 directions is written to disk as it completes, so a stopped cell resumes and no
direction runs twice; no total depends on the chunking, the sum being formed in rising `d` over the stored values. Each
record is committed as it completes. The GPU rules (the lock, the temperatures) have no object here.

## 4. What was seen when this was written

- **Every committed cell** of `cal/P`, `runs/P` and `gates/gold`, and run 2. From them the stake's code printed, on
  2026-12-30: row A's step ratios `0.124806`, `0.092964`, `0.758270` and row B's `0.122561`, `0.234799`, `-0.245248`
  against `1/8`, so M-ORDER is red on rows A and B before row C is computed, and a red model gate is NOT-PINNED;
  `R_A(18,21) = -6.1356722200`, `R_B(18,21) = -6.1357744300`; G-CAL2 PASS on C1, C2, C3 and on the nine held-out
  clauses; 184 of 184 cell checks green; the synthetic plants, 0 missed.
- **Plant P5 does not read as stated.** On the device's calibration cells M-ORDER is red, as the stake says. The second
  clause, `|L_C - exact| > E` with M-ORDER switched off, reads `1.541e-6` against `E^cal = 4.512e-6`: false. The same
  numbers come out of a second evaluation written apart from the stake's code. The calibration cells replay here in every
  bit, so the read is the same on both paths. G-PLANTS asks that every plant reads as stated, and G-PLANTS is an
  instrument gate: under the stake's words the run is NOT READ. This amendment changes neither the plant nor the gate. The
  ruling is the research lead's, and it is owed before a branch is read.
- **An evaluation outside the stake**, made on this machine on 2026-12-30 with exact derivatives and two rules of its own:
  Gauss–Legendre with a Duffy split, `I = -6.13577430779448` (the same to `3e-14` for 36 to 60 nodes;
  `-6.1357743077944788` and `-6.1357743077944785` in extended precision at 44 and 52 nodes; each axis apart,
  `-6.1357743077833`), and a tanh-sinh rule, `I = -6.1357743069933`. That is `A = 3.5555357276`,
  `A - 32/9 = -1.983e-5`. Cell B21 gives `A = 3.5555362`. The research lead read these numbers before giving the word
  above. This evaluation is no instrument of the stake, fires no branch and feeds no number of the read.
- **Sampled directions computed by the referee and the host** while this path was certified: rule `(9,5,0.5,5,9,5,6,0)`
  only, whose record is on disk. No direction of an owed cell has been computed.

witness: none (the stake reads a numerical integral, the walk's price at first order in the coupling on its own cut; the
cut is `CIRISHolon.StraightLine` step 12, as amendment 2 says)

misfits: M-DEVICE-CLASS (contacted: the grid holds cells of two device classes; every calibration cell and the band
cells of section 2 are bit-equal across them, and each record names its tier), M-PLANT-OBS and M-PLANT-SECTOR (contacted:
the sector the plant acts on is, for each of P1 to P4, P11, P12 and P14, the direction words and counts of its own cell on
the path that computes the owed cells, nonzero there, and each names the gate that turns red), M-PROVENANCE-OVERREACH
(contacted by a digest file's name: a digest names the bytes that ran; what the bytes compute is held by the pins and the
replays), M-HOMOG (contacted by a word only: no claim of spatial locality is made)
