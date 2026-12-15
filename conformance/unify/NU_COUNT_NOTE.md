# NU-COUNT: the rule's rows hold four light states; "with the read" is the heavy state's side, not a name

witness: `NuCount.image_same_turn`, `NuCount.four_light`, `NuCount.naming_invariant`, `NuCount.heavy_iff`,
`NuCount.with_is_heavy_side` (`lean/CIRISHolon/NuCount.lean`: 6 theorems and 1 definition, zero errors, no `sorry`, no
`axiom`; the planted sum `28` refused with unsolved goals). Campaign 118. A derivation: no stake, no review.

## The answer

**Four light states.** The member of the third orbit moving against the read sits at the image momentum `(k1, -k2, k3)`.
Every quantity read from the frame's trace (the turn, hence the period) is the same there (`image_same_turn`, from
`NuOrbits.fromTrace_even`). So it is a returning pattern of the walk with the third's period, moving the other way, read in
matter's order at `12 - 6 sqrt 3` (`NuOrder.third_both_matter`). The first orbit's two members are both states (the heavy
state and the lightest). By the same statement both members of the third orbit are states. The rows' finite masses are
`1`, `4`, `12 - 6 sqrt 3`, `12 + 6 sqrt 3`, each positive, no two equal (`four_light`): `2.24`, `8.96`, `3.60`, `50.17` meV,
sum `29 m1 = 64.97` meV (`four_sum`). That is the tension `NU_GAPS1_STAKE.md` wrote for R3 (`64.97` against the `64.2` meV
bound it quotes, and the number of light species).

**What then needs its wording changed.**
- `NU_ORBITS.md`, "The finding": "So R3 ... is the third neutrino read in antimatter's order, not a fourth species. Three
  orbits, three light states." The first clause holds as a statement about values (`rule_image_third`: the image's reading
  equals R3's mass). "Not a fourth species" and "three light states" do not follow: the image momentum is a pattern of the
  walk in its own right.
- `NuOrder.lean` and `NU_ORDER_NOTE.md`: "one direction gives the table". The direction picks which member is read in
  matter's order relative to its image; it does not remove the other pattern. Under `s = 1` the table counts the first
  orbit's image (the lightest) as a state and leaves out the third orbit's (R3): that is the choice `NU_GAPS1_STAKE.md`
  names ("The three are chosen, not selected by the rule").

**The naming.** With the read moving at `d = +-1` along its line, `g = 1 - v d`, unchanged when the line is renamed
(`naming_invariant`); the heavy state is `v = d` in either naming (`heavy_iff`). The third member with `g = 1 - 3^(-1/2)` moves
the heavy state's way in both namings, the member with `g = 1 + 3^(-1/2)` the other way (`with_is_heavy_side`). So "matter
rides with the read" is a statement about patterns, relative to the heavy state, not a choice of name. With four light
states it does not select a member: both members are there.

## Ledger

| premise | kind | where |
|---|---|---|
| the image block has the frame's trace; quantities from the trace are even in `k2` | theorems | `NuOrbits.trace_middle_even`, `fromTrace_even` |
| the image moves the other way | theorem | `NuOrbits.middle_speed_flips` |
| `ruleMass` at the five rows; `g = 0` is the heavy state | theorems | `Locks`, `NuOrbits`, `NuMember` |
| `m1 = 2.2404` meV | measured (the horizon, through the dark-energy scale) | `NU_GAPS1_STAKE.md` R2 |
| `g = 1 - v d` | definition | this file |

Owed (campaign 118): what removes one of the four (the selection rule `NU_GAPS1_STAKE.md` asked for), or the fourth state
read against the sum and the species count.

## Prior art

As in `NU_ORDER_NOTE.md`. The light-species count and the cosmological sum bound are the ones `NU_GAPS1_STAKE.md` quotes;
no further source was read for this note.
