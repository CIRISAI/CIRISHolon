# What one top speed asks of the walk

2027-01-01. HAND-9's read has been running since 19:04 UTC (`claude/hand9-amend3`, ruling `029b70d3c`). None of its
numbers has been seen, and section 6 says what its number decides before the number exists. This note changes no root
document. Where it reads a ruling, the reading is the research lead's to rule.

**In four lines.**

1. What slows a thing is a sum of squares: the part of it that its meetings leave behind. No meeting, of any form or
   strength, buys it back (Lean, `NeverFaster.lean`).
2. The two prices the record compares are one piece of each. Light's is read from one charged thing; the electron's is
   read under light alone.
3. Under the whole force the sixteen have one weight, so they go at one speed at every price. Three prices are left to be
   one: the sixteen's, the ten's, and that of the force's own carriers, light among them.
4. The ruling that nothing runs above the meeting scale reaches the speeds: where no speed runs, every speed is light's
   (Lean, `SteadySpeed.lean`, at first order). The walk owes the showing: with its whole content in, the prices are one.
   Section 5 names one door the reading leaves open and what it costs the ripples' row.

## 1. What slows a thing

Mark one walker of a thing and follow it along one axis. In a beat each part of the step carries it some number of cells
up from the lowest place it can reach, `0` to `N`. The thing's speed is the mean of that number. So the speed it lacks is
the mean of what is missing, and that is a sum over the places: how much of the thing stands at that place or lower, one
square each (`far_squares`, `price_squares`).

It holds for every beat made of hops and meetings, with a meeting of any form and any strength after any hop
(`beat_walks`), and on the record's fifteen hops it is six squares over three (`record_price`, `short_eq`). So for a thing of any
finite number of walkers:

- no price is below zero, and a price is zero only where no part lags (`price_sign`);
- a meeting added to the beat adds squares to what lags or moves them about, and never brings a price under zero
  (`keeps_up`);
- at first order the kinds of thing met add their squares and do not cancel (`kinds_add`).

**What it settles.** F3b's repeated contact cannot be the hand by taking the electron's price away: on any finite number
of walkers a contact slows or leaves alone. And it gives A14's kernel a check at every level it finds: speed is top speed
less the sum of squares.

**What it does not settle.** A filled sea is not a thing of finite walkers, and HAND-9's two prices are read against one.

## 2. With the sea

Light's price at first order has the same root. Send a wave at the hops' own speed, `N` cells a step. The sea's answer
reaches no place beyond the wave, so it is a sum of `r_n e^{i n q}` over `n >= 0` with real `r_n`, and its curvature at
`q = 0`, which is the price, is carried by what the wave loses and gains along the whole line:

`price = (1/2) mean over the zone of sum over pairs of cos(q/2) / (4 sin^3(q/2)) * |amplitude|^2 / (N - speed)`.

A pair is a place `k` and a `q` with `N q = E(k + q) + E(k)` up to whole turns. By section 1 the left side less the right
never falls as `q` grows, so each place has exactly `N` pairs. A pair at `q > 0` is a loss, a pair at `q < 0` a gain.

| flat walk of its own (`one_speed_asks/sea_line.mjs`) | from a slow wave | from the pairs |
|---|---|---|
| `x1,z1.0,y1,x1,z0.2,y1`, turn `0.2` | `-0.73538783` | `+0.04749177 - 0.78287975 = -0.73538798` |
| `x1,z1.3,y1,x1,z0.4,y1`, turn `0.3` | `-0.79654610` | `+0.05042290 - 0.84696925 = -0.79654635` |
| `x1,z0.9,y2,x1,z0.5,x2,y1,z0.3,y1`, turn `0.35` | `-0.50064975` | `+5.06748541 - 5.56817334 = -0.50068793` |
| three walks with a shift that turns the step into minus itself | `0` | losses equal to gains, `0` |

The gap closes as the fourth power of the slow wave's size. The last row is LORENTZ1's Theorem T1 (`U(k + pi e_3) =
-U(k)`, light's price zero on the single split frame) seen from the pairs. The beat of three turned frames takes six
half-cells on each axis, an even number, and has no such shift.

So a light price below zero, as read on F3 (`-0.0410`) and F5 (`-0.0931`), is the sea giving a wave at the hops' speed
more than it takes, from pairs whose two phases add to a little under a whole turn. `KEPT_HAND_NOTE.md`, section 6, has
the same sign from the cones: one at a half turn has its sea filled from the other side, and pushes. It is not light
outrunning a hop: the formula is made from the statement that nothing does.

## 3. What the two prices on record count

Light's price in HAND-1 to HAND-9 is "per block and per frame": the answer of one two-part charged thing. The electron's
is its price under light alone at charge one. A thing of weight `C` pays `C` times the second. Light pays the first once
for every charged thing, by the thing's index.

| what acts | light's price is taken | a thing's price is taken |
|---|---|---|
| light alone, one two-part thing (as read) | `1` | `1` |
| light alone, one whole electron | `2` | `1` |
| light alone, three families | `16` | electron `1`, up `4/9`, down `1/9`, neutrino `0` |
| the whole force, three sixteens | `6` | each of the sixteen `45/8` |
| the whole force, with the ten | `7` | the sixteen `45/8`, the ten `9/2` |

At the cell the force is whole and the sixteen are one multiplet (`ForceWholeCarry.OneMultiplet`), so the last two rows
are the cell's. There the record's pair stands at 16 to 15, close to the one-to-one it is read at. No place on record
sums light's price over the things light meets (HAND-1 to HAND-9, LORENTZ1 to 3, V, `B14A_SPECIES_STAKE.md`). Nor is a
thing's price at the cell light's share of the read's: it is `(1/2)(45/8) = 45/16` of it, fifteen times the `3/16` that
HAND-EPOCH takes for the hand.

How the count moves the strength at which the two meet, on HAND-6's recorded ladder (F0, words only, no new read):

| light's price taken, for each time the electron's is | the two meet at | difference at full strength |
|---|---|---|
| `1`, as read | `0.9458` | `+0.0128` |
| `16/15`, the whole force, three sixteens | `0.9412` | `+0.0151` |
| `56/45`, with the ten | `0.9315` | `+0.0211` |
| `16`, light alone, three families | `0.8876` | `+0.5250` |

## 4. What the weights say

- **The sixteen are at one speed already.** Under the whole force every one of the sixteen has weight `45/8`, so
  electron, quarks and neutrino pay one price, whatever it is (`one_weight`). Under light alone their weights are `1`,
  `4/9`, `1/9` and `0`, and one speed would ask for price zero (`two_weights`).
- **The ten is not.** Its weight is `9/2`. Each part of a leg's price goes as the leg's weight: the force's line, the
  partner's line, and, by the ruling that the legs hold (`PartnerScale.NoRun`, `S_p = 4 c_p`), the scalar exchange. So
  the ten and the sixteen go at one speed only where those three parts add to zero (`two_weights`). The two parts read
  are above zero: the force's line `0.0187` to `0.0223` (HAND-6, HAND-8), the partner's `0.0139` (PARTNER-SPEED-1, line
  E, on branch `unify/partner-scale`). The scalar exchange has no read.
- **The force's own carriers are a third price**, from everything they meet and from their own loop. That loop has no form
  on record (`CARRIER_RESPONSE.md`: "It has no hop and no vertex of its own on the record").
- **What gives one speed at any price** is one exact map of the whole step that carries one thing into the other (`tied`).
  Among the sixteen it is the force's own turn. Between light and the electron none is on record: the supercharge ties
  each thing to its partner and not the two families to each other (`ONE_SPEED_NOTE.md`, section 2).

So the hand is no strength. One strength that meets one equality by chance does not meet two.

## 5. What the ruling asks

`STEELMAN.md` states the ruling of 2026-12-14 as "nothing runs above the meeting scale". Speeds run. Toward long scale a
charged thing whose speed is `x` times light's is drawn to light's, from both sides: for each factor of `e` in the scale
`x` changes by `(2 alpha / 3 pi) x (1 - x)(1 + 3x + 4x^2) / (1 + x)^2`, which is zero only at `x = 1` (`line_sign`). Where
every thing meets light and no speed runs, every speed is light's (`no_run_one_speed`).

The coupling says it too. A thing of its own speed and shape adds to the coupling's run more than its weight, by a square
(`share_square`), so on a content that closes, a coupling that holds from scale to scale leaves every thing at light's
speed, the same in every direction (`steady_one_cone`, `every_direction`). That one is a first-order statement: speeds
apart by a part `e^2` move the coupling's run at `e^4`, where the second loop enters. The line above is what carries the
row: at one common speed the frame below the cell keeps Lorentz's symmetry, so no speed runs there at any order, and next
to it the line's slope is not zero, so no other standing point is near.

**The reading offered for a ruling.** "Nothing runs" holds the speeds as it holds the coupling. Under it one top speed is
what the ruling asks, and it turns into a test the walk can fail: a full content whose prices differ refutes it.

**The door it leaves open.** The two theorems take every cone to pull light's speed to its own, so they speak of scales
where the walk's 35 slow cones are out. A slow cone at a half turn pushes light's speed away (`KEPT_HAND_NOTE.md`,
section 6, sign `-1`). On the compounded carrier every slow cone drops out above the meeting scale
(`SlowNodes.slow_above_meeting`). On the ruled carrier three do not (`SLOW_CONES_RULED_NOTE.md`). The lowest, at `(pi,
pi, pi)`, has the gap `3.604e-5` a beat, about `1e14` GeV, against the meeting scale's `3.7e-3`; it moves at a third of
light's speed and has the pushing sign. With the two reflected interior reads the least gap is `1.0e-3` and `1.3e-3`
(ASTRA-SCREEN-1), under it too. So on the ruled carrier three slow cones are still in the sum below the meeting scale,
and what stands against them is owed.

**What it costs.** HAND-EPOCH (`conformance/omega/HAND_EPOCH_NOTE.md`) has the hand moving the read's place at every frame
above the meeting scale, and the ripples' size asks for a last move at frame `2.140e4`, after it. Under the reading the
hand is zero above the meeting scale and moves nothing there. The ripples' row would owe its moves to something else.

## 6. HAND-9, before its number

- **What it gives.** The first read of two of the pieces on the ruled carrier at full strength: light's price for one
  two-part thing, and the force's line of a thing's price per unit of weight.
- **What no value of it gives.** The row. The partners' lines, the scalar exchange, the ten, the rest of the content that
  closes and the force's own loop stand outside it. ONE-SPEED would not make the row derived, and LIGHT-FASTER would not
  end the frame.
- **Registered.** With the partners' lines taken by the record's shares (`ONE_SPEED_NOTE.md`, 5c: light's
  `delta_gamma / 2 + 3 / (160 pi^2)`, the thing's `delta_f + 1 / (12 pi^2)`) or with line E's read `0.0139`, and
  `delta_f` from `0.0187` to `0.0223`, the two prices are one where `d = delta_gamma - delta_f` is: `+0.001` to `+0.012`
  for one charged thing; `-0.001` to `+0.010` for the whole force and three sixteens; `-0.004` to `+0.005` with the ten.
  A `d` outside `-0.005` to `+0.012` is a debt to the lines left out, and its size is what they have to give.
- **No forecast of `d` is made here.** The stake's own stands: LIGHT-FASTER.
- **If light's price on `f = 9` is below zero**, it is a statement on the carrier's sea (section 2): a wave at the hops'
  speed would gain. The pairs are a second instrument for it, on a stake of their own.

## 7. What the row owes after this

1. A thing's whole price per unit of weight on the ruled carrier: the force's line (HAND-9), the partner's line, the
   scalar exchange of `16 16 10`.
2. The force's carriers' whole price: what every thing adds (HAND-9, by the count), the partners' loops, the gauge
   partners, the content that closes, and the force's own loop, whose form is owed first.
3. What stands against the three slow cones under the meeting scale on the ruled carrier.
4. The ruling on section 5's reading, with its cost to the ripples' row.

Row 1 stays "partly".

## 8. Checks

`conformance/unify/one_speed_asks/run.sh` writes `RUN.txt`, each check with a planted fault that it convicts.

- `count.mjs`: the table of section 3; and 300 levels on 300 random causal walks, top speed less speed against the sum of
  squares, worst gap `1.7e-7`, no level above the top.
- `cone_share.mjs`: the square on 20,000 random matrices, worst relative gap `6.1e-16`; the electric and magnetic shares
  of HAND-1's amendment 1 against a direct loop, `0.9999` to `1.0000`; the electron's line.
- `sea_line.mjs`: section 2's table.

## 9. Credit

- One species' speed run against another's, with the weights: Chadha and Nielsen, Nucl. Phys. B 217, 125 (1983), and Anber
  and Donoghue, arXiv:1102.0789 and 1110.0132, both on record; Lorentz violation at one loop, hep-th/0201097; the Higgs
  portal, arXiv:1003.2364. Light's speed summed over quarks, leptons, colour and families: hep-th/0412295. One charged
  cone under light: Isobe and Nagaosa, arXiv:1205.2427 and 1303.2822. Convergent findings; read from their abstracts and
  search extracts, the papers not opened.
- Why a cut-off that breaks Lorentz's symmetry gives speeds apart by a part `e^2`: Collins, Perez, Sudarsky, Urrutia and
  Vucetich, gr-qc/0403053, on record (C14).
- A walk's speed as the rate of its phase, and its bound: Kempf and Portugal, arXiv:0901.4237; Cedzich, Joye, Werner and
  Werner (2024), on record. A unitary step's flow as a sum of squares: Kitaev (2006); Gross, Nesme, Vogts and Werner,
  arXiv:0910.3675. No source found states the price as the sum of squares or counts the pairs as in section 2.
- A medium's speed from what it absorbs and gives along a line: Kramers and Kronig; for media that give, Skaar,
  arXiv:1008.2874.
