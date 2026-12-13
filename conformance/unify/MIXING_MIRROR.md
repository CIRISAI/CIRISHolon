# MIXING-MIRROR: what the walk's mirror lets the quarks mix

witness: `MixingMirror.mixing_selection` (`lean/CIRISHolon/MixingMirror.lean`: 9 theorems, zero errors, no `sorry`;
three planted false statements refused, each with its errors). Spine: `StrongCP.taken_posSemidef` and
`StrongCP.on_states` (a family's mass is what the read takes, a Hermitian non-negative form on its states),
`StrongCP.commutator_det` and `StrongCP.triple_rephased` (the mixing's phase is a quartet's imaginary part, kept by
every rephasing), `MirrorFamilies.mirror_swaps_light_classes`, `mirror_fixes_heavy_class_only` and
`odd_misses_heavy_class` (the walk's mirror keeps the heavy class and exchanges the two light ones),
`MirrorKeeps.reach_splits` (a breaking's even part reaches only even vectors, its odd part only odd ones). Campaign
135, with 131. No stake: nothing here is a read. It is a theorem about the up and down forms of every walk and read
whose forms keep the mirror.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-PARITY-PROTECT. The sector the plant acts on is the Lean statement itself: each
planted statement is false, and the checker refuses each (the overlap of two states of the same parity; the quartet's
realness without the unitarity of the mixing; the mirror reading sector `s` for sector `-s`). M-PARITY-PROTECT: the
parity named here is the walk's mirror of the copies, `j -> -j`, the one `MirrorKeeps` and `MirrorFamilies` define; the
note states which mixings it zeroes and that every one of them is owed by the part of the forms that breaks it.

## The finding

**When the up words' mass form and the down words' mass form both keep the walk's mirror, every mass state has a
definite mirror parity, an up state and a down state of opposite parity do not mix at all, and with one family odd and
two even the mixing holds no phase. So the mixing between the mirror-odd family and the other two, and the whole of the
mixing's phase, are owed by the part of each form that breaks the mirror.**

## Smallest piece first

1. **A mass is a form.** What the read takes from a family's states is a Hermitian non-negative form
   (`StrongCP.on_states`). Its levels are the family's masses and its level vectors are the family's mass states. The
   up words have one form and the down words another; the quark mixing is the matrix of overlaps
   `V i j = <u_i | d_j>` between up states and down states.
2. **The mirror.** The walk's mirror sends copy `j` to copy `-j`. On the six sectors it keeps the heavy class and
   exchanges the two light classes (`MirrorFamilies`). Written as a matrix, `s -> -s` is its own conjugate transpose
   and its own inverse (`sectorMirror_apply`, `sectorMirror_hermitian`, `sectorMirror_sq`).
3. **A kept form gives states of one parity.** If a form commutes with the mirror and a level is held by one state
   alone, the mirror gives back that state or its negative (`simple_level_parity`): the state is mirror-even or
   mirror-odd. A mirror-odd state holds nothing on the heavy class (`odd_state_off_heavy`).
4. **Opposite parities do not overlap.** A state of parity `+1` and a state of parity `-1` have zero overlap
   (`parity_orthogonal`). So if both forms keep the mirror, the mixing between an up state and a down state of
   opposite parity is exactly zero (`mixing_selection`).
5. **No phase with one family apart.** If one family mixes with neither of the other two, every quartet
   `V i j V k l conj(V i l) conj(V k j)` of the unitary mixing is real (`isolated_no_phase`): the two that mix form a
   2 by 2 block, and a 2 by 2 unitary block holds no rephasing-invariant phase. With one family odd in both sectors and
   two even, that is the case (`mirror_kept_no_phase`).

## What it zeroes, under each pairing, beside the measured mixing

MIRROR-1 read the mirror-odd pair at the read's rate times the turn squared and the even light three at the turn to the
fourth over the read (`MIRROR1_RESULTS.md`, `SIX_SPIN_FORM.md`); the heavy family is the heavy class, mirror-even. Which
light level is which family is the research lead's ruling (`SIX_SPIN_FORM.md`). The theorem holds under every pairing;
both are printed, so no ruling is needed for it.

| entry | measured (PDG 2024, `KEYSTONE1_STAKE.md` line M) | pairing A: the second family mirror-odd | pairing B: the first family mirror-odd |
|---|---|---|---|
| `V_us`, `V_cd` (first with second) | `0.22431 +- 0.00085` | zero while both forms keep the mirror | zero while both forms keep the mirror |
| `V_cb`, `V_ts` (second with third) | `(41.1 +- 1.2)e-3`, `(41.5 +- 0.9)e-3` | zero while both forms keep the mirror | free |
| `V_ub`, `V_td` (first with third) | `(3.82 +- 0.20)e-3`, `(8.6 +- 0.2)e-3` | free | zero while both forms keep the mirror |
| the phase (every quartet's imaginary part) | nonzero | zero while both forms keep the mirror | zero while both forms keep the mirror |

Under both pairings the largest mixing, `V_us`, and the phase sit wholly on the part of the forms that breaks the
mirror. Under pairing A so does `V_cb`, and the mirror-kept part reaches only the smallest entry, `V_ub`.

## What this note states and what is owed

- **The theorem:** the walk's mirror selects the mixing. Kept by both forms, it zeroes the mixing between families of
  opposite parity and the phase.
- **Owed as a derivation (campaign 135):** the part of the up form and of the down form that breaks the mirror, and
  how they differ. On channel (a) the word does not enter the six-spin form, so the up words and the down words have one form and the
  mixing is the identity (`SIX_SPIN_FORM.md`; `SURVEY_RANK_ONE.md`, section 5); the word's dependence in the read is
  channel (b), candidate B9 (`BREAK_RANK_ONE1_STAKE.md`).
- **Owed as a read:** the angles and the phase from the two forms' mirror-breaking parts, staked against the measured
  `|V_us|`, `|V_cb|`, `|V_ub|` and the phase, on a lane that carries channel (b).

## The record

- `lean/CIRISHolon/MixingMirror.lean`: 9 theorems, zero errors, no `sorry`, checked from `lean/` with
  `lake env lean CIRISHolon/MixingMirror.lean` after building `MirrorFamilies.olean`, each through the machine's job
  scheduler.
- The plants, each the file with one statement made false and the namespace renamed, each refused by the checker with
  exit 1: P1, `parity_orthogonal` without `s != t` (two states of one parity need not be orthogonal); P2,
  `isolated_no_phase` without the mixing's unitarity (a 2 by 2 block of free entries holds a phase); P3,
  `sectorMirror_apply` with `f s` for `f (-s)`.

## Prior art

A symmetry of the generations that zeroes mixing entries until it is broken, and the phase as the quartet's
rephasing invariant: Jarlskog, Phys. Rev. Lett. 55, 1039 (1985) (`PRIOR_ART.md` C60); Froggatt and Nielsen, Nucl. Phys.
B 147, 277 (1979). Mixing zeros from a reflection of the generations that exchanges two of them and keeps the third:
convergent with the mu-tau reflection of the lepton literature, Harrison and Scott, Phys. Lett. B 547, 219 (2002), and
Grimus and Lavoura, Phys. Lett. B 579, 113 (2004), credited (bibliographic records, written from memory on 2026-12-13,
not read). What the walk supplies is the origin of the reflection: it is the mirror of the copies, which keeps the
heavy class and exchanges the light two.
