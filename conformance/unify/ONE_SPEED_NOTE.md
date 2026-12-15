# ONE-SPEED note: the walk's supercharge, what it keeps at one loop, and light's price against the electron's with all four loops

witness: `CIRISHolon.OneSpeed` (`lean/CIRISHolon/OneSpeed.lean`: 6 definitions, 21 theorems, zero errors, no `sorry`,
no `axiom`, no `native_decide`; ten plants, each the whole file with one statement made false, each refused with exit
1, `conformance/unify/one_speed/plants/PLANTS.txt`). Spine: `PartnerTrace.partner_degenerate`,
`MirrorCarrier.carrier`, `PartnerLoop.node_cancels`, `PartnerSpeed.slope_positive`, `ConeCount.origin_cancels`,
`HAND6_STAKE.md` section 5 (the closings' weights). Forms committed alone before any number:
`conformance/unify/one_speed/FORMS.md` (4c09770e; F5 added alone at 12724b43). Host: `conformance/unify/one_speed/one_speed.mjs`, output
`one_speed/RUN.txt`. Campaign 44. A derivation: no stake, no read.

## The finding

**(b), not (a).** With all four loops in, light's price and the electron's are not one price as an identity of the
walk: the partners add half the word's weight at every cone of light's price and leave the electron's continuous, so
at the closing `0.794481` of the first-order carrier `d_total` goes as `-0.0635714 ln(1/(lambda - 0.794481))`
(the words alone: `-0.0423810`), and as `lambda -> 0` on either carrier it falls as `(3/2)` times the 36 cones'
logarithm. A logarithm with a nonzero weight is not cancelled by a bounded part (`log_not_identity`). `d_total` is zero
at isolated strengths: two zeros are forced below the closing, in `(0, pi/8)` and `(0.397241, 0.589049)`, as for the
words alone; in the window `(0.794481, 1]` it rises from `-infinity`, so it has a zero there exactly when it is
positive somewhere in the window, and `d_total(1) > 0` gives one (`zero_between`). The sign of `d_total(1)` is
PARTNER-SPEED-1's line D.

The walk's supercharge is derived on the free carrier at every strength of the read. It is the reason the partners
cancel at the pole and in each price's origin constant, and the reason they do not tie the two prices: its bracket
closes on each multiplet's own frame, where the continuum's closes on one momentum shared by all.

Both pointwise identities at the origin's cone are this supercharge applied line by line: on light's side the
selectrons' speed integrand is minus the word's at every `u` (`origin_pair_identity`), on the electron's side the
partner loop is the gauge loop with its two lines exchanged, exact only at the placement factor `27`
(`exchange_placement`), which is the normalisation the symmetry requires. They hold where the lines share one
generator, the cone at light's own speed (`cone_share`), and nowhere else.

## 1. The quadratic law (smallest piece)

The beat at a mode is `U = s - i v.sigma` with `s^2 + |v|^2 = 1`. Because `(v.sigma)^2 = |v|^2 = 1 - s^2`, the beat
obeys `U^2 = 2 s U - 1` (`beat_law`, via `sig_sq` and `quad_of_sq`).

The read's mass does not spoil this. The four-band carrier `W = mix(theta) diag(U, U^-1) mix(theta)` obeys the same law
with `S = s cos 2 theta` at every `theta` (`carrier_law`): with `theta = K_b / 2` that is `S = cos omega cos K_b =
cos Phi`, the word's own beat (HAND-6 section 2). In matrix words `W = S - i V` with
`V = s sin(2 theta) tau_x + (v.sigma) tau_z` and `V^2 = 1 - S^2`. Host: `|W + W^dag - 2S| <= 4.4e-16`,
`|W^2 - 2SW + 1| <= 2.0e-15` over 1,000 modes at strengths `0.31, 0.67, 0.88, 1.13` (plant P-F1, the mirror block `U`
in place of `U^dag`: `1.68`, convicted).

## 2. The supercharge

The selectron's frame is `K = 2S` (`partner_degenerate`), so its equation of motion is the pencil
`phi(t+1) + phi(t-1) = 2 S phi(t)`, a transfer `B = [[2S, -1], [1, 0]]` on `(phi(t), phi(t-1))`. `B` obeys the same
law (`transfer_law`). Two frames with one law are tied by an operator, in both directions:

- **Boson to fermion.** `Q(a, b) = a chi + b (W - 2S) chi` for any spinor `chi`: `W Q = Q B` (`intertwine`;
  `carrier_supercharge` on the carrier).
- **Fermion to boson.** One component of the word's trajectory, `phi(t) = eta.psi(t)`, obeys the selectron's pencil
  (`project`): the selectron sees `S`, the word's beat with its spin traced.
- **The bracket.** `R(psi) = (eta.psi, eta.(2S - W) psi)` and `R Q = alpha + beta B`, with
  `beta = eta.(2S - W) chi`, `alpha = eta.chi - 2 S beta` (`bracket`); where `Q` is invertible, `Q R = alpha + beta W`
  with the same numbers (`bracket_both`).
- **The generator.** `P = i(S - X) = (X - X^dag)/(2i)` squares to `1 - S^2` in both sectors (`generator_sq`).

Host: every residual `<= 4.6e-15` on the 2 by 2 beat and the 4 by 4 carrier (plant P-F2, `W + 2S` in `Q`: `8.35`,
convicted).

**What the algebra says about speeds.** The bracket is one function of the multiplet's own frame: `W` for the word
and its selectrons, the photon's frame for the photon and its photino (`PartnerBeat.photino_Z_unique`). The continuum
algebra closes on one momentum `P_mu` for every multiplet, and that is what forbids a difference of limiting speeds
between multiplets at the renormalisable level; the walk's algebra has one generator per multiplet and nothing that
identifies the two. The protection of the continuum argument does not reach `d`, and section 4 shows `d_total` is not
zero as an identity.

## 3. What the interacting walk keeps at one loop, and what it breaks

**Kept: the pole.** In LORENTZ2's frame-frequency rule a pair of lines of total phase `theta` enters at `z = 1` as
`w/(e^{i theta} - 1) + w/(e^{-i theta} - 1) = -w` for every `theta`, which the contact `+w` cancels
(`PartnerLoop.node_cancels`). The weights are equal at every strength of the read (`PartnerLoop.weights_equal`). This
is the identity behind PARTNER-READ-1's exact zero (loop `+0.05693574`, contact `-0.05693574` per `e^2`, equal to the
last bit). Each price's origin constant cancels by a second pair of identities, the supercharge acting line by line
on the origin's cone (section 5b).

**Broken: the slope.** The same pair's `z`-slope at the pole is `w / (1 - cos theta) > 0` and the contact has none
(`PartnerSpeed.slope_positive`); `kept_and_broken` states the two together. So the supercharge commutes with the free
frame and with the interaction at zero frequency, and not with the interaction's dependence on frequency: masses are
protected, residues and speeds are not. This is the walk's form of the lattice's obstruction to interacting
supersymmetry.

## 4. The four slopes

| pair | tree level | one loop |
|---|---|---|
| electron, selectron | equal at every mode and strength (`partner_degenerate`, `carrier_law`) | pole equal; slope one-signed per pair, no identity: PARTNER-SPEED-1 |
| photon, photino | equal (`photino_Z_unique`) | the same: PARTNER-SPEED-1 |
| electron, photon | one cell a frame at the origin | `d_total`: section 5's theorem, not an identity |

## 5. Light against the electron: the cones

**The selectrons' share of a cone.** At a cone the static response has a logarithm; its weight in the electric and the
magnetic response is the tail `c = lim r^3 <Phi(r n)>` of the origin's forms. Host (F3, Richardson over
`r = 25 ... 200`, last step `<= 4.7e-13`):

| | electric | magnetic |
|---|---|---|
| the word | `0.166666666667` (`1/6`) | `0.166666666667` (`1/6`) |
| the two selectrons | `0.083333333334` (`1/12`) | `0.083333333333` (`1/12`) |
| ratio | `0.5000000000` | `0.5000000000` |

(Plant P-F3, the selectrons' pair sum halved: ratio `1.6e5`, convicted.) Each sector's own logarithm cancels at the
origin (`c_E - c_B = -4e-15` and `7e-13`), and the selectrons weigh half the word: the complex scalar's share of the
running against a two-component fermion's, `1/3` against `2/3`, two of each.

**At every cone.** Near a gapped node the word and the selectrons are one continuum cone each, with one and the same
velocity matrix (the selectrons' dispersion is the word's at every mode and strength) and minimal coupling
(`LinkRead.turnOp_dress`), so each node's weight in light's price is fixed by the velocity matrix times the sector's
running share: the selectrons add `1/2` of the word's weight at every node. At a closing where the node's frame is
`-1` (phase `pi`) both sectors' energies are counted from `pi`, the word's sea and the selectron's vacuum
`(1/2)(theta_+ - theta_-) = Phi` alike, so both weights turn sign together and the ratio stays `1/2`.

**The closings.** HAND-6 section 5 derives light's word price near a closing as `(w / 24 pi^2) ln(1/|lambda -
lambda_c|)`. With the partners the weights become `(3/2) w` (`closing_weight`): at `0.794481`, `-15.0582`, coefficient
`-0.0635714`; at `pi/8`, `+4.0000`; at `0.397241`, `+15.0582`; at `3 pi/16`, `-12.0002`; at `pi/4`, `-4.0000`; zero at
the corners. As `lambda -> 0` every one of the 35 nodes is gapped in proportion to `lambda` on the first-order carrier
and on the compounded one alike, and `D0` goes as `(3/2)(-1.845477) ln(1/lambda) = -2.768216 ln(1/lambda)`.

**The electron.** Its gauge loop holds the photon in band `F`, and its partner loop holds the photino there with it;
`F` holds the origin and `+-(pi/3) e_a`, none of which closes in `(0, pi/3]`, so `delta_f_total` is continuous on
`(0, pi/3]` (HAND-6 section 5's argument, unchanged for the partner loop).

**So.** `d_total = delta_gamma_total - delta_f_total` has a logarithm of nonzero weight at `0.794481` and at
`lambda -> 0`; it is not zero as an identity (`log_not_identity`). The forced zeros below the closing keep their places
(every weight scales by the same `3/2`). In the window `(0.794481, 1]` it rises from `-infinity`; it vanishes there
exactly when it is positive somewhere in the window, and `d_total(1) > 0` suffices (`zero_between`). On the compounded
carrier (no closing in `(0, 1]`) the same holds on `(0, 1]` from `lambda -> 0`.

## 5b. The two pointwise identities, and the normalisation the supercharge requires

**Light's side** (found by PARTNER-SPEED-1's second review, `partner_speed1_prefreeze/REVIEW2.md`, here derived):
`Phi_E^sel - Phi_B^sel = -(Phi_E - Phi_B)^word` at every `u` (`origin_pair_identity`). In `E - B` the word's spin
overlaps `n.n'` cancel between the electric and the magnetic form, and what remains is the orbital form
`sum (1 - n_a n'_a)/(|u| + |u'|) - (1 - n_a^2)/|u|`, which the selectrons carry with the boson's sign. The identity holds
whatever the overlaps are, so it is the projection `R` of section 2 (the selectron as the word's spin trace) carried to
the static response. Host: `1.8e-12` at the largest over `10^5` points (plant P-F5 convicted). So `C_O^sel = -C_O`.

**The electron's side, its twin:** the photino-selectron loop's local form is the gauge loop's with the loop's two
lines exchanged, `|l| <-> |l - p|` (the boson's normalisation onto the selectron's line, the fermion's direction onto
the photino's), and the exchange is exact at one placement only (`exchange_forces_27`, `exchange_placement`). This is
the intertwiner `Q` on both lines at once: photon to photino on `l`, word to selectron on `l - p`. The origin constants
come out opposite (`+2/3` and `-2/3`) and not equal because the exchange moves the cutoff from the photon's line to the
selectron's, and the strip at the cutoff (RESIDUE3 section 2, `pi/3`) turns sign with it; the logarithms agree.

**One symmetry.** Both are step 2's supercharge applied line by line, and both need the lines to share one generator.
That holds on the origin's cone, where every line moves at one cell a frame, and nowhere else: a cone of speed `c`
weighs `s (1/c - c)` for the word and half that for the selectrons, opposite exactly at `c = 1` (`cone_share`). So the
supercharge cancels each price's origin constant and the multiplet's speed integrand pointwise at the origin, and at
every other cone the selectrons add (section 5). The two price differences are not tied, because the electron's lines
and light's lines share a generator only on the origin's cone.

**The normalisation the symmetry requires.** The supercharge requires the normalisation in which its line exchange is
exact, and does not assume one: on light's side the selectrons at weight one against the word (`vacuum_cancels`;
weight `f` gives `-f` times the word's integrand); on the electron's side the placement factor `27`, the step in each
frame and the selectron counted in frames, the time of the photon line it replaces (`exchange_placement`). LORENTZ2's S1
rule, "the normalisation is fixed by the identity", gives the same answer when the identity is the exchange; read as
the beat's free identity alone (the selectron counted in beats) it leaves the exchange off by `1/3` and the electron's
origin constants uncancelled (`-1/(72 pi^2)` against `+1/(24 pi^2)` at factor `9`).

## 5c. What the derivation forecasts for PARTNER-SPEED-1 line D (before it is read)

Host `one_speed/one_speed_hold.mjs` (forms F6, 3b3a3a1d), output `one_speed/RUN_HOLD.txt`; inputs HAND-6's ladder and
weights only.

**What is fixed.** On the first-order carrier write the words' difference `d_w = a_w + L`, `L = (w / 24 pi^2)
ln(1 / (lambda - 0.794481))`. The words' regular part is flat across the window: `a_w = 0.0751, 0.0794, 0.0800,
0.0800, 0.0798` at `0.82, 0.86, 0.90, 0.95, 1`. The partners add `L / 2` (fixed by the weights) and a regular part `c`
(free): `d_tot = a_w + (3/2) L + c`.

- **The partners' weights move the zero up in strength, and alone they move it out of the window.** `L / 2 < 0`
  throughout `(0.794481, 1]` (`-0.0335279` at strength one); with `c = 0`, `d_tot < 0` at every ladder strength
  (`-0.158, -0.094, -0.063, -0.038, -0.0208`): no zero in the window.
- **The sign at strength one is the free part's.** `d_tot(1) > 0` exactly when `c(1) > c* = 0.0207506`; then the zero
  sits at `lambda_z(c)`, for `c` constant over the window: `0.99984, 0.99595, 0.98654, 0.97185, 0.94583, 0.92383,
  0.90503, 0.87564, 0.85450` at `c = 0.0208, 0.022, 0.025, 0.03, 0.04, 0.05, 0.06, 0.08, 0.10`. The zero returns to the
  words' `0.946455` at `c = 0.039736` (the words' own zero by this interpolation: `0.945783`).
- **Not ONE-SPEED by identity:** that branch needs `|c(1) - c*| <= b = 2e-5`, a band `4e-5` wide in the free part;
  nothing in the walk puts `c(1)` there.
- **The estimate from the shares** (light's selectron line at half the word's zone part plus `C_O^sel / 2`, the
  electron's partner loop at its gauge loop's principal value with the origin constant turned) gives `c(1) = 0.0226886`,
  above `c*` by `0.0019`: LIGHT-SLOWER, with the zero at about `0.994`. Its error is of the size of its parts (the
  electron's two loops sit `14 %` apart on LORENTZ2's split single frame), so LIGHT-FASTER is not excluded. Line D reads
  on the compounded carrier, where no node closes in `(0, 1]` (`CompoundKeep.no_closing`): there `d_tot(1) > 0` exactly
  when `delta_gamma^phi(1) - delta_f^Y(1) > -d_H8`, and the logarithm is the one at `lambda -> 0`.

## 6. What this answers for the two rows

- **One top speed.** The partners keep the pole and each price's origin constant, and give light's price half the
  word's weight again at every cone; one price is reached at isolated strengths of the read, not at all. The one-price
  strength with all four loops is the read owed: PARTNER-SPEED-1 line D, `d_tot = d_HAND8 + delta_gamma^phi -
  delta_f^Y` on the compounded carrier at strength one; its sign decides whether the window holds the zero.
- **The early universe.** The answer "nothing has to hold it" does not stand: with the partners in, one price is a
  property of one strength. The owed clause stays as it is named.

## 7. Does a price difference move the read's strength? (the first way of paying the row)

**No: the walk gives no flow of the strength.** The read is a reversible step with a bath: the unitary `U(n, theta)` on
the thing and a fresh bath `|0>`, traced to `cos^2 theta rho + sin^2 theta (n.sigma) rho (n.sigma)`
(`Antiparticle.dilatedRead_eq_kraus`), the read of keep `cos 2 theta` (`Read.read_mixture`). The weights depend on
`theta` alone and the bath is fresh every frame, so the keep a frame applies is `cos 2 theta` on every state
(`Read.read_across`): what the thing carries, a mismatch of light's and the electron's speeds included, enters the
frame's output and never its keep. The strength is a constant of the frame on every definition the record holds; a
speed difference changes phases, and the strength over one frame is unchanged. The fixed points and their stability are
then not defined; the owed clause stands as named: what holds the read's strength at the one-price strength from the
last move on, the ripples asking the hand under `1.21e-5` from frame `2.140e4` (117, 44, 133). What any such hold has
to give, from the signs on the record: `d_tot` crosses its zero in the window upward, so a mechanism that lowers the
strength where light is slower (`d_tot > 0`) holds it there stably, and one that raises it there drives it away.

**Is `0.946455` a stationary point of a quantity the record defines? No match** (host F6; bar `1e-3`):
- `K_b(lambda, k)` and the held state's upkeep a beat (the same function at its mode) rise strictly with the strength:
  `dK_b/dlambda = sum_s p_s prod_{t != s} (1 - lambda p_t)`, least `4.5e-5` over the 35 nodes and a `48^3` grid in the
  window; zone mean `0.0534` at `0.946455`. No stationary point.
- The first-order carrier's half-gaps peak at `0.883573` (`(pi, pi, 0)`, `G/3 = 16/3`), `0.970031` (the orbit at
  `theta`, `G/3 = 1.6193`), `0.981748` (`(pi, pi, pi)`, `8`) and `0.993102` (the orbit at `pi - theta`, `7.9085`); the
  carrier's least node half-gap peaks at `0.89128`. Nearest to `0.946455`: `0.0236` away.
- The compounded carrier's node half-gap is `K_b` itself: no stationary point.
- The fill's kept share and the write's share do not depend on the strength.

So the words-only one-price strength is not singled out by the hold, the leak, the gaps, the fill or the write, and
with the partners in it moves (section 5c).

## Proposed text (not entered; the research lead's to rule)

**One top speed** (frame column, the clause after "HAND-8 reads the difference on the compounded carrier, 44"):
"; the partners' supercharge derived on the carrier at every strength (`OneSpeed.carrier_law`, `intertwine`,
`bracket_both`): it keeps the pole and each price's origin constant, and adds half the word's weight at every cone of
light's price, so light and the electron share one price at isolated strengths of the read and not as an identity
(`OneSpeed.log_not_identity`); the strength with all four loops is PARTNER-SPEED-1's read (44)".

**The early universe** (frame column, its owed clause): "owed is what holds the read's strength at the one-price
strength from the last move on, where the ripples ask the hand under `1.21e-5`, `EndToEnd.hand_at_last_move_diff`
(with the partners in, one price belongs to one strength, `OneSpeed.log_not_identity`), 117's, 44's and 133's".

**CAMPAIGNS.md, 44** (a line to add): "ONE-SPEED (2026-12-15, `lean/CIRISHolon/OneSpeed.lean`,
`conformance/unify/ONE_SPEED_NOTE.md`, branch `unify/one-speed`): the supercharge derived on the free carrier at every
strength; with all four loops `d_total` has the closing's logarithm at weight `(3/2) w` and is not zero as an identity;
in the window it vanishes exactly when positive somewhere, and PARTNER-SPEED-1 line D reads its sign at strength one."

## Prior art and convergent findings

`PRIOR_ART.md` read: the LORENTZ2 rows (lines 441 and 442: Jain and Ralston; Groot Nibbelink and Pospelov, "a theorem
on operator dimension for exact supersymmetry with a supersymmetric regulator, which a walk does not have"). Section 2
states the reason in the walk's own algebra. Searched with generic terms: supersymmetric quantum walks and their
supercharge; the lattice supersymmetry no-go.

| result here | match | relation |
|---|---|---|
| the generator `P = (X - X^dag)/(2i)`, squaring to `1 - S^2` | Suzuki, supersymmetric quantum walks with chiral symmetry, arXiv:1810.00371; Matsuzawa, arXiv:1903.05061; Suzuki and Tanaka, arXiv:1903.00559: the supercharge of a walk `U = Gamma C` is `Im U = (U - U^*)/(2i)` | **Convergent finding** on the generator, credited by name; read from search excerpts only, not opened. Ours: the intertwiner with the selectron's pencil, on the four-band carrier with the read's mass |
| the slope broken while the pole is kept | Kato, Sakamoto and So, "No-Go Theorem of Leibniz Rule and Supersymmetry on the Lattice", arXiv:0810.2360, and "Taming the Leibniz Rule on the Lattice", arXiv:0803.3121; Dondi and Nicolai, Nuovo Cimento A 41, 1 (1977) | **Close relative**: no local, translation-invariant lattice product keeps the Leibniz rule, so interacting lattice supersymmetry is broken; search excerpts only, not opened |
| the selectrons' cone weight half the word's | the one-loop running of QED: a complex scalar's share `1/3`, a two-component fermion's `2/3` (textbook; recalled, not opened) | **Convergent finding**, the standard running shares, reached as the walk's cone tails `1/12` and `1/6` |
| the partner's pole protected | Grisaru, Rocek and Siegel, Nucl. Phys. B 159, 429 (1979), as PARTNER-READ-1 records | convergent finding already on the record |
| `Phi_E^sel - Phi_B^sel = -(Phi_E - Phi_B)^word` | PARTNER-SPEED-1's second reviewer (`REVIEW2.md`, NOTES, checked numerically) | found there, derived here (`origin_pair_identity`), credited to the review |

Proposed `PRIOR_ART.md` row (not entered): next free | the walk's supercharge on the four-band carrier (`OneSpeed.lean`)
| Suzuki, arXiv:1810.00371; Matsuzawa, arXiv:1903.05061 | CONVERGENT FINDING on the generator (to be opened).
