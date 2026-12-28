# Brief 42: the triples' own pull on the field's own answer

Build mode. S4m (`SUMMED.md`) forms the own pull of three waters on one of them from 482 solved triples and columns
that gather each neighbour. On 1,288 fresh solves it misses, and the miss adds up over many far triples. This brief
gives the own pull what a far triple holds, the field's own answer of three waters, solved in the kernel, and forms
the numbers again on all 1,770 triples. Then it lays S4s's lists, their line and the words of law 7's rows on the new
pull and on S4i's moved rest, and it sums the level over every water of 32 slabs. A number "on trial" was computed
outside the tree before the build, `water_runs/own/trial46/OWN9.md`. It is built: `kernel_s4f.wasm`, `S4F_RESULTS.md`,
10 of 10 tests. This file is edited in place as the build learns.

## 1. What it does
- **It solves the field's answer of three waters** as a pull on the arms and the angle of the first: 24 numbers, four
  parts of six.
- **It forms the own pull again**, S4m's columns and beside them the four parts, on every solved triple.
- **It answers, shares and lays it** as S4m and S4s do, by their own texts: the level of a molecule, the shared
  answer, the turning, the spread, the line, the words of rows.
- **It sums whole slabs**: the level and the three words of every water of 32 slabs at two volumes, by shares that
  several machines take.
- **The demo**, `node run4f.mjs triple`: one triple of ice, what each of the four parts pulls, and the solve beside
  it.
- **Not in it**: the law's own line on the slabs' sums and a walk, which are the law's tier, S5a's second edition.
  What the longer arms add is S4s's solves as they stand.

## 2. Basis and justification
On trial: the arms' own pull that a form leaves out by folds of whole draws, kJ/mol a bohr rms, by the triple's middle
side to 2.9, 3.2, 3.6, 4.0, 4.6, 5.6 Å and past:

| | 2.9 | 3.2 | 3.6 | 4.0 | 4.6 | 5.6 | past |
|---|---|---|---|---|---|---|---|
| S4m's numbers | 0.440 | 0.295 | 0.215 | 0.119 | 0.119 | 0.068 | 0.028 |
| this form | 0.239 | 0.166 | 0.098 | 0.074 | 0.036 | 0.019 | 0.008 |

Through the level S4m's numbers miss −0.31 ± 0.08 kJ/mol a molecule of ice at 240 K and −0.16 ± 0.10 of the liquid at
300 K. This form misses 0.011 ± 0.049 and −0.016 ± 0.046.

The spine is `CIRISHolon/JointArms.lean`, `carried`: a line on every body's words is the same line on the pairs and
the triples. `CIRISHolon/SharedBit.lean`, `joint`: where every seat answers every other, the energy is half of pull
times answer. The field's answer is that energy for three bent seats.

## 3. Choices made here
1. **The field's parts stand beside the columns and carry no ridge.** A far triple is the field's, and a number that
   is held small there leaves the miss that this brief takes away.
2. **S4m's and S4s's texts stand byte for byte.** Two names are changed as the files are staged, and the new text
   holds the two old names. With the new record's mark at 0 every call is S4s's by bits.
3. **The rest is moved in the records, not in a text.** S4i's two moves join the three words of the rest in S4r's
   record and in S4m's, and both are sealed again. S4r's other numbers stand. A triple's own word is formed by its
   waters' own pulls, so no number of S4r's own form is read.
4. **S4s's 3,792 solves are not solved again.** They are the difference that longer arms make to energies. The arms'
   lengths in them are S4m's.
5. **Whole slabs, not drawn waters**, for the law's tier: a density hangs on the slope of the sum.

## 4. Build, precisely
Bohr and hartree inside, kJ/mol where a sum is told. The order of every operation is in the head of `water5/own4.rs`.
- **B1, the module.** `kernel_s4f.wasm`, by `build_s4f.sh`: S4s's fragments; `src_s4f/00_memory.wat` in the place of
  S4s's, one page more, 5,070; the new `9z_own4.wat`; and four records as data, `9n_pulls4.wat`, `9m_summed4.wat` and
  `9m_shared4.wat` in the places of S4r's, S4m's and S4s's, and `9m_own4.wat`. As the files are staged `$sf_threes` of
  `9e_form5.wat` becomes `$sf_threes_` and `$a_own` of `9s_summed4.wat` becomes `$a_own_`. The new text defines both
  names: `$sf_threes(row)` keeps the row's address and calls the old one, `$a_own` calls the old one and adds the
  field's pull of that row. Exports begin with `n_`.
- **B2, the record** `$NNUM4`, 1,928 bytes, words of eight: what stands, bit 0 the constants and bit 1 the numbers;
  159 constants; 80 numbers; the digest, FNV-1a 64 of the bytes before it. The constants: law 7's held charge q0, its
  seat d, its three bendings AL, the seat's room RS = 3.8, the rigid arm, sine and cosine of half the angle, the steps
  h and h_t, 5.3; and for each of the answering water's seven shapes n, at rest, arm 1 by −h and +h, arm 2, the angle
  by −h_t and +h_t, three charges, three places and nine words of a bending, in the water's own axes.
- **B3, the constants' forming**, `node run4f.mjs field`. A dipole and three bendings at each shape come from S4d's
  solves of the lone water in a field, `s4d_runs/`, by CCSD(T), times law 7's at rest over the solved one at rest. The
  charges sum to 0 and give that dipole about the seat. Where one arm is moved the bending has a part off its axes:
  its change laid as p along the bond and q across it by least squares on (s², c²), (0, 1), (c², s²) gives ±(p − q) s
  c.
- **B4, the fields.** A charge q makes at v the field q b1 v; a dipole m the field T m, T = b2 v v' − b1. With r under
  RS and u = r²/RS²: b1 = (4.375 − u (5.25 − 1.875 u))/RS³, b2 = (10.5 − 7.5 u)/RS⁵. Past it 1/r³ and 3/r⁵.
- **B5, the parts.** A neighbour at rest is −2 q0 on its seat and q0 on each hydrogen, and its seat bends by AL. With
  E0 the field of a neighbour at the answering seat, En(b) that of the answering water at shape n at the seat of b,
  E12 that of neighbour 2 at the seat of 1, A(n) and A1, A2 the bendings: own = −E0(1) · A(n) E0(2); first = −En(1) ·
  A1 E12 − En(2) · A2 E21; rest = the energy of the three bent seats solved to their end, less that of the two pairs
  with the answering water, less own and first; near = first with each neighbour's share times exp(5.3 − r), r its
  oxygen's distance. Each is seven energies, and its six pulls are the slopes and curves of the seven, as every
  pull's.
- **B6, the new own pull.** A pull's six targets are S4m's: half the sum of the arms' slopes, the angle's slope, the
  same of the curves, half the differences. A target takes S4m's columns by its numbers and over the four parts the
  part's targets of its parity by 16 numbers, 8 for an odd one. What the field adds to the six targets is turned to
  three slopes and three curves and joins S4m's own pull.
- **B7, the forming**, `node run4f.mjs form`: 1,770 triples, 482 of `rows4r.bin` and 1,288 of `water_runs/own/runs/`,
  three rows each. A row weighs 1 over the size of its shell's rows of its parity's first target. Columns stand over
  their weighed rms. Ridges 0.01, 0.01, 0.03, 0.1 for the even targets and 0.03, 0.01 for the odd ones, on S4m's
  columns alone; the parts' columns stand at 1,000 in the dual form, K = X X' + 1000 P P' + ridge n, which leaves them
  free. `folds` takes ten folds of whole draws, a draw's volumes whole in one fold.
- **B8, the calls**: `n_parts(i)`, the address of the 24 numbers of the triple in row i, water 0 the answering one;
  `n_pull(i)`, the address of its whole own pull, six words; `n_number(i)`; `n_hash()`. Every call of S4m's and S4s's
  that reads an own pull reads the new one. The parts are solved again at every call: they take 0.014 ms a triple, and
  nothing is kept from one call to the next but the row's address.
- **B9, the lists and the line** by S4s's hosts' own functions: `level a/b`, the level's list of the spread walk's
  frames and the 48 places' own sums, to `s4f_runs/`; `states`, how far ten states of the arms stand above twenty on
  that list; `script`, the gate's scripts; `line --lay`; `words --out FILE`, bound to the rows of `--bind MAP.json`,
  and with `--apart` the three words before the line's numbers. A pair solved past 30 kJ/mol or past 14 bohr takes its
  word whole, which is law 7's: 705 pairs, listed as `kept`.
- **B10, the slabs**, `node run4f.mjs slabs a/b`: frames f with f mod 4 under 2 of `s4s_runs/frames_ice240q.json` and
  `frames_liq300q.json`, every one of their 600 waters, at ln(side) −0.005 and +0.005, every water carried whole. A
  unit is 25 waters of a slab at a volume, 1,536 units of some 2 s; a share takes every b-th and goes on where it
  stood. A line holds the waters' levels and three words. `sums` adds them: a line a slab and volume, and each phase's
  mean and slope in ln V with its error over the slabs.
- **B11, the referee** is `water5/own4.rs`; `examples/pin4f.rs` writes `pins4f.json`; `tests/kernel4f_ref.rs` are its
  own checks. The gate is `gate4f.mjs`, its faults `plants4f.mjs`.

## 5. Done when
| test | green iff |
|---|---|
| N0 bits | the module is its pins on 40 triples' parts and own pulls, a molecule's calls, 22 rows' words, the places' gains and turnings, the line and the four records; with S4r's, S4m's and S4s's records laid and the mark at 0, S4s's Q0 is green on it |
| N1 the field | on 200 triples the parts are this gate's own lines within 1e-12 of their size; the three bent seats' energy is half of field times dipole by the gate's own passes within 1e-12 hartree; the trial's constants within 1e-12 |
| N2 exchanged | the own pull with the two neighbours exchanged is the same within 1e-12 hartree a bohr |
| N3 the far triple | with every distance over 12 bohr the four parts alone hold the solves' pull, S4m's columns laid at 0, better than S4m's numbers do |
| N4 the forming | the module's numbers give each target of the 5,310 rows within 1e-6 of its size of the trial's numbers |
| N5 the folds | what ten folds leave of the arms' pull is, shell by shell, at the most 1.15 times this form's row of part 2 |
| N6 the level | what the form leaves of the fresh triples through the level, by the draws' chances, is within twice its error of 0 in both phases, the mean and the slope |
| N7 the line | S4s's Q5 on the new lists: 0.06 kJ/mol rms of the 48 places at the most, each phase's mean within 0.02, F at either end 0.02 |
| N8 the words | S4s's Q6: a body's rows are the line on its molecules within 1e-9 kJ/mol |
| N9 the rest | the refusals; no imports; memory's minimum its maximum |

A planted fault stands for each of: own without its sign, first with one neighbour, a neighbour's bending unturned, a
pair of seats not taken off, own and first left in rest, near without its fall, the seat's room left out of b1 and of
b2, a shape's bending at rest, an odd target with the even's sign, the field's part added twice, the kept row not
renewed. A plant is caught when a test past N0 or N0 itself is red. The "size" of a part in N1 is its largest number
over the 200 triples.

## 6. First measurements
| number | on trial | as the build reads it |
|---|---|---|
| FN1 the level's change on S4s's 608 molecules, ice and the liquid; slopes in ln V | −0.156 ± 0.007, −0.108 ± 0.007; 0.49 ± 0.03, 0.43 ± 0.04 | −0.060 ± 0.007, −0.036 ± 0.007; 0.36 ± 0.03, 0.35 ± 0.04; the trial's on S4r's rest |
| FN2 the line: 1, pairs, triples of two pulls, own | −0.2556, 0.5000, 1.5132, 1.5711 | −0.2509, 0.4874, 1.5132, 1.5809; the trial's on S4r's rest |
| FN3 the level of whole slabs, ice; slope | −2.886 ± 0.006; 6.63 ± 0.03 | −2.835 ± 0.010; 6.77 ± 0.03: not the trial's, which stands on ten states of the arms |
| FN4 the same of the liquid | −1.892 ± 0.008; 4.02 ± 0.04 | −1.851 ± 0.011; 4.08 ± 0.03: the same |
| FN5 what the line leaves of the slabs, ice and the liquid; slopes | 0.066 ± 0.007, −0.023 ± 0.007; −0.33 ± 0.04, −0.02 ± 0.04 | 0.030 ± 0.001, −0.036 ± 0.002; −0.09 ± 0.01, 0.11 ± 0.01 |
| FN6 one water's read, s of a processor | 0.9 | 0.10 |

A missed row of part 6 is told as a miss, and no bar of part 5 moves after it is read.

On S4r's rest FN3 and FN4 stand 0.040 and 0.026 kJ/mol a molecule under the trial, by the number of states. The trial
answers a molecule's summed pull on ten states of the arms, S4r's `r_answer`, and the module on twenty, `t_state`. By
`node run4f.mjs states` ten stand above twenty by 0.0430 kJ/mol a molecule in ice and by 0.0162 in the liquid, with
−0.265 and −0.101 of slope in ln V.

## 7. Tasks
1. The constants, the referee, its pins. 2. The text and the module. 3. The forming and the records. 4. The slabs'
   host, sent to the leading session first. 5. The lists, the line, the words of law 7's rows, sent second. 6. The
   gate and its faults. 7. The results, the register's statement, the CI block, the ledger's line.
