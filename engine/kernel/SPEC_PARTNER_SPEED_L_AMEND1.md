# SPEC_PARTNER_SPEED_L amendment 1: the referee's atan2 on the whole plane

Amends `SPEC_PARTNER_SPEED_L.md` (`60041322`) section 3. Committed alone, before the rerun. It changes no kernel byte,
no gate, bar, plant or point set.

## What has been seen

The first run of the gates (`conformance/unify/partner_speed1_runs/L_GATES_kernel_1.txt`, `e046dfc9`; kernel
`0732b654`, host and pins at `79c03f48`). G-BIT red: 50 of 24,250 words differ, every one `theta_-` of `psl_pencil`, the
kernel's the negative of the pin's; the point's 7,680 words, the variants' 5,120 and the matrices' 11,200 equal; P-BIT
convicts. G-K0 green at `4.4e-16` (P-K0 convicts at `1.7`); G-CHARGE green at `4.4e-16` (P-CHARGE convicts at `0.50`;
beside it, `c_w = 3` to `4e-15`); G-WARD green at `1.4e-7` over 1,200 checks (P-WARD convicts at `3.4`).

## The fault

Section 2 defines `theta_+- = $h1_atan2(Im zeta_+-, Re zeta_+-)`. `$h1_atan2` (`src/d0_hand1.wat`) is fdlibm's
`e_atan2.c` on the whole plane, its quadrant word `m` from the signs of `y` and `x`. Section 3 names
`bk_trig::atan2_k` for the referee; that function is fdlibm on `y >= +0` only (SPEC_L2 section 1) and returns the
upper half plane's angle for `y < 0`. `Im zeta_- = (cx (-sn)) + (sx c)` is negative at every pencil pin, so the
referee's `theta_-` took the wrong sign; the kernel's is the whole plane's, as G-CHARGE read it against the host's
`-omega + 3 phi`.

## The amendment

Section 3: the referee's atan2 is `beat2::atan2_k`, fdlibm's `e_atan2.c` on the whole plane (the quadrant word, the
`k > 60` and `k < -60` branches, `PI - (z - PI_LO)` and `(z - PI_LO) - PI`) with `coarse::atan`, the atan of
`bk_trig::atan2_k` and of the kernel's `$atan`. The pins are written again by `examples/psl_pins.rs` and every gate of
section 4 is run again on the same kernel.
