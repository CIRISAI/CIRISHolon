# TF3-WALK-2: the three-flavour walk with the count kept, and with one heavy state coupled

Campaigns 121 and 131, with 117 and 136; `GANTT.md` D9. **DRAFT: not frozen; one adversarial review comes first.** No instrument for
this stake exists and no value of it has been computed. Records: `conformance/omega/tf3_walk2_runs/`.

## Seen when this was written

- **TF3-WALK-1** (`TF3_WALK1_{STAKE,AMEND1,AMEND2,AMEND3,RESULTS}.md`): three coupled heavy states, one Dirac mass, every `Delta L = 2`
  term, the tau's weight `p = 1/2` on the heaviest state's direction. At the record's cell the excess comes out with the opposite sign,
  `A_on = -8.4926136e-5`, `-3.2311590e-5`, `-7.3919649e-7` at `phi = 0, pi/4, pi/2` against `A_off = +1.2540163e-3`; the loop has no
  root. Its results name what stood in for the walk's own: the mixing, the masses, the heavy states' spectrum.
- **DL2-WASH-1** (`DL2_WASH1_RESULTS.md`): with the term on the coupled state's own direction alone the excess stands, `R2 = 0.99979`.
- **Also read:** `FRAME_JOIN1_STAKE.md`; `RANK_JOIN1_{STAKE,RESULTS}.md`; `THIRD_JOIN1_AMEND4_RESULTS.md`; `ONE_TAN_BETA_NOTE.md`;
  `TABLE_ROWS1_NOTE.md` lines 141 to 153; `JOIN_RATE2_STAKE.md` and its four amendments; `holon-baryo/src/{walk,two_sector}.rs`;
  `STEELMAN.md` lines 118 to 145 and 682; `CAMPAIGNS.md` 117, 121, 131, 136; `conformance/baryo/t5/PREREG.md` lines 13 to 17.
- **The ruling of 2026-12-14 on the coupling** (`CAMPAIGNS.md` lines 574 to 584, `OWED_PAY_NOTE.md`): the join couples the whole, so one
  coupled state washes at the whole's `K = 2.864`. The `K = 0.745` of `STEELMAN.md` line 140 and `GANTT.md` D9 is from before it.
- **The count, found while this was drafted.** In the record's walk (`walk::source`, and DL2-WASH-1 and TF3-WALK-1 after it) a lepton
  that recombines leaves the lepton count, and the heavy state does not get it back. On the common excess of leptons and antileptons,
  which is what the frame's mechanism works on, that term is of the same order as the washout itself. On two directions at `p = 1/2`
  with one coupled state and no other term, off this stake's point, by two programs that agree to five figures:

  | `K` | `kappa` | count kept | the record's | ratio | share of the count the record's walk ends with |
  |---|---|---|---|---|---|
  | `1.59` | `0.1`, `0.3` | `2.6911e-3`, `5.0280e-3` | `2.1433e-3`, `4.0323e-3` | `1.256`, `1.247` | `0.416`, `0.466` |
  | `6` | `0.1`, `0.3` | `5.6226e-3`, `9.6970e-3` | `2.5327e-3`, `4.3857e-3` | `2.220`, `2.211` | `0.091`, `0.123` |

- **JOIN-RATE-2's state.** Its gates are running under its amendment 4 (`430ed7612`); no read number of it exists. What is known of its
  subject: JOIN-PRODUCT-1's product `7.823` against the `1.588` the join asks, `4.93` times.
- **A scratch program of the drafter's** (section 2's equations in the limit of short frames; not in the repository), run at the record's
  two-direction points and off this stake's point only:
  - On two directions with the record's own terms: `1.25427e-3` (record `1.2540163e-3`); S-O2 on L-zB `-1.25449e-4` (record
    `-1.2547e-4`); S-O3 `-8.895e-7` (record `-8.897e-7`); at the record's closing strength `2.00311e-3` against the need `2.00299e-3`.
  - On three directions at made-up points, the tau's weights `(0.5, 0.3, 0.2)`, light masses `1 : 3 : 12`, the count kept; the signed
    excess at five strengths, "all" with set P's terms at a gauge rate of `0.1`:

    | structure (section 1), terms, `K` | `0.03` | `0.1` | `0.3` | `1` | `3` |
    |---|---|---|---|---|---|
    | ONE, set R, `1.59` | `1.071e-3` | `2.785e-3` | `4.923e-3` | `4.906e-3` | `2.592e-3` |
    | ONE, all, `1.59` | `9.588e-4` | `2.528e-3` | `4.548e-3` | `4.660e-3` | `2.529e-3` |
    | ONE, set R, `6` | `1.922e-3` | `4.700e-3` | `7.411e-3` | `5.633e-3` | `2.011e-3` |
    | ONE, all, `6` | `1.666e-3` | `4.145e-3` | `6.686e-3` | `5.264e-3` | `1.946e-3` |
    | ONE, set R, the count not kept, `1.59` | `8.249e-4` | `2.176e-3` | `3.909e-3` | `3.976e-3` | `2.131e-3` |
    | ONE, set R, the count not kept, `6` | `8.480e-4` | `2.125e-3` | `3.417e-3` | `2.539e-3` | `7.844e-4` |
    | LOCAL, set R, `1.59` | `-5.240e-4` | `-8.515e-4` | `-9.015e-4` | `-6.178e-4` | `-3.356e-4` |
    | LOCAL, all, `1.59` | `-3.638e-4` | `-6.372e-4` | `-7.347e-4` | `-5.545e-4` | `-3.194e-4` |
    | LOCAL, set R, `6` | `-1.520e-4` | `-1.708e-4` | `-1.034e-4` | `-2.467e-5` | `-3.975e-6` |
    | LOCAL, all, `6` | `-7.278e-5` | `-9.218e-5` | `-6.457e-5` | `-1.859e-5` | `-3.479e-6` |
    | THREE, set R, `1.59` | `-3.926e-4` | `-3.974e-4` | `-1.325e-4` | `+5.200e-5` | `+3.940e-5` |
    | THREE, all at gauge `0.3`, `1.59` | `-1.501e-4` | `-1.543e-4` | `-3.222e-5` | `+5.767e-5` | `+3.876e-5` |

    With the tau's own turning (section 5) at `0.7` a unit of `z` in the read, set R: ONE at `1.59` `1.083e-2` to `2.519e-3` and at `6`
    `1.227e-2` to `1.928e-3`; LOCAL at `1.59` `-8.628e-4` to `-3.296e-4`. On THREE's point the walk made frame by frame to `z = 14` gives
    `-1.1340244e-3`, `-1.1339934e-3`, `-1.1339855e-3` at `n_M = 16, 32, 64` and the equation `-1.1339826e-3`; the orders exchanged give
    the same number with the other sign; a steady read `-8.9e-16`; the tau along one direction `0`.
  - The rates' low-temperature limits and the identity of G-ON (section 4) were checked there. Its heavy propagator had a fixed width.
- **The forecast, stated.** ONE: a root on every row, `f` between `0.5` and `1.3`. LOCAL and THREE: no root on any row; the walk makes less
  than half of the needed excess at every strength of the read. The first form of this forecast, before the count was separated from the
  rest, had ONE's `f` between `1.1` and `2.5`. For the joint read none is made.

## 0. The spine and the record, read first

- **The spine, step 5.** `CIRISHolon.StraightLine.step5_no_change_no_matter`: a read that keeps the count and does not change
  leaves matter and antimatter with one count. It runs the two sectors apart. `lean/CIRISHolon/ExcessSum.lean` (`81c363f10`)
  carries it to one bath: `no_change_no_matter_together`; the excess as a sum over frames of what the change of the read does to
  what is there, `gap_step`; its sign as a covariance over the tau's three weights, `taken_pairing`; its ceiling, `ceiling`. This
  stake tests none of these. It reads the size, which they leave to the rates.
- **The two orders.** `WalkCPT.antiparticle_frame_walk`: matter's frame is a travel and then a read, antimatter's a read and then
  a travel. The record's sign of an excess names which of the two our matter runs in (`FIRST_HEAT2_D0_RULING.md`); nothing else on
  the record says which, so the branches read the size and the sign is printed.
- **The record's read is even.** "The `Re Lambda_tau` oscillation commutator omitted by design, this is the PURE-READER model"
  (`t5/PREREG.md`). This stake keeps the record's reader.

## 1. The object

**The densities.** `n` is the leptons' excess over equilibrium as a real symmetric `3 x 3` matrix in the directions `l1, l2, l3`
of the three light neutrinos; `nb` the antileptons', in the convention in which it turns like `n`; `N_j` the heavy states' counts,
`nu_j = N_j - N_j^eq`. The unit is one lepton direction's equilibrium density. The clock is `z = M / T`.

**The frames.** `z_k^2 = z_0^2 + 2 k / n_M` from `z_0 = 0.01`, a frame `h_k` wide (the record's ladder). In a frame:

1. the antileptons are read: `nb -> R_k nb`;
2. leptons, antileptons and heavy states travel together, section 2's equations, exact for the frame's integrated rates;
3. the leptons are read: `n -> R_k n`.

`R_k X = X - (1 - exp(-kappa h_k)) C X`, `C X = P X + X P - 2 P X P`, `P` the projector on the tau's direction `t`, `t_j = sqrt(w_j)`. The
start is equilibrium with every coupled heavy state filled (the ruled write, `FirstFillRate.lean`). **The excess is `A = lim n_M Tr(n -
nb)`**, in the record's physical normalisation (each decay feeds the two sectors a half each).

**The point.** The measured horizon fixes everything but the read's strength. From `n' = 3.251362e4` (`THIRD_JOIN1_AMEND4`), `h =
1.66 sqrt(228.75)`, `M_Pl = 1.220890e19` GeV, `v = 174` GeV and a unit Dirac coupling (all arith):

| number | value | from |
|---|---|---|
| `R0 = M_Pl / (h M) = sqrt(n' / h)` | `35.986395` | every rate a unit of `z` goes as `R0` |
| `M = M_Pl / sqrt(h n')` | `1.351293e16` GeV | `FRAME_JOIN1_STAKE.md` R3 |
| `m1 = v^2 / M` | `2.240521` meV | |
| `K = R0 / (4 pi)` | `2.8637063` | the partners' doubled width, the whole's coupling |
| `kappa_c = 4.83e-3 x (1.17630 / 3) x R0` | `0.06815258` | the record's two-direction walk closes here |
| **the need**, `n' eta / (a d)` | **`2.0029903e-3`** | `eta = 6.1e-10`, `a = 1.1100728148769303`, `d = 8.92e-3` |

**The light masses** are the walk's rule, `m_j / m1 = mu_j = 1, 4, 12 + 6 sqrt 3`; the measured splittings give `3.99` and `22.40`.

**Three structures of the heavy states.** Which one the walk has is campaign 131's; each is read.

- **ONE.** One coupled state of mass `M` on `l1`, and no process that changes lepton number on `l2` and `l3` while the matter is made.
  This is the keystone's order: "one read couples one copy only ... two heavy copies with no coupling at all" (`STEELMAN.md`), and the
  neutrinos' other masses come "from the rule, pattern by pattern, not from the read's matrix" (`TABLE_ROWS1_NOTE.md`). It is the
  record's two-direction picture, and the rank one that `GANTT.md` D9 asks.
- **LOCAL.** As ONE, with the rule's `m2` and `m3` acting on `l2` and `l3` as local `Delta L = 2` terms at every temperature, and no source
  there.
- **THREE.** TF3-WALK-1's: one Dirac mass, orthogonal directions, `M_j = M / mu_j`, `K_j = K mu_j`, each filled at the start and each a
  source.

**Two rows for the tau**, the weights `w_j` of its direction on `l1, l2, l3`:

- **row D**, the walk's leading order: `(1/3, 1/3, 1/3)` (`TABLE_ROWS1_NOTE.md`, the democratic mixing);
- **row M**, the measured mixing at NuFIT 6.0's best fit (`SOURCES1.md` lines 44 to 51): `(0.21105, 0.27069, 0.51826)` (arith).

## 2. The terms

With `D_j = K (z / mu_j) K1/K2(z_j)`, `z_j = z / mu_j`, `N_j^eq = z_j^2 K2(z_j) / 2`, `W_j = K z_j^3 K1(z_j) / 4` for a coupled state
(and `0` for none), and the two-body rates `G, P, B, E` below, each a symmetric `3 x 3` table a unit of `z`:

```
nu_j'  = - D_j nu_j + W_j (n_jj + nb_jj) - dN_j^eq/dz                   the count kept
n_ij'  = [i = j] D_j nu_j / 2 - (W_i + W_j) n_ij / 2
         - (G_ii + G_jj) n_ij / 2 + G_ij nb_ij                          l phi <-> lb phib
         - (P_ii + P_jj) n_ij / 2 - P_ij n_ij                           l l <-> phib phib
         - (B_ii + B_jj) n_ij / 2 - B_ij nb_ij                          l lb <-> phi phib
         - ((E_ii + E_jj) / 2 - E_ij) n_ij                              l phi <-> l phi
         - (g / 2) (n_ij + nb_ij)                                       gauge pairs
```

and the same with `n` and `nb` exchanged. The decays alone keep `N_j + n_jj + nb_jj`. The light fields other than leptons are held in
equilibrium.

**The two-body rates.** `R0 F (1 / (128 pi^2)) int dx sqrt(x) K1(sqrt x) s(x)`, `x = s / T^2`, Boltzmann statistics, massless legs, with
`s(x) = (1 / (8 pi x)) int_0^x dw (...)`, `w = -t/T^2`, `D^j_s = 1 / (x - a_j + i x g_w)`, `D^j_t = -1 / (w + a_j)`, `D^j_u = -1 / (x - w +
a_j)`, `a_j = z_j^2`, `g_w = 1 / (4 pi)` the width over the mass with the partners, running with `s` as in TF3-WALK-1:

| rate | integrand | the on-shell part |
|---|---|---|
| `G_ij` | `4 sqrt(a_i a_j) w Re[D_s^i D_s^j* + D_u^i D_u^j + (D_s^i D_u^j + D_u^i D_s^j*) / 2]` | for `i = j`, `|D_s|^2 -> |D_s|^2 - pi delta(x - a) / (a g_w)` |
| `P_ij` | `2 sqrt(a_i a_j) x [D_t^i D_t^j + D_u^i D_u^j + (D_t^i D_u^j + D_u^i D_t^j) / 2]` | none |
| `B_ij` | `4 w (x - w) D_t^i D_t^j` | none |
| `E_ij` | `4 x (x - w) Re[D_s^i D_s^j*]` | for `i = j`, as `G` |

- The decays carry the on-shell part, at the record's `W_j`; `F` multiplies what is left.
- At low temperature `G_ij = P_ij = (3 R0 F / (16 pi^3)) mu_i mu_j / z^2`: the net rate on a direction is `c_j / z^2`, `c_j = 3 R0 F mu_j^2 /
  (4 pi^3) = 1.740925, 27.8548, 872.926` at the point and `F = 2` (arith). BDP's printed `0.186` gives `1.7253` for the first; their
  symbols `0.1877`, this one.
- **A local term** on `l_j` is `M_j D^j -> - mu_j / M` in every channel: `G` and `P` among such directions are the low-temperature form at
  every `z`, `B = E = 0`, and the crossed terms with `l1`'s state keep that state's own `D`.
- **`F = 2`**, the partners' factor as DL2-WASH-1 and TF3-WALK-1 count it, on `G, P, B, E`.
- **The cross elements.** TF3-WALK-1 takes `(Q_i + Q_j) / 2` on the difference of the sectors for every element. Between two directions of
  different mass the process carries `m_i m_j` on `nb_ij` and `(m_i^2 + m_j^2) / 2` on `n_ij`, which is the form above. On the diagonal the
  two agree.
- **The phases.** The Majorana phases enter only the signs of `G_ij`, `P_ij` for `i != j` against the tau's row. All are taken zero; the
  three other sign patterns are printed beside.

**The gauge pairs.** A lepton pair meets and goes into everything the unified force joins to it, blind to the direction:
`g = (R0 / (16 pi^2)) sigma`, constant in `z`, with at `alpha_U = 1 / (8 pi)`

```
sigma = (50 + 7.92) / (64 pi) + (6.48 (L - 1) - 4) / (32 pi),      L = 2 (ln 2 + (1 - 2 gamma_E) / 2) + ln(32 / 3)
```

- The first part is one gauge boson into every pair of the light content with its partners: SU(2) `4 pi alpha^2 (7 x 3/2 + 2)`,
  hypercharge `(8 pi / 3) (1/2) (11 x 3/2) (3/5)^2 alpha^2`. The second is two gauge bosons through an exchanged lepton,
  `(g_U^4 / 8 pi) [4.5 (L - 1) - 4]` for SU(2) with itself, `1.8 (L - 1)` with hypercharge and `0.18 (L - 1)` for hypercharge with
  itself, the exchange cut at the lepton's thermal mass `3 g_U^2 T^2 / 16`. `sigma = 0.4158065`, **`g = 0.0947567`** at the point (arith).
- This is tree level with one cut. So set P is read at `g`, `g / 2` and `2 g`.

**Two sets of terms.** **Set R**, the record's: the decays, with the count kept, and `G` and `P`. **Set P**, what else acts at the same
order on the same densities: `B`, `E` and the gauge pairs added. Annihilation acts on the common excess `n + nb`, which is what the read
of a changing universe works on, and leaves the net alone.

**Left out and named:** the top quark's `Delta L = 1` scatterings; the Higgs fields' own excess; the tau's right-handed partner; the
exchange of excess between leptons and sleptons (one pool, as the record has it); the return of gauge pairs into other lepton
directions, at most `9/50` of the one-boson part; the unified group's heavy gauge bosons; the muon's read, `1/283` of the tau's;
momenta and quantum statistics.

**The tail.** Past `Z1 = 60` the frames give way to their own limit, with `S = n + nb` and `Q = n_M (n - R nb)`:

```
S' = L_S S + (the decays' source) - kappa C S,        Q' = L_Q Q - kappa C Q - (kappa / (2 z^2)) C S
```

`L_S` and `L_Q` the rates above on the sum and on the difference, to `Z_T = 60 x 2^15`. What is left past `Z_T` is at most `max_j c_j / Z_T`,
`4.44e-4` of the net on `l3`.

## 3. The reads and their branches

**Read 1, the size.** For each structure, each set (set P at its three gauge rates) and each row of the tau, `|A(kappa)|` on `kappa = 0.01 x
10^(i/10)`, `i = 0 .. 25`, and downward by the same steps while `|A|` at the lowest point is above the need; every local maximum refined by
golden section in `ln kappa` to `2^-12`. `e` is the row's relative error: frames (`|r_top - r_mid| / |r_top|`, `r_mid = 2 f(64) - f(32)`,
`r_top = 2 f(128) - f(64)`, `f = n_M Tr(n - nb)`), tail (`e_T`), tables (the row at half the rates' nodes) and the rest past `Z_T`, summed.

| a row's branch, tested in order | condition | what it states |
|---|---|---|
| N-NOT-READ | a gate red, or `e > 0.02` | no read |
| N-NONE | `max |A| (1 + e) < need` | at no strength of the read up to `3.16`, `46` times `kappa_c`, does the walk make the measured matter at the measured horizon |
| N-EDGE | `max |A| (1 - e) < need` | the walk's own error spans the need |
| N-ROOT | otherwise | it does: every root of `|A| = need` on the scan is found by bisection in `ln kappa` to `2^-30`; `kappa_3` the smallest, `f = kappa_3 / kappa_c` |

**A line** is one structure with one set. Its branch is the one all its rows fire (two rows on set R, six on set P), or **N-SPLIT** with
every row printed. Six lines are read. Exactly one branch fires on each.

**Read 2, the joint one, after JOIN-RATE-2's own two reads are committed.** JOIN-RATE-2's line P is the closure `m(y) y^2 = m_c y_H^2`
with its three multipliers, its error and its rules LOW, HIGH and MET. Here the same program makes the same line with `m_c` replaced by
`f m_c`, nothing else changed, at every root of every row that fired N-ROOT:

| a row's branch, tested in order | condition | what it states |
|---|---|---|
| J-NOT-READ | JOIN-RATE-2 not read | no joint read |
| J-MET | P-MET-DECIDED at one root or more | one tan beta serves the top and the matter excess on this structure |
| J-APART | P-LOW-DECIDED or P-HIGH-DECIDED at every root | it does not; at LOW the tau's rate at the top's tan beta is larger than the excess asks, at HIGH smaller |
| J-NOT-DECIDED | otherwise | the rate's ruled error spans an edge |

The line takes its rows' common branch, or **J-SPLIT**.

## 4. Gates (a red gate means no staked read is taken)

`u = 2^-53`; `N` the frames of a run; every gate prints every red row. Each plant has to be convicted by its gate.

| gate | what it reads | green when | plant and its failing number |
|---|---|---|---|
| G-TF3 | the walk with TF3-WALK-1's own terms (the count not given back, its cross elements, its coefficient, its masses) at the record's cell, `p = 1/2`, `phi = 0, pi/4, pi/2`, and the coupled state alone | its four values, `-8.4926136e-5`, `-3.2311590e-5`, `-7.3919649e-7`, `+1.2540163e-3`, each within its own printed `e(A) + e_T + e_rest`, and `e` | P-TF3: the count given back: off by more than `0.1` of each |
| G-NEED | the same walk, the coupled state alone, `p = 1/2`, at the point's `K` and `kappa_c` | the need within `2.151e-4 + e`: `e_m / m_c` of the located closing strength, `|A|` rising with `kappa` more slowly than `kappa` | P-NEED: `kappa_c` without its `1.17630`, off by more than `0.1` |
| G-KEEP | the decays alone with the read on, every structure | `sum_j (N_j + S_jj)` the same after every frame within `16 N u` of its start | P-KEEP: the count not given back, off by more than `0.1` |
| G-EQ | the frames' limit at `60` against the tail's own program started at `Z0`, which builds section 2's rates by itself, every line, `kappa_c` and `0.5` | within `e` of the two summed | P-EQ: the order term halved, off by a half |
| G-SWAP | the two sectors' orders exchanged, every line | the net is the same number with the other sign, in every bit | P-SWAP: the leptons read first in both, not opposite |
| G-STEADY | a read of one strength in every frame, `1 - exp(-kappa / n_M)`, every line | `|n_M Tr(n - nb)| <= 64 N n_M u max|S|` | P-STEADY: on ONE the read of the frame nearest `z = 2` made `1.01` times as strong |
| G-ALONG | the tau along `l1`, every line | the net is `0` in every bit | P-ALONG: weights `(1 - 1e-6, 1e-6, 0)`, not `0` |
| G-TURN | ONE with the weights `(w, 1 - w, 0)` against `(w, (1 - w)/2, (1 - w)/2)`, `w = 1/3` | equal within `64 N n_M u max|S|` | P-TURN: the same on LOCAL, where the two directions differ |
| G-LOW | `z^2 G_ij / (R0 F)` and `z^2 P_ij / (R0 F)` at the lighter state's `z_j = 40, 80, 160`, extrapolated in `1 / z^2` | `3 mu_i mu_j / (16 pi^3)` within `1e-5` | P-LOW: the crossed channel terms dropped, `2/3` of it |
| G-ON | twice the on-shell part taken out of `G_jj` at `F = 1`, `g_w = 1 / (8 pi)` | `W_j` at `K = R0 / (8 pi)` within `1e-12` | P-ON: the width `1 / (4 pi)`, a half of it |
| G-RATE | every `G, P, B, E` and every crossed term by a second program, both integrals by quadrature, at twelve `z` from `0.02` to `300`; and the diagonal `G`, `P` against TF3-WALK-1's own `F_s`, `F_t` (`x_tf3.rs`) | within `1e-8` | P-RATE: the `u` channel's sign turned |
| G-TAIL | the tail at a step and half of it | the contraction at least `3` where the difference is above `48 N_T u`, and `e_T` from it | P-TAIL: a first-order splitting, `2` |
| G-ODE | the tail's equations against the walk's own frames carried on from `60` to `120`, every line at `kappa_c` | every element of `S` and of `Q` at `120` within `e` of that matrix's largest | P-ODE: the `Delta L = 2` rates dropped past `60`: on THREE the net on `l3` keeps the `7.27` e-folds it loses (arith) |
| G-K | the kernel against the referee | the end state of every run of the read equal in every bit | P-K: the last bit of one table entry turned on the kernel's side |
| G-BRANCH | the branch program on made-up scans, one for each branch of both reads and one for each edge | each fires its own branch | P-BRANCH: the need made ten times larger on ONE's scan: `max |A| / need` about `0.3`, N-NONE |
| G-REC | every string quoted from the record, from its file | found | P-REC: `8.4926136e-5` read as `8.4926137e-5` |
| G-J (read 2 alone) | JOIN-RATE-2's line P through the joint program at `f = 1` | its own committed line, every printed figure | P-J: `f = 1.01` |

Each plant is nonzero in the sector the plant acts on: the tables (P-LOW, P-ON, P-RATE, P-KEEP, P-TF3), the read (P-SWAP, P-STEADY,
P-ALONG, P-NEED), the directions (P-TURN), the order term (P-EQ), the tail (P-ODE, P-TAIL), the kernel's records (P-K), the scan (P-BRANCH), the strings
(P-REC), the joint closure (P-J).

## 5. Printed beside, deciding no branch

- `max |A| / need` and the strength it is at, on every row; the sign; `f` at the need over `1.15` and times `1.15` (the record's band on
  `d`) with the joint branch there.
- **The record's tau**, `p = 1/2` on `l1` and the rest on `l2`, on every line; and every row with the count not given back.
- **The loop's root**, the horizon the walk closes on at the record's strength `m y^2 = 1.17630 / 3`: the `n'` at which `|A| = n' eta / (a d)`
  with `R0 = sqrt(n' / h)`, and `N_pred / N_meas`, on every line.
- **The tau's own turning in the hot bath**, by the equations in complex numbers: the tau's thermal mass turns its direction against the
  others by `omega = R0 y^2 / 16` a unit of `z`, `0.724` at the top's own coupling `0.567349`, ten times `kappa_c`. Its `max |A|` and roots on
  every line, once with the turning in the read and once in the travel.
- `F = 1` and `F = 3`; the three other sign patterns; the measured light masses in place of the rule's; LOCAL with its terms on from
  `z = 3.96` alone; `K / 3` on ONE and LOCAL, one copy's washout; the record's cell (`K = 2.8641865924810377`, `kappa =
  0.03936503864352331`) on every line.
- **The ceiling**: `kappa` is at least `2 need / int dz c(z) / z^2`, `c(z)` the antileptons' excess's largest eigenvalue (`ExcessSum.ceiling`).
- **The count of reads.** Six lines, 24 rows. Beside, each deciding nothing: 24 rows with the count not given back, 12 at the record's
  tau, 24 roots of the loop, 24 rows twice with the turning, and eight variants of the 12 rows at set R and at `g`: 204.

## 6. Instrument, named here and built after the freeze

- **The kernel tier**: one hand-written WebAssembly unit, a fork of lane W3 (`engine/kernel/fork_tf3/`) on pages of its own: every kept
  fragment by digest, the memory line raised, the frames of one run on the run's tables, the read's strength by the certified `$a_exp`.
  The state is `n + nb`, `n - nb` and `nu`: 15 numbers. No graphics card. It is specified by `engine/kernel/SPEC_S1X_AMEND8_A7.md`,
  committed alone before the build.
- **The referee**: Rust, `engine/crates/holon-kernel-ref/src/walkw_tf3c.rs`, the same operations in the same order.
- **The tables**: Rust, `engine/crates/holon-baryo/examples/tf3_walk2/`. Pinned files (`walk.rs`, `two_sector.rs`, `lib.rs`) are not edited.
- **The host**: `engine/kernel/gate_w/tf3c.mjs`: the scan, the roots, the tail, the second programs of G-EQ and G-RATE, the branches.
- **The joint program**: `engine/crates/holon-unify/examples/join_rate2_joint.rs`, JOIN-RATE-2's module unchanged, `m_c` times `f`.
- The read is made twice, in order, and the bytes are compared.

## 7. What each outcome states, and what is owed beside it

- **N-ROOT on a line.** With that structure and those terms the tau's read makes the measured matter at the measured horizon, at `f` times
  the strength the record's walk asked. Every row that stands on that strength moves with it: the product the join asks and its interval,
  in campaign 136. The horizon's own numbers stand: `K`, the lightest neutrino and the sum come from `n'` alone.
- **N-NONE on a line.** With that structure the frame's mechanism does not make the measured matter at the measured horizon at any strength
  of the read. The excess then needs another structure, and campaign 131 has to give it.
- **ONE with a root and LOCAL, THREE without.** The excess stands only where the lepton directions the coupled state leaves free stay free
  while the matter is made: the two heavier neutrino masses are then not the work of anything that changes lepton number in the bath at
  `1e15` to `1e16` GeV. That is what 131 has to show of the rule's masses, and it is a statement of the frame a smooth seesaw does not
  share.
- **J-MET on a line.** One tan beta serves the top and the excess on that structure, with the ruled error: the debt the couplings, the
  neutrinos, the dark energy and the excess share is paid there.
- **J-APART.** It does not, and by how much.
- **Owed beside every outcome:** which structure the walk has (131); the tau's own turning, a ruling or a derivation of where in the frame
  it stands; the terms section 2 names as left out; the gauge rate past tree level.
- **The score.** No outcome of this stake moves it by itself.

## 8. Prior art

- Lepton flavour as a density matrix in the making of matter: Barbieri, Creminelli, Strumia and Tetradis, hep-ph/9911315; Abada,
  Davidson, Josse-Michaux, Losada and Riotto, hep-ph/0601083. Three heavy states with their own directions in one matrix: Blanchet, Di
  Bari, Jones and Marzola, arXiv:1112.4528. Gauge pairs acting on the even part of the flavour matrix and holding its turning down:
  Beneke, Garbrecht, Fidler, Herranen and Schwaller, arXiv:1007.4783.
- The rates: Buchmüller, Di Bari and Plümacher, hep-ph/0401240; Plümacher, hep-ph/9604229; the on-shell part taken out, Giudice, Notari,
  Raidal, Riotto and Strumia, hep-ph/0310123. The tau's rate: Garbrecht, Glowna and Schwaller, arXiv:1303.5498.
- The excess from the two orders of the frame is the record's own (`PRIOR_ART.md`, step 5's rows).

misfits: M-SOLVED-THEN-PREDICTED, M-BAR-FROM-THE-READ, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR, M-REGIME,
M-FIRST-VIOLATION-ONLY, M-JOINT-PASS-REGION, M-HUGE-TIMES-TINY, M-LOOP-BLIND, M-HOMOG

- **M-SOLVED-THEN-PREDICTED.** TF3-WALK-1's and DL2-WASH-1's values and the record's closing strength enter as gates alone. The drafter's
  off-point runs and the forecast, in both its forms, are stated at the top.
- **M-BAR-FROM-THE-READ.** The edges are the need, from the measured horizon and `eta`; `0.02`, the record's ceiling; and JOIN-RATE-2's own
  frozen rules. None comes from a value of this stake.
- **M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR.** Section 4's last paragraph.
- **M-REGIME.** Boltzmann statistics, massless legs, the unit Dirac coupling at `v = 174` GeV, the partners light; `F` in the supersymmetric
  limit; the gauge rate at tree level, read at a half and at twice.
- **M-FIRST-VIOLATION-ONLY.** Every gate prints every red row.
- **M-JOINT-PASS-REGION.** A line takes the branch all its rows fire, or SPLIT; each row falls in exactly one.
- **M-HUGE-TIMES-TINY.** The exponentials of a complete washout underflow to `0`, the exact solution; the tail's blocks are exact
  exponentials, so no rate times a step is bounded by stability.
- **M-LOOP-BLIND.** "Loop" names the record's closed iteration of the join; no holonomy is read.
- **M-HOMOG.** "Local" names a term without an exchanged state's propagator; nothing is placed in space.

witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`, `CIRISHolon.ExcessSum.no_change_no_matter_together`

```prereview
[
 {"kind": "stake", "id": "READ1", "quantity": "max |A| over the need, a row",
  "margin": 0.02, "margin_reason": "a row is read only with e at most 0.02 (section 3)",
  "regions": [{"name": "N-NONE", "hi": 0.98}, {"name": "N-ROOT", "lo": 1.02}],
  "separates": [["one coupled state, the others free", "the other directions washed"]],
  "table": [
   {"hypothesis": "one coupled state, the others free", "label": "ONE at K 1.59 and 6, the scan's points", "reads": [2.3, 3.8], "expect": "N-ROOT"},
   {"hypothesis": "the other directions washed", "label": "LOCAL at K 1.59 and 6", "reads": [0.04, 0.46], "expect": "N-NONE"},
   {"hypothesis": "the other directions washed", "label": "THREE at K 1.59", "reads": [0.07, 0.21], "expect": "N-NONE"}]},
 {"kind": "plant", "id": "P-BRANCH", "stake": "READ1", "lands": 0.3, "must": "N-NONE"},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "e": ["within", "over"], "size": ["under", "across", "over"]},
  "branches": [
   {"id": "N-NOT-READ (gate)", "when": {"gates": ["red"]}},
   {"id": "N-NOT-READ (e)", "when": {"e": ["over"]}},
   {"id": "N-NONE", "when": {"size": ["under"]}},
   {"id": "N-EDGE", "when": {"size": ["across"]}},
   {"id": "N-ROOT", "when": {"size": ["over"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"join": ["read", "not read"], "root1": ["MET", "LOW", "HIGH", "NOT-DECIDED"], "root2": ["none", "MET", "LOW", "HIGH", "NOT-DECIDED"]},
  "branches": [
   {"id": "J-NOT-READ", "when": {"join": ["not read"]}},
   {"id": "J-MET (first root)", "when": {"root1": ["MET"]}},
   {"id": "J-MET (second root)", "when": {"root2": ["MET"]}},
   {"id": "J-APART", "when": {"root1": ["LOW", "HIGH"], "root2": ["none", "LOW", "HIGH"]}},
   {"id": "J-NOT-DECIDED", "when": {}}]},
 {"kind": "numbers", "cited": [
   {"value": "-8.4926136e-5", "source": "conformance/omega/tf3_walk1_runs/READ1.txt"},
   {"value": "-3.2311590e-5", "source": "conformance/omega/tf3_walk1_runs/READ1.txt"},
   {"value": "-7.3919649e-7", "source": "conformance/omega/tf3_walk1_runs/READ1.txt"},
   {"value": "+1.2540163e-3", "source": "conformance/omega/TF3_WALK1_RESULTS.md"},
   {"value": "3.251362e4", "source": "conformance/unify/JOIN_RATE2_STAKE.md"},
   {"value": "1.17630", "source": "conformance/unify/JOIN_RATE2_STAKE.md"},
   {"value": "1.1100728148769303", "source": "conformance/omega/DL2_WASH1_STAKE.md"},
   {"value": "2.8641865924810377", "source": "conformance/omega/DL2_WASH1_STAKE.md"},
   {"value": "0.03936503864352331", "source": "conformance/omega/DL2_WASH1_STAKE.md"},
   {"value": "8.92e-3", "source": "conformance/omega/FIRST_HEAT1_STAKE.md"}]},
 {"kind": "new_files", "paths": ["conformance/omega/tf3_walk2_runs/", "engine/kernel/SPEC_S1X_AMEND8_A7.md",
   "engine/crates/holon-kernel-ref/src/walkw_tf3c.rs", "engine/crates/holon-baryo/examples/tf3_walk2/", "engine/kernel/gate_w/tf3c.mjs",
   "engine/crates/holon-unify/examples/join_rate2_joint.rs"]}
]
```
