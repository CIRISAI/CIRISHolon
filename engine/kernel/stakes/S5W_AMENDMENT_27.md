## Amendment 27, S5w after its one review and before its first build: the reach W0 (b)'s second run needs (2026-12-23)

**The word.** Amendment 26's. **What was seen** before it: `engine/SCAFFOLD.md` §15.8 and Amendment 26 as
committed (`c1935283`), read once against `src_s5/99_water5.wat` and `crates/holon-kernel-ref/src/water5.rs`. No
S5w line of the referee, the pins or the kernel exists and nothing has run. The review was the session's own.

1. **W0 (b), the hop by three stacks.** The plain referee holds one period of the record, so it holds the stack
   `A0 − 2` where the cube holds `A0 + 7`, and `A0 + 5` where the cube holds `A0 − 4`. Each of those two columns is
   refined at one place of `hop(A0, A0 + (3, 0, 0))` and stands `3.5·E` = 21.736 Å or more in x from the frame's
   centre at the other. The second run is therefore the unfolded cube for that script while `r < 3.5·E`, a
   narrower bar than the seam's 23.989 Å. `tests/kernel5w_ref.rs` reads `r` over that script and asserts
   `r < 3.5·E` before it reads (b) from it. An `r` of `3.5·E` or more stops the test with that line: a fault of
   the comparator, answered by an amendment committed alone before a rerun, and not branch (b). S5m read `r` at
   18.98 to 19.45 Å. `cross(A0)` needs no such bar: the stacks that leave it were never refined, and the test
   asserts that its bank holds nothing throughout. `edge(E0)` makes no placement.

2. **The placement's test of `cprev`.** `$m_forces` ends each framed pass with `cprev ← coarse` for every
   molecule, so after a whole step a molecule's `cprev` is its `coarse`, and item 7's test `cprev = 0` never fires
   alone. It stays as written; the kernel and the referee both make it. A molecule handed up at the last step
   with no fine molecule inside `R_MOL` reads `coarse = 1`, `cprev = 1` and `DEG5 = 0`: its pairs with the coarse
   set went to `pe_out` in that pass, it is at rest from that pass on, and a placement takes it.

3. **Read and found as Amendment 26 says.** `$m_forces` zeroes `F5` and `DEG5` whole at each pass and a wall's
   push is a function of the molecule's own `R5`, so a molecule at rest with `DEG5 = 0` holds the `F5` its
   generated row holds. `$m_step` copies `VB5` from `V5` at its start, and writes `ekin5`, `kb5`, `ekmean5`,
   `etest5` and `elf5` before it reads them. `afine` is read under `mode5 = 2` alone. `$m_refresh` reads `epot5`
   on both sides of one difference, which is why a placement and `m_walk_begin` set it to 0.0. Nothing else the
   step reads outlives a placement but the counters item 12 compares by their change and the fields item 15
   lists.

No gate's HIT, no script, no plant and no branch of §15.8 changes.
