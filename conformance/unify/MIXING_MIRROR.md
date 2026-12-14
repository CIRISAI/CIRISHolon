# MIXING-MIRROR: what the walk's mirror lets the quarks mix

witness: `MixingMirror.mixing_selection` (`lean/CIRISHolon/MixingMirror.lean`: 9 theorems, zero errors, no `sorry`;
four planted false statements refused, one error each). Spine: `StrongCP.taken_posSemidef` and `StrongCP.on_states` (a
family's mass is what the read takes, a Hermitian non-negative form on its states), `StrongCP.commutator_det` and
`StrongCP.triple_rephased` (the mixing's phase is a quartet's imaginary part, kept by every rephasing),
`MirrorFamilies.mirror_swaps_light_classes`, `mirror_fixes_heavy_class_only` and `odd_misses_heavy_class` (the walk's
mirror keeps the heavy class and exchanges the two light ones), `MirrorKeeps.reach_splits` (a breaking's even part
reaches only even vectors, its odd part only odd ones), `MirrorSpin.odd_reach` and `mirror_fixes_read_iff` (with spin,
the read reaches the odd vector by the spin vectors' difference). Campaign 135, with 131. No stake: nothing here is a
read. It is a theorem about two forms that keep a mirror; the file constructs neither form for the walk.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-PARITY-PROTECT. The sector the plant acts on is the Lean statement itself: each
planted statement is false, and the checker refuses each (two states of the same parity orthogonal; a quartet real
without the mixing's unitarity; the mirror leaving every sector in place; a mirror-odd state with nothing on a light
sector). M-PARITY-PROTECT: the parity named here is the walk's mirror of the copies, `j -> -j`, the one `MirrorKeeps` and
`MirrorFamilies` define; this note states which mixings that parity zeroes and that each is owed by the part of the
forms that breaks it. It protects no mass and no rate.

## The finding

**When the up words' mass form and the down words' mass form both keep the walk's mirror, and each level is held by one
state, every mass state is mirror-even or mirror-odd, an up state and a down state of opposite parity do not mix at
all, and with one family odd and two even the mixing holds no phase.**

**So the mixing between the mirror-odd family and the other two, and the whole of the mixing's phase, come from the part
of each form that breaks the mirror. On either pairing of the light levels with the families, that part carries the
largest measured entry, `|V_us| = 0.22431`, and the phase.**

## Proved

Smallest piece first. The hypotheses are named in the file's header and in each theorem.

1. **A mass is a form.** What the read takes from a family's states is a Hermitian non-negative form
   (`StrongCP.on_states`). Its levels are the family's masses and its level vectors the family's mass states. The up
   words have one form and the down words another; the quark mixing is the matrix of overlaps `V i j = <u_i | d_j>`.
2. **The walk's mirror, as a matrix.** On the six sectors, `s -> -s` gives back the sector `-s` part
   (`sectorMirror_apply`), is its own conjugate transpose (`sectorMirror_hermitian`) and its own inverse
   (`sectorMirror_sq`). It keeps the heavy class and exchanges the two light ones (`MirrorFamilies`).
3. **A kept form gives states of one parity.** Hypotheses: the form commutes with the mirror (`hHR`), the mirror is its
   own inverse (`hRR`), the level is held by one state (`hsimple`). Then the mirror gives back that state or its
   negative (`simple_level_parity`). A mirror-odd state holds nothing on the heavy class, sectors 0 and 3
   (`odd_state_off_heavy`).
4. **Opposite parities do not overlap.** Hypothesis: the mirror is its own conjugate transpose (`hR`). A state of parity
   `+1` or `-1` and a state of any other parity have zero overlap (`parity_orthogonal`), so the mixing between an up
   state and a down state of opposite parity is zero (`mixing_selection`).
5. **No phase with one family apart.** Hypothesis: the mixing is unitary (`hV`). If one family mixes with neither of
   the other two, every quartet `V i j V k l conj(V i l) conj(V k j)` is real (`isolated_no_phase`): the two that mix
   form a 2 by 2 block, and a 2 by 2 unitary block holds no rephasing-invariant phase. With one family odd in both
   sectors and two even, that is the case (`mirror_kept_no_phase`).

**Against the measured mixing.** MIRROR-1 read the mirror-odd pair at the read's rate times the turn squared and the
even light three at the turn to the fourth over the read (`MIRROR1_RESULTS.md`, `SIX_SPIN_FORM.md`); the heavy family is
the heavy class, mirror-even. Both pairings are printed; the theorem holds under each.

| entry | measured (PDG 2024, `KEYSTONE1_STAKE.md` line M) | the second family mirror-odd | the first family mirror-odd |
|---|---|---|---|
| `V_us`, `V_cd` (first with second) | `0.22431 +- 0.00085` | zero while both forms keep the mirror | zero while both forms keep the mirror |
| `V_cb`, `V_ts` (second with third) | `(41.1 +- 1.2)e-3`, `(41.5 +- 0.9)e-3` | zero while both forms keep the mirror | free |
| `V_ub`, `V_td` (first with third) | `(3.82 +- 0.20)e-3`, `(8.6 +- 0.2)e-3` | free | zero while both forms keep the mirror |
| the phase (every quartet's imaginary part) | nonzero | zero while both forms keep the mirror | zero while both forms keep the mirror |

With the second family odd, the part that breaks the mirror carries `V_us` and `V_cb`, and the part that keeps it
reaches only the smallest entry, `V_ub`. With the first family odd, it carries `V_us` and `V_ub`, and the kept part
reaches `V_cb`.

**What the walk's own read does to the mirror, on the record.** With spin, the read reaches the odd vector of copies
`j, -j` by `psi (u - v)`, the difference of their two spin vectors (`MirrorSpin.odd_reach`), and the mirror fixes the
read's class exactly when `psi . sigma = psi` (`mirror_fixes_read_iff`). MIRROR-1 read the odd pair worn at the read's
rate times the turn squared, so the record's read and turn carry a part that breaks the mirror, with that size. The
rule here says what that part must carry in the mixing.

## A ruling the research lead owns

- **The pairing.** Which of the five light levels are the two light families (`SIX_SPIN_FORM.md`). The table above
  prints both; no line of this note waits on the ruling.
- **The name of the rule on a page.** Whether "the mirror selects the mixing" stands as the row's derived piece in the
  fair table's "other fermion masses, quark mixing, Higgs" row, beside the owed angles. This note moves no row and no
  score.

## A run

- **Owed as a derivation (campaign 135):** what makes the up words' form differ from the down words' form on the walk.
  On channel (a) the word does not enter the six-spin form, so the up and the down words have one form and the mixing
  is the identity (`SIX_SPIN_FORM.md`; `SURVEY_RANK_ONE.md`, section 5). The word's dependence in the read is channel
  (b), candidate B9 (`BREAK_RANK_ONE1_STAKE.md`).
- **Owed as a read:** the two forms' mirror-breaking parts, and from them the angles and the phase, staked against
  `|V_us|`, `|V_cb|`, `|V_ub|` and the phase, on a lane that carries channel (b) and a box where `cos^2 theta_0` varies.
  The theorems take the forms' commuting with the mirror as a hypothesis; that run's forms are what construct a case
  that meets it or breaks it, and the rule says which entries the breaking must carry.

## Planted false statements

Each was placed in a scratch copy of the file, after the true theorems, with the namespace renamed, and checked with
`lake env lean` through the machine's job scheduler. None is committed.

| plant | statement | errors |
|---|---|---|
| 1 | two states of parity `+1` are orthogonal | 1 (`unsolved goals`: `1 != 1` refused) |
| 2 | with family 0 apart, the quartet `V 1 1 V 2 2 conj(V 1 2) conj(V 2 1)` is real without the mixing's unitarity | 1 (`unsolved goals`) |
| 3 | the mirror leaves every sector in place: `(sectorMirror f) s = f s` | 1 (`unsolved goals`) |
| 4 | a mirror-odd state holds nothing on sector 1, a light sector | 1 (`type mismatch`) |

## The record

- `lean/CIRISHolon/MixingMirror.lean`: 9 theorems, zero errors, no `sorry`, checked from `lean/` with
  `lake env lean CIRISHolon/MixingMirror.lean` after building `MirrorFamilies.olean`, each through the scheduler.

## Prior art

A symmetry of the generations that zeroes mixing entries until it is broken, and the phase as the quartet's rephasing
invariant: Jarlskog, Phys. Rev. Lett. 55, 1039 (1985) (`PRIOR_ART.md` C60); Froggatt and Nielsen, Nucl. Phys. B 147,
277 (1979). Mixing zeros from a reflection that exchanges two generations and keeps the third: convergent with the mu-tau
reflection of the lepton literature, Harrison and Scott, Phys. Lett. B 547, 219 (2002), and Grimus and Lavoura, Phys.
Lett. B 579, 113 (2004), credited (bibliographic records, written from memory on 2026-12-13, not read). The walk
supplies the reflection: the mirror of the copies, which keeps the heavy class and exchanges the light two.
`PRIOR_ART.md` is searched for the selection rule before any page calls it new.
