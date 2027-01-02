#!/usr/bin/env python3
"""Exact replacements for the root documents on the state branch. It changes files only in the folder it is given.

  python3 state_text.py apply <every|full> <folder>      replace, each old text found exactly once
  python3 state_text.py page  <every|full> <out.md>      write the page that shows each old and new text

every: HAND-9's prices are one at no strength of the kept reader.  full: read at full strength only.
"""
import os
import sys

ACT, VARIANT, TARGET = sys.argv[1:4]
assert VARIANT in ("every", "full")
NONE = VARIANT == "every"
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bundle_apply.py")


def pick(every, full):
    return every if NONE else full


# ---------------------------------------------------------------- HAND-9's result
HAND9 = []


def h(path, where, old, new):
    HAND9.append((path, where, old, new))


h("CLAUDE.md", "The stance, the line on the reader",
  "**The read's reader is forced.** It is one reader, kept across the beat and turned at every hop: a third of the quarter turn a frame, one whole bit a beat. Three thirds make the whole only on one kept reader (`ReadStack.lean`). Light's price and the electron's can be one only if every massless thing moves at light's speed. With the read inside the frame light is the only massless thing; with one read a frame the seven other corners stay massless at a third of light's speed, and light's price runs from the electron's (`KeptLeak.lean`, `KEPT_HAND_NOTE.md`). On that reader the walk takes the third pattern that moves with the read, by `1.12e-3` a beat (HOP-READ-1).",
  "**The read's reader, and the two things asked of it.** One reader, kept across the beat and turned at every hop, writes the beat's whole bit: a third of the quarter turn a frame, one whole bit a beat. Three thirds make the whole only on one kept reader (`ReadStack.lean`). With the read inside the frame light is the only massless thing; with one read a frame the seven other corners stay massless at a third of light's speed (`KeptLeak.lean`, `KEPT_HAND_NOTE.md`). On that reader the walk takes the third pattern that moves with the read, by `1.12e-3` a beat (HOP-READ-1). The second thing is one speed for light and the electron. For one thing alone on that reader light's price at full strength is `-1.1630` and the electron's `-0.0404`, light the cheaper (HAND-9)"
  + pick(", and at no strength in `(0, 1]` are the two one. ", ". ")
  + "A fresh reader after every hop gives one price on the first-order carrier, at the strength `0.946455` (HAND-6). *The campaign:* one speed with one bit a beat, from light's own step on the links and the step that lifts the beat's 35 slow places (44, B7b, B1c).")

h("CLAUDE.md", "What is derived in part, one top speed",
  "the read's reader is forced, one reader kept across the beat and turned at every hop, `ReadStack.lean`, `KeptLeak.lean`, and the difference at full strength on its carrier is HAND-9's, 44)",
  "one reader kept across the beat and turned at every hop writes the beat's whole bit, `ReadStack.lean`, and on it light is the only massless thing, `KeptLeak.lean`, and the cheaper by `1.1226` at full strength, HAND-9"
  + pick(", with no strength of one price", "")
  + "; one speed with one bit a beat is owed to light's own step on the links and to the step that lifts the beat's 35 slow places, 44)")

h("CLAUDE.md", "The owed edges, the hand",
  "HAND-9 on the forced reader's carrier, `KeptLeak.lean`)",
  "HAND-9 on one kept reader: `-1.1226` at full strength" + pick(", and zero at no strength)", ")"))

h("STEELMAN.md", "The reader, its first sentence",
  "**The read's reader is ruled.** It is one reader, kept across the beat and turned at every hop, banked until HAND-9 reads: a third of the quarter turn a frame, one whole bit a beat.",
  "**The read's reader.** One reader, kept across the beat and turned at every hop, writes the beat's whole bit: a third of the quarter turn a frame, one whole bit a beat.")

h("STEELMAN.md", "The reader, the prices on it",
  "and light's price runs from the electron's (`KeptLeak.lean`, `KEPT_HAND_NOTE.md`). On that reader the walk takes",
  "and light's price runs from the electron's (`KeptLeak.lean`, `KEPT_HAND_NOTE.md`). For one walker alone on the reader turned at every hop, light's price at full strength is `-1.1630` and the electron's `-0.0404`, light the cheaper; `-1.157` of light's comes from the beat's 35 slow places, which the read lifts by little (HAND-9, `HAND9_RESULTS.md`)"
  + pick("; the two are one at no strength in `(0, 1]`", "")
  + ". A fresh reader after every hop has one price on the first-order carrier at the strength `0.946455` (HAND-6). Owed: one speed with one bit a beat, from light's own step on the links and the step that lifts the 35 slow places (44, B7b, B1c). On that reader the walk takes")

h("STEELMAN.md", "The fair table, one top speed",
  "with the reader turned at every hop light is the only massless thing; owed: the difference of the two prices at full strength on that carrier (HAND-9), line D of PARTNER-SPEED-1, and HAND-8's read of the difference on the compounded carrier (campaign 44) |",
  "with the reader turned at every hop light is the only massless thing, and at full strength its price is `-1.1630` against the electron's `-0.0404`, light the cheaper by `1.1226` (HAND-9)"
  + pick(", with no strength of one price", "")
  + "; on the compounded carrier with a fresh reader light is the cheaper by `0.0597` and `0.1151` at full strength (HAND-8); owed: one price with one bit written a beat, from light's own step on the links and the step that lifts the beat's 35 slow places (campaign 44), and line D of PARTNER-SPEED-1 |")

h("STEELMAN.md", "The fair table, the early universe",
  "so the one-price strength is owed again at one bit a beat on one kept reader (campaigns 117, 44, 133) |",
  "and on one kept reader "
  + pick("the two prices are one at no strength", "the two prices are `1.1226` apart at full strength")
  + " for one thing alone (HAND-9), so one price at one bit a beat, and what holds it from the last move on, are owed (campaigns 117, 44, 133) |")

h("STEELMAN.md", "What would end the frame, the reader (your ruling: the old end has come)",
  """- **The forced reader.** The read's reader is one reader, kept across the beat and turned at every hop. It ends if
  HAND-9 reads the two prices apart at full strength on its carrier beyond the bar (44). Its neutrino test is read: on
  three stacked frames with the reader turned at every hop the walk takes the third pattern that moves with the read
  (HOP-READ-1, 118).""",
  """- **One speed with one bit a beat.** One reader, kept across the beat and turned at every hop, writes the beat's whole
  bit, and for one thing alone on it light is the cheaper by `1.1226` (HAND-9). The frame needs the two prices one with the
  bit written once a beat. That asks for light's own step on the links and for the step that lifts the beat's 35 slow
  places (B7b, B1c). A read of the walk with both in it that leaves the prices apart beyond its bar ends it (44). The
  reader's neutrino test is read: on three stacked frames with the reader turned at every hop the walk takes the third
  pattern that moves with the read (HOP-READ-1, 118).""")

h("GANTT.md", "The lanes, Speed",
  "| Speed | HAND-8 · HAND-9 · PARTNER-SPEED-1 · local turn mechanism | Price difference on each named carrier |",
  "| Speed | One price with one bit a beat (B7b, B1c) · PARTNER-SPEED-1 · local turn mechanism | Price difference on each named carrier |")

h("GANTT.md", "B2",
  "Owed: the read. **Part done.** Against: G-K2's twelve-digit clause and G-Z0 missed as staked and were changed after the look (G-Z0 removed by the research lead), so reads under the amended rules count as sealed after; G-K0's 200 ball modes, G-K3's electron clause, G-BALL with P-BALL and the origin's window are unfinished. Next: those gates and a review of the amended survey text, then the read under rules sealed before it; it waits on B1 on main for the instrument. |",
  "**Read on 2027-01-02, LIGHT-FASTER, the forecast met** (`conformance/unify/HAND9_RESULTS.md`, under amendments 1 to 4): light `-1.162995`, the electron `-0.040428`, the difference `-1.122567` with errors of `1.0e-7` and `3.2e-7` against a bar of `2e-5`. The beat's 35 slow places give `-1.157` of light's. Every gate stood green and every plant convicted before the first line. "
  + pick("At weaker strengths too: no strength in `(0, 1]` gives one price (the results' section \"The other strengths\"). ", "")
  + "Against: G-K2's twelve-digit clause and G-Z0 missed as staked and were changed after the look (G-Z0 removed by the research lead). Beside it, deciding nothing: forms 10 and 11. |")

h("GANTT.md", "B4a, the every-hop reader",
  "and one kept and turned at every hop (HAND-9's, banked as forced), and the interior placements",
  "and one kept and turned at every hop (HAND-9's), and the interior placements")

h("GANTT.md", "B4a, what is next",
  "then line C is run again under a rule sealed first; reads 2, 4 and 5 wait on B2, B1b and the K15 ladder. |",
  "then line C is run again under a rule sealed first. Read 2 is HAND-9's: the every-hop reader does not hold at the whole bit"
  + pick(", and read 5 is closed, since no strength below it gives one price on that reader. Read 4 waits on B1b. |",
         ". Read 4 waits on B1b, and read 5 on the K15 ladder. |"))

h("CAMPAIGNS.md", "44, HAND-9",
  "light's speed runs from the electron's, `W(1) = -32/9`; the forced reader is turned at every hop, light alone massless.\n  HAND-9 frozen (`conformance/unify/HAND9_STAKE.md`, on `unify/one-speed`); its instrument on branch `hand1/hand9`.",
  "light's speed runs from the electron's, `W(1) = -32/9`; with the reader turned at every hop light alone is massless.\n  HAND-9 (2027-01-02, `conformance/unify/HAND9_RESULTS.md`, stake `HAND9_STAKE.md` with amendments 1 to 4): at full\n  strength on that reader light's price is `-1.162995` and the electron's `-0.040428`, LIGHT-FASTER, the forecast met; the\n  beat's 35 slow places give `-1.157` of light's."
  + pick(" No strength in `(0, 1]` gives one price.", "")
  + " Owed: one price with one bit written a\n  beat, from light's own step on the links and the step that lifts the 35 slow places (GANTT B7b, B1c).")

h("CAMPAIGNS.md", "WATER-WALK-1",
  "the viscosity at the forced reader's floor", "the viscosity at the kept reader's floor")

h("papers/III.md", "The kept reader's identification",
  "That the walk's reader is one, kept across the beat and turned at every hop, is the identification that the reader is forced, tested by HAND-9 (B2, B4a).",
  "That the walk's reader is one, kept across the beat and turned at every hop, is an identification. For one thing alone on it light is the cheaper by `1.1226` at full strength (HAND-9, B2); one speed on it is owed to light's own step on the links and to the step that lifts the beat's 35 slow places (B7b, B1c).")

h("papers/V.md", "The prices on the kept reader",
  "The difference of the two prices on the kept carrier is owed to HAND-9.",
  "With the reader turned at every hop the difference of the two prices is read: $-1.1226$ at full strength, light the cheaper (HAND-9).")

h("papers/VI.md", "The tilt's test",
  "Test what holds the read's strength at the one-price strength from the last move on, at one bit a beat on one reader kept across the beat (E1; campaigns 117, 44, 133), and the full transfer to the sky.",
  "Test what gives light and matter one price at one bit a beat, and what holds it from the last move on (E1; campaigns 117, 44, 133), and the full transfer to the sky.")

h("papers/CLAIMS.tsv", "SLF",
  "STEELMAN.md:78\tThe read's reader is ruled\tone reader kept across the beat and turned at every hop; with the read inside the frame",
  "STEELMAN.md:78\tThe read's reader\tone reader kept across the beat and turned at every hop writes the beat's whole bit; with the read inside the frame")

h("papers/CLAIMS.tsv", "SLF, its evidence",
  "the research lead's ruling, 2026-12-15 (KEPT_HAND_NOTE.md, head); the two prices' difference on that carrier is HAND-9 (44)",
  "the research lead's ruling, 2026-12-15 (KEPT_HAND_NOTE.md, head); for one thing alone on that carrier light is the cheaper by 1.1226 at full strength (HAND-9); one speed with one bit a beat is 44's")

# ---------------------------------------------------------------- the ruling of 2 January on balanced sets
SILENCE = []


def q(path, where, old, new):
    SILENCE.append((path, where, old, new))


q("STEELMAN.md", "The reader, after the sentence on shared readers",
  "so three hold what no pair holds. The engine's read is HAND-9's reader;",
  "so three hold what no pair holds. Nothing reads a balanced set, and that covers the reader (ruled 2027-01-02, `SILENCE_RULING_2027-01-02.md`). So where the electric charge is read one reader reads every word, and a word's read is its charge times one number; the charge counts the frames of the beat in which the word is read, whole or not at all; and two words meet in the frames in which both are read, at the read's own turn (`ReadCharge.lean`, `READ_CHARGE_NOTE.md`). Owed: whether the reader reads the electric charge alone, which leaves a neutrino unread, the weak one beside it, or which beat a word is on. The engine's read is HAND-9's reader;")

q("GANTT.md", "A9b, the meeting's strength",
  "so three on one site are three pairs (`conformance/unify/A9B_RULING_2027-01-01.md`). **Owed:** the meeting's strength and its charge dependence; the finite-density state and its evolution.",
  "so three on one site are three pairs (`conformance/unify/A9B_RULING_2027-01-01.md`). Its strength and its charge dependence follow from the ruling that nothing reads a balanced set (`conformance/unify/SILENCE_RULING_2027-01-02.md`): the read's own turn, in the frames of the beat in which both words are read (`ReadCharge.lean`). **Owed:** which charge the reader reads; the finite-density state and its evolution.")

# ---------------------------------------------------------------- the families' run, read on 2 January
FAMILIES = []


def f(path, where, old, new):
    FAMILIES.append((path, where, old, new))


f("CAMPAIGNS.md", "131, the run's outcome",
  "  TURN-ONE-2 frozen after one review (`TURN_ONE2_STAKE.md`, branch `unify/turn-one2`, `a17ff576`): each line reads one\n  level's rate from a start on the form's own vector; not run. CROSS-RATE-1",
  "  TURN-ONE-2 read (2027-01-02, `TURN_ONE2_RESULTS.md`, amendments 1 to 6): the kernel holds the form level by level at the\n"
  "  hand's size. Each of 6,912 starts on the form's own vectors decays at one rate, the medians by level `0.95985` to\n"
  "  `0.99991` of the form's. With the turn on one direction, at both sizes of the hand, the second odd pair wears `3.899`\n"
  "  and `3.903` times the first (FOUR), the heaviest light level stands at `0.981` and `0.989` of the heavy one (ONE-SCALE),\n"
  "  and the lightest at `0.2565` and `0.2562` of the next (HIT on the neutrinos' own row; it is one over the first ratio).\n"
  "  With the turn alike on the frames the form's levels do not converge and its six lines are NOT-READ. The ratios do not\n"
  "  move with the turn's size, so charm over top is owed to the next carrier, staked. CROSS-RATE-1")

f("CLAUDE.md", "What is derived in part, the second light scale's read",
  "three even levels in the ratios `0.064813 : 0.52621 : 1`, `TurnBreak.lean`, its read TURN-ONE-2's, 131;",
  "three even levels in the ratios `0.064813 : 0.52621 : 1` at a small turn, `TurnBreak.lean`, its read and the turn that sets the scale 131's; "
  "the form itself held level by level on the kernel at the hand's size, where the heaviest light level stands at `0.98` of the heavy one, TURN-ONE-2;")

f("STEELMAN.md", "The fair table, other fermion masses",
  "owed: the turn that sets the families' scale and the read of those ratios (TURN-ONE-2, campaign 131), a change of the read",
  "the kernel holds the form level by level at the hand's size, where one light level stands beside the heavy one, at `0.98` of it, and the second odd pair wears `3.90` times the first (TURN-ONE-2); "
  "owed: the turn that sets the families' scale and the read of those ratios at a small turn (campaign 131), a change of the read")

f("GANTT.md", "The spectrum's line of parallel work",
  "| Spectrum | Symmetry breaking · reader rate · TURN-ONE-2 · copy-symmetry breaking |",
  "| Spectrum | Symmetry breaking · reader rate · the turn that sets the families' scale · copy-symmetry breaking |")

f("GANTT.md", "C1, met",
  "| C1, C14, C19, C20, C21 | — | Resolve TURN-ONE-2 G-BITS; derive the reader rate at the join;",
  "| C1, C14, C19, C20, C21 | — | **C1 is met:** TURN-ONE-2 is read, and the kernel holds the six-copy form level by level at the hand's size (`TURN_ONE2_RESULTS.md`). It gives one scale there and not charm over top, so C3 waits on a carrier whose ratio moves with the turn. Derive the reader rate at the join;")

f("papers/CLAIMS.tsv", "SM591t, where the ratios are read",
  "the read of the ratios is TURN-ONE-2 (131)",
  "the read of the ratios is owed at a small turn (131); TURN-ONE-2 holds the form level by level at the hand's size")

# ---------------------------------------------------------------- what was proved on 1 and 2 January
PROOFS = []


def r(path, where, old, new):
    PROOFS.append((path, where, old, new))


r("GANTT.md", "B6, a mass asks for the mirror partner",
  "**Not started; needs A11 and A14.** The winding-3 obstruction is argued in prose with no Lean file, and RCA-GAUGE-CONE-1's stiffness gate on its path read red. Next: the obstruction in Lean; the decision waits on A11's state.",
  "**Half paid in Lean.** A carrier with no mirror partner keeps a massless point under every read of up to a bit and three quarters a beat, on any number of copies and at every line of energies near zero (`NodeStays.node_stays`, `line_met`). So a gap asks for the partner; a strictly local rule between the two lifts the beat's 35 slower places (`LocalMirror.lean`). RCA-GAUGE-CONE-1's stiffness gate on its path read red. Owed: on A11's state, whether the contact holds the carrier to its partner.")

r("GANTT.md", "B7b, the links' own step",
  "**Blocked** on B7a and A13a; the one joint gauge-cone run was NOT-READ, so nothing says whether the link has dynamics of its own.",
  "**Half paid in Lean.** On the ruled walk the links have no step of their own: no hop, read or meeting reads what stands on a link, so every link's angle is a constant of the walk (`LinkStill.walk_stands`, `beat_chance`), and what a step has to read to move one is named (`keeps_iff`, `square_reads`). **A step that moves them is proved, and it cannot be the walk's while a thing at rest lasts:** each square and each link read with its two neighbours, twice a frame, sends light one cell a frame along each axis, no faster in any direction, and keeps the charge at every site; light's two ways alike, no wave that grows by a factor and nothing faster leave no other read of a site's six links (`LightStep.one_cell_a_frame`, `speed_bound`, `step_keepsGauss`, `none_faster`, `LIGHT_STEP_NOTE.md`). Beside it a thing at rest gives off light at `9.6 e²` to `16.0 e²` a beat, at every place the step can stand, and every light of one link a step that keeps up with the front reaches the same whole turns of the clock (`WholeTurn.same_to_the_clock`, `none_escapes`, `WHOLE_TURN_NOTE.md`). A filled sea gives no such step at the ruled strength of a meeting (`LINK_STILL_NOTE.md`, \"The second road\"). Owed: what moves the links and leaves a thing at rest alone, then the electron's price with it, staked; the quadratic action `K_μν(Ω, q)` with its transverse part, which B8 and B10 read. Its second half waits on A13a; the one joint gauge-cone run was NOT-READ.")

r("GANTT.md", "C3, the elimination the plan asks for",
  "Determine the family turn and both light scales. Import `SixSpin.lean` at the root and prove the second-order elimination `LightFamilies.lean`'s header states.",
  "Determine the family turn and both light scales. **Its Lean is paid:** `SixSpin.lean` is imported at the root, and the second-order elimination that `LightFamilies.lean`'s header states is proved, with the exact equation above it for how each light copy wears (`LightLevels.level_law`, `branch_spin`, `record_level`).")

r("GANTT.md", "B1c, a new row: the step from a read's loss to a mass",
  "\n| B2 | ",
  "\n| B1c | A14 | Derive the step from a read's loss to a mass (R-ONE, campaign 100b): on `U_RCA`, the local process that lifts the beat's 35 slow cones, either between a thing and its mirror or by a meeting of four or more of the sixteen's walkers that balances every charge (`LeastBalanced.least_is_four`), with the gap it gives at each of the 35 and what light's speed pays. Gate: the sum rule on light's line (`LightLine.record_sum`), the bound of every wave off it (`MeetsNothing.wave_costs`), and on a filled sea one weight on every wave of what keeps up with light (`LightOnSea.one_weight`). **That such a step exists is proved, and its origin is owed:** four meetings a beat between a thing and its mirror lift all 35 and keep light even, at `0.304` % of its speed for a strength of `pi/60` (`LocalMirror.lean`, `LOCAL_MIRROR_NOTE.md`); what goes exactly one cell a frame on all three axes has met nothing (`MeetsNothing.none_lifted`); the step the record's prices use has no finite reach (`LightLine.mass_outruns`). Needed by A11, B2 and B4a. Next once A14 holds: its stake. |\n| B2 | ")

r("STEELMAN.md", "B7b's question, answered in half",
  "electric and magnetic terms (proved); whether the walk's link carries such terms or only what matter\ninduces is B7b's question, so the gauge measurement is needed unless B7b shows the action is induced.",
  "electric and magnetic terms (proved); the ruled walk reads nothing that stands on its links, so their angles move by no term of their own\n(`LinkStill.walk_stands`); a step of light's own is proved (`LightStep.lean`), a thing at rest does not last beside it (`WholeTurn.lean`), and what moves the links is B7b's, so the gauge measurement is needed unless B7b shows the action is induced.")

r("papers/V.md", "B7b's question, answered in half",
  "Whether the walk's link carries such terms or only what matter induces is B7b's question, so M4 measures the independent transverse pole unless B7b shows the action is induced.",
  "The ruled walk reads nothing that stands on its links, so their angles move by no term of their own (`LinkStill.walk_stands`); a step of light's own is proved (`LightStep.lean`), a thing at rest does not last beside it (`WholeTurn.lean`), and what moves the links is B7b's, so M4 measures the independent transverse pole unless B7b shows the action is induced.")

CREDITS = [
    ("C140",
     "No read gives a mass to a thing of one hand: the beat with sixteen reads of any shape, beside any number of copies and readers, keeps a massless point while the reads' sizes add up to at most `7 pi / 16` a beat (`lean/CIRISHolon/NodeStays.lean`, `node_stays`, `line_met`, `gap_costs`; `conformance/unify/NODE_STAYS_NOTE.md`)",
     "A hand is a winding and a lattice's windings sum to zero: Nielsen and Ninomiya (1981), Karsten and Smit (1981), rows C22 and C67. The winding as the whole number of a family of projectors: Thouless, Kohmoto, Nightingale and den Nijs (1982); Berry (1984). Overlaps round small loops: Fukui, Hatsugai and Suzuki, arXiv:cond-mat/0503172 (2005). A generator turns a state by no more than its size times the time: Mandelstam and Tamm (1945); Anandan and Aharonov (1990). One point of one hand on a driven lattice: Sun, Xiao, Bzdusek, Zhang and Fan, arXiv:1806.09296, Phys. Rev. Lett. 121, 196401 (2018); Higashikawa, Nakagawa and Ueda, arXiv:1806.06868, Phys. Rev. Lett. 123, 066403 (2019). In a continuum operator: Lyman and Weinstein, arXiv:2610.40963",
     "**Known law, credited; the numbers are the beat's.** New on the search of 2027-01-02: the size `7 pi / 16`, and that it holds for reads of any shape beside any number of copies"),
    ("C141",
     "No hop, read or meeting of the ruled walk reads what stands on a link, so every link's angle is a constant of the walk; what a step has to read to move one is exact; and a crowd at the ruled strength of a meeting gives no light and lifts no slow place (`lean/CIRISHolon/LinkStill.lean`, `walk_stands`, `keeps_iff`, `square_reads`; `conformance/unify/LINK_STILL_NOTE.md`)",
     "The links' field as an operator and the angles moved by its square: Kogut and Susskind (1975). Matter in a gauge field that stands still: Kitaev (2006); Smith, Knolle, Kovrizhin and Moessner, arXiv:1701.04748 (2017). Cellular automata with strings on links: Sellapillay, Arrighi and Di Molfetta, arXiv:2103.13150 (2022); Eon, Di Molfetta, Magnifico and Arrighi, arXiv:2205.03148 (2023). Light as a composite: Bjorken (1963); on a walk, as a pair of massless walkers that obeys Maxwell's equations at long waves: Bisio, D'Ariano and Perinotti, arXiv:1407.6928, Ann. Phys. 368, 177 (2016). Massless points that outlive a weak meeting at one place: Mastropietro, arXiv:1310.5638, arXiv:1405.6844 (2014); a meeting at one place dies away at long waves: Razamat and Tong, arXiv:2009.05037; the size one needs to open a gap, `6.1` hoppings: Huang, Guo, Maciejko, Scalettar and Feng, arXiv:2007.15175 (2020)",
     "**Known law, credited.** That a field with no term of its own stands still under matter that only hops is known in lattice gauge theory. What is added: the frame's ruled beat, its reads and its meetings in it, is such a walk. The record's photon walk turns twice the phase of the walk at half the momentum (`LORENTZ2_STAKE.md`), which is a pair's, as in the last paper named"),
    ("C142",
     "Nothing reads a balanced set, so where the electric charge is read one reader reads every word and a word's read is its charge times one number; the charge counts the frames in which a word is read, whole or not at all (`lean/CIRISHolon/ReadCharge.lean`; `conformance/unify/READ_CHARGE_NOTE.md`)",
     "Whole charges that go with the colour and have the thirds for their mean: Han and Nambu, Phys. Rev. 139, B1006 (1965), with the two-photon tests reviewed in arXiv:hep-ph/0210054 and arXiv:0805.0289. Characters of a lattice's quotient: Pontryagin (1934). A bath blind to a balanced part: Palma, Suominen and Ekert (1996); Zanardi and Rasetti (1997)",
     "**Convergent on the whole charges; the frames are the walk's.** Owed beside it: that light carried on the links joins every delay alike, which the two-photon tests ask for"),
    ("C143",
     "What goes exactly one cell a frame on all three axes has met nothing; lifting any of the beat's 35 slow places costs light a stated least; on a filled sea what keeps up with light for good has one weight on every wave (`LightLine.lean`, `MeetsNothing.lean`, `LeastBalanced.lean`, `LightOnSea.lean`, `SlowCones.lean`; `conformance/unify/LIGHT_LINE_NOTE.md`, `SLOW_CONES_RULED_NOTE.md`)",
     "The slope of a bounded sum of waves: Bernstein (1912), M. Riesz (1914). What goes at the top speed in one direction is handed on whole: Bertini, Kos and Prosen, arXiv:1909.07410; Holden-Dye, Masanes and Pal, arXiv:2312.14148. Shifts as an index: Gross, Nesme, Vogts and Werner, arXiv:0910.3675. Extra points that stay under meetings: Shamir, arXiv:hep-lat/9306023, arXiv:hep-lat/9307002 (1993). Bounds on a dispersion from causality: Heller, Serantes, Spalinski and Withers, arXiv:2212.07434 (2023); Dutta Chowdhury, Hartnoll and Hebbar, arXiv:2510.18950 (2025)",
     "**The method is theirs; the costs are the beat's.** New on the searches of 2027-01-01 and 02: the least cost of each of the 35, and the one weight on a sea"),
    ("C144*",
     "A strictly local rule between a thing and its mirror on the beat's own hops lifts all 35 slow places and keeps light even, at `0.304` % of its speed for a strength of `pi/60` (`lean/CIRISHolon/LocalMirror.lean`; `conformance/unify/LOCAL_MIRROR_NOTE.md`)",
     "A strictly local walk in three directions with one massless point: S. Lee, doi:10.5281/zenodo.24512191 (2026). Extra points removed at the cost of speed: Gupta and Short, arXiv:2601.15885, Phys. Rev. A 114, 012208 (2026). The mass that grows away from light's point: Wilson (1977), row C65",
     "**Convergent finding.** That such a step exists is theirs. The record's own hops, weak meetings, an even light in closed form and the two limits are the note's"),
    ("C145",
     "One exact equation for how each of a word's five light copies wears, at every turn and strength, with the record's closed level as its weak read (`lean/CIRISHolon/LightLevels.lean`; `conformance/unify/LIGHT_LEVELS_NOTE.md`)",
     "The secular equation of a change of rank one: Golub (1973), row C79; for a unitary matrix, Gragg and Reichel, Numer. Math. 57 (1990). Levels of a walk read again and again as charges on a circle: Yin, Ziegler, Thiel and Barkai, arXiv:1903.03394. A state watched through a fast-decaying one: Muga, Echanobe, del Campo and Lizuain, arXiv:0805.1199",
     "**Method credited; the equation at a partial read, with spin, was not found in the search of 2027-01-02**"),
    ("C146",
     "The lightest neutrino's link to the dark energy is one sentence: the last frame is written whole by the lightest thing, one in each of its own cells (`lean/CIRISHolon/LastFill.lean`; `conformance/unify/LAST_FILL_NOTE.md`)",
     "The bound whose edge this is: Cohen, Kaplan and Nelson, arXiv:hep-th/9803132. The vacuum's scale as the mean of the Planck length and the horizon: Hsu and Zee, arXiv:hep-th/0406142. The neutrino near the dark energy's fourth root: Fardon, Nelson and Weiner, arXiv:astro-ph/0309800; Nam, arXiv:2306.16491; Addazi and Meluccio, arXiv:2604.26982. A lightest state from a smallest length: Carneiro, arXiv:1811.08731",
     "**The coincidence is known, credited; the count is the frame's.** The extracts hold no count of one neutrino a cell against the horizon's nats"),
    ("C147",
     "What slows a thing is a sum of squares, the part of it that its meetings leave behind, so no meeting of finitely many walkers makes it faster; at first order, where no speed runs every speed is light's (`lean/CIRISHolon/NeverFaster.lean`, `SteadySpeed.lean`; `conformance/unify/ONE_SPEED_ASKS_NOTE.md`)",
     "Speeds that run against each other: Chadha and Nielsen, Nucl. Phys. B 217, 125 (1983); Anber and Donoghue, arXiv:1102.0789; light's speed summed over every charged species, arXiv:hep-th/0412295; one charged cone under light, Isobe and Nagaosa, arXiv:1205.2427, arXiv:1303.2822. Why a cut-off gives speeds apart: Collins, Perez, Sudarsky, Urrutia and Vucetich, row C14. A step's flow as a sum of squares: Kitaev (2006); Gross, Nesme, Vogts and Werner, arXiv:0910.3675",
     "**Convergent finding on the flows; the sum of squares as the price was not found in the search of 2027-01-01**"),
    ("C148",
     "The ruled meeting of many walkers on the walk, its charge current, its signal bound and the record's contact as that meeting (`CrewMeet.lean`, `CrewReader.lean`, `CrewCharge.lean`, `CrewCurrent.lean`, `CrewSignal.lean`, `CrewContact.lean`, `CrewRest.lean`, `CrewTables.lean`)",
     "Two walkers that meet at a place: Ahlbrecht et al., arXiv:1105.1051; Bisio, D'Ariano, Perinotti and Tosini, arXiv:1711.03920. A walk's current: Arnault and Debbasch, arXiv:1508.00038; Arnault and Cedzich, arXiv:2208.14997. No signal past the reach: Schumacher and Werner, arXiv:quant-ph/0405174; Arrighi, Nesme and Werner, arXiv:0711.3975. What rests under a unital channel: Kribs, arXiv:math/0309390. One bath between several: Palma, Suominen and Ekert (1996); Zanardi and Rasetti (1997)",
     "**The laws are theirs; the rule that runs is the ruled one**"),
    ("C149",
     "A strictly local step of the links' own that sends light one link a step along each axis, no faster in any direction, keeps the charge at every site, and is the only read of a site's six links that does so with light's two ways alike, no wave that grows by a factor and nothing faster (`lean/CIRISHolon/LightStep.lean`; `conformance/unify/LIGHT_STEP_NOTE.md`)",
     "An angle on each link and a count beside it, moved in turn: K. S. Yee (1966); J. Kogut and L. Susskind (1975). One cell a step in one direction at the largest strength: textbook (A. Taflove). A grid light that goes one cell a step along an axis by reading neighbours in its curl: J. B. Cole (1997); A. Pukhov (1999) and arXiv:1510.01071; M. Kärkkäinen, E. Gjonaj, T. Lau and T. Weiland (2006); B. M. Cowan and co-authors (2013), OSTI 1091916. The choice of such weights as a least problem: A. Blinne and co-authors, arXiv:1710.06829. Light as a walk at each square, with charges on the links: N. Eon and co-authors, arXiv:2205.03148",
     "**Convergent finding on the grid light, credited; not found in the search of 2027-01-02:** both reads one symmetric read of one field, and that one law is left of all that a site can read on its six links"),
]
_READ = {"C144*": "S. Lee's preprint read in part; the others as search extracts, the papers not opened"}
_ROW = lambda c: f"| {c[0].rstrip('*')} | {c[1]} | {c[2]} | {c[3]} | {_READ.get(c[0], 'read as search extracts, the papers not opened')} |"
r("PRIOR_ART.md", "Ten new rows of credit, C140 to C149",
  "| not read: the makers' pages and the abstract as a web search on 2026-12-30 showed them; none was played |\n\n### The exact simulator, circuits and closure",
  "| not read: the makers' pages and the abstract as a web search on 2026-12-30 showed them; none was played |\n" + "\n".join(_ROW(c) for c in CREDITS) + "\n\n### The exact simulator, circuits and closure")

# ---------------------------------------------------------------- HAND-9 at the weaker strengths, read on 2 January (for the branch that carries `full`)
STRENGTHS = []


def e(path, where, old, new):
    STRENGTHS.append((path, where, old, new))


e("CLAUDE.md", "The stance, the line on the reader",
  "light's price at full strength is `-1.1630` and the electron's `-0.0404`, light the cheaper (HAND-9). A fresh reader",
  "light's price at full strength is `-1.1630` and the electron's `-0.0404`, light the cheaper (HAND-9), and at no strength in `(0, 1]` are the two one. A fresh reader")
e("CLAUDE.md", "What is derived in part, one top speed",
  "and the cheaper by `1.1226` at full strength, HAND-9; one speed with one bit a beat",
  "and the cheaper by `1.1226` at full strength, HAND-9, with no strength of one price; one speed with one bit a beat")
e("CLAUDE.md", "The owed edges, the hand",
  "HAND-9 on one kept reader: `-1.1226` at full strength)",
  "HAND-9 on one kept reader: `-1.1226` at full strength, and zero at no strength)")
e("STEELMAN.md", "The reader, the prices on it",
  "which the read lifts by little (HAND-9, `HAND9_RESULTS.md`). A fresh reader",
  "which the read lifts by little (HAND-9, `HAND9_RESULTS.md`); the two are one at no strength in `(0, 1]`. A fresh reader")
e("STEELMAN.md", "The fair table, one top speed",
  "light the cheaper by `1.1226` (HAND-9); on the compounded carrier",
  "light the cheaper by `1.1226` (HAND-9), with no strength of one price; on the compounded carrier")
e("STEELMAN.md", "The fair table, the early universe",
  "the two prices are `1.1226` apart at full strength for one thing alone (HAND-9)",
  "the two prices are one at no strength for one thing alone (HAND-9)")
e("GANTT.md", "B2",
  "Every gate stood green and every plant convicted before the first line. Against: G-K2's",
  "Every gate stood green and every plant convicted before the first line. At weaker strengths too: no strength in `(0, 1]` gives one price (the results' section \"The other strengths\"). Against: G-K2's")
e("GANTT.md", "B4a, what is next",
  "the every-hop reader does not hold at the whole bit. Read 4 waits on B1b, and read 5 on the K15 ladder. |",
  "the every-hop reader does not hold at the whole bit, and read 5 is closed, since no strength below it gives one price on that reader. Read 4 waits on B1b. |")
e("CAMPAIGNS.md", "44, HAND-9",
  "give `-1.157` of light's. Owed: one price with one bit written a",
  "give `-1.157` of light's. No strength in `(0, 1]` gives one price. Owed: one price with one bit written a")

# ---------------------------------------------------------------- what a whole turn of the clock gives away, 2 January
WHOLE = []
ASK, NEW_ASK = "light's own step on the links", "a light that moves by itself and leaves a thing at rest alone"


def w(path, where, old, new=None):
    WHOLE.append((path, where, old, new or old.replace(ASK, NEW_ASK)))


w("CLAUDE.md", "The stance, the line on the reader", "*The campaign:* one speed with one bit a beat, from light's own step on the links and the step that lifts")
w("CLAUDE.md", "What is derived in part, one top speed", "one speed with one bit a beat is owed to light's own step on the links and to the step that lifts the beat's 35 slow places, 44)")
w("STEELMAN.md", "The reader, the prices on it", "Owed: one speed with one bit a beat, from light's own step on the links and the step that lifts the 35 slow places (44, B7b, B1c). On that reader")
w("STEELMAN.md", "The fair table, one top speed", "owed: one price with one bit written a beat, from light's own step on the links and the step that lifts the beat's 35 slow places (campaign 44), and line D")
w("STEELMAN.md", "What would end the frame", "That asks for light's own step on the links and for the step that lifts the beat's 35 slow\n  places (B7b, B1c).",
  "That asks for a light that moves by itself and leaves a thing at rest alone, and for the\n  step that lifts the beat's 35 slow places (B7b, B1c).")
w("CAMPAIGNS.md", "44, what is owed", "Owed: one price with one bit written a\n  beat, from light's own step on the links and the step that lifts the 35 slow places (GANTT B7b, B1c).",
  "Owed: one price with one bit written a\n  beat, from a light that moves by itself and leaves a thing at rest alone, and the step that lifts the 35 slow places\n  (GANTT B7b, B1c). With light's own step of one link in the walk a thing at rest gives off light about once a beat\n  (`conformance/unify/WHOLE_TURN_NOTE.md`, `lean/CIRISHolon/WholeTurn.lean`).")
w("papers/III.md", "The reader, what one speed is owed to", "one speed on it is owed to light's own step on the links and to the step that lifts the beat's 35 slow places (B7b, B1c).")
w("STEELMAN.md", "Light's first band, a reason for the choice", "With light taken in its\nfirst band (a choice) the interacting electron",
  "With light taken in its\nfirst band (a choice, and the one beside which a thing at rest lasts at first order, `WholeTurn.shut_but_on_nodes`) the interacting electron")

# ---------------------------------------------------------------- the list of 1 January, for the state branch
ns = {}
exec(open(BASE, encoding="utf-8").read().split('\nif WHICH == "rest":')[0].replace("WHICH, ROOT = sys.argv[1], sys.argv[2]", ""), ns)
EARLIER = ([("GANTT.md", o, n) for o, n in ns["REST_GANTT"]] + [("GANTT.md", o, n) for o, n in ns["LADDER_GANTT"]]
           + [("CLAUDE.md", o, n) for o, n in ns["REST_CLAUDE"]] + [("CAMPAIGNS.md", o, n) for o, n in ns["REST_CAMPAIGNS"]]
           + [("PRIOR_ART.md", o, n) for o, n in ns["REST_PRIOR"]])

# the changes to that list
CHANGED = []


def again(where, old, new):
    global EARLIER
    hits = [i for i, (p, o, n) in enumerate(EARLIER) if old in n]
    assert len(hits) == 1, (where, len(hits))
    i = hits[0]
    p, o, n = EARLIER[i]
    assert n.count(old) == 1
    EARLIER[i] = (p, o, n.replace(old, new))
    CHANGED.append((where, old, new))


again("A11: no ruling is asked", "**Blocked** on A14 and on the research lead's ruling of where the reader goes at the beat's end for the state at rest. Next, after both: the state,",
      "**Blocked** on A14. The filled sea is not that state: under the ruled meeting a walker is lifted out of it at `2.18 θ²` a beat and cell, and a thing at rest above it lifts one at `1.08 θ²` (`WHOLE_TURN_NOTE.md`). Next, after A14: the state,")
again("A14: what the ruling of 2 January settles", "Owed: the meeting's strength and its charge dependence (A9b), whether walkers of two words share a reader, brief 52's host with its referee, gate and pins, its tables as the rule in Lean, and the four operators' reads at the ruled table.",
      "Its tables are the rule, in Lean (`CrewTables.program_is_walk`). Where one charge is read, one reader reads every word and two words meet at the read's own turn, frame by frame (`ReadCharge.lean`, on the ruling of 2027-01-02). **The program runs (brief 52):** a Rust referee and a host written apart from it agree in every bit on 1,432 digests, 13 of 13 gates are green and 54 of 54 planted faults are caught. Owed: which charge the reader reads, and the four operators' reads at the ruled table.")
again("153: the meeting's strength", "Owed: the meeting's strength and its charge dependence; a density; a run that reads the rule\n  against a measured value.",
      "The meeting's strength and its charge dependence follow from the ruling that nothing reads a balanced set (2027-01-02,\n  `SILENCE_RULING_2027-01-02.md`, `ReadCharge.lean`): the read's own turn, in the frames in which both words are read.\n  Owed: which charge the reader reads; a density; a run that reads the rule against a measured value.")

again("B7a: the local transformation and Gauss's law, on the program too",
      "commutes with the Gauss constraint (`CrewMeet.crew_commutes`). Owed: that A14's kernel is this rule. |",
      "commutes with the Gauss constraint (`CrewMeet.crew_commutes`); so does the beat with its readers read off, with any background on the links\n(`LinkStill.beat_reset`, `beat_gauss`). The many-walker program is this walk (`CrewTables.program_is_walk`). |".replace("\n", " "))
again("M4's count, with B6 half paid and the row B1c",
      "read against the record with B1b and B4a as rows of their own: 1 decided (A10), 1 next (A14),\n14 part done (A4, A5, A9, B1, B2, B3, B4a, B7, B14, B15, B16, B17, F3, F10), 1 planned, not run (B1b), 6 not started and 14 blocked.",
      "read against the record with B1b, B1c and B4a as rows of their own: 1 decided (A10), 1 next (A14),\n16 part done (A4, A5, A9, B1, B1c, B2, B3, B4a, B6, B7, B14, B15, B16, B17, F3, F10), 1 planned, not run (B1b), 5 not started and 14 blocked.")
again("M4's count, what sits behind A14", "and 29 of M4's other 52 parts sit behind A14.", "and 30 of M4's other 53 parts sit behind A14.")


def swap(tree, path, pairs):
    p = f"{tree}/{path}"
    s = open(p, encoding="utf-8").read()
    for where, old, new in pairs:
        n = s.count(old)
        if n != 1:
            raise SystemExit(f"{path}: {n} matches for: {where}: {old[:90]!r}")
        s = s.replace(old, new)
    open(p, "w", encoding="utf-8").write(s)
    return len(pairs)


# the HAND-9 group is applied on claude/state-2027-01-02 since e28cb1632: `SKIP=HAND9` leaves it out
import os
if os.environ.get("SKIP") == "HAND9":
    HAND9 = []
if HAND9 or not NONE:
    STRENGTHS = []
ALL = HAND9 + STRENGTHS + SILENCE + FAMILIES + PROOFS + WHOLE + [(p, "1 January", o, n) for p, o, n in EARLIER]

if ACT == "apply":
    total = 0
    for path in dict.fromkeys(p for p, *_ in ALL):
        k = swap(TARGET, path, [(w, o, n) for p, w, o, n in ALL if p == path])
        total += k
        print(f"{path}: {k} replacements, each found once")
    print(f"{total} in all")
elif ACT == "page":
    def block(t):
        return "\n".join("> " + l if l else ">" for l in t.strip("\n").split("\n"))

    out = []
    for name, group in (("HAND-9's result", HAND9), ("HAND-9 at the weaker strengths", STRENGTHS), ("The ruling of 2 January: nothing reads a balanced set", SILENCE), ("The families' run, TURN-ONE-2", FAMILIES), ("What was proved on 1 and 2 January", PROOFS), ("What a whole turn of the clock gives away", WHOLE)):
        out.append(f"## {name}\n")
        for path in dict.fromkeys(p for p, *_ in group):
            out.append(f"### `{path}`\n")
            for p, w, o, n in group:
                if p == path:
                    out.append(f"**{w}**\n\nNow:\n\n{block(o)}\n\nProposed:\n\n{block(n)}\n")
    out.append("## Three lines of the list of 1 January that change\n")
    for w, o, n in CHANGED:
        out.append(f"**{w}**\n\nAs shown on 1 January:\n\n{block(o)}\n\nNow proposed:\n\n{block(n)}\n")
    open(TARGET, "w", encoding="utf-8").write("\n".join(out))
    print("written", TARGET)
