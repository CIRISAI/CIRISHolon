# A9b-1 ENCOUNTER-1: the second instrument's sheet

This sheet is everything the second instrument's author receives. It fixes the box of quantities, the parameters,
the definitions, the numerical rules and the output names and formats. It gives no value, no rule for reading the
numbers, no bar and no expectation. The bullets below are the sheet as the frozen stake states it (its section 8,
the stake frozen at 0b819434), copied without change; the last section says only how to deliver the output.

## The sheet

- The box `Z_3^3`, periodic; sites `x = (x0, x1, x2)`, each in `{0, 1, 2}`. The spin basis index `0 = +z`, `1 = −z`;
  the Pauli matrices `σ_x = [[0,1],[1,0]]`, `σ_y = [[0,−i],[i,0]]`, `σ_z = [[1,0],[0,−1]]`; `A = (σ_x + σ_y + σ_z)/sqrt 3`.
  A mode is (site, spin); a walker with its reader is (site, spin, reader bit), reader bit `0` or `1`, `σ_x` on the
  bit exchanging them. Two walkers with their readers: (walker 1 with its reader, walker 2 with its reader),
  11,664 amplitudes.
- The fifteen hops, (axis, weight), in time order, hop 1 first: `(0,1) (1,1) (2,2) (1,1) (0,1) (1,1) (2,1) (0,2)
  (2,1) (1,1) (2,1) (0,1) (1,2) (0,1) (2,1)`. The hop on axis `a`, weight `w`: the spin part with spin `+1` along `a`
  (the `+1` eigenvector of `σ_a`) moves `+w` cells along `a`, the part with `−1` moves `−w`, mod 3; the reader bit is
  untouched.
- The read `exp(-i θ A ⊗ σ_x)` on the walker's spin and its own reader bit, `θ = π/60`; the inert case `θ = 0`.
- One walker. KEPT: the bit set to `0` before hop 1; for `t = 1, ..., 15`: hop `t`, then the read; after the read of
  hop 15 the bit is traced. FRESH: for `t = 1, ..., 15`: hop `t`, a new bit `0` attached, the read, the bit traced.
  FRAME: the bit set to `0` before hop 1; for `t = 1, ..., 15`: hop `t`, and after hops 5, 10 and 15 only the read
  `exp(-i 5θ A ⊗ σ_x)`; after hop 15 the bit is traced. `R` is the walker's 54 × 54 density matrix after the trace.
- Two walkers, both bits `0` before hop 1, for `t = 1, ..., 15`: both walkers take hop `t`, then the meeting, then
  each walker's read on its own bit; after hop 15 nothing is traced (the state is kept whole). The meeting: where
  the two walkers are at one site, `exp(-i κ A ⊗ A)` on the two spins; elsewhere the identity; `κ = π/60`. The
  maps: RULE (as stated); FREE (`κ = 0`); CROSS (the meeting also where the two sites differ along hop `t`'s axis
  only); FRAME (no meeting after hops other than 5, 10, 15; after hops 5, 10, 15, `exp(-i 5κ A ⊗ A)` at a shared
  site); END (no meeting after hops 1 to 14; after hop 15, `exp(-i 15κ A ⊗ A)` at a shared site); SEQ (within hop
  `t`: walker 1 hops, the meeting, walker 2 hops, the meeting, then the reads); PE (no meeting; after hop `t`,
  `exp(-i κ A)` on each walker's spin at every site); SWAP (`κ = 0`, and after hop `t` the two spins exchanged where
  the two walkers are at one site); BLIND (both spin parts move `+w` along the hop's axis; the meeting and the reads
  as RULE).
- The starts: the plane wave `ψ(x, s) = 27^{-1/2} ζ_3^{(k·x) mod 3} χ(s)`, `ζ_3 = exp(2πi/3)`, `k` an integer
  triple; the spinors `+z = (1, 0)`, `−z = (0, 1)`, `+x = (1, 1)/sqrt 2`, `+y = (1, i)/sqrt 2`. Lone starts: the 27
  `k` with entries in `{0, 1, 2}`, in the order `k0 k1 k2` read as a base-3 number, each with `+z` then `−z`. Pair
  inputs, (walker 1's `k`, spinor; walker 2's `k`, spinor), `e = (1,0,0)`:
  0 `(0,+z; 0,+z)`, 1 `(0,+z; 0,−z)`, 2 `(0,+z; e,+z)`, 3 `(0,+z; e,−z)`, 4 `(0,−z; 0,+z)`, 5 `(0,−z; 0,−z)`,
  6 `(0,−z; e,+z)`, 7 `(0,−z; e,−z)`, 8 `(e,+z; 0,+z)`, 9 `(e,+z; 0,−z)`, 10 `(e,+z; e,+z)`, 11 `(e,+z; e,−z)`,
  12 `(e,−z; 0,+z)`, 13 `(e,−z; 0,−z)`, 14 `(e,−z; e,+z)`, 15 `(e,−z; e,−z)`, 16 `((1,1,2),+x; (1,2,2),+y)`;
  `0` is `(0,0,0)`.
- The quantities: `HS2(X) = Σ |X_ij|^2`. Lone `KF = HS2(R_KEPT − R_FRESH)`, `KM = HS2(R_KEPT − R_FRAME)` at `θ =
  π/60`; `IKF`, `IKM` the same at `θ = 0`. Pair: `ρ_12 = |Φ⟩⟨Φ|`, `ρ_1` the partial trace over walker 2 with its
  reader, `ρ_2` over walker 1 with its reader, `J1 = HS2(ρ_12 − ρ_1 ⊗ ρ_2)`; `ρ_R` the partial trace over both
  walkers (a 4 × 4 matrix on the two reader bits), `ρ_R1`, `ρ_R2` its marginals, `J2 = HS2(ρ_R − ρ_R1 ⊗ ρ_R2)`;
  `D = HS2(|Φ_RULE⟩⟨Φ_RULE| − |Φ_X⟩⟨Φ_X|)`.
- The numerical rules, all four kept: complex binary64, round to nearest; N1 every sum of more than four terms a
  pairwise sum (recursive halving); N2 each hop, read and meeting applied as its own sparse map, at most four
  nonzero entries a row, no product of operators formed in advance; N3 `ρ_1`, `ρ_2` formed from the 108 × 108
  amplitude matrix `Ψ` (`ρ_1 = Ψ Ψ^†`, `ρ_2 = Ψ^T conj(Ψ)`); N4 every phase `ζ_3^m` taken from the integer `m` mod 3
  (`1`, `−1/2 ± i sqrt(3)/2`), and `cos`, `sin` called only at `θ, 5θ, κ, 5κ, 15κ` and `0`.
- The formats, one row per line, values `%.17e`: `lone,<k0k1k2>,<s>,<Q>,<value>` with `s` in `{0, 1}` and `Q` in
  `{KF, KM, IKF, IKM}` (216 rows); `pair,<i>,<map>,<J>,<value>` with `i` in `0..16`, `map` in `{RULE, FREE, CROSS,
  FRAME, END, SEQ, PE, SWAP, BLIND}`, `J` in `{J1, J2}` (306 rows); `when,<i>,<X>,<value>` with `X` in `{CROSS,
  FRAME, END, SEQ, PE}` (85 rows).

## Delivery

- Write one program, in any language, that computes in complex binary64 doubles under the four numerical rules above
  and writes every row of the formats above: 216 `lone` rows, 306 `pair` rows, 85 `when` rows, 607 lines in all, to
  one file named `rows.csv`, one row per line, no header, values printed as `%.17e`.
- Put the program, `rows.csv`, and a short `README.md` (how to run it, the language and version, the machine, the
  run time, and anything in this sheet you found ambiguous and how you read it) in the output directory named in
  your brief.
- Work from this sheet alone. Do not open any other file of the project this sheet comes from.
