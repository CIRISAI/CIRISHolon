# A5/A4a OMITTED-BOUND, amendment 1: two gates that could not be built as staked, one preflight reading

Stake: `conformance/unify/A5_OMITTED_BOUND_STAKE.md`, frozen at d8136186 (unchanged; this file changes no word of it).
Written 2026-12-19 00:40 -0600 (shell clock) by the forward study (CIRISHolon forward study, Claude Fable 5.2), under
the rule of the task brief: a gate fault is fixed only by an amendment committed alone that says what was seen,
before anything is rerun. Unreviewed: no person has read it.

## What had been seen when this was written (all of it)

The first try of every instrument except the second (logs committed with the instruments, `a5_runs/logs/try1_*.log`):

- G0: `A5OmittedBound.lean` exit 0, six names on `propext`, `Classical.choice`, `Quot.sound`; twin exit 0; plant exit 1,
  `unsolved goals` at `RowColHalved.lean:16:60` (`a5_runs/logs/G0.log`, commit d9a529ea).
- G-COPY: 24 boxes, 55 (box, j) pairs under the guard; 54 compared bit for bit with `pairBasis` norms, 54 equal;
  orbit counts equal `pairSizes` on all 24 boxes; plant (|Q|/2) gave 0.128502 against 0.129987, convicted.
- G-ENUM: K1 and K2 on 55 pairs: no `hhat_j` below `h_j − 1e-9` or `lam_lo_j − 1e-9`, every row and column sum of the
  copy's links bounded; smallest `hhat − h` 1.065 (K1), 1.504 (K2); `lam_lo ≤ h` on every pair; P1, P2, P4 convicted
  against `h_0` = 0.12998738; the candidate-formula variants (n = 1, no pair term, halved) convicted on 0 of 55 pairs
  for both candidates.
- G-COST: K2 2 term evaluations at every d = 0..8; K1 at n = 19, S = 6: emits 430, 348,945, 128,824,345 at d = 0, 1, 2
  against bars 430, 630,810, 262,175,300, nothing stored; plant 348,945 emits, 60,971 destinations stored, convicted.
  (The stake's sentence that K1 is evaluable only to layer 1 at n = 19 is not what was seen: layer 2 is listed by the
  guard-admitted step at d = 1, and K1 streamed it.)
- G-REPRO: 27 numbers, largest difference 2.8e-17; plant (theta = pi/12) 1.857, convicted.
- Held-out preflight: of 11 candidate boxes, N = 3 L = 4 (dim 272), N = 3 L = 8 (16,512), N = 4 L = 6 (55,440)
  admitted; N = 5, 6, 7 at L = 6, N = 6, 7 at L = 8, N = 7 L = 4 refused by the dim/edge preflight; N = 4, 5 at L = 8
  refused by the guard of pair_depth.mjs:113 ('pair boundary exceeds construction budget').
- G-HELD: 4 records, 46 informative comparisons, no violation, smallest ratio 5088; plant convicted (12 of 12).
- G-JOINT: 4 records, each one run identifier; plant flagged two identifiers, convicted.
- G-NORM: not run (the second instrument is not written; see the brief in the forward study's scratch).
- The stake's line 7 says "Not frozen." beside the frozen title (line 1) and status (line 29): a wording fault of the
  freeze commit, recorded as seen, not edited.

## The amendments

1. **G-COPY (gate could not be built as staked at one pair).** At N = 7, L = 4, j = 4, `pairBasis(6, 2, 4, −1/3)`
   throws its own preflight (`pair basis exceeds construction budget`, pair_depth.mjs:110) although the guard of :113
   admits the step, so there is no `pairBasis` `h_4` to compare. Amended: G-COPY compares bit for bit at every (box, j)
   of 5.1 where `pairBasis(n, S, j, q)` passes its preflight, names every pair where it does not, and is green when
   every compared pair is equal, the compared count is the number of pairs less the named ones, and the orbit counts
   agree on every box. At a named pair there is no enumerated `h_j` of pair_depth.mjs: G-ENUM's and rule ENUM's
   comparison (a) is not made there, and comparison (b) against `lam_lo_j` is.
2. **G-JOINT's plant (could not be built as staked).** The staked plant takes components 7-9 "from a second run with
   the order of the two branches swapped"; `pairReturn` has no switch for the order of the branches and adding one
   would edit the kernel host (`engine/kernel/collective.mjs`). Amended: the plant takes components 7-9 from a second
   `pairReturn` call with the same arguments, which carries its own run identifier; the conviction is unchanged (the
   gate fails if the planted record does not flag two run identifiers). The gate reads provenance, not values, so the
   plant acts on what the gate reads.
3. **Held-out preflight (reading).** A box that the guard of pair_depth.mjs:113 refuses at complete depth cannot be
   computed and is read as not passing the preflight of 5.2, named with its reason (N = 4, 5 at L = 8).

Nothing else changes: no rule, answer, bar, plant value or box set beyond the three items above.

## Audit form (added to bring this file to `Audit/prereg_audit.py`; no content changed)

The lines below restate, in the form the repository's audit reads, what the text above already says.

witness: none (item 1, G-COPY: a comparison made by `a5_gates.mjs` against `pairBasis`; no theorem)
witness: none (item 2, G-JOINT: a provenance read of run identifiers; no theorem)
witness: none (item 3, held-out preflight: a reading of the guard of `pair_depth.mjs:113`; no theorem)

misfits: M-PLANT-OBS, M-PLANT-SECTOR.
- M-PLANT-OBS: item 2 is a plant that could not be built as staked; it is rebuilt for this instrument (a second
  `pairReturn` call with the same arguments) and the conviction is unchanged.
- M-PLANT-SECTOR: see the plants line below.

plants: item 2's G-JOINT plant is nonzero in the sector it acts on: the gate reads provenance, not values, and the
planted record's components 7-9 come from a second `pairReturn` call that carries its own run identifier, so the record
carries two. The gate fails if the planted record does not flag two run identifiers (item 2). G-COPY's plant (`|Q|/2`)
is not changed by this amendment; it gave 0.128502 against 0.129987 when seen. No plant is added or moved.
