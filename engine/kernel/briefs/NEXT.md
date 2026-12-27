# Brief 30: a pair in the next space, by squares

Build mode. `LIMIT.md`, choice 3, carries second order from aug-cc-pVDZ and aug-cc-pVTZ to its limit by the middle of
two ways and a declared 3/4, both read on trial beside the next space. A space wider still shows that this rule binds
a pair of the liquid by 0.05 to 0.42 kJ/mol too much. This brief solves in the next space, and its limit stands in the
pair's own functions.

## 1. What it does
- **It solves a pair by second order in aug-cc-pVTZ and in aug-cc-pVQZ**, both ways: each water alone in its own
  functions, then in the pair's. Oxygen has g functions there and hydrogen f, 172 functions a water.
- **One rule with nothing declared** takes the two to the limit, in the pair's functions: the field is the next
  space's, and the correlation goes on by the cubes of the two spaces. The pair as solved goes on in the same way
  beside it, and the gap of the two ways is read at every pair.
- **What it hands up.** To the law's map, the limit of a pair. The shift of a row is that less the limit its row
  holds. To the molecule, where a lone water rests in the next space. To the law's head, the far pull.
- **The demo**: `node run4h.mjs show`, one bond, its two ways in both spaces and where they meet.
- **Not in it**: CCSD(T), a third water, a walk.

## 2. Basis and justification
On trial, by a published program, second order, kJ/mol. Each way to the limit less the one in the pair's functions by
aug-cc-pVQZ and aug-cc-pV5Z, on 21 pairs. A pair is bonded where its nearest O···H is under 2.45 Å.

| the way to the limit | 8 bonded, 2.66 to 3.03 Å | the most | 13 not, 3.22 to 4.10 Å | the most |
|---|---|---|---|---|
| **in the pair's functions, aug-cc-pVTZ and aug-cc-pVQZ** | **+0.013** | 0.022 | **+0.007** | 0.016 |
| the middle of the two ways, the same spaces | −0.206 | 0.358 | −0.048 | 0.098 |
| as solved, the same spaces | −0.424 | 0.725 | −0.102 | 0.213 |
| in the pair's functions, aug-cc-pVDZ and aug-cc-pVTZ | +0.496 | 0.799 | +0.028 | 0.150 |
| `LIMIT.md`'s rule | −0.187 | 0.418 | −0.104 | 0.270 |

What this limit adds to `LIMIT.md`'s on 156 pairs of a walked liquid. It goes by the kind of contact as well as by
distance, and a molecule of that liquid is bound by 0.82 less:

| oxygens, Å | bonded, pairs | the shift | not bonded, pairs | the shift |
|---|---|---|---|---|
| under 2.60 | 12 | +0.33 | | |
| 2.60 to 2.75 | 20 | +0.27 | | |
| 2.75 to 2.90 | 20 | +0.23 | | |
| 2.90 to 3.10 | 20 | +0.28 | | |
| 3.10 to 3.30 | 9 | +0.18 | 7 | +0.18 |
| 3.30 to 3.70 | 1 | +0.05 | 19 | +0.11 |
| 3.70 to 4.20 | | | 20 | +0.07 |
| 4.20 to 4.80 | | | 16 | +0.02 |
| 4.80 to 6.40 | | | 12 | 0.00 |

A lone water rests by the same limit at 0.9580 Å and 104.37°, by `LIMIT.md`'s at 0.9599 Å and 103.99°; with
aug-cc-pV5Z beside aug-cc-pVQZ at 0.9581 Å and 104.42°. Its orbitals give second order's far pull between two waters:
41.55 in aug-cc-pVTZ and 41.74 in aug-cc-pVQZ, hartree·bohr⁶, 41.77 at the limit, and 42.60 by `LIMIT.md`'s rule.

**The theorems** stand: `KeptSpace.lean`, `bond_split`, `bond_le` and `gain_le_debt`; `Squares.lean` for the columns.

## 3. Choices made here
1. **S4l's text with one more order.** A g shell takes the same recursion to order 16. Passed over: aug-cc-pVQZ
   without its g functions, which leaves out what the limit asks; functions midway on the bond, 0.34 off.
2. **The pair's functions alone make the limit.** What a water borrows from its neighbour does not fall by the cubes,
   so the pair as solved comes to its limit from below and late. It stays as the check, for by the theorem both ways
   go to one number.
3. **The cubes, 27/37.** No number of the rule is read from a trial.
4. **The field starts as S4b's does.** The narrower space's density saves steps, and FH1 says if it is asked.
5. **Some hundreds of pairs, and a function carries the shift** to the rest of the map. The pairs are whole twins of
   a walked liquid, so the shift's push is read with its energy.

## 4. Build, precisely
- **B1, the module.** `kernel_s4h.wasm`, by `build_s4h.sh`, no imports, no relaxed instruction, a memory that does not
  grow. S3's, S3c's and S4's shared fragments as S4l takes them; `src_s4h/`: `00_memory.wat`, S4l's map on the new
  limits: two sides, 344 functions, 339 empty, 96 shells, 2,560 columns; `97b_wide4.wat` and `97l_squares4.wat`, S4l's
  text with B3's edits; `98b_table4h.wat`, by `pin4h.rs`.
- **B2, the calls.** S4l's keep their contracts. The spaces are 0 STO-3G, 1 aug-cc-pVDZ, 2 aug-cc-pVTZ, 3 aug-cc-pVQZ
  by `b_basis`. `h_pair() → i32` runs `p_solve(4)` in space 2, then in space 3, by second order. `l_part` after it: 0
  the limit less the pair as solved in space 2; 1 the limit, in the pair's functions; 2 and 3 the two ways carried on
  by the cubes, as solved and in the pair's functions; 4 to 11 the field and the correlation, as solved and in the
  pair's functions, a space after a space. A lone water in space 2 or 3 is `e_solve`'s. New code: none.
- **B3, the integrals.** A g shell has nine functions of up to six terms. Six kinds join the fifteen: gg, gf, gd, gp,
  gs with two functions along the radius and with one; hydrogen's f shell is oxygen's. The Hermite places go from 455
  to 969, a pair's from 84 to 165, a pair of shells from 49 functions to 81, the Boys table from `F_18` to `F_22`. The
  places of odd order turn their sign with those of 1, 3 and 5.
- **B4, the rest** is S4l's: the columns to `2^-17` hartree, the fields on them, second order.
- **B5, the referee** is `lim4.rs` with the order and the spaces as a field of its limits, S4l's where none is named;
  S4l's, S4w's and S4n's pins stay byte for byte. `examples/pin4h.rs` writes `pins4h.json` (`PINS4H_SHAPE.md`). The
  scripts: a water in the four spaces by the mean field; H2 pairs by `h_pair`, moved and turned; an O and an H2 whose
  shells meet every new kind; every code that can be reached.
- **B6, the runs**, `run4h.mjs`: `pairs a/b` solves a slice of `--places FILE`, a line a place bound to the module's
  digest, as `run4l.mjs` keeps them; `water` solves a lone water at thirteen shapes in both spaces and finds where it
  rests; `far` solves the 40 pairs at 18 bohr that `LIMIT.md`'s far pull was read on; `read` prints part 6's table;
  `rule` forms choice 5's function on the whole twins; `rows` writes each limit as `map5u.mjs --limit` reads rows;
  `show` is the demo.

## 5. Done when
| test | green iff |
|---|---|
| H0 the referee | a g shell's overlap, motion, attraction and repulsion are `md.rs`'s within 1e-12; S4l's, S4w's and S4n's records are what they were |
| H1 bits, regime | the module equals `pins4h.json` at every record, and S4l's pins; the codes; no imports; regions apart |
| H2 known answers | a water's mean field in aug-cc-pVQZ is a published program's within 1e-5 hartree and its second order as well, both kept in the gate as numbers; a pair turned is itself within 0.03 kJ/mol; two waters 200 bohr apart have none within 2e-3 |
| H3 the two ways | on every pair the field as solved is the lower within 0.01; the cube ways' gap is under 0.55 of S4l's, or under 0.15 kJ/mol where that is under 0.2 |
| H4 the runs | every line is its module's; two are solved again to their bits |

**Planted faults**, one edit each: a g factor's sign; a term of the six left out; order 7 left unturned; `F_22`; a
place read as a byte; a step of the list one short; the bar at `2^-7`; the cubes of S4l's spaces on these; the limit
taken on the pair as solved; a water of the second way solved in its own functions; a page more.

## 6. First measurements
| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FH1 a pair by `h_pair`, one thread | 240 s | 420 s | the field starts from the narrower space |
| FH2 the bond at 2.92 Å at its limit, second order | −20.857 kJ/mol | 0.02 | a finding, stage by stage |
| FH3 the shift over 100 pairs, by distance and kind | part 2's table | twice its own error | reported by row |
| FH4 the two ways apart at a bonded pair | 0.44 | 0.8 | reported by row |
| FH5 where a lone water rests by second order | 0.9580 Å, 104.37° | 0.0002 Å, 0.05° | a finding |

**What is not claimed**: the limit past aug-cc-pVQZ, where part 2 has 0.013 left; CCSD(T) there.

## 7. Tasks
1. The referee, H0, the pins. 2. The text, the build, the gate, its faults. 3. The runs, FH1 to FH5. 4. The limits
   into law 6's map. 5. The results, the register, CI, the statements.
