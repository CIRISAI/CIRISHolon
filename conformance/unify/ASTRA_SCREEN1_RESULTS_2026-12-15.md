# Banked Screening Results: 6-Pulse Interior Read & Copy-Commutator Check

**Date:** 2026-12-15  
**Proposal:** `conformance/unify/ASTRA_PROPOSAL_2026-12-15.md`  
**Full Astra note:** `conformance/unify/ASTRA_GEOMETRY_NOTE_2026-12-15.md`  
**Status:** Banked screening check (not a staked kernel read; no score row moves).

---

## Test 1 — Exact 36-Node Quaternion Leak & $48^3$ Zero-Set Scan ($\lambda = 1$, start 0)

Evaluated on CIRISHolon's exact `kept_nodes.mjs` quaternion operator (`sum(theta) = pi/4` per beat):

| Schedule | Frame weights $w$ | Origin | $(\pi,\pi,\pi)$ gap | Min gap (35 other nodes) | Extra zeros ($48^3$) | Start-0 anisotropy | 3-start mean $M_{aa}$ |
|---|---|---:|---:|---:|---:|---:|---:|
| `END` | `(0, 0, 0, 0, 1)` | `1.54e-33` | `1.23e-32` | `3.08e-33` at $(\pi,\pi,0)$ | 7 corners | `0.000%` | `4.976068` |
| `STEP` (HAND-9) | `(1/5, 1/5, 1/5, 1/5, 1/5)` | `0` | `3.6036e-5` | `3.6036e-5` at $(\pi,\pi,\pi)$ | `0` | `0.217%` | `4.885859` |
| `PAIR_A` | `(1/2, 0, 0, 1/2, 0)` | `0` | **`5.0808e-3`** (**141×**) | **`1.0050e-3`** at $(\pi/2)^3-$ (**28×**) | **`0`** | `0.342%` | `4.863805` |
| `PAIR_B` | `(0, 1/2, 1/2, 0, 0)` | `0` | **`5.0808e-3`** (**141×**) | **`1.3221e-3`** at $(\pi/2)^3-$ (**37×**) | **`0`** | `0.338%` | `4.752694` |

- $48^3$ grid minimum away from $k = 0$: `2.61e-5` (`STEP`), `5.05e-5` (`PAIR_A`), `4.37e-5` (`PAIR_B`), all at `(47,47,47)*2pi/48` (nearest grid neighbour of the origin along the soft colour direction).
- **Verdict:** Passes Test 1 cleanly. Removing the frame-end read ($w_5 = 0$) eliminates the $\eta_{111} = (4w_5 - 1)/3$ palindrome self-cancellation, lifting $(\pi,\pi,\pi)$ by **141×** and the worst Brillouin-zone node by **28×–37×** while keeping $k=0$ exact zero and 3-start isotropy exact.

---

## Test 2 — Fixed-Axis Scanline No-Go & Copy-Algebra Screen

- **Test 2a (`12×12` fixed-axis period-3 frame-end scanline):**  
  At $\alpha = 0, 0.5, 1.0$, $\max|\operatorname{eig}(\pi,0,0) - (\operatorname{eig}(0)+\pi)| = 2.22 \times 10^{-15}$. Confirms Astra's exact $S_x$-staggering no-go: a fixed-axis frame-end scanline preserves an exact doubler partner at every strength.
- **Test 2b (3×3 copy-algebra commutator screen):**  
  - Repeating beat ($H_u = H_d$): $\|[H, T]\|_F = 0.636$, mixing witness $\mathcal{I} = 0$ identically.
  - Distinct beat transport (real symmetric): $\mathcal{I} = 0.689$, max off-diagonal $|V_{\text{mix}}| = 0.452$, CP invariant `0`.
  - Distinct beat transport (complex $T$): $\mathcal{I} = 0.710$, $\operatorname{Im}\det[H_u, H_d] = 0.0576$.

---

## What Remains Owed
1. **Top speed:** Check the light-vs-electron price (`kept_prices.mjs` first, then a staked kernel read) on `PAIR_A` / `PAIR_B` vs `STEP`.
2. **Rank-1 & mixing:** Derive (do not insert) the beat-to-beat orientation transport that yields $[H_u, H_d] \neq 0$ from the walk's own dynamics.
3. **Neutrinos on the beat:** Test `PAIR_A` / `PAIR_B` and the 3-frame lifted operator against `BEAT_ROWS.md`.
