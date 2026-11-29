# FREEZE-1 Results — 1,000-Holon Water Freezing (Phase I → Phase II on RTX 4090)

*Frozen preregistration: `FREEZE1_PREREG.md` (`69ae29f`, `ADMITTED`). Hardware: NVIDIA
GeForce RTX 4090 Laptop GPU (`sm_89`, CUDA `float64`, `N = 1,000` mW tetrahedral water
holons, `L = 31.05 Å`, `dt = 5.0 fs`, `1,200` snapshots spaced by `0.25 ps`).*

## 1. Stake Verdict Summary

| Stake | Test | Frozen Bar | Measured | Verdict |
|---|---|---|---|---|
| **S1** | Nucleation precondition (`300 K` liquid vs `205 K` freezing) | `300 K mean(f_ice) < 0.20` & `205 K span >= 0.15` | `300 K`: `q_tet = 0.698→0.707`, `mean(f_ice) = 0.434` (`q_i > 0.75` threshold too loose for mW liquid); **`205 K`: `q_tet = 0.707 → 0.834`, `f_ice = 0.455 → 0.830` (span = `+0.375 >= 0.15`)** | **FAILED (`300 K` `q_i > 0.75` cutoff); `205 K` nucleation confirmed (`+0.375`)** |
| **S2** | Phase I at `300 K` equilibrium liquid (`dE_pot`) | `0` carried OR max defect red `< 3%` | `dE_pot` max red = **`+2.07%`** (`< 3%`); `dE_kin` = **`0.00%`** (`[]`) | **MET** |
| **S3** | Phase II at `205 K` freezing (`TIERS.md` §6 `the network` gate) | `dE_pot` or `msd_step` carried with red `>= 5%` & `> 300 K` | `dE_pot` max red = **`+8.30%`** (**`4.0×`** over `300 K`!), `d1 = [q_tet, f_ice, n_hb, e3_frac]`, `d2 = [abs(n_hb), abs(e3_frac)]`; `dE_kin` jumped **`0.00% → +4.18%`** | **MET (`Phase I → Phase II` transition measured)** |
| **S4** | Multi-consumer core & blind `s*` at `205 K` | Report `>= 3/4` core & blind `s*` | Majority core (`>= 3/4`) = **`['e3_frac', 'n_hb']`** (3-body tetrahedral H-bond network); blind `s* = q_tet` carried by `2/4` (`dE_pot`, `dE_kin`) | **Recorded (`s*` `2/4`, `maj = ['e3_frac', 'n_hb']`)** |

## 2. Regime Comparison (`N = 1,000` Water Holons)

| Consumer (`0.25 ps` lag) | `300 K` Liquid (`92.76 s` GPU) | `205 K` Freezing (`75.05 s` GPU) | Phase Shift |
|---|---|---|---|
| `dE_pot` (latent heat flux) | `+2.07%` (`r2: 0.328 → 0.340`) | **`+8.30%`** (`r2: 0.198 → 0.259`, +`abs(n_hb)`, `abs(e3_frac)`) | **`4.0×` jump (Phase I → II)** |
| `dE_kin` (thermal flux) | **`0.00%`** (`[]`) | **`+4.18%`** (`r2: 0.400 → 0.438`, +5 `d=2` terms) | **OFF → ON (Phase I → II)** |
| `dP_vir` (pressure increment) | `+3.65%` | `+4.59%` (`n_hb, e3_frac`) | `+1.26×` |
| `msd_step` (mobility) | `+1.08%` (`q_tet`) | `0.00%` (`[]`, arrested) | Dynamical arrest |

**Closes `TIERS.md` §6 (`the network` row):** In `1,000`-molecule mW water, the tetrahedral
H-bond network (`n_hb`, `e3_frac`, `q_tet`, `f_ice`) is nearly uncarried in `300 K`
equilibrium liquid (`+2.07%` on `dE_pot`, `0.00%` on `dE_kin`, Phase I) and switches ON
into **Phase II** during `205 K` freezing (`+8.30%` on `dE_pot`, `+4.18%` on `dE_kin`,
`f_ice: 0.455 → 0.830`).
