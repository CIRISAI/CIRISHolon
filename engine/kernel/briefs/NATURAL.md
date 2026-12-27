# Brief 29: CCSD(T)'s step of a pair in the wider space, on every empty orbital

Build mode. `LIMIT.md`, choice 4, takes what CCSD(T) adds to second order for a pair from aug-cc-pVDZ, as solved, on
the word of two pairs. This brief solves the step in aug-cc-pVTZ.

## 1. What it does
- **It solves a pair by CCSD(T) in aug-cc-pVTZ, both ways**: each water alone in its own functions, then in the
  pair's. The squares of `LIMIT.md` stand for the repulsion, and S4b's amplitudes run on them.
- **It keeps every empty orbital**, 174 of a pair. Second order fills some 125 of them over `2^-17` of an electron,
  and those under it carry up to 0.15 kJ/mol of the step. A bar stands as a call, `d_bar`, for readings.
- **What it hands up.** To the law's map, the step of a pair: the middle of its two ways. The shift of a row is that
  step less the one its row holds.
- **The demo**: `node run4n.mjs show`, one bond and one pair at 3.9 Å, the step in both spaces, both ways.
- **Not in it**: the next space, a third water, moved arms, a walk.

## 2. Basis and justification
On trial, by a published program, kJ/mol. The step is CCSD(T) less second order. The last two columns keep only the
orbitals over 1e-5 of an electron, 123 to 128 of them.

| oxygens, Å | aug-cc-pVDZ, as solved, what the map holds | aug-cc-pVTZ, as solved | in the pair's functions | the middle less the map | cut, as solved | cut, in the pair's |
|---|---|---|---|---|---|---|
| 2.60 | +0.559 | +0.455 | +0.407 | −0.128 | +0.475 | +0.557 |
| 2.73 | +0.167 | +0.103 | +0.073 | −0.079 | +0.149 | +0.213 |
| 2.80 | −0.198 | −0.238 | −0.241 | −0.041 | −0.196 | −0.102 |
| 2.80 | −0.484 | −0.547 | −0.544 | −0.062 | −0.489 | −0.395 |
| 3.04 | −0.270 | −0.259 | −0.243 | +0.019 | −0.239 | −0.175 |
| 3.11 | −0.372 | −0.332 | −0.319 | +0.046 | −0.276 | −0.221 |
| 3.38 | −0.629 | −0.593 | −0.607 | +0.029 | −0.512 | −0.492 |
| 3.93 | −0.457 | −0.367 | −0.357 | +0.095 | −0.303 | −0.296 |

**The map's word binds too little under 2.9 Å and too much past 3 Å.** With every orbital the two ways stand 0.003 to
0.05 apart, and in aug-cc-pVDZ 0.12 to 0.36.

**A cut does not serve.** In aug-cc-pVDZ the same bar costs the middle 0.01. In aug-cc-pVTZ it costs 0.03 to 0.10, as
much as the shift that is asked for, and `2^-18` still 0.01 to 0.05. The two waters alone solved in the pair's own
kept orbitals, or the step scaled by the part of second order that is kept, leave as much.

A molecule of the liquid meets 2.2 pairs under 3.3 Å and 2.5 from there to 4.2 Å.

**The theorems** stand: `KeptSpace.lean`, `bond_split` and `gain_le_debt`, for the two ways.

## 3. Choices made here
1. **Every orbital and no smaller space.** aug-cc-pVTZ without its f functions fits S4b's module and leaves out what
   the step is short of. The turned integrals of 184 orbitals take 2.3 GB, and one module holds them.
2. **The turn stands though nothing is left out.** The empty orbitals are turned to those that second order fills and
   back by their levels, so that a solve over a bar runs the same text.
3. **Addresses past `0x80000000`.** The memory is 3.7 GB, of which a pair touches 3.3. No text takes an address as a
   signed number.
4. **The middle of the two ways** is the step. They close on each other from both sides.

## 4. Build, precisely
- **B1, the module.** `kernel_s4n.wasm`, by `build_s4n.sh`, no imports, no relaxed instruction, a memory that does not
  grow. S3's, S3c's and S4's shared fragments as S4l takes them; `src_s4n/`: `00_memory.wat`, S4l's map and the new
  regions; `01_amps.wat`, S4b's with 8 filled and 180 empty; `97b_wide4.wat`, S4l's text with B2's edits;
  `97c_amps4.wat`, S4b's text; `97l_squares4.wat`, S4l's; `97n_natural4.wat`, new; `98b_table4l.wat`, byte for byte.
- **B2, the calls.** S4l's keep their contracts. `b_reach` goes to 3. `d_bar(k)` lays the bar on an orbital's
  electrons: 0, where a module starts, keeps every one, and k from 1 to 60 those over `2^-k`; an init keeps it. A
  solve past reach 1 runs second order, then B3 to B5, then S4b's amplitudes; its level 2 is second order's plus CCSD
  less second order in the kept orbitals, its level 3 the same with the triples. `d_pair() → i32` runs `p_solve(4)` in
  aug-cc-pVTZ to reach 3 and leaves the space, the reach and the bar as they stood. `d_part(k) → f64`, hartree: 0 the
  step, the middle; 1 as solved; 2 in the pair's functions; 3 and 4 CCSD's share of each; 5 the pair's kept orbitals
  and 6 the electrons left out of the pair's solve; 7 and 8 second order over every empty orbital, both ways; 9 and 10
  the same inside the kept ones; 11 is 0. `d_kept(k) → f64` is of the last solve: 0 the kept orbitals, 1 the electrons
  left out, 2 second order inside them. Codes as they stand: 5, 7, 11, 12, 13, 14. More kept orbitals than 180 are an
  11, and so are more filled ones than 8 past reach 1, before any solve of the call runs.
- **B3, the orbitals.** With `t = (ia|jb) / (e_i + e_j - e_a - e_b)` the empty orbitals hold
  `D = 2 Σ_ij t (2 t - t')ᵀ`, `t'` with its empty letters exchanged; a product a pair `i ≥ j`, and its mirror where
  `i > j`. S4b's turn brings `D` to its diagonal, the fullest first, and those over the bar are kept. The mean field
  between them is turned to its diagonal in the same way, and the kept orbitals stand by their levels, the lowest
  first.
- **B4, the turned squares.** Each column is turned by the filled and the kept orbitals on both sides, two products,
  and stands as a row of a triangle of `m (m + 1) / 2` numbers, `m` the two together.
- **B5, the turned integrals.** `(pq|rs)` is the sum over the columns, by S4b's long product in blocks of rows, on and
  under the diagonal, and then mirrored. It is the square that S4b's amplitudes read.
- **B6, the referee.** `lim4.rs` takes reach 2 and 3 and the bar, and the squares' least as a field of its limits; its
  pins stay byte for byte. New `nat4.rs` with B3 to B5, and `amps4.rs` as it stands. `examples/pin4n.rs` writes
  `pins4n.json` (`PINS4N_SHAPE.md`). The scripts: H2 pairs in aug-cc-pVDZ and aug-cc-pVTZ by `d_pair`, moved and
  turned, and over a bar; a water in aug-cc-pVDZ and a water with H2 in STO-3G at reach 2 and 3; two waters in STO-3G,
  whose 10 filled orbitals are an 11; the codes 5, 7, 11 and 12.
- **B7, the runs**, `run4n.mjs`: `pairs a/b` solves a slice of `--places FILE`, a line a place bound to the module's
  digest, as `run4l.mjs` keeps them, and `--bar k` over a bar; `read` prints part 6's table; `cut` what a bar takes
  from the step; `rows` writes the step of each place in the shape of the map's lines, for a word of its own:
  `map5u.mjs --add` takes a line's number for the pair's whole energy; `show` is the demo.

## 5. Done when
| test | green iff |
|---|---|
| N0 the referee | S4l's and S4b's records are what they were; the kept orbitals are orthonormal within 1e-10; the electrons kept and left out sum to second order's own count within 1e-12 |
| N1 bits, regime | the module equals `pins4n.json` at every record, and S4l's pins wherever no reach is past 1; the codes; no imports; regions apart |
| N2 one bond by two ways | in aug-cc-pVDZ the squares give S4b's CCSD(T) of a pair within 2e-3 kJ/mol in each part: the field, second order, CCSD and the triples, each less the one before |
| N3 known answers | two waters 200 bohr apart have no step within 1e-3 kJ/mol; a pair with its sides exchanged has the same within 1e-3, a pair turned within 5e-3 |
| N4 the gap | half the two ways' gap of every kept pair is under 0.02 kJ/mol from 2.7 Å and under 0.04 nearer |
| N5 the runs | every line is its module's; two are solved again to their bits |

**Planted faults**, one edit each: `t'` left out of `D`; the bar not heard; the emptiest first; the kept orbitals left
unturned; a column turned on one side alone; the mirror left out; a water of the second way solved in its own
functions; the step taken from the whole second order; the reach left at 1; a limit one short; a region moved onto its
neighbour; a page more.

## 6. First measurements
| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FN1 a pair by `d_pair`, one thread | 350 s | 500 s | the ladder's half goes by the columns |
| FN2 the bond at 2.80 Å | −0.239 kJ/mol | 0.01 | a finding, stage by stage |
| FN3 the shift over law 6's liquid, by shell | −0.08 to 2.75 Å, −0.05 to 2.9, +0.01 to 3.1, +0.04 to 3.4, +0.05 to 3.7, +0.07 to 4.2, +0.03 to 4.8 | twice its own error and 0.02 | reported by shell |
| FN4 a function of few numbers for the shift, each pair left out | 0.02 kJ/mol | 0.04 | more pairs |
| FN5 half the two ways' gap | 0.03 at the most | 0.05 | reported by shell |

**What is not claimed**: the step past aug-cc-pVTZ; quadruples; a third's step in the wider space.

## 7. Tasks
1. The referee, N0, the pins. 2. The text, the build, the gate, its faults. 3. The runs, FN1 to FN5. 4. The step into
law 6's map. 5. The results, the register, CI, the statements.
