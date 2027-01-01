# The second program for SECOND_SPEC.md

Written from `SECOND_SPEC.md` alone; what was opened is in `OPENED.log`. This file and the saved test outputs hold no row
value and no remark on how large any row is, so they can be read by someone who still has to stay blind to the numbers.
`rows.csv` and `other_rows.csv` do hold values.

## Build and run

    gcc -std=c11 -O3 -march=native -ffp-contract=off -Wall -Wextra -o second second.c -lm
    ./second inputs.txt rows.csv

The two arguments are the input list and the file of rows to write (it is overwritten). One line an input goes to
stderr; the exit status is 0 when every row was written. `-ffp-contract=off` is part of the program's arithmetic (choice
12). `-march=native` only changes the speed: without it, and at `-O1`, the rows come out byte for byte the same (checked on
the two inputs of `other_inputs.txt`).

- Language: C (C11, with POSIX for the clock and aligned memory), gcc 13.3.0 (Ubuntu 13.3.0-6ubuntu2~24.04.2), glibc 2.39,
  no other library.
- Machine: virtual machine (KVM) with 4 CPUs of an Intel Xeon at 2.10 GHz, 16 GB of memory, Linux 6.18. One thread.
- Full run on the twenty inputs: 940 rows in 119 s, about 6 s an input; peak memory 313 MB. Start and end: `time.log`.

The state stays on all 1,259,712 amplitudes throughout; no symmetry or conserved quantity is used to shorten anything.

## Where the numerical rules are kept in second.c

- N1: `sum_abs2`, `hs2_diff`, `dot` and `gram_rec` halve until at most four terms are left. No other sum has more than four.
- N2: `make_hop` (4 entries a row, or 1), `make_read` (3), `factor2` (4), `factor3` (the sheet's three maps, 2, 4 and the
  closing combination). Each is applied to the vector by itself, one after another.
- N3: `readers_of` and the calls of `gram` in `run_input` start from the amplitudes every time.
- N4: `make_start` takes its phases from a table of three by the integer `m`; `make_tables` holds the only four calls of
  `cos` and `sin`, at `pi/60` and at `0`. `G(-kappa)` gets the negated sine.

## Where the sheet left a choice

Choices 1 to 3 are readings; taken otherwise they would change the numbers. The rest can only touch the last digits, or
nothing.

1. **Axes.** The hops number the axes 0, 1, 2 and the Pauli matrices are named x, y, z. Axis `a` is the coordinate `x_a`
   and `sigma_0, sigma_1, sigma_2` are `sigma_x, sigma_y, sigma_z`: the pairing by order.
2. **"Moves +w cells".** The part standing at `x` goes to `x + w e_a`; so the new amplitude at `x` comes from `x - w e_a`.
3. **Reader bits between hops.** They are 0 once, before hop 1, and carried through all fifteen reads. Nothing is reset,
   since the sheet names only the one moment.
4. **Order of maps that commute.** Within a step the hops go walker 1, 2, 3, the reads too; in SET, SETM and REVS `F_12`,
   `F_13`, `F_23`, then `G` (they act on different amplitudes).
5. **FREE.** Its three factors are applied as maps with `cos 0` and `sin 0`, not left out: "as PAIR with kappa = 0". The
   reads keep `theta = pi/60`.
6. **REVP, REVS.** `-A` is the matrix `A` with every entry negated. It stands in the read, twice in each `F_ij`, and three
   times in `G` (once in its first map, twice in its second). `theta`, `kappa` and their sines stay as they are.
7. **What one map holds.** The hop: the entries of `(1 +- sigma_a)/2`, zeros left out. The read: `cos` on the diagonal,
   `-i sin A` on the exchanged bit. `F_ij`: `cos - i sin A (x) A` as one table of 4 x 4. The products of two entries of `A`
   that this table and the second map of `G` need are made when the map is made. I read "no product of operators formed in
   advance" as being about products of different maps (hop with read, two factors, two walkers' hops); none is formed.
8. **Constants.** `pi/60` is binary64 `pi` divided by 60; the entries of `A` are divided by `sqrt(3.0)`; `27^(-1/2)` is
   `1/sqrt(27.0)` for each walker; `1/sqrt 2` is `1.0/sqrt(2.0)`; `sqrt(3)/2` is `sqrt(3.0)/2`. gcc evaluates the four calls
   of `cos` and `sin` while compiling; they equal the C library's values at run time to the last bit (checked).
9. **The start.** Each walker's `psi` has its own phase from its own integer `(k . x) mod 3`, then the product is taken as
   `(psi_1 psi_2) psi_3`; not one phase from the sum of the three integers.
10. **Pairwise sums.** `n` terms are split into the first `floor(n/2)` and the rest, down to blocks of at most four, which
    are added directly. One complex product, or one `|z|^2`, counts as one term. Real and imaginary parts go by the same
    tree.
11. **Order of the terms.** Amplitudes in the order of their index: walker 1 slowest, then 2, then 3, and for each walker
    `x0, x1, x2`, spin, bit. Traced indices in that same order (`a` of walker `i` slower than `b` of walker `j`). `HS2` runs
    over a matrix row by row, as one sum.
12. **Fused multiply-add.** The sheet asks for binary64, round to nearest, and does not name it. It is switched off, so
    that every product and every sum is rounded by itself and the rows do not depend on the processor.
13. **`rho_RiRj` and `rho_Ri`.** The sheet calls them marginals of `rho_R`; N3 asks for every reduced matrix from the
    amplitudes. I followed N3. The tests compare them with the traces of `rho_R`.
14. **`M_XX` and `rho_k^X`** are the same sum term by term, so the matrix is formed once and used in `S` and in `P`. `M_XY` is
    formed by itself.
15. **Hermitian matrices** are formed in full; no half is copied from the other.
16. **Nothing is normalised or clipped.** The states are never rescaled; `W_i` has the number 1 in it as written, `D` the
    norms as computed; a difference is written with whatever sign it has.
17. **Order inside `D` and `P`.** `(<X|X>^2 + <Y|Y>^2) - 2 (re^2 + im^2)` and `(HS2(M_XX) + HS2(M_YY)) - 2 HS2(M_XY)`.
18. **The `T` rows.** `tau Phi` is a copy with the walkers' indices exchanged, and its norm is summed again over the copy.
19. **The input list.** A digit of `k` may be 0 to 9 (only its value mod 3 matters). Empty lines, blanks at the end of a line
    and carriage returns are passed over. `<n>` is copied from the line into the rows. The whole list is checked first: a
    line of another form stops the program with a message, and no file is written. More than twenty lines also work.
20. **Order of the rows.** The inputs in the order of the list, and within an input the order of the sheet's formats.

## Tests

All of them passed, as last run. They print deviations, never a row value.

- `selftest.c` (116 checks, output in `selftest.out`, 77 s). It includes `second.c`, so it tests the functions that the
  program runs.

      gcc -std=c11 -O3 -march=native -ffp-contract=off -Wall -Wextra -o selftest selftest.c -lm && ./selftest

  - the hop's two projectors sum to one on every axis, are idempotent, and are `v v*` of the eigenvectors; the hop moves
    the eigenvectors of `+1` and `-1` by `+w` and `-w` cells from every site;
  - every hop, read, factor, `G(+-kappa)`, all eleven meetings and all eleven whole beats keep the norm of a random vector
    on the full space;
  - each of them agrees with a second, slow version that works amplitude by amplitude, with the exponentials from their
    Taylor series (the whole beats too, all fifteen hops);
  - the start agrees with plane waves computed from complex exponentials;
  - the pairwise sums agree with long double sums; `D` of full states does too;
  - `P_ij` from `M_XY` agrees with `HS2(rho_ij^X - rho_ij^Y)` computed directly, and `S_i` and `M_XY` with their sums written
    out, on small made-up vectors (3 x 4 x 5 states);
  - for a random vector and for the eleven final states of an input of my own: the reduced matrices have trace one and are
    Hermitian, marginals of marginals are the marginals, and `K`, `B_k`, `J2_12` agree with the same written out bit by bit;
  - the exchange of two walkers and the reading of the input list.
- `crosscheck.py` (output in `crosscheck.out`, about 11 minutes) recomputes all 940 rows by another construction: every spin in
  the eigenbasis of `A`, each meeting as one diagonal array of phases, dense 108 x 108 matrices, another order of the
  indices, `P_ij` from the full 11664 x 11664 matrices. It shares no code with `second.c`, but it has the same author and so
  the same reading of the sheet. All rows agree to 5.1e-15 or better in absolute value.

      python3 crosscheck.py inputs.txt rows.csv        (Python 3.13, numpy 2.5; at most two threads)

- `checks.sh` with `check_rows.py` (output in `checks.out`): `inputs.txt` and the shapes, counts and keys of `rows.csv` against
  the text of the sheet; byte-identical rows at `-O1` and `-O3`; no fused operation in the program; no finding of the
  address and undefined-behaviour sanitizers; malformed lists refused. `other_inputs.txt` is a list of my own for tests.

On the way two checks missed their limits and a third figure, within its limit, was larger than rounding explains. Each time
the fault was in the test, and the limits were left as they were. The slow version of the start had its phases in binary64
from angles of several turns (now long double). The dense matrices of `crosscheck.py` were unitary only to 4e-16, so that its
own norms drifted by 3e-14 over a beat (now made unitary in extended precision). Its inner products came from one running
sum over all amplitudes (now long double). `second.c` itself has not been changed since it was first compiled.
