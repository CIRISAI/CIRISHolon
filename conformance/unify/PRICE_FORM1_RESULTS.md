# PRICE-FORM-1 results: the main test, on the GPU kernel's native layout

2026-12-07. Levels 5 and 6 of P computed by the GPU kernel's native layout under amendment 3 (`0cf508a3`), after
PRICE-FORM-2's stake was frozen (`c71748fd`); levels 3 and 4 are the same build's gate rows. Records:
`price_form1/runs/l2gpu/` (`P_L3.json` to `P_L6.json`, `RUN_NAMES.json` naming both stakes and the digests, `read.mjs`,
`read.txt`). Read by the stake's rule (ii) to (iii) with amendment 2's G-MODE, and nothing else.

**Gates.** G-L2 (i) as `SPEC_L2_AMEND2.md` section 6 holds (the WebAssembly tier's bit gates and plants, the native
layout's, the five rows above level 2 bit-equal to the port, G-COTENANT bit-equal with a full f64 load on the card).
G-L2 (ii): levels 2, 3, 4 within `4.8e-11` of route R (bar `1e-10`), counts exact. G-L2 (iii): the audit green on
levels 5 and 6. G-COUNT5, the level-6 count, G-F5 and G-AX5 pass. G-OLD, G-SUB, G-FP, G-CAL (geometric, `q = 0.124994`)
are green on the instrument (`PRICE_FORM1_STATUS.md`). G-MODE passes.

**The sequence.**

| level | `I` (axis mean) | `A = -2 I/(pi ln 3)` |
|---|---|---|
| 3 | `-6.1355126372` | `3.5553797` |
| 4 | `-6.1356486230` | `3.5554585` |
| 5 | `-6.1356612647` | `3.5554658` |
| 6 | `-6.1356708506` | `3.5554714` |
| `32/9` | `-6.1358085248` | `3.5555556` |

`q = d45/d34 = 0.0930`; `q' = d56/d45 = 0.7583`. Aitken on (3, 4, 5): `I_inf = -6.1356625604`, `A_inf = 3.5554710`;
on (4, 5, 6): `A_inf = 3.5554932`. `E = 1.4637e-4` in `I` (`8.48e-5` in `A`): the extrapolation `1.3e-6`, `|D_FP|`
`1.074e-4`, `|D_dir|` `3.56e-5`, the axis spread `1.4e-6`, the dropped core `6.9e-7`.

**Branch: NOT-PINNED.** `delta = |I_inf - I*| = 1.4596e-4 <= E` and `delta4 = |I_inf - I4| = 1.39e-5 <= E`: both `32/9`
and level 4 lie within `E` of the extrapolated value, so the run cannot tell them apart. `32/9` sits at `0.997 E`.

**What it says.** The coefficient is `3.55547` at the sixth resolution and still rising. The step from level 5 to 6 is
three quarters of the step before it (`q' = 0.76`), where levels 3 to 5 shrank by a factor 11: a slower approach has
appeared, the kind amendment 2's G-MODE was written to catch, and with it the limit is not yet fixed. `32/9` is not
excluded and not established. The error is dominated by the point rule's radial correction `D_FP` (`1.07e-4` of the
`1.46e-4`), which is what PRICE-FORM-2's ladder takes to its limit; that test, at `1e-6`, is what decides `32/9`.
