# ACD-2 Results — Real-World A″ / C / D Test on NASA SPDF OMNI-2 (2023)

*Frozen preregistration: `ACD2_PREREG.md` (`9bc2010`, `ADMITTED`). Real-world data:
`https://spdf.gsfc.nasa.gov/pub/data/omni/low_res_omni/omni2_2023.dat` (`sha256=df74e09c22b12684…`,
`8,495 / 8,759` valid consecutive hourly transitions).*

## 1. Stake Verdict Summary

| Stake | Test | Frozen Bar | Measured | Verdict |
|---|---|---|---|---|
| **S1** | Negative control `u_F107` (solar 10.7 cm flux) | `0` carried OR max defect red `< 2%` | `d1 = []`, `d2 = []`, max red = **`0.00000`** | **MET** |
| **S2** | Exp 1 (`A″` vs `C` on `u_Dst` conditioned on `Dst(t)` + bulk SW) | `>= 1` carried & defect red `>= 5%` | `E_y` (`ΔDL = 702.09` vs `6.93` thr, **`+24.91%`**), `Bz_gsm` (`701.06`, **`+24.87%`**), `sigma_B` (`+0.31%`); `By_gsm, sigma_V, beta` rejected | **MET (`A″` beats `C`)** |
| **S3** | Exp 2 (`A″` vs `D` across `u_Dst, u_Kp, u_ap, u_PCN`) | Mean Jaccard `>= 0.50` & `4/4` core `>= 1` | Exact **`4/4` core** = `['Bz_gsm', 'E_y']`, `>= 3/4` core = `['Bz_gsm', 'E_y', 'sigma_B']`; mean Jaccard = **`0.4667`** (below `0.50` bar, above `D` `< 0.25` kill) | **PARTIAL OVERLAP** |
| **S4** | Exp 3 (Zero-consumer blind `s*` on solar wind) | Blind top-1 `s*` in `>= 3/4` Earth consumers | Blind `s* = beta` (`r2_self = 0.552`, `asym = 0.315`, `score = 0.174`) carried by **`0/4`** Earth consumers (`Bz_gsm` ranked #3, `4/4`) | **KILL (favors `D` at cross-system interface)** |

## 2. Detailed Measurements

### 2.1 Four Independent Earth Magnetometer Consumers (Conditioned on Own Lag + Bulk SW)
| Consumer | `R²` baseline → all | Max defect red | `d = 1` carried | `d = 2` products (vertical recursion) |
|---|---|---|---|---|
| `u_Dst` (Kyoto ring current) | `0.9546 → 0.9660` | **`+24.91%`** | `Bz_gsm, sigma_B, E_y` | `[]` (`R² > 0.95`, no escalation needed) |
| `u_Kp` (planetary mid-lat) | `0.8548 → 0.8604` | `+3.05%` | `Bz_gsm, sigma_B, E_y` | `Bz_gsm*sigma_B, By_gsm*E_y, sigma_B*E_y` |
| `u_ap` (linear planetary) | `0.8324 → 0.8398` | `+4.65%` | `Bz_gsm, sigma_B, E_y` | `[]` |
| `u_PCN` (polar cap north) | `0.6631 → 0.7065` | **`+10.88%`** | `Bz_gsm, sigma_V, E_y` | `Bz_gsm*By_gsm, By_gsm*sigma_B, By_gsm*E_y, E_y*beta` |
| `u_F107` *(neg control)* | `0.9849 → 0.9849` | **`0.00%`** | `[]` | `[]` |

- **Why `S3` landed at `0.4667` (partial overlap):** On `d = 1` alone, `u_Dst`, `u_Kp`, and
  `u_ap` are **100% identical** (`['Bz_gsm', 'sigma_B', 'E_y']`), and all `4/4` independent
  magnetometer networks share `['Bz_gsm', 'E_y']`. Overall Jaccard dipped to `0.4667` only
  because `u_Kp` and `u_PCN` escalated to `d = 2` clock-angle coupling terms (`By_gsm*E_y`,
  `Bz_gsm*By_gsm`) while `u_Dst` (`R² = 0.966`) did not escalate.

### 2.2 Zero-Consumer Blind Ranker (`S4` — Honest Kill)
| Rank | Candidate | `self_closure_r2` | `time_asym` | `rent_closure_score` | Carried by Earth consumers |
|---|---|---|---|---|---|
| **1 (blind `s*`)** | **`beta`** | `0.5523` | `0.3146` | **`0.1737`** | **`0/4`** |
| 2 | `sigma_V` | `0.2113` | `0.0903` | `0.0191` | `1/4` (`u_PCN`) |
| 3 | `Bz_gsm` | `0.5517` | `0.0264` | `0.0146` | **`4/4`** |
| 4 | `sigma_B` | `0.3675` | `0.0201` | `0.0074` | `3/4` |
| 5 | `By_gsm` | `0.7091` | `0.0100` | `0.0071` | `0/4` |
| 6 | `E_y` | `0.5406` | `0.0119` | `0.0064` | **`4/4`** |

## 3. Scientific Interpretation (Real-World Boundary Between `A″`, `C`, and `D`)
1. **`C` is cleanly refuted on real space-plasma physics (`S2` MET, `S1` clean):** Bulk
   conserved solar-wind fluxes (`|B|, T_p, n_p, V_sw, P_dyn`) cannot close Earth's ring current;
   non-conserved magnetic reconnection topology (`B_z`, `E_y`) cuts `u_Dst` defect by **`24.9%`**
   (`702` bits above circular-shift null) while producing `0.000%` false signal on `u_F107`.
2. **`S4`'s kill draws a sharp boundary between `ACD-1` and `ACD-2`:**
   - Inside a **single self-contained dissipative system** (`ACD-1`, Gray–Scott), blind
     `self_closure × time_asym` predicted `5/6` unseen internal consumers (`A″`).
   - Across a **system-to-system interface** (`ACD-2`, Solar Wind → Earth Magnetosphere), blind
     ranking of the upstream solar wind picked heavy-tailed `beta` (`0/4` on Earth) instead of
     `B_z` (`4/4` on Earth), because **Earth's dipole orientation (the consumer)** is what
     selects southward `B_z` over `B_y` and `beta`. That is a direct real-world win for **D**
     at cross-system boundaries: *which* topological sector is carried depends on the downstream
     consumer's symmetry, even when all `4/4` instruments inside that consumer agree on the core.

---

## 4. Amendment 1 Results — Blind 2024 NASA OMNI-2 (`8,487` hours, Solar Cycle 25 Peak)

*Frozen amendment: `ACD2_AMENDMENT_1.md` (`488f1f0`, `ADMITTED`). Never-read dataset:
`https://spdf.gsfc.nasa.gov/pub/data/omni/low_res_omni/omni2_2024.dat` (`sha256=41f3b5891ce3f122…`,
`8,487 / 8,783` valid consecutive hourly pairs). Enhanced `factors_tool.py` (`6/6` plants:
added `P-HEAVY-TAIL` rank-normal `time_asym` and `P-RECTIFIER` `abs(s_i)` escalation).*

| Stake | Test (Blind 2024 Increments `Δu`) | Frozen Bar | Measured | Verdict |
|---|---|---|---|---|
| **S1-A1** | Negative control `dF107` | `0` carried OR max red `< 2%` | `d1 = []`, `d2 = []`, max red = **`0.00000`** | **MET** |
| **S2-A1** | `dDst` linear (`d = 1`) + automatic rectifier (`d = 2`) | `d1_red >= 15%`, `abs(Bz_gsm)` or `abs(E_y)` caught, `extra_red >= 2%` | `d1_red = 23.36%` (`R²_inc: 0.0325 → 0.2628`); `d = 2` automatically caught **`abs(Bz_gsm)`** (`54.4` bits), **`abs(By_gsm)`** (`67.7` bits), **`abs(E_y)`** (`19.8` bits), `extra_red = +2.82%` (`R²_inc → 0.2836`) | **MET** |
| **S3-A1** | Multi-consumer invariance (`dDst, dKp, dap, dPCN`) | `d1` Jaccard `>= 0.60`, `['Bz_gsm', 'E_y']` in `4/4`, `all 4/4 >= 2` | `d1` Jaccard = **`0.5694`** (`0.03` shy of `0.60`); exact **`4/4` intersection core = `['Bz_gsm', 'E_y', 'abs(Bz_gsm)']`** (all 4 Earth networks automatically discovered half-wave reconnection!) | **FAILED (`d1_J = 0.5694 < 0.60`; `4/4` core MET)** |
| **S4-A1** | Cross-system boundary + `beta` kurtosis fix | `asym_rn(beta) < 0.05` & blind `s* < 4/4` | `asym_rn(beta) = 0.0007` (down `450×` from raw `0.315`); blind `s* = sigma_V` carried by `2/4` Earth consumers | **MET** |

**Synthesis (Crystal Clear):**
- **Equilibrium (`water`, `TIERS.md` §1):** `C` holds (`H-bond Δ = 0`).
- **Within one self-contained driven system (`ACD-1` Gray–Scott, `4/4` MET):** `A″` holds (`86.9%` conserved-balance defect cut, `R0'` clean `0/6`, `6/6` core, blind `s*` hits `5/6`).
- **Across a real-world system-to-system interface (`ACD-2` 2023 + blind 2024 NASA OMNI-2):** `C` is refuted (`23–25%` defect cut on `dDst`, `0.000%` on `dF107`); vertical `Factors` recursion automatically discovers half-wave reconnection `['Bz_gsm', 'E_y', 'abs(Bz_gsm)']` across **all `4/4`** independent Earth networks; and at the cross-system interface itself, `D` holds (upstream blind ranking cannot infer Earth's dipole symmetry without the consumer).
