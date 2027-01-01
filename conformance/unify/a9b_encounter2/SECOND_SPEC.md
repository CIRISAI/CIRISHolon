- The box `Z_3^3`, periodic; sites `x = (x0, x1, x2)`, each in `{0, 1, 2}`. Spin index `0 = +z`, `1 = -z`; the Pauli
  matrices `sigma_x = [[0,1],[1,0]]`, `sigma_y = [[0,-i],[i,0]]`, `sigma_z = [[1,0],[0,-1]]`;
  `A = (sigma_x + sigma_y + sigma_z)/sqrt 3`. A walker with its reader is (site, spin, reader bit), reader bit `0`
  or `1`, `sigma_x` on the bit exchanging them. Three walkers with their readers, numbered 1, 2, 3:
  1,259,712 amplitudes.
- The fifteen hops, (axis, weight), in time order, hop 1 first: `(0,1) (1,1) (2,2) (1,1) (0,1) (1,1) (2,1) (0,2)
  (2,1) (1,1) (2,1) (0,1) (1,2) (0,1) (2,1)`. The hop of one walker on axis `a`, weight `w`: its spin part with
  spin `+1` along `a` (the `+1` eigenvector of `sigma_a`) moves `+w` cells along `a`, the part with `-1` moves
  `-w`, mod 3; its reader bit and the other walkers are untouched.
- The read of walker `i`: `exp(-i theta A (x) sigma_x)` on its spin and its own reader bit, `theta = pi/60`.
- The beat: all bits `0` before hop 1; for `t = 1, ..., 15`: all three walkers take hop `t`, then the meeting,
  then each walker's read; after hop 15 nothing is traced. `kappa = pi/60`.
- The factors: `F_ij = exp(-i kappa A_i A_j)` on the spins of walkers `i` and `j`; `G(k) = exp(-i k A_1 A_2 A_3)`
  on the three spins.
- The maps, by their meeting. PAIR: `F_12` where walkers 1 and 2 are at one site, then `F_13` where 1 and 3 are,
  then `F_23` where 2 and 3 are (where all three are at one site, all three factors). SET: where exactly two
  walkers `i`, `j` are at one site and the third is elsewhere, `F_ij`; where all three are at one site, `G(kappa)`;
  elsewhere nothing. SETM: as SET with `G(-kappa)`. FREE: as PAIR with `kappa = 0` in the three factors. TWO12: only
  `F_12` where walkers 1 and 2 are at one site (also where all three are); TWO13 and TWO23 the same for their pairs.
  ORDB: as PAIR with the factors in the order `F_23`, `F_13`, `F_12`. ORDC: as PAIR in the order `F_13`, `F_23`,
  `F_12`. REVP: as PAIR with `-A` in place of `A` in every read and every factor, and after hop 15's reads every
  amplitude multiplied by `(-1)^(b_1 + b_2 + b_3)`, `b_i` the reader bits. REVS: the same made from SET.
- The starts: `Phi_0 = psi_1 psi_2 psi_3` with all bits `0`, `psi(x, s) = 27^(-1/2) zeta_3^((k . x) mod 3) chi(s)`,
  `zeta_3 = exp(2 pi i/3)`, `k` an integer triple; the spinors `+z = (1, 0)`, `-z = (0, 1)`, `+x = (1, 1)/sqrt 2`,
  `+y = (1, i)/sqrt 2`. The twenty inputs (walker 1's `k`, spinor; walker 2's; walker 3's), `e = (1,0,0)`,
  `2e = (2,0,0)`, `0 = (0,0,0)`:
  0 `(0,+z; 0,+z; 0,+z)`, 1 `(0,+z; 0,-z; 0,+z)`, 2 `(0,+z; e,+z; 2e,+z)`, 3 `(0,+z; e,-z; 2e,+z)`,
  4 `(0,-z; 0,+z; 0,+z)`, 5 `(0,-z; 0,-z; 0,+z)`, 6 `(0,-z; e,+z; 2e,+z)`, 7 `(0,-z; e,-z; 2e,+z)`,
  8 `(e,+z; 0,+z; 2e,+z)`, 9 `(e,+z; 0,-z; 2e,+z)`, 10 `(e,+z; e,+z; e,+z)`, 11 `(e,+z; e,-z; e,+z)`,
  12 `(e,-z; 0,+z; 2e,+z)`, 13 `(e,-z; 0,-z; 2e,+z)`, 14 `(e,-z; e,+z; e,+z)`, 15 `(e,-z; e,-z; e,+z)`,
  16 `((1,1,2),+x; (1,2,2),+y; (1,0,2),-z)`, 17 `(0,+z; 0,+z; 0,-z)`, 18 `(e,+x; e,+y; e,-z)`,
  19 `((1,1,1),+z; (1,1,1),+z; (1,1,1),+z)`.
- The quantities, for maps X, Y at one input, `Phi_X` the state after the beat, `HS2(Z) = sum |Z_ab|^2`.
  `D(X,Y) = <Phi_X|Phi_X>^2 + <Phi_Y|Phi_Y>^2 - 2 |<Phi_X|Phi_Y>|^2`. `rho_i^X` the partial trace of
  `|Phi_X><Phi_X|` over the two walkers other than `i`, with their readers (108 x 108);
  `S_i(X,Y) = HS2(rho_i^X - rho_i^Y)`; `W_i(X) = 1 - HS2(rho_i^X)`. For the pair `i < j` with `k` the third walker:
  `M_XY(c, c') = sum over the states a of walker i and b of walker j of Phi_X(.., c) conj(Phi_Y(.., c'))`, `c`,
  `c'` states of walker `k` with its reader, and `P_ij(X,Y) = HS2(M_XX) + HS2(M_YY) - 2 HS2(M_XY)`. `rho_R^X` the
  partial trace over all three walkers' sites and spins (8 x 8 on the three reader bits), `rho_RiRj` and `rho_Ri`
  its marginals; `R3(X,Y) = HS2(rho_R^X - rho_R^Y)`, `R2_ij(X,Y) = HS2(rho_RiRj^X - rho_RiRj^Y)`,
  `R1_i(X,Y) = HS2(rho_Ri^X - rho_Ri^Y)`; `K(X) = HS2(rho_R - rho_R1 (x) rho_R2 (x) rho_R3)`;
  `B_k(X) = HS2(rho_R - rho_RiRj (x) rho_Rk)` with each factor on its own bits; `J2_12(X) = HS2(rho_R1R2 - rho_R1
  (x) rho_R2)`. For a relabelling `tau` of the walkers, `tau Phi` is `Phi` with the walkers' states, readers
  included, exchanged.
- The numerical rules, all four kept: complex binary64, round to nearest; N1 every sum of more than four terms a
  pairwise sum (recursive halving); N2 each hop, read and factor applied as its own sparse map of at most four
  nonzero entries a row, no product of operators formed in advance, and `G(k)` applied as three maps: `A` on
  walker 3's spin, then `A (x) A` on the spins of walkers 1 and 2, then `cos k` times the vector before the first
  of the three minus `i sin k` times the result; N3 every reduced matrix formed from the amplitudes; N4 every phase
  `zeta_3^m` taken from the integer `m` mod 3 (`1`, `-1/2 +- i sqrt(3)/2`), and `cos`, `sin` called only at `pi/60`
  and `0`, the sine at `-kappa` taken as the negated sine at `kappa`.
- The formats, one row per line, values `%.17e`, `<n>` the input in `0..19`, walkers `1`, `2`, `3`, pairs `12`,
  `13`, `23`. For (X,Y) in {(PAIR,SET), (SET,SETM)}: `D,<n>,<X>,<Y>,<value>`; `S,<n>,<X>,<Y>,<i>,<value>`;
  `P,<n>,<X>,<Y>,<ij>,<value>` (280 rows). For (PAIR,SET): `R1,<n>,<i>,<value>`; `R2,<n>,<ij>,<value>`;
  `R3,<n>,<value>` (140 rows). For X in {PAIR, SET}: `K,<n>,<X>,<value>`; `B,<n>,<X>,<k>,<value>` (160 rows).
  `W,<n>,FREE,<i>,<value>`; `K,<n>,FREE,<value>`; `W,<n>,TWO12,3,<value>`; `W,<n>,TWO13,2,<value>`;
  `W,<n>,TWO23,1,<value>`; `J2,<n>,TWO12,<value>` (160 rows). `D,<n>,PAIR,ORDB,<value>`; `D,<n>,PAIR,ORDC,<value>`;
  `D,<n>,PAIR,REVP,<value>`; `D,<n>,SETM,REVS,<value>` (80 rows). `T,<n>,<X>,<tau>,<value>`, the value `D` between
  `Phi_X` and `tau Phi_X`, for X in {PAIR, SET} and `tau` in {12, 13, 23}, the two walkers exchanged (120 rows). 940
  rows in all.
- Delivery: one program, in any language, that takes the path of an input list and the path of the file it writes. The
  input list is a text file with one input a line, `<n>,<k1>,<s1>,<k2>,<s2>,<k3>,<s3>`, each `k` its three digits and
  each `s` one of `+z`, `-z`, `+x`, `+y`; input 3 is `3,000,+z,100,-z,200,+z`. The author writes the list for the
  twenty inputs above, and the program runs on any list of that form. The file of rows has no header, its rows stand
  in any order, and they are matched by their keys. With the program: the input list, the file of rows, and a short
  README (how to run it, the language and version, the machine, the run time, and every place where this sheet left a
  choice and what was chosen).
