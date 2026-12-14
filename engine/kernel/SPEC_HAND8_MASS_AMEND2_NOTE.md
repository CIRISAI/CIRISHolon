# SPEC_HAND8_MASS amendment 2: the note on what was seen and what the change does

Committed alone, before the G-Z1 rerun's result. It adds to amendment 2 (7979a1e7) the stencil points at mode 476 and
the size of the change; it changes nothing in the amendment.

**The red run** (`conformance/unify/hand8_runs/G_Z1_forms.txt` on `unify/hand8-referee` at 94be256b, binary
`hand6_checks` sha256 `572d49fe`, rebuilt from that commit to the same digest): F3 `2.213e-7` at mode 476 against `1e-7`,
16 uniform modes above; F0 `1.346e-8`, F5 `1.344e-8`, green.

**The stencil at mode 476** (`k = (-0.220427, 1.350597, 0.227233)`, `h = 2^-10`; `z = -(Γ (k + q) - Γ (k))`,
`hand8_ph_check`, `hand8_runs/AMEND2_CHECK.txt` there): along axes 0 and 2 the four points `q = ±h, ±h/2` give
`|z| = 2.87e-4` to `5.93e-4`, below `1e-3`, on `ph1`'s series; along axis 1 they give `z = -2.4777e-3, +2.4791e-3`
(`±h`) and `-1.2390e-3, +1.2394e-3` (`±h/2`), all four at or above `1e-3`, on the direct side `(ez - 1) / z`. The
direct side's rounding, about `1e-16 / |z| = 4e-14` to `8e-14` relative, is divided by `h^2 = 9.5e-7` in the second
difference, which puts `5e-9` relative into the Richardson value at `h` (the probe: `5e-9` at `h`, `5e-11` at `2 h`). So
the read's stencil reaches the direct side of the old switch along the axis where `Γ` is steepest; amendment 2's word
"straddle" is this, the switch lying inside the range the stencil's `|z|` covers across the three axes.

**What the change does** (the same check): over G-Z1's 1,400 modes at every point of the read's stencil, 100,800
evaluations of F3's vertices, the largest change from the old `ph1`, `ph2` to amendment 2's is `5.367e-13` in `m1_a`
(`3.04e-13` relative to `1 + |m1_a|`) and `4.4e-16` in `m2_a`; `m` takes neither function and does not change. The
change is rounding away from the old switch, not a change of the form.

misfits: M-BAR-FROM-THE-READ (G-Z1's bar `1e-7` stands)

witness: `CIRISHolon.ReadLeak.hop_keep`
