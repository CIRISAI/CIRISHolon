# Brief: heavy water under law 7, a sealed table of differences

Build mode. Issue #550 asks what the kernel's water does when hydrogen's nucleus weighs twice as much. The walk, the
count and the virial of the light water stand (`COUNTED_RESULTS.md`, `S5V_RESULTS.md`). This brief forms the same law
at deuterium's mass and reads heavy less light on the same seeds. No measured property of heavy water enters a file.
The table is committed before the research lead opens the measured ones.

## 1. What it does
- **It forms the law again.** The arms' ten levels and their matrices are solved at twice the mass (S4d). The pulls'
  record (S4r) and law 7's numbers (S5s) are formed from them by the light water's own chain.
- **It walks.** A fork of S5s holds the heavy numbers and weighs sites 1 and 2 at 2. Oxygen stays at 16.
- **It counts.** The count (S5n) hears the heavy walk with the heavy row's masses and moments.
- **It reads differences.** Liquid at 260, 300 and 350 K, ice at 240 K, two waters in steam from 300 to 600 K.
- **The demo.** `bash build_heavy.sh && node gate_heavy.mjs && node plants_heavy.mjs && node heavy_read.mjs`.
- **Not in it.** Tritium. The count's own push on the heavy liquid's density. A fold of the count into the walk.

## 2. Basis
| what the build stands on | number | where |
|---|---|---|
| the deuteron by the hadron's count | 6 words, mass 2 | `kernel_s3c.wasm`, `c_nucleus(1, 2)` |
| the light lone water's levels, cm⁻¹ | zero 4300.3; steps 1600.5, 3164.5, 3652.1, 3747.9 | `S4D_RESULTS.md` |
| law 7 of the light water, its digest | `0x7f9d1a3a6df4f7e3` | `S5S_RESULTS.md` |
| the count on the light liquid at 300 K | 2.985 kJ/mol a molecule beside steam | `COUNTED_RESULTS.md` |
| the step's factor at 5 fs | 0.95 ± 0.005 of the free energy | `notes/HEAVY.md` |
| the light water boils; its heat there | 365.8 ± 0.6 K; 38.70 ± 0.04 kJ/mol | `COUNTED_RESULTS.md` |
| the light ice melts; its heat | 253 ± 4 K; 5.58 ± 0.18 kJ/mol | `COUNTED_RESULTS.md` |

**Prior art.** The count on a spectrum is Berens, Mackay, White and Wilson's. Its first order is Wigner's and
Kirkwood's. A difference of free energies from two walks of two laws is Zwanzig's.

## 3. How it is built
- `src_s4d_heavy/97d_arms4.wat` is `src_s4d`'s with one global turned: `$v_MH` at twice 1822.888486.
- The lone water's 196 places are laid by its own widths, so they move with the mass. `heavy.mjs lone` solves the 429
  lines that the heavy places ask for into `water_runs/heavy/s4d/` and writes the levels and the ten rows.
- `build_heavy.sh` runs the chain: S4d heavy, the lone water, the pulls' record, S4r heavy, the arms' words on the
  light water's map of scenes, law 7's numbers, S5s heavy, and the two counted modules. `--light DIR` runs the same
  chain at hydrogen's mass into a folder.
- `src_s5s_heavy/9l_law7.wat` is `src_s5s`'s with four stores in `$s_record`: sites 1 and 2 lose their (Z, A) and
  declare the mass 2.0. `l_law` takes a declared mass where (Z, A) is (0, 0).
- The referee holds the same: `Arms::init_of` takes the mass, and `fine5::Module.light` declares it.
  `examples/pin_heavy.rs` writes `pins_heavy.json`.
- `heavy.mjs walk` walks a slab of 600 waters at 5 fs with a whole look each step under a bath. Each step the count
  takes a reading. Each 5 ps it counts at the mean temperature. Each 0.5 ps the other law's energy is read at the
  same places.
- `heavy_virial.mjs` puts both waters on one list of pairs and reads the classical coefficient of each, and the
  count's first order for travel and for the turnings.
- `heavy_pair.mjs` walks two rigid waters in imaginary time under the module's pair energy and reads the depth.
- Cold columns of ice at 30 K at six sides give the lattice at rest and its half quanta, and a parabola the least.
- The electrons' lag is the leading session's on trial for light water, halved for the heavy.
- `heavy_read.mjs` forms the table.

**The differences.** `d` is the heavy liquid's free energy beside its steam less the light one's, a molecule.
- `d` = the count's difference + the arms' words. The count's is travel + the turnings, with the free turning's part
  off, each with the step's frequencies put right: a leapfrog of step `t` hears a spring `w` at `W`,
  `w = (2/t) sin(Wt/2)`. The arms' words are half of the mean of the heavy law's energy less the light law's on the
  light walk plus the same on the heavy walk.
- The steams' pressures stand as `exp(d/RT)`.
- Boiling moves by `-d·T/L` at the light water's boiling, `d` along the line through 300 K and 350 K.
- Melting moves by `(d_liquid - d_ice)·T/L` at the light ice's melting. The liquid stands on the line through 260 K
  and 300 K. Ice is counted again at 253 K on its spectrum of 240 K.
- The density is the slab's middle, heavy over light, in molecules a volume.

## 4. Done when
The gate is green, every plant is caught, the earlier pins and modules stand byte for byte, and the table is committed
with each row's error and its parts apart.

## 5. The gate, `gate_heavy.mjs`
| test | bar |
|---|---|
| H0 earlier bytes | three modules by sha-256, four digest files, the light counted module |
| H1 the light chain | the chain at hydrogen's mass forms the tree's two records by bytes |
| H2 bits | the heavy modules equal the referee's pins; the committed heavy records are the chain's by bytes |
| H3 the forks' text | one global of the arms, four stores of the law, no other line of code |
| H4 the masses | the row 16, 2, 2; the count's and the virial's moments within 1e-9 and 1e-6 of the gate's own |
| H5 known levels | springs within 1e-9 hartree and Morse's level within 1e-7 at twice the mass |
| H6 the pushes | the count's first order within 4% of the gate's own from the forces; the recount within 1e-9 kT |
| H7 the pair's walk | at 100 times the masses, within 3 cm⁻¹ and 3 errors of the well less its half quanta |

Planted faults, `plants_heavy.mjs`: the arms at hydrogen's mass; the deuteron at 3; site 1 at 1; site 2 by the count;
the (Z, A) kept; the light numbers in the heavy walk; the light record in the heavy pulls; travel taken three times;
the virial's heavy water with the light masses; the pair's walk with the turnings left out.

## 6. Numbers nobody has read
Each is a first reading. The bar is issue #550's rule on the steams' pressures, set by the research lead. This
build sets no bar of its own on a sealed number and moves nothing by a reading.

| number | what is built if the issue's rule refuses it |
|---|---|
| the liquid's free energy beside steam at 300 K, heavy less light | the count folded into the walk for both waters |
| the steams' pressures at 300 K, heavy over light | the same |
| the shift of boiling at one atmosphere | follows the two above |
| the shift of melting | ice and liquid counted where the heavy ice melts |
| the density at 300 K | boxes at two densities under the heavy count |
| the second virial coefficient at 423 K | the count past first order on the pair |
| the lone pair's depth with all its motion | the pair's walk on the leading machine's method |
| ice at 0 K, energy and volume a molecule | the lattice's own springs in the place of the cold walk's spectrum |

## 7. Tasks
1. The forks, the chain, the referee, the pins.
2. The walk and virial hosts.
3. The gate and its plants.
4. The walks: 4 seeds at 300 K, 3 at 350 K, 3 at 260 K, 2 of ice at 240 K, light and heavy; slabs of 3 and 10 cells.
5. The pair's walk, the cold columns of ice, the lag: the leading session's three rows.
6. The table, `water_runs/heavy/REPORT.md`.
