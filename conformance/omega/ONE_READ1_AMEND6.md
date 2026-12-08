# ONE-READ-1, amendment 6: G1-op's rent bars on WC at WC's counts, and where WC's operator rows take their carrier side, fixed before any WC read

2026-12-08. Committed alone, before any WC read of ONE-READ-1. The stake (`ONE_READ1_STAKE.md`) and amendments 1 to 5 stand in
every line this file does not replace. Two items. The rulings are the campaign's lead session's, given 2026-12-08 on host 1's kind 1 build; neither is a ruling of the
research lead. **No WC value at any staked point was computed before this was written.**
No branch, no grid point and no other bar changes.

witness: read_moved (Read: A2: the read is the one operator `R_n(e)` in either form, so the operator form against the carrier form
is a rounding bound and no physics; the bars below are that bound at WC's own operation count)

misfits: M-PROVENANCE-OVERREACH, M-PLANT-OBS, M-PLANT-SECTOR. Each commit named below is a commit on `omega/one-read1-run` or
`kernel/wc-build`. The plant of these rows is amendment 1's A1-P3, read on the flavour carrier in the sector the row reads: the
sector the plant acts on is the operator form's width, and it is nonzero in `rho_ss` and `rent/rho_ss` at `58` times the old bars,
so at more than `58` times the new ones.

## What was seen when this was written

- **No WC row at any staked point.** No row of the stake has been read on WC, in kind 0 or kind 1. Lane R's tier read is in
  progress; TS's has not started.
- **Host 1's kind 1 build** (`engine/kernel/oneread_wc.mjs` on `omega/one-read1-run`, after the merge of SPEC_WC amendment 2's
  letter `1fb73fe3` at `e0123821`), written and not run at any point, staked or dry, when this was ruled.
- **The record's measured differences** (amendment 2, section 2's table, the referee's harness, not WC): G1-op `rho_ss`
  `1.7e-16`, `rent/rho_ss` `2.5e-16`. They sit about four orders of magnitude under the old bars and under the new ones alike.

## 1. G1-op's RENT-CUT-1 bars on WC: `E'_1 = 42 u`, not `48 u`

**The clash.** Amendment 2, section 3 ("The bars on the tier") fixes the rule: operator against carrier, both on the kernel, at
"section 2's corrected bounds at WC's counts". Section 2's table prints G1-op's RENT-CUT-1 rows at the record's count,
`E'_1 = 48 u` (`r = 1`, two turns, the pump on: `E r + (6 (r + 1) + 4) u`), giving `9.230e-13` and `7.203e-13`. The same table
applies the rule for the node rates on WC, `38 u` in place of the referee's `122 u`, because on WC's stationary beat with mask
`{0}` the turn before the read is by `delta x 0` and exact.

**The count on WC.** G1-op on WC is HALF16, stationary, mask `{0}`, the pump on (amendment 2, section 3). The read stands at
place 0, so the turn before it is by `delta x 0`: `(cos 0, sin 0) = (1.0, +0.0)`, exact (amendment 2, section 1's derivation).
One computed turn remains after the read. So, at WC's counts,

`E'_1 = E x 1 + (6 x 1 + 4 x 1) u = 32 u + 10 u = 42 u`.

**Amended.** On WC, G1-op's RENT-CUT-1 rows read at:

| row | bar, operator against carrier (both on WC) | bar, operator against the banked value |
|---|---|---|
| `rho_ss` (`sqrt 3 E'_1 / a`) | `8.076e-13` | `1e-12 + 8.076e-13` |
| `rent/rho_ss` (`sqrt 3 E'_1 (1 + r/a) / rho_ss`) | `6.303e-13` | `5e-6 + 6.303e-13` |
| half, tenth, hundredth | the same integers while the crossing's margin exceeds the `rho` bound, now `8.076e-13` | the half at beat `41` |

Each bar is section 2's formula with `48 u` replaced by `42 u` (the bound is linear in `E'_1`): `9.230e-13 x 42/48 = 8.076e-13`,
`7.203e-13 x 42/48 = 6.303e-13`. The "against the banked" column is amendment 2, section 3's composition (the carrier row's
staked bar plus the operator bound, by the triangle inequality), unchanged in form.

**Unchanged.** Every other operator-form bar: G1-op's `F(5)` and `F(10)` (the moving mode, `44 u`, as section 2's table), G5-op's
eight node rates (`1.462e-14`, already at WC's counts), N2 at `129 u`, and every bar on the referee and on TS and lane R.

**Why.** The bar is derived at the tier's own count, as the rule says; the table's `48 u` is the record's count, which carries one
turn WC does not round. The new bars are tighter. A1-P3's landing (`5.39e-11` on `rho_ss`, `4.21e-11` on `rent/rho_ss`, both on
the referee) is `67` times each new bar.

## 2. WC's operator rows take their carrier side from the kind 0 pass's committed outputs

**The stake's text.** Amendment 2, section 3: the operator form against the carrier form, "both on the kernel". Amendment 5,
item 3's table: WC's kind 0 rows (G1, G5 with item 1's CORNERS rows, N2 at `6 u`, G6 (e), G7's `chi = 0` and origin rows, R2,
section 8's upkeep and campaign 139) on amendment 1's letter's kernel (`f1265311`, `539bbb3a...`); the operator rows (G1-op,
G5-op, N2 at `129 u`, the operator form beside section 8's upkeep) on SPEC_WC amendment 2's letter's kernel (`1fb73fe3`,
`6fe2bdea1fb6065e066af32f7a619c9dc76b053cf0f4b3bcd61c799878f368b8`). An operator row's difference needs a carrier value, and the
table does not say which kernel gives it.

**Fixed.** Host 1 reads WC in two passes, each bound to its own digest and refusing any other (amendment 5, item 3; plant A5-P1
caught against each):
- **the kind 0 pass** on `539bbb3a...` reads the kind 0 rows and commits `one_read1/tier_WC_kind0.txt` and `.json`, with each call
  log's sha256, before the operator pass's first staked call (amendment 5, item 6);
- **the operator pass** on `6fe2bdea...` reads the operator rows. Its carrier side (G1-op's `rho_ss`, `rent/rho_ss`, the three
  integers, `F(5)`, `F(10)`; G5-op's eight node rates in kind 0; the HALF16 upkeep beside section 8) is taken from the committed
  `tier_WC_kind0.json`, never re-read. The pass refuses that file unless its pass is `kind0`, its kernel digest is `539bbb3a...` and
  its mode is the pass's own, and it prints the file's sha256 beside its rows.

**Why.** No kind 0 row is read on `6fe2bdea...`, so item 3's table holds as frozen. The comparison is like with like: each pass is
held to WC's referee (`words.rs`, `Words`, kernel mode) by its own replay, every return bit for bit, and SPEC_WC amendment 2's WB0
certifies kind 0 byte-identical across the two kernels (every pin of SPEC_WC and amendment 1 regenerated byte-identical). A JSON
number is the shortest decimal that round-trips the f64, and the node rates are carried as their hex bits, so the carrier side
reaches the operator pass in every bit. So amendment 2, section 3's "both on the kernel" is met by like-for-like bits:
the carrier side is WC's kernel's kind 0 return, bit for bit the referee's, on the kernel item 3 names for it.

**What was seen.** Nothing staked: no WC row at any staked point, in either pass.
