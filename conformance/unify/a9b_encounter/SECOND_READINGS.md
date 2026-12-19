# A9b-1 ENCOUNTER-1: the blind author's readings of the sheet, checked against the sheet and the stake

Stake `conformance/unify/A9B_ENCOUNTER1_STAKE.md`, frozen at 0b819434, unchanged since. Written 2026-12-19 by the
forward study of A9b (CIRISHolon forward study, Claude Fable 5.2). Not reviewed.

The blind author's `second/README.md` lists thirteen numbered readings (the task brief said ten; the file holds
thirteen, and all thirteen are checked). The sheet it worked from, `/private/tmp/.../a9b-second/SECOND_SPEC.md`, is
byte-identical to `a9b_encounter/SECOND_SPEC.md` (sha256 `2ba48b01...e9613` both). Each reading is set beside what
the sheet's words (the stake's section 8, copied without change) and the stake's sections 5 and 6 mean, and beside
what the primary `encounter1.mjs` does. A reading that differs from the stake's meaning would be a gap in the sheet,
a gate fault, unless G5 showed it changes no compared value.

| # | the author's reading | the sheet and the stake | verdict |
|---|---|---|---|
| 1 | pairwise sums: at most 4 terms left to right, more split at floor(n/2), for every sum of more than 4 terms | N1 "every sum of more than four terms a pairwise sum (recursive halving)"; the leaf size and split point are not fixed and are within the derived bar (section 6) | agrees (a rounding choice inside N1) |
| 2 | sparse row entries in ascending column order | N2 fixes at most four entries a row, not their order | agrees (rounding only) |
| 3 | the hop by the exact projectors (1 +/- sigma_a)/2 | "the spin part with spin +1 along a moves +w ..., the part with -1 moves -w": the parts are the projections; the primary uses the same projectors (`proj`) | agrees |
| 4 | A as the integer matrix times one reciprocal 1/sqrt 3; 1/sqrt 27, 1/sqrt 2 likewise; sqrt(3)/2 in zeta_3 | definitions; N4's zeta_3 value | agrees (rounding only) |
| 5 | theta = kappa = double(pi)/60; 5 theta, 5 kappa, 15 kappa as 5.0 or 15.0 times that double; theta = 0 by cos(0), sin(0) | N4: cos, sin called only at theta, 5 theta, kappa, 5 kappa, 15 kappa and 0; the primary forms `j * (Math.PI / 60)` the same way | agrees |
| 6 | exp(-i a A (x) B) entrywise as cos a I + (-i sin a) A (x) B | exact, since (A (x) sigma_x)^2 = (A (x) A)^2 = I (A^2 = I); the primary does the same (`loneRead`, `pairMeet`) | agrees |
| 7 | walker 1 before walker 2 for hops, reads, PE; the meeting after both hops (SEQ apart); FREE as the meeting at kappa = 0; SWAP with no meeting, spins exchanged at a shared site, then the reads | the sheet's pair beat and maps word for word; operators on different walkers commute, so the order between them changes no value | agrees |
| 8 | CROSS: sites equal or differing only in hop t's axis coordinate | "the meeting also where the two sites differ along hop t's axis only"; stake MEET-WHEN: "equal or differ along a only"; the primary's `condLine` | agrees |
| 9 | pair FRAME and END change only the meeting; the reads after every hop at theta | the sheet's FRAME and END name the meeting only; stake MEET-WHEN: alternatives of the meeting | agrees |
| 10 | BLIND: both spin parts shift +w, spin untouched; meeting and reads as RULE | "both spin parts move +w along the hop's axis; the meeting and the reads as RULE"; the primary's `loneHopBlind` | agrees |
| 11 | FRESH lone as a 108 x 108 density matrix, the bit traced and set to 0 each step; lone FRAME reads only after hops 5, 10, 15 at 5 theta | the sheet's FRESH and FRAME word for word | agrees |
| 12 | row keys and the pair inputs decoded by the bits of i (walker 1 k = i>>3, spin (i>>2)&1; walker 2 k = (i>>1)&1, spin i&1); input 16 as stated | the sheet's list 0..16 is exactly this bit order (checked entry by entry); the primary's loop order k1, s1, k2, s2 is the same | agrees |
| 13 | D's outer products with the conjugate on the column index | |Phi><Phi| by definition | agrees |

No reading differs from what the stake means: no gap in the sheet was found, and no amendment is needed. G5 then
compared all 607 values (`logs/g5.txt`): every one within 2 eps of the primary, the largest differences 2.64e-16
(lone, at `lone,210,1,KM`), 2.22e-16 (pair, at `pair,2,SWAP,J1`) and 4.44e-16 (when, at `when,0,PE`), against bars
2 eps_L = 4.44e-12 and 2 eps_P = 2.00e-11; so no reading, whatever it was, moved a compared value beyond the
bar.

The author's `OPENED.log` says the harness loaded no named project file and that it opened only BRIEF.md and the
sheet (taken as generated, not re-checked: the log is the author's own statement).
