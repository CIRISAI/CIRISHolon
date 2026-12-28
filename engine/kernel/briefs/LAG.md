# Brief 37: the electrons' lag behind the nuclei

Build mode. Law 7's electrons are solved with the nuclei standing still. A moving nucleus drags its electrons, and
at first order that costs the sum over the nuclei of `<dPsi/dX | dPsi/dX> / 2M`. The kernel solves it as tier S4g.
Issue #551 names it as one piece of what the liquid lacks. It is built: `kernel_s4g.wasm`, `S4G_RESULTS.md`. This
file is edited in place as the build learns.

## 1. What it does

- **It solves the lag of a set of nuclei.** Each nucleus is moved by `h` to each side along each axis, the mean
  field is solved at both places, and the two states' overlap gives the square of the state's slope.
- **It solves it for one water, for a pair and for three**, each part in its own functions or in the functions of
  all, so a pair's own part and a third's own part form by differences.
- **It weighs the slopes by the nuclei's masses**, so hydrogen and deuterium read one solve.
- **Exports.** `g_step`, `g_kind`, `g_one`, `g_keep`, `g_meet`, `g_lag`, `g_body`; the readings `g_part`,
  `g_whole`, `g_energy`, `g_det`, `g_nuclei`, `g_solves`, `g_size`, `g_over`, `g_kinetic`, `g_stage`.
- **The demo.** `node run4g.mjs show`: a lone water's lag, and a bonded pair's own part, for H and for D.
- **Not in it.** The lag past the mean field, a g shell, an odd electron, the lag's push on a nucleus.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| the mean field of one, two and three waters in aug-cc-pVDZ and aug-cc-pVTZ, each part in the functions of all | a pair turned is itself within 0.03 kJ/mol | `S4L_RESULTS.md`, `S4W_RESULTS.md`; `lim4.rs` |
| the mean field ends where its filled-empty block is under `2^-30` hartree | a state's error under 1e-9 | `lim4.rs`, `lay_mean` |
| a nucleus's mass is its count of words | 1 and 16 u for hydrogen and oxygen, 2 for deuterium | `NUCLEUS.md`; `WordCost.lean`, `count_when_no_share` |
| the lag on trial, an outside mean-field program, a step of 0.01 bohr | a lone water 7.064 kJ/mol; a pair's part −0.063 at 2.83 Å and −0.086 at 2.58 Å | `water_runs/notes/LAG.md`, on the branch `claude/water-runs-11` |

**The rule.** A closed shell of the mean field is one determinant. The overlap of the states at `X + h` and `X − h`
is the square of the determinant of the filled orbitals' overlap. The state is real and normed, so the overlap is
`1 − 2h² <dPsi/dX | dPsi/dX>` and what is left falls as `h⁴`.

**An exact answer.** Where every nucleus moves together the state moves whole, and the slope's square is the square
of the electrons' summed momentum. Two electrons in one orbital have no cross term, so the three axes sum to twice
the electrons' kinetic energy. The table holds hydrogen and oxygen and no helium. H2 moved whole is that answer.

**The arithmetic that sizes it.** A nucleus takes six solves. A water takes 18, a pair 36 and each of its waters in
the pair's functions 36, three waters 54 a part and seven parts. The referee solves a water's 18 in 0.65 s in
aug-cc-pVDZ and 8.5 s in aug-cc-pVTZ, and a pair's 108 in 32 s in aug-cc-pVDZ.

## 3. Choices made here

1. **The mean field.** The trial's numbers are the mean field's. The lag past it is a remainder of this one.
2. **The step is `2^-7` bohr**, 0.0078125. Halved, it moves a lone water's lag by 0.3%, all of it the oxygen's inner
   shell, which a pair's part and a third's part do not hold.
3. **The squares' bar stays `2^-17` hartree**, S4w's. At `2^-27` a bonded pair's part moves by 0.00001 kJ/mol of
   −0.07374.
4. **A nucleus without its charge moves too.** A water in the pair's functions is moved at all six places, each
   with the mass of the nucleus that stands there in the pair. So the pair's part is a difference term by term.
5. **The masses are the count's**, 1, 2 and 16 u, a u 1822.888486209 electron masses (CODATA 2018). The declared
   masses move a lone water's lag by 0.1%, and `g_kind` takes them.
6. **No helium.** H2 moved whole has the exact answer that a lone atom of one shell has.

## 4. Build, precisely

- **B1. The module.** `kernel_s4g.wasm`, by `build_s4g.sh`, ten fragments and no imports: S4w's nine, with
  `src_s4g/00_memory.wat` in the place of S4w's map, and `src_s4g/97g_lag4.wat`. The map is S4w's and four regions
  behind its end: `$G4G` 0x319AA000, the head, 4,096 bytes; `$GKEPT4G` 0x319AB000, 15 orbitals of 276 numbers;
  `$GS4G` 0x319B4000, 276 by 276 numbers; `$GX4G` 0x31A49000, 276 by 15; `$GM4G` 0x31A52000, 15 by 15; `$GT4G`
  0x31A52800, 75 numbers. The memory is 12,710 pages and does not grow.
- **B2. The head**, `$G4G`: the step's `k` i32 @0, 0 for 7; nuclei @4; the last call's solves @8; the kept
  functions @12, filled orbitals @16, nuclei @20; `det` f64 @24; the kinds' masses 2 f64 @32, not over 0 for the
  count's; `body` 3 f64 @48; each nucleus's function charge 30 i32 @96; `one` 30 f64 @256; `part` 90 f64 @512; the
  kept places 90 f64 @1280; the bytes of stages 0 to 2, 3 i32 @72. No `init` clears it.
- **B3. The calls.** `g_step(k)`: the step is `2^-k` bohr, `k` from 3 to 12, any other 7. `g_kind(z, M)`: the mass
  of every hydrogen, `z = 1`, or oxygen, in electron masses. `g_one(m, M)`: the mass of nucleus `m` of a solve;
  not over 0, its kind's. `g_keep()`: the places and the filled orbitals of the solve in hand. `g_meet() → i32`: 1
  and `det`, or 0 and code 15 where the solve in hand has other sizes than the kept one. `g_lag(with, on) → i32`
  and `g_body(with, on) → i32`: a bit a side, the sides that give functions and those of them with electrons; 1, or
  0 and a solve's code, or 5 with no nucleus.
- **B4. The overlap of two places, the determinant, a move, the lag**: the head of
  `holon-kernel-ref/src/lim4/lag4.rs` tells each operation and its order.
- **B5. The stages**, `g_stage(k)`, FNV-1a 64 as `b_stage`: 0 the overlap of the two places, `n n` numbers; 1 the
  kept orbitals, `full n`; 2 the square after the determinant's steps, `full full`; 3 `part`, 90 numbers.
- **B6. The referee.** `lim4/lag4.rs`, `Lag4`, on `Lim4` within S4w's limits; `examples/pin4g.rs`, `pins4g.json`
  (`PINS4G_SHAPE.md`); `tests/kernel4g_ref.rs`. The scripts: `h2`, hydrogen's pair moved alone and whole at three
  steps; `water`, in STO-3G and in aug-cc-pVDZ, with a mass changed; `meet`, a water of aug-cc-pVTZ at two places;
  `exchange`, two hydrogen pairs whose filled orbitals change places; `sides`, a water and a hydrogen pair, each
  part in the functions of both; `far`, the pair 200 bohr off; `three`, three hydrogen pairs; `refuse`.
- **B7. The runs**, `run4g.mjs`, a slice of a list a process, a line a solve in `s4g_runs/`: the lone water; the
  pairs; the triples; the fit. `walk4g.mjs` walks law 7's liquid and ice by `kernel_s5s.wasm` and keeps a frame a
  ps. `hear4g.mjs` gives a molecule half of each of its pairs' parts by the form. The liquid is law 7's filled box
  of 1,200 waters: a box of 240 has no room between the floor and the top at 22.9 Å.

## 5. Done when

| test | green iff |
|---|---|
| G0 the referee | `cargo test --release -p holon-kernel-ref --test kernel4g_ref`: the overlap of a place with itself is stage 2's within `2^-40`; the older pins are what they were; the pins are what it computes |
| G1 bits, refusals, regime | the module equals its pins at every record; codes 5 and 15; no imports; no relaxed instruction; S4w's digests stand |
| G2 one place | a water of aug-cc-pVTZ kept and met where it stands: every overlap is stage 2's within `2^-40`, and `det` is 1 within `2^-40`; two orbitals that change places give a `det` under 0 |
| G3 the exact answer | H2 moved whole at the steps `2^-6`, `2^-7`, `2^-8`, carried to no step twice over: the three axes sum to twice the kinetic energy within `2^-20` of it |
| G4 the step | a water's lag in aug-cc-pVDZ at `2^-8` is its lag at `2^-7` within 0.5% |
| G5 the masses | the gate's own sum of `part` over twice the masses is `g_energy` by bits; a nucleus of twice the mass halves its own term by bits |
| G6 moved and turned | a water moved whole keeps its lag within `2^-20` of it; turned whole, within the step's own error, the difference of G4 |
| G7 the sides | each part of `sides` in STO-3G: a hydrogen pair 200 bohr off adds nothing to a water's lag within `2^-20` of it |

**Planted faults**, `plants4g.mjs`, one edit each: `pa`'s sign; the first power's count; a term's power from
another axis; a coefficient of the wrong Gaussian; the root left out of `cc`; the end at 24; the kept orbitals taken
from the solve in hand; the frozen orbitals left out; the pivot's first row; an exchange that keeps its sign; `det`
for its square; `h²` for `2h²`; the second place at `x0 + h`; a place not put back; a kind's mass for another's;
`g_one` not read; a side's start left out; a page less.

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FG1 the lone water, aug-cc-pVDZ, count masses | 7.064 kJ/mol, the trial's | within 1% | the difference is found and said |
| FG2 a pair's lag in aug-cc-pVDZ, each water in the pair's functions, one thread, five processes | 32 s | 64 s | the stage that costs most is written again |
| FG3 the pair's part where the oxygens stand 2.8 to 2.9 Å apart, bonded | −0.063 kJ/mol | none | reported as read |
| FG4 three waters' own part against their pairs' | under 10% of the pairs' sum | none | the hearing takes triples |
| FG5 the liquid at 300 K | −0.12 ± 0.04 kJ/mol a molecule | none | reported as read |
| FG6 ice at 240 K | more than the liquid by a tenth to a third | none | reported as read |

**Read** (`S4G_RESULTS.md`): FG1 7.0757 kJ/mol at the gate's shape, 0.17% over, met. FG2 21.5 s, met. FG3 −0.046 to
−0.063 kJ/mol on five pairs. FG4 3.2% at the most: the hearing takes pairs alone. FG5 −0.119 ± 0.005 kJ/mol a
molecule, as foretold. FG6 ice more by 24%, as foretold.

**What is not claimed.** The lag past the mean field. A limit of spaces. No number is tuned to measured water.

## 7. Tasks

1. The referee, G0, the pins. 2. The text, the gate and its faults. 3. The lone water; twenty pairs in two spaces;
ten triples. 4. The fit and the hearing on the liquid's and ice's kept places. 5. `S4G_RESULTS.md`, the register's
statement, the CI block's lines.
