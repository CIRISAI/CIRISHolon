# Brief 51: the books of a fusion

A draft for the research lead's word, built ahead on brief 50's proposed rulings 6 and 11 (`STAR.md`, §3): neither is ruled.
Build mode (the research lead's word of 2026-12-23). On 2026-12-30 the research lead wrote: "I want to ask the game session
to build a real sun, so we need fusion working and the resulting dynamics". This is the kernel session's part of brief 50,
its task 3: the module S3f. This file is edited in place as the build learns.

## 1. What it does

The kernel keeps the books of a nuclear reaction in the walk's own words. A reaction is two sides, what goes in and what
comes out. Each side is atoms, which S3c builds from closed sets of words, and free leptons. Four books are counted on each
side in whole numbers: the closed sets, the words, the beat bits and the colour places. A reaction closes when the four are
equal on both sides. Then its energy is what S3's declared masses leave between the sides.

- **The demo.** Four hydrogens to a helium and two neutrinos: 16 words, 8 beat bits and 24 places on each side, and
  26.7310 MeV. The same with a carbon counted in and given back. Three heliums to a carbon, 7.2747 MeV. A carbon and a
  helium to an oxygen, 7.1619 MeV. And the reactions that the books refuse: the helium without its neutrinos, the positrons
  booked a second time, a proton that ends as light particles.
- **Exports.** `f_init`, `f_begin`, `f_atom`, `f_lepton`, `f_close`; the readings `f_sets`, `f_words`, `f_beats`,
  `f_places`, `f_charge6`, `f_nuclei`, `f_electrons`, `f_books`, `f_closed`, `f_energy_u`, `f_energy_mev`, `f_neutrinos`,
  `f_refusals`, `f_why`, `f_digest`.
- **What it hands up.** To brief 50's tier S8c: for each reaction of a star whether it closes, its energy, how many
  neutrinos leave, and how many free pieces an atom is when its electrons are loose, its nucleus and its electrons.

Not in this capability: whether a reaction happens, how often, what the neutrinos carry off, the force between two
nucleons, and any nucleus that S3 does not declare.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| a word's charge is the walk's | `6b + 2n − 6` in sixths, `b` its beat bit and `n` its colour places, for all sixteen words | `Forced.lean`, `forced_charge` |
| the sixteen are one generation | the reading is forced, 1 of 65,536 | `Forced.lean`, `forced_is_generation` |
| a nucleus is closed sets of three words | charge `Z` and `Z` electrons for 2,144 nuclei; 48 of 4,096 triples close | `S3C_RESULTS.md`, C3 and C4 |
| a closed set stays closed at tree level | the triplet has no zero mode on the wall, and no dimension-four term opens a set | `ProtonWall.lean`, `proton_tree_level`; `EndToEnd.wall_symmetry` |
| what the declared mass leaves over the count | hydrogen-1 +7.2890 MeV, helium-4 +2.4249, carbon-12 0, oxygen-16 −4.7370 | `S3C_RESULTS.md`, "The ten nuclei" |
| the declared masses and the unit | ten rows; a u is 931.49410242 MeV | `S3_RESULTS.md`; `src/96_table3n.wat` |

**The words.** A word `w` is 0 to 15: bits 0, 1 and 2 are its colour places and bit 3 is its beat (`NUCLEUS.md`, B2). With
`b = w >> 3` and `n = popcnt(w & 7)` its charge in sixths is `6b + 2n − 6`. An up is 14, 13 or 11 and a down 6, 5 or 3. The
words with no place are the electron, 0, and the neutrino, 8. The words with three are 7, of charge 0, and the positron, 15.
A word and its complement `15 − w` together hold one beat bit, three places and no charge.

**The weak step, in words.** An up and an electron become a down and a neutrino: 14 and 0 become 6 and 8. One beat bit
leaves the quark's word and enters the lepton's. The words are 2 before and after, the beat bits 1, the places 2, and the
charge −2 sixths. The beat is the first weak bit (`Forced.lean`), and the step keeps the weak isospin and the hypercharge
word for word: in `Forced.lean`'s `isospin4` and `hyper12` the up and the electron are (2, 2) and (−2, −6), and the down
and the neutrino (−2, 2) and (2, −6). Word 8 is the lepton pair's upper member, word 0 its lower, word 15 the positron at
(0, 12) and word 7 the antineutrino at (0, 0), as `forced_is_generation` counts them.

**The four books, by hand.** An atom `(Z, A)` is `Z` sets (14, 13, 3), `A − Z` sets (14, 5, 3) and `Z` electrons. It holds
`A` sets, `3A + Z` words, `A + Z` beat bits and `6A` places. A free lepton `w` holds 1 word, `w >> 3` beat bits and
`popcnt(w & 7)` places, and no set. The charge of a side is `6·beats + 2·places − 6·words`, so three of the books give it.

| reaction | sets, words, beat bits, places on each side | energy from S3's masses |
|---|---|---|
| 4 hydrogen-1 → helium-4 + 2 neutrinos | 4, 16, 8, 24 | 0.02869687415 u, 26.7310 MeV |
| 4 hydrogen-1 + carbon-12 → helium-4 + carbon-12 + 2 neutrinos | 16, 58, 26, 96 | the same |
| 3 helium-4 → carbon-12 | 12, 42, 18, 72 | 0.00780976239 u, 7.2747 MeV |
| carbon-12 + helium-4 → oxygen-16 | 16, 56, 24, 96 | 0.00768863453 u, 7.1619 MeV |
| lithium-7 + hydrogen-1 → 2 helium-4 | 8, 28, 12, 48 | 17.3462 MeV |
| boron-11 + hydrogen-1 → 3 helium-4 | 12, 42, 18, 72 | 8.6821 MeV |
| oxygen-16 + helium-4 → neon-20 | 20, 70, 30, 120 | 4.7298 MeV |
| 2 carbon-12 → neon-20 + helium-4 | 24, 84, 36, 144 | 4.6170 MeV |
| fluorine-19 + hydrogen-1 → oxygen-16 + helium-4 | 20, 70, 30, 120 | 8.1136 MeV |
| lithium-7 + helium-4 → boron-11 | 11, 38, 16, 66 | 8.6641 MeV |

The energies are this draft's arithmetic in doubles on the masses that `S3C_RESULTS.md` prints. The referee's bits are the
record.

**What each book refuses, by hand.**

| written as | in | out | the first book that differs |
|---|---|---|---|
| 4 hydrogen-1 → helium-4 | 4, 16, 8, 24 | 4, 14, 6, 24 | words |
| 4 hydrogen-1 → helium-4 + 2 positrons + 2 neutrinos | 4, 16, 8, 24 | 4, 18, 10, 30 | words |
| 4 hydrogen-1 → helium-4 + 2 electrons | 4, 16, 8, 24 | 4, 16, 6, 24 | beat bits |
| 4 hydrogen-1 → helium-4 + 2 positrons | 4, 16, 8, 24 | 4, 16, 8, 30 | places |
| hydrogen-1 → 2 positrons + 2 electrons | 1, 4, 2, 6 | 0, 4, 2, 6 | sets |
| 2 helium-4 → carbon-12 | 8, 28, 12, 48 | 12, 42, 18, 72 | sets |

A pair is a word and its complement: 2 words, 1 beat bit, 3 places and no charge. The real chain makes two positrons on
the way, each meets an electron, and the pair leaves as light, which holds no word. S3's masses are of whole atoms, with
their electrons. So the first row of the table above takes in four electrons and gives out two, and its pairs are gone
already. A positron written beside the atoms is booked a second time, and the words refuse it. The books count a
reaction in which no pair is made or unmade. A proton that ends as light particles keeps its words, its beat bits, its
places and its charge. The sets alone refuse it: the proton's wall keeps a closed set closed at tree level.

**What it does not stand on.** No result of the walk gives the energy. It is the difference of declared masses, the binding
that `NUCLEUS.md` says its tier "owes upward", and campaign 28's to derive. No result gives a rate. Heavy hydrogen,
helium-3 and the free neutron have no row in S3, so a reaction through them closes its books and is given no energy.

## 3. Choices made here

1. **An atom is S3c's.** `f_atom` builds the nucleus with S3c's own call and reads what S3c formed: the charge, the words,
   the electrons, the row and what the mass leaves over the count. S3c's fragment is not changed and no word of a set is
   written a second time here.
2. **The beat bits of a nucleus are read back from its charge.** A quark holds two places, so a nucleus of `W` words holds
   `2W` places, and `forced_charge` summed gives `beats = (q6 + 2W) / 6`. The referee counts the beat bits word by word, by
   another route, and the two agree at every record.
3. **Four books and not three.** The charge is `6·beats + 2·places − 6·words` in sixths, and three times the leptons less
   the baryons is `3·words − 2·places`. A pair moves neither. So the words, the beat bits and the places give the charge,
   the difference of baryons and leptons and the count of pairs, and nothing more: they let a proton end as light
   particles. The sets are the book that the proton's wall keeps.
4. **A reaction with an atom that has no row is refused at the close,** and `f_books` still says whether its books are
   equal. The energy is never given as 0 for want of a row.
5. **The energy has a sign.** Helium-4 and two neutrinos to four hydrogens closes, at −26.7310 MeV.
6. **The neutrinos are counted and not weighed.** How much of the energy they carry off is declared in brief 50's tier,
   from a source that its task 2 reads.

## 4. Build, precisely

**F1. Module.** `kernel_s3f.wasm` is `src_s3f/00_memory.wat`, S3's `src/95_nucleus3.wat` and `src/96_table3n.wat`
unchanged, S3c's `src_s3c/95c_closed3.wat` unchanged, and `src_s3f/95f_fuse3.wat`, by `build_s3f.sh [out.wasm] [dir]`,
`dir` a planted copy of `src_s3f/`. Memory `483 483`. `src_s3f/00_memory.wat` is S3c's with one region more: `$FUSE3` at
0x1E21100, 128 bytes, all 0 at the boot.

| offset | field |
|---|---|
| 0 to 31 | side 0, what goes in: `sets` i32 @0, `words` @4, `beats` @8, `places` @12, `nuclei` @16, `electrons` @20, `nus` @24 (free words 8), `norow` @28 (atoms with no row) |
| 32 to 63 | side 1, what comes out, the same eight |
| 64, 72 | `over` of side 0 and of side 1, f64, in u |
| 80, 88 | `energy_u`, `energy_mev`, f64 |
| 96 | `closed` i32 |
| 100, 104 | `refusals`, `why` i32 |
| 108 to 127 | 0 |

**F2. The calls.** A side `s` is 0 or 1.

- `f_init()`: the 128 bytes ← 0.
- `f_begin()`: bytes 0 to 99 ← 0. `refusals` and `why` stay.
- `f_atom(s, z, a, n) → i32`, in this order: `closed` not 0, refused with code 6. `s` not 0 or 1, code 1. `$c_sum(z, a)`
  −1, code 2. `n < 1` or `n > 4096`, or the side's `words` plus `n·(3a + z)` over 16,777,216, code 4. Else S3c's
  `c_nucleus(z, a)` is called and its region read: `q = q6`, `W = words`, `e = leptons`, `r = row1`, `o = over`. Then
  `sets += n·(W / 3)`, `words += n·(W + e)`, `beats += n·((q + 2W) / 6)`, `places += n·2W`, `nuclei += n`,
  `electrons += n·e`; with `r = 0`, `norow += n`, else `over ← over + f64(n)·o`. Result 1.
- `f_lepton(s, w, n) → i32`: `closed` not 0, code 6. `s` not 0 or 1, code 1. `w` outside 0 to 15 or `popcnt(w & 7)` 1 or 2,
  code 3. `n < 1` or `n > 4096`, or the side's `words` plus `n` over 16,777,216, code 4. Else `words += n`, `beats += n·(w >> 3)`, `places += n·popcnt(w & 7)`, and with
  `w = 8`, `nus += n`. Result 1.
- `f_close() → i32`: `closed` not 0, code 6. A side with `words = 0`, code 7. The first of `sets`, `words`, `beats`,
  `places` that differs between the sides, codes 51, 52, 53, 54. `norow` not 0 on a side, code 8. Else
  `energy_u ← over0 − over1`, `energy_mev ← energy_u·u_mev` with S3's own `u_mev`, `closed ← 1`. Result 1.
- The readings. With `s` 0 or 1: `f_sets(s)`, `f_words(s)`, `f_beats(s)`, `f_places(s)`, `f_nuclei(s)`, `f_electrons(s)`,
  and `f_charge6(s)`, which is `6·beats + 2·places − 6·words`; with another `s` each is −1. `f_books()` is 0 when the four
  are equal and else 1, 2, 3 or 4, the first that differs. `f_closed`, `f_energy_u`, `f_energy_mev`, `f_refusals`,
  `f_why`; `f_neutrinos` is `nus` of side 1 less `nus` of side 0; `f_digest` is the FNV-1a 64 of the 128 bytes, low address
  first. A reading changes no byte.

No call leaves more than 16,777,216 words on a side, 2^24. The beat bits are no more than the words and the places no more
than three times them, so the charge is under 2^28 in size, and no i32 wraps.

A refused call returns 0, adds 1 to `refusals`, stores its code in `why` and changes no other byte of `$FUSE3`. `f_atom`
changes `$SET3` by S3c's own call and only where it is not refused.

**F3. The referee.** `holon-kernel-ref/src/fuse3.rs` on `closed3.rs`. A side is a list of sets and of free words. Its books
are counted word by word: a set by closing, a beat bit by the word's weak isospin and its hypercharge, a place by its
colour. The isospin alone does not say the beat of words 7 and 15, whose isospin is 0. The sixteen pairs are written as
`forced_is_generation` counts them, and F0 holds them to the bits. A side's charge is the sum of the words' charges by
`closed3.rs`'s route. `examples/pin3f.rs` writes `pins3f.json`; `tests/kernel3f_ref.rs` is F0. `PINS3F_SHAPE.md` says the
shape of a record: after every call its return, every reading, both sides, and S3c's `c_digest`, which moves only where an
atom is laid. `f_begin` returns nothing, and its return is written `null`.

**F4. The scripts,** each from `c_init` and `f_init`, a record after every call, 2,904 in all:

- `sun`: the first four rows of §2's table, each from `f_begin` to `f_close`.
- `more`: the other six, then helium-4 and two neutrinos to four hydrogens, then helium-4 to helium-4.
- `pairs`: for every two of S3's ten rows, a row with itself among them, and every row, the two to the one: 550
  reactions, each atom a call of its own. Six close.
- `norow`: two hydrogens to `(1, 2)` and a neutrino; beryllium-9 and helium-4 to carbon-12 and `(0, 1)`; two of `(1, 2)`
  to a helium-4.
- `fence`: the six rows of §2's second table; four hydrogens to a helium and two words 7; a close with what comes out
  empty; one with what goes in empty; a close with both; then from a new `f_begin`, `f_atom` with `s` 2 and −1, with
  `(2, 1)`, `(1, 513)`, `(−1, 1)`, `(1, 0)`, with `n` 0, −3 and 4,097, and 4,096 times `(512, 512)` three times, the third
  refused; on the side that then stands at 16,777,216 words a free word 0, refused, and one on the other side, taken; from
  a new `f_begin`, `f_lepton` with `w` −1, 16, 14, 6, 1 and 9, and `n` 0; after a close that held, `f_atom`, `f_lepton` and
  `f_close` again; then `f_begin` and the first row of §2 once more.

## 5. Done when

| test | green iff |
|---|---|
| F0 the referee | for the sixteen words and every `(z, a)` with `a` from 1 to 64 the books counted word by word give the charge that the weak isospin and the hypercharge give; a word with its complement adds 2, 1, 3 and no charge; the weak step keeps the four; `cargo test -p holon-kernel-ref --test kernel3f_ref` passes |
| F1 bits | the module equals the pins at every record of every script |
| F2 the books | at every record each side's `f_charge6` is the gate's own sum of `c_word` over the side's words, and the four books, and the free neutrinos and the atoms with no row in memory, are the gate's own count from the calls; a reading of any other side is −1 |
| F3 the closing | of the 550 of `pairs` the ones that close are the gate's own list, the rows whose `Z` and `A` add up to a row's; the others are refused with the gate's own first book |
| F4 the energies | at every close that holds `f_energy_u` is the gate's own difference from the table's bytes, summed in the calls' order, by bits; the four of `sun` read 26.7310, 26.7310, 7.2747 and 7.1619 MeV to the last printed figure, the first two equal by bits; the reversed reaction reads the first with its sign turned, by bits; helium-4 to helium-4 reads 0 |
| F5 what leaves and what is loose | `f_neutrinos` is 2, 2, 0, 0 on `sun`; an atom's nuclei and electrons are 1 and `Z` at the ten rows |
| F6 the refusals | every refused call returns 0, counts 1, stores the code that F2 names and changes no other byte of `$FUSE3` and none of `$SET3`; read over the five scripts and over calls that they do not hold: a free word on no side and past 4,096, and two faults in one call, where the code is the first check's; a reading changes no byte |
| F7 nothing moved | S3's two fragments, S3c's fragment and both tiers' pins are the committed bytes; S3c's five scripts on this module equal `pins3c.json` at all 4,140 records |
| F8 regime | no imports; the validator's flags pass; memory `483 483`; the exports are S3's, S3c's fourteen and the twenty above; bytes 108 to 127 are 0 after every script |

**Planted faults** (`plants3f.mjs`; a plant that nothing catches is a missing test): the beat bits without the words'
term; the places counted once a word; the electrons left out of the words; the electrons counted as sets; `n` left out of
a book; `n` left out of `over`; an atom added to the other side; a quark taken as a free lepton; word 7 booked with a
beat; the positron booked with no place; the neutrinos counted from word 0; the sets left out of the close; the words
left out; the beat bits left out; the places left out; the last book that differs named for the first; the energy with
its sign turned; `energy_mev` in u; an atom with no row closed at energy 0; `n` of 0 taken; `n` past 4,096 taken; a
refusal not counted; its code not stored; a refused call that writes a book; a call after the close taken; `f_begin` that
keeps a book; `f_begin` that clears the refusals; `f_neutrinos` with its sides exchanged; one byte of S3's table changed;
S3c's neutron built as a proton; memory `484 484`; the close that looks
for an empty side on what comes out alone; the close that looks for an atom with no row on what comes out alone; a free
word's call that passes the bound of a side. That is 34.

## 6. First measurements

None. Every number is whole-number arithmetic, and sums of S3's declared masses in a fixed order.

**What is not claimed.** No energy is derived: it is the difference of declared masses. No rate, no barrier and no weak
rate. That a reaction whose books close happens. That the walk's words forbid a reaction whose books do not close: the
books are the count's reading of S3c's nuclei, held to `Forced.lean`'s charges. That a closed set never opens: the wall
keeps it at tree level, and the dimension-five term is the proton's own row. A reaction that makes or unmakes a pair. What
the neutrinos carry off.

## 7. Tasks

1. The referee, its pins and F0. 2. The fragment by hand, the module. 3. The gate and the planted faults. 4.
`S3F_RESULTS.md`, the register's statement `kernel.fusion_books`, the CI block. 5. The text for `CAMPAIGNS.md`, shown to
the research lead.
