# Proposal: 6-Pulse Interior Read + Coherent Row-Phased Transport

**Date:** 2026-12-15  
**Source:** Distilled from `openai/gpt-6.3-astra` analysis in `conformance/unify/ASTRA_GEOMETRY_NOTE_2026-12-15.md`.  
**Status:** Screening proposal (cheap exact-algebra tests before any kernel fork or GPU run).

---

## 1. The Geometric Diagnosis

Four open debts—the `3.6e-5` near-massless well at $(\pi,\pi,\pi)$ on HAND-9's uniform 15-hop kept reader, rank-1 family locking (`OneClass.lean`), zero quark mixing (`KeptMixing.lean`), and neutrino row collapse on the beat (`BEAT_ROWS.md`)—stem from two structural causes:

1. **Palindrome self-cancellation inside the frame:** At $k = (\pi,\pi,\pi)$, the 5-hop palindrome `x/2, y/2, z, y/2, x/2` toggles the read axis $n = (1,1,1)/\sqrt{3}$ through $(n_X, n_Z, n_Z, n_X, n)$ with $n_X + n_Y + n_Z = -n$. For any frame-repeated hop weights $w = (w_1,w_2,w_3,w_4,w_5)$ summing to 1, the normalized first-order coupling at $(\pi,\pi,\pi)$ is:
   $$\eta_{111} = \frac{4 w_5 - 1}{3}$$
   Exact cancellation sits at $w_5 = 1/4$. HAND-9's uniform schedule ($w_5 = 1/5$) sits right beside it at $\eta_{111} = -1/15$, suppressing its own gap at $(\pi,\pi,\pi)$ and leaving $\ln(1/3.6\times 10^{-5}) \approx 10.2$ in light's loop.
2. **Commuting scalar accumulation across copies and beats:** A kept reader that only sums a scalar angle $\sum \theta_s$ along one commuting axis cannot escape the Abelian copy algebra ($[H_u, T] = [H_d, T] = 0 \implies V_{\text{mix}} = I$) and cannot break rank 1 without unequal exposures.

---

## 2. The Three-Part Proposal

1. **6-Pulse Reflection-Symmetric Interior Read (zero new parameters):**
   - Drop the frame-end read ($w_5 = 0$) and read twice per frame symmetrically inside the palindrome:
     $$w_A = \left(\tfrac{1}{2}, 0, 0, \tfrac{1}{2}, 0\right) \quad \text{(after hop 1 and before hop 5, }\theta = \tfrac{\pi}{24}\text{ per read)}$$
   - Test the central interior pair beside it:
     $$w_B = \left(0, \tfrac{1}{2}, \tfrac{1}{2}, 0, 0\right) \quad \text{(around the middle full hop, }\theta = \tfrac{\pi}{24}\text{ per read)}$$
   - Both preserve one kept reader, exact $6 \times \pi/24 = \pi/4$ one-bit stacking at $k=0$, cyclic axis treatment, and within-frame reflection symmetry, while raising $|\eta_{111}|$ fivefold from $1/15$ to $1/3$.
2. **Coherent 3-Phase Row Coupling:**
   - Couple the single coherent reader to the 3 sublattice rows along $(1,1,1)$ via the native 3-copy row clock $Z_3 = \operatorname{diag}(1, \omega, \omega^2)$, $D_\phi = \operatorname{diag}(\cos\phi, \cos(\phi + 2\pi/3), \cos(\phi + 4\pi/3))$, which satisfies $Z_3 T = \omega T Z_3$ (non-commuting with copy translation $T$).
3. **Orientation Transport Across Beats:**
   - Carry the reader's internal orientation across beats so consecutive beats (down at $t$, up at $t+1$) do not reduce to the same effective operator ($[H_u, H_d] \neq 0$). Keep the 3-frame clock index explicit ($\mathcal{U}$) to test whether the neutrino `33.361` ratio is spectral or frame-conditioned.

---

## 3. Pre-Registered Screening Tests & Falsifiers

### Test 1 — Exact Finite-Angle Corner Gaps & 36-Node Survey (on CIRISHolon's exact `kept_leak` / `kept_nodes` algebra)
Evaluate $w_{\text{frame}} = (0,0,0,0,1)$, $w_{\text{unif}} = (1,1,1,1,1)/5$ (HAND-9), $w_A = (\frac{1}{2},0,0,\frac{1}{2},0)$, and $w_B = (0,\frac{1}{2},\frac{1}{2},0,0)$ at $\lambda = 1$ ($\sum \theta = \pi/4$ per beat):
- **Check 1a:** Exact leak / node mass at all 8 cube corners $\{0,\pi\}^3$ and all 36 beat nodes (10 orbits), plus a $48^3$ zero-set scan.
- **Check 1b:** Origin quadratic form $M_{ab}$ (single-start anisotropy vs 3-start mean isotropy).
- **Falsifier:** If both $w_A$ and $w_B$ leave the minimum non-origin corner/node gap $\le 3.6 \times 10^{-5}$, or introduce a new zero away from $k = 0$, the uniform-hop cancellation is not the controlling obstruction.

### Test 2 — Period-3 Folded Scanline & Copy-Commutator Screen
Build the exact finite-dimensional period-3 folded walk+reader beat $\mathcal{B}(k)$ (`12×12` fixed-direction, `108×108` rotating $x\to y\to z$) with coherent row-phased coupling $D_\phi$:
- **Check 2a:** Track the 8 corners $\{0,\pi\}^3$ as read strength increases from $0$ to $\pi/4$ (does $k=0$ stay protected while the 7 corners gap?).
- **Check 2b:** Check the copy-algebra witnesses ($\det H_s$, $\|[H_s, T]\|_F$, $\|[H_u, H_d]\|_F$, $\operatorname{Im}\det[H_u, H_d]$) for non-commuting beat transport vs repeating beat.
- **Falsifier:** If a repeating period-3 scanline gives $[H_u, H_d] = 0$ or fails to gap the 7 corners while protecting $k=0$, record it as closed.
