# DARWIN-1 / SELECT-1-REDUNDANCY — Pre-Registration Freeze (COMMIT 1 ONLY — NOT YET RUN)

*Date frozen: 2026-11-29 (revised after unprimed adversarial falsifiability audit). No data for the unread carrier has been downloaded or inspected, and no script below has been executed. Any post-hoc change to a metric, threshold, fragment split, or kill invalidates the run (`LESSONS.md`).*

---

## 1. Scientific Question & Staked Conjecture

`holon-closure::removable` scores a candidate sector $S$ as **carried** when removing $S$ from a consumer's dictionary increases held-out prediction error (measuring **unique information**). By contrast, **Quantum Darwinism** (Zurek 2003, *Rev. Mod. Phys.* 75, 715; Blume-Kohout & Zurek 2006, *PRA* 73, 062310) defines objectivity by **redundant recording** ($R_\delta \ge 2$ disjoint consumer fragments can each independently recover $S$).

**Staked Conjecture (NOT a finding until tested):**
1. Keeping **both** gates (`Unique` via `removable` and `Redundant` via $R_\delta$) separates genuinely distinct regimes in a $2 \times 2$ table rather than collapsing to one gate.
2. In classical multi-sensor networks, synoptic/propagating modes (`PRES`, `WVHT`) exhibit $R_\delta \ge 2$ across disjoint spatial stations (and fall into `(Unique=NO, Redundant=YES)` when evaluated in a multi-station dictionary), whereas local turbulent gustiness (`GST_res`) exhibits $R_\delta < 2$ even if it carries local predictive power for a lagged dynamical target.
*(Note: Part C below uses unread 2024 NOAA buoy files, though the qualitative spatial correlation length of `PRES` vs `GST_res` is known meteorology; passing Part C therefore tests whether the **joint `(Unique, Redundant)` operational instrument** populates both disagreement cells cleanly on real noisy data without seasonal confounding — NOT a claim of discovering meteorology.)*

---

## 2. Exact Operational Definitions (All Free Choices Fixed Here)

### 2.1 Preprocessing & De-Seasonalization (Eliminating Annual-Cycle Confounding)
- All buoy series are transformed to **24-hour differences** $\Delta_{24} X(t) = X(t) - X(t - 24\text{ h})$ before splitting, standardizing, or fitting. This removes both diurnal and annual seasonal cycles so circular-shift nulls cannot be driven artificially negative by summer-vs-winter anti-correlation.
- **Timestamp alignment & missing-data rule (fixed):** Bin each station's observations to the nearest whole UTC hour (tolerance `±15 min`, taking the observation closest to `:00`). Restrict to the **4 core variables** (`PRES`, `WVHT`, `WSPD`, `GST`) present on all 4 stations; drop any UTC hour where any of the 4 stations has an NDBC missing-value sentinel (`99/999/9999`) in those 4 variables. Require $T_{\min} \ge 2{,}000$ aligned hours after 24 h differencing; if $T < 2{,}000$, abort and report `DATA-INSUFFICIENT` (no station substitution).

### 2.2 Disjoint Fragment Partition
- **Part A (QVM Clifford-tree referee):** Disjoint leaf subtrees of fixed size $m \in \{1, 2, 4, 8\}$ qubits on a binary tree of depth $D = 4$ ($N_{\text{leaves}} = 16$, `1` system qubit $S$ entangled at the root).
- **Part C (NOAA NDBC 2024 Atlantic buoy network):** Each physically separate moored station (`41008`, `41009`, `41010`, `41047`, separated by 50–350 km) is **one disjoint fragment** ($M = 4$). Fragment $F_j(t)$ is the 4-vector `Δ24[PRES, WVHT, WSPD, GST]` at station $j$ (using all 4 variables of station $j$, never mixing stations).

### 2.3 Per-Fragment Recovery $r(F_j \to S)$ & Null-Anchored Threshold $\tau = 1 - \delta$
- **Chronological split:** First 60% of aligned timestamps = train; final 40% = held-out test. Z-score every column using train mean/std only.
- **Model:** Ridge regression ($\lambda = 10^{-3}$) trained on $(F_j^{\text{train}}, S^{\text{train}})$, evaluated on test:
  $$r(F_j \to S) = 1 - \frac{\mathrm{MSE}_{\text{test}}(F_j \to S)}{\mathrm{Var}_{\text{test}}(S)}$$
- **Circular-shift null floor (per sector, zero train/test leakage):** For each sector $S$ and fragment $F_j$, generate `200` evenly spaced circular shifts $\Delta \in [0.15 T_{\text{tr}}, 0.85 T_{\text{tr}}]$ of $S^{\text{train}}$ and independently of $S^{\text{test}}$, **re-fit** ridge ($\lambda = 10^{-3}$) on each shifted train pair, and evaluate on the shifted test pair. Let $r_{\text{null}, 99}(S)$ be the 99th percentile across all `200 × 3` (shift × fragment) null evaluations for sector $S$.
- **Fixed recovery threshold (additive margin, bounded strictly below 1):**
  $$\tau(S) = \max\big(0.20,\; \max(0, r_{\text{null}, 99}(S)) + 0.15\big)$$
  *(Explicitly acknowledges `0.20` and `+0.15` as frozen design constants anchored above the measured null floor; if $\tau(S) \ge 0.95$, flag `NULL-FLOOR-COLLAPSE` and abort rather than passing trivially.)*
- **Redundancy count $R_\delta(S)$:** Number of disjoint non-self fragments $F_j$ with $r(F_j \to S) \ge \tau(S)$. Passes `Redundant` iff **$R_\delta(S) \ge 2$**.

### 2.4 Companion `Unique` Gate (`removable`, Same Sector $S$, Strictly Lagged $\Delta t = +1\text{ h}$)
- To avoid $\Delta t = 0$ algebraic tautologies and candidate-switching, `Unique` is ALWAYS evaluated on a **lagged $\Delta t = +1\text{ h}$** target for the **exact same candidate sector $S$**:
  - **Multi-station synoptic consumer (for `PRES` and `WVHT` at `41009`):** Predict target $y(t + 1\text{ h}) = \Delta_{24} X(41010, t + 1\text{ h})$ from the 3 non-self stations $\{41008, 41009, 41047\}$ at time $t$ (excluding `41010`'s own history so autocorrelation cannot trivialize the test). Drop candidate $S = \Delta_{24} X(41009, t)$ and measure $\Delta R^2_{\text{test}}(S) = R^2_{\text{full}} - R^2_{\text{no } S}$.
  - **Local dynamical consumer (for `GST_res` at `41009`):** Predict lagged next-hour gust change $y(t + 1\text{ h}) = \Delta_{24}\text{GST}(41009, t + 1\text{ h})$ from local `41009` predictors `Δ24[WSPD, PRES, WVHT, GST_res]` at time $t$. Drop $S = \Delta_{24}\text{GST\_res}(41009, t)$ and measure $\Delta R^2_{\text{test}}(S)$.
- **Null floor for `Unique`:** Circularly shift candidate column $S$ (200 shifts, train and test shifted independently, re-fitting ridge each time) to obtain $\Delta R^2_{\text{null}, 99}(S)$. Passes `Unique` iff:
  $$\Delta R^2_{\text{test}}(S) \ge \max\big(0.02,\; \max(0, \Delta R^2_{\text{null}, 99}(S)) + 0.02\big)$$

---

## 3. Pre-Registered Experiments & Kill Conditions

### Part A — QVM Referee Act (`DARWIN-QVM-1`, Referee ONLY)
- **Setup:** Depth-$D=4$ binary Clifford tree ($16$ leaves, `1` system qubit $S$ initialized in $|+\rangle$ and CNOT-coupled to root), `200` fixed-seed trials (`seed = 20261129`).
  - *Broadcasting (Darwinism) circuit:* CNOT tree copying $Z_S$ down every branch (plus local single-qubit Cliffords on leaves).
  - *Scrambling (Encoding) circuit:* Uniform random 2-qubit Cliffords at every tree edge.
- **Exact tableau mutual information:** Let $T_A$ be the $n \times 2|A|$ binary submatrix of the full stabilizer tableau restricted to the Pauli columns on subsystem $A$; von Neumann entropy is $S(A) = \mathrm{rank}_{\mathbb{F}_2}(T_A) - |A|$ (exact integer arithmetic), and $I(S : F) = S(S) + S(F) - S(SF)$.
- **Companion `removable` on stabilizer fragments:** $\Delta I(F_j) = I(S : E) - I(S : E \setminus F_j)$ (unique information of fragment $F_j$ given the rest of the environment $E \setminus F_j$).
- **Referee pass criterion:** Broadcasting regime yields $I(S:F_j) = 1$ for disjoint size-1 leaves ($R_\delta = 16$) while $\Delta I(F_j) = 0$ (`Unique=NO, Redundant=YES`); scrambling regime yields $I(S:F_j) = 0$ ($R_\delta = 0$) for size-2 leaves while $I(S:E) = 2$.
- **Explicit limitation:** Stabilizer $I(S:F) \in \{0, 1, 2\}$ is quantized; **this referee act does NOT calibrate $\delta$ for classical continuous sectors**.

### Part B — On-Disk 6 Sectors (Deferred to Separate Addendum)
- All 6 sectors already on disk have been read, so they can only **kill** (never confirm) the rule. Because strictly conserved quantities have $\mathrm{Var}_{\text{test}}(S) = 0$ (making $1 - \mathrm{MSE}/\mathrm{Var}$ undefined), freezing Part B requires naming exact on-disk file paths and non-constant local-flux/profile observables in a dedicated addendum *before* running Part B.

### Part C — Unread 2024 NOAA Buoy Network (`DARWIN-BUOY-2024`)
- **Source (NEVER downloaded or inspected prior to this commit):** `https://www.ndbc.noaa.gov/data/historical/stdmet/{41008,41009,41010,41047}h2024.txt.gz`.
- **Frozen predictions on all 4 tested sectors (candidate $S$ at station `41009`):**
  1. `Δ24 PRES(41009)`: **`Redundant = YES` ($R_\delta \ge 2$)** AND **`Unique = NO`** on `41010(t+1h)` (because `41008` and `41047` redundantly carry synoptic pressure) → **`(Unique=NO, Redundant=YES)`**.
  2. `Δ24 WVHT(41009)`: **`Redundant = YES` ($R_\delta \ge 2$)** AND **`Unique = YES`** on `41010(t+1h)` (closest shelf neighbor carries unique swell timing/amplitude) → **`(Unique=YES, Redundant=YES)`**.
  3. `Δ24 GST_res(41009)`: **`Redundant = NO` ($R_\delta = 0$)** AND **`Unique = YES`** on lagged `Δ24 GST(41009, t+1h)` (local gustiness persists at 1 h lag) → **`(Unique=YES, Redundant=NO)`**.
  4. **Circular-shift plant `Δ24 PRES_shift(41009)`** (fixed shift $\Delta = \lfloor 0.37 T \rfloor$ applied independently to train and test): **`Redundant = NO` ($R_\delta = 0$)** AND **`Unique = NO`** → **`(Unique=NO, Redundant=NO)`**.
- **Explicit Kills:**
  - If `PRES` fails $R_\delta \ge 2$, OR `WVHT` fails $R_\delta \ge 2$, OR `GST_res` scores $R_\delta \ge 2$, OR `PRES_shift` scores $R_\delta \ge 1$ or `Unique = YES`, **the corresponding stake FAILS (reported verbatim, zero post-hoc adjustments)**.
  - If neither disagreement cell (`(NO, YES)` or `(YES, NO)`) is populated, the claim that keeping both gates adds information beyond `removable` alone is **KILLED**.

---

## 4. `STAB-ALIGN` Kernel Pricing Addendum (Literature & Cost Check Only — No Kernel Built)

- **Exact BBCCGH (2019, `arXiv:1808.00128`) condition:** $|\psi\rangle$ is stabilizer-aligned iff $\langle\psi|\Pi_{\mathcal{S}}|\psi\rangle \le 2^{k/2} F(\psi)$ for every stabilizer projector $\Pi_{\mathcal{S}}$ of rank $2^k$ ($k \in \{0, \dots, n\}$, corresponding to $r = n - k$ independent stabilizer generators).
- **Exact total stabilizer projector counts summed over generator counts $r = 1..n$:**
  - `n = 4`: `1.504 × 10⁵` (`< 1 ms`)
  - `n = 5`: `2.156 × 10⁷` (`< 0.05 s`)
  - `n = 6`: `7.454 × 10⁹` (`~0.5 s/state` on 1× RTX 4090 with FWHT over $2^r$ sign bits)
  - `n = 7`: `6.330 × 10¹²` (`~1–2 min/state` on 1× RTX 4090 with FWHT)
  - `n = 8`: `1.332 × 10¹⁶` (peak at generator count $r = 6$: `7.52 × 10¹⁵` — **exceeds 1× RTX 4090 without a proved real-projector reduction**)
  - `n = 9`: `6.993 × 10¹⁹` (peak at generator count $r = 6$: `3.13 × 10¹⁹` — **infeasible by naive all-code enumeration**)
- **Decision:** Do NOT build a `STAB-ALIGN` kernel yet. Exhaustive all-code alignment fits directly on 1× RTX 4090 only through **`n = 7`**; reaching `n = 8` or `n = 9` (`349` Brier–Langevin cubic orbits) requires first proving whether real stabilizer projectors suffice for real $|f\rangle$.
