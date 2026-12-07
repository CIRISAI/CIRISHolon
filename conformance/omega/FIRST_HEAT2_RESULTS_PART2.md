# FIRST-HEAT-2 results, second part: A1, A2, A3, B's arithmetic and F0

Stake `FIRST_HEAT2_STAKE.md` (frozen alone), D0 ruling (D-TAU), amendment 1, and `FIRST_HEAT2_RULINGS2_DRAFT.md` (twelve open
points, committed alone before the instruments). Instruments `engine/crates/holon-baryo/examples/first_heat2_a2.rs` and
`first_heat2_cosmo.rs`, committed before the build. Run 2026-12-07, single-threaded. Every gate green on the first build; every one
of the seven planted faults caught. Records: `first_heat2/RUN_a2.txt`, `first_heat2/RUN_cosmo.txt`.

| arm | question | branch |
|---|---|---|
| A2, `a = 1` | does the walk started at its own first frame (`z_s = 0.010893`) give the record's excess | item 2 **holds**: `A = +1.15264e-3` against `+1.15266e-3` from `Z0`, apart by `1.4e-5` against a bar of `1.0e-3`. **A-BLOCKED** (B is B-BLOCKED) |
| A2, `a = 3.53` | the same from `z_s = 0.007008`, below the record's grid start | item 2 **holds**: `+2.78459e-3` against `+2.78448e-3`, apart by `3.8e-5` against `1.0e-3`. **A-BLOCKED** [depends on RULING2-1, the grid extended below `Z0` at its own step] |
| A1 | where is the walk's first frame | `T = 1.723e18` GeV, `z = 0.010893` (`a = 1`); `T = 9.170e17` GeV, `z = 0.007008` (`a = 3.53`); `z_first = sqrt(2a/n')` exactly |
| A3 | what a thermal graviton start predicts | `Delta N_eff = 0.0194` (`g*s = 228.75`), `0.0182` (`240`); gravitons today at `0.70` K. A prediction; no bound is read against it |
| B | is the bath the mechanism needs allowed by the CMB | **B-BLOCKED** at both widths, as recorded at freeze; its arithmetic reproduced, 60 of 60 printed numbers |
| F0 | does one Dirac mass for all three heavy states make the textbook CP asymmetry zero | **holds**: largest `|eps|` `6.2e-16` (`1.1e-14` relative) over 1,000 random draws; the hierarchical case `1, 0.5, 0.1` gives up to `1.07e-2` |

## What it says

**The walk's own first frame gives the record's excess.** Starting the walk at its first frame, one frame of `a` Planck times after
`t = 0`, and starting it at the record's `z = 0.01` give the same asymmetry to `1.4e-5` (one Planck length per cell) and `3.8e-5`
(the measured width), 72 and 27 times inside the walk's own convergence error. At the record's rungs the first frame already
spans `z` from the start to `0.25`, and the heavy states barely move before it ends, so where inside that first frame the walk begins
does not matter. The record's thermal start is therefore the walk's first frame with every mode filled alike: that is A's mechanism,
confirmed on the walk. What keeps A at A-BLOCKED is B alone: the record does not yet say what came before the radiation era or what
tensor modes the walk carries, so whether the CMB allows a bath at the Planck scale is not yet computed.

The numbers B will need are in place. The textbook bound puts the hottest allowed bath at `T_max = 4.78e15` GeV; the record's start
needs `100 T*`, `r_equiv = 8.5e8` (`a = 1`) and `1.2e7` (`a = 3.53`); across the record's fifteen rows a bath at `T*` needs a tensor
suppression `S_req` from `0.97` to `7.9e-4`, and the record's start `1e-8` of that. Under the textbook history the pivot leaves the
horizon `55.9` e-folds before the bath. At the walk's first frame the pivot's wavelength is `1.3e27` Planck lengths against a Hubble
length of two; that frame's energy density is `2.08 M_red` (`a = 1`) and `1.11 M_red` (`a = 3.53`), above the reduced Planck scale at
both widths.

F0 separates the two mechanisms in the model. With one Dirac mass, the structure that defines candidate E, the one-loop CP asymmetry
vanishes, flavoured and unflavoured. The frame's step-order excess does not need it.

## Gates

| gate | what it checks | clean | plant | plant result |
|---|---|---|---|---|
| G-A1 | the first frame's `T` against the textbook `t = 2.42 g*^-1/2 (T/MeV)^-2` s at `g* = 106.75` | coefficient `2.4205`; `t(T_first) = a t_Pl` | `t = 1/H` | `4.841`, MISS; `z` moves by `1/sqrt 2` exactly |
| G-A2 | the walk at `z_s = Z0` on the extended grid reproduces `A_th` bit for bit | both cells bit for bit | `N_i = 0` | `-2.72e-3`, `-6.42e-3`: red |
| G-A2x (added) | the extension keeps every record point and the record's step | worst step deviation `9.7e-13` | twice the step | `1.0`: red |
| G-B1 | de Sitter tensor power from the integrated mode function equals `2H^2/(pi^2 M_red^2)`; `T_max = 4.78e15` | agreement `1.0e-8`; `4.7818e15` | `M_Pl` for `M_red` | `P_t` falls by `25.1327 = 8 pi`; `T_max` rises by `5.013`: red |
| G-B2 | the textbook history places the pivot's exit inside its superhorizon epoch | exit at `55.88` e-folds, scored under (i) | bath before the exit | flagged route (iv): red |
| G-F0 | one Dirac mass, 1,000 draws: `|eps| <= 1e-13` relative | `1.1e-14` | singular values `1, 0.5, 0.1` | `1.07e-2` (993 of 1,000 draws above `1e-3`): red |
| G-AR (added) | the stake's arithmetic under A, B and F to its printed figures | 60 of 60 | `g* = 106.75` | 21 of 60: red |

## Provisional rulings these results rest on

From `FIRST_HEAT2_RULINGS2_DRAFT.md`, for the research lead to confirm: **RULING2-1** (A2 at `a = 3.53` reaches `z_s = 0.0070` by
extending the record's grid below `Z0` at its own step; the `a = 3.53` branch depends on it); RULING2-2 (`z_s` from the identity,
snapped to the grid as every late start is; the stake's printed `0.0109` and `0.0070` give the same branch); RULING2-3 (A2's cell is
the record's heavy state at each width); RULING2-5 (the stake's "7.2 frames" at `a = 3.53` is 7.19 Planck times, 2.04 frames of
`a t_Pl`); RULING2-8 (`g*s = 43/11` derived; `T_CMB = 2.7255` K from memory); RULING2-9 (F0's loop functions from memory; the identity
does not depend on them); RULING2-10 (G-B2 run on the textbook history; no route is assigned to the walk); RULING2-12 (`z_i^max = 6.70`
cited, not recomputed).

## Still owed

B (and with it A's final branch) needs the frame's early epoch with a tensor sector, written in its own stake. E2 needs a stated Dirac
flavour structure. A3 is read against a measurement only when a `Delta N_eff` bound with a stated uncertainty is opened.
