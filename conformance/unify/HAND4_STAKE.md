# HAND-4: light's response on the beat with the read carried through the link

DRAFT 2026-12-12, before its one review. Campaigns 44 and 133, the first owed edge of `STEELMAN.md` ("the hand").
No code for this stake exists and no integral of it has been taken. Records will be `conformance/unify/hand4_runs/`.
`HAND1_STAKE.md` (amendments 1 to 4), `HAND3_STAKE.md` (amendment 1) and `LINK_READ.md` are used by reference where
named.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-DEVICE-CLASS, M-SPINE-UNREAD, M-LOOP-BLIND, M-EXTRAPOLATED-HOLE.

- M-PLANT-OBS, M-PLANT-SECTOR: each plant is built for this instrument and is nonzero in the sector the plant acts on.
- M-BAR-FROM-THE-READ: every bar comes from `HAND1_AMEND1.md`'s derived `L`, from `X_F`'s own resolution and from the
  fit's conditioning, with no integral over the zone taken.
- M-DEVICE-CLASS: every staked value is read on the certified kernel, with its digests in the record.
- M-SPINE-UNREAD: section 0 reads the theorems; the run reads light's response with the read carried through the
  link, which no theorem of the spine fixes.
- M-LOOP-BLIND: as `HAND1_STAKE.md`.
- M-EXTRAPOLATED-HOLE: `h*` outside the three strengths is a crossing of the fit beyond the read; branch OUTSIDE
  reports it as read and is kept apart from INSIDE. The contact terms are the link's own second order, not a
  remainder carried over from another regime.

witness: `CIRISHolon.LinkRead.spectrum_kept`, `CIRISHolon.LinkRead.turn_vertex`, `CIRISHolon.PairLine.weight_is_first_power`,
`CIRISHolon.Contact.kept_iff`, `CIRISHolon.Forced.origin_no_turn`.

## 0. The spine and the record, read first

- `LinkRead.spectrum_kept`: the read's turn `1 - cos(m k)` is built of the walk's hops, so a link dresses the read as
  it dresses the walk; with the link on both, `det(z - B)` is kept for every `z`. A longitudinal link is pure gauge
  at every order. `LinkRead.read_off_the_link_shows`: with the read left off the link it is not.
- `LinkRead.turn_vertex`, `turn_contact`: the read's first and second contact with a link at a sub-step of `m`
  half-cells, `m sin(m k)` and `m^2 cos(m k)`; the first is zero at the origin.
- `PairLine.weight_is_first_power`: a pair is one line; its weight at `q = 0` is `c(t) = n . M^t n`.
- `Contact.kept_iff`, `Forced.origin_no_turn`: a thing is left alone by its beat exactly when its turn is whole, and
  the turn is zero at the origin and nowhere else.
- `LINK_READ.md`, "What it says about HAND-4's integrand": read vertices added to HAND-3's weighted pair sum cannot
  cancel `M_a = E2[A_a, 0]`; the shift of an eigenvalue of the whole beat keeps `M_a = 0` by the theorem.
- `LORENTZ3C_ROUTE_R.md`: the electron's band price `X_F = 0.0205139` per unit of `e^2`, alike on the three axes.

**What has been seen before this draft:** the records above. No value of `E2`, `Z_E`, `Z_B` or `delta_gamma` with the
read carried through the link exists at any point, in any run, scratch or note.

## 1. The question

**With the read carried through the link, is light's logarithm gone on the beat, and at what read strength `h*`
does light's one-loop deficit equal the electron's `X_F`?**

## 2. Definitions

- **The thing's state.** A count and a charge carrier (`Read.State`). The count is kept by the turn and the read and
  carries no charge (`Read.count_kept`; `HAND2_NOTE.md`: light reads the carrier). The carrier's beat at mode `k` is
  `M(k) = R_n(e) Rz(delta G(k))`: the turn about `z` by `delta G(k)`, `G` the list's `turn_g`, then the read about
  the record's axis `n`, 60 degrees from `z`, keep `e = exp(-h)`.
- **The whole beat.** `B(k) = U(k) (x) M(k)` on six components, the walk's two and the carrier's three.
- **The vacuum.** At each `k`, `v(k) = l(k) (x) c(k)`: the walk's lower band `l(k)` and `c(k)`, the eigenvector of
  `M(k)` of largest modulus, the carrier the read keeps longest. At the origin `c = n` with eigenvalue `1`
  (`Contact.kept_iff`). Its eigenvalue is `Lambda(k) = lambda_l(k) mu_c(k)`.
- **Light's vertex.** The link on every hop of the walk and of the read: first order `d B = dU (x) M + U (x) dM`,
  second order with the contact terms of both, `dM` from the read's vertex
  `r_a(k, q) = delta sum_s 2 sin(2 alpha_s (k_a + q_a / 2)) sin(alpha_s q_a) / q_a` times the turn's generator about
  `z`, and its second order from `turn_contact` with the same rule. No vertex is put in by hand: light couples to
  the carrier because the vacuum carries it.
- **`E2[field, q e_j]`.** The second-order shift of `i ln Lambda`, per beat and per cell, from the non-normal
  perturbation series with left and right eigenvectors of `B(k)` and `B(k +- q)`: the pair terms over the five other
  eigenvectors at `k +- q`, and the within-vacuum and contact terms, on the same footing. Its real part is read; its
  imaginary part is reported.
- **`Z_E`, `Z_B`, `Delta`, the polarisations, `L_on(h)`, `D_on(h)`**: as `HAND3_STAKE.md`, with
  `Z_B^(c)(q) = E2[A_a, q e_j] / (N_f q^2)` and no `M_a` taken off (gate G4-2 reads it).
- **The strengths and the points.** `h = 0.005, 0.01, 0.02`, `delta = 1.5 h`; `q = h x {0.25, 0.125, 0.0625, 0.03125,
  0.015625}`; the zone in two parts as `HAND3_AMEND1.md`.
- **`h*`.** With `delta_gamma(h) = D_on(h) / 2` fitted as `C + S ln(1 / h)` over the three strengths, `h*` is where
  it equals `X_F`, `h* = exp((C - X_F) / S)`.

## 3. Instrument, gates and checks (a red gate means no staked read is taken)

**Kernel tier.** The certified HAND-1 kernel (`engine/kernel/SPEC_HAND1.md`) forked onto pages of its own, given the
six-component integrand under a specification committed alone before its fragment, certified bit for bit against
the Rust referee before any staked value is read, with its native GPU form. Rust is the referee.

- **G4-1, read off.** With `delta = 0` the integrand equals HAND-1's referee integrand within `1e-13` relative to
  `1 + |value|` at 4,096 fixed points (seed 1, `q` from `0.001` to `0.4`, the 4 fields).
- **G4-2, a uniform link is pure gauge.** `|M_a| = |E2[A_a, 0]| <= 3e-4 q_5^2` at each strength and axis.
- **G4-3, the read's Ward identity.** `|q_a r_a(k, q) - delta (G(k + q) - G(k))| <= 1e-12` at 20 fixed `(k, q)`.
- **G4-4, the vacuum's gap.** On a grid of `64^3` modes, `|mu_c| - |mu_2| >= h / 4` at each strength, `mu_2` the
  carrier's second eigenvalue: the vacuum is one smooth eigenvector.
- **G4-5, the line.** At `q = 0` and equal turns, the carrier's pair sum over the eigenvectors of `M` equals
  `sum_t c(t) z^t` (`PairLine.weight_is_first_power`) within `1e-12` at the 10 cases of `hand3_checks.rs`.
- **G4-6, resolution and axes.** As HAND-3's G-R5, G-R5b and G-R6.
- **C4-7, a check: the longitudinal link.** `Pi_L^(a)` at the smallest `q` of each strength, reported.

## 4. Plants (each must turn its gate red; each is nonzero in the sector the plant acts on)

- **P4-1:** `dM` scaled by `0.99`. G4-1 stays green and G4-2 must fail.
- **P4-2:** the read's vertex without its factor `sin(alpha_s q_a) / (alpha_s q_a)`. G4-3 must fail.
- **P4-3:** the vacuum's carrier taken as `n` at every `k`. G4-2 must fail.
- **P4-4:** the carrier's second eigenvector taken as the vacuum. G4-4 must fail.
- **P4-5:** the line's weight squared. G4-5 must fail.
- **P4-6, P4-7:** as HAND-3's P-R5 and P-R7 on G4-6.

## 5. Forecasts, before the run

- **Line A: GONE.** As HAND-3's forecast: the 35 cones' pairs lose every beat; the origin's cone is never cut.
- **Line B: no value of `h*` is forecast.**

## 6. Outcomes: one per line

**Line A, the logarithm.** NOT READ if a gate is red or a plant not caught. GONE if `|L_on(h)| <= 0.0738` at each
strength (4 % of `1.845477`). RUNS otherwise.

**Line B, one speed.** NOT READ if line A is not GONE. With `N_h` the spread of `h*` over the fit on all three
strengths and on each pair:
- **INSIDE:** `h*` in `[0.005, 0.02]` and `N_h <= 0.1 h*`.
- **OUTSIDE:** `h*` outside `[0.005, 0.02]`, `N_h <= 0.1 h*`; reported as read.
- **AWAY:** `S <= 0`: light is not slowed toward the electron at any strength.
- **LOOSE:** `N_h > 0.1 h*`.

**Line C, the link.** PURE if `|Pi_L|` at the smallest `q` is at most `max(N_D, 1e-3)` at each strength, else NOT.

## 7. What each outcome states, and what none does

- GONE with INSIDE or OUTSIDE: one read strength, `h*`, gives the electron and light one one-loop deficit. Whether
  `h*` is the walk's own is the next stake: the same contact sizes the cell (campaign 38) and dark matter's next
  order (campaign 139), so `h*` is read against both.
- AWAY and LOOSE give the size the hand still has to supply, as a number.
- No outcome moves a row of the fair table. A row moves by a derivation with its record.

## 8. The review's findings and where each is answered

To be written after the one review.
