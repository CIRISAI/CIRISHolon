# The numbers of the trial law's walks (every one read by the lead from the machines' logs)

Host: `walk5g.mjs`, spread mode (coins), S5g's fourth edition kernel_s5g.wasm 315221ec... with the trial's record (digest 860ce97211cd4618) in
place of law 7's; 600 molecules a slab unless named, step 5 fs, four walks a row, faces free. Commits that hold the logs, on
the run branches: 32 `732a3edd94`, 35 `4404475b7`, 36 `d5c1a7a58`, 38 `aca6d84491`, 40 `c1aa50147`, 41 `7c2d168a0`.

A slab has two free faces. Where a 1,200-water slab was walked beside a 600-water one, "no faces" = 2 x (thick) − (thin).

| property | real | law 7 | the trial law |
|---|---|---|---|
| ice, 240 K, where nothing pushes, no faces, g/cm³ | 0.9213 | 0.8959 ± 0.0005 | 0.9068 ± 0.0006 |
| the same, slab of 1,200 | | 0.9004 ± 0.0002 | 0.9108 ± 0.0002 |
| the same, slab of 600 | | 0.9046 ± 0.0004 | 0.9148 ± 0.0004 |
| ice, 200 K, slab of 600 | 0.9262 | | 0.9188 ± 0.0004 |
| ice, 260 K, slab of 600 | 0.9186 | 0.9026 ± 0.0004 | 0.9128 ± 0.0005 |
| liquid 260 K (from 40 ps) | 0.9971 | | 0.9989 ± 0.0024 |
| liquid 280 K | 0.9999 | | 0.9987 ± 0.0027 |
| liquid 300 K, slab of 600 | 0.9966 | 0.9984 ± 0.0017 (8 walks) | 0.9912 ± 0.0020 (12 walks) |
| liquid 300 K, slab of 1,200 | 0.9966 | 1.0059 ± 0.0026 | 0.9911 ± 0.0024 (8 walks) |
| liquid 320 K | 0.9894 | | 0.9858 ± 0.0037 |
| liquid 340 K | 0.9795 | | 0.9771 ± 0.0011 |
| liquid 360 K | 0.9674 | 0.9612 ± 0.0013 | 0.9568 ± 0.0030 |
| heat of leaving the liquid, 300 K, no faces, kJ/mol | 43.91 | 41.81 ± 0.05 | 41.97 ± 0.06 |
| the same, 360 K | 41.27 | | 39.73 ± 0.10 |
| heat capacity of the liquid, 300 to 360 K, no faces, J/(kg K) | 4,181 to 4,202 | not read | 3,931 ± 110 |
| pull of a face, 260 K, mN/m | 77.5 | | 73.7 ± 4.8 |
| pull of a face, 280 K | 74.8 | | 66.6 ± 5.2 |
| pull of a face, 300 K | 71.8 | 70.4 ± 2.6 | 70.8 ± 1.5 (8 walks) |
| pull of a face, 320 K | 68.6 | | 59.3 ± 5.5 |
| pull of a face, 340 K | 65.1 | | 51.9 ± 2.7 |
| pull of a face, 360 K | 61.4 | 64.3 ± 6.3 | 55.6 ± 4.2 |
| nearest oxygens, 300 K, Å | 2.80 ± 0.01 | 2.831 | 2.819 to 2.821 |
| second shell, 300 K, Å | 4.5 | 4.486 | 4.518 to 4.531 |

Real values: density, heat of leaving, heat capacity and the faces' pull from the reference equations of water (IAPWS-95 and the
surface equation, by CoolProp 8.2.0) at 1 atm, 260 to 360 K; ice from the equation of Feistel and Wagner 2006; the oxygens' distances
from X-ray work (Skinner and co-workers 2013).

What to say in words:
- The liquid's density stands within about 0.6% of real water's from 260 to 340 K. It thins from 300 to 360 K by 3.5 ± 0.4%, real water by 2.9%.
- Ice is 1.6% too light at 240 K. The trial raises law 7's ice by 1.2%, less than half of its gap of 2.8%.
- The free faces press a slab of 600 waters of ice: 0.9148 there, 0.9108 in a slab twice as thick, 0.9068 with none. A number of ice
  from a thin slab alone is too high by some 0.9%.
- Ice and liquid are bound some 4% too weakly. The heat capacity is some 6% low. The faces of hot water pull too weakly (340 K: 51.9 ± 2.7
  beside 65.1).
- Not walked under the trial law: the flows, the densest point near 4 °C, the critical point, the melting place (by hand about 263 K from
  law 7's 253 to 255 K: an estimate, no walk).
- Against the published many-body model MB-pol's own frames (its walks published as training sets, 432 waters of ice at 150 to 300 K, 24
  frames; 256 waters of liquid at 298 K, 100 frames), law 7 with its molecules' arms as classical points: in ice the two laws' push
  agrees within 0.2% of the volume; in the liquid law 7 would stand 2.4 ± 1.0% less dense, by first-order weighing. So ice's gap is not in the
  law at rest, and the liquid's good density holds a part that cancels: the law alone pushes the liquid apart, and the arms' quantum
  motion draws it together. (Sources: github.com/paesanilab/Quantum-phase-diagram-of-water, github.com/AMLS-PRG/hybrid-ab-initio-empirical.)
