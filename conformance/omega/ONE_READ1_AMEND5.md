# ONE-READ-1, amendment 5: the hosts' choices, the order of the read, and a scope note's attribution, fixed before any tier read

2026-12-08. Committed alone, before any tier read of ONE-READ-1. The stake (`ONE_READ1_STAKE.md`) and amendments
1, 2 (`025662c4`), 3 (`e82d8d6b`) and 4 (`c9ae9055`) stand in every line this file does not replace. Each item says what the
stake's text says, what is fixed here, and why. The rulings are the campaign's lead session's, given 2026-12-08 on the three hosts'
dry runs; none is a ruling of the research lead. **No value at a staked point was computed with any choice below.** No branch and no bar already frozen changes. No grid
point changes.

witness: read_moved (Read: A2, for item 2: `R_z(phi) R_n(e) R_z(-phi) = R_{R_z(phi) n}(e)`, so on WC the share depends on the
axis through its polar angle only); antiparticle_frame and read_order (for item 4: the CPT identity on `C_T` is a theorem of the
spine, so its row checks the instrument and involves no read); read_moved again for item 7 (KERNEL-READ-1's B3)

misfits: M-PROVENANCE-OVERREACH, M-PLANT-OBS, M-PLANT-SECTOR. Each digest below names a file at a commit. Each plant is read on
its own host's carrier, in the sector the row reads: A5-P1 on every tier's host before its first call, A5-P2 on TS's two-sector
carrier at an operator-form row; the sector the plant acts on is the call log, and it is nonzero in one return bit.

## What was seen when this was written

- **The referee's run and gates**, as recorded in `one_read1/REFEREE_GATES.md` and `one_read1/REFEREE_G1_G5.md`: G0, G6 (a) and
  (b), G8 and G9 on the referee, the plants' landing values, and the run plan's harnesses off the grid
  (`one_read1/runplan_offgrid.txt`).
- **No tier value of any stake row.** No row of the stake has been read on WC, TS or lane R.
These are the three hosts' dry runs. Each was run off every staked point, and none read a tier value of any row.

- **Host 1, WC.** `engine/kernel/oneread_wc.mjs` at `4d21333c` on `omega/one-read1-run` was run on WC's kernel at
  `f1265311`. Its points were the dry axes at 22°, 37° and 67°, off the six grid angles. It made 1,403,810 calls, and 0 of
  their returns differed from `Words` in kernel mode (`one_read1/host_wc_dry.txt`).
- **Host 2, TS.** `engine/kernel/oneread_ts.mjs` at `b91a7677` on `omega/one-read1-hosts` was run on TS's referee in kernel mode
  only, because TS has no kernel yet. Its points were `K = 17`, `p = 0.4`, `kappa` 0.05 and 0.7. It made 482 calls, 0 of them
  refused (`one_read1/host_ts_dry.txt`).
  - It printed the operator form's differences from kind 0 with no bar. The largest was G2-op's unit `|dX| = 3.77e-12`. The
    others were `|dA_phys| = 1.32e-12`, G3-op `1.33e-15` and G7-op `5.77e-15`.
- **After the rulings,** hosts 1 to 3 were changed to items 1, 2, 3 and 5 and rerun dry, at the same off-points
  (`1983a96d` on `omega/one-read1-run`, `51ddc6b0` on `omega/one-read1-hosts`). Host 1's CORNERS dry axes read 16 of 16 states
  within the bars. Item 2's printout beside G6 (e) was read off the diagonal (the axis at polar 22°, azimuth 1 rad, `s = 0.7`):
  `2.19e-10`. Plant A5-P1 was refused by all three hosts.
- **Host 3, lane R.** `engine/kernel/gate_s1x/oneread_r.mjs` at `a46f9391` was run on lane R's kernel
  `7a6214de8c4accbfddfb90930a930ce4e3977d5f864faac030c981bd49f1cf6c`. Its point was amendment 5's and 6's off-point (`L = 9`,
  place 1, `d = +1`, `h = 3/512`, three modes). It made 249,363 calls; replayed on `ApiR`, 0 returns differed in any bit
  (`one_read1/host_r_dry.txt`).

## 1. G5's CORNERS rows: the stake's own grid

**The stake says** (section 6, G5): "WC CORNERS states 0 and 1: rent below `1e-15`, `|rho_ss - 1| < 1e-14`". That row names no
angle and no width. Its grid line ("The grid, fixed here", floors 1 and 5) names "Rent widths `h` in `{0.005, 0.01, 0.02,
0.04, 0.08}` at `delta = 0.02`, `a = 0.01` (HALF16 place 0; CORNERS masks `{0}` and `{0, 5, 10}`)" at `chi` in `{15°, 30°,
45°, 60°, 75°, 90°}`. Amendment 2, section 4, makes these rows kind 0 runs at the six grid angles.

**Fixed:** G5's CORNERS rows are read at every point of that grid line. That means every `chi` in the six angles, every `h` in
the five widths, `delta = 0.02`, `a = 0.01`, under both masks `{0}` and `{0, 5, 10}`. This is 60 runs, each reading states 0
and 1, so 120 state reads, all in kind 0. The bars are unchanged: rent below `1e-15` and `|rho_ss - 1| < 1e-14` in every state
read. WC's standing point (`delta = h = 0.02`, `a = 0.01`) is one of these points.

**Why.** The stake left the width unstated in G5's row. The grid line is the stake's own, and nothing in it is chosen here. Host 1
as committed at `4d21333c` read the row at WC's standing point alone. This item replaces that with the whole grid line.

## 2. G6 (e)'s diagonal on WC: the polar form, its bits fixed

**The stake says** (section 5's table): "WC with an axis setter `wc_axis(chi)` (polar angle only, by A2)". It also says G8 reads
the azimuth on the referee. So the diagonal `(1, 1, 1)/sqrt 3` reaches WC in its polar form. The stake does not say which bits
that form has.

**Fixed:**
- `n2` is the third component of `moving_read::diag()` (`1.0 / 3.0f64.sqrt()`).
- `n0` is `(d0 * d0 + d1 * d1).sqrt()`, computed from `diag()`'s own bits.
- Both are formed by the referee in platform mode and handed to `wc_axis` as bits. The host forms neither.
- The tier is held bit for bit to `Held` on that same axis. The row's bar is G-THM's, `max(2e-6, 10 rem)`, on places 1 to 14
  (amendment 4, item 1).
- Beside the row, and not as a row, the host prints the referee's largest difference between the share at `(1, 1, 1)/sqrt 3` and
  the share at the polar form, over the same 108 modes and 14 places. It decides nothing. It is what `read_moved` says is zero up
  to rounding.

**Why.** A2 (`read_moved`) is the stake's reason for reading the axis through its polar angle. Fixing the bits now means nobody
chooses them after a value is seen.

## 3. Each tier's rows on that tier's own certified kernel, bound by digest

**Fixed.** Each tier's rows are read on that tier's own certified `kernel.wasm`. The host binds the kernel by its sha256, and
every stage prints the digest. A host refuses any other digest, as campaign 131's stage script does. No row is read on a joined
kernel. No row compares one tier's bits with another tier's: each tier is held to its own referee.

| tier | rows | kernel |
|---|---|---|
| WC | G1, G5 (with item 1's CORNERS rows), N2 at `6 u`, G6 (e), G7's `chi = 0` and origin rows, R2, section 8's upkeep and campaign 139 | amendment 1's letter at `f1265311`: `539bbb3a0b38d6cd1d6ef6aa1ef57037650cfafc0d37506a22ab0c4185bd480d` |
| WC | G1-op, G5-op, N2 at `129 u`, the operator form beside section 8's upkeep | SPEC_WC amendment 2's letter. Its digest is bound when the letter is committed; these rows wait on it |
| TS | G2, G2-op, G3 (the dilated net, A4, A5), G3-op, G7's `p` edges, G7-op, R1, section 8's excess and unit `X` | TS's letter. Its digest is bound when the letter is committed |
| lane R | G4, G4-op, G6 (d), section 7's floor 4 class sweep, campaign 131 (i) and (iii) | SPEC_S1X amendment 5's letter at `a6237fef`: `7a6214de8c4accbfddfb90930a930ce4e3977d5f864faac030c981bd49f1cf6c` |
| lane R | campaign 131 (ii) (`sxr_axis`) | SPEC_S1X amendment 6's letter. Its build is at `216f35f6` (kernel `c2e47b50…`); the digest is bound when the letter is committed |

**Which rows would change if this were not so:** none. The stake assigns each row to one tier (amendment 2, section 5, the
which-form table), and each tier is held to its own referee bit for bit. This item makes that explicit. It does not move a row.

**Plant A5-P1.** One byte of a certified `kernel.wasm` is changed in a copy, and the host is pointed at the copy. The host must
refuse it before any call. If it does not, the plant fails.

## 4. G3's and G6 (c)'s CPT identity is read on the referee

**The stake and amendment 2 say:** amendment 2, section 5, the which-form table, row "G3's CPT identity, G6 (c), the dilated walk
| `one_read::dilation` and `reduce` | TS kind 4". That row assigns `|Theta U^-1 Theta^-1 - U|` to TS.

**Fixed.**
- For the identity `|Theta U^-1 Theta^-1 - U|` in G3 and G6 (c), and only for that identity, the assignment becomes "the
  referee", as G9's is.
- The dilated walk's net (G3's `1.6e-8` relative row) stays on TS kind 4.
- TS has no export for a matrix, and none is added for a row that involves no read. G6 is the spine, checked once, and a red row
  there is an instrument fault.
- The referee's value is the banked one: `0`, EXACT, on the 18 cases (`one_read1/REFEREE_G1_G5.md`, row 3 of floor 3, from
  `baryo_plants.txt`). Plant P1 (`t_odd = 0.3`) is caught there. Nothing new was seen for this item.

## 5. The operator-form bars that need `Y`

**Amendment 2 says** (section 2): a two-sector trace with `N_r` reads and `N_t` travels moves, between the operator form and the
carrier form, by at most `6 Y (E N_r + 12 u N_t)`, with `E = 64 u` and `Y` the walk's largest component. TS exports neither
`Y` nor the counts.

**Fixed.**
- `Y`, `N_r` and `N_t` are taken from TS's referee (`two_sector.rs`, `Ts`, kernel mode) replaying the tier's own call log
  (`oneread_ts_ref run --log`).
  - `Y` is the largest absolute component over every kind 0 read's state before and after (`Ts::reads`, the `ReadRecord`s), and
    the walk's final state.
  - `N_r` is the count of those reads, and `N_t` is the walk's frame count `m`.
  - TS's letter holds the kernel to that referee bit for bit, so the replay's walk is the kernel's walk.
- `Y` enters only the rounding bound amendment 2 already derived. The bound's form is unchanged.
- The carrying of the per-trace bound through `f = n (dTr)/(2 decays)`, `A = 2 f_128 - f_64` and the ratio to the unit is
  amendment 1's, 2b, unchanged.
- The host prints `Y`, the bar and the difference on one line. It refuses to print an operator-form row whose replay check has
  not passed: 0 returns differing in any bit, and 0 refused.
- The referee's `tb_bound` (`holon-baryo/examples/one_read1_baryo.rs`, line 416) holds amendment 1's form, `6 E N Y`, in an
  example the host cannot call. So the bound is written once, in amendment 2's form, in the host's referee side
  (`oneread_ts_ref`), and nowhere else.

**What was seen:** the dry run printed differences with no bar, off the staked points only (above). The largest was `3.77e-12`,
G2-op's `|dX|` at `K = 17`, `p = 0.4`, `kappa = 0.05`. After the lead's ruling, and before this file was frozen, host 2 was rerun
at the same off-grid points with the bound in place (`51ddc6b0` on `omega/one-read1-hosts`). `Y` was about `0.60`. G2-op's `|dX|`
was `3.77e-12` against a bar of `2.68e-6`, and A_phys's `1.32e-12` against `2.04e-6`. The largest ratio of difference to bar was
`1.8e-4`, at G7-op. At `n = 32` the G3-op bar is `1.70e-11`, `1.1875` times amendment 1's `1.43e-11` (`runplan_offgrid.txt`), as
amendment 2 states. None of these is at a staked point.

**Plant A5-P2.** A log whose returns differ from the referee in one bit is handed to the host's operator-form row. The row must be
refused. If it is printed, the plant fails.

## 6. The order of the read

**The stake says** (section 10, NOT-READ): "A tier needed by R1, R2, G9 or section 8 is not certified bit for bit (section 5). The
reads are not made; the referee's numbers are reported as uncounted." It does not say in what order the tiers are read, or when the
branches are read.

**Fixed:**
- **When a tier is read.** A tier's rows are read on that tier's certified kernel once two kinds of letter are in: the tier's own
  letter, and the letters of the amendments its rows need (item 3's table). Rows read on a certified tier are recorded as rows.
- **One tier at a time.** Each read's output (`tier_<t>.txt`, `tier_<t>.json`, the call logs) is committed, with the sha256 of each
  file, before the next tier's first staked call.
- **Branches.** Section 10's branches are read once, after every tier's letter is in. If a needed tier's letter is (d), NOT-READ
  fires as the stake writes it. The rows already read on other tiers are then reported as uncounted, beside the referee's numbers.
- **No row is read twice,** except under an amendment committed alone that says what was seen.
- **A host stopped by its replay check** (a return differing from the referee, or a refusal) before its rows are printed has not
  read. Its stop is recorded, and nothing it computed is a row.
- **Lane R first.** Its letter is (a) at `7123266b`, and amendment 5's letter is (a) at `a6237fef`, kernel `7a6214de…`. So lane R's
  rows other than campaign 131 (ii) can be read first, once this amendment is committed. Campaign 131 (ii) follows amendment 6's
  letter (the kernel half at `216f35f6`).

**Why.** Each tier is held to its own referee (item 3), so no tier's value enters another's row. Fixing the order means no read can
be chosen, repeated or withheld after another tier's values are known.

## 7. Section 3's scope note: the beat K numbers are KERNEL-READ-2's

**The stake says** (section 3, "KERNEL-READ-1, branch B3, the recorded case outside the scope"):

> B3 measured that the placement changes the result at zeroth order (`T x D` grows like `T`; beat K's placements read `0.2173,
> 0.4347, 0.5663, 0.7832`, not thirds).

**Corrected:**

> B3 measured that the placement changes the result at zeroth order: `T x D` grows like `T`. Beat C reads `-29.40711269` at
> placements 1 and 2 and `-1.1e-13` at 3. Beat K reads `-55.81792312` at 1 and 4, `-95.71713105` at 2 and 3, and `+1.9e-13` at 5.
> Mirror-related placements agree, and a read moved by a whole beat changes nothing (`KERNEL_READ1_RESULTS.md`). The four
> numbers `0.2173, 0.4347, 0.5663, 0.7832` are KERNEL-READ-2's beat K row (`KERNEL_READ2_RESULTS.md`, lines 12 and 21). That row
> is on the flavour carrier, in the kernel's present beat `S1 S2 S3 S2 S1` with sizes 1, 1, 2, 1, 1. That beat is not symmetric
> in the axes: axes 1 and 2 carry `0.434` each, and axis 3 carries `0.132`.

**What depends on it: nothing.** No gate, bar, plant, branch or scope line of the stake or of amendments 1 to 4 reads the four
numbers. Their only occurrence in the stake is this sentence.
- The scope line "On the bare spinor walk H2 is already refuted by KERNEL-READ-1's B3" stands on `T x D` growing like `T`. That
  is a placement changing a forced result at zeroth order, which is what H2 (section 1: "which member it is matters only for
  sizes") excludes. It does not stand on the four numbers, and it holds as written.
- The same attribution is corrected in paper 0 and `ONE_READ1_PRIOR_RECORDS.md` on branch `tower/land`. This file does not touch
  them. On `omega/one-read1-run`, `ONE_READ1_PRIOR_RECORDS.md` line 28 still carries the old attribution, and `tower/land`'s
  correction supersedes it.

## 8. The branches

Items 1 and 2 fix the harness of rows already in the stake, at the stake's bars. Item 3 adds a refusal and no gate. Item 4 moves
one row's reader to the referee, at its banked value. Item 5 fixes where a derived bound's inputs come from. Item 6 fixes the order
of the read and agrees with NOT-READ as the stake writes it. Item 7 corrects an attribution that nothing reads. No branch changes.

## 9. Disclosure

- The campaign's lead session ruled each item on 2026-12-08: items 1 to 5 after reading the three hosts' dry runs described above,
  item 6 with them, and item 7 on reading both records. None is a ruling of the research lead.
- Item 1: the stake left G5's CORNERS width unstated, and the grid line is the stake's own.
- Nothing in this file was computed at a staked point. The values quoted are the dry runs', the record's and the digests of
  committed files.
