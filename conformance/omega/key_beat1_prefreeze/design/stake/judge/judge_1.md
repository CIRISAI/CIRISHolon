# Judge 1 (science lens) notes, KEY-BEAT-1 drafts A, B, C

Checkers rerun by the judge from the worktree: all three PASSED (prereview_check) and ADMITTED (prereg_audit).
Sources checked: StraightLine.lean 142-180, 419-476; papers/II.md (Thm 2.1 at line 21, Prop 2.2 at lines 30-31, the
36 nodes at line 31); MISFITS.md rows M-INEQUALITY-READ-AS-EQUALITY (prose bound stated as equality, not a test-power
lesson) and M-SPREAD-OF-A-DETERMINISTIC-SERIES; PREREG_CAL1.md:33 (C1 bar 1e-3); CAL1_RESULTS.md:9; v6 header
(JSON only: 4,656 bytes, 53 tensors including head.weight); SPEC_GOLDWORM.md 0xAB00/0x5500 spare and the separate
instance at line 330-332; B's outer_val, late-slice and window digests (d5eaffa2, d5a6f546, 02c0ba00: correct).

Disclosure: the judge computed the byte-agreement share A(k) = P(b_t = b_(t+k)) on outer_val text (text only, no
model): strict local peaks at k = 4, 9, 12 and a tiny one at 15 (0.0727 vs 0.0726 and 0.0716). If the synthesis uses
any of this it goes under "Seen". It shows the text confound is real for RETURN, so a text read or write-0 confound
is required.

Key science findings:
- A's ORDER null is wrong: a fitted key's comb c_w(p) is deterministic; a generic spectrum has true strict local maxima
  that replicate in 16 of 16 groups, so p* is arbitrary (M-NULL-MISSTAKE / M-SPREAD-OF-A-DETERMINISTIC-SERIES).
- A's mixture example lists 5 and 10 as passing; with 48 planes at 120 deg and 48 at 72 deg, c_w(5) = 0.25 < c_w(6) =
  0.6545 and c_w(10) = 0.25 < c_w(9) = 0.6545, so passing is 3, 6, 9, 12, 15, (18, ...), 30; p* = 15 still holds.
- B's ORDER "least return" reads a 3x5 key (R^15 = I) as period 3. C's tie rule is right.
- C's median-based spectral test r_d(5) cannot see frame content: on the BEAT at most 2/5 of positions differ in size at
  any lag, so the median is 0 at every lag (C's own "spectra equal at every lag"); B's SYN-MOVED would read EQUAL.
- B's U(p) = 0 exact zero at n/D = 5.3: fragile to drift at early t and reads equality from low power.
- A's F competitor wins under drift and masks a superposed 15-schedule.
- Per-position centring (A only) removes wpe and FOLD_THEORY's position clock (stages 2-10) from pooled byte keys.
