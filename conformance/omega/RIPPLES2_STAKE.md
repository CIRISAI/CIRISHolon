# RIPPLES-2 stake: the ladder of ripples a tripling turn gives

Campaigns 122 and 117 (with 55, 134 and step 10's own campaign); follows RIPPLES-1 (frozen on main, #313,
`conformance/omega/RIPPLES1_STAKE.md`: candidate C6, line R and their windows) and its blind review. Drafted 2026-12-08 on
branch `stake/ripples2`. Reviewed once, blind, by a fresh agent (verdict FREEZE AFTER FIXES); its fixes are applied
here in one pass, and the pivot tier it found wrong in RIPPLES-1 is corrected by `RIPPLES1_AMEND1.md`, committed alone
before this file. FROZEN 2026-12-08 by the research lead's session after the one review; committed alone before any code. No walk has been run for this stake and no staked read has been computed: no leak `p_j` of the walk, no
closure price `eps_j`, no two-point function of any state. Numbers marked **[arithmetic]** are seconds of
`python3 -I` in the drafter's scratch space, on closed forms, on window shapes and on numbers the record prints; the
instrument recomputes each before any read.

## The question

RIPPLES-1's candidate C6 gives the flat scalar spectrum as a ladder: each tier-`j` block (`3^j` cells on a side)
carries its own fluctuation, and equal variance per tier is equal power per factor of three in `k`. Its blind
review found that the walk supplies the slope (the closure price runs to a fixed point, forced by the cone) but
not the ladder itself: nothing on the walk makes the fluctuation independent per block, and by step 1 no block
wider than `2n` cells can be read by frame `n`. Under H0 (`FIRST_HEAT3_STAKE.md`) every CMB scale is outside the
cone from the first frame to its re-entry, so the ladder had to be in the first frame's state (premise P-LADDER).

Step 10 gives the walk a second way. Its top speed can be turned up. A cone turned up in the first frames closes
over large blocks early, so each tier's block can be read as an outcome once its own cone has closed over it.

**One question, three lines.** What turned history puts the CMB pivot inside the walk's cone (line H)? What ladder of
per-tier ripples does the walk's read give under a tripling turn (premise P-TRIPLE), with what slope, what log-ripple
and what anisotropy (line L)? What does the per-block read give for the amplitude and its tilt (line A)?

**The measured values.** `n_s = 0.9649 +- 0.0042`, so `s_zeta = n_s - 1 = -0.0351 +- 0.0042`;
`A_s = 2.099e-9` (`ln(1e10 A_s) = 3.044`) at `k* = 0.05 Mpc^-1` (Planck 2018 VI, arXiv:1807.06209). Log-periodic
modulation `A_log` at `omega_log = 2 pi / ln 3 = 5.719` (`log10 = 0.757`): Planck 2018 X (arXiv:1807.06211),
Eq. 56, Table 11 and Sect. 7.3, constrains the relative modulation to roughly `0.03` in its summary; the bar this
stake reads against is RIPPLES-1 line R's, the top of Fig. 28's 95 % region at the frequency, **`A_log = 0.0034` at
`log10 omega = 0.757`** (`0.0037` at `0.456`, P-FACTOR `9`), read from the figure at 600 dpi. Two stakes on one
carrier hold one bar.

## The spine, read first (rule 0)

Each theorem is named with its hypotheses and with what this stake constructs to meet them. The stake reads what
the walk does under a turn; it does not test what the spine proves.

- **Step 1, the cone.** `step1_one_cell_per_frame` and `cone_frames`: after `n` frames a site depends only on sites
  within `n` cells on every axis, for every spin rule. Hypotheses: any spin rule `S`, any state. Constructed: the
  record's frame on an `L^3` torus. Consequence used: no read at frame `n` correlates cells more than `2n` apart;
  a tier-`j` block can be read only once a cone of reach `(3^j - 1)/2` has closed over it.
  witness: step1_one_cell_per_frame
  witness: cone_frames
- **The frame's reach.** `span_frame`: one frame spends two half-cells on every axis. `frame_axes_differ`: on one
  frame two axes get two single hops and the third one double hop. Hypotheses: none. Constructed: the frame's
  real-space kernel `A_r(d)` has 18 displacements, `d` in `{-1, 0, 1}^2 x {-1, +1}` cells, the `+-1` on the
  double-hop axis (never `0`). This fixes line L's lower bound `p_j >= 1/6`.
  witness: span_frame
  witness: frame_axes_differ
- **Step 2, the beat.** `frame_turn`: turning the axes one place carries frame `r` to frame `r + 1`. `beat_turn`:
  turning the axes carries the beat to itself with its first frame moved to the end. `beat_axes_alike`: on the beat
  each axis gets four unit hops and one double hop; `span_beat`: six half-cells on every axis. `frame_axes_differ`
  (above): on one frame the axes differ. Hypotheses: none. Constructed: line L's turned frames cycle
  `r = (n - 1) mod 3`, and the leak functional is symmetric under the cyclic turn of the axes, so the fixed point does
  not depend on `j mod 3`; P-FACTOR's derivation (below) reads the beat against the frame.
  witness: frame_turn
  witness: beat_turn
  witness: beat_axes_alike
  witness: span_beat
- **Step 10, the turn.** `step10_speed_limit_is_a_setting`: the front of any walk is its total hop; a beat turned
  `d` half-cells further on an axis has front `6 + d`. `whole_hop_front`: a beat whose hops total `N_h` half-cells
  has front exactly `N_h` per beat, for any list of whole hops. `m_tick_slab_bulk`: in a slab run `m` plain steps
  per outside tick, a site at distance at least `|m| z + 2 z` from both walls moves exactly `m` steps, for every
  integer `m`. Hypotheses: whole hops; for the slab, `0 <= z <= b - a` and the stated wall distance. Constructed:
  line L's isotropic whole-hop turn (every hop of frame `n` multiplied by `3^(n-1)`, an odd whole number, so every
  position stays on whole cells); line H's turned region, whose width the wall distance bounds (P-SPREAD below).
  witness: step10_speed_limit_is_a_setting
  witness: whole_hop_front
  witness: m_tick_slab_bulk
- **The mover.** `run_mover`: under the spin rule whose every value rides forward, a walk carries every value exactly
  its total hop. Hypothesis: the mover rule. Constructed: gate G-MOVER's known answer.
  witness: run_mover
- **Step 7, the band.** `frameCos`: on a wave of fixed momentum the frame turns by a phase whose cosine is
  `cos k1 cos k2 cos k3`; `speed_bound` and `speed_eq_one_iff` (`OffsetWalk.lean`): the group speed is at most one,
  equal to one exactly where two momenta are multiples of `pi`. Hypotheses: a wave of fixed momentum;
  `(cos k1 cos k2 cos k3)^2 != 1`. Constructed: gate G-KERNEL checks the kernel `A_r(d)` against the frame's
  momentum form `U(q) = sum_d A_r(d) e^(-i q . d)` at 64 momenta; the turned frame is `U(3^(n-1) q)`.
  witness: frameCos
  witness: speed_bound

## What the frozen RIPPLES-1 fixes, carried here

- **The Pauli cap, proved.** `Ripples.lean`: `pauli_cap_every_k` (every occupation in `[0, 1]`, weights totalling at
  most `W` at every `k`: the connected power is at most `W` at every `k`, white noise at most) and `delta_sq_cap`
  (`Delta^2 <= k^3 W / (2 pi^2)`). Hypotheses: a quasi-free fermion state, occupations in `[0, 1]`, nonnegative
  overlap weights. At the pivot the cap is `1.3e-81` for the count and at most `1e-74` for the energy over the
  walk's thermal state, against `A_s = 2.1e-9` (RIPPLES-1); at the corrected pivot (`RIPPLES1_AMEND1.md`) `4.8e-84`
  and `2.5e-77`. Constructed here: nothing; line L does not read a
  density of a Gaussian state, so the cap does not reach it.
  witness: pauli_cap_every_k
  witness: delta_sq_cap
- **The mixture split, proved.** `mixture_split` (the law of total variance for a finite mixture: each component's
  own variance plus the spread of the means) and `spread_nonneg`. Hypotheses: weights nonnegative and summing to one.
  Constructed here: the mixture over the read's outcomes, weights `p_j` and `1 - p_j` per block; line L's ladder lives
  entirely in the spread of the means, the term the cap does not reach.
  witness: mixture_split
  witness: spread_nonneg
- **The fixed point.** `eps_j -> eps_infinity + O(3^-j)` is forced by the cone (`frameCos`, `cone_frames`). Line L
  derives the same statement for its own price `p_j`, with a bound (below).
- **P-LADDER is the crux.** Line L moves it onto two named premises: P-GRID (the tier grids, one walker per block,
  laid at the first frame) and P-TRIPLE (the tripling turn). The outcomes' randomness and their read frames are the
  walk's; their independence between blocks and tiers is P-GRID's.
- **Causality.** A causal tier read is possible only from the frame its cone closes; a seed laid at horizon entry
  carries the `k^4` tail of Abbott and Traschen. Under P-TRIPLE every tier's closing frame is its own index `j`.
- **The ripple (line R).** RIPPLES-1 stakes four windows, `|W(x)|^2` with `x = k b`, against `0.0034`: W-SHARP `0.281`,
  W-GAUSS `0.184`, W-POISSON `0.0265` EXCLUDED; W-ROOT `5.3e-4` ALLOWED (P-FACTOR `3`); every window EXCLUDED at
  P-FACTOR `9`. Line L reads the same four, with its definitions, plus a fifth, the top-hat in `|k|`. The anisotropy is
  RIPPLES-1's `g_4`, read as A-CUBIC with no outside bound (no published `L = 4` bound was found).
- **P-FACTOR = 3, derived from the beat** (`RIPPLES1_AMEND1.md`). A tier step of `f^j` frames gives the three axes
  the same hops only on whole beats: `frame_axes_differ`, with `frame_turn` for two frames (they give double hops to
  two axes and none to the third), against `beat_axes_alike`, `span_beat` and `beat_turn`. So an isotropic tier needs
  `3 | f^j`, that is `3 | f`: the factor is `3`, `6`, `9`, and so on, and `3` is the smallest. The sky decides among
  them. `A_1 = 2 |Gamma((3 + i omega)/beta)| / Gamma(3/beta)` falls strictly as `omega` rises for every `beta`
  (`|Gamma(x + i y)|^2 = Gamma(x)^2 prod_(n >= 0) (1 + y^2/(x + n)^2)^(-1)`), the top-hat's `6/sqrt(9 + omega^2)` too,
  and W-SHARP's quadrature is monotone on `1 <= omega <= 5.72` **[arithmetic]**; a larger factor is a smaller
  `omega = 2 pi / ln f`, so a larger ripple. Factor `6` (`omega = 3.507`, `log10 0.545`, Fig. 28's 95 % top `0.0029`
  read as RIPPLES-1 reads it): W-SHARP `0.481`, W-GAUSS `0.657`, W-POISSON `0.280`, W-ROOT `0.0498`, W-TOPHAT `1.30`,
  every window excluded, W-ROOT `17` times over. Every multiple of `3` from `6` to `534` (the factors whose `omega` lies
  in Planck's prior, `omega >= 1`) is excluded for every staked window, factor `6` the closest **[arithmetic, Fig. 28
  read column by column]**. **The beat forces the factor into the multiples of `3`; `3` is the smallest; the sky's
  log-oscillation bound allows only `3`, with a window as broad as W-ROOT.** A factor above `535` puts its period
  outside Planck's prior; its read against the spectrum's shape over the observed range is owed. In line L the factor
  is P-TRIPLE's, and the frame forces it to `3` on its own (below).

The pivot's tier is `log_3 K1 = 56.86` (`a = 1`) and `56.28` (`a = 3.53`), from `1/k*` (line H); the frozen RIPPLES-1
printed `55.2` and `54.0` from `2 pi / k*`, corrected by `RIPPLES1_AMEND1.md`, which changes no branch of RIPPLES-1.

## Line H: the horizon a turned start needs

### The pivot in cells, from the record

`k*/T_g,0 = 5.2855e-27` (`FIRST_HEAT3_STAKE.md`, the number from H0), `T(1) = M_Pl / sqrt(2 h a)`, `h = 25.1067`,
and `g*s = 228.75` held from the first frame to decoupling, so `k_phys(1) = 5.2855e-27 T(1)`. The pivot's comoving
width in cells of the first frame, `K1 = 1 / k_phys(1)` over the cell width `a`, is **[arithmetic]**

| width | `1/k*` at frame 1 | in cells, `K1` | `2 pi / k*` in cells | `ln K1` | `log2 K1` | `log3 K1` |
|---|---|---|---|---|---|---|
| `a = 1` | `1.3407e27` Planck lengths | `1.3407e27` | `8.424e27` | `62.46` | `90.12` | `56.86` |
| `a = 3.53` | `2.519e27` Planck lengths | `7.136e26` | `4.484e27` | `61.83` | `89.21` | `56.28` |

The record's "wavelength `1.3e27` Planck lengths" (`FIRST_HEAT2_RESULTS_PART2.md`) is `1/k*` at `a = 1`; the full
wavelength is `2 pi` times it. The criterion staked here is the standard one, a mode is inside the cone when the
cone's comoving reach is at least `1/k`. The whole observed sky is the stricter row: the comoving distance to last
scattering, `chi_* = 13,873` Mpc (`r_*/theta_*` from Planck 2018 VI's `r_* = 144.43` Mpc and `100 theta_* =
1.04109`), is `693.6` times `1/k*`, so `K_sky = 9.300e29` cells (`a = 1`) and `4.950e29` (`a = 3.53`)
**[arithmetic]**.

### The reach of a turned history

Regime: H0 (`FIRST_HEAT3_STAKE.md`): the radiation era runs from the first frame, cells keep a fixed physical size
(D-TAU), the scale factor goes as `sqrt(n)`, and the turn does not change H0's expansion in frames (the walk
carries no metric; the turn is a property of the step). The record holds no frame before the first. A turned
history is a top speed `1 + lambda(n)` cells per frame for frames `n = 1 .. M`, then one cell per frame. A
distance of `c` physical cells at frame `n` is `c / sqrt(n)` cells of the first frame, so the comoving reach is

`X(M) = sum_(n=1..M) (1 + lambda(n)) / sqrt(n)`, and the pivot is inside the cone when `X(M) >= K1`.

**Derived.**

1. **The unturned walk covers the pivot only at its re-entry.** With `lambda = 0`, `X(M) = 2 sqrt(M) - 1.460 + ...`
   reaches `K1` at `M = 4.49e53` frames (`a = 1`) and `1.27e53` (`a = 3.53`) **[arithmetic]**: that is the frame at
   which the Hubble radius, `2n` physical cells or `2 sqrt(n)` comoving, reaches the pivot. Without a turn the pivot
   is never inside the cone while it is outside the Hubble radius: FIRST-HEAT-2's route (iv), restated. Regime: H0's
   `g*` held from the first frame; FIRST-HEAT-3's re-entry temperature `5.444` eV with the real `g*` gives `1.0e53`
   (`a = 1`) through `T(n)`.
2. **The minimum turned history.** Every frame weights its extra reach by `1/sqrt(n) <= 1`, so the extra hops
   `sum lambda(n)` are fewest when all of them are spent in the first frame:
   **`lambda(1) = K1 - 1 = 1.34e27` (`a = 1`) and `7.14e26` (`a = 3.53`).** The turn the walk must reach in a single
   first frame is of order `1e27`. Held from the first frame over `M` frames, `lambda = K1 / X_0(M) - 1` with
   `X_0(M) = sum n^(-1/2)` **[arithmetic]**:

   | `M` | `lambda`, `a = 1` | `lambda`, `a = 3.53` |
   |---|---|---|
   | `1` | `1.341e27` | `7.136e26` |
   | `3` (one beat) | `5.869e26` | `3.124e26` |
   | `91` | `7.587e25` | `4.038e25` |
   | `5,206` | `9.385e24` | `4.995e24` |
   | `1e10` | `6.703e21` | `3.568e21` |
   | `1e40` | `6.703e6` | `3.568e6` |

3. **What a single turned frame costs.** `m_tick_slab_bulk` carries a site `m` steps per tick only at distance
   `|m| z + 2 z` from both walls: the region turned by `m` must be wider than `2(m + 2)` hops. A first frame turned by
   `1.34e27` needs a turned region already `2.7e27` cells wide at the first frame, whose Hubble length is two cells.
   The turn's own uniformity over that region is a correlation across the pivot at frame 1, which step 1 forbids any
   process of the walk to make by frame 1. **A single turned frame moves the horizon problem into the turn.**
4. **P-SPREAD, the turn carried by the walk.** Named premise, in two parts: the turn is set by a process of the walk,
   so its region grows each frame by at most the turned front it carries; and a region carries a front no larger than
   its half-width. The second part is the premise's, not a theorem's: `m_tick_slab_bulk` gives a sufficient wall
   distance for a bulk site to move `m` steps, and `m_tick_slab_perm` holds for every integer `m` at any width `>= z`,
   so nothing on the record forbids a larger `m` in a narrow slab. In units: `m_n` is the front in physical cells per
   frame and `W_n` the region's half-width in comoving cells of the first frame, so `m_n / sqrt(n) <= W_n` and
   `W_(n+1) <= W_n + m_n / sqrt(n) <= 2 W_n`; at the first frame `W_1 <= 1` cell (half the first frame's Hubble
   length). So the reach after `M` frames is at most `2^M` cells, and
   **the minimum turned history a local process can give is `M >= log2 K1`: 91 frames (`a = 1`), 90 (`a = 3.53`); 100
   and 99 for the whole sky** **[arithmetic]**. The turn doubles each frame and its last frame carries about half the
   reach: `lambda(91) ~ (K1/2) sqrt(91) = 6.4e27` physical cells per frame (`a = 1`; `3.4e27` at `a = 3.53`), inside
   P-SPREAD's cap `2^90 sqrt(91) = 1.18e28`. The history ends with the turn switched off; step 10's record says a
   switch spread over three beats (nine frames) reflects no wave. That is about wave reflection; what the switch does
   to a perturbation's amplitude is P-SURVIVE (line A).
5. **The e-fold count.** The cone must grow by `e^62.46` (`a = 1`) over the first frame's reach. Inflation books the
   same horizon ratio as expansion: the pivot leaves the horizon `55.9` e-folds before the bath under FIRST-HEAT-2's
   textbook history. Here the growth is in the cone, not in the scale factor; the scale factor grows by `sqrt(91) =
   9.5` over the turned epoch.

**The record's turns.** Read on the walk: whole-hop fronts of `7/6`, `5/3`, `2` and `3` cells per frame and a smooth
local turn moving the bulk at `1 + lambda` for `lambda = 0.0125` to `0.05` (DRIFT-2, line arm,
`DRIFT2_RESULTS_LINE.md` on `omega/drift2-run`); every pattern inside a turned region covers `0.09` to `0.67` of
light's speed more per unit of turn (step 10). The largest read top speed is `3`. Held from the first frame it
covers the pivot at frame `4.99e52` (`a = 1`), one ninth of the unturned frame, when the pivot is within a factor `3`
of the Hubble radius **[arithmetic]**: horizon entry by another name, not a superhorizon correlation. Proved on the
record for every whole number: `whole_hop_front` (any hop list) and `m_tick_slab_bulk` (every integer `m`). So the
record's constructions carry turns of any whole size, and the turn the pivot needs, `1.34e27` in one frame or a
doubling over 91 frames, is a whole number of hops in each frame. **What the record does not hold is the local
process that sets it:** a process of the walk that doubles its own turn and its own region every frame for 91 frames
and then switches off. That process is step 10's own campaign ("find the process inside the walk, local to one
place, that turns it").

**Against the varying-speed-of-light literature.** Moffat (Int. J. Mod. Phys. D 2, 351 (1993), gr-qc/9211020): a
superluminary phase before a critical time solves the horizon and flatness problems. Albrecht and Magueijo (Phys.
Rev. D 59, 043516 (1999), astro-ph/9811018): the matter content of the standard big bang, radiation at early times,
with light's speed decelerating from a very large value to its present one, as a solution of the horizon, flatness
and cosmological constant problems. Their Sect. III, eq. (2), sizes the drop for the horizon,
`log10(c-/c+) >> 32 - (1/2) log10 z_eq + ...`, "more than 30 orders of magnitude". **CONVERGENT FINDING with
Albrecht and Magueijo on the size:** line H's sky row needs a reach of `K_sky = 9.3e29` first-frame cells
(`log10 = 29.97`, `a = 1`), credited to them. Barrow (Phys. Rev. D 59, 043515 (1999), astro-ph/9811022): power laws
`c proportional to a^n`; his Sect. 4.2 gives the horizon condition `2 >= 2n + 3 gamma`, "identical to that for the
solution of the flatness problem", which is eq. (18), `n <= -1`, in the radiation era (eq. (19), `n <= -1/2`, for
dust). The walk's form of the condition: with `c proportional to R^n` in H0's radiation era (`dt proportional to
R dR`), the comoving reach is proportional to `integral R^n dR`, carried by the earliest frames when `n < -1` and
shared equally per e-fold at `n = -1`. **CONVERGENT FINDING with Barrow's horizon condition, Sect. 4.2 and eq. (18),
`n <= -1`**, credited to him. **CONVERGENT FINDING with Moffat and with Albrecht and Magueijo**: a top speed far above
one in the first frames, ending at a switch, solves the horizon problem with the matter content unchanged. Albrecht
and Magueijo's Sect. VII, eq. (21), also finds that a sharp drop in light's speed suppresses fluctuations by
`c+/c-`, and their abstract says the scenario "most easily produce[s] extreme homogeneity", with perturbations from
the earlier epoch needing "a rather careful design of `c(t)`". Line A names what that asks of the ladder: P-SURVIVE. Where the walk differs: the walk has a first
frame, so the reach is a finite sum and the size of the turn is a number (`1.34e27`); under P-SPREAD the turn rises
through the epoch and then falls, where the published histories fall throughout. On flatness: H0's slice is flat
(D-TAU, RIPPLES-1's P-FLAT), so line H carries no flatness requirement.

### Gate for line H

- **G-H1, the arithmetic.** From the record's `k*/T_g,0 = 5.2855e-27`, `h = 25.1067`, `a`: `K1 = 1.3407e27` and
  `7.136e26` to four figures; the unturned cover frame `4.49e53`, `1.27e53`; the table of item 2; `log2 K1` and the
  frame counts `91`, `90`, `100`, `99`; the cover frame at top speed `3`, `4.99e52`; all to the printed figures. It
  exhibits the doubling history frame by frame (`lambda(n)`, `W_n`, the reach, and `m_tick_slab_bulk`'s wall distance
  `|m| z + 2 z` against the region's width at every frame), so REACHABLE rests on a printed history.
  *Plant:* `K1` computed with `sqrt(a)` in the numerator (Planck lengths read as cells) gives `2.519e27` cells at
  `a = 3.53` against `7.136e26`; sector: the `a = 3.53` column, nonzero in every row. The plant FAILS if G-H1 stays
  green.

### Branch for line H, exactly one, the first that applies

| branch | condition |
|---|---|
| **H-RED** | G-H1 or its plant fails |
| **REACHABLE-BY-THE-RECORD** | a top speed of at most `3` cells per frame, the largest the record has read, puts the pivot inside the cone within `M_P = ceil(log2 K1)` frames (`91` at `a = 1`, `90` at `a = 3.53`), the shortest turned epoch a local process can give (item 4) |
| **REACHABLE** | the required turn exceeds `3`, and a history of whole-hop frames whose turned region obeys `m_tick_slab_bulk`'s wall distance under P-SPREAD covers the pivot at a frame `M` below the unturned cover frame (`4.49e53` at `a = 1`, `1.27e53` at `a = 3.53`); the local process that sets that history is owed to step 10's campaign |
| **NOT-REACHABLE** | no such history covers the pivot before its unturned cover frame |

The edge `M_P` is derived under P-SPREAD in item 4: no process obeying it puts the pivot inside the cone sooner, so
"before the radiation era" is read as "within the shortest turned epoch". At the record's largest speed the reach in
`M_P` frames is `3 X_0(91) = 53.0` cells (`a = 1`) **[arithmetic]**, against `K1 = 1.34e27`. Line H is a derivation
recorded as a branch: the arithmetic on this page already rules REACHABLE-BY-THE-RECORD out and exhibits the history
REACHABLE asks for; G-H1 checks it.

**Predicted: REACHABLE**, at both widths: the first-frame turn is `1.34e27` (`a = 1`) and `7.14e26` (`a = 3.53`);
the local history is at least 91 (90) frames of doubling, ending near `6.4e27` (`3.4e27`) cells per frame; the
record's read turns cover the pivot only within a factor three of the Hubble radius. The reason: the record proves
whole-hop turns of every size, and no read turn comes within twenty-six orders of the size needed.

## Line L: the ladder the tripling turn gives, read at causal frames, on a carrier the engine runs

### The premises and the read, named

- **P-TRIPLE.** The turn is a factor `3` per frame, set uniformly over the box from frame 1 (the carrier below). Line
  H's item 3 calls a turn set uniformly over a region at frame 1 the horizon problem moved into the turn, and item 4
  (P-SPREAD) caps a turn carried by the walk at doubling its reach each frame; the tripling turn's reach,
  `R_(n+1) = 3 R_n + 1`, exceeds that from `n = 2`. So P-TRIPLE is a premise, not a process the record gives: line L
  reads what the walk's read gives under it. The fixed point below is proved on P-TRIPLE.
- **P-GRID.** At the first frame the tier-`j` grid has one offset per tier, drawn uniformly per realisation and shared
  by every block in the universe, and each tier-`j` block holds exactly one walker of its own. A count of exactly one
  across `3^j` cells at frame 1 is a correlation across the block: P-GRID is the residue of RIPPLES-1's P-LADDER, laid
  at the first frame. Offset averaging (M-HOMOG) homogenises the ensemble, not a realisation.
- **P-READ.** Each block's walker is loaded uniformly over the block's cells with its spin unpolarised (the state
  `(1/|B|) sum_(x in B) |x><x| (x) I/2`). At the frame the turned cone closes over the block, the walker is read once:
  inside the block, or not. The outcome `o_(j,B)` is 1 for "not inside", with probability `p_j`, **the block's leak**,
  the part of the tier's view its own block does not carry. The outcomes are independent between blocks and tiers
  because P-GRID gives each block its own walker; that independence is P-GRID's, not read. What is causal is each
  outcome's randomness and its read frame: each depends only on the walk inside the block's closed cone.
- **P-SIZE.** One outcome shifts the block's curvature by one size `u`, the same at every tier:
  `zeta(x) = u sum_j sum_B (o_(j,B) - p_j) w_j(x - x_B)`, with `w_j` the tier's window (below). The per-tier variance
  increment is `sigma_j^2 = u^2 p_j (1 - p_j)`. This is RIPPLES-1's P-PRICE in the form of a two-outcome read (the
  form the review named, C6-S1); `p_j` takes the place of `eps_j`.

What line L reads: `p_j` from the walk, then the ladder those outcomes give, under the windows, in the box.

**What line L does not read.** The doubling history P-SPREAD allows is not the history on which line L's fixed point
is proved. Under a doubling turn with blocks of `3^j`, the ratio `3^j / 2^(f_j)` wanders with the fractional part of
`j log2 3`, so `p_j` has no fixed point; the digits are no longer a unique representation, interference returns, and
the `(3/2) 3^-j` bound does not carry over (the blind review's finding). The ladder on that history is the next stake,
RIPPLES-3, owed.

### The carrier

- **Box.** A torus of `L^3` cells, `L = 3^J`, `J = 5` (`L = 243`) and `J = 6` (`L = 729`); tiers `j = 1 .. J - 1`
  carry blocks; tier `J` is the box's zero mode.
- **The turned first epoch: the tripling turn.** Frame `n` (`n = 1, 2, ...`) is the record's frame `r = (n - 1) mod 3`
  with every hop multiplied by `3^(n-1)` (isotropic whole hops, `U(3^(n-1) q)` in momentum). By `whole_hop_front` its
  front is `3^(n-1)` cells, so the reach after `n` frames is `(3^n - 1)/2`, exactly the half-side of a tier-`n`
  block. **Tier `j` closes at frame `j`; the whole box closes at frame `J`: 5 frames (`J = 5`), 6 frames (`J = 6`).**
- **The factor `3`, forced by the frame.** One frame moves a walker by `-1`, `0` or `+1` cell on each axis
  (`span_frame`: two half-cells per axis), three digit values. A per-frame factor `f` gives every displacement one
  string (no interference) only for `f >= 3`, and a reach equal to the tier block's half-side,
  `sum_(n <= j) f^(n-1) = (f^j - 1)/2`, only for `f = 3`. So P-TRIPLE's factor is the frame's own, and it is the
  beat's smallest multiple of `3`.
- **Per frame, not per beat.** Under P-TRIPLE tier `j` closes at frame `j`, mid-beat when `3` does not divide `j`, and
  on that frame the walker's law differs between axes (`frame_axes_differ`). The read does not see it: `p_j = 1 -
  E[prod_i (1 - |X_i|)]` is symmetric in the three axes and the frame-`r` law is the frame-`0` law turned
  (`frame_turn`), so every tier's leak has the same law at every orientation (derived item 1 below). The mid-beat
  anisotropy is in where a leaked walker goes, and P-SIZE lays nothing there (the clause that excludes compensation),
  so it does not reach the ladder. A turn scaled per beat that closes every tier on a beat boundary has a per-beat
  factor of `6` or `7` (the tier closes at the beat's third frame only for those two; `3` per beat closes it at the
  beat's first frame, and `8` and above leave it open) **[arithmetic]**. The sky excludes both for every staked window:
  factor `6` as above, factor `7` (`omega = 3.229`, `log10 0.509`, 95 % top `0.0028`) with W-ROOT at `0.0815`. P-TRIPLE
  stays per frame.
- **The digits.** In frame `n` a walker moves by `3^(n-1) d_n` with `d_n` one of the frame's 18 one-cell
  displacements, so after `j` frames the displacement is `D_j = sum_(n=1..j) 3^(n-1) d_n`, a balanced-ternary number
  on each axis. Its amplitude is the ordered product `A_(r_j)(d_j) ... A_(r_1)(d_1)` of the frame's `2 x 2` kernels,
  and its probability, spin traced from `I/2`, is `Tr[E_(d_j) ... E_(d_1)(I/2)]` with `E_d(rho) = A(d) rho A(d)^dagger`.
  A balanced-ternary representation with digits in `{-1, 0, 1}` is unique, so each displacement `D_j` has exactly one
  string: no two strings interfere, and the tripling removes interference in position. The axis turn of
  `frame_turn` acts on the spin by a unitary `V`, which leaves `Tr[ ... (I/2)]` unchanged. So `p_j` is the
  decoherent sum below with no cross terms, exactly.
  The support after `j` frames is the self-similar set of the 18 maps `x -> (x + d)/3` (Hutchinson's fixed set).
- **The leak, exactly.** With `x` uniform in the block and `X = D_j / 3^j` (`|X_i| < 1/2`, so nothing clips),
  `p_j = 1 - E[ prod_i (1 - |X_i|) ]`. No box enters: `p_j` is a finite sum over `18^j` digit strings
  (`1.9e6` at `j = 5`).

### Derived before any run: the fixed point, with a bound

1. **Unital.** `sum_d A(d) A(d)^dagger = 1` (the frame is unitary at every `q`), so `sum_d E_d(I/2) = I/2`: summing
   out the lower digits leaves the top digits' law exactly that of a fresh start. The law of the top `r` digits does
   not depend on `j`, except through the frame orientation, and `frame_turn` with the cube's symmetry under turning
   the axes removes that.
2. **The fixed point.** `X_j` and the infinite-digit `X` differ by the bottom tail, at most `3^-j / 2` per axis, and
   `prod_i (1 - |x_i|)` moves by at most the sum of the moves of its coordinates. So
   **`|p_j - p_infinity| <= (3/2) 3^-j`**, forced by the tripling cone, unitality and the cube's symmetry. This is the
   review's `eps_j -> eps_infinity + O(3^-j)` for line L's own price, with its constant. Coupling `X_(j+1)` with `X_j`
   on their shared top `j` digits, they differ by one bottom digit, at most `3^-(j+1)` per axis:
   **`|p_(j+1) - p_j| <= 3^-j`**.
3. **Bounds on the price.** The top digit's double-hop axis moves `|D| >= (3^(j-1) + 1)/2`, so `|X| > 1/6` on that axis
   (`frame_axes_differ`): `p_j >= 1/6`. `|X_i| < 1/2` on every axis: `p_j < 7/8`. So `q_j = p_j (1 - p_j) >= 7/64 =
   0.1094` at every tier.
4. **The slope.** `s_j = -log_3(sigma_(j+1)^2 / sigma_j^2) = -log_3(q_(j+1)/q_j)` with
   `q_(j+1) - q_j = (p_(j+1) - p_j)(1 - p_j - p_(j+1))` and `|1 - p_j - p_(j+1)| <= 3/4` on `[1/6, 7/8]`, so
   `|q_(j+1) - q_j| <= (3/4) 3^-j` and **`|s_j| <= -log_3(1 - (48/7) 3^-j)`**: `0.267` at `j = 3`, `0.0805` at `j = 4`,
   `0.0261` at `j = 5`, and `4.7e-27` (`a = 1`) and `8.7e-27` (`a = 3.53`) at the pivot's tier **[arithmetic]**. The
   ladder's slope at the pivot is zero to twenty-six places, forced. What the run reads is the slope at the carrier's
   tiers, that it obeys the bound, and whether its fall is geometric or carries a `1/j` term (the transfer below).

### The windows, and what each gives

The windows are RIPPLES-1 line R's, `|W(x)|^2` as a function of `x = k b`, `b = 3^j` the tier's block side (the
same carrier language), plus one. With them the offset-averaged ensemble spectrum is
`P(k) = u^2 N_W sum_j p_j (1 - p_j) b^3 |W(k b)|^2`, `N_W` the one constant per window that gives every tier the
point variance `sigma_j^2`, and `Delta^2(k) = k^3 P(k) / (2 pi^2)`.

- **W-SHARP, P-READ's own window:** `prod_i sinc^2(x n_i / 2)`, offset- and angle-averaged; on the lattice
  `prod_i sin^2(k_i b/2) / (b^2 sin^2(k_i/2))`. P-READ reads "inside the block", a cube, so this is the window the
  read names.
- **P-WINDOW, the four others**, each a named premise that the outcome is laid on the field through another shape:
  **W-GAUSS** `exp(-x^2)`; **W-POISSON** `exp(-x)`; **W-ROOT** `exp(-x^(1/2))`; **W-TOPHAT** (this stake's fifth, a
  spherical top-hat in momentum) `1` for `x < (6 pi^2)^(1/3) = 3.898`, else `0`.

**The ripple, derived.** For a long ladder with `sigma_j^2 = sigma^2 3^(-s j)`, `Delta^2(k) = k^s G(ln k)` with `G`
periodic of period `ln 3` (Poisson summation in `ln k`). Its first harmonic, the Planck template's `A_log` at
`omega_log = 2 pi / ln 3 = 5.719`, is `A_1 = 2 |M(omega)| / M(0)` with `M` the Mellin transform of
`x^(3-s) <|W(x)|^2>`. For `exp(-x^beta)`, `M(omega) = (1/beta) Gamma((3 - s + i omega)/beta)` exactly; for W-TOPHAT,
`A_1 = 2 (3 - s) / sqrt((3 - s)^2 + omega^2)`; W-SHARP by quadrature. A rescaled window changes the phase only. At
`s = 0` **[arithmetic]**: W-SHARP `0.281` (RIPPLES-1's quadrature over `2e4` directions; the drafter's `48 x 48` rule
gives `0.285`), W-GAUSS `0.1839`, W-POISSON `0.02645`, W-ROOT `5.302e-4`, W-TOPHAT `0.9290`. Inside the FLAT edge
(`|s| <= 0.0435`) W-ROOT runs from `4.93e-4` to `5.70e-4`; it reaches the bar only at `s = -1.5` (`0.0038`).
W-POISSON stays above the bar for every built `s` (`0.0041` at `s = +1.5`).

**Why W-ROOT passes and the others do not.** `A_1` is the Fourier transform, at `omega = 5.72`, of the window's
profile in `t = ln x`, `x^3 |W|^2`. For a profile Gaussian in `t` of width `w`, `A_1 = 2 exp(-omega^2 w^2 / 2)`,
below `0.0034` for `w >= 0.624` (and below the `0.03` summary for `w >= 0.507`, the figure this draft first printed).
The `exp(-x^beta)` profiles have curvature width `1/sqrt(3 beta)`: `0.408` (W-GAUSS), `0.577` (W-POISSON), `0.816`
(W-ROOT). Against `0.624` that orders them as Planck does: W-GAUSS and W-POISSON narrower, excluded; W-ROOT wider,
allowed. It is the same condition, broad in `ln k` against the period `ln 3`, to the extent a profile is Gaussian in
`t`. The values are not the same: the `exp(-x^beta)` profiles have an exponential tail in `t` whose transform falls
as `exp(-pi omega / (2 beta))`, slower than a Gaussian's, so the log-Gaussian form underestimates `A_1` by `3.1`
(W-POISSON, `0.0086` against `0.0265`) and `14` (W-ROOT, `3.7e-5` against `5.3e-4`) **[arithmetic]**. Neither
computation is wrong; the draft's "only if a window Gaussian in `ln k` is `0.507` wide" was a statement about
log-Gaussian profiles at the `0.03` summary and is replaced by this paragraph. The staked numbers are the exact Mellin
values.

**The anisotropy.** RIPPLES-1's cubic coefficient `g_4 = (3/2) (Delta^2_(100) - Delta^2_(111)) / Delta^2_mean` over one
period. Isotropic windows give `g_4 = 0` exactly. W-SHARP along an axis falls only as `1/k^2` in one factor, so the
top tier dominates there (the review's C6-M1); its `g_4` is read and printed, against no outside bound.

**On the carrier**, `J = 6`, tiers `1 .. 5`, read over one period `k l_3` from `1` to `3` (`k` from `1/27` to `1/9`
per cell), 64 points uniform in `ln k`, the cube angle-averaged by a `32 x 32` midpoint rule over the octant in
`(cos theta, phi)` **[arithmetic, continuum forms]**:

| window | `A_1` long ladder (`s = 0`), decides | against `0.0034` | `A_1` carrier (`s = 0`), printed | field slope over the period (`s = 0`) | planted `s = 0.5`: carrier slope, `A_1` | `g_4` |
|---|---|---|---|---|---|---|
| W-SHARP | `0.281` | `83` times over | `0.278` | `0.054` (top tier along the axes) | `0.520`, `0.121` | `3.04` |
| W-GAUSS | `0.1839` | `54` times over | `0.1849` | `-0.003` | `0.491`, `0.062` | `0` exactly |
| W-POISSON | `0.02645` | `7.8` times over | `0.0266` | `-0.001` | `0.497`, `0.164` | `0` exactly |
| W-ROOT | `5.30e-4` | `6.4` times under | `0.397` (truncated) | `1.17` (truncated) | `1.29`, `0.43` (truncated) | `0` exactly |
| W-TOPHAT | `0.9290` | `273` times over | `0.929` | `0.000` | `0.500`, `0.732` | `0` exactly |

**The carrier does not resolve W-ROOT.** Its profile `x^3 exp(-x^(1/2))` peaks at `x = 36`, three tiers and more above
the read period, with a tail over several more; the carrier's five tiers stop at `x = 9` there, so its period sees
the rising side only and rings at the top tier. The ripple is therefore decided on the long ladder, a property of the
window at the pivot's transferred slope `s_*` (closed forms in the Gamma function, quadrature for W-SHARP); no ripple
branch flips within `|s| <= 0.169` **[arithmetic]**. The carrier's values
are printed as checks of the lane against the referee, deciding nothing. The slope is decided on the per-tier
increments, which do not depend on the window.

### The causality control

The same box, the same `J` frames, no turn. The unturned cone closes over tier `j` at frame `(3^j - 1)/2`, so within
`J = 6` frames only tiers `1` and `2` close (`(3^2 - 1)/2 = 4 <= 6 < 13`). Tiers `3` to `5` are unread: their
variance is zero. **The control's `sigma_1` and `sigma_2`, staked:** `sigma_j^2 = p_j^ctl (1 - p_j^ctl)` with
`p_1^ctl` the read at frame `1` (one unturned frame is the turned frame `1`, so `p_1^ctl = p_1`) and `p_2^ctl` the read
at frame `4`. With unit hops, distinct strings reach the same displacement, so `p_2^ctl` is the coherent sum: the
four-frame kernel `A^(4)(D) = sum` over strings of the ordered products, and `p_2^ctl` from
`Tr[A^(4)(D) (I/2) A^(4)(D)^dagger]`, task D-1b, not the decoherent digit formula. Within the read period the field
is the white tail of tiers `1` and `2`. Each tier's term grows over the period by at least its own single-tier factor,
so the field's slope is at least the smallest single-tier slope, for every `sigma_1, sigma_2 >= 0` not both zero:
`2.19` (W-GAUSS, tier 2 alone), `2.39` (W-POISSON), `2.62` (W-ROOT), `2.9` (W-SHARP), `3.000` (W-TOPHAT)
**[arithmetic]**; at `sigma_1^2 / sigma_2^2` from `0.1` to `10` the printed ranges are `2.93` to `2.95` (W-SHARP),
`2.20` to `2.46`, `2.40` to `2.54`, `2.62` to `2.67` and `3.000`. Every window sits above the NOT-BUILT edge `1.5`,
whatever the reads. The control's outcome is not a conserved count, so its tail is white (`s = +3`, `beta = 0`),
not the `k^4` (`s = +7`) of a conserving rearrangement. The control is decided by the read-frame rule: it tests the
instrument (G-CONE plant (a) and G-CAUSAL's EXACT zero convict any bypass), not the walk.

**Conservation, both ways.** The outcome escapes the conserving `k^4` tail because P-SIZE lays it on its own block and
deposits nothing where the walker lands. If the outcome's `zeta` were tied to energy the walker carries away (P-CLOCK's
lagging clock read as a transfer), conservation inside the turned cone would give a compensated window, `W(0) = 0`:
the ladder stays flat, and its ripple and the control's tail change. **P-SIZE excludes compensation**, stated here as
part of the premise. Lyth, Malik and Sasaki's conservation of `zeta`, cited for the `delta N` form, assumes separate
universes beyond the Hubble radius; a cone turned past the Hubble radius breaks that assumption, so line A carries it
as part of P-SURVIVE. In RIPPLES-1's slab language a white
field (`beta = 0`) has slab variance growing as `R^(1 - beta) = R` for `R` above the largest closed block; the lane
prints the control's slab variances at `R = 27, 81, 243` in that form. A flat ladder has `P proportional to k^-3`
(`beta = -3`), outside the range `beta > -1` of the smooth-window law: its block variance grows by `sigma^2` per tier,
`Var_j = sigma^2 (J - j)`, the logarithmic growth of a scale-invariant field.

### Readouts

- `p_j`, `j = 1 .. 5`, from the digit sum (exact, fixed order).
- `sigma_j^2 = p_j (1 - p_j)` (`u = 1` on the carrier) and the per-tier slopes `s_1` to `s_4`; `s_4`, the pair
  `(4, 5)`, printed as the carrier's transient against its forced bound `0.0805`.
- **The transferred slope `s_*`**, the slope at the pivot's tier, read as RIPPLES-1 line T reads C6 (the form staked
  here, before any read): if `|s_4| <= |s_3| / 2` the fall is geometric (the forced ratio `1/3` against a `1/j` term's
  `3/4`; the cell edge `1/2`), and `s_*` is the forced bound, `0` to `8.7e-27`; otherwise a `1/j` term,
  `s_* = 4 s_4 / j*` with `j* = 56.86` (`a = 1`) and `56.28` (`a = 3.53`), printed at both.
- Per window: `A_1` on the long ladder at `s_*` (decides line L(W)); `A_1`, the field slope and `g_4` on the carrier's
  period from the exact ensemble spectrum (printed).
- `J = 6` decides; `p_j` does not depend on the box, so `J = 5` repeats every slope read and checks the fields.
- The realised fields: `R = 64` realisations per `J`, every outcome drawn from a counter-based generator keyed by
  `(realisation, tier, block)`; per tier the frequency of `o = 1`.

### Gates (run before any read; a red gate means no staked read is taken)

- **G-KERNEL.** The frame kernel `A_r(d)`, `r = 0, 1, 2`, reproduces `U(q)` at 64 momenta per orientation to `1e-14`;
  `sum_d A A^dagger = 1` and `sum_d A^dagger A = 1` to `1e-14`; the kernel has 18 displacements and none with a zero
  on the double-hop axis, EXACT; the turn carries the kernel, `A_(r+1)(turn d) = V A_r(d) V^dagger` for the spin
  unitary `V` of `frame_turn`, to `1e-14`. *Plant:* one sub-step's hop sign flipped; sector: the axis of that sub-step, where
  `U(q)` is nonzero in its off-diagonal part at every `q` with `q_a != 0`. The plant FAILS if G-KERNEL stays green.
- **G-MOVER, a known leak.** Under the mover rule the displacement is `(3^j - 1)/2` on every axis and
  `p_j = 1 - ((3^j + 1)/(2 x 3^j))^3`: `19/27 = 0.703704`, `0.828532`, `0.860590`, `0.870313`, `0.873450` for
  `j = 1 .. 5`, tending to `7/8` **[arithmetic]**; the digit lane reproduces each to `1e-12`. *Plant:* the overlap
  taken as `(l - |D_i| + 1)/l`; sector: every tier, where the mover's displacement is nonzero in every axis. The plant
  FAILS if G-MOVER stays green.
- **G-CONE, causality.** Every tier-`j` read is taken at a frame `f` with `(3^f - 1)/2 >= (3^j - 1)/2`, EXACT; a walker
  started at a block's centre has weight exactly `0.0` beyond the block at frame `j` (whole hops have a hard cone,
  DRIFT-2's G-CONE); every outcome key is unique, EXACT. *Plant (a), a read before its cone closes:* tier 3 read at
  frame 2. *Plant (b), a planted acausal correlation:* two tier-1 blocks `100` cells apart given one key. Sector: tiers
  1 and 3, nonzero in variance there (`p_j >= 1/6`). Each plant FAILS if G-CONE stays green.
- **G-BOUND, the forced bounds.** `1/6 <= p_j <= 7/8`, `|p_(j+1) - p_j| <= 3^-j` and `|s_j| <= -log_3(1 - (48/7) 3^-j)`
  (`0.0805` at `j = 4`), each with `1e-12` slack. *Plant:* the turn removed (multiplier `1` in every frame), so the
  displacement after `j` frames is at most `j` per axis and `p_j <= 1 - (1 - j/3^j)^3`: `0.141` at `j = 4` and
  `0.060` at `j = 5`, below `1/6` whatever the kernel; sector: tiers 4 and 5, nonzero there. The plant FAILS if
  G-BOUND stays green.
- **G-DRAW, the outcomes.** Per tier and `J`, the frequency of `o = 1` over all draws lies within `5` standard errors
  `5 sqrt(p_j (1 - p_j) / n_j)` of `p_j` (a false alarm below `6e-7` per tier). *Plant:* tier 1 drawn with
  probability `p_1 / 2`; the shift is at least `1/12` (`p_1 >= 1/6`) against `5` standard errors below `5e-4`
  (`n_1 >= 3.4e7` draws); sector: tier 1, nonzero in variance. The plant FAILS if G-DRAW stays green.
- **G-LADDER, a planted ladder.** `sigma_j^2 = 3^(-s_pl j)`, `s_pl` in `{0, 0.5}`, through the same readouts: the
  per-tier slopes read `s_pl` to `1e-12`; the instrument's field readouts equal the referee's exact evaluation to
  `1e-10`, and the referee's equal the printed table to `2e-3` (the lattice block against the continuum form,
  `k^2/24 <= 5e-4` per axis at `k = 1/9`, and the direction rule). *Plant:* tier 3's window given side `3^4`;
  sector: tier 3, nonzero there. The plant FAILS if G-LADDER stays green.
- **G-WIN, the windows' ripple.** On a long flat ladder (tiers `-40` to `40`, continuum forms, 64 points over one
  period) the instrument's `A_1` equals the Gamma-function closed forms `0.1839` (W-GAUSS), `0.02645` (W-POISSON) and
  `5.302e-4` (W-ROOT) to `1e-4` relative, W-TOPHAT's `0.9290` to `1e-3` (its jump against the 64-point rule: `4e-4`
  in the drafter's arithmetic), and W-SHARP the value of RIPPLES-1's task C-7 to `1e-4` absolute: C-7's trapezoid
  truncates `ln x` at `10`, where W-SHARP's angle-averaged profile falls as `e^(-t)`, a tail of `e^-10 = 4.5e-5`,
  doubled for the two harmonics (the lower cut at `-6` costs `e^-18`). *Plant:* the factor `k^3`
  replaced by `k^2`, which moves W-GAUSS's first harmonic to `2 sqrt((pi omega/2)/sinh(pi omega/2)) = 0.095`; sector:
  every window, nonzero there. The plant FAILS if G-WIN stays green.
- **G-ISO, the anisotropy.** W-GAUSS, W-POISSON, W-ROOT, W-TOPHAT: `g_4 = 0` to `1e-12`; W-SHARP: the referee's value to
  `1e-10` and the printed `3.04` to `0.03`. *Plant:* W-GAUSS evaluated on the `l1` norm of `k`; sector: off-axis
  momenta, nonzero there. The plant FAILS if G-ISO stays green.
- **G-CAUSAL, the control.** The untouched box: tiers `3` to `5` carry exactly zero variance, EXACT; the field's
  `Delta^2` at the period's two ends equals its closed form from tiers `1` and `2` alone to `1e-10` relative; that
  closed form's slope is above the NOT-BUILT edge `1.5` for every window (at least `2.19`, whatever `sigma_1`,
  `sigma_2`). *Plant:* tier 3 read at frame `6` in the control, where its unturned cone (13 frames) has not closed,
  with `sigma_3^2 = p_3^ctl (1 - p_3^ctl)` from the coherent six-frame kernel (task D-1b). `0 < p_3^ctl < 1`: a
  walker at a tier-3 block's edge cell leaves in one frame, and one at the centre cannot leave in six (at most `6` cells
  per axis against a half-side of `13.5`), so the variance is nonzero and the EXACT zero turns red. At equal `sigma`
  it raises `Delta^2` at the period's lower end by `11.7` (W-GAUSS), `14.3` (W-POISSON), `17.9` (W-ROOT), `27.0`
  (W-TOPHAT) times, and moves W-SHARP's slope from `2.93` to `2.39` **[arithmetic]**; sector: tier 3, nonzero in
  variance. The plant FAILS if G-CAUSAL stays green.
- **G-BIT, the device.** EXACT: the lane on the GPU equals the referee in every bit on the pins: the digit sums for
  `j = 1 .. 4` in full, the first `2^10` strings of `j = 5`, the ensemble spectrum at 64 momenta per window, the first
  `2^10` draws of each tier. *Plant:* one pair of the fixed-order sum at `j = 3` reordered; sector: the pins.
  The plant FAILS if G-BIT stays green.

### The kernel tier: a new lane

No tier on the record enumerates a walker's digit strings under a turn or builds a ladder field: S1X lane M carries
one momentum per record (`engine/kernel/SPEC_S1X.md` on `kernel/spec-s1x`), and RIPPLES-1 names lane C, the
correlator lane, for two-point functions of Gaussian states. **This stake names S1X lane D, the digit lane,** bound
by an amendment to SPEC_S1X committed alone before its first build step: hand-written WebAssembly, the same lane
native on the GPU bit for bit, a Rust referee in `holon-unify`. Its tasks:

- D-1: the frame kernel `A_r(d)` from the five sub-steps of `walk3.rs` (32 paths onto 18 displacements), with lane M
  function 1's `U(q)` as its check (G-KERNEL); the mover rule's kernel beside it (G-MOVER).
- D-1b: the control's coherent unturned kernels `A^(4)` and `A^(6)` (the amplitude sum over strings to each
  displacement), and `p_1^ctl`, `p_2^ctl`, `p_3^ctl` from them.
- D-2: per tier `j`, the `18^j` digit strings in a fixed order: the `2 x 2` product, its weight
  `Tr[E ... (I/2)]`, the displacement, `prod_i (1 - |X_i|)`, the fixed-order pairwise sum, `p_j`.
- D-3: the ensemble spectrum per window (five) at the read period's 64 momenta and at the control's, the carrier's
  readouts and `g_4`; the long-ladder harmonics through RIPPLES-1's task C-7 (lane C), one implementation for both
  stakes, with W-TOPHAT added to its window list.
- D-4: the realised fields: a counter-based generator keyed by `(realisation, tier, block)`, the outcomes, the
  per-tier frequencies, the key-uniqueness and read-frame checks (G-CONE, G-DRAW).
- D-5: the device lane, the referee, the pins, through the scheduler the record uses:
  `grace-sched run --owner holon --kind "ripples2 <task>" --priority low -- cargo run --release -p holon-unify --example <name> -- <arg>`,
  the device through the same scheduler, one at a time.

Host: slopes, harmonics, bars and branches in Rust, fed the lane's outputs as bits.

### Bars, derived

- Gate bars are rounding of fixed-order sums (`1e-12`, `1e-14` on `2 x 2` products of unit norm), the closed forms
  (`1e-10`), the stated quadrature and lattice differences (`2e-3`, `1e-3`, `0.02`), and a 5-sigma draw bar.
- **NOT-BUILT edge, `s_4 = 1.5`:** the midpoint between the ladder's forced `0` and the control's white `+3`. It is
  one-sided, so a strongly red `s_4` counts as built. With green gates it cannot fire: G-BOUND holds `|s_4| <= 0.0805`
  and `q_j >= 7/64`, and a violation turns G-BOUND red first.
- **FLAT edge, `|s_*| = 0.0435`:** the measured tilt's size plus Planck's two sigma (`0.0351 + 2 x 0.0042`), applied
  at the pivot's tier, where the measured tilt lives. With green gates `|s_*| <= 4 x 0.0805 / 56.28 = 5.7e-3`, so
  BUILT-TILTED cannot fire either; line L's open reads are `p_j`, the fall's form (geometric or `1/j`) and the printed
  values.
- **The harmonic edge, `|s_4| / |s_3| = 1/2`:** between the forced geometric ratio `1/3` and a `1/j` term's `3/4`,
  RIPPLES-1 line T's cell edge.
- **RIPPLED edge, `A_1 = 0.0034`:** the top of Fig. 28's 95 % region at `log10 omega = 0.757`, RIPPLES-1 line R's
  bar (R-ALLOWED), one bar for both stakes on one carrier. The tripling turn fixes the factor at `3`, so the P-FACTOR
  `9` bar (`0.0037` at `0.456`) does not enter. Planck's `0.03` is the section's summary figure and decides nothing
  here.

### Branches for line L: one line per window, exactly one branch per line, the first that applies

Line L is split by window: five lines, L(W-SHARP), the read's own, and L(W-GAUSS), L(W-POISSON), L(W-ROOT),
L(W-TOPHAT) under P-WINDOW. The slopes `s_4` and `s_*` are one read shared by all five; the ripple is each window's
own. `A_1(W)` is the long-ladder first harmonic at `s_*`.

| branch | condition |
|---|---|
| **L-RED** | a gate or a plant of line L fails (every window's line takes it) |
| **NOT-BUILT** | `s_4 >= 1.5`, or some tier `j <= 5` reads `p_j (1 - p_j) = 0`: the outcomes do not carry the ladder (every window's line takes it) |
| **BUILT-RIPPLED(W)** | built, and `A_1(W) > 0.0034`: the ladder is built and window `W` rings at the factor `3` above Planck's bound |
| **BUILT-FLAT(W)** | built, `A_1(W) <= 0.0034`, and `|s_*| <= 0.0435` |
| **BUILT-TILTED(W)** | built, `A_1(W) <= 0.0034`, and `|s_*| > 0.0435`: reported with `s_*`, `s_4` and the fall's form |

P-READ's read is of a cube, so W-SHARP is the window it names; a smoother window is P-WINDOW, owed with P-SIZE as
RIPPLES-1 owes it with P-LADDER. The five lines say which windows the walk's ladder can use.

## Line A: the amplitude and its tilt

**The history line A reads.** Line H's doubling history (P-SPREAD) is not the history on which line L's flatness is
derived (P-TRIPLE). Line A's frame counts are the doubling history's; what the read gives on it is RIPPLES-3's.

**What the read gives for `c_P`.** RIPPLES-1 writes `sigma^2 = c_P eps_infinity`. Line L's read gives
`sigma^2 = u^2 p_infinity (1 - p_infinity)`, so with `p` in the place of `eps`, `c_P = u^2 (1 - p_infinity)`. The
measured amplitude asks `sigma^2 = A_s ln 3 = 2.306e-9` per tier (RIPPLES-1). With the forced range
`1/6 <= p_infinity <= 7/8` **[arithmetic]**:

- `c_P = A_s ln 3 / p_infinity`, from `2.64e-9` to `1.38e-8`;
- **the read that sizes `A_s`: one outcome shifts `zeta` by `u = sqrt(A_s ln 3 / (p_infinity (1 - p_infinity)))`,
  from `9.60e-5` to `1.452e-4` e-folds.** The forced bounds on `p_infinity` fix `u` within a factor `1.51`.

**What sets `u`, named: P-CLOCK.** One "not inside" outcome costs its block one frame: its clock lags by one frame
at the frame `n_r` of the read, so `zeta = H delta t = 1/(2 n_r)` in H0's radiation era (`H t_frame = 1/(2n)`), the
`delta N` form. P-CLOCK replaces P-SIZE wherever it is used: it gives `u_j = 1/(2 f_j)`, which depends on the tier's
read frame `f_j`, where P-SIZE gives one `u`. Under P-CLOCK, `A_s = p_infinity (1 - p_infinity) / (4 n_r^2 ln 3)`, and
the measured `A_s` is sized when the pivot tier is read at frame `n_r = 1/(2u)`, from `3,444` to `5,206`
**[arithmetic]**. Line H's minimum local history reads the pivot tier at frame `log2(K1/2) = 89.1` (`a = 1`; `88.2`
at `a = 3.53`), where its cone covers the tier's half-side; there P-CLOCK gives `A_s = 3.1e-6` to `7.2e-6`, `1,490` to
`3,410` times the measured value, and the measured `A_s` asks a history `38.6` to `58.4` times longer.

**Line L's slope under each.** Under P-SIZE: `0` at the pivot, forced (line L). Under P-CLOCK on line L's carrier (tier
`j` read at frame `j`): `s_j = -log_3(q_(j+1)/q_j) + (2/ln 3) ln((j+1)/j)`, whose second term is `1.26`, `0.74`, `0.52`,
`0.41` for `j = 1 .. 4` **[arithmetic]**: a carrier transient far past P-SIZE's bound (`0.0805` at `j = 4`; G-BOUND's
slope clause is P-SIZE's), and at the pivot `2/ln K1 = +0.032` (below).

**P-CLOCK's tilt at the pivot, derived.** With tier `j` read at frame `f_j`, `sigma_j^2 proportional to 1/f_j^2` and
`s = (2/ln 3) ln(f_(j+1)/f_j)`. For any history whose cone grows exponentially, `f_j` is linear in `j` and the tilt at
the pivot is `2/ln(3^(j*)) = 2/ln K1 = +0.0320` (`a = 1`) and `+0.0323` (`a = 3.53`), whatever the rate: `+0.0321` on
the doubling history at frame `89.1` **[arithmetic]**. The measured tilt is `-0.0351 +- 0.0042`: red, `8.4` sigma
from zero and `16` sigma from `+0.032`. What line T or `c_P`'s run (campaign 122) owes for the difference is about
`-0.067` at the pivot, and no `A_s` is printed under P-CLOCK until a named term supplies it.

**P-SURVIVE, owed.** The ladder's `zeta` survives the turn's switch-off with its size: Albrecht and Magueijo's eq. (21)
finds a sharp drop in light's speed suppresses fluctuations by `c+/c-`, and Lyth, Malik and Sasaki's conservation
assumes separate universes, which a cone turned past the Hubble radius breaks. Line A's size waits on P-SURVIVE as
well as on the history.

### Gate for line A

- **G-A1, the arithmetic.** `2.306e-9`, the `c_P` range `2.64e-9` to `1.38e-8`, the `u` range `9.60e-5` to
  `1.452e-4`, `n_r` from `3,444` to `5,206`, `A_s` at `n_r = 89.1` from `3.1e-6` to `7.2e-6`, the carrier's P-CLOCK
  terms `1.26` to `0.41`, the pivot tilt `+0.0320` and `+0.0323`, to the printed figures. *Plant:* `H t_frame = 1/n` in
  place of `1/(2n)` doubles every `n_r` and quarters `A_s` at fixed `n_r`; sector: the `n_r` and `A_s` rows, nonzero
  there. The plant FAILS if G-A1 stays green.

### Branches for line A: two lines, exactly one branch each, the first that applies

**Line A-TILT, P-CLOCK's tilt against the measured tilt.** Decided by arithmetic, before any run.

| branch | condition |
|---|---|
| **A-TILT-RED** | G-A1 or its plant fails |
| **CLOCK-KILLED** | P-CLOCK's pivot tilt is at least `0` for every history (derived: cones close small blocks first) and the measured tilt's two-sigma top, `-0.0351 + 2 x 0.0042 = -0.0267`, is below `0`: P-CLOCK is killed as the outcome's size, not the ladder |
| **CLOCK-STANDS** | otherwise |

**Line A-SIZE, the amplitude.**

| branch | condition |
|---|---|
| **A-RED** | G-A1 or its plant fails |
| **SIZED** | `p_infinity` is read (line L gives `p_5`, within `(3/2) 3^-5 = 6.2e-3` of it by the bound), a named size `u` that stands on line A-TILT, P-SURVIVE, and a turned history on the record giving the pivot tier's read frame: `A_s` is printed with its number |
| **OWED** | otherwise: the size waits on what sets `u`, on P-SURVIVE and on the history, owed to campaign 122 and step 10's campaign |

## The prediction, written once, before any run

- **Line H: REACHABLE.** The pivot needs a first-frame turn of `1.34e27` (`a = 1`) and `7.14e26` (`a = 3.53`), or,
  with the turn carried by the walk (P-SPREAD), at least 91 (90) frames of doubling ending near `6.4e27` cells per
  frame. The record proves whole-hop turns of every size and has read turns up to `3`; the local process is step
  10's campaign.
- **Line L, under P-TRIPLE, P-GRID, P-READ and P-SIZE. The read's own line: BUILT-RIPPLED(W-SHARP)** (`0.281`, `83`
  times the bar), with `g_4 = 3.04` (A-CUBIC, read against no outside bound). Under P-WINDOW:
  **BUILT-RIPPLED(W-GAUSS)** (`0.184`, the control expected excluded), **BUILT-RIPPLED(W-POISSON)** (`0.0265`),
  **BUILT-RIPPLED(W-TOPHAT)** (`0.929`), and **BUILT-FLAT(W-ROOT)** (`5.3e-4`, six times under the bar), `g_4 = 0` for
  the four. The fall geometric (`|s_4| <= |s_3| / 2`), `s_4` inside its forced bound `0.0805`, and `s_*` zero to
  twenty-six places (forced). The control white (`2.19` and above in the period, `+3` in the limit).
- **Line A-TILT: CLOCK-KILLED**, fired by arithmetic at freeze: P-CLOCK's tilt is `+0.032` at the pivot for any
  exponentially growing cone, against the measured `-0.0351 +- 0.0042`.
- **Line A-SIZE: OWED**, with `c_P = A_s ln 3 / p_infinity` and `u` from `9.60e-5` to `1.452e-4`; P-CLOCK on the
  91-frame doubling history gives `1,490` to `3,410` times the measured `A_s`.
- **The reason, in one line.** The tripling turn closes tier `j` at frame `j`, so every block is read inside its own
  closed cone; the read's leak is a digit sum whose top digits have the same law at every tier (the frame is
  unitary), so the per-tier variance runs to a fixed point and the ladder is flat; the read's own cube rings at the
  factor `3`, and only a window as broad as W-ROOT stays under Planck's bound.

## Prior art, credited, with how each was verified

Each was checked on 2026-12-08 by a web search on its title and authors (no private detail sent).

- Moffat, "Superluminary universe: a possible solution to the initial value problem in cosmology", Int. J. Mod.
  Phys. D 2, 351 (1993), gr-qc/9211020: title, authors, journal; the abstract's horizon, flatness and scale-invariant
  fluctuations as the search quoted them. CONVERGENT FINDING (line H).
- Albrecht and Magueijo, "A time varying speed of light as a solution to cosmological puzzles", Phys. Rev. D 59,
  043516 (1999), astro-ph/9811018: title, authors, journal by search; the full text read on ar5iv by the blind review:
  Sect. III, eq. (2), "more than 30 orders of magnitude" for the horizon; Sect. VII, eq. (21), the suppression by
  `c+/c-`. CONVERGENT FINDING (line H, the size, against `K_sky = 9.3e29`); eq. (21) is faced as P-SURVIVE (line A).
- Barrow, "Cosmologies with varying light speed", Phys. Rev. D 59, 043515 (1999), astro-ph/9811022: title, author,
  journal (INSPIRE); the full text read on ar5iv by the blind review: Sect. 4.2, the horizon condition
  `2 >= 2n + 3 gamma`, eq. (18), `n <= -1` in radiation. CONVERGENT FINDING with his horizon condition.
- Sornette, "Discrete scale invariance and complex dimensions", Phys. Rep. 297, 239 (1998), cond-mat/9707012: title,
  author, journal. CONVERGENT with line L's ripple of period `ln 3`.
- Starobinsky, JETP Lett. 42, 152 (1985): confirmed through reference lists (Polarski and Starobinsky,
  astro-ph/9404061; Sasaki and Stewart). Sasaki and Stewart, Prog. Theor. Phys. 95, 71 (1996), astro-ph/9507001:
  title, authors, journal (INSPIRE). Lyth, Malik and Sasaki, "A general proof of the conservation of the curvature
  perturbation", JCAP 0505, 004 (2005), astro-ph/0411220: title, authors, journal, the conservation statement as the
  search quoted the abstract. The `delta N` form of line A's P-CLOCK.
- Harrison, "Fluctuations at the threshold of classical cosmology", Phys. Rev. D 1, 2726 (1970) (INSPIRE), and
  Zel'dovich, "A hypothesis, unifying the structure and the entropy of the universe", MNRAS 160, 1P (1972) (INSPIRE):
  the scale-invariant spectrum. CONVERGENT with line L's flat ladder.
- Abbott and Traschen, "Causality constraints on cosmological perturbations", ApJ 302, 39 (1986): title, authors and
  pages from reference listings. Its claim, as Robinson and Wandelt ("Causality and the power spectrum",
  astro-ph/9507043) state and cite it: perturbations generated by causal processes that conserve energy and momentum
  have a power spectrum falling at least as `k^4` at small `k`. The control's alternative and the compensated window
  P-SIZE excludes.
- Spergel and Zaldarriaga, "CMB polarization as a direct test of inflation", Phys. Rev. Lett. 79, 2180 (1997),
  astro-ph/9705182: title, authors, journal; causal subhorizon models cannot correlate polarization beyond about
  `2` degrees, as the abstract says. The signature line H's sky row is sized against.
- Hutchinson, "Fractals and self-similarity", Indiana Univ. Math. J. 30, 713 (1981): title, author, journal; the
  unique compact fixed set of a family of contractions. Line L's support after `j` tripling frames is that set for the
  18 maps `x -> (x + d)/3`.
- Planck 2018 X, A&A 641, A10 (2020), arXiv:1807.06211: Eq. 56, Table 11, Sect. 7.3 as RIPPLES-1's review read them in
  the PDF, and Fig. 28's 95 % top at the frequency as the frozen RIPPLES-1 reads it at 600 dpi; the search confirmed the paper finds no evidence for logarithmic oscillations. Planck 2018 VI,
  arXiv:1807.06209: `n_s`, `A_s`, `r_*`, `theta_*` as FIRST-HEAT-2 and FIRST-HEAT-3 cite them.
- Cedzich, Joye, Werner and Werner (arXiv:2408.02108), the walk's band and speed bound, as `OffsetWalk.lean` credits.

**What `PRIOR_ART.md` holds** (searched for each name on 2026-12-08): Magueijo (twice, through RIPPLES-1's
neighbours), Sasaki, Harrison, Spergel, Cedzich. Absent: Moffat, Barrow, Sornette, Starobinsky, Lyth, Zel'dovich,
Abbott and Traschen, Hutchinson. Nothing is added by this draft. The screen for the tripling turn's digit structure as
a route to a flat ladder is the papers above only (`M-SCREEN-SCOPE-UNSTATED`).

## What was already seen (disclosure)

`CLAUDE.md`; `StraightLine.lean` header, steps 1, 2 and 10, `cone_frames`, `run_mover`, `frame_turn`;
`Drive.lean` header and `whole_hop_front`, `four_extra_and_tripled`, `m_tick_slab_perm`, `m_tick_slab_bulk`;
`OffsetWalk.lean` in full; `DRIFT2_STAKE.md` (section 0, A1 to A8, the gates) and `DRIFT2_RESULTS_LINE.md` from
`omega/drift2-run`; RIPPLES-1's draft and its blind review, all three parts; this stake's own blind review
(FREEZE AFTER FIXES, its checks off the staked point); Fig. 28's left panel as RIPPLES-1's review rastered it at
600 dpi, read by the drafter column by column for the factor scan (reproducing RIPPLES-1's `0.0034` at
`log10 omega = 0.757` and `0.0037` at `0.456`; `0.0029` at `0.545`, `0.0028` at `0.509`); the frozen RIPPLES-1 on main (#313: C6, line R, its windows,
bar and branches, the Pauli bound, the slab law); `Ripples.lean`'s header and theorem names; `FIRST_HEAT2_STAKE.md` (route
(iv) and the branches), `FIRST_HEAT2_RESULTS_PART2.md` at `8717065d`; `FIRST_HEAT3_STAKE.md` from
`frame/first-heat2-instrument` (H0, the capacity check, the number from H0); `CAMPAIGNS.md` rows 55, 58, 74, 117 to
122, 134; `PRIOR_ART.md` by name. The drafter's arithmetic: the pivot in cells, the turned reach and its tables, the
doubling bound, the window harmonics (the Gamma-function closed forms for W-GAUSS, W-POISSON, W-ROOT), the carrier's readouts for planted flat and tilted ladders, the control's
closed forms, the mover's leak, the bound constants, line A's ranges. No kernel `A_r(d)` was built, no leak `p_j`
of the walk and no closure price was computed.

misfits: M-SPINE-UNREAD (the spine is read first; line L reads a block's walker inside its closed cone, never a lone
cell), M-PLANT-OBS (every plant fires on lane D, the carrier of record), M-PLANT-SECTOR (each plant's sector named,
nonzero there), M-CONTROL-CANNOT-FAIL (each plant and the control state their failing outcome; the control tests the instrument's
read-frame rule), M-HOMOG (the tier grids are offset-averaged over the ensemble; within a realisation the grid is
P-GRID's, named; the reads are local to their blocks by step 1), M-VOLUME-SCALE (the lattice box at `J = 5` and
`6`; `p_j` does not depend on the box), M-DEVICE-CLASS (the GPU lane equals the referee in bits, G-BIT),
M-REFEREE-FIT-FORM (the transfer's form, geometric or `1/j` with the edge `1/2`, staked before any read), M-SCREEN-SCOPE-UNSTATED (each absence scoped to what
was searched), M-RETRODICTION-AS-PREDICTION (`n_s`, `A_s` and Planck's ripple bound were measured before this draft;
the predictions are written before any walk value), M-NAMED-POINT-SHIFTED (the mover and the unturned walk are the
record's own rules, not shifted points), M-INSTRUMENT-NOT-THE-STATEMENT (the outcome is mapped to `zeta` only through
the named premises: P-TRIPLE, P-GRID, P-READ, P-SIZE, P-WINDOW, and for line A P-CLOCK and P-SURVIVE), M-OPTIMUM-AS-VALUE (five windows are read, one line each; a BUILT-FLAT is
reported with the count of windows read), M-COND-PROBE (contacted by the words "inside the cone" and "inside the block": no operator acts
after a read; each read is taken once, at its tier's closing frame, and the outcome is laid on the field with no feedback
to the walk).

## Order of work (tasks)

1. `RIPPLES1_AMEND1.md` (the pivot tier) committed alone; then this file, its blind review's fixes applied in one
   pass, committed alone.
2. The amendment binding S1X lane D (tasks D-1 to D-5), committed alone before its first build step.
3. The referee in `holon-unify`, then the kernel fragments, then the device lane; G-BIT.
4. Gates G-H1 (with the doubling history printed), G-KERNEL, G-MOVER, G-CONE, G-BOUND, G-DRAW, G-LADDER, G-WIN, G-ISO, G-CAUSAL, G-A1, each with its plant;
   a red gate stops the read.
5. The reads: `p_1` to `p_5`, the readouts at `J = 5` and `6`, the realised fields; every branch that fires recorded in
   `RIPPLES2_RESULTS.md`, met or not, and `CAMPAIGNS.md` rows 117 and 122 changed in the same batch.
