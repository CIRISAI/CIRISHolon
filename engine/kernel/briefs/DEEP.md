# Brief 28: three waters in a wider space, and past second order

Build mode. `LIMIT.md` solves a third by second order in aug-cc-pVDZ, with nothing borrowed. `WHOLE.md` lays the far
pull's own third on it, `C9 = ¾·ᾱ·C6'`, and leaves its strength and its damping to the kernel's own thirds. This brief
gives the kernel both of the missing readings: the third in a wider space, and the third past second order.

## 1. What it does
- **It carries a third to its space's limit.** Seven parts, each in the functions of the three, by second order in
  aug-cc-pVDZ and in aug-cc-pVTZ, 276 functions. One rule takes the two to the limit.
- **It solves a third by CCSD(T)** in aug-cc-pVDZ, with the same seven parts in the functions of the three. S4b's
  `t_solve` leaves each part its own functions, and what the parts then borrow is as large as what is asked.
- **What it hands up.** To the law's map, the shift of a triple. To the law's head, the strength and the damping of
  the far pull's third.
- **The demo**: `node run4w.mjs show`, one ring of three by both, part by part.
- **Not in it**: CCSD(T) of three in aug-cc-pVTZ, a fourth water, moved arms.

## 2. Basis and justification
The kernel's own trial modules read this, kJ/mol. They are the modules of part 4, byte for byte.

| a triple of the walked liquid | the field, aug-cc-pVDZ, aug-cc-pVTZ | the third by second order, the two | the shift |
|---|---|---|---|
| a ring, middle side 2.9 Å | −8.512, −8.576 | −8.280, −8.310 | −0.004 |
| two bonds to one oxygen | 2.516, 2.668 | 2.815, 2.953 | +0.127 |
| a loose one | −0.220, −0.219 | −0.211, −0.210 | −0.0001 |
| a far one | −0.0055, −0.0055 | −0.0049, −0.0050 | −0.0001 |

| the same by CCSD(T) in aug-cc-pVDZ | the field | second order | CCSD | CCSD(T) |
|---|---|---|---|---|
| the ring, the three's functions | −8.51188 | −8.28019 | −8.19751 | −8.19726 |
| two bonds to one oxygen, the three's functions | 6.04746 | 5.54490 | 5.59992 | 5.55501 |
| the same three, each part in its own functions | 6.04425 | 5.54554 | 5.57798 | 5.53026 |

The far pull among three does not stand in second order: its first term is of third order in the electrons' repulsion.
Second order's third is then the mean field's answer and the change of each pair's own pull, and what CCSD(T) adds is
the far third. On trial 37 near triples ask `0.87` of `¾·ᾱ·C6'`, 0.47 by CCSD and 0.40 by the triples' part.

**The theorems** stand: `KeptSpace.lean`, `bond_split` and `gain_le_debt`, for parts that stand in one space;
`FarThird.lean`, for the strength.

## 3. Choices made here
1. **Two modules.** The squares hold 276 functions in 830 MB. The amplitudes read whole integrals, and 123 functions
   with 118 empty take 1.6 GB. One module with both would hold 2.4 GB to run one of them.
2. **The rule** is `LIMIT.md`'s for a part that borrows nothing: the field of the wider space, the correlation there
   and ¾ of its last step.
3. **The parts start from the waters' own fields** in the three's functions, as `l_third`'s do.
4. **The bar is on what is added.** CCSD(T) less second order is under 0.2 kJ/mol, and 1e-3 of it is asked.

## 4. Build, precisely
- **B1, the modules.** `kernel_s4w.wasm`, by `build_s4w.sh`: S4l's fragments with 276 functions, 271 empty, 93
  shells, 2,193 blocks of rows and 2,048 columns, in 12,699 pages, and the new `97w_third4.wat`. `kernel_s4c.wasm`, by
  `build_s4c.sh`: S4b's with 118 empty and 122 functions past the frozen, in 24,537 pages, and `w_solve` in the new
  `97bz_deep4.wat`. Texts in `src_s4w/` and `src_s4c/`. No imports, no relaxed instruction, a memory that does not
  grow.
- **B2, the calls.** S4l's and S4b's keep their contracts. `w_third() → i32`, on `t_atom`'s nuclei, whatever the space
  and the reach stand at: `l_part` is then 0 the shift, 1 the limit, 2 to 4 the third, the field's and the
  correlation's in aug-cc-pVDZ, 5 to 7 in aug-cc-pVTZ. `w_solve() → i32`, in the space and to the reach that stand:
  A, B and C for the starts, then A, B, C, AB, AC, BC and ABC, all in the three's functions; `b_level(part, k)` as
  `t_solve`'s, and the third. Codes as they stand: 5 no nucleus, 7, 11, 12, 13, 14.
- **B3, the referee.** `lim4.rs` and `wide4.rs` with `amps4.rs` take their limits as a field, S4l's and S4b's where
  none is named, and their pins stay byte for byte. `Lim4::wide_third`, `Wide4::deep_third`; `examples/pin4w.rs`
  writes `pins4w.json` (`PINS4W_SHAPE.md`). The scripts: three H2 by `w_third`, moved and turned; three H2 in
  aug-cc-pVDZ and three waters in STO-3G by `w_solve` at reach 1, 2 and 3; every code that can be reached.
- **B4, the runs**, `run4w.mjs`: `wide a/b` and `deep a/b` solve a slice of `--places FILE`, a line a place with the
  words of each part, bound to the module's digest; `read` prints part 6's table; `show` is the demo.

## 5. Done when
| test | green iff |
|---|---|
| W0 the referee | S4l's and S4b's records are what they were; the two solvers meet on three H2 by second order within 1e-7 hartree |
| W1 bits, regime | each module equals `pins4w.json` at every record; `kernel_s4w.wasm` equals S4l's pins and `kernel_s4c.wasm` S4b's wherever no limit is passed; the codes; no imports; regions apart |
| W2 one ring by two ways | in aug-cc-pVDZ the squares and the whole integrals give the field's third and second order's within 1e-3 kJ/mol; `w_third`'s words there are `l_third`'s of S4l by bits |
| W3 known answers | three waters 200 bohr apart hold none within 1e-3 kJ/mol; the waters in another order give the third within 1e-3 |
| W4 the runs | every line is its module's; a third of each kind is solved again to its bits |
| W5 handed up | the far third at the strength and the damping read leaves the kept triples under 0.05 kJ/mol rms |

**Planted faults**, one edit each: a pair solved in its own functions, in each module; the ¾ on the field; the ¾ left
out; the two spaces exchanged; the space left standing after the call; a water's level taken off twice; the reach left
at second order; a limit one short; a region moved onto its neighbour; a page more.

## 6. First measurements
| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FW1 `w_third`, one thread | 60 s; the trial 50 to 74 | 90 s | the wider space starts from the narrower one's fields |
| FW2 `w_solve` at CCSD(T), one thread | 256 s | 360 s | the ladder's tiles take the three's symmetry |
| FW3 the shift over 240 triples of law 6's liquid at two spreads each | +0.05 kJ/mol rms under 3.3 Å; under 0.005 past 4.6 Å | twice its rms | reported by shell, with what it moves of the energy and the push |
| FW4 CCSD(T) past second order over 100 triples | 0.87 of `¾·ᾱ·C6'`, 0.03 kJ/mol rms left | 0.05 | the far third takes a form nearer the contacts |

**What is not claimed**: the third past CCSD(T); CCSD(T)'s own limit; a triple's answer by its arms.

## 7. Tasks
1. The referee, W0, the pins. 2. The texts, the builds, the gate, its faults. 3. The runs, FW1 to FW4. 4. The strength
   and the damping into law 6's head. 5. The results, the register, CI, the statements.
