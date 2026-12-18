# CROSS-RATE-1 amendment 2: G-FORM and G-ONE at the two-level cell-starts

Stake: `CROSS_RATE1_STAKE.md`, frozen at `5190df62`. Amendment 1: `CROSS_RATE1_AMEND1.md`, frozen at `1e10b58a`, host
at `42ec72cf`. This amendment is committed alone, before any rerun and before any host change. It is the research lead's
word of 2026-12-15 ("why wouldn't we do the amendments?"). Any line read afterwards is read under amendments 1 and 2
and is reported as "a hit under the amendments", never as a blind read.

**Status of this text.** Draft, part 1: the rules. Section 3's measured departures are computed by the tool named there
after this text is committed, and they are added in a separate commit with the scaling check. Then comes the one
review, the fixes in one pass, and the freeze.

## What was already seen when this was written

Everything below counts zero.

- **The form's crossing and laws** (`logs/formlaws.txt`): `C_form(chi_0) = 4.581` (X1) and `3.172` (X2); `kappa` `0.455`
  and `0.726`; `lambda` `-0.666` and `0.046`; the form's own zero cells `0.684`, `0.378`, `1.675`, `0.927`.
- **Under the stake alone** (`logs/gcells.txt` at `6a2719d9`): G-ONE red at the six strength-`1/8` cells of boxes 21 and
  27. `e_2` one rate at 0, 0, 0 of 108 (box 21) and 36, 18, 0 of 108 (box 27). `o_1` and `o_2` at exactly half, 54 of
  108, at five of those cells.
- **The beside table** (`logs/form_fid.txt`): at those cells and box 15's C18, the form's two `e_2` half-rates against
  the walk's are within `ln 1.125` at 108 of 108 modes on each cell, and 72 of 72 on box 15. The gaps are:

  | cell | form gap | walk gap |
  |---|---|---|
  | box 21 C0x18 | `0.1859` | `0.1859` |
  | box 21 C18 | `0.1867` | `0.1867` |
  | box 21 C2x18 | `0.1755` | `0.1749` |
  | box 27 C0x18 | `0.2437` | `0.2437` |
  | box 27 C18 | `0.2468` | `0.2468` |
  | box 27 C2x18 | `0.2316` | `0.2310` |
  | box 15 C18 | `0.1121` | `0.1119` |
  | box 21 C1 (control, strength `1/2`) | `0.0014` | `0.0014` |

- **Under amendment 1** (`logs/gcells.txt` at `c0c53d36`):
  - G-REPLAY green, 9 of 9. G-START green, 135 of 135 cell-starts.
  - The 16 two-level cell-starts:
    - box 21 C0x18 and C18: `o_1`, `o_2`, `e_2`;
    - box 21 C2x18: `e_2`;
    - box 27 C0x18, C18 and C2x18: `o_1`, `o_2`, `e_2`.
  - The amended test brings each to 108 of 108, except box 21 C2x18 `e_2` at 36 of 108 and box 27 C2x18 `e_2` at 90
    of 108.
  - G-ONE red at box 21 C2x18: one rate at 72, 72, 36 of 108 (`o_1`, `o_2`, `e_2`).
  - G-SAME green for `o_1`, `o_2` and `e_2`.
  - G-FORM red at box 27's three `1/8` cells, as (`o_1`, `o_2`, `e_2`): C0x18 `0.92336, 0.93317, 1.17585`; C18
    `0.92354, 0.96824, 1.17936`; C2x18 `0.99969, 0.93312, 1.18226`. Over the 45 cells the medians run `0.92336` to
    `1.18226`.
- **The amended G-ONE at the red cells, from the logs' tables** (a diagnosis on the session's scratch, not a staked
  read). Medians over modes, relative to the form's half-rate, as departure against amendment 1's bar
  `se_walk + se_form`:

  | cell-start | window 64-288 | window 288-512 | modes failing |
  |---|---|---|---|
  | box 21 C2x18 `e_2` | `2.38e-4` against `9.45e-3` | `9.98e-4` against `5.81e-4` | 72 of 108 |
  | box 21 C18 `e_2` | `8.0e-5` against `9.60e-3` | `7.7e-5` against `8.83e-4` | 0 |
  | box 21 C0x18 `e_2` | `1.58e-4` against `9.52e-3` | `1.5e-5` against `9.04e-4` | 0 |
  | box 27 C2x18 `e_2` | `1.65e-4` against `1.15e-2` | `1.58e-4` against `1.51e-3` | 18 of 108 |
  | box 21 C0x18 `o_1` | `5.25e-5` | `7.8e-6` | 27 of 108 by the amended test alone; all pass with the stake's test |
  | box 21 C2x18 `o_1` | `4.32e-5` | `3.06e-5` | 27 of 108, the same |
  | box 27 C2x18 `o_1` | `7.65e-5` | `2.47e-5` | 45 of 108, the same |

- **Not seen:** the departure statistic of section 3 at any cell; the kernel's crossing, G-BRACKET, G-CROSS-FORM, G-VAR,
  any plant of the plants stage, any line, and the second read.

## 1. G-FORM at the two-level cell-starts

At each of the 16 two-level cell-starts that amendment 1 decides, G-FORM reads the form's two fidelity half-rates against
the walk's:
- the median over the cell-start's one-rate modes of `h_form / h_walk` on the window 64 to 288;
- the same on the window 288 to 512.

Each median must lie in `[0.875, 1.125]`, the bar as staked. At every other cell-start G-FORM stands as written (the
nearest form level against the walk's `G`).

## 2. G-ONE at the two-level cell-starts

At a two-level cell-start `(L, j, s, i)`, amendment 1's amended test becomes, on each window `w`:

`|h_walk - h_form| <= se(h_walk) + se(h_form) + d(L, j) h_form`

It is still OR'd with the stake's test. `d(L, j)` is the form's own departure from the walk at that box and turn
(section 3). Nothing else in amendment 1 moves.

## 3. The added term: the form's departure at the turn, and its order

**The statistic.** At box `L` and turn `j`, take the one-rate cell-starts of that turn: every strength `s` of the five
and every start `i` of `o_1`, `o_2`, `e_2` whose cell-start is not two-level under amendment 1. The two-level
cell-starts are not used, so the gate never judges a cell by its own departure. At each such cell-start, take each mode
where the walk's start is one rate by the stake's test. On each window, 64 to 288 and 288 to 512, compute
`delta = |ln(h_form / h_walk)|`, with the half-rates as amendment 1 defines them (`form_one.mjs` for the form, the same
fit on the kernel's table for the walk). `d(L, j)` is the median of all those `delta` values at `(L, j)`. There are 9
values, one for each box and turn.

**Its order.** The form is the kept branch's levels (`SixSpin.kept_le_fidelity`, `SixSpin.cluster_form`). What it leaves
out of the fidelity are the marked strings, which come back at fourth order in the turn (`SIX_SPIN_FORM.md`, piece 2).
The light rates the gate reads are second order in the turn. So the form's relative departure is second order in the
turn: `d` goes as `eps^2`, a factor 4 per doubling of the turn.

**The check, before any bar is used.** On each box, the least-squares slope of `ln d(L, j)` against `ln eps_{L,j}` over
the three turns must lie in `[1.5, 2.5]`. Those edges sit halfway to the next integer powers, 1 and 3. If any box falls
outside, the read stops, the nine numbers go to the research lead, and no bar is fitted.

The tool: `cross_host.mjs departure <root>`, committed alone before it runs. It writes the nine `d(L, j)`, their counts,
and the three slopes to `logs/departure.txt`.

## 4. Plants

Each plant's number is printed.

- **P-ONE**, as staked and counted per cell. The heavy series is read in place of `o_1`'s. At every cell that is
  two-level for `o_1`, the planted `o_1` must fail the amended test of section 2 at more than half of the modes. The
  stake's whole-gate verdict stands beside it.
- **P-DISPLACE**, for the amended G-ONE. At every two-level cell-start, the form's half-rate on each window is displaced
  upward by twice the mode's full amended bar, `2 (se_walk + se_form + d h_form)`. It convicts when the amended G-ONE is
  red at every two-level cell-start.
- **P-SWAP**, for the amended G-FORM. At every two-level cell-start, the form's two half-rates are exchanged: the
  64-288 value is read against the walk's 288-512 value, and the other way round. It convicts when G-FORM is red.

Amendment 1's P-TWO, P-ONELEVEL and P-START stand. They are read against the amended bar.

## 5. Nothing else moves

No line's bands or branches, no other bar, and the width `0.125` stays as staked. G-START, G-SAME, G-REPLAY and the
gates before them stand as frozen.

## 6. Order after the freeze

1. The host change of sections 1, 2 and 4, committed alone before it runs.
2. The replay from `gcells` on the kernel's existing answers: G-REPLAY, G-START, G-ONE, G-SAME, G-FORM.
3. The plants stage, with G-VAR and the P-BOX-CARRIER crossings, and the line plants.
4. The lines X1 and X2, read twice and compared byte for byte.
5. The stake's second read of the kernel's tables, compared on canonical digests.
