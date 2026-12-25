# S3c results: the nucleus from the hadron's closed sets

Built in build mode from its brief, `engine/kernel/briefs/NUCLEUS.md`; no stake. The module
`engine/kernel/kernel_s3c.wasm` (`build_s3c.sh`; 3,145 bytes, 0 imports, 483 pages, sha256
`f75d4e6b3cb63ce4bbcb41f571f459fa8ae6537f4c496e982f6f3f12c0d949a8`) is S3's two fragments unchanged, a memory fragment
and one hand-written fragment, `src_s3c/95c_closed3.wat`.

## The finding

**The kernel builds a nucleus out of words.** Three words close when they hold one of each colour. `Z` protons and
`A − Z` neutrons, each a closed set, are a nucleus: its charge is the sum of its words' charges, its electrons are as
many as its charge, and its mass is its words over the proton's three. No number of S3's table goes into any of the
three. The table says which nuclei there are, and is the measure the count is read against.

**The charge is whole and forced.** Of the 4,096 triples of the sixteen words 48 close, and each has a whole charge: 6
at −1, 18 at 0, 18 at 1 and 6 at 2. Over the 2,144 nuclei with 64 nucleons or fewer the charge is `Z` and the
electrons are `Z`, whole number for whole number.

**The count is the mass within 0.78%.** At the ten nuclei of S3 the declared mass less the count is 0.7764% of the
declared mass at hydrogen-1, the most, and 0.2281% or less in size at the other nine. At oxygen-16 it is −0.0318%. The
two nuclei of water weigh 16 and 1.

**What is left over is the binding, and it is owed upward.** From the count and the two nucleons' own remainders S3's
binding energies form again: 28.2957 MeV for helium-4, 92.1617 for carbon-12 and 127.6193 for oxygen-16. No result on
the record gives the force between two nucleons in 3+1 dimensions, so that part of a nucleus's mass stays declared.

**It is fast.** The kernel builds oxygen-16, sixteen closed sets of three words, in 263 ns, the median of five
processes.

## The ten nuclei

`node gate3c.mjs` reads these, and `pin3c --print` prints them. A u is 931.494 MeV, S3's own word.

| nucleus | Z | electrons | count | declared (u) | declared less count (u) | (MeV) | of the declared |
|---|---|---|---|---|---|---|---|
| hydrogen-1 | 1 | 1 | 1 | 1.00782503207 | +0.00782503 | +7.2890 | +0.7764% |
| helium-4 | 2 | 2 | 4 | 4.00260325413 | +0.00260325 | +2.4249 | +0.0650% |
| lithium-7 | 3 | 3 | 7 | 7.0160034366 | +0.01600344 | +14.9071 | +0.2281% |
| beryllium-9 | 4 | 4 | 9 | 9.012183065 | +0.01218307 | +11.3485 | +0.1352% |
| boron-11 | 5 | 5 | 11 | 11.00930536 | +0.00930536 | +8.6679 | +0.0845% |
| carbon-12 | 6 | 6 | 12 | 12 | 0 | 0 | 0 |
| nitrogen-14 | 7 | 7 | 14 | 14.0030740044 | +0.00307400 | +2.8634 | +0.0220% |
| oxygen-16 | 8 | 8 | 16 | 15.9949146196 | −0.00508538 | −4.7370 | −0.0318% |
| fluorine-19 | 9 | 9 | 19 | 18.99840316273 | −0.00159684 | −1.4874 | −0.0084% |
| neon-20 | 10 | 10 | 20 | 19.9924401762 | −0.00755982 | −7.0419 | −0.0378% |

## The tests

`node gate3c.mjs`, 8 of 8. C0 is `cargo test --release -p holon-kernel-ref --test kernel3c_ref`, 3 of 3.

| test | reading |
|---|---|
| C0 the referee | its sixteen charges, by the weak isospin and the hypercharge, are the closed form's |
| C1 bits | equal to the referee's pins at 4,140 records of five scripts |
| C2 the words | the sixteen charges sum to 0 and their squares to 192; the proton's three to 36 and the neutron's to 24, in 1/36 |
| C3 the closing | 48 of 4,096 triples close, by the test's own reading of a colour |
| C4 the nucleus | every `(z, a)` with `a` from 1 to 64: charge `z`, electrons `z`, mass `a`, by bits |
| C5 what is left over | the ten remainders are the test's own by bits, and the ten bindings form again within the rounding |
| C6 the refusals | ten refused calls: each returns what the brief says, counts one, keeps its code and moves no other byte |
| C7 nothing moved | S3's own gate on this module reads N1 to N6 green; N7 wants the joined kernel's memory |
| C8 regime | no imports; memory `483 483` and it does not grow; the exports are S3's and the fourteen |

Planted faults: `node plants3c.mjs`, 24 of 24 caught.

## What it moves in water

Water of 16, 1 and 1 is 0.059% lighter than water of the declared masses, and its three moments of inertia are 0.687,
0.776 and 0.739% smaller. Its times are 0.34 to 0.39% shorter. A classical liquid's static readings hold no mass and
do not move.

## What is not claimed

No binding energy is derived. The count is the first order in the contact, and the next order is campaign 139's. The
unit is the atomic mass unit; the walk's own size for a nucleon is MASSES1's proton, 0.977 GeV against 0.9383, and it
carries the lattice's ratio 2.776. That a nucleus is its nucleons side by side is the count's reading and no run of a
nucleus. Which nuclei hold together, their spins and their radii are S3's declared rows.
