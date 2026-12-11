# WORD-COST-4 stake: the cost of a closed set whose words are held at one place

Draft of 2026-12-11, committed alone before any code. Campaign 139. **Not frozen:** the one adversarial review by a
fresh agent is owed, and the freeze is the research lead's word after it. It runs on the kernel tier WC
(`engine/kernel/SPEC_WC.md`, outcome (a), certified with the lane, `engine/kernel/WC_RESULTS.md`), carrier 0, with
no change to the kernel. No code of this campaign exists, and no number below has been computed by machine for it.

**Disclosure.** The drafter knew every number of WORD-COST-1, -2 and -3 (`WORD_COST_RESULTS.md`), RENT-CUT-1
(`conformance/omega/RENT_CUT1_RESULTS.md`) and HELD-READS-1's comb `m = 3`, and worked the prediction of section 8 by
hand from them before writing. Nothing was run before the first draft (`d775b0c6`).

**Seen since, off the staked point, before the freeze.** The driver (`engine/kernel/wordcost4.mjs`) and the referee
example (`word_cost4_held.rs`) were written after the first draft and exercised once at `delta = h = 0.025`,
`a = 0.012`, with every rent and ratio hidden by the driver. What was printed: the tier's own gate green on this
worktree's binary (5 of 5); the whole carrier at that point, `rho_ss = 0.11188`, rent over `rho_ss` `0.09641`, half
at beat 32; G3, G4, G5, G6, G8 and G9 green there (kernel against referee `1.1e-14`); plants (ii), (iii), (iv), (v)
and (viii) caught. Plant (ii)'s figure gives one number of the read at that point: the origin's part is `0.116` of
the eight parts' sum, `0.93` of the mean part. The kernel refuses an empty read mask, so plant (vii) as first
drafted could not be run; it is restated below. Nothing was run at the staked point.

## 1. The question

WORD-COST-1 and -3 read each word as one sharp mode: the corner itself. A sharp mode is a wave over the whole
lattice. Read that way, the fourteen words on the seven corners that turn cost the same to `3.05 %`, the two words
on the corner that does not turn (`Forced.origin_no_turn`) cost nothing, and the sixteen over the proton is
`4.6192`, a little under `14/3`.

A closed set is at a place. A word held at a place holds every mode of its corner's part of the zone, not the corner
alone. The origin's part of the zone turns at every mode but its tip: `Phi(k) = sum over axes of
4 (1 - cos k_a) + (1 - cos 2 k_a)` (`StraightLine.Phi`, with `gturn`) is zero only where every `k_a` is a whole
turn. So the question campaign 139 asks, "what a word on the corner that does not turn costs to hold when its closed
set is held", is read here as:

- **(a)** held at the set's place, do the two words of the still corner pay, and how much against a quark's word?
- **(b)** does the upkeep of the sixteen over the proton, every word held at the set's place, agree with the measured
  dark-to-baryon ratio, with the neutron at the proton's cost?
- **(c)** is the ratio the count of words, `16/3`, at the bar of WORD-COST-1?

**The object is the record's.** The walk's state at one place, every mode held, is RENT-CUT-1's carrier: the 4,096
half-offset modes of a ring of 16, held by a pump, `rho_ss = 0.113704892949`, rent `7.873 %` a beat (`CLAUDE.md`
step 7's number). SIXTEEN-FORCED-1 reads the sixteen as the 8 nodes times the 2 beat sectors. A node's part of the
zone is the modes nearer to it than to any other node. The eight parts are the whole zone. **So the complete
sixteen held at one place is RENT-CUT-1's held state, once for each beat sector, and a closed set of three colours
is three of its eight parts.** This stake reads the closed sets (the proton, the neutron, the sixteen), never a lone
word; the per-word figures are reported beside them.

## 2. The carrier, the parts and the words

**Carrier.** WC carrier 0, HALF16: 4,096 states, `m_a = 0 .. 15`, `k_a = 2 pi (m_a + 1/2) / 16` per half-cell,
index `i = m_1 + 16 (m_2 + 16 m_3)`, `b = 0`. `delta = h = 0.02`, `a = 0.01`, stationary: WORD-COST-1's point and
RENT-CUT-1's.

**The part of corner `c`** (`c = 0 .. 7`, bit `j` set means `k_j = pi`, WC's `corner_index`): `Z_c` is the states
with, on each axis `j`, `4 <= m_j <= 11` exactly when bit `j` of `c` is set. That is `k_j` nearer `pi` than `0`. No
mode of HALF16 sits on a boundary. Each part holds 512 states; the eight parts hold each state once.

**A word held at a place** is the 512 states of its corner's part, each held by the pump at `a` and read on the
word's schedule. Its cost is the mean rent of its part, `r_c = (1/512) sum over i in Z_c of RENT_i` at held beat
4,000, summed in index order. The mean makes a word's pump `a` in all, as one CORNERS state's is.

**The beat sector.** Carrier 0 holds `b = 0`. At rest the `b = 1` state is equal to the `b = 0` state in every bit
(WCG4, and WORD-COST-1's G4), so each part counts for its two words.

**Sets** (WORD-COST-1's, section 3): the proton is `u` on `c = 3` and `c = 5` and `d` on `c = 6`; the neutron is `u`
on `c = 3` and `d` on `c = 5` and `c = 6`; the sixteen is every word.

**Reads.**
- **Run P, words at the set's place, the set's shared read:** every state carries `{0, 5, 10}`, as in WORD-COST-1's
  run S. This is the staked run.
- **Run PA, words at a place, each read at its own place:** a state of `Z_c` reads at WORD-COST-1's own place of
  corner `c` (`0, 0, 5, 10, 10, 5, 0, 0` for `c = 0, 1, 2, 4, 3, 5, 6, 7`). Reported.
- **Run S and run A of WORD-COST-1** on CORNERS, made again by this driver for gate G7.

## 3. The cost

- `C_p = r_3 + r_5 + r_6`. `C_n = r_3 + r_5 + r_6`: the neutron holds the same three parts with the beat sector
  changed on one, and at rest the sector changes no bit. **So `N4 = C_n / C_p = 1` is forced at rest,** as U1's
  neutron was. It is stated here so that no line is scored on it as a finding.
- `C_16 = 2 (r_0 + r_1 + ... + r_7)`.
- `R4 = C_16 / C_p`.
- `x = r_0 / r_ud`, with `r_ud = C_p / 3`: the still corner's word against a quark's word.
- The spread of the sixteen is `s = (max r_c - min r_c) / mean r_c` over the eight parts.
- A word is **free** when `r_c < 1e-12` (WORD-COST-1's definition).
- **The bar** is WORD-COST-1's: `0.012`, the measured ratio's relative error `0.065 / 5.364`. `x` and `s` print to
  three decimals in percent and `R4` to four decimals.
- **The instrument's error.** `u_k = R4 x max over the eight parts of |r_kernel - r_referee| / r`, with the referee
  `held_reads.rs` on `Lattice::Small { l: 16, half: true }` and the same parts.
- **The place's own resolution.** `u_g = |R4(32) - R4(16)|`, the referee at 32 modes an axis against 16, same
  parts by the same rule (`8 <= m_j <= 23`). `u = sqrt(u_k^2 + u_g^2)`.

## 4. Gates

- **G1 the tier.** `SPEC_WC.md` reads outcome (a).
- **G2 RENT-CUT-1 on the carrier.** HALF16, mask `{0}`, by this driver: `rho_ss = 0.113704892949` within `1e-12`;
  `|rent / rho_ss - 0.07873| < 5e-6`; H1, H2, H4 below `1e-12`, H3 below `1e-10`; half at beat 41. WORD-COST-1's G2.
- **G3 the parts are the whole.** Each state lies in exactly one part, each part holds 512 (EXACT). In run P and in
  run PA the mean of the eight `r_c` equals the whole carrier's mean rent read by `wc_rent(0, 4096) / 4096` within
  `1e-12` relative: two orders of one sum of 4,096 terms, each within `2^-53` of the other's partial sums.
- **G4 the parts, from the carried table.** A state's part is read again from WC's carried `g` table and not from
  `m`: bit `j` is set when `g > 1` at a size-1 sub-step of axis `j` (`g = 1 - cos k_j`). It equals the part by `m`
  for all 4,096 states. EXACT.
- **G5 the books per part.** In run P, for each of the eight parts: H1, H2 and H4 below `1e-12`, H3 below `1e-10`
  (RENT-CUT-1's bars, by `rentRun` with the eight parts as its groups).
- **G6 the word map.** WORD-COST-1's G6, in integer ninths from the carried table: `sum Q = 0`,
  `sum Q^2 = 432/81`; the proton `9/9` and `81/81`; the neutron `0/9` and `54/81`.
- **G7 the driver is WORD-COST-1's.** This driver's runs A and S on CORNERS give the 32 RENT values of
  `conformance/unify/word_cost/run.json` in every bit. EXACT.
- **G8 the tip.** Every state of HALF16 has `RENT > 0` in run P; the eight states with every `m_j` in `{0, 15}` hold
  the eight smallest rents of the carrier.
- **G9 the referee.** `u_k / R4 < 1e-9`.

A red gate means no line is read.

## 5. Plants (each must turn its gate red)

| plant | the change | caught by |
|---|---|---|
| (i) | the read at place 5 instead of 0 in G2's run | G2 (`rho_ss`) |
| (ii) | the origin's part left out of the sum of parts | G3 |
| (iii) | the parts cut at `5 <= m_j <= 12` | G4 |
| (iv) | the prediction made with `a = 0.011` | G5 (H3) |
| (v) | the complement map `c -> 7 - c` for the sets | G6 |
| (vi) | `delta = 0.021` in the CORNERS runs | G7 |
| (vii) | the tip taken at the all-`pi` corner (the eight states with every `m_j` in `{7, 8}`) | G8 (none of them is among the eight smallest) |
| (viii) | the referee run at `h = 0.021` | G9 |

## 6. Lines and branches (exactly one branch a line)

**Line A, the still corner's two words, held at the set's place (run P).**
- **A1, paid alike:** `|x - 1| <= 0.012`. The edge belongs to A1.
- **A2, paid, not alike:** `r_0 >= 1e-12` and `|x - 1| > 0.012`. `x` is reported.
- **A3, free:** `r_0 < 1e-12`.

**Line B, the ratio and the neutron (run P), by the rule of the shared COMPARE of WORD-COST-1 to -3, unchanged:**
`z = (R4 - 5.364) / sqrt(0.065^2 + u^2)`; the ratio is consistent when `|z| <= 2`, the edge to consistent; the
neutron is consistent when `|N4 - 1.0014| < 1/6`.
- **B1, both:** the ratio and the neutron are consistent. One observable, the upkeep of a closed set held at a
  place, carries the dark ratio and the neutron together.
- **B2, the neutron alone:** the neutron is consistent and the ratio is not.
- **B3, the ratio alone:** the ratio is consistent and the neutron is not. It cannot fire at rest (`N4 = 1`,
  section 3); it is listed so that the line is whole.
- **B4, neither.**

**Line C, the count of words (run P).**
- **C1, the count:** `|R4 - 16/3| <= 0.064` (the bar `0.012` times `16/3`; the edge to C1). The sixteen held at a
  place costs sixteen words against the proton's three.
- **C2, the walk's own ratio:** otherwise. `R4` is reported with its distances from `16/3` and from `14/3`.

**COMPARE with the five readings.** The frozen COMPARE stands as read (CMP-SPLIT). This stake adds a sixth reading,
**U4**, upkeep with every word held at the set's place, under the same rule. With B1 the six readings read CMP-FULL
and U4 is the reading named.

## 7. Reported, deciding nothing

- Run PA's `R`, `x` and `s`.
- The eight `r_c` and their `rho_ss`, in both runs; the spread `s`; the spread inside each colour orbit
  (`{1, 2, 4}` and `{3, 5, 6}`).
- **The regime of the pump.** `R4`, `x` and `s` at `a = 0.005` and `a = 0.02` with `delta = h = 0.02`, and at
  `delta = h = 0.03`, `a = 0.015` (WORD-COST-3's point). The rent of a state held by a pump of strength `a` is the
  pump's throughput, so every number here is a price at this `a` against this read.
- The referee's `R4` at 16, 32 and 64 modes an axis.
- The share of the origin's part with rent below half of `r_ud`.

## 8. Prediction, by hand from the record, before any run

- Run A of WORD-COST-1 reads the corners at `8.9165e-3` (one `pi`), `9.0105e-3` (two) and `9.0285e-3` (three), and
  RENT-CUT-1 reads the whole zone's mean at `0.078734306 x 0.113704893 = 8.9524e-3`. If each turning part's mean is
  its corner's value, the origin's part pays `8 x 8.9524e-3 - 6.2810e-2 = 8.81e-3`: `0.98` of a quark's word.
- Mode by mode: the AXIS32 rents of WORD-COST-3 (`9.92e-5`, `1.318e-3`, `4.094e-3`, `6.503e-3` at turns `3.06e-3`
  to `4.34e-2`) give a loss rate near `10.7 x turn^2` at small turn and a rent `a g / (a + g)` at loss rate `g`. On
  HALF16 the origin's eight tip modes pay about `0.08 a`, the next 24 about `0.5 a`, and the part's mean comes to
  about `0.86 a` against a quark's `0.90 a`: `x` about `0.95`.
- So in run PA `R` is about `16 x 8.9524 / (3 x 9.01) = 5.30`.
- In run P the whole zone's mean is HELD-READS-1's comb `m = 3`: `0.070255828 x 0.133674 = 9.3914e-3`, and the
  two-`pi` corners read `9.5087e-3` (WORD-COST-1, run S). So `R4` is about `16 x 9.3914 / (3 x 9.5087) = 5.27`, with
  the hand arithmetic good to about `0.04`: between `5.23` and `5.33`.

| line | predicted |
|---|---|
| A | A2: paid, `x` between `0.93` and `0.99` |
| B | B1: `R4` about `5.27`, `z` about `-1.5`; `N4 = 1` |
| C | on the edge: `|5.27 - 16/3| = 0.063` against `0.064`; the hand arithmetic does not decide it |

## 9. What the outcomes say

- **A1 or A2 with B1:** the walk's upkeep, read on closed sets held at a place, is one observable that gives the
  dark ratio and the neutron together. That is campaign 139's deliverable. With C1 the ratio is the count of words;
  with C2 it is the walk's own number, below `16/3` by what the origin's tip keeps.
- **B2:** held at a place the still corner pays, and the ratio is still outside the measured band; the number is
  recorded as the gap.
- **A3:** the origin's part is free even at a place, and the record holds no upkeep that pays it.

No outcome moves a row of the fair table by itself. The read goes to the research lead with its number.

## 10. What the record does not supply here

- **The width of the place.** Run P holds every mode of a part: a place one cell of the corners' lattice wide. A
  set held wider holds fewer modes round each corner, and the origin's share falls toward the sharp mode's zero.
  The width a closed set is held at is not read here.
- **The pump's strength.** `a = 0.01` is RENT-CUT-1's. Section 7 reports the ratio at two others.
- **A term coupling two words.** None is added. The upkeep is still mode by mode, and a set's cost is the sum of
  its words'.

misfits: M-VOLUME-SCALE (contacted: the place's resolution is `u_g`, 16 against 32 modes an axis, and 64 is
reported), M-PLANT-OBS (each plant names its gate and the quantity that moves), M-DEVICE-CLASS (contacted: the lines
are read on the kernel; the referee is held to it by G9), M-REGIME (contacted: `delta`, `h`, `a` and the width of
the place are stated, and section 7 reads the pump's regime).

witness: `StraightLine.lean` step 3 (`gturn`, `Phi`: the turn of a mode, zero only at a whole turn on every axis) and
`Forced.lean` (`origin_no_turn`, `corner_turns`, `Phi_corner`: the corner that does not turn and the seven that do).
The stake reads the rent of modes round those corners; it tests no theorem of either file.
