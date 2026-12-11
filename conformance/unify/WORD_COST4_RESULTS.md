# WORD-COST-4: results

Stake `WORD_COST4_STAKE.md`, drafted and committed alone before any code (`d775b0c6`), frozen after one adversarial
review with its fixes applied in one pass (`607d4b0e`; `word_cost4_prefreeze/REVIEW.md`, `RESPONSE.md`). Tier WC,
carrier 0, no change to the kernel; `gatewc.mjs` 5 of 5 green on `kernel.wasm` `6fe2bdea1fb6...`. Driver
`engine/kernel/wordcost4.mjs`, referee `word_cost4_held.rs`. Output `word_cost4/run_plants.txt` and
`run_plants.json`. Run 2026-12-11, once, at the staked point `delta = h = 0.02`, `a = 0.01`.

## The result

**Held over its corner's part of the zone, every word pays. The two words of the still corner pay `91.617 %` of a
quark's word, the sixteen cost `5.2613` protons, and the neutron costs one proton. That is one observable
consistent with both the dark ratio (`z = -1.58` against `5.364 +- 0.065`) and the neutron, at RENT-CUT-1's pump.**

**The ratio is a price, and its law is read: `R4 = (16/3) (1 - rho_all) / (1 - rho_ud)`, which depends on the pump
against the read through `a / delta` alone and goes to the count `16/3` as the hold weakens.** At `a / delta = 0.5`
it is `5.2613`; over `a = 0.0025` to `0.02` it runs `5.3089`, `5.2917`, `5.2613`, `5.2054`; `16/3 - R4` grows as
`a^0.796`. At the same `a / delta = 0.5` with `delta = h = 0.01`, `0.03`, `0.04` it reads `5.2614`, `5.2612`,
`5.2610`.

| line | branch | the numbers |
|---|---|---|
| A, the still corner's two words | **A2, paid, not alike** | `x = 91.617 %`; `r_0 = 8.721918e-3` against a quark's word `9.519939e-3` |
| B, the ratio against the measurement | **B1, consistent** | `R4 = 5.2613`, `z = -1.58` (`u_k = 6.5e-14`, `u_g = 1.04e-4`); `N4 = 1` |
| C, the count of words | **C2** | `|R4 - 16/3| = 0.0720` against the borrowed `0.0646`; `R4 = (16/3) (1 - 0.070255828) / (1 - 0.057526044)` |
| D, the pump's regime | **D2, a price** | `R4` spans `0.1035` over the four pumps, against `0.0646` |
| COMPARE-4 | **CMP4-BOTH-AT-A-PRICE** | B1 with D2 |

Every line landed where section 8 of the stake put it (A2 near `0.92`; B1 near `5.26`, `z` near `-1.6`; C2; D2 from
about `5.31` to about `5.21`, exponent near `3/4`).

## Gates: all green

- **G1** the tier: outcome (a); `gatewc.mjs` 5 of 5.
- **G2** RENT-CUT-1 on the carrier: `rho_ss 0.1137048929493`, `rent / rho_ss 0.078734306`, H1 to H4 `1.4e-17`,
  `5.7e-17`, `1.1e-12`, `1.4e-17`, half at beat 41.
- **G3** the parts are the whole: 8 parts of 512; the parts' mean against the whole carrier's `5.5e-15` (run P) and
  `1.9e-16` (run PA).
- **G4** the parts from the carried table: 0 of 4,096 states differ.
- **G5** the books per part: H1 `4.2e-17`, H2 `1.3e-16`, H3 `3.4e-13`, H4 `4.4e-16` at most.
- **G6** the word map: `sum Q = 0`, `sum Q^2 = 432/81`; proton `9/9`, `81/81`; neutron `0/9`, `54/81`.
- **G7** the driver is WORD-COST-1's: 0 of 32 CORNERS rents differ from the record.
- **G8** the tip: the 8 tip states hold the 8 smallest rents (`8.2453e-4` each; the next state `5.1083e-3`).
- **G9** the referee: `1.24e-14` against `9.1e-13`.
- **G10** the record's comb: `rho_ss 0.07025582784`, `rent / rho_ss 0.13367368`.
- **G11** the masks as installed: 0 of 4,096 differ in each run.
- **G12** the identity `RENT = a (1 - rho) / (1 - a)`: `1.2e-13` at most over the 4,096 states.

## Plants: all eleven caught

(i) the read at place 5 turns G2 red (`rho_ss 0.1137429870`); (ii) the origin's part left out turns G3 red
(`1.16e-1`); (iii) parts cut at `5..12`, G4 (1,352 states); (iv) `a` 10 % high in the prediction, G5 (H3
`1.29e-2`); (v) the complement map, G6; (vi) `delta = 0.021`, G7 (28 of 32); (vii) the tip at the all-`pi` corner,
G8 (0 of 8); (viii) the referee with `h` 5 % high, G9 (`1.68e-3`); (ix) G10 on the one-read run (`0.113705`);
(x) one state of `Z_3` at `{0}`, G11; (xi) the identity with `a` 10 % high, G12 (`9.18e-2`).

## The parts (run P, the set's shared read)

| part | words | `r_c` | held share |
|---|---|---|---|
| 0 | `e`, `nu` | `8.7219e-3` | `0.13653` |
| 1, 2, 4 | anti-up, anti-down | `9.4329e-3`, `9.4331e-3`, `9.4331e-3` | `0.06614`, `0.06613`, `0.06613` |
| 3, 5, 6 | `d`, `u` | `9.5199e-3`, `9.5199e-3`, `9.5200e-3` | `0.05753`, `0.05753`, `0.05752` |
| 7 | `Q = 0`, `Q = +1` | `9.5501e-3` | `0.05454` |

The spread over the sixteen is `8.818 %`; inside the colour orbits `1.8e-5` and `8.8e-6`. `1.56 %` of the origin's
part pays less than half a quark's word. Each part falls to half within 4 beats of a cut, the origin's within 10.

## Reported

- **Run PA, each word read at its own place:** `R = 5.2963`, `x = 95.438 %`, spread `4.727 %`.
- **The lattice:** the referee's `R4` at 16, 32 and 64 modes an axis is `5.261297`, `5.261401`, `5.261432`; `x` is
  `91.617`, `91.635`, `91.640 %`.
- **The measured band.** `5.364 - 2 x 0.065 = 5.234` is reached at `a / delta = 0.74` on the ladder's local slope;
  every weaker hold is consistent.

## What it says, and what is owed

- WORD-COST-1 read `14/3` because a sharp corner at the origin is the walk's one free mode: its held share is `1`
  and its cost `0` at any pump. Held over its part, the origin's word holds 512 modes that all turn, and it pays.
  The difference between `4.6192` and `5.2613` is that one construction.
- The cost of a held state is the pump's throughput, `a (1 - rho) / (1 - a)`, exactly (G12). So "equal cost for
  every word" is exact in the limit of a weak hold, and at a hold of strength `a` against a read of turn `delta` the
  sixteen fall short of sixteen words by `0.072` at `a / delta = 0.5`, as `(a / delta)^0.80`.
- **The gap of campaign 139, as numbers:** two quantities the record does not give, the strength of the hold
  against the read (`a / delta`; the measured ratio allows `0` to `0.74`) and the width a word is held over (one
  part here; the sharp corner gives `4.6192`). The derivation owed is what in the walk fixes them.
- No row of the fair table moves on this read. It goes to the research lead with these numbers.
