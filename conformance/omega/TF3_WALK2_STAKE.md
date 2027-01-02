# TF3-WALK-2: the matter excess on the three-flavour walk, every count kept and the tau's act whole

Campaigns 121 and 131, with 117 and 136; `GANTT.md` D9. **DRAFT, third form: not frozen.** No instrument for this stake exists and no
value of it has been computed. Records: `conformance/omega/tf3_walk2_runs/`. The first form is commit `591d826cc`. One adversarial review
read it; the review and what was done with each finding are in `conformance/omega/tf3_walk2_prefreeze/`.

**The question.** The frame makes matter by the order of its two acts: matter travels and is then read, antimatter is read and then
travels. At the measured horizon and at the top quark's own coupling, with three lepton directions, every count kept and the whole of what
the tau's coupling does to a lepton, how much matter does the walk make, and is it the measured amount?

## Seen when this was written

- **TF3-WALK-1** (`TF3_WALK1_{STAKE,AMEND1,AMEND2,AMEND3,RESULTS}.md`): three coupled heavy states, one Dirac mass, every `Delta L = 2`
  term, the tau's weight `p = 1/2` on the heaviest state's direction. At the record's cell the excess comes out with the opposite sign,
  `A_on = -8.4926136e-5`, `-3.2311590e-5`, `-7.3919649e-7` at `phi = 0, pi/4, pi/2` against `A_off = +1.2540163e-3`; the loop has no
  root. Its scan passes `0.8 %` from this stake's horizon, at `n' = 3.2768e4`: `-1.0536160e-4`, `-3.7592460e-5`, `-5.5483609e-7`.
- **DL2-WASH-1** (`DL2_WASH1_RESULTS.md`): with the term on the coupled state's own direction alone the excess stands, `R2 = 0.99979`. Its
  stake says that the record's two sectors "are copies of that single-matrix equation and not the physical lepton and antilepton
  densities", and that the walk on the physical ones is owed (`DL2_WASH1_STAKE.md` section 2).
- **Also read:** `FRAME_JOIN1_STAKE.md`; `RANK_JOIN1_{STAKE,RESULTS}.md`; `THIRD_JOIN1_{STAKE,AMEND4_RESULTS}.md`; `KEYSTONE1_STAKE.md`
  lines 310 to 322; `ONE_TAN_BETA_NOTE.md`; `TABLE_ROWS1_NOTE.md` lines 135 to 153; `JOIN_RATE2_STAKE.md` and its four amendments;
  `holon-baryo/src/{walk,two_sector}.rs`; `STEELMAN.md` lines 118 to 145 and 682; `CAMPAIGNS.md` 117, 121, 131, 136;
  `conformance/baryo/t5/{PREREG,RESULTS}.md`; `ONE_READ1_RESULTS.md`.
- **The washout of one coupled state.** The ruling of 2026-12-14 (`CAMPAIGNS.md` lines 574 to 584, `OWED_PAY_NOTE.md`): the join couples the
  whole, so one coupled state washes at the whole's `K = 2.864`. Two lines of the record ask for `0.745`: `STEELMAN.md` line 140, older
  than the ruling, and `GANTT.md` D9, written on 2026-12-18 (`e837e1a9b`), after it. `0.745` is one copy's at RANK-JOIN-1's coupling and mass,
  `0.601` and `1.8767e16` GeV; at this stake's point one copy's is `K / 3 = 0.955`. This stake takes the ruling and prints both others beside
  with the branch each gives. Which line stands is the research lead's.
- **What the record's walk leaves out, found while this was drafted.** Each recombination takes a lepton and a Higgs and gives a heavy
  state; each decay gives a lepton and a Higgs; the tau's own lepton passes into its right-handed partner and back. In the record's walk
  (`walk::source`, and DL2-WASH-1 and TF3-WALK-1 after it) the heavy state does not get its count back, the Higgs is held at equilibrium,
  and the partner is not there. And the tau's turning in the hot bath is left out: "The `Re Lambda_tau` oscillation commutator omitted by
  design, this is the PURE-READER model" (`t5/PREREG.md`), with the step owed in `t5/RESULTS.md` lines 125 to 128.
- **ACT-SHIFT** (`ACT_SHIFT_NOTE.md`, `lean/CIRISHolon/ActShift.lean`): what the tau's coupling does to a lepton whose count it keeps stands
  whole in the two orders, its turning with its fading. On a walk made exactly with its bath beside it, at made-up strengths, the excess is
  `8.4408e-3`; with the turning in the act `8.4413e-3`, in the travel `4.9981e-3`, left out `6.5962e-3`.
- **JOIN-RATE-2's state.** Its gates are running under its amendment 4 (`430ed7612`); no read number of it exists. What is known of its
  subject: JOIN-PRODUCT-1's product `7.823` against the `1.588` the join asks, `4.93` times.
- **The drafter's programs** (section 2's equations in the limit of short frames, and the walk made frame by frame; not in the repository),
  run off this stake's point only.
  - On two directions with the record's own terms they give the record's numbers: `1.25427e-3` (record `1.2540163e-3`); S-O2 on L-zB
    `-1.25449e-4` (record `-1.2547e-4`); S-O3 `-8.895e-7` (record `-8.897e-7`); at the record's closing strength `2.00311e-3` against the need
    `2.00299e-3`.
  - On three directions, light masses `1 : 3 : 12`, the tau's weights `(1/3, 1/3, 1/3)` and `(0.21, 0.27, 0.52)`, section 2's other rates moved
    with `K` and the turning held at `0.724`. The excess at four rates of the read and its largest on the scan, `1e-3` the unit, the
    need `2.003`; set P's entries run over its nine programs:

    | ONE: `K`, tau | act, set | `0.04` | `0.32` | `1.0` | `3.2` | largest |
    |---|---|---|---|---|---|---|
    | `1.59`, first | WHOLE, R | `4.06` | `2.77` | `1.51` | `0.57` | `4.06` |
    | | WHOLE, P | `5.38` to `6.88` | `3.92` to `5.06` | `2.28` to `2.94` | `0.95` to `1.22` | `5.38` to `6.88` |
    | | FADE, R | `0.75` | `2.12` | `1.60` | `0.62` | `2.14` |
    | | FADE, P | `0.78` to `0.96` | `2.56` to `3.20` | `2.26` to `2.90` | `1.06` to `1.37` | `2.65` to `3.36` |
    | `1.59`, second | WHOLE, R | `3.87` | `2.63` | `1.43` | `0.54` | `3.87` |
    | | WHOLE, P | `4.79` to `6.05` | `3.46` to `4.39` | `2.01` to `2.53` | `0.82` to `1.03` | `4.79` to `6.05` |
    | | FADE, R | `0.56` | `1.67` | `1.36` | `0.59` | `1.70` |
    | | FADE, P | `0.59` to `0.72` | `1.97` to `2.44` | `1.83` to `2.29` | `0.91` to `1.15` | `2.08` to `2.59` |
    | `6`, first | WHOLE, R | `1.90` | `1.46` | `0.75` | `0.19` | `1.90` |
    | | WHOLE, P | `3.85` to `4.78` | `3.85` to `4.49` | `2.37` to `2.75` | `0.69` to `0.84` | `4.19` to `4.92` |
    | | FADE, R | `0.95` | `1.72` | `0.84` | `0.22` | `1.78` |
    | | FADE, P | `0.90` to `1.22` | `2.70` to `3.40` | `2.15` to `2.61` | `0.89` to `1.08` | `2.74` to `3.42` |
    | `6`, second | WHOLE, R | `3.46` | `2.85` | `1.76` | `0.57` | `3.46` |
    | | WHOLE, P | `4.72` to `6.12` | `5.06` to `6.09` | `3.77` to `4.35` | `1.47` to `1.59` | `5.20` to `6.33` |
    | | FADE, R | `0.77` | `1.88` | `1.43` | `0.60` | `1.88` |
    | | FADE, P | `0.71` to `0.96` | `2.58` to `3.22` | `2.68` to `3.16` | `1.49` to `1.69` | `2.85` to `3.45` |

    LOCAL at `1.59`: largest size `0.27` in WHOLE and `0.13` in FADE, sign opposite; THREE at `1.59`: `0.09` and `0.10`, sign opposite. With
    both turnings in the travel ONE's largest is `0.35` to `0.89` on set R and `0.74` to `2.10` on set P.
  - The size at a made-up rate of the tau, six times the record's coefficient, moved by factors from `0.35` to `1.65` and over the top's own
    range of couplings: on ONE in WHOLE with set P `1.2` to `3.4` times the need, with set R `0.37` to `2.1`; in FADE `0.56` to `1.7` and `0.50` to `1.1`.
  - The walk made frame by frame to `z = 14` at `n_M = 16, 32, 64`, every exchange a step of its own: its limit is the equations' within
    `0.4 %` at every rate from `0.04` to `3.2` on every set and act, the equations' own error; the ladder's last difference is at most `4e-6`;
    a steady read gives under `4e-16` with the turning on.
- **The review's numbers** (its table under B1), with its own program at the same two washouts: the largest size with no turning `0.89` to `1.55`
  of the need, with the turning in the travel `0.22` to `0.75`, in the read `0.85` to `3.00`; the tau's partner adds `6` to `26 %` to the largest size.
- **How much of the read is known.** ONE holds no light masses, so its curves at the point lie between the table's. The review finds that a
  cubic in `ln K` through four such washouts gives ONE's largest at a fifth to `0.5 %`, finer than this stake's own error. Nothing was formed at
  the staked point, by the drafter or by the review. LOCAL and THREE stand seven times or more under the need: their lines confirm. The lines
  that carry a question are ONE's, and the number they are read for is `Y`, the size at the rate JOIN-RATE-2 reads.
- **The forecast, stated.** Read 1: on ONE in WHOLE N-MAKES on both sets and both rows; on ONE in FADE N-MAKES with set P, and N-EDGE with
  set R; on LOCAL and THREE N-NONE on every line. Read 2: on ONE in WHOLE J-MORE with set P, `Y` between `1.2` and `3.4`, and J-NOT-DECIDED
  with set R; on ONE in FADE J-NOT-DECIDED with set P, and with set R J-NOT-DECIDED or J-LESS; on LOCAL and THREE J-LESS. Earlier forecasts, in order, for ONE: a root at `f`
  between `1.1` and `2.5` times the record's closing strength; then, with the heavy state's count kept, between `0.5` and `1.3`; then, with the
  Higgs' count too, the largest size `1.2` to `1.7` times the need and J-MORE. All three had the turning beside, deciding nothing.

## 0. The spine and the record, read first

- **The spine, step 5.** `CIRISHolon.StraightLine.step5_no_change_no_matter`: a read that keeps the count and does not change
  leaves matter and antimatter with one count. It runs the two sectors apart. `lean/CIRISHolon/ExcessSum.lean` carries it to one bath and to
  one bath with shared counts: `no_change_no_matter_shared`; the excess as a sum over frames of what the change of the read does to what is
  there, `gap_step_shared`; its sign as a covariance over the tau's three weights, `taken_pairing`; its ceiling, `ceiling`. This stake tests
  none of these. It reads the size, which they leave to the rates.
- **The two orders.** `WalkCPT.antiparticle_frame_walk`: matter's frame is a travel and then an act, antimatter's the act and then the
  travel. The record's sign of an excess names which of the two our matter runs in (`FIRST_HEAT2_D0_RULING.md`); nothing else on the record
  says which, so the branches read the size and the sign is printed.
- **What the act is.** `ActShift.lean`: `acts_one_frame_on`, for any memory the bath keeps, the two orders are one walk with the act moved by
  a frame; `one_act_fades`, `two_acts_turn`: one meeting with the bath fades the lepton, two meetings in a row turn it as well; `turnRead`, the
  act in closed form, a fading and a turning about one axis. A read by a bath made fresh at each frame has the fading alone: that is the
  record's reader (`Read.lean`, ONE-READ-1, `t5/PREREG.md`), and this stake reads it beside the whole act, with lines of its own.
- **The three rows of `PROCESS.md` rule 11.** *One thing or the set:* the set, the densities of one comoving cell. *Which reader, kept or
  fresh:* the tau's partner and the Higgs in the hot bath, fresh for the fading and remembered as long as it takes to turn the lepton; it
  is not HAND-9's reader, kept across the beat. *The joint measured or not:* not measured; lepton and bath meet and the bath is traced out.

## 1. The object

**The densities.** `n` is the leptons' excess over equilibrium as a Hermitian `3 x 3` matrix, `n_ij = <l_i| rho |l_j>`, in the directions
`l1, l2, l3` of the three light neutrinos; `nb` the antileptons', `<lb_i| rhob |lb_j>`. The tau's coupling turns the two alike. The unit is one
lepton direction's equilibrium density, which is the Higgs doublet's too. The clock is `z = M / T`. Below,

- `n + nb = S + i Y` and `n - nb = U + i Z`, with `S`, `U` real and symmetric, `Y`, `Z` real and antisymmetric;
- `nu_j = N_j - N_j^eq`, the heavy states' counts;
- `F` and `H` the sum and the difference of the Higgs doublet that the neutrinos and the top couple to, `T` the net it has passed to the quarks;
- `V` and `L` the sum and the difference of the tau's right-handed partner; `Fd` and `Hd` those of the doublet that the tau and the bottom couple
  to, `Tb` the net it has passed to the quarks, `Hd` and `Tb` counted with the sign that makes `L = Hd + Tb`.

**The frames.** `z_k^2 = z_0^2 + 2 k / n_M` from `z_0 = 0.01`, a frame `h_k` wide (the record's ladder). In a frame:

1. the act on the antileptons: `nb -> R_k nb`;
2. the travel of both together: section 2's equations for everything but the tau's, the top's and the bottom's reactions, by the exponential
   of their integral over the frame; then those reactions one by one, each exact, in one order for both sectors;
3. the act on the leptons: `n -> R_k n`.

`R_k X = X + (c_k - 1) P X (1 - P) + (c_k* - 1) (1 - P) X P`, `c_k = exp(-(kappa + i omega) h_k)`, `P` the projector on the tau's direction `t`,
`t_j = sqrt(w_j)`: the act keeps every count and multiplies what joins the tau's direction to the others. The start is equilibrium with every
coupled heavy state filled (the ruled write, `FirstFillRate.lean`). **The excess is `A = lim n_M (Tr (n - nb) + L)`**, leptons and the tau's
partner together, in the record's physical normalisation (each decay feeds the two sectors a half each).

**Two acts**, each with lines of its own:

- **WHOLE**, the walk's: `kappa` the fading and `omega` the turning, both from the tau's coupling; and in the travel the coupled heavy states'
  own turning of the directions they take (section 2).
- **FADE**, the record's reader: `omega = 0`, and no turning in the travel.

**What stands in the two orders** is what the tau's coupling does to a lepton whose count it keeps, which is step 5's hypothesis. A reaction
moves counts, and every reaction is part of the travel, as the record has the decays. The tau's lepton passing into its partner is one: it
moves the partner's and the Higgs' counts, which the two sectors share.

**The point.** The measured horizon fixes the clock, and the top quark's own coupling the read's turning. From `n' = 3.251362e4`
(`THIRD_JOIN1_AMEND4`), `h = 1.66 sqrt(228.75)`, `M_Pl = 1.220890e19` GeV, `v = 174` GeV and a unit Dirac coupling (all arith):

| number | value | from |
|---|---|---|
| `R0 = M_Pl / (h M) = sqrt(n' / h)` | `35.986395` | every rate a unit of `z` goes as `R0` |
| `M = M_Pl / sqrt(h n')` | `1.351293e16` GeV | `FRAME_JOIN1_STAKE.md` R3 |
| `m1 = v^2 / M` | `2.240521` meV | |
| `K = R0 / (4 pi)` | `2.8637063` | the partners' doubled width, the whole's coupling |
| `y`, the top's own coupling, and its range | `0.567349`; `0.501876` to `0.661965` | `ONE_TAN_BETA_NOTE.md` lines 66 to 72: the top at `172.57` GeV, and at the edges of the record's bar |
| `omega = R0 y^2 / 16` | `0.723967` | the tau's thermal mass with the partners, `y^2 T^2 / 4`, over `2 p`, at `<T / p> = 1/2` |
| `kappa = 4.83e-3 m y^2 R0` | `0.0559482 m` | the record's tree-level rate times the multiplier `m`; `omega / kappa = 12.94 / m` |
| `kappa_c = 4.83e-3 x (1.17630 / 3) x R0` | `0.06815258` | the record's two-direction walk closes here |
| **the need**, `n' eta / (a d)` | **`2.0029903e-3`** | `eta = 6.1e-10`, `a = 1.1100728148769303`, `d = 8.92e-3` |

The tau's coupling is the top's and the bottom's: one coupling on the wall (`ThirdFamily.one_coupling`).

**The light masses** are the walk's rule, `m_j / m1 = mu_j = 1, 4, 12 + 6 sqrt 3`; the measured splittings give `3.99` and `22.40`.

**Three structures of the heavy states.** Which one the walk has is campaign 131's; each is read.

- **ONE.** One coupled state of mass `M` on `l1`, and no process that changes lepton number on `l2` and `l3` while the matter is made.
  It takes its rank from the keystone ("one read couples one copy only", `STEELMAN.md`) and its direction from the join (`m1 = v^2 / M`,
  FRAME-JOIN-1). The keystone's own sentence puts the coupled state along the tau: "The same read gives the neutrino's Dirac matrix rank one,
  along the same class as the tau ... its one massive state is the tau's partner" (`KEYSTONE1_STAKE.md` lines 315 to 318). There the excess is
  `0` at every strength (`ExcessSum.unread_no_matter`, G-ALONG). **That the coupled state's partner is the lightest neutrino and not the tau's
  own direction is a premise of this stake, owed by 131.**
- **LOCAL.** As ONE, with the rule's `m2` and `m3` acting on `l2` and `l3` as local `Delta L = 2` terms at every temperature, and no source
  there. Where the matter is made this stands outside the local term's own regime: `4 pi v^2 / m3 = 7.6e15` GeV, and a thermal pair's energy is
  above it until `z = 7.6`.
- **THREE.** TF3-WALK-1's: one Dirac mass, orthogonal directions, `M_j = M / mu_j`, `K_j = K mu_j`, each filled at the start and each a
  source.

**Two rows for the tau**, the weights `w_j` of its direction on `l1, l2, l3`:

- **row D**, the walk's leading order: `(1/3, 1/3, 1/3)` (`TABLE_ROWS1_NOTE.md`, the democratic mixing);
- **row M**, the measured mixing at NuFIT 6.0's best fit (`SOURCES1.md` lines 44 to 51): `(0.21105, 0.27069, 0.51826)` (arith).

## 2. The terms

With `D_j = K (z / mu_j) K1/K2(z_j)`, `z_j = z / mu_j`, `N_j^eq = z_j^2 K2(z_j) / 2`, `W_j = K z_j^3 K1(z_j) / 4` for a coupled state (and `0`
for none), the two-body rates `G, P, B, E` below, each a symmetric `3 x 3` table a unit of `z`, `k = 2 kappa`, `s = t.S.t`, `u = t.U.t`, and
`[j]` on the diagonal element `i = j` alone:

```
nu_j'  = - D_j nu_j + W_j (S_jj + F) - dN_j^eq/dz                                        every count kept
S_ij'  = [j] (D_j nu_j - W_j F)          - (W_i + W_j) S_ij / 2                          decays
         - ((G_ii + G_jj)/2 - G_ij) S_ij                                                 l phi <-> lb phib
         - ((P_ii + P_jj)/2 + P_ij) S_ij + [j] 2 P_jj F                                  l l <-> phib phib
         - ((B_ii + B_jj)/2 + B_ij) S_ij + [j] 2 B_jj F                                  l lb <-> phi phib
         - ((E_ii + E_jj)/2 - E_ij) S_ij - g S_ij                                        l phi <-> l phi; gauge pairs
         - t_i t_j (k/3) (3 s - 2 V - Fd)                                                l <-> the tau's partner
F'     = sum_j [D_j nu_j - W_j (S_jj + F) + 2 (P_jj + B_jj) (S_jj - F)] - g F - q F       q the top's rate
U_ij'  = - [j] W_j H - (W_i + W_j) U_ij / 2
         - ((G_ii + G_jj)/2 + G_ij) U_ij - [j] 2 G_jj H
         - ((P_ii + P_jj)/2 + P_ij) U_ij - [j] 2 P_jj H
         - ((B_ii + B_jj)/2 - B_ij) U_ij - ((E_ii + E_jj)/2 - E_ij) U_ij
         - t_i t_j J,                                                                    J = k (u - 2 L - Hd)
H'     = - sum_j (W_j + 2 G_jj + 2 P_jj) (U_jj + H) - q (H - T + Tb/3),                  T'  = q (H - T + Tb/3)
V'     = (k/3) (s - 6 V + Fd) - g_V V,                                                   L'  = J
Fd'    = (k/3) (s + 2 V - 3 Fd) - (g + q) Fd
Hd'    = J - q (Hd - Tb + T/3),                                                          Tb' = q (Hd - Tb + T/3)
```

**What is kept.** With the act on and `g = q = 0`, the passing off: `2 sum_j N_j + Tr S + F`. On every line, at every moment:
**`Tr U + L = H + T`** and **`L = Hd + Tb`**, hypercharge in the bath's own counts.

**The imaginary halves.** `Y_ij` and `Z_ij` have no source. What a process takes from `n_ij` by the element `ji` of a partner changes its sign
on them, so `P_ij`, `B_ij` and `g` stand otherwise than on the real halves. With a bar for the half sum over `ii` and `jj`, the loss of each:

| element | decays | `G` | `P` | `B` | `E` | gauge pairs |
|---|---|---|---|---|---|---|
| `S_ij` | bar | bar `- G_ij` | bar `+ P_ij` | bar `+ B_ij` | bar `- E_ij` | `g` |
| `Y_ij` | bar | bar `- G_ij` | bar `- P_ij` | bar `- B_ij` | bar `- E_ij` | `0` |
| `U_ij` | bar | bar `+ G_ij` | bar `+ P_ij` | bar `- B_ij` | bar `- E_ij` | `0` |
| `Z_ij` | bar | bar `+ G_ij` | bar `- P_ij` | bar `+ B_ij` | bar `- E_ij` | `g` |

**The coupled states' own turning**, in WHOLE alone, is part of the travel: `(S + i Y)_ij' = ... - i (p_i - p_j) (S + i Y)_ij` and the same for
`U + i Z`, with `p_j = (R0 / 16) phi(z_j)` for a coupled state and `0` for none. `phi(x) = I(x) / I(0)` is the lepton's forward scattering on
the Higgs pair and on the heavy state, with the partners' on theirs: with `a = x^2`, `f(v) = 1/(e^v - 1) + 1/(e^v + 1)`, `E = sqrt(c^2 + a)`,
`s1, s2 = 2 b (E -+ c)`,

```
I(x) = int b db e^-b { int c dc f(c) [2 + (a / 4bc) ln|(4bc - a)/(4bc + a)|]
                     + int (c^2 / E) dc f(E) [2 + (a / 4bc) (ln|(s2 - a)/(s2 + a)| - ln|(s1 - a)/(s1 + a)|)] },      I(0) = pi^2
```

`phi` is `0.656` at `x = 1`, `0.330` at `2`, turns its sign near `4.4`, and falls as `-79 / x^4` (arith). At high temperature this turning is
three times the tau's. Its place is the travel: it comes with the decays, which the travel holds.

**The two-body rates.** `R0 F_s (1 / (128 pi^2)) int dx sqrt(x) K1(sqrt x) s(x)`, `x = s / T^2`, Boltzmann statistics, massless legs, with
`s(x) = (1 / (8 pi x)) int_0^x dw (...)`, `w = -t/T^2`, `D^j_s = 1 / (x - a_j + i x g_w)`, `D^j_t = -1 / (w + a_j)`, `D^j_u = -1 / (x - w +
a_j)`, `a_j = z_j^2`, `g_w = 1 / (4 pi)` the width over the mass with the partners, running with `s` as in TF3-WALK-1:

| rate | integrand | the on-shell part |
|---|---|---|
| `G_ij` | `4 sqrt(a_i a_j) w Re[D_s^i D_s^j* + D_u^i D_u^j + (D_s^i D_u^j + D_u^i D_s^j*) / 2]` | for `i = j`, `|D_s|^2 -> |D_s|^2 - pi delta(x - a) / (a g_w)` |
| `P_ij` | `2 sqrt(a_i a_j) x [D_t^i D_t^j + D_u^i D_u^j + (D_t^i D_u^j + D_u^i D_t^j) / 2]` | none |
| `B_ij` | `4 w (x - w) D_t^i D_t^j` | none |
| `E_ij` | `4 x (x - w) (Re[D_s^i D_s^j*] + D_u^i D_u^j)`: `l phi <-> l phi` and `l phib <-> l phib` | for `i = j`, as `G` |

- The decays carry the on-shell part, at the record's `W_j`; `F_s` multiplies what is left.
- **`F_s = 3`**, the partners' factor in this stake's statistics: "With Boltzmann statistics the divisor is `2` and `F_susy = 3`"
  (`DL2_WASH1_STAKE.md` line 166). That count is for the operator behind `G` and `P`; on `B` and `E` it is assumed. `F_s = 2`, the primary of
  DL2-WASH-1 and TF3-WALK-1, stands beside.
- At low temperature `G_ij = P_ij = (3 R0 F_s / (16 pi^3)) mu_i mu_j / z^2`: with the Higgs held the net rate on a direction is `c_j / z^2`,
  `c_j = 3 R0 F_s mu_j^2 / (4 pi^3) = 2.611387, 41.78219, 1309.3895` at the point (arith).
- **A local term** on `l_j` is `M_j D^j -> - mu_j / M` in every channel: `G` and `P` among such directions are the low-temperature form at
  every `z`, `B = E = 0`, and the crossed terms with `l1`'s state keep that state's own `D`.
- **The phases.** Every mass and every `t_j` is real. The Majorana phases then enter as signs of `G_ij`, `P_ij` for `i != j` against the tau's
  row; all are taken zero, and the three other sign patterns are printed beside. Any other phase makes these two rates complex and is not read.

**The gauge pairs.** A lepton pair, or a Higgs pair, meets and goes into everything the unified force joins to it, blind to the direction:
`g = (R0 / (16 pi^2)) sigma`, constant in `z`, with at `alpha_U = 1 / (8 pi)`

```
sigma   = (50 + 7.92) / (64 pi) + (6.48 (L0 - 1) - 4) / (32 pi),      L0 = 2 (ln 2 + (1 - 2 gamma_E) / 2) + ln(32 / 3)
sigma_V = 31.68 / (64 pi) + 2.88 (L0 + ln(5/4) - 1) / (32 pi)
```

- The first part of `sigma` is one gauge boson into every pair of the light content with its partners: SU(2) `4 pi alpha^2 (7 x 3/2 + 2)`,
  hypercharge `(8 pi / 3) (1/2) (11 x 3/2) (3/5)^2 alpha^2`. The second is two gauge bosons through an exchanged lepton,
  `(g_U^4 / 8 pi) [4.5 (L0 - 1) - 4]` for SU(2) with itself, `1.8 (L0 - 1)` with hypercharge and `0.18 (L0 - 1)` for hypercharge with
  itself, the exchange cut at the lepton's thermal mass `3 g_U^2 T^2 / 16`. `sigma = 0.4158065`, **`g = 0.0947567`** at the point (arith).
- The tau's partner meets by hypercharge alone, at twice the lepton's: four times the one-boson part, sixteen times the two-boson part, cut at
  `3 g_U^2 T^2 / 20`: `sigma_V = 0.238411`, **`g_V = 0.054331`** (arith).
- This is tree level with one cut, so both are read at a half, at one and at twice, together.

**The top's and the bottom's exchange.** The top's coupling passes the Higgs' count to the quarks and back and takes its common excess; the
bottom's does the same to the other doublet, at the same rate. The tau's own lepton goes at `2 kappa`, twice what its act takes from what joins
it to the others; the quarks' coupling is the tau's and they have three colours, so their rate is `6 kappa` and the strong force adds to it. It is
read at three rates:

- `q = 6 x 4.83e-3 y^2 R0 = 0.335689`, the record's tree-level rate at the top's own coupling, whatever the read's rate is;
- `q = 6 kappa`, the same with the read's own multiplier;
- at once: `F = Fd = 0`, `H = (17 N - 3 L) / 35`, `Hd = (17 L - 3 N) / 35`, `N = H + T`.

**Two sets of terms.** They are two sets and not two ends: the excess does not move one way with either rate.

- **Set P**, the primary: everything above, in `9` programs, three gauge rates by three rates of the top.
- **Set R**, in `1` program, the walk's own reactions alone: the decays and the two pair reactions `G` and `P`. `B = E = g = g_V = q = 0` and no partner. No
  rate enters it besides the record's `K`. It switches off reactions that do act at the join.

**Left out of both, and named**, with what is known of each off the point: the exchange between leptons and sleptons (one pool, as the record
has it); the top quark's `Delta L = 1` scatterings; the heavy states' own pairs, `N N <-> l lb` and `phi phib`, the crossing of `B` at the same
coupling (`B`'s own effect on ONE's largest is at most `3 %`); the return of gauge pairs into other lepton directions, at most `9/50` of the
one-boson part; the unified group's heavy gauge bosons; the muon's read, `1/283` of the tau's; the thermal masses of the decay's legs; the
strong force on the quarks' rate; momenta and quantum statistics in the rates.

**The tail.** Past `Z1 = 60` the frames give way to their own limit, with the counts of the sum as above, those of the net in the unit of
`Q = n_M (n - R nb)`, and `A X = (kappa + i omega) P X (1 - P) + (kappa - i omega) (1 - P) X P`:

```
(S + iY)' = L_S - A (S + iY),        Q' = L_U - A Q - (1 / (2 z^2)) A (S + iY)
```

`L_S` and `L_U` the travel above, to `Z_T = 60 x 2^15`. What is left past `Z_T` is at most `2 max_j c_j / Z_T = 1.332e-3` of the net's largest
element.

## 3. The reads and their branches

**A row** is one structure, one row of the tau, one act and one program: 120 rows. **A line** is a row's structure, tau and act with one set of
terms: twenty-four lines. The walk's own are the two of ONE in WHOLE with set P, rows D and M. The other twenty-two are read the same way
and say which piece the answer needs.

**The size and its error.** `f(n_M) = n_M (Tr (n - nb) + L)` at the end of the tail, `r_mid = 2 f(64) - f(32)`, `A = 2 f(128) - f(64)`. `dA = |A -
r_mid| + e_T + |A - A'| + r_Z`, all absolute: the frames; the tail (G-TAIL); the tables, `A'` the same on tables made with half the nodes; what
is left past `Z_T`.

**Read 1: is there a rate of the read at which the walk makes the measured matter?** At the top's own coupling, `|A(kappa)|` on
`kappa = 0.04 x 10^(i/10)`, `i = 0 .. 19`: from the rate the Standard Model's own content gives there (`m = 0.767`, `0.0429`) to `47` times the
record's closing strength. The turning stays at `omega`. Every local maximum inside is refined by golden section in `ln kappa` to `2^-12`; an end
of the scan where `|A|` is largest is taken as it stands and named. `X = max |A|`, `need` the point's, and `1.15` the record's band on `d`
(`FRAME_JOIN1_STAKE.md` "The band"; `DL2_WASH1_STAKE.md` W-BAND).

| a line's branch, tested in order | condition | what it states |
|---|---|---|
| N-NOT-READ | a gate red, or `dA > 0.02 max(need, X)` at the largest on a program | no read |
| N-NONE | `X + dA < need / 1.15` on every program | at no rate of the read on the scan does the walk make the measured matter at the measured horizon |
| N-MAKES | `X - dA > 1.15 need` on every program | at some rate it makes the measured matter or more; every `kappa` on the scan at which `|A| = need` is found by bisection in `ln kappa` to `2^-30` and printed with its `dA`; between two of them the walk makes more than the need |
| N-EDGE | otherwise | the need lies within the record's band, the walk's error or the bath's spread |

Exactly one branch fires on each line.

**Read 2: what does it make at the rate JOIN-RATE-2 reads?** Made after JOIN-RATE-2's two reads are committed. One coupling `y` sets the read's
fading, `kappa(y) = 4.83e-3 m(y) y^2 R0`, its turning, `omega(y) = R0 y^2 / 16` (`0` in FADE), and the top's tree-level rate, `6 x 4.83e-3 y^2 R0`;
the horizon stays. `y` runs over the top's own range, `0.501876` to `0.661965`: the edges of JOIN-RATE-2's MET on the top's mass, `1.03 m_t =
172.28` and `0.97 m_t = 172.86`. `m(y)` is that stake's module, its program unchanged, at five equally spaced couplings of the range, with the
polynomial of degree four through them; `e_m` is the largest relative difference from it, on the range, of the parabola through the first, the
third and the fifth. Three multipliers: `(1 - e_J) (1 - e_m) m`, `m`, `(1 + e_J) (1 + e_m) m`, `e_J = m_D / (pi T)` that stake's ruled error.

For each program of a line and each multiplier, `Y = |A| / need` at nine equally spaced couplings gives an interval: from its smallest (`0` where
`A` changes its sign) to its largest, widened by the largest `dA / need` and by an eighth of the largest second difference, what a straight
line between two points can miss. `Y` at the central multiplier and at `y = 0.567349` is printed for every row.

| a line's branch, tested in order | condition | what it states |
|---|---|---|
| J-NOT-READ | JOIN-RATE-2 gives P-NOT-READ, G-J red, N-NOT-READ on the line, or `dA > 0.02 max(need, |A|)` at a point | no joint read |
| J-MET | every interval lies in `[1 / 1.15, 1.15]` | one tan beta serves the top and the matter excess on this line, within the record's band |
| J-MORE | every interval lies above `1.15` | at the top's own coupling the walk makes more than the measured matter, `Y` times it |
| J-LESS | every interval lies below `1 / 1.15` | it makes less |
| J-NOT-DECIDED | otherwise | the rate's ruled error, the top's range or the bath's spread crosses an edge of the band; `Y`'s whole range is printed |

## 4. Gates (a red gate means no staked read is taken)

`u = 2^-53`; `N` the frames of a run; "the record's modes" are FADE with the Higgs held at equilibrium, no count given back to the heavy
states, no partner, TF3-WALK-1's cross elements, its `F_s = 2` and its masses. Every gate prints every red row. Each plant has to be convicted by
its gate.

| gate | what it reads | green when | plant and its failing number |
|---|---|---|---|
| G-TF3 | the walk in the record's modes at the record's cell, `p = 1/2`, `phi = 0, pi/4, pi/2`, and the coupled state alone | TF3-WALK-1's four values, `-8.4926136e-5`, `-3.2311590e-5`, `-7.3919649e-7`, `+1.2540163e-3`, each within its own printed `e(A) + e_T + e_rest`, and `dA` | P-TF3: the heavy state's count given back: off by more than `0.1` of each |
| G-NEED | the record's modes, the coupled state alone, `p = 1/2`, at the point's `K` and `kappa_c` | the need within `2.151e-4` of itself `+ dA`: `e_m / m_c` of the located closing strength, `|A|` rising with `kappa` more slowly than `kappa` | P-NEED: `kappa_c` without its `1.17630`, off by more than `0.1` |
| G-KEEP | (a) set P's terms with the act on, `g = g_V = q = 0` and the passing off, every structure: `2 sum_j N_j + Tr S + F` after every frame; (b) every row: `Tr U + L - H - T` and `L - Hd - Tb` after every frame | (a) within `16 N u` of its start, its largest term the unit; (b) within `16 N u max|U|` | P-KEEP: the Higgs of each decay not counted, off by more than `0.1`; P-HYPER: `G` left out of `H'`, above `0.01 max|U|` on set R |
| G-EQ | the frames' limit at `60` against the tail's own program started at `Z0`, which builds section 2's rates by itself and carries the exchanges inside its equations; every row, at `kappa_c` and `0.5` | every element of the state within the two errors summed | P-EQ: the order term halved, `A` off by a half |
| G-SWAP | the two sectors' orders exchanged, every row | the net is the same number with the other sign, in every bit | P-SWAP: the leptons acted on first in both, not opposite |
| G-STEADY | an act of one strength in every frame, `kappa / n_M` and `omega / n_M`, every row | `|f| <= 64 N n_M u max|S|` | P-STEADY: on ONE in WHOLE at `n_M = 32`, `kappa = 0.5`, the act of the frame nearest `z = 2` made `1.5` times as strong: above a hundred times the bar |
| G-ALONG | the tau along `l1`, every row | the net is `0` in every bit | P-ALONG: weights `(1 - 1e-6, 1e-6, 0)`, not `0` |
| G-FLAT | ONE with the weights `(w, 1 - w, 0)` against `(w, (1 - w)/2, (1 - w)/2)`, `w = 1/3`, every program and act | equal within `64 N n_M u max|S|` | P-FLAT: the same on LOCAL, where the two directions differ |
| G-CROSS | LOCAL at light masses `1 : 4 : 4`, where a turn of `l2` into `l3` changes nothing: row M's weights `(w1, w2, w3)` against `(w1, w2 + w3, 0)`, every program and act | equal within `64 N n_M u max|S|` | P-CROSS: the sign of `G_23` turned, off by more than `0.01` |
| G-BATH | runs from a set start at constant rates: (a) the gauge pairs alone over `139/32` of a unit of `z`; (b) the same with the turning of the act; (c) the exchanges alone, `q = 0.335689`, `kappa = 0.3`, over `100`; (d) the passing alone on `s, V, Fd` over `1` | (a) `S` falls by `exp(-g z)` and `U` stays, within `16 N u`; (b) the net across the tau's direction is `exp(-g z / 2) [cos(W z) + (g / 2W) sin(W z)]`, `W^2 = omega^2 - g^2 / 4`, within the ladder's last difference, itself under `1e-5`; (c) `H` and `Hd` are what "at once" gives for the run's own `N` and `L`, within `64 N u`; (d) the exponential of section 2's `3 x 3` block, within the ladder's last difference, itself under `1e-5` | P-BATH: the antileptons turned the other way: `cos(omega z)`, off by more than `0.1` |
| G-LOW | `z^2 G_ij / (R0 F_s)` and `z^2 P_ij / (R0 F_s)` at the lighter heavy state's `z_j = 40, 80, 160`, by the parabola in `1 / z^2` through the three | `3 mu_i mu_j / (16 pi^3)` within `1e-5` of itself | P-LOW: the crossed channel terms dropped, `2/3` of it |
| G-ON | twice the on-shell part taken out of `G_jj` at `F_s = 1`, `g_w = 1 / (8 pi)` | `W_j` at `K = R0 / (8 pi)` within `1e-12` of itself | P-ON: the width `1 / (4 pi)`, a half of it |
| G-RATE | every `G, P, B, E`, every crossed term and `phi` by a second program, at `z = 0.02, 0.05, 0.1, 0.3, 1, 2, 3.27, 5, 10, 30, 100, 300`; and the diagonal `G`, `P` against TF3-WALK-1's own `F_s`, `F_t` (`x_tf3.rs`) | a rate within `1e-8` of the largest single term of its integrand's sum; `phi` within `1e-6` | P-RATE: the `u` channel's sign turned |
| G-TAIL | the tail at a step and half of it | the contraction at least `3` where the difference is above `48 N_T u max|Q|`; `e_T` is that difference | P-TAIL: one act and one travel a step in place of a half, one and a half: `2` |
| G-ODE | the tail's equations against the walk's own frames carried on from `60` to `120`, every row at `kappa_c` | every element of the state at `120` within the two errors summed | P-ODE: the `Delta L = 2` rates dropped past `60`: on THREE the net moves by more than `0.01` of its largest element |
| G-K | the kernel against the referee | the end state of every run of both reads equal in every bit | P-K: one word of an end state to its next number; P-KT: one table entry changed by `2^-20` of itself on the kernel's side |
| G-BRANCH | the branch program on made-up scans and intervals, one for each branch of both reads and one on each edge | each fires its own branch | P-BRANCH: the need made ten times larger on ONE's own scan: `X` about `0.3` of it, N-NONE |
| G-REC | every string quoted from the record, from its file | found | P-REC: `8.4926136e-5` read as `8.4926137e-5` |
| G-J (read 2 alone) | JOIN-RATE-2's line P and the top's mass at `y = 0.567349` through the joint program | its committed line, every printed figure; `172.57` GeV to the record's figures; where that line has a root, `kappa(y_J) = kappa_c` within `1e-9` of itself | P-J: `m_c` times `1.01` |

Each plant is nonzero in the sector the plant acts on: the tables (P-LOW, P-ON, P-RATE, P-KEEP, P-HYPER, P-TF3, P-CROSS), the act (P-SWAP,
P-STEADY, P-ALONG, P-NEED, P-BATH), the directions (P-FLAT), the order term (P-EQ), the tail (P-ODE, P-TAIL), the kernel's records (P-K, P-KT),
the scan (P-BRANCH), the strings (P-REC), the joint closure (P-J). Off the point, on ONE and LOCAL at `K = 1.59`, `n_M = 32`, the drafter's
frames convict P-STEADY (`5e3` times its bar), P-ALONG (`2e-8`), P-FLAT (`2e-4`) and P-CROSS (`10 %`), and keep G-SWAP, G-STEADY, G-ALONG,
G-FLAT, G-CROSS and G-KEEP's second half. G-BATH's four runs were made at their own constants, which are no number of the read: (b) is `2e-8`
from its form and its plant `0.19`, (c) `3e-15`, (d) `1e-6` at a last difference of `3e-6`.

## 5. Printed beside, deciding no branch

Made by the tail's own program started at `Z0`, which G-EQ ties to the walk, with the branch each row would carry.

- On every row: `X`, the rate it is at, the sign, every root, the need over `1.15` and times `1.15`, and `Y`.
- **Both turnings in the travel**, on ONE (20 rows): the reading the review gives its B1.
- **The passing into the partner in the two orders too**, its two kinds that move one lepton alone, on ONE with set P at `g` (12 rows).
- **The pieces of WHOLE**, on ONE with set P at `g` and `6 kappa` (8 rows): the tau's turning alone; the coupled state's alone; `omega` a half and
  twice.
- **What each count is worth**, on ONE at `g` and `6 kappa`, both acts (12 rows): the Higgs held; no count given back to the heavy state; no partner.
- **One copy's washout**, `K / 3 = 0.955`, and **`K = 0.745`**, on ONE (80 rows): the coupled state's coupling squared `1/3` and `0.26015` of the
  whole's, `M` as it is.
- **`F_s = 2` and `1`**, on ONE with set R and with set P at `g` and `6 kappa` (16 rows).
- **LOCAL and THREE**, with set R and with set P at `g` and `6 kappa`: the three other sign patterns (48 rows); the measured light masses (16 rows);
  LOCAL with its terms on from `z = 3.96` alone (8 rows); every structure at the record's cell, `p = 1/2`, `K = 2.8641865924810377`,
  `kappa = 0.03936503864352331` (12 rows).
- **After read 2, on ONE: the coupling at which the walk makes the measured matter**, every root of `|A(kappa(y), omega(y))| = need` in `y` on `[0.05,
  1.5]` at the central multiplier, with its tan beta and its top mass (40 rows); and **the weight `w1` of the tau on the coupled direction at which
  it does so at the top's own coupling**, the rest shared evenly (20 rows): the number 131 has to give.
- **The ceiling**: `kappa` is at least `2 need / int dz c(z) / z^2` in FADE, `c(z)` the antileptons' excess's largest eigenvalue (`ExcessSum.ceiling`).
- **The count of reads.** Twenty-four lines, 120 rows, one read each and one joint read each. Beside, each deciding nothing: 292 rows.

## 6. Instrument, named here and built after the freeze

- **The kernel tier**: one hand-written WebAssembly unit, a fork of lane W3 (`engine/kernel/fork_tf3/`) on pages of its own: every kept
  fragment by digest, the memory line raised, the frames of one run on the run's tables, the read's strength and the exchanges' by the certified
  `$a_exp`. The state is `nu`, `S`, `F`, `V`, `Fd`, `U`, `H`, `T`, `L`, `Hd`, `Tb`, `Y`, `Z`: 29 numbers. A frame's record holds the
  exponential of a `7 x 7` block with its source on `nu`, `S_jj` and `F`, of a `4 x 4` block on `U_jj` and `H`, and of six `2 x 2` blocks on the cross
  elements' two halves, each of the frame's integrated rates (the first term of Magnus; what it leaves goes with the ladder), and the cosine and sine
  of the act's turning. The exchanges are the kernel's own steps, so the tables do not depend on `kappa`. No graphics card. It is specified by
  `engine/kernel/SPEC_S1X_AMEND8_A7.md`, committed alone before the build.
- **The referee**: Rust, `engine/crates/holon-kernel-ref/src/walkw_tf3c.rs`, the same operations in the same order.
- **The tables**: Rust, `engine/crates/holon-baryo/examples/tf3_walk2/`. Pinned files (`walk.rs`, `two_sector.rs`, `lib.rs`) are not edited.
- **The host**: `engine/kernel/gate_w/tf3c.mjs`: the scan, the roots, the tail, the second programs of G-EQ and G-RATE, the branches.
- **The joint program**: `engine/crates/holon-unify/examples/join_rate2_joint.rs`, JOIN-RATE-2's module unchanged.
- The read is made twice, in order, and the bytes are compared.

## 7. What each outcome states, what the size rests on, and what is owed

- **N-MAKES on a line.** With that structure, that act and those terms the walk at the measured horizon and the top's own coupling makes the
  measured matter or more at some rate of the read. On ONE it does so with the coupled state on the lightest neutrino's direction, a premise
  owed by 131; on the keystone's own direction, along the tau, it makes none.
- **N-NONE on a line.** With that structure and act the frame's mechanism does not make the measured matter at the measured horizon at any
  rate of the read on the scan. The excess then needs another structure, and campaign 131 has to give it.
- **ONE makes it and LOCAL, THREE do not, on set P.** On the three structures read, the excess stands where the lepton directions the coupled
  state leaves free stay free while the matter is made: there the two heavier neutrino masses are not the work of anything that changes lepton
  number in the bath at `1e15` to `1e16` GeV. That is for 131 to show of the rule's masses.
- **J-MET on ONE in WHOLE with set P.** On that line's premises one tan beta serves the top and the excess within the record's band.
- **J-MORE there.** At the top's own coupling the walk makes `Y` times the measured matter. The coupling at which it makes the measured amount
  is another one, printed with its tan beta; and so is the weight of the tau on the coupled direction at which the top's own coupling makes it.
  The one-tan-beta debt stands, with its size and its sign.
- **J-LESS there.** The same with the sign turned.
- **WHOLE against FADE.** Their difference is what the turning is worth. The record's rows made with the two-direction walk stand on the fading
  alone: FIRST-HEAT-1 and 3, RANK-JOIN-1, and the product `1.588` and tan beta `53.04` of campaign 136. Where the two acts part on ONE, those rows
  move with the act, and each is named in the results file with the number it has to be read at again.
- **What the size rests on, on every line:**
  - *The read's strength belongs to the frame and not to the moment.* Matter is read at the end of its frame with that frame's strength,
    antimatter at the start of the next with the next one's (`StraightLine.one_frame_apart`). Read with one strength at one moment the two
    come out alike (`ActShift.one_strength_no_matter`). This is step 5's mechanism itself. The record weighs it nowhere else, and the results
    file says so.
  - *The act stands once a frame*, as in the record's walk. Standing at each of a frame's five hops, a fifth of it each time, it is the walk of
    five times as many frames, and the excess is a fifth.
  - *Every reaction stands in the travel*, the passing into the partner with them; with it in the two orders too, the side rows of section 5.
  - *Which order is matter's* is not read.
- **Owed beside every outcome:** which structure the walk has and where the coupled state points (131); which washout one coupled state has
  (`2.864` by the ruling, `0.745` by D9's row); the terms section 2 names as left out; the gauge rate past tree level; the search of section 8.
- **The score.** No outcome of this stake moves it by itself.

## 8. Prior art

- Lepton flavour as a density matrix in the making of matter: Barbieri, Creminelli, Strumia and Tetradis, hep-ph/9911315; Abada,
  Davidson, Josse-Michaux, Losada and Riotto, hep-ph/0601083. Three heavy states with their own directions in one matrix: Blanchet, Di
  Bari, Jones and Marzola, arXiv:1112.4528.
- The leptons' turning by their thermal masses beside the fading, and gauge pairs acting on the even part of the flavour matrix and holding the
  turning down: Beneke, Garbrecht, Fidler, Herranen and Schwaller, arXiv:1007.4783. At the join the gauge pairs run at `0.095` against a turning of
  `0.724`, so they do not hold it down.
- The Higgs' own count, the partners' and the quarks' that share it: Buchmüller and Plümacher, hep-ph/0104189; Nardi, Nir, Racker and Roulet,
  hep-ph/0512052; the same at finite rates: Garbrecht and Schwaller, arXiv:1404.2915. Known to this stake from their titles and abstracts; the
  reading is owed with the results.
- The rates: Buchmüller, Di Bari and Plümacher, hep-ph/0401240; Plümacher, hep-ph/9604229; the on-shell part taken out, Giudice, Notari,
  Raidal, Riotto and Strumia, hep-ph/0310123. The tau's rate: Garbrecht, Glowna and Schwaller, arXiv:1303.5498.
- The excess from the two orders of the frame is the record's own (`PRIOR_ART.md`, step 5's rows). `PRIOR_ART.md` owes a search "before any
  statement of viability" at `1e16` GeV; TF3-WALK-1's results record two searches of 2026-12-16 that found no source at this washout. The search
  on three directions with every count is owed before N-MAKES or J-MET leaves the repository.

misfits: M-SOLVED-THEN-PREDICTED, M-BAR-FROM-THE-READ, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR, M-REGIME,
M-FIRST-VIOLATION-ONLY, M-JOINT-PASS-REGION, M-HUGE-TIMES-TINY, M-LOOP-BLIND, M-HOMOG

- **M-SOLVED-THEN-PREDICTED.** TF3-WALK-1's and DL2-WASH-1's values and the record's closing strength enter as gates alone. The drafter's
  and the review's off-point runs, how much of the read they give away, and the forecast in all its forms are stated at the top.
- **M-BAR-FROM-THE-READ.** The edges are the need, from the measured horizon and `eta`; the record's band of `1.15`; `0.02`, the record's
  ceiling; and JOIN-RATE-2's own frozen edges on the top's mass. None comes from a value of this stake.
- **M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR.** Section 4's last paragraph.
- **M-REGIME.** Boltzmann statistics and massless legs in the rates, the bath's own statistics in the two turnings; the unit Dirac coupling at
  `v = 174` GeV, the partners light; `F_s` in the supersymmetric limit; the gauge rate at tree level, read at a half and at twice; the top's rate
  read at three values; LOCAL outside its own regime until `z = 7.6`.
- **M-FIRST-VIOLATION-ONLY.** Every gate prints every red row.
- **M-JOINT-PASS-REGION.** A line's branch is a condition on every one of its programs; what is left over is N-EDGE or J-NOT-DECIDED. J-MET is a
  band and not a crossing, so a wider error makes it harder and not easier.
- **M-HUGE-TIMES-TINY.** The exponentials of a complete washout underflow to `0`, the exact solution; the blocks and the exchanges are exact
  exponentials, so no rate times a step is bounded by stability.
- **M-LOOP-BLIND.** "Loop" names the record's closed iteration of the join; no holonomy is read.
- **M-HOMOG.** "Local" names a term without an exchanged state's propagator; nothing is placed in space.

witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`, `CIRISHolon.ExcessSum.no_change_no_matter_shared`,
`CIRISHolon.ActShift.acts_one_frame_on`

```prereview
[
 {"kind": "stake", "id": "READ1", "quantity": "max |A| over the need, a line on set P",
  "margin": 0.02, "margin_reason": "a row is read only with dA at most 0.02 of the larger of the need and |A| (section 3)",
  "regions": [{"name": "N-NONE", "hi": 0.85}, {"name": "N-MAKES", "lo": 1.17}],
  "separates": [["one coupled state, the others free", "the other directions washed"]],
  "table": [
   {"hypothesis": "one coupled state, the others free", "label": "ONE in WHOLE on set P, both rows, K 1.59 and 6", "reads": [2.09, 3.43], "expect": "N-MAKES"},
   {"hypothesis": "the other directions washed", "label": "LOCAL in WHOLE on set P at K 1.59", "reads": [0.088, 0.139], "expect": "N-NONE"},
   {"hypothesis": "the other directions washed", "label": "THREE in WHOLE on set P at K 1.59", "reads": [0.026, 0.044], "expect": "N-NONE"}]},
 {"kind": "plant", "id": "P-BRANCH", "stake": "READ1", "lands": 0.3, "must": "N-NONE"},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "dA": ["within", "over"], "size": ["under", "across", "over"]},
  "branches": [
   {"id": "N-NOT-READ (gate)", "when": {"gates": ["red"]}},
   {"id": "N-NOT-READ (dA)", "when": {"dA": ["over"]}},
   {"id": "N-NONE", "when": {"size": ["under"]}},
   {"id": "N-MAKES", "when": {"size": ["over"]}},
   {"id": "N-EDGE", "when": {}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"join": ["read", "not read"], "intervals": ["all in the band", "all above", "all below", "mixed"]},
  "branches": [
   {"id": "J-NOT-READ", "when": {"join": ["not read"]}},
   {"id": "J-MET", "when": {"intervals": ["all in the band"]}},
   {"id": "J-MORE", "when": {"intervals": ["all above"]}},
   {"id": "J-LESS", "when": {"intervals": ["all below"]}},
   {"id": "J-NOT-DECIDED", "when": {}}]},
 {"kind": "numbers", "cited": [
   {"value": "-8.4926136e-5", "source": "conformance/omega/tf3_walk1_runs/READ1.txt"},
   {"value": "-3.2311590e-5", "source": "conformance/omega/tf3_walk1_runs/READ1.txt"},
   {"value": "-7.3919649e-7", "source": "conformance/omega/tf3_walk1_runs/READ1.txt"},
   {"value": "-1.0536160e-4", "source": "conformance/omega/tf3_walk1_runs/READ1.txt"},
   {"value": "-3.7592460e-5", "source": "conformance/omega/tf3_walk1_runs/READ1.txt"},
   {"value": "-5.5483609e-7", "source": "conformance/omega/tf3_walk1_runs/READ1.txt"},
   {"value": "+1.2540163e-3", "source": "conformance/omega/TF3_WALK1_RESULTS.md"},
   {"value": "3.251362e4", "source": "conformance/unify/JOIN_RATE2_STAKE.md"},
   {"value": "1.17630", "source": "conformance/unify/JOIN_RATE2_STAKE.md"},
   {"value": "0.567349", "source": "conformance/unify/ONE_TAN_BETA_NOTE.md"},
   {"value": "0.501876", "source": "conformance/unify/ONE_TAN_BETA_NOTE.md"},
   {"value": "0.661965", "source": "conformance/unify/ONE_TAN_BETA_NOTE.md"},
   {"value": "1.1100728148769303", "source": "conformance/omega/DL2_WASH1_STAKE.md"},
   {"value": "2.8641865924810377", "source": "conformance/omega/DL2_WASH1_STAKE.md"},
   {"value": "0.03936503864352331", "source": "conformance/omega/DL2_WASH1_STAKE.md"},
   {"value": "8.92e-3", "source": "conformance/omega/FIRST_HEAT1_STAKE.md"}]},
 {"kind": "new_files", "paths": ["conformance/omega/tf3_walk2_runs/", "engine/kernel/SPEC_S1X_AMEND8_A7.md",
   "engine/crates/holon-kernel-ref/src/walkw_tf3c.rs", "engine/crates/holon-baryo/examples/tf3_walk2/", "engine/kernel/gate_w/tf3c.mjs",
   "engine/crates/holon-unify/examples/join_rate2_joint.rs"]}
]
```
