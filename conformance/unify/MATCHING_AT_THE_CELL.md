# The matching constant at the meeting scale, in closed form (committed alone, before any comparison or spectrum)

Campaigns 136, 130, 88. Branch `unify/split-spectrum-2`. Derivation note; no stake, no read.

## 1. Where the record stands (quoted)

- The scheme. `HALF1_STAKE.md` line 69: the half is read "as the engine's coupling above the partner scale, its DR-bar
  coupling, at `M_h`, with no threshold at `M_h`." `HALF1_RESULTS.md` line 8: "tree-level matching; no threshold at the
  meeting scale." So the cell's `8 pi`, carried unchanged to `M*` (`GaugeCarryPaid.carry_paid`, `b = 0` above `M*`), has
  been set equal to the two-loop run's DR-bar `1/alpha_U` at `M*`: **the finite matching constant was taken as zero.**
- Its status. `HALF1_RESULTS.md` line 80, owed: "Which scheme the half is a statement in, and the walk's own constant
  between its coupling and the engine's"; repeated in `FORCE_WHOLE_CARRY.md` line 98, `CARRY_WALL1_RESULTS.md` line 95,
  `CARRY_CONTENT_NOTE.md` line 124. No derivation of it exists on the record.

## 2. The closed form

At one loop the walk's coupling and the DR-bar coupling at a scale `mu` differ by each field's vacuum polarisation in
the two regulators: `1/alpha_DR(mu) = 1/alpha_walk + (1/2 pi) sum_i b_i [ln(mu a) + kappa_i]`, `b_i` field `i`'s share of
the one-loop coefficient (`d(1/alpha)/d ln mu = -b/(2 pi)`, `b = sum_i b_i`), `kappa_i = c_i^walk - c_i^DR` the
difference of its finite constants per unit of `b_i`. Above `M*` the frame has `b_U = 0`, so the logarithm drops out and

    Delta = 1/alpha_DR(M*) - 1/alpha_walk = (1/2 pi) sum_i b_i kappa_i .

Group the content into supermultiplets (vector: gauge field `-11/3 C_A` and gaugino `+2/3 C_A`; chiral: two-component
fermion `+2/3 T` and complex scalar `+1/3 T`). Then `b_U = sum T - 3 C_A = 0` gives `sum T = 3 C_A`, **whatever the
content above `M*` is**, and

    Delta = (C_A / 2 pi) [ -(11/3) kappa_V + (2/3) kappa_f + 3 ((2/3) kappa_f + (1/3) kappa_s) ]
          = (C_A / 2 pi) [ (8/3) (kappa_f - kappa_V) + (kappa_s - kappa_V) ],

taking one constant `kappa_f` for every two-component fermion (gauginos and matter alike) and one `kappa_s` for every
complex scalar. Two properties follow at once: the content above `M*` (index `18` beyond the three sixteens, owed) does
not enter; and any shift common to every field (a common cutoff, a common zone remainder) cancels, since
`-11/3 + 8/3 + 1 = 0`. Only the spins' differences enter. For SO(10), the group of the record's sixteen,
`C_A = 8`, so `C_A / 2 pi = 4 / pi`.

## 3. The walk's own constants on the record

`partner_scale/ORIGIN_CONSTANTS.txt`, the electric logs of the origin cone's static response with the ball regulator
`|u| < U`, `U = 20, 40, 80, 160`, per unit of each field's logarithm coefficient (`1/(12 pi^2)` for the word,
`1/(24 pi^2)` for the selectron): `Z_E^word 12 pi^2 - ln U = 0.693084, 0.693131, 0.693143, 0.693146` and
`Z_E^sel 24 pi^2 - ln U = 1.692961, 1.693100, 1.693136, 1.693145`, converging as `U^-2` on

    c_f^ball = ln 2 ,    c_s^ball = 1 + ln 2 ,    c_s^ball - c_f^ball = 1 .

## 4. What fixes the number

`Delta = (4/pi) [ (8/3)(kappa_f - kappa_V) + (kappa_s - kappa_V) ]` needs three differences, each per unit of `b`:
`c_s^walk - c_f^walk` (the record gives `1` on the origin cone), `c_f^walk - c_V^walk` (the gauge carrier's static
electric constant against the word's), and DR-bar's own `c_s^DR - c_f^DR` and `c_f^DR - c_V^DR`, to be opened at
their source. The gauge carrier's constant on the walk is not on the record: it is the one walk object the number
waits on, a run of the origin-constant kind on the carrier's own static response.
