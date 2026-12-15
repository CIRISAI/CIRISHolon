# WEAK-READ host forms (committed alone, before any number is taken)

Host: `weak_read.mjs` in this directory, output `weak_read.out`. Arithmetic only; no stake, no gate. It reads the
walk as the spine defines it (`StraightLine.frame`, `beat`, `rot`, `tmul`, `wave`: a sub-step `<a, n>` is the turn
`rot a (n h_a)`, the newest on the left; the wave number per cell is `k = 2 h`).

Points: the rule's five rows at the record's momenta (`EndToEnd.rowCos`, `NuWords`): fast `(0, +-pi/8, 0)`,
period 3 or 6 `(pi/4, +-pi/4, 0)`, rest `(pi/2, 0, pi/2)`; and the eight corners `{0, pi}^3`.

For each point, the forms printed:
1. the frame's turn `U_f = wave h (frame 0)`: `s_f` (its real part) and `v_f` (its odd part);
2. the beat's turn `U_b = wave h beat`: `s_b`, `v_b`;
3. the period and the projective period of `U_f` and of `U_b` (least `N <= 96` with `U^N = 1`, resp. `+-1`, to `1e-12`),
   and the sign of `U^N` at the projective period;
4. `v . e_1` (the middle axis) for `U_f` and `U_b`;
5. the half-turn check: `|U(h0, -h1, -h2) - e_0 U(h) e_0^-1|` for the frame and the beat.

Each candidate read is then a fixed function of these forms; the table of candidates against the four rows and the
corners is written in `../WEAK_READ_NOTE.md` from the output.
