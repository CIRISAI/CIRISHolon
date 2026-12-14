# FORCE-WHOLE: the share sentence for a force, split into the chance's form and the whole

witness: `ForceWhole.force_whole` (`lean/CIRISHolon/ForceWhole.lean`: 20 theorems, zero errors, no `sorry`, no axiom;
seven planted false statements refused, one error each; `#print axioms` shows only `propext`, `Classical.choice`, `Quot.sound`). Spine: `Whole.whole_of_sixteen`, `Whole.isospin_sq`, `Whole.charge_sq`, `Whole.forces_alike`,
`Whole.colour_sq`, `Whole.whole_of_three` (the sixteen's sums and the three copies); `ThirdShare.copy_holds_third` and
`ThirdShare.thirds_make_whole` (one read on three copies); `OneClass.one_class_read` (the read gives a rate to its own
class only); `ClosedGroup.turnAbout`, `lossChance`, `hop_read_is_contact`, `colour_sq`, `taken_goes_to_joint`,
`kept_partner_puts_back` (the hop, the read's take, the meeting's take and its return); `Meeting.meet_whole` (the
pair's whole). Steps 3, 6 and 11 of the straight line: a closed set holds one whole, read as the group, never as the
lone word. Campaigns 136 and 130, the gauge-couplings row of the fair table. No stake: nothing here is a read.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE, M-COND-PROBE. The sector the plant acts on is the Lean statement
itself: each planted statement is false, and the checker refuses each. M-BARE-CHARGE: "squared charge" is the sum of
`Q^2`, or of the squared weak isospin, over the sixteen words of `Whole.sixteenIso`; no bare charge is read.
M-COND-PROBE: nothing here is a read, and no number is conditioned on a run.

## The finding

**`Whole.whole_of_sixteen` rests on one hypothesis, and it has two parts. The first, the chance's form, is proved: a
turn by an angle proportional to the charge, then the read, takes a word with chance `(1 - n_a^2) sin^2 (theta t / 2)`,
which is `g2 t^2` at first order, `g2 = (1 - n_a^2) theta^2 / 4`, with the next order fourth in the angle. The second,
the whole, is not given by the meeting: the meeting keeps the pair's whole at every strength, so conservation fixes
that what is taken is held and returned, and it does not fix the sum of the chances. With both parts, each force's
coupling squared is `1/2` and light's `3/16`.**

The row's derivation therefore stands on one named statement, `hone`: one act on the complete sixteen takes, in total,
one whole.

## Proved

Smallest piece first.

1. **What the read takes is a chance.** A hop and then the width-zero read, on a thing along the read's line, is a
   contact whose chance is the hop's loss chance (`read_take_is_chance`, from `ClosedGroup.hop_read_is_contact`). The
   share the read takes of a thing and the thing's chance under the read are one number.
2. **Three copies.** One read of unit rate on three copies takes each with `1/3` (`copy_share`) and the three make the
   whole (`copies_whole`), from `ThirdShare`. Three alike chances of `1/3` make one whole (`copies_make_whole`), and
   three alike chances that make one whole are `1/3` each (`alike_copies_third`). The read gives a rate to its own
   class of sites and to no other (`OneClass.one_class_read`), so the three copies of one class are the whole of what
   it reads.
3. **The chance's form, exact.** The hop about axis `a` by the angle `theta t`, then the width-zero read along `n`, takes
   the thing with chance `(1 - n_a^2) sin^2 (theta t / 2)` (`chance_exact`). It is even in the charge (`chance_even`).
4. **First order.** It never exceeds `g2 t^2` with `g2 = (1 - n_a^2) theta^2 / 4` (`chance_le_first`), and for
   `|theta t| <= 1` it lies within `(1 - n_a^2) (5/192) (theta t)^4` of it (`chance_first_order`, through Mathlib's
   `Real.cos_bound`): the next order is fourth in the angle. On colour's axis `1 - n_a^2 = 2/3` and `g2 = theta^2 / 6`
   (`colour_coupling`).
5. **The sixteen, the hypothesis split.** A chance of the form `g2 f` sums over the sixteen to `g2` times `f`'s sum
   (`sumOver_form`). With the form `g2 t^2` (`hform`) and the whole (`hone`): the weak isospin gives `g2 = 1/2`
   (`force_whole`); the hypercharge in the unified measure, `1/2` (`hyper_whole`); one colour generator, `1/2`
   (`colour_whole`); the three are one value (`forces_one_value`). Light, with the form `e2 q^2`, gives `e2 = 3/16`, and
   `3/16 = (1/2)(3/8)` (`light_whole`).
6. **What the meeting gives of the whole.** The pair's whole is kept at every strength (`pair_whole_every_strength`).
   What the meeting takes from the thing is `(tx^2 + ty^2) s^2 (1 - pz^2)`, which moves with the strength `s`
   (`taken_at_strength`). With the thing across the line and the partner holding nothing, the strengths `s = 0` and
   `s = 1` both keep the whole, and they take `0` and `1` (`whole_fixes_no_strength`). With the partner kept, the next
   quarter-turn meeting returns the take (`kept_returns`).

### The two parts of the hypothesis

| part | state |
|---|---|
| the form: the act takes a word with chance `g2` times its squared charge under the force | proved at first order for a turn by an angle proportional to the charge followed by the read (`chance_exact`, `chance_first_order`); the next order is fourth in the angle |
| the whole: the chances over the complete sixteen add to one | the named hypothesis `hone`; the meeting's conservation holds at every strength (`whole_fixes_no_strength`), so it does not give it |

### What would discharge `hone`

A definition and a theorem, not a run.
- **A definition:** the force's act as one event on the sixteen, an outcome distribution over the words it lands on.
  The record defines no average over the read's outcomes (`CLOSED_GROUP.md`, under "The three identifications").
- **A theorem:** that the walk's act, so defined, takes one word with certainty per act. With it, `force_whole` gives
  `g2 = 1/2` and `Whole.inverse_couplings` gives `1/alpha_U = 8 pi = 25.1327`.
- The meeting step of tier LADDER (`engine/kernel/SPEC_LADDER.md`, section 4, frozen, unbuilt) runs `Meeting`'s step at
  a strength the host sends. A run of it reads the take at that strength, so it cannot give `hone`.

## The scale: two places the sentence can hold

A remark, ruling nothing.

| place | value | regime on the record |
|---|---|---|
| the meeting scale | `M* = v_u^2 / m1 = 1.3529e16` GeV | the horizon through `m1 = 2.2404` meV, `v_u = 174.10` GeV, a unit Dirac coupling (`TABLE_ROWS1_NOTE.md`, section 1); HALF-1's regime, `1/alpha_U = 8 pi` there in the engine's DR-bar scheme: ME-BELOW, W-MET, S-MET (`HALF1_RESULTS.md`) |
| the cell | `4 sqrt(ln 2) / 3 = 1.110` Planck lengths | `ClosedGroup.cell_sixteen_third`; `CLOSED_GROUP.md`, ruled 2026-12-13 |

A read with the sentence at the cell needs, on the record, the running of the couplings from the cell's scale down to
`M*`, and so the content of the unified theory above the meeting scale. That content is one of the three factors
JOIN-RATE-1 leaves owed ("the unified theory's states above the meeting scale", `CAMPAIGNS.md`, campaign 136), inside
the heavy-spectrum edge (campaigns 131, 130, 136). No stake carries it.

## A ruling the research lead owns

Whether the gauge-couplings row moves. It stands today as "partly: 1 measured, two derived". This record proves the
form and names the whole; it moves nothing.

## Planted false statements

Each was placed in a scratch copy of the file, after the true theorems, with the namespace renamed, and checked with
`lake env lean`. None is committed.

| plant | statement | errors |
|---|---|---|
| 1 | the weak force's form and whole give `g2 = 1/3` | 1 (`linarith failed`) |
| 2 | light's form and whole give `e2 = 1/4` | 1 (`linarith failed`) |
| 3 | the exact chance with the whole angle in the sine, `(1 - n_a^2) sin^2 (theta t)` | 1 (`unsolved goals`) |
| 4 | on colour's axis the coupling is `theta^2 / 4` | 1 (`unsolved goals`) |
| 5 | conservation fixes the strength: the quarter-turn meeting takes nothing | 1 (`unsolved goals`) |
| 6 | three alike chances that make one whole are each `1/2` | 1 (`linarith failed`) |
| 7 | the chance is strictly above its first order | 1 (`linarith failed`) |

## Prior art

- **Convergent finding:** couplings fixed in the ratio of the carriers' sums of squared charges, with
  `sin^2 theta_W = 3/8`, from gauge bosons composite of fermion pairs. Terazawa, Chikashige and Akama, "Unified model
  of the Nambu-Jona-Lasinio type for all elementary-particle forces", Phys. Rev. D 15, 480 (1977), abstract (INSPIRE
  record 109630, read 2026-12-13): "imposing the massless conditions of Bjorken on vector fields ... the Weinberg angle
  is determined to be sin^2 theta_W = 3/8 for fractionally charged quarks ... The gluon coupling constant is also
  determined to be 8/3 times the fine-structure constant." The condition they impose is Bjorken's, "A dynamical origin
  for the electromagnetic field", Ann. Phys. 24, 174 (1963) (INSPIRE record 3272). Their abstract states the ratios,
  the same ratios as `Whole.shares` and `Whole.weak_angle`; this record's `hone` is the statement of the absolute
  value.
- `3/8` from the same sums over a generation: Georgi, Quinn and Weinberg (1974), `PRIOR_ART.md` C9, with GROUP-1.
- The meeting of the couplings at two orders with a common threshold: `PRIOR_ART.md` C23.
- A unified coupling fixed by a count over the sixteen and a whole of one is searched for in `PRIOR_ART.md` and the
  literature before any page calls it new.
