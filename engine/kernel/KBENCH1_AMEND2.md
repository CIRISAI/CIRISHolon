# KBENCH-1 amendment 2 (2026-12-04, before the staked run)

Committed alone. Found by the harness's quick pass (one window, short, not the staked run) after tier A1 (acuity) was
joined to tier D1 in one kernel.

**What does not fit.** `SPEC_D1.md` note 9 says "with `cull = 0` the kernel's output equals the Rust's". Before acuity it
does: the kernel's draw digest equals the shipped page's pass digest at every frame. After `acuity_apply` it cannot, byte
for byte: A1 sorts the marks into four mesh levels (216 rods and 5 of 98 spheres land in level 1 at the home camera), so
the kernel hands the page 5 rows where the Rust scene, which has one default mesh per kind, hands 4. The 52-byte records
are the same set per kind.

**KG1, restated.** KG1 is green when all three hold at every measured frame:
1. before acuity, the kernel's `draw_digest` equals the Rust `hl_pass_digest(0)` (unchanged);
2. after `acuity_apply` at `cull = 0`, for each kind the multiset of 52-byte records the kernel hands the page equals the
   multiset in the Rust batches of that kind (no record lost, added or altered);
3. the level each record is given is the referee's (tier A1's own gates, `gateacu.mjs`, not re-run here).
The stake's two plants for KG1 (one mark fewer; one colour byte changed) must still turn it red.

**KG2 is unchanged.** `draw.js` draws every level with the default mesh until scene 1 clears the bar, so the two pictures
are compared as before.

**What the timing means.** `acuity_apply` stays inside the kernel's M3, as staked. The kernel's M3 therefore includes a
finer acuity decision (four levels, an error certificate per frame) than the Rust scene's. No bar moves.
