# NU-MEMBER: the rule's line is derived; its member is one sign

witness: `NuMember.rule_line_middle`, `NuMember.third_rule_iff` (`lean/CIRISHolon/NuMember.lean`: 14 theorems, zero
errors, no `sorry`, no `axiom`; the planted false statement `33.36 < ((12 - 6 sqrt 3)^2 - 1) / 15` refused by `linarith`). Spine: `StraightLine.step4_frame_read_backward`,
`Locks.antiparticle_frame` (step 4), `Locks.ruleMass`, `rule_lightest`, `rule_third`, `NuOrbits.three_orbits`,
`middle_plane_kept`, `side_plane_not_kept`, `rule_image_third`, `heavy_g_zero`, `NuOrbitMember.mixMass_one`. Campaign
118. A derivation: no stake, no review.

The debt (fair table, row "neutrino mass values"): the choice of the three patterns, which pattern takes which mass.
It is two named hypotheses of `NU_ORBITS.md`: H-LINE, the rule's read runs across the middle axis; H-MEMBER, the
third orbit's light mass is its matter-order member (`w = 1`).

## The finding

**H-LINE is derived.** The rule gives the lightest mass to a pattern moving along the read's line at light's speed,
against the read, and to no other component (`lightest_needs_unit`: `ruleMass v = 1` with `|v| <= 1` only at
`v = -1`). A pattern at light's speed moves along an axis; its component along colour's diagonal is `1/sqrt 3`, where
the rule gives `22.392` or `1.608`, never `1` (`diagonal_no_lightest`). So the rule's line is an axis. Step 4 takes
the read to be its own CPT image (`Locks.antiparticle_frame`, hypothesis `hU`), and a moving plane across an axis is
its own image exactly when the axis is the middle one (`axis_plane_kept_iff`). So the rule's read runs across the
middle axis (`rule_line_middle`). The rule's read is therefore not the keystone's plane across colour's diagonal:
the keystone's read gives the copies their one heavy, the rule's read gives the neutrinos their masses.

**H-MEMBER reduces to one sign, and that sign is the step the record does not give.** On the first orbit the member
riding with the read has `g = 0`: the read never leaves it, it is the heavy state (`fast_with_heavy`). The first
orbit's light member rides against the read, mass `1`, whatever the third does (`fast_against_light`). On the third
orbit the light member at sign `s` has mass `ruleMass (s / sqrt 3)` (`third_at`); the rule's `12 + 6 sqrt 3` is
reached exactly at `s = 1`, with the read (`third_rule_iff`), and there it is the matter-order member, `w = 1`
(`member_is_with`). At `s = -1` the third is `12 - 6 sqrt 3 = 1.608` and the gap ratio is `0.106` (`against_gap`),
against `33.361`.

So the assignment is: the lightest is the fast pattern against the read, the second is the pattern at rest, the third
is the period-3-or-6 pattern with the read. Every statement about order on the record is the same for every
pattern: step 4 (matter is travel then read), step 5 (the excess goes as the read's change), `WriteWhere` (the
record kept is the one written at the change), the carrier (`NuOrbitMember`: the orders have the same levels). The
assignment asks for a sign that differs between two patterns: the fast pattern against the read, the
period-3-or-6 pattern with it. The one statement owed: **what in the walk sets the period-3-or-6 pattern's component
along the read to the read's own direction while the fast pattern's is the opposite** (equivalently, `s = 1`).

## Smallest piece first

1. **The rule.** A pattern moving at `v` along the line of a read that moves at light's speed takes the mass
   `4 / (1 - v)^2` times the lightest (`Locks.ruleMass`). Paper 2's components along an axis: `+-1` (periods 8, 16,
   32), `+-3^(-1/2)` (periods 3 and 6), `0` (period 4).
2. **The lightest fixes the kind of line.** Mass `1` needs `(1 - v)^2 = 4`, so `v = -1`: a unit component, against
   the read. A fast pattern moving along an axis has `1/sqrt 3` on the diagonal, mass `22.392` or `1.608`. The line
   is an axis.
3. **Step 4 fixes which axis.** The walk's CPT is complex conjugation with the half-turn about the middle axis
   (`TravelCPT.travel_transpose`), the same half-turn on all three frames of the beat (each axis keeps its own spin
   rule, `StraightLine.Spin`). A plane across the middle axis is kept; across either other axis at `t != 0` it goes
   to the plane at `-t`. The read moves, so `t != 0`: the middle axis.
4. **The first orbit is forced.** Its two members ride with and against the read. With: `g = 0`, the heavy state.
   Against: mass `1`, the lightest.
5. **The second orbit is the rest row alone:** mass `4`.
6. **The third orbit holds `12 + 6 sqrt 3` (with) and `12 - 6 sqrt 3` (against).** Both are motions a period-3-or-6
   pattern of matter makes; the rule takes the one with the read.
7. **The sign.** With: gap ratio `33.361`. Against: `0.106`. The record gives the first orbit's light member against
   the read by force (step 4); it gives the third's with the read by no statement.

## The numbers

| | pattern | `g = 1 - v` | mass, lightest `= 1` | meV at `m1 = 2.2404` |
|---|---|---|---|---|
| lightest | fast, against the read | `2` | `1` | `2.2404` |
| second | at rest | `1` | `4` | `8.9616` |
| third | period 3 or 6, with the read | `0.4226` | `22.392` | `50.17` (`50.16` to `50.18`) |
| sum | | | `27.392` | `61.37` (`61.36` to `61.38`) |
| gap ratio | | | `33.361` | |

The row's one measured number is the horizon: `m1 = rho_Lambda^(1/4) = 2.2404` meV, through the dark-energy scale,
whose count of frames is derived. The link `m1 = rho_Lambda^(1/4)` is the stake's identity value
(`NU_GAPS1_STAKE.md`); the walk's own value `1.61` meV differs from it by `1.929^(1/2)`. The derivation of that link is
owed with the sign.

## Premises ledger

| premise | kind | where |
|---|---|---|
| the rule `4 / (1 - v)^2` | theorem on the record (its form: the moving read's dose and the seesaw) | `Locks.ruleMass`; `TABLE_ROWS1_NOTE.md` section 2 |
| the rows `+-1`, `+-3^(-1/2)`, `0` along an axis | theorem on the record (paper 2) | `NuOrbits.Row.v`; `NU_ORBITS.md` item 1 |
| a fast pattern moves along an axis | theorem on the record (paper 2: component `+-1` along an axis at light's speed) | `NU_ORBITS.md` item 1 |
| the walk's CPT is the half-turn about the middle axis | theorem | `TravelCPT.travel_transpose` |
| the read is its own CPT image | step 4, derived on the record (hypothesis `hU`) | `Locks.antiparticle_frame`, `CLAUDE.md` step 4 |
| the read moves (`t != 0`) | definition of the rule's read: a plane at light's speed | `TABLE_ROWS1_NOTE.md` section 2 |
| `g = 0` is the heavy state | theorem on the record | `NuOrbits.heavy_g_zero` |
| matter-order weight `w` | theorem on the record | `NuOrbitMember.mixMass_one` |
| `m1 = 2.2404` meV | measured (the horizon, through the dark-energy scale) | `NU_GAPS1_STAKE.md` R2; `EndToEnd.Measured.m1` |
| **`s = 1`, the third with the read** | **owed** | campaign 118 |

## Proposed row text

| neutrino mass values | 11 | measured | measured | partly: all three stated with no neutrino measurement, `2.24`, `8.96`, `50.17` meV; the form `1 / g^2` from the moving read and the seesaw; the read's line derived, across the middle axis (`NuMember.rule_line_middle`); the lightest against the read and the heavy state with it forced; owed, the third pattern's sign with the read (campaign 118); the gap ratio `33.361` is frozen ahead of its measurement |

## Proposed line for campaign 118

NU-MEMBER (2026-12-14, `conformance/unify/NU_MEMBER_NOTE.md`, `lean/CIRISHolon/NuMember.lean`, 14 theorems, zero
errors): H-LINE derived, the rule's lightest needs a unit component on the line, so the line is an axis, and step 4's
CPT-kept read makes it the middle axis; the first orbit forced (with the read, `g = 0`, the heavy state; against,
the lightest); H-MEMBER reduced to one sign, the third pattern with the read (`22.392`, gap ratio `33.361`) against
it (`1.608`, `0.106`). Owed: what in the walk sets the period-3-or-6 pattern with the read and the fast pattern
against it; the link `m1 = rho_Lambda^(1/4)`. Branch `unify/nu-member-paid`.

## Prior art

The seesaw: Minkowski (1977); Gell-Mann, Ramond and Slansky (1979); Yanagida (1979); Mohapatra and Senjanovic (1980).
CPT: Lüders (1954), Pauli (1955). Nothing here is called new before `PRIOR_ART.md` is read for it.
