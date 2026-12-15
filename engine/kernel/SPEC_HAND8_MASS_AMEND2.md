# SPEC_HAND8_MASS amendment 2: `ph1` and `ph2` on their series wherever the read's stencil reaches

Committed alone, before the referee's change is committed. It changes section 3's `ph1` and `ph2` and nothing else.

**Seen.** G-Z1 on the host (`hand6_checks gz1 1.0 --form <word>`, `unify/hand8-referee`,
`conformance/unify/hand8_runs/G_Z1_forms.txt`), the bit referee `holon_kernel_ref::hand5::eval5f` through the driver's
Richardson pair against the generic jet `holon_unify::hand6_jet::jet_q2` with the same form: F0 `1.346e-8` at mode 1132
(HAND-6's record, line for line), F5 `1.344e-8`, green; F3 `2.213e-7` at mode 476, RED against `1e-7` (16 uniform modes
above). At mode 476 the Richardson value at `h` is off the jet by `5e-9` relative and at `2 h` by `5e-11`: the stencil's
points straddle `ph1`'s branch at `|z| = 1e-3` (`z = -(Γ (p + q) - Γ (p))`, `|z| <= |∇Γ| h` with `h <= 2^-10`), and the
direct side's rounding, `1e-16 / |z|`, enters the second difference over `h^2`. The stake's section 3 requires every
stencil point on the series side.

**The change.** `ph1 (z)`: if `|z| < 0.1`, `Σ_{n=0}^{10} z^n / (n + 1)!` by Horner from `n = 10`; else `(ez - 1.0) / z`.
`ph2 (z)`: if `|z| < 0.1`, `Σ_{n=0}^{10} z^n / (n + 2)!` by Horner from `n = 10`; else `((ez - 1.0) - z) / (z * z)`.
Truncation below `0.1^11 / 12! = 2.1e-20` and `0.1^11 / 13! = 1.6e-21`; the direct side's rounding at `|z| >= 0.1` is at
most `2e-15` relative. The coefficients are `f64.div` constants of exact factorials, evaluated once. `|∇Γ| <= 4.59` (largest on `2e5` uniform modes), so `|z| <= 4.59 x 2^-10 = 0.0045` at
every point of the read's stencil: all on the series side.

misfits: M-BAR-FROM-THE-READ (no bar moves: G-Z1's `1e-7` stands; the gate's failure is recorded here, before the change)

witness: `CIRISHolon.ReadLeak.hop_keep`
