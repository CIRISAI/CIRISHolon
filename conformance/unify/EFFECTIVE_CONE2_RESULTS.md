# EFFECTIVE-CONE-2: Results (Volume Convergence $L = 6, 9, 12$ on `PAIR_B`)

**Date:** 2026-12-15  
**Stake:** `conformance/unify/EFFECTIVE_CONE2_STAKE.md` (frozen `804e5720`).  
**Instrument:** Exact 24×24 Weinstein–Aronszajn secular determinant solver (`run_ec2_secular.py`, runtime `33.79 s`; mathematically identical to the full $4L^3 \times 4L^3$ periodic 2-walker Floquet operator, replacing stalled Arnoldi at $L = 9, 12$).  
**Staked Outcome:**
- **Neutral ($Q = 0$):** **`FINITE-VOLUME-DRIFT`** (all gates GREEN; even volumes $L = 6, 12$ round to `0.107%` $\to$ **`0.056%`** while $c_{\text{eff}}$ drifts `0.7546` $\to$ `0.8285`; odd volume $L = 9$ shifts to `1.629` / `3.749%` because $(\pi,\pi,\pi)$ is absent from odd momentum grids).
- **Charged ($Q = -1/3$):** **`NOT-READ`** at $L = 9, 12$ (`G-EC2-2` step-stability RED at `3.07e-2` and `1.73e-1` due to $1/L^3$ dilute single-contact pole crowding).

---

## 1. Gates & Planted Faults

- **G-EC2-0 (exact secular vs dense $L = 6$):** **GREEN** — $w_0 = -0.0557652715$ vs dense `-0.05576527` (`diff = 1.49e-9`, `min_sv = 5.32e-12`).
- **P-EC2-0 (wrong hop order, Frame 0 $\times 3$):** **CONVICTED** — $w_0 = -0.07522215$, `diff = 1.95e-2` (`> 1e-2`).
- **G-EC2-1 ($x/y/z$ axis isotropy `< 1e-8`):** **GREEN** on all 6 points (`1.52e-12` to `3.26e-11`).
- **G-EC2-2 (step stability `< 2e-2`):** **GREEN** on neutral ($Q=0$) at $L = 6, 9, 12$; **RED** on charged ($Q=-1/3$) at $L = 9, 12$.

---

## 2. Staked Table (`PAIR_B`, $\theta = \pi/24$, $G_{\text{loc}} = P_{\text{singlet}} + Q_w (A_n \otimes A_n)$)

| Channel & Volume | `dim` | $w_0$ (`min_sv`) | $\epsilon_1$ | $a$ | $b$ | `xyz_aniso` (`G-EC2-1`) | `diag_dev` | `stab` (`G-EC2-2`) | $c_{\text{eff}} = \sqrt{|2 w_0 a|}$ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Neutral ($Q=0$), $L = 6$** | 864 | `-0.05576527` (`2.8e-11`) | `5.00e-4` | `-5.1050` | `+0.0027` | `3.26e-11` | **`0.107%`** | `2.06e-3` (GREEN) | `0.7546` |
| **Neutral ($Q=0$), $L = 9$** | 2,916 | `-0.02452637` (`1.1e-8`) | `3.31e-4` | `-54.1015` | `+1.0143` | `1.05e-11` | `3.749%` | `5.61e-3` (GREEN) | `1.6291` |
| **Neutral ($Q=0$), $L = 12$** | 6,912 | `-0.02214845` (`2.6e-9`) | `3.15e-4` | `-15.4958` | `+0.0043` | `1.81e-11` | **`0.056%`** | `2.70e-3` (GREEN) | `0.8285` |
| **Charged ($Q=-1/3$), $L = 6$ (ground singlet)** | 864 | `-0.07440289` (`1.9e-9`) | `5.00e-4` | `-3.8865` | `+0.0011` | `1.43e-9` | **`0.059%`** | `9.39e-4` (GREEN) | `0.7605` |
| **Charged ($Q=-1/3$), $L = 6$ (sibling pole)** | 864 | `-0.07401613` (`6.1e-9`) | `5.76e-4` | `-3.4085` | `-0.0016` | `2.46e-11` | **`0.096%`** | `9.26e-4` (GREEN) | `0.7103` |
| **Charged ($Q=-1/3$), $L = 9$** | 2,916 | `-0.03541967` (`4.4e-9`) | `3.98e-4` | `-28.8097` | `-0.2538` | `1.52e-12` | `1.762%` | `3.07e-2` (RED) | `1.4286` |
| **Charged ($Q=-1/3$), $L = 12$** | 6,912 | `-0.02976328` (`9.9e-10`) | `3.65e-4` | `-35.1940` | `-4.0944` | `3.70e-12` | `23.268%` | `1.73e-1` (RED) | `1.4474` |

---

## 3. Physics Verdict

1. **Even-volume spherical convergence confirmed on neutral `PAIR_B`:** doubling the lattice from $L = 6$ to $L = 12$ (`dim = 864` $\to$ `6,912`) cuts the diagonal cone deviation in half from **`0.107%` to `0.056%`** (99.944% spherical, $b = +0.0043$ vs $a = -15.496$).
2. **Even vs. odd lattice parity:** $L = 9$ omits the Brillouin-zone corners $(\pi,\pi,\pi)$ from the discrete momentum grid $q = 2\pi n / L$, shifting the bound-state spectrum and curvature. Volume extrapolations of the relational cone must stay on even $L$ ($L = 6, 12, 18, \dots$).
3. **Why a single 2-walker contact dilutes with $L$:** with only 2 walkers in a volume $L^3$, the contact probability scales as $1/L^3$, shrinking $|w_0|$ toward the continuum threshold and crowding adjacent poles (`-0.02976` vs `-0.02893` at $L=12$, $Q=-1/3$). A volume-independent $c_{\text{eff}}$ requires **finite density** (constant walker density $\rho = N/L^3$, matching `FinalThree.finite_density_scale` and `RELATIONAL-RETURN-ALGEBRA-1`), not a dilute 2-body pair in empty volume.
