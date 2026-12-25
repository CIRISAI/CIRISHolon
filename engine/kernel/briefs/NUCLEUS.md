# Brief 10: the nucleus from the hadron's closed sets

Build mode. The research lead's words of 2026-12-25 open it: "Hadron, we already derived everything below and at, now
we work upwards using the CEG statements and your work to validate, but move properly to build mode please". It is the
first step up from the hadron. The second is `LAW.md`, whose record 1 takes its masses from here. This file is edited
in place as the build learns.

## 1. What it does

The kernel builds a nucleus out of the walk's own words. Three words close when they hold one of each colour. Two ups
and a down close to a proton, and one up and two downs to a neutron. `Z` protons and `A − Z` neutrons are a nucleus:
its charge is the sum of its words' charges, and its mass is its count of words over the proton's three. S3's table
gave both as declared numbers. Now S3's table says which nuclei there are, and the count says what they weigh.

- **The demo.** The ten nuclei of S3 built from words, each with its charge, its electrons, its mass by the count, and
  what the declared mass leaves over it.
- **Exports.** `c_init`, `c_word`, `c_close`, `c_nucleus`; the readings `c_charge6`, `c_words`, `c_mass`,
  `c_leptons`, `c_row`, `c_over`, `c_over_mev`, `c_refusals`, `c_why`, `c_digest`.
- **What it hands up.** To the atom: the charge `Z`, and the `Z` electrons that close it. To the molecule: the masses
  16, 1 and 1.

Not in this capability: the binding energy, the spin, the charge radius, and which nuclei hold together.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| a word's charge is the walk's | `6b + 2·(its colour places) − 6` in sixths, for all sixteen words | `Forced.lean`, `forced_charge`; Study's statement `steelman.l390.forced_charge` |
| the sixteen's charges | sum 0; squares 192 against the proton's 36 and the neutron's 24, in 1/36 | `Forced.lean`, `charge_sums_vanish`, `squared_charge`; `steelman.l700.squared_charge` |
| a set with one of each colour is balanced | under a drive on one axis its charge shifts 0.000032, and three quarks of one colour shift 0.010960 | `COLOUR1_RESULTS.md`, K3 |
| the link's low states are colour singlets | 20 of 20 cells, SU(2) and SU(3), 1+1D | `LINKS1_RESULTS.md`, S2 |
| a closed set's mass is its count of words, at first order in the contact | the neutron over the proton 1, against 1.0014 measured | `WordCost.lean`, `count_when_no_share`; WORD-COST-4; `steelman.l707.rent_ratio` |
| the size of the unit, from the walk's own coupling | the proton at 0.977 GeV against 0.9383, band 0.746 to 1.237, on the lattice's ratio 2.776 | `MASSES1_RESULTS.md`; `conformance.unify.masses1.s1_2` |
| the ten declared nuclei | bindings 28.2957, 92.1617 and 127.6193 MeV for helium-4, carbon-12 and oxygen-16 | `S3_RESULTS.md`; `engine.kernel.s3.s1` |

**The arithmetic, by hand.** A nucleus of `A` nucleons holds `3A` words, so its mass is `3A/3 = A`. In u, where
carbon-12 weighs 12 and counts 12, the declared mass less the count is +0.0078 at hydrogen, +0.0160 at lithium-7, 0 at
carbon-12 and −0.0051 at oxygen-16. The count is the declared mass to 0.78% at hydrogen, 0.23% at lithium-7, 0.14% at
beryllium-9 and 0.085% or better at the other seven.

**What it moves in water.** The masses 16, 1 and 1 against the declared 15.9949, 1.0078 and 1.0078: the molecule's
mass is 0.059% lighter, and its three moments of inertia are 0.69, 0.78 and 0.74% smaller. A classical liquid's static
readings hold no mass: its energy, its density in molecules, its heat capacity and its melting temperature do not
move. Its times move by the square roots, 0.4% at the most.

## 3. Choices made here

1. **S3 says which nuclei there are.** The count gives a mass to any `(Z, A)`. Whether that nucleus holds together is
   the binding's, and the binding is not on the record. A `(Z, A)` that S3 does not declare is built, and has no row.
2. **The unit is u.** Carbon-12 is 12 u by definition and 12 by the count. The walk's own size for the unit is
   MASSES1's proton, 977 MeV against 931.494 for a u. No word here uses it. It scales every mass alike, so it scales
   the clock alone: a time read on the kernel is 2.4% longer in the walk's own unit.
3. **What is left over is named and not hidden.** `c_over` is the declared mass less the count. It is the binding,
   seen from carbon's: S3's binding forms again from it. It is what this tier owes upward, and the nucleus path's to
   derive.
4. **Spin and radius stay S3's.** No record says how the nucleons' spins sum. No reading above the nucleus uses
   either.
5. **The electrons weigh nothing here.** They are 1 part in 1,836 of a nucleon each, under the count's own order.

## 4. Build, precisely

**B1. Module.** `kernel_s3c.wasm` is `src_s3c/00_memory.wat`, S3's `src/95_nucleus3.wat` and `src/96_table3n.wat`
unchanged, and `src_s3c/95c_closed3.wat`, by `build_s3c.sh [out.wasm] [dir]`, `dir` a planted copy of `src_s3c/`.
Memory `483 483`. One new region: `$SET3` at 0x1E21000, 64 bytes, all 0 at the boot: `q6` i32 @0, `words` i32 @4,
`leptons` i32 @8, `row1` i32 @12 (S3's row plus 1, or 0), `refusals` i32 @16, `why` i32 @20, `over` f64 @32,
`over_mev` f64 @40. The other bytes stay 0.

**B2. A word** `w` is 0 to 15: bits 0, 1 and 2 are its three colour places and bit 3 is its beat. `$c_q6(w)` is
`((6·(w >> 3)) + (2·popcnt(w & 7))) − 6`. An up of colour `c` has every place but `c`, and its beat: 14, 13, 11. A
down has the same places and no beat: 6, 5, 3. The electron is word 0.

**B3. The closing rule** `$c_shut(w0, w1, w2)`: 1 when each `w` is 0 to 15, unsigned, with `popcnt(w & 7) = 2`, and
`((w0 ^ 7) | (w1 ^ 7) | (w2 ^ 7)) & 7 = 7`. Else 0. A quark's colour is its empty place, and the three empty places
are the three places.

**B4. The sum** `$c_sum(z, a)`: −1 unless `1 <= a <= 512` and `0 <= z <= a`. Else for `i` from 0 to `a − 1` the set is
(14, 13, 3) for `i < z` and (14, 5, 3) from there on; −1 if it does not shut; its three charges are added to `q` and 3
to `n`. The result is `(q << 16) | n`. `$c_count(z, a)` is −1 when the sum is, else `n / 3`. `LAW.md` calls it.

**B5. The calls.**

- `c_init()`: the 64 bytes ← 0.
- `c_word(w) → i32`: `$c_q6(w)`; outside 0 to 15 refused with code 1, result −99.
- `c_close(w0, w1, w2) → i32`: without `$c_shut` refused with code 2, result 0. Else `q6` ← the three charges' sum,
  `words` ← 3, `leptons`, `row1`, `over` and `over_mev` ← 0, result 1.
- `c_nucleus(z, a) → i32`: with `$c_sum` −1 refused with code 3, result 0. Else `q6` and `words` from the sum;
  `leptons ← q6 / (0 − $c_q6(0))`; `row1` ← 1 plus the first S3 row whose `Z` is `q6 / 6` and whose `A` is
  `words / 3`, or 0; at a row `over ← mass_u − f64(words / 3)` and `over_mev ← over·u_mev`, else both 0.0; result 1.
  The row is found by the charge and the count that were formed, and not by the call's two numbers.
- The readings: `c_charge6`, `c_words`, `c_leptons`, `c_refusals`, `c_why` the words; `c_row` is `row1 − 1`; `c_mass`
  is `f64(words)/3.0`; `c_over`, `c_over_mev`; `c_digest` the FNV-1a 64 of the 64 bytes.

A refused call adds 1 to `refusals`, stores its code in `why` and changes nothing else.

**B6. The referee.** `holon-kernel-ref/src/closed3.rs`: a word as three places and a beat; its charge by another
route, the weak isospin and the hypercharge of the five-bit word (`Forced.lean`'s `wordOf`); a set closed when its
empty places are three; a nucleus as a list of sets. `examples/pin3c.rs` writes `pins3c.json`; `tests/kernel3c_ref.rs`
is C0.

**B7. The scripts**, each from `c_init`: `words`, `c_word(w)` for `w` = −1 to 16; `sets`, `c_close` on all 4,096
triples of words, and on (16, 13, 3), (14, −1, 3) and (14, 13, 19); `ten`, `c_nucleus` on S3's ten rows; `more`, (0,
1), (1, 2), (2, 3), (8, 16), (8, 18), (92, 238), (512, 512); `fence`, (0, 0), (−1, 1), (2, 1), (1, 513), (1, −4), then
(8, 16). A record after every call: its return and every reading.

## 5. Done when

| test | green iff |
|---|---|
| C0 the referee | the referee's sixteen charges are the closed form's; `cargo test -p holon-kernel-ref --test kernel3c_ref` passes |
| C1 bits | the module equals the pins at every record of every script |
| C2 the words | the sixteen charges sum to 0 and their squares to 192; the proton's three to 36 and the neutron's to 24 |
| C3 the closing | 48 of the 4,096 triples close, each with a whole charge: 6 at −1, 18 at 0, 18 at 1, 6 at 2; none of the other 4,048 closes |
| C4 the nucleus | for every `(z, a)` with `a` from 1 to 64 the charge is `z`, the electrons are `z` and the mass is `a`, by bits |
| C5 what is left over | at the ten rows `c_over` is the gate's own `mass_u − A` from the table's bytes; S3's binding forms again as `(Z·over(1, 1) + (A − Z)·(m_n − 1) − over)·u_mev` within `8·u·(A + 1)·u_mev`, `u = 2^-53`; it reads 28.2957, 92.1617 and 127.6193 MeV to the last printed figure |
| C6 the refusals | every refused call returns what B5 says, counts 1, stores its code and changes no other byte |
| C7 nothing moved | S3's two fragments and its pins are the committed bytes; `gate3n.mjs` on this module reads every test green but N7, whose memory is the joined kernel's |
| C8 regime | no imports; the validator's flags pass; memory `483 483`; the exports are S3's and the fourteen above; `$SET3`'s spare bytes are 0 after every script |

**Planted faults** (`plants3c.mjs`; a plant that nothing catches is a missing test): the beat not counted in a charge;
the places counted once; the −6 dropped; a word past 15 taken; a set's word past 15 taken; the colour rule left out;
the rule that a quark holds two places left out; two of one colour taken; the neutron built as the proton; protons and
neutrons exchanged; the loop one short; `z > a` taken; `a` past 512 taken; the count without its `/ 3`; the electrons
from `words`; the row found by `Z` alone; the row left standing from the call before; `over` with its sign turned;
`over_mev` in u; a refusal not counted; its code not stored; a refused close that writes `words`; one byte of S3's
table changed; memory `484 484`. That is 24.

## 6. First measurements

None. Every number here is whole-number arithmetic on numbers the record holds.

**What is not claimed.** No binding energy is derived. The count is the first order in the contact, and the next order
is campaign 139's. That a nucleus is its nucleons side by side is the count's own reading, and not a run of a nucleus.
Which nuclei exist, their spins and their radii are S3's declared rows.

## 7. Tasks

1. The referee, its pins and C0. 2. The fragment by hand, the module. 3. The gate and the planted faults. 4.
`S3C_RESULTS.md`, the register's statement `kernel.nucleus_count`, the CI block. 5. `LAW.md`'s record 1 on
`$c_count`.
