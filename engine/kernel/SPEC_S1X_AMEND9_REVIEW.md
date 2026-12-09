# SPEC_S1X amendment 9: the one blind review

Reviewer: a fresh agent (model opus), 2026-12-09, given only the draft (`89b2411d`), RIPPLES-3, amendment 7, rulings 1 to 5 and
the lane D sources. Its numerical checks were on the frame kernel `KTAB` alone (14 nonzero slots per frame, every entry Hermitian,
`|8A| <= 4`, `A_r(-d) != A_r(d)` on all 14 nonzero slots, 140 of 196 nonzero `(r = 1, r = 0)` pairs non-commuting); no amplitude,
moment or leak of the doubling walk was formed. Recorded as returned; the fixes are applied in one pass in the next commit.

**Verdict: FREEZE AFTER FIXES.**

**A finding four items rest on: every operation of W-1 is exact.** Entries of `A_f` are multiples of `2^(-3f)` of modulus at most
1, and the 18-term partial sums have numerators below `18 x 2^21 < 2^26` at `f = 7`: no product or sum of W-1 rounds for `KTAB`
tables (any multipliers, `f <= 7`). In W-2, `P` is a multiple of `2^-(6f + 1)`; U, T1, T2, T3 and TB are exact at every `f <= 5`;
T3 can round from `f = 6`, T2 from `f = 7`, TL whenever `l` is not a power of two.

## MUST-FIX
1. `$sc_push`, `$sc_end` hard-code lane C's stack; `$sc_pairsum` does not exist (`$sxc_pairsum` reads lane C's `PAIR`). Use new
   leaves `$sdw_push`, `$sdw_end` on `$SDW_STACK = 0x6F90100`; device block trees combined by the host through `sxc_pairsum`.
2. `TBLP` lies inside the device slot and is no named table, and `$sd_kcopy` cannot read it: `t = 2` kernel only, the device refuses
   it; a copy leaf `$sdw_tcopy`; `TBLP` formed as `KTAB` rule 0 times `0.999` for `r = 0`; size `0xD80`.
3. G-BIT-P fails by construction at `f = 5`: U, T1, T2, T3, TB are exact there. Read it on TL with `l = 243`, `Ydiv = 32`,
   `reach = 31`, over two aligned ranges of `2^10` sites (the first; the one from index `124,928`, holding the centre `125,023`); print
   the per-tree counts, exact trees outside the sector.
4. G-SYM-P cannot be done on the host (`mom` returns `T1` whole): a one-line copy of `$sdw_terms` with `1.1 y_0`, on the kernel.
5. The `f = 7` moments, which the reads use, are never compared in bits nor audited: add `sxdw_mom_next` (sites of `A_(F+1)` from the
   built `A_F`, not stored), G-BIT on the first `2^20` sites of `f = 7` against it, and `SPEC_S1X` section 9's audit (every block
   `s0 + 1009 i`) on the production run.

## SHOULD-FIX
1. XW-P4 cannot move a bit of W-1 (exact): read it on the PTX gate's fused-instruction count; bits move only in TBLP's products, T3
   at `f >= 6`, T2 at `f = 7` and TL.
2. XW-P1's sector exact: sites where `A_f(D) != A_f(D)^dagger` (KTAB is Hermitian, so the plant gives the adjoint); 140 of 196 at
   tripling `f = 2`; the mover's pins are blind to it.
3. XW-P2's sector: every `f >= 2` (`A_r(-d) != A_r(d)` on all 14 nonzero slots; the mover moves).
4. G-CONE holds by the cube's extent on the doubling list: say so, or pad the cube.
5. G-CONE-P and G-MOVER-P are refused at `F = 6` (`h_6 = 67`, `64`): run them at `F = 5`.
6. G-TRIPLE: `r_0 = 0`; re-take lane D's `p_1 .. p_4` on this kernel and check them against `raw_p.tsv` in bits first. TL at
   `l = 3^j`, `f = j` is the right quantity; only the summation order differs from lane D's.
7. Leaf signatures and scratch: `$sdw_site(t, r, gath, out)`; `TCP` at `0x21C0`; the product in place into `GATH[i]`;
   `$sdw_terms(m, d0, d1, d2, ydiv, l, reach, i)` to components 8 to 13; every export's parameter types.
8. XW1's "the moments at every f" would put the staked read into `pinsdw.json` before any gate: pin the mover, tripling, unit and an
   off-point list `m = (1, 3, 5, 7, 9, 11)` at `r_0 = 0, 1, 2`; the doubling history enters XW1 by digests only.
9. Unstated bits: drawn sites (4096 per pinned `A_f`, L1's generator, seed `0x5358_2026`, restarted); FNV-1a 64 over each f64's
   little-endian bytes in component then index order; `f` accepted in `{F - 1, F}`; the refusals listed.
10. Section 10 lacks the literal scheduler commands.
11. XW6 shape coverage as XD6: `mom` split over 1, 2 and 5 launches, blocks of mixed `b`.

## NOTES
1. The one-product claim is correct, and W-1's exactness gives it a second way; `sum U` is exactly `1.0` for `f <= 7`.
2. The gather-then-leaf design fits amendment 7 section 5 once must-fix 1 and 2 are applied.
3. Memory checks out (`127^3 = 2,048,383` sites, `131,096,512` B; `0x6F90000` is page 1785; end `0x169B4000`, 5787.25 pages, so 5788;
   no overlap).
4. Device slots: cap them and use grid-stride loops, as `sxd.cu` does.
5. G-UNITAL-P equals scaling one sub-step's whole operator; at `r_0 = 0`, `sum U = 0.999^(2k)`.
6. Referee calls take the table: `leak(&kernel_table(0), j, 3)`, `coherent(&kernel_table(0), n)`.
7. The stake's G-BIT `A_7` pins (the first `2^20` sites) lie on a low-weight face; the centre range of must-fix 3 adds weight.
