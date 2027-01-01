# S3f results: the books of a fusion

Built in build mode from its brief, `engine/kernel/briefs/FUSE.md`; no stake. The module
`engine/kernel/kernel_s3f.wasm` (`build_s3f.sh`; 4,812 bytes, 0 imports, 483 pages, sha256
`10f2ba311fe8da9a595d1baf20e7048e147939424e97a8972787db385d1ed8ce`) is S3's two fragments and S3c's one unchanged, a
memory fragment and one hand-written fragment, `src_s3f/95f_fuse3.wat`.

## The finding

**The kernel keeps the books of a nuclear reaction in the walk's words.** Each side of a reaction is atoms, built from
closed sets of words, and words that stand free. Four books are counted on each side in whole numbers: the closed sets,
the words, the beat bits and the colour places. A reaction closes when the four are equal on both sides.

**The sun's reaction closes.** Four hydrogens to a helium and two neutrinos hold 4 sets, 16 words, 8 beat bits and 24
places on each side, and S3's declared masses leave 26.7310 MeV between them. With a carbon counted in and given back the
energy is the same by bits. Three heliums to a carbon leave 7.2747 MeV, and a carbon and a helium to an oxygen 7.1619.

**The books refuse the rest.** The helium without its neutrinos differs in the words. The positrons booked a second time
differ in the words, and without the neutrinos in the places. Two electrons in the neutrinos' place differ in the beat
bits. A proton that ends as two positrons and two electrons keeps its words, its beat bits, its places and its charge,
and the sets alone refuse it. Of the 550 ways to write two of S3's ten atoms as one of them, 6 close, the 6 whose charge
and whose count both add up. Of the other 544 the sets refuse 541 and the words 3.

**It is fast.** The kernel lays the sun's reaction, closes it and reads its energy in 249 ns, five calls, the median of
five processes on a machine that other work shared.

## The reactions

`node gate3f.mjs` holds these, and `pin3f --print` prints them, the bits of both energies with them. A u is
931.49410242 MeV, S3's own word. The four books are the sets, the words, the beat bits and the places.

| reaction | the four books, each side | energy (u) | its bits | energy (MeV) | its bits | neutrinos |
|---|---|---|---|---|---|---|
| 4 hydrogen-1 → helium-4 + 2 neutrinos | 4, 16, 8, 24 | 0.02869687415 | `0x3f9d62b69fe2ff00` | 26.7310 | `0x403abb20c94848b5` | 2 |
| 4 hydrogen-1 + carbon-12 → helium-4 + carbon-12 + 2 neutrinos | 16, 58, 26, 96 | 0.02869687415 | `0x3f9d62b69fe2ff00` | 26.7310 | `0x403abb20c94848b5` | 2 |
| 3 helium-4 → carbon-12 | 12, 42, 18, 72 | 0.00780976239 | `0x3f7ffd2120df9400` | 7.2747 | `0x401d19576fd4f79e` | 0 |
| carbon-12 + helium-4 → oxygen-16 | 16, 56, 24, 96 | 0.00768863453 | `0x3f7f7e1e1db74c00` | 7.1619 | `0x401ca5cdc246551a` | 0 |
| lithium-7 + hydrogen-1 → 2 helium-4 | 8, 28, 12, 48 | 0.01862196041 | `0x3f9311a29bcb1d80` | 17.3462 | `0x403158a398ebc04b` | 0 |
| boron-11 + hydrogen-1 → 3 helium-4 | 12, 42, 18, 72 | 0.00932062968 | `0x3f8316b1bd3ad500` | 8.6821 | `0x40215d3dba8d691e` | 0 |
| oxygen-16 + helium-4 → neon-20 | 20, 70, 30, 120 | 0.00507769753 | `0x3f74cc5a0d490c00` | 4.7298 | `0x4012eb5c912f45aa` | 0 |
| 2 carbon-12 → neon-20 + helium-4 | 24, 84, 36, 144 | 0.00495656967 | `0x3f744d570a20c400` | 4.6170 | `0x401277d2e3a0a325` | 0 |
| fluorine-19 + hydrogen-1 → oxygen-16 + helium-4 | 20, 70, 30, 120 | 0.00871032107 | `0x3f81d6b781110500` | 8.1136 | `0x40203a2b71d900de` | 0 |
| lithium-7 + helium-4 → boron-11 | 11, 38, 16, 66 | 0.00930133073 | `0x3f830c937a5b6600` | 8.6641 | `0x40215409774a1779` | 0 |
| helium-4 + 2 neutrinos → 4 hydrogen-1 | 4, 16, 8, 24 | −0.02869687415 | `0xbf9d62b69fe2ff00` | −26.7310 | `0xc03abb20c94848b5` | −2 |
| helium-4 → helium-4 | 4, 14, 6, 24 | 0 | `0x0000000000000000` | 0 | `0x0000000000000000` | 0 |

The refused ones. Their energy is not formed, and the energy's words stay 0.

| written as | in | out | code | the first book that differs |
|---|---|---|---|---|
| 4 hydrogen-1 → helium-4 | 4, 16, 8, 24 | 4, 14, 6, 24 | 52 | words |
| 4 hydrogen-1 → helium-4 + 2 positrons + 2 neutrinos | 4, 16, 8, 24 | 4, 18, 10, 30 | 52 | words |
| 4 hydrogen-1 → helium-4 + 2 electrons | 4, 16, 8, 24 | 4, 16, 6, 24 | 53 | beat bits |
| 4 hydrogen-1 → helium-4 + 2 positrons | 4, 16, 8, 24 | 4, 16, 8, 30 | 54 | places |
| hydrogen-1 → 2 positrons + 2 electrons | 1, 4, 2, 6 | 0, 4, 2, 6 | 51 | sets |
| 2 helium-4 → carbon-12 | 8, 28, 12, 48 | 12, 42, 18, 72 | 51 | sets |
| 4 hydrogen-1 → helium-4 + 2 words 7 | 4, 16, 8, 24 | 4, 16, 6, 30 | 53 | beat bits |
| 2 hydrogen-1 → (1, 2) + neutrino | 2, 8, 4, 12 | 2, 8, 4, 12 | 8 | none: heavy hydrogen has no row in S3 |
| beryllium-9 + helium-4 → carbon-12 + (0, 1) | 13, 45, 19, 78 | 13, 45, 19, 78 | 8 | none: the free neutron has no row in S3 |
| 2 (1, 2) → helium-4 | 4, 14, 6, 24 | 4, 14, 6, 24 | 8 | none: heavy hydrogen has no row in S3 |

## The tests

`node gate3f.mjs`, 8 of 8. F0 is `cargo test --release -p holon-kernel-ref --test kernel3f_ref`, 6 of 6.

| test | reading |
|---|---|
| F0 the referee | the books counted word by word give the charge at the sixteen words and at 2,144 nuclei; a word with its complement adds 2, 1, 3 and no charge; the weak step keeps the four; a side holds 16,777,216 words at the most |
| F1 bits | equal to the referee's pins at 2,904 records of five scripts |
| F2 the books | the four books and the charge of both sides are the gate's own count from the calls, whole number for whole number, at every record |
| F3 the closing | 6 of the 550 of `pairs` close, the gate's own list; each of the 544 others is refused with the gate's own first book |
| F4 the energies | at every close that holds, the gate's own difference from the table's bytes by bits; 26.7310, 26.7310, 7.2747 and 7.1619 MeV to the last printed figure, the first two equal by bits |
| F5 what leaves and what is loose | 2, 2, 0 and 0 neutrinos on `sun`; an atom's nuclei and electrons are 1 and `Z` at the ten rows |
| F6 the refusals | 604 refused calls: each returns 0, counts one, keeps the code that the gate forms and moves no other byte; a reading moves none |
| F7 nothing moved | S3's two fragments, S3c's fragment and both tiers' pins are the committed bytes; S3c's five scripts on this module equal its pins at all 4,140 records |
| F8 regime | no imports; the validator passes; memory `483 483` and it does not grow; the exports are S3's, S3c's fourteen and the twenty; the spare bytes are 0 |

Planted faults: `node plants3f.mjs`, 34 of 34 caught.

## What the build changed after a run

The gate read 7 of 8 at its first run. The module equalled the pins at every record, and the red test was F8, whose list
of exports counted names that stand in comments. The gate now reads the fragments without their comments.

The brief's first 31 planted faults were caught at their first run. Fifteen further faults, planted by hand, found two
tests missing: the close that looks for an empty side on what comes out alone, and the close that looks for an atom with
no row on what comes out alone. The two are kept plants now, and the pinned scripts gained the two cases that catch them.
F2 now reads the count of free neutrinos and of atoms with no row from memory.

A free word's call had no bound on a side's words, and an atom's had. It takes the same bound now, so the module is not
the first run's: a side holds 16,777,216 words at the most on every path, and no whole number of the books wraps. The
scripts gained a free word refused at that bound and one taken on the other side, and the plants the call that passes it.
The records went from 2,895 to 2,904 and the plants from 31 to 34.

## To run it again

From `engine/`:

```
cargo test --release -p holon-kernel-ref --test kernel3f_ref
cargo run --release -p holon-kernel-ref --example pin3f
cd kernel
bash build_s3f.sh
sha256sum -c pins3f.sha256
node gate3f.mjs
node plants3f.mjs
```

`PINS3F_SHAPE.md` names the fields of a record.

## What is not claimed

No energy is derived: it is the difference of S3's declared masses, and the binding is owed upward as S3c says. No rate,
no barrier and no weak rate, and no claim that a reaction whose books close happens. The books are the count's reading of
S3c's nuclei, held to `Forced.lean`'s charges; that the walk's words forbid a reaction whose books differ is not shown. A
closed set stays closed at tree level, and the dimension-five term is the proton's own row. A reaction that makes or
unmakes a pair is outside the books. What the neutrinos carry off is not read. Heavy hydrogen, helium-3 and the free
neutron have no row in S3, so a reaction through them closes its books and is given no energy. A call refuses to pass
16,777,216 words on a side.
