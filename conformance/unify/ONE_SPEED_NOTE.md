# ONE-SPEED note: the walk's supercharge, what it keeps at one loop, and light's price against the electron's with all four loops

witness: `CIRISHolon.OneSpeed` (`lean/CIRISHolon/OneSpeed.lean`: 2 definitions, 17 theorems, zero errors, no `sorry`,
no `axiom`, no `native_decide`; seven plants, each the whole file with one statement made false, each refused with exit
1, `conformance/unify/one_speed/plants/PLANTS.txt`). Spine: `PartnerTrace.partner_degenerate`,
`MirrorCarrier.carrier`, `PartnerLoop.node_cancels`, `PartnerSpeed.slope_positive`, `ConeCount.origin_cancels`,
`HAND6_STAKE.md` section 5 (the closings' weights). Forms committed alone before any number:
`conformance/unify/one_speed/FORMS.md` (4c09770e). Host: `conformance/unify/one_speed/one_speed.mjs`, output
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
last bit). It also gives each price's origin constant its cancellation: light's selectrons `+1/(40 pi^2)` against the
word's `-1/(40 pi^2)`, the electron's partner loop `-1/(24 pi^2)` against its gauge loop's `+1/(24 pi^2)`
(`PARTNER_SPEED1_DERIVATIONS.md`).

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

## 6. What this answers for the two rows

- **One top speed.** The partners keep the pole and each price's origin constant, and give light's price half the
  word's weight again at every cone; one price is reached at isolated strengths of the read, not at all. The one-price
  strength with all four loops is the read owed: PARTNER-SPEED-1 line D, `d_tot = d_HAND8 + delta_gamma^phi -
  delta_f^Y` on the compounded carrier at strength one; its sign decides whether the window holds the zero.
- **The early universe.** The answer "nothing has to hold it" does not stand: with the partners in, one price is a
  property of one strength. The owed clause stays as it is named.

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

Proposed `PRIOR_ART.md` row (not entered): next free | the walk's supercharge on the four-band carrier (`OneSpeed.lean`)
| Suzuki, arXiv:1810.00371; Matsuzawa, arXiv:1903.05061 | CONVERGENT FINDING on the generator (to be opened).
