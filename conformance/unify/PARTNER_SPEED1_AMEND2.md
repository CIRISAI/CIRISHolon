# PARTNER-SPEED-1, amendment 2 (committed alone, before the rerun; a disclosure, no staked line, gate, bar or branch changed)

Stake `PARTNER_SPEED1_STAKE.md` (frozen `b7dc0d4c`), amendment 1 (`c6cc91b5`). The lead's word, 2026-12-15: the exact
spherical rule.

**G-IR (ii)'s mean is taken by an exact rule on the sphere.** The stake reads "the `1/r^3` mean of `A - B_j` below `1e-3`
of `A`'s"; the quantity is the exact angular mean at `r = 1e-3`. The host takes it by Gauss-Legendre in `cos theta` with
`n = 8` nodes and the trapezoid in `phi` with `16` points (exact for spherical harmonics of degree up to `15`), and shows
the rule's own error on the record: the mean at that degree and at the next (`n = 12`, `24` points, degree `23`) agree
within `1e-4` of `A`'s. Every plant is re-run on the new host.

**What was already seen** (the referee's first gate run, `822b6da0`): G-T2 green (`0.164` of its bar; P-CONTACT `1.5e13`),
G-S2 green (`2.9e-16`; P-S2 `0.15`), G-LOCAL green (`A r^3` against `-1/4` to `2.6e-7`, `v_j r^3` against the turned
quadrupole to `1.4e-5` at `r = 1e-3`; P-LOCAL `4.0`, P-LOCAL9 `0.67`), G-IR (i) green (`2.6e-7`; P-IR(i) `2.0`); G-IR (ii)
on a 200-direction random estimate `2.312e-2` of `A`'s, the same at `r = 1e-2, 3e-3, 1e-3` and under P-LOCAL and P-IR(i),
P-IR(ii) at `2.02`. A mean over 200 random directions carries a sampling error of about `0.06` here, sixty times the
bar: the host could not resolve the gate's quantity.
