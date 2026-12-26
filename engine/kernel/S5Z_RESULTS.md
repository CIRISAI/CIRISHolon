# S5z results: what a third water adds, in the law of the step

Built in build mode from its brief, `engine/kernel/briefs/THIRD.md`; no stake. The module
`engine/kernel/kernel_s5z.wasm` (`build_s5z.sh`; 447,894 bytes, 0 imports, 1,587 pages, 197 exports, sha256
`aff61f4a9e6aaf466ab56d59b2eeb669c3583c02e6c4c8dfc9d62c89b77026c0`) is the grown law's module with a fork of its water
text, two hand-written fragments, the term `src_s5z/9s_sum5.wat` and its fit `src_s5z/9t_fit5z.wat`, and the map of
the triples, `src_s5z/9u_map5z.wat`, which `map5z.rs` writes from the triples that `kernel_s4t.wasm` solved,
`map5z.json`. `pins5z.sha256` lists them all.

## The finding

**The third water holds the liquid together.** Two slabs of 1,200 molecules stand 200 ps at 300 K side by side. Under
law 3, pairs alone, the middle half thins from 0.57 to between 0.38 and 0.45 g/cm³. Under law 4 it gathers from 0.68
to 0.80, and from 140 ps on it is level between 0.797 and 0.802. The energy goes from −14.4 kJ/mol a molecule to
−50.3, and −29.9 of that is the third water's. No measured number is in either law.

**Two bars of the brief are red, FZ3 and FZ2.** FZ3, the term's miss on 60 triples of its own walk, is 0.636 kJ/mol
and its bar 0.61: three rounds read 0.684, 0.705 and 0.636, and no fourth was run. The last 60 thirds are 11.69 kJ/mol
rms, so the miss is a twentieth of them; its mean is +0.03 and its largest 1.86. The 30 triples with both arms under
3.0 Å carry it: 0.71, 0.92 and 0.78 in the three rounds. The gate holds the last reading as its Z7, and Z7 is red.
FZ2, the drift, is 10.7 of its bar. At half the step in time it falls to a quarter.

**The first map alone makes a law with a hole.** Its 360 triples come from law 3's walks, which visit few close
triples. The fit takes the least ridge there, 1e-6, for 0.254 kJ/mol on a triple left out against 0.261 at 1e-3, and
600 molecules under it fall within 0.60 ps at 500 K. The loop solves 60 triples of the last frame before the fall, the
one of most doubt in each twenty drawn, which the term misses by 1.87. With them in the map no walk of this file
falls.

**The ice stands.** At rest its least is −72.82 kJ/mol a molecule, foretold −51 to −53, at a side of 20.37 Å and 1.210
g/cm³. At that side a column of 600 molecules with two free ends keeps every place of its middle half through 60 ps at
240 K, at −63.4 kJ/mol a molecule. From a side of 22.7 Å on it draws together at 1 K, off its places.

## The liquid

`node grow5z.mjs --slab`: 4 ps at 500 K, then 200 ps at 300 K; each row is the mean of the 10 ps before it.

| ps | law 3, g/cm³ | law 4, g/cm³ | law 3, kJ/mol a molecule | law 4 | of it the third |
|---|---|---|---|---|---|
| 10 | 0.566 | 0.675 | −14.51 | −40.37 | −21.79 |
| 50 | 0.485 | 0.767 | −14.84 | −48.03 | −28.00 |
| 200 | 0.453 | 0.801 | −14.42 | −50.29 | −29.87 |

`node grow5z.mjs --look`: 600 molecules under law 4, one walk each, 4 ps at 500 K, 10 at the temperature and the means
of 20 more. The liquid is the largest set joined by oxygens under 3.5 Å. `look.txt` has 275 and 325 K too.

| K | middle half, g/cm³ | both, kJ/mol a molecule | of it the third | molecules out of the liquid | their density, g/cm³ |
|---|---|---|---|---|---|
| 250 | 0.908 | −47.70 | −27.54 | 26.7 | 0.0217 |
| 300 | 0.923 | −46.60 | −26.61 | 25.3 | 0.0210 |
| 350 | 0.939 | −44.71 | −25.20 | 22.5 | 0.0199 |
| 400 | 0.932 | −41.10 | −22.16 | 41.3 | 0.0340 |
| 450 | 0.764 | −28.27 | −13.07 | 86.9 | 0.0968 |

**This water does not boil by 400 K in these walks.** From 250 to 350 K the density moves by its scatter alone, and 18
to 27 molecules stand outside the liquid whatever the temperature: the start at 500 K threw them off, and 30 ps do not
bring them back. They are no steam in balance with the liquid. At 450 K the liquid thins and gives up 87 of its 600.
No boiling point is read here.

## The fit

The rate is 1.3 a bohr, the ridge 1e-5: 57 numbers from 540 triples. One water bends by 0.8054, 0.0066, 0.4390 Å³.

| where the triples come from | triples | their thirds, kJ/mol rms | left out, rms | at the triples | largest left out |
|---|---|---|---|---|---|
| law 3's liquid at 280 K | 300 | 3.156 | 0.278 | 0.242 | 1.54 |
| law 3's ice at 200 K | 60 | 4.890 | 0.242 | 0.230 | 0.63 |
| before a fall | 60 | 7.244 | 0.707 | 0.436 | 2.27 |
| law 4's walk at 300 K | 120 | 11.307 | 0.722 | 0.481 | 3.60 |

## The tests

`PATH` holds `wasm-tools`. `node gate5z.mjs`, 6 of 7. Z0 is `cargo test --release -p holon-kernel-ref --test
kernel5z_ref`, 8 of 8. S4t's gate is 4 of 4 beside it.

| test | reading |
|---|---|
| Z0 the referee | the 540 fitted values are a QR's within 4.8e-15 hartree; three triples left out read as in a fit without each; the force is the slope within 1.9e-12 hartree a bohr; the pins are what it computes |
| Z1 bits | equal to the referee's pins at 2,480 records of five scripts, and at every byte the fit writes |
| Z2 nothing moved | the fork is the grown law's 116 forms with the brief's edits in three and one rule more; S5y's gate on this module is green but for Y7, which holds S5y's own memory and exports |
| Z3 the fit | the gate's own reflections take the same place of 25; the left-out errors are its own within 1.0e-14 hartree; the numbers of the first 300 triples read the first map's last 60 within 0.348 kJ/mol, bar 0.61 |
| Z4 the sum | over 120 waters the pass is the sum over every triple within 5.7e-15 kJ/mol a molecule, and 45 forces are its slope within 7.8e-10 kJ/mol an Å; with 123 pairs let out and 112 taken in the ledger takes the change within 3.2e-12 kJ/mol |
| Z5 no hole | twelve descents of three waters and four of eight end with no two oxygens under 2.609 and 2.484 Å |
| Z6 the rest | 71 of 104 calls are refused as listed; no import, memory `1587 1587`; the cost under its bar |
| Z7 the walk's triples | **red**: 60 triples that no fit holds, `walk5z.json`, within 0.636 kJ/mol; the bar is 0.61 |

## The first measurements

The readings stand in `s5z_runs/out/`; times are of processor, the medians of five processes.

| number | before any run | its bar | reading |
|---|---|---|---|
| FZ1 the step of law 4 over law 3's | 1.3 to 1.6 | 1.6 | 1.42 |
| FZ2 the drift of law 4 at 2.5 fs over law 0's | inside its error | 1 | **10.7, red**: 5.8e-4 ± 1.2e-4 kJ/mol a molecule a ps |
| FZ3 the miss on 60 triples of law 4's walk | 0.4 to 0.5 kJ/mol | 0.61 | **0.636, red** |
| FZ4 the middle of a slab of 1,200 at 300 K | 0.8 to 0.9 g/cm³ | over 0.7, and level | 0.801, level over the last 60 ps |
| FZ5 the ice at rest | −51 to −53 kJ/mol a molecule | it stands at 240 K | −72.82, and it stands |

FZ1: a step of 1,200 molecules takes 14.6 ms under law 4 and 10.2 under law 3, and the term 4.2 of them, over 28,233
pairs, 8,277 with a contact. Law 3 takes 1.01 of its time on its own module. `z_fit` on 540 triples takes 11.6 ms.

FZ2: 600 molecules free for 40 ps after 5 to 12 ps at 300 K. Law 0 reads −0.04e-4 ± 0.54e-4 and law 3 0.04e-4 ±
0.37e-4, S5y's record; the first walk of each, walked again here, is that record's. All eight walks of law 4 rise, by
1.7e-4 to 11e-4, at 331 K in the mean, for the slab still gathers. Two readings more (`drift_more.txt`): four walks
after 40 to 49 ps at 300 K read 1.5e-4 ± 1.4e-4, no slope past their error. Four walks at 1.25 fs, after 5, 7, 9 and
11 ps, read 1.2e-4 ± 0.3e-4, and the same four at 2.5 fs 4.9e-4. The gathering and the step set the slope, so the
brief's remedy, wider switches, is not taken.

## The planted faults

`node plants5z.mjs`, 36 of 36 caught, each by a test that is green with no fault: 12 in the fit, 13 in the term, 9 in
the law's row and the fork and 2 in the files. The bits are red at 35, and the regime alone finds one page more.

## Owed upward

- **A wider space.** The triples are STO-3G's. One water bends there by 0.42 Å³ in the mean, and the brief's trial has
  1.50 in aug-cc-pVDZ. A far third is that bending.
- **The bodies past three.** The third is three fifths of the liquid's energy and about three quarters of the ice's at
  its least. The brief's trial has the bodies past it small, at its own places. No solve has read them at this ice's
  density, and this law has none.
- **The reach of the charges.** The field that bends a molecule is cut at 14 bohr, as law 3's own charges are cut.
- **The nuclei's own motion, and the stiff molecule.** Nuclei walk as classical points; a bond and an angle stand.
- **The step in time.** Law 4 takes law 3's 2.5 fs. A slab that gathers asks for a shorter one, at its cost.
- **The term's form.** Its error is 0.333 kJ/mol at its own 540 triples and 0.470 on one left out.

## Not claimed

Nothing of real water. The kinds of number, the cuts, the rates and the ridges are declared. Each round's 60 triples
are one walk's, the same number a shell, so a miss on them is no average over a liquid's triples. Each liquid is one
walk. No constant of ice, of the liquid or of its steam is read here.
