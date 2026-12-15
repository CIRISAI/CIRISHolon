# PARTNER-READ-1 stake (draft, not frozen, not run): does the read split a partner from its word, and by how much?

witness: `CIRISHolon.PartnerScale.finite_boundary` (`lean/CIRISHolon/PartnerScale.lean`): above the meeting scale the
partners' soft terms hold at `A = -M` and `sigma = M^2` with one scale `M` left. Spine: `CompoundKeep.no_closing`
(the carrier's mass is the read's compounded leak `K_b = 1 - prod_s (1 - lambda p_s)`, zero at the origin alone);
LORENTZ2 section 1 (the free selectron and photino of the walk, degenerate with the electron and photon mode by
mode: `det(zeta - U) = zeta (zeta + 1/zeta - 2 cos omega)`). Campaigns 88 and 136. The one run owed by
`PARTNER_SCALE_NOTE.md`. Drafted 2026-12-14; one adversarial review before freeze; no code before freeze.

misfits: M-LOOP-BLIND, M-PLANT-OBS, M-PLANT-SECTOR. M-LOOP-BLIND: "loop" appears only in "No loop" (no loop value is
read). M-PLANT-OBS and M-PLANT-SECTOR: each plant is nonzero in the sector its gate reads: P-WORD in the word's
half-gap (the read's strength), P-FREE in the partner's free dispersion (the traced frame), P-BIT in the referee's
printed numbers.

## The question

Every mass in the frame is what the read takes (`StrongCP.lean`; `CompoundKeep.lean`). The read keeps `1 - lambda
p_s` of a word's spin per hop. The walk's partner of a word is the spin-traced field of LORENTZ2 (frame equation
`phi(n+1) + phi(n-1) = K phi(n)`, `K = (1/2)(T + T^dagger)`, `T = tr_spin` of the word's frame). The run reads the
mass the same read gives that partner on the same carrier, against the word's.

## Carrier, view, observable

- Carrier: HAND-7's four-band carrier `W(k) = E(k) diag(U(k), U(k)^dagger) E(k)`, `E = mix(K_b / 2)`, at `lambda = 1`
  (`COMPOUND_KEEP_NOTE.md`, "The regime"), and its spin trace `K_W(k) = (1/2)(tr_spin W + tr_spin W^dagger)` as the
  partner's frame.
- View: the read applied after each of the fifteen hops, on the word (the record's) and on the partner (the same read
  law acting on the traced field: the kept fraction of the trace per hop).
- Observable: the half-gap at each `k` for the word, `Phi(k)`, and for the partner, `Phi_phi(k)`; the ratio
  `R(k) = (1 - cos Phi_phi(k)) / (1 - cos Phi(k))` at the record's 36 nodes and over the `40^3` grid shifted half a step,
  `|k| > 0.15`; `R` is the median over the grid, with its spread.
- Kernel tier: the HAND-1 lanes kernel (`a16d6d74`, hand-written WAT), forked onto pages of its own; the Rust twin is
  the bit-for-bit referee. CPU only.

## Gates (each with its plant)

| gate | reads | plant that it must convict |
|---|---|---|
| G-WORD | the word's smallest half-gap off the origin at `lambda = 1`: `0.7589` at `(pi/3) e_a` within `1e-4` (`COMPOUND_KEEP_CHECK.txt`) | P-WORD: `lambda = 0.9` (half-gap `0.714`) |
| G-FREE | at `lambda = 0` the partner's and the word's dispersions agree at every grid point within `1e-12` (LORENTZ2's identity) | P-FREE: the traced frame without `T^dagger` |
| G-BIT | kernel and referee bit-equal on every printed number | P-BIT: one ULP flipped in the referee's `K_b` |

## Branches, one line, exactly one fires

| branch | `R` (median) | what it states |
|---|---|---|
| DEGENERATE | `abs(R - 1) <= 1e-9` | the read gives the partner its word's mass; the partner scale is not the read's |
| MASSLESS | `R <= 1e-9` | the read takes nothing from the traced field; the partner stays massless under the read |
| SPLIT | otherwise | the read splits the partner from its word by `R`, printed with its spread |

## What the read then gives the partner scale

Under SPLIT, the stop scale is `sqrt(R) m_t(m_t) = sqrt(R) 162.57` GeV (the engine's running top on HALF-1's boundary, HIGGS-1), set beside HALF-1's `796.62` GeV and the
window where HALF-1's three lines hold with no coupling measured (`833` to `1017` GeV on its grid). That relation is a
ruling of the research lead, asked before the read: *a partner's mass is its word's mass times the square root of the
read's ratio.* Without the ruling the read is reported with `R` alone.

## Not claimed

No loop, no running, no Higgs. The read stands on its branch alone.
