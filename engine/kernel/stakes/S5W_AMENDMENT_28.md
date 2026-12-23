## Amendment 28, S5w before its first read: W0 (b)'s second run for `edge(E0)`, and the passes `r` is read over (2026-12-23)

**The word.** Amendment 26's. **What was seen** before it: the referee's walk (`src/water5/walk.rs` and
`src/water5w.rs`, uncommitted) run once from scratch programs through every script of Amendment 26 item 11 and
through W0 (b) and (c). No test of W0 exists, no pin is written and no line of the kernel's walk exists. Seen:

- Every script ran to its end. The placements returned 9, 9, 9 (`walk`), 9, 9 (`cross`), 81, 81 (each of the
  five far hops), 27, 27 (each hop by three) and 0, 0 (`stay`). In the 20 scripts of item 11 before `refuse`
  no site at rest moved and no returned pair was unequal. `refuse` ended at 29 refusals, the count item 11
  gives. In the hop by three one molecule left with a stack it had moved into and came back with it: `m_n`
  read 1,295 between the two placements.
- `r` over the passes after `m_walk_begin` returns: 17.304 Å (`home`, every `hop`, `stay`), 18.113 Å (`cross`),
  18.389 Å (`edge`), 19.367 Å (`walk`). With the passes inside `m_walk_begin` counted: 27.946 Å, `side5 / 2`,
  in every script.
- W0 (b) as staked, the fold's distance over the floor in Å at frames 16, 32, 48 and 64. `cross(A0)`:
  6.47e-12 / 2.08e-10, 1.25e-10 / 6.46e-9, 6.82e-9 / 8.99e-8, 3.64e-7 / 5.78e-6; its bank held nothing.
  `hop(A0, A0 + (3, 0, 0))`: 3.06e-12 / 1.14e-9, 7.77e-13 / 5.74e-11, 2.92e-11 / 1.32e-8, 6.46e-10 / 4.15e-7.
  `edge(E0)` against the plain referee three stacks back: 1.80e-11 / 7.14e-11, 6.28e-10 / 1.48e-9,
  2.07e-7 / 7.80e-8, 6.55e-6 / 4.83e-6: over the floor at frames 48 and 64.
- W0 (c): 1.24e-4 Å against a floor of 5.74e-11 Å at frame 32.
- Three more runs, made to read the cause. Two runs of the plain referee, the second three stacks back, with
  no fold in either: 1.82e-11, 8.42e-10, 3.08e-7 and 9.83e-6 against the same four floors, over the floor at
  frames 48 and 64. The same six stacks back: 1.19e-11 / 7.19e-11, 1.58e-10 / 1.36e-9, 1.00e-8 / 1.47e-7,
  8.05e-7 / 3.83e-6, under it at all four. `edge(E0)` on the fold against the plain referee at the fold's own
  looks: 1.83e-12 / 6.90e-11, 3.07e-10 / 1.67e-9, 1.01e-7 / 4.24e-7, 3.28e-6 / 1.54e-5, under it at all four.
- `edge`: the two composites on either side of the boundary read `G − k` and `G + k` with `k` of 1 to 5 at 14
  of the 17 reads, the same `k` at `E0`'s level 3 and at `E2`'s level 26.

1. **W0 (b), `edge(E0)`.** The staked second run stands three stacks back because scene 6 repeats by three
   stacks within rounding. That rounding is a different last bit on the molecules of each copy, and two runs
   of the plain referee so related part from one another faster than two runs one molecule's `1e-10` Å apart:
   over the floor three stacks back, under it six stacks back. The staked comparison therefore reads the
   record's translate, and is red or green by that draw with or without the fold. For `edge(E0)` the second
   run is the plain referee at the fold's own looks, as for `cross(A0)` and the `hop`: `m_set_frame` with the
   four values the fold's `m_walk_look` hands it, and the fold's molecule `(t, q)` paired with the second
   run's `(t, q)`. It is the cube modulo the record's period, which is the unfolded cube for that script while
   `2r + R_MOL < 9E` (§15.8, the seam); `tests/kernel5w_ref.rs` asserts that bar over the script before it
   reads (b) from it. The comparison three stacks back is REPORTED at the four frames, the fold's and the
   plain referee's own beside the floor; no gate and no branch reads it.

2. **The passes `r` is read over.** `r` is read over the framed passes after `m_walk_begin` returns. The
   generator's fourth frame hands all 1,296 molecules up at its first pass: every pair inside `R_MOL` is then
   an `Out` pair, across the window's edge as anywhere, and `r` over that pass is `side5 / 2`. Until
   `m_walk_begin` returns the window is the whole record, which repeats by nine stacks exactly: a pair across
   its edge is the record's own pair, its energy is put out, and it adds no force. §15.8's seam is the edge of
   a window that stands for nine stacks of the cube, which it does from `m_walk_begin`'s return. W6's first
   clause, Amendment 27 item 1's bar and item 1's bar here read `r` so. The referee's other readings (a site
   at rest that moved, a returned pair unequal) run from the scene's start.

W0 (b)'s second run for `edge(E0)` and the passes `r` covers change as items 1 and 2 give them. No other
gate's HIT, no script, no plant and no branch of §15.8 changes.
