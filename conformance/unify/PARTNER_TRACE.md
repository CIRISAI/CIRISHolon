# PARTNER-TRACE: the read gives the walk's partner its word's mass, mode by mode

witness: `CIRISHolon.PartnerTraceWord.partner_eq_word` (`lean/CIRISHolon/PartnerTraceWord.lean`: 8 definitions, 8 theorems,
zero errors, no `sorry`; axioms `propext`, `Classical.choice`, `Quot.sound`; two planted false statements refused,
exit 1). Campaigns 88 and 136. A derivation, landed on the research lead's word of 2026-12-14; PARTNER-READ-1's
forecast, now a theorem.

misfits: M-LOOP-BLIND, M-PLANT-OBS, M-PLANT-SECTOR, M-HOMOG, M-VOLUME-SCALE. M-LOOP-BLIND: no loop value is given here
(LORENTZ2's loop is cited, not read). M-PLANT-OBS and M-PLANT-SECTOR: the two Lean plants are nonzero in the sector
the theorem states, the partner's frame (one drops the factor 2 of `partner_frame`, one drops the Hermitian part and
claims `T` itself scalar, false by its `sin K_b tau_x` term). M-HOMOG and M-VOLUME-SCALE: the identity is pointwise in
`k` and holds at every mode; no lattice size or local average enters it.

## The finding

**The read's mix acts on the word-and-mirror index and is the identity on spin, so it commutes with the spin trace.
On HAND-7's carrier `W = E diag(U, U†) E`, `E = (cos(K_b/2) - i sin(K_b/2) tau_x) ⊗ 1`, the partner's frame is
`K_W = (T + T†)/2 = 2 cos omega cos K_b · 1` and the word's Hermitian part is `H = cos omega cos K_b · 1`, at every
mode `k` and every strength (`partner_frame`, `word_frame`, `partner_frame_cos`). So the partner's half-gap cosine
equals the word's and `R = 1` (`ratio_one`): the read gives the walk's partner exactly its word's mass.**

## The derivation, in plain steps

1. The beat `U = a - i (b · sigma)` is in SU(2), so its trace is `2a` (`walkU_trace`, `a = cos omega`) and the
   mirror's frame is `U†` (`walkU_adj`).
2. The carrier's entry is `W_{(i,k),(j,l)} = e_{i0} e_{0j} U_{kl} + e_{i1} e_{1j} (U†)_{kl}` (`lift_mul_apply`): the
   mix only weights the two blocks.
3. Summing the spin index gives `T_{b b'} = 2a (e^2)_{b b'}`, with `e^2 = cos K_b - i sin K_b tau_x`. Its Hermitian
   part drops the `tau_x` term: `K_W = 2a (c^2 - s^2) · 1` (`partner_frame`).
4. On the word, `e tau_z e = tau_z`, so `W = a e^2 ⊗ 1 - i tau_z ⊗ (b · sigma)` and its Hermitian part is
   `a (c^2 - s^2) · 1` (`word_frame`).
5. With `c = cos(K_b/2)`, `s = sin(K_b/2)`: `c^2 - s^2 = cos K_b` (`partner_frame_cos`). The partner's mode obeys
   `2 cos theta = kappa = 2 cos omega cos K_b`, the word's `cos Phi = cos omega cos K_b`: one dispersion
   (`partner_eq_word`, `ratio_one`).

The statement holds for every read that acts on the word-and-mirror index and is the identity on spin; the per-hop
carrier is one.

## What the record says a partner is

| statement | record |
|---|---|
| The partner of a word is its spin-traced field: frame `K = (T + T†)/2`, `T = tr_spin` of the word's frame; on the free walk it is degenerate with the word, mode by mode | `LORENTZ2_STAKE.md` section 1 (S1), `LORENTZ2_RESULTS.md` |
| The same construction carries the partners into Route R's loop on the beat; the selectron's propagator depends on `k` through the word's own phase `Omega_P(k)` (frame clock or beat clock, both shift invariant) | `LORENTZ3D_STAKE.md`, `lorentz3d_prefreeze/REPORT.md` D1, `LORENTZ3C_ROUTE_R.md` |
| A mass is what the read takes, and the read takes from a hop what the hop turns of the spin, `(1 - s^2) sin^2 theta` on the colour axis | `ReadLeak.hop_keep`, `colour_leak`; `CompoundKeep.lean` |
| The superpartner scale in the supersymmetric bath was carried as a reference value, 3 TeV, band 1 to 10 TeV | `conformance/omega/recovered/SUSY_2026-11-30.md` row 3 |
| The Higgsino mass arises only where `Z_4^R` breaks, at the scale of supersymmetry breaking | `RCHARGES1_RESULTS.md` |
| The selectron's own mass relation at its node is owed | `LORENTZ2_RESULTS.md`, "Owed" |
| The partner calculation with a regulator that keeps the supersymmetry is owed | campaign 87 |

**The record fixes the construction: the partner is the spin trace of its word's frame (LORENTZ2, carried through
LORENTZ3).** Applied to the carrier with the read in it, that construction gives `R = 1`: the theorem above. The
two constructions the review named are not the record's partner: a read acting on the partner's spin has no spin to
act on (the traced field is a scalar), and the read's leak law (`hop_keep`) takes from a hop only what the hop turns
of a spin, so a scalar's own read takes nothing (the MASSLESS branch of PARTNER-READ-1, which the record's
construction does not reach). No kernel read is owed for the ratio: it is algebra, proved. PARTNER-READ-2 is not
staked.

**Owed, one sentence:** a split of a partner from its word needs a source of supersymmetry breaking, which no object
of the walk, the read or the wall on the record supplies; the record's two places for it are the scale where
`Z_4^R` breaks (RCHARGES-1) and the selectron's own mass relation at its node (LORENTZ2, owed), and until that source
is derived the partners' scale is the measured `alpha_em`'s (HALF-1, `796.62` GeV), campaigns 87, 88 and 136.

## The ledger

| premise | kind | record |
|---|---|---|
| `W = E diag(U, U†) E`, `E = mix(K_b/2)` on the word-and-mirror index | definition | HAND-7, `COMPOUND_KEEP_NOTE.md`; `hand5e::once_w` on `hand1/h5-electron` |
| `U` in SU(2) | theorem of the walk | every hop is `cos - i sin sigma_a` (`OrderBlind.rot`) |
| the partner is the spin-traced field, `K = (T + T†)/2` | definition | `LORENTZ2_STAKE.md` section 1 |
| the word's half-gap from `H = (W + W†)/2` | definition | `PARTNER_READ1_TREE_STAKE.md` section 2 |
| `K_b` in `[0, 1)`, zero at the origin alone | theorem | `CompoundKeep.no_closing`, `Kb_zero_iff` |

Nothing is measured and nothing is ruled in this derivation.

## Prior art and convergent findings

`PRIOR_ART.md` on main read for the subject: C65 (the carrier's mass as the read's compounded leak; Misra and
Sudarshan, Wilson's lattice mass term) and the LORENTZ2 row (line 418, the partner loop's slowing, Jain and Ralston)
are the nearest; no row states that a partner on a lattice inherits its fermion's Wilson-form mass. Searched in
generic terms: "lattice Wess-Zumino model Wilson mass term for both scalar and fermion preserves supersymmetric
degeneracy"; "Golterman Petcher local interactive lattice model with supersymmetry". Opened since: the arXiv
abstract pages and the INSPIRE record named in the table (no full text).

| result here | match | what they showed | relation |
|---|---|---|---|
| the scalar partner carries exactly its fermion's mass, so the multiplet stays degenerate with the mass on | Catterall and Karamov, "Exact Lattice Supersymmetry: the Two-Dimensional N=2 Wess-Zumino Model", hep-lat/0108024, Phys. Rev. D 65 (2002) 094501 (abstract opened); Golterman and Petcher, "A Local Interactive Lattice Model With Supersymmetry", Nucl. Phys. B 319 (1989) 307 (INSPIRE record opened); Catterall and Karamov, hep-lat/0305002 (abstract opened) | a lattice that keeps one supersymmetry exactly gives equal boson and fermion mass gaps (checked in simulation); Golterman and Petcher's local lattice Wess-Zumino model is supersymmetric in the continuum limit to all orders in perturbation theory; solitons break it partly in finite volumes | **Close relative**: on a lattice that keeps a supersymmetry the boson and fermion gaps stay equal; here the spin trace carries the read's mass to the partner by algebra (credit corrected 2026-12-14 from the search excerpts, `PARTNER_BREAK.md`) |
| no partner mass from the lattice itself | Catterall, Kaplan and Unsal, arXiv:0903.4881 (2009), cited in the recovered note (abstract read there) | exact lattice supersymmetry keeps a nilpotent subalgebra; a lattice with the MSSM's chiral matter is not known | **Close relative**, context: the partner's splitting comes from outside the lattice structure in their setting too |

### Proposed `PRIOR_ART.md` row (not entered)

| C | ours | theirs | relation |
|---|---|---|---|
| C72 (next free) | the read's mix commutes with the spin trace, so the walk's partner carries its word's compounded-leak mass mode by mode (`PartnerTraceWord.lean`) | Golterman and Petcher, NPB 319, 307 (1989); Catterall and Karamov, hep-lat/0108024, hep-lat/0305002 | CLOSE RELATIVE (abstracts opened) |

## Proposed row text and campaign lines (the research lead's to rule)

- **gauge couplings** (frame column): partly: 1 measured, two derived; `1/alpha_U = 8 pi` carried to the meeting
  scale; the partners' soft terms held at `A = -M` and the sum rule (`PartnerScale.lean`); the read gives every
  partner its word's mass, mode by mode (`PartnerTraceWord.lean`), so the partner scale is the measured `alpha_em`'s,
  `796.62` GeV at one common scale; owed: the source of supersymmetry breaking (87, 88, 136).
- **CAMPAIGNS.md, 136:** "The partner under the read derived (2026-12-14, `PartnerTraceWord.lean`,
  `conformance/unify/PARTNER_TRACE.md`, branch `unify/partner-read1`): the read's mix commutes with the spin trace,
  `K_W = 2 cos omega cos K_b 1`, `R = 1` at every mode and strength, PARTNER-READ-1's forecast as a theorem; its
  tier is not built. Owed: the source of supersymmetry breaking (`Z_4^R`'s breaking scale, the selectron's mass
  relation at its node, 87)."
- **CAMPAIGNS.md, 87:** add "the record's partner, the spin trace of the word's frame, keeps the degeneracy under the
  read (`PartnerTraceWord.lean`)."
