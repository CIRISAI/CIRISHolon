# The discovery, for scientists

The plain version is `DISCOVERY.md`. The full account is `OBJECT.md`, section "The frame". The
records are under `conformance/`. Every number below is printed by a command named beside it.

## 1. The law of step order

A step of the walk has two halves: evolve (travel) and read. On a finite count of frames the two
orders of the halves differ by

> **D = (change in the read's strength per frame) × (d ln Tr / d ln κ)**

where Tr is the step's yield and κ the reader's rate. When the read's strength is constant,
`D = 0` exactly. When the read's strength changes, as it does in an expanding universe, `D` is
first order in `1/n` (n frames per Hubble time). Its coefficient on fixed-duration frames is
`c = −∫ρ(z) z⁻² dz`, which the walk reproduces to within `0.1` to `0.5 %` at washout 10 and `0.5` to `1.0 %` at washout 46 (stake S3b).

Every standard calculation removes this term by taking the continuum limit, `n → ∞`, where `D → 0`.
**Kept, it is the matter excess.** Matter runs one order and antimatter the other, so the net per
decay is `c/(2n)` times the washout efficiency.

Records: `conformance/baryo/overshoot1/CONST_TAU_WALK.md` (stakes S1, S2, S3 met),
`conformance/baryo/overshoot1/FRAME_COEFF.md`, `conformance/baryo/overshoot1/TWO_SECTOR_WALK.md`.
Code: `engine/crates/holon-baryo/src/two_sector.rs`, `src/walk.rs`.

## 2. It vanishes where it must

Run any row with `cargo test -p holon-baryo --test <file> <test>` from `engine/`.

| Null test | Result | File | Test |
|---|---|---|---|
| Same order in both sectors | net exactly `0` | `two_sector.rs` | `a_same_order_gives_no_net_asymmetry` |
| Same order, every ladder (geometric, linear, fixed-duration) | exactly `0` | `const_tau.rs` | `p1_p2_same_order_zero_and_swap_flips_on_every_ladder` |
| Same order in the joining run | no excess | `frame_join.rs` | `p_same_order_gives_no_excess` |
| Reader off | defect `0` at every n | `frame_coeff.rs` | `b_read_off_gives_zero_defect_at_every_n` |
| Washout off | defect `0` at every n | `frame_coeff.rs` | `c_washout_off_gives_zero_defect_at_every_n` |
| Reader off and washout off, both ladders | `0` | `const_tau.rs` | `p4_read_off_and_washout_off_are_zero_on_lin_and_tau` |
| Constant read strength (uniform-in-z ladder) | `D = 0.0` exactly, every rung n = 16 to 256, all 12 cells | `const_tau.rs` | `s2_uniform_in_z_ladder_has_no_first_order_defect` |
| Swap the two orders | sign flips exactly; the sum is exactly `0` | `frame_coeff.rs`, `two_sector.rs` | `a_swapping_the_orders_flips_the_sign_exactly`, `d_swapping_the_orders_flips_the_sign_exactly` |
| Continuum limit | first order in `1/n`, vanishing | `two_sector.rs` | `b_continuum_limit_first_order_and_vanishing` |
| Zero CP source | asymmetry exactly `0` | `instrument.rs` | `zero_cp_source_gives_exactly_zero_asymmetry` |
| Flip the CP source | both orders' yields flip; the order coefficient is unchanged | `frame_coeff.rs` | `flipping_the_cp_source_flips_both_traces_and_leaves_the_ratio_alone` |
| The coefficient is the log-derivative of the symmetric yield | holds at every tested cell | `const_tau.rs` | `s1_the_order_coefficient_is_the_log_derivative_of_the_symmetric_yield` |
| One decay feeds one sector | per-decay net / banked two-sector net = `0.500000` at six cells | `CONST_TAU_WALK.md`, section "Normalisation finding" | `const_tau` example |

## 3. From the law to the epoch

The direction of inference is from the observed excess to the epoch. Take the observed
baryon-to-photon ratio `6.1e-10` as the order defect, and one frame as one Planck time. Then
`n_M = 0.0096 |A_phys| / 6.1e-10` frames per Hubble time at `T = M`, and `T = M_Pl / sqrt(17.1511 n_M)`.

The walk's maximum over the reader's rate is an upper bound on `n` (`CONST_TAU_WALK.md`, section
"Epoch on the fixed-duration walk"):

| Washout K | n_M | T = M (GeV) |
|---|---|---|
| 10 | 5.56e4 | 1.25e16 |
| 46 | 2.55e4 | 1.85e16 |

That is the unification scale. Two-loop running with superpartners puts the meeting of the three
couplings inside `[1.25e16, 1.85e16]` GeV for an effective superpartner scale of `833` to `2764`
GeV, with the three couplings agreeing to `0.49 %` (`conformance/unify/RUNNING1_RESULTS.md`).
**The matter excess and the unification of the forces land at the same energy, by two separate
calculations.**

The size of `|A_phys|` comes from the two-flavour reader walk. The epoch's position carries that
normalisation.

## 4. The joining relation, stated whole

The relation the frame tests is

> **N × n\* = √(3/8π) (M_Pl / v)⁴ / h**,  with h = 1.66 √g\*

N is the final horizon in cells, and n\* is the frame count per Hubble time at the origin of matter.
It is two known statements put together:

1. **The lightest neutrino is the fourth root of dark energy's density.** With `Λ = 3/N²` in Planck
   units, `ρ_Λ^(1/4) = M_Pl (3/8π)^(1/4) / √N`. At the measured `N = 1.026028e61` this is `2.2404`
   meV. The closeness of the neutrino mass scale to `ρ_Λ^(1/4)` has been noted before, for example
   in mass-varying neutrino dark energy (Fardon, Nelson and Weiner 2004). Here it is a convergent
   finding.
2. **The seesaw with the heavy mass at the epoch.** `m_light = v² / M` with `M = T*`, and n\* is the
   Hubble time at `T*` counted in Planck times, `n* = M_Pl² / (h T*²)`.

Squaring (1) and equating it with (2) gives the relation. The constant `0.34549` is `√(3/8π)`. The
joining constant is `3.336e65` with supersymmetric content (`g* = 228.75`) and `4.883e65` with
Standard-Model content.

**What goes in:**
- the observed excess `6.1e-10`;
- supersymmetric content;
- the reader, a supersymmetric tau Yukawa at tan β `50`;
- the washout `K = 2.864`, from the lightest mass;
- `v = 174` GeV.

**What comes out** (`conformance/omega/FRAME_JOIN1_RESULTS.md`, `cargo run --release -p holon-baryo --example frame_join`, 34 s):
- `n* = 1.686e4`;
- `T* = 1.88e16` GeV;
- `N_pred / N_meas = 1.929`, inside the staked band `[1/2, 2]`.

Across tan β 45 to 55 the ratio runs from `4.45` to `0.80`, straddling 1. The masses campaign fixes
tan β separately at `48.93`, from m_τ and m_t with Yukawa unification, and gets the top pole mass
`174.8` GeV against `172.57` (`conformance/unify/MASSES1_RESULTS.md`).

With Standard-Model content the reader `y = 0.0100` gives no root: the excess is not reached.
The supersymmetric content is therefore selected twice: by the join, and by the couplings' meeting.

**The neutrino spectrum:**
- the lightest mass is `2.2404` meV;
- normal ordering sums to `61.36` meV, below the DESI DR2 plus CMB bound of `64.2` meV;
- inverted ordering sums to `101.26` meV, above it.

## 5. Being measured now

Each line is an engine campaign with its stake committed before its run (`conformance/unify/`).

- **Lorentz invariance (LORENTZ1).** On the split walk the photon's vacuum polarisation from the
  filled band vanishes identically, because `U(k + π e₃) = −U(k)`. The fermion's limiting speed
  shifts by `κ_f = 3.06 α/4π²`, averaged over axis orderings. That is order-α Lorentz violation
  from loops on a discrete structure, a convergent finding with Collins, Perez, Sudarsky, Urrutia
  and Vucetich (PRL 93, 191301, 2004). The symmetric-step arm, where the photon does shift, and the
  photon-walk family scan measure what cancels it.
- **Proton decay through the coloured Higgs (TRIPLET1).** With the minimal coloured triplet at the
  unification scale, `p → K⁺ν̄` is too fast. The campaign measures the triplet sector the frame
  allows, including the Dimopoulos–Wilczek arrangement of SO(10).
- **The cell's size (CELL1, CELL1B).** The walk's filled band holds `0.4343` nat per boundary cell.
  With the staked species rule the cell is `3.25` to `3.71` Planck lengths. The boson terms are
  being computed in the engine.

Predictions for experiments are in `PREDICTIONS.md`.
