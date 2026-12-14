# HAND-5: the response to the restake's review

The restake's review (`REVIEW2.md`) found FIX-THEN-FREEZE: the carrier stands (36 nodes against `node_carrier` to
`1.4e-15`, every cone gapped, the origin at speed `1` on 26 directions, the axes alike to `8.9e-16`, the partner
identity to `2.2e-16`, the vacuum gapped and continuous on a `48^3` grid), with 6 blockers and 8 faults in
definitions, gates and plants. Each was applied in one pass, in the review's own replacement text, and the stake
frozen (`HAND5_STAKE.md`).

- **B1:** the vacuum fills the eigenvalues with phase in `(0, π)`, HAND-1's band `pl`; G-W1's mirror reference is
  `pol_integrand_l(beat_rev_list(), field, -q, -k)`, the mirror being `U_rev(-k)`.
- **B2:** G-W8 is the matrix identity `τ_z W τ_z = τ_x W† τ_x`; P-W1 fails it at `1.99`.
- **B3:** the scalar enters both blocks with the same sign; gate G-W9 and plant P-W8 added; `m` and `E` carry no
  scalar vertex.
- **B4:** the wrapped masses and the closings named in section 2; at `λ = 1` the window `q = 0.035 ... 0.00625`,
  below `q* / 8`, with a `q^4` term; G-W0 gains the `q*` clause; outcome 2's edge and `N_L`'s bar on that window.
- **B5:** the electron's read on the 4 by 4 line with the external projector `P_ext`; the anchor
  `|delta_f(0) - 0.0205139| <= b / 3`; plant P-W9.
- **B6:** light's read per block, `Z_E`, `Z_B` divided by `2 N_f`, so at `λ = 0` it is HAND-1's.
- **S1:** `E`'s contact vertex at `(k, k ± q, k)`; P-W3 names its first sum. **S2:** G-W6 named an identity, with
  plant P-W10. **S3:** section 5 on `|L| / 2`. **S4:** P-W5's number is off `1` (`833`). **S5:** G-W3 names `m`'s
  `qhat`, at `λ = 1`. **S6:** the generators named. **S7:** the wrapped leak in section 2 and section 7. **S8:** the
  witness names the spine's step.

The audit asked for M-DEVICE-CLASS, cited for the GPU anchor.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-DEVICE-CLASS.

- M-PLANT-OBS: P-W1, P-W3, P-W5 restated and P-W8, P-W9, P-W10 added, each with its gate and failing number,
  nonzero in the sector the plant acts on.
- M-PLANT-SECTOR: each plant acts on the four-band carrier's blocks or their mixing, as the stake's section 4 states.
- M-DEVICE-CLASS: the GPU value is the electron's anchor only; the read is certified bit for bit against the referee.

witness: `CIRISHolon.MirrorCarrier.node_carrier`.
