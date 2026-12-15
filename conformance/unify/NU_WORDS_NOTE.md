# NU-WORDS: no row of the rule sits at a corner, so the record gives none of them a word

witness: `NuWords.corner_unit`, `NuWords.rows_off_corners`, `NuWords.heavy_off_free` (`lean/CIRISHolon/NuWords.lean`: 6
theorems and 1 definition, zero errors, no `sorry`, no `axiom`; the planted "the third row's cosine is `1`" refused by
`linarith`). Campaign 118. A derivation: no stake, no review.

## The answer

**The words of the rows.** The record reads a word at a corner of the zone, every momentum `0` or `pi`, where the frame's
cosine is `1` or `-1` (`corner_unit`, from `Forced.corner_phase`); paper 2's census puts periods 1 and 2 there and nothing
else. The rule's rows are returning patterns of longer period: fast `(0, +-pi/8, 0)`, cosine `cos (pi/8)`, strictly between
`0` and `1`; period 3 or 6 `(pi/4, +-pi/4, 0)`, cosine `1/2`; at rest `(pi/2, k, pi/2)`, cosine `0` (`fast_cos`, `third_cos`,
`rest_cos`). No row's cosine is a corner's (`rows_off_corners`), so no row sits at a corner, and the record's word reading
(`Forced.forced_iff`) gives none of them a word. The fast rows and the period-3-or-6 rows sit off corners in different
ways (two momenta at a corner value against one), and neither has a word on the record.

**What this corrects.** `NuFourth`'s theorems hold for words at corners. Their use for the rows (`NU_FOURTH_NOTE.md`: "the
fourth, the mirror of the third neutrino, is a light state read by the weak force") rests on the third and the fourth sitting
at the neutrino's corner, and they do not sit at any corner. That sentence has no footing; whether the fourth is read by the
weak force is not fixed by the files.

**The heavy state.** The rule's heavy state (`g = 0`, the fast pattern the read never leaves) is a period-16 returning
pattern, not the all-`pi` corner where the charge-free word is read (`heavy_off_free`). The seesaw's `m1 = v_u^2 / M*`
(`DERIVE_N_NOTE.md`) names a heavy scale; the record holds no map that takes the rule's `g = 0` row to the charge-free word.
The two are different objects on the record: the rule's heavy row, and the sixteen's charge-free word.

**The count.** The rule's rows hold four finite masses (`NuCount.four_light`: `1`, `4`, `12 - 6 sqrt 3`, `12 + 6 sqrt 3`).
How many of them the weak force reads is not fixed: no row carries a word. Owed (campaign 118): the word of a returning
pattern, a reading of words away from the corners, which the selection between three and four waits on.

## The measured values, from the opened abstracts

| measurement | value, as the abstract states it | source (opened 2026-12-14) |
|---|---|---|
| light neutrino species, Z resonance | "2.9840+/-0.0082" | ALEPH, DELPHI, L3, OPAL and SLD Collaborations, LEP Electroweak Working Group, SLD electroweak and heavy flavour groups, "Precision Electroweak Measurements on the Z Resonance", Phys. Rept. 427, 257 (2006), hep-ex/0509008 |
| the same, with the improved Bhabha cross section | "N_nu = 2.9963 +- 0.0074" | P. Janot and S. Jadach, "Improved Bhabha cross section at LEP and the number of light neutrino species", Phys. Lett. B 803, 135319 (2020), arXiv:1912.02067 |
| light species in the early universe | "N_eff = 2.99 +- 0.17" (combining with BAO); and "sum m_nu < 0.12 eV" (95 %) | Planck Collaboration, N. Aghanim et al., "Planck 2018 results. VI. Cosmological parameters", A&A 641, A6 (2020), arXiv:1807.06209 |
| the sum of the masses | "sum m_nu < 0.064 eV assuming LCDM" (95 %, DESI with the CMB) | DESI Collaboration, M. Abdul-Karim et al., "DESI DR2 Results II", Phys. Rev. D 112, 083515 (2025), arXiv:2503.14738 |

The values in `NU_FOURTH_NOTE.md` stand as read; its citations are completed here. A light state read by the weak force is
subject to all three; a state not read by the weak force is subject to the early-universe count and the mass sum when it is
produced, and not to the Z's width.

## Ledger

| premise | kind | where |
|---|---|---|
| a corner: every momentum `0` or `pi`; its cosine `(-1)^pis` | definition, theorem | `Forced.corner`, `corner_phase` |
| the word reading at a corner | theorem | `Forced.forced_iff` |
| the rows' momenta | paper 2's census, as used on the record | `NU_DOSE1_STAKE.md`, `NuOrbits` |
| the frame's cosine `c0 c1 c2` | definition | `StraightLine.frameCos` |

## Prior art

As in `NU_FOURTH_NOTE.md`, with the sources' full citations above.
