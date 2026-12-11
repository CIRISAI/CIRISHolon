# The mass of a closed set: why sixteen words cost sixteen

2026-12-11. One page: the statement, the derivation and its runs, what is owed. Campaign 139.

## The statement

A word is held by a pump: each beat the walk turns it and reads it, and the pump puts back the fraction `a` of what
is missing. What the pump adds is the word's rent. The cost of one set of words over another is then a ratio of
what the words do not hold, and in the weak hold it is the count of words on modes that turn. For the sixteen over
the proton that count is `16/3`, and for the neutron over the proton it is `1`: one observable, both numbers.

## The derivation

Every step is a theorem of `lean/CIRISHolon/WordCost.lean` (21 theorems, checked with zero errors and no `sorry`) and a
run on tier WC.

1. **A rent is the pump's throughput.** With `rho` the share a word holds after the pump, its rent is
   `a (1 - rho) / (1 - a)` (`rent_is_throughput`). Run: gate G12 of WORD-COST-4, the largest departure `1.2e-13` over
   4,096 states.
2. **The pump cancels in a ratio; the shares stay.** The cost of a set `S` over a set `P` is
   `sum_S (1 - rho) / sum_P (1 - rho)` (`cost_ratio`). Run: `(16/3) (1 - 0.070255828) / (1 - 0.057526044) = 5.2613`,
   the staked ratio.
3. **With no share held the ratio is the count** (`count_when_no_share`): sixteen words over three, `16/3`
   (`sixteen_over_three`); three words over three, `1`. Run: the neutron over the proton is `1` at every pump read,
   because its three words are the proton's three parts.
4. **A word that turns holds little under a weak pump.** If its beat shortens it by the factor `kappa < 1`, its share
   is at most `a / (1 - (1 - a) kappa)` (`held_share_le`), and with every share at most `eps` the ratio is within
   `count x eps / (1 - eps)` of the count (`weak_hold`, `weak_hold_abs`). Run: `16/3 - R` is `0.0244`, `0.0416`,
   `0.0720`, `0.1279` at `a = 0.0025`, `0.005`, `0.01`, `0.02` with `delta = h = 0.02`, an exponent `0.796` in `a`; at
   `a / delta = 0.5` it is the same at four reads (`5.2614`, `5.2613`, `5.2612`, `5.2610`).
5. **The share is the hand's kept sum.** The held state is the pump times the kept sum at `z = 1 - a`
   (`held_is_kept_sum`), so a word's share is `a S(1 - a)` with `S(z) = sum_t z^t n . B^t n`, the sum light's loop
   carries with the read on (`HAND2_NOTE.md`). Run: WORD-COST-1's corners read at place 0 against the hand's referee,
   `0.117266783`, `0.107930698` and `0.106180235` at the turns `8`, `16` and `24` of `delta`, each to nine figures
   (`engine/crates/holon-kernel-ref/examples/rho_from_sum.rs`); the four corners read at places 5 and 10, where the
   pump falls inside the beat's turn, sit `4e-5` from it. A thing that turns gathers at most `1 / (1 - kappa)`
   (`kept_sum_bounded`); a thing its beat leaves alone gathers `1 / (1 - z)`, without bound (`free_kept_sum`).
6. **The width.** A word spread over modes pays for the weight it has on modes that turn (`spread_cost`). The walk
   has one mode that does not turn, the sharp mode at the origin (`Forced.origin_no_turn`; `StraightLine.Phi` is zero
   only at whole turns). A word held whole on that one mode pays nothing at any pump (`free_mode_held`,
   `free_mode_rent`): that is WORD-COST-1's `4.6192`, two free words of sixteen. A word of any width has no weight
   on a single mode, and pays one whole unit in the weak hold. Run: held over its part the origin's word pays
   `91.617 %` of a quark's at `a / delta = 0.5` and `96.902 %` at `0.125`; the 8 tip states pay `8.2453e-4` against
   `5.1083e-3` for the next state.
7. **The pump is the contact.** A beat and then the pump is the mean of a beat in which a contact, with chance `a`,
   makes the thing anew along the read's axis (`pump_is_contact`), and the held state is that process at rest
   (`held_is_contact_stationary`): `f = sum_t a (1 - a)^t M^t n`, the walk's carried state averaged over the beats
   since the last contact. So the hold's strength is the rate of contacts, the same contact that kicks a thing in
   light's loop (`Contact.lean`; `ForcedThree.kick_proportional_is_turn`), and step 5's kept sum is what a thing
   keeps between two of them.
8. **The record's order is first order in the contact.** The price of the speed of light, `0.0205` for each unit of
   coupling, is the one-loop term: first order in the rate of contacts. At that order a turning word's rent is one
   unit for each unit of pump (`rent_per_pump`: between `(1 - eps) / (1 - a)` and `1 / (1 - a)`), the same for every
   word, and the ratio of two sets is the ratio of their counts (`weak_hold_limit`). Run: the rent for each unit of
   pump over the sixteen's words is `0.8722` to `0.9550` of a unit at `a / delta = 0.5` and the ratio `5.2613`; at
   `0.125` the ratio is `5.3089`.

So: a word is held by its contacts; at first order in the contact, the order the record computes at, every word of
nonzero width costs one unit; the sixteen over the proton is `16/3` and the neutron over the proton is `1`.

## The numbers

| what | where | the number |
|---|---|---|
| the sixteen over the proton, `a / delta = 0.5` | WORD-COST-4, staked | `5.2613`, pull `-1.58` against `5.364 +- 0.065` |
| the same at `a / delta = 0.125` | WORD-COST-4, line D | `5.3089`, pull `-0.85` |
| the weak hold | `sixteen_over_three` | `16/3 = 5.3333`, pull `-0.47` |
| the neutron over the proton | WORD-COST-4 | `1`, against `1.0014` |
| the still corner's words over a quark's | WORD-COST-4 | `91.617 %` |
| the sharp corner, two words free | WORD-COST-1 | `4.6192` |
| the measured band's lower edge, `5.234` | the ladder's local slope | reached at `a / delta = 0.74` |

## What is owed

The next order. Beyond first order the ratio falls below the count by `(16/3) (rho_all - rho_ud) / (1 - rho_ud)`:
`0.072` at a contact rate of half the read's turn, `0.024` at an eighth, as the `0.796` power of the rate. Its size
needs the rate of contacts against the read's turn, which is the coupling: the same number the hand owes (campaign
44), so debts 1 and 6 are one debt at this order. The measured ratio allows a rate up to `0.74` of the read's turn.

Ruled by the research lead, 2026-12-11: the dark-matter row is derived, and the fair table is 13.5 of 18.
