# BREAK-RANK-ONE-3: checks off the staked point, made before the freeze

All on an `L = 15` box (the staked box is `L = 12`), at modes 400, 1234 and 2000 of its list, on lane R's kernel
through `mr1_run.mjs`, with requests written by the referee stage `br3ref`. Nothing here is a staked read. The
schedule file is AS1's tokens for `L = 12`, so the plane here is not V-C's own for `L = 15`; the checks are of the
method.

**The six copies (`six.mjs`, Node).** At mode `(1, 2, 4) 2 pi / 15` the beat's quaternion at `q = 2 pi j / 3` is the
same to nine figures for `j = 0 .. 5` on V-C. Turned by `2e-5` along direction 1 the six eigenphases are
`2.300957328, 2.300923577, 2.300889804, 2.300856011, 2.300822197, 2.300788362`: a straight line, step `-3.38e-5`.

**No turn.** The five unread sector starts keep their weight: `|ln F(512)|` from `6.2e-15` to `1.2e-13` at strengths
`3/4`, `1/2`, `1/4`. Under the diluted read (the plant) they lose `0.691` to `0.693`. The read's vector `b` keeps
`0.1000 = 3/30` of itself after 512 beats at every strength, and leaves under `1.2e-16` on each other sector.
`Gamma_b = -ln F_b(1)`: `0.2012` to `0.2055` (strength `3/4`), `0.1149` to `0.1175` (`1/2`), `0.0516` to `0.0528`
(`1/4`).

**With a turn (`eps = 2e-4` and `8e-4`), the five light starts, beats 64 to 512.**

| strength | `x` | `T Gamma_b / D^2` | `rho` read | `rho_form` | two halves of the window |
|---|---|---|---|---|---|
| 3/4 | 0.0017 to 0.0214 | 9.10 to 12.33 | 0.7247 to 0.7852 | 0.7263 to 0.7850 | 0.977 to 1.012 |
| 1/2 | 0.0029 to 0.0377 | 9.70 to 11.44 | 0.7204 to 0.8061 | 0.7259 to 0.7847 | 0.963 to 1.025 |
| 1/4 | 0.0066 to 0.0517 | 9.75 to 11.26 | 0.7156 to 0.7933 | 0.7232 to 0.7830 | 0.972 to 1.056 |
| 1/4, mode 1234 at `8e-4` | 0.0841 | 9.90 | 0.8375 | 0.7456 | 0.907 to 1.001 |
| 1/8 | 0.0137 to 0.1760 | 8.41 to 10.55 | 0.7009 to 0.8220 | 0.5595 to 0.7799 | 0.798 to 1.039 |

Each light rate over the form's: `0.81` to `0.98` at `x` under `0.06`. The sum's exponent in the read's rate from
strengths `1/2` to `1/8` at mode 400: `-0.96`.

**The weak read (`h = 2/512`), the same starts and turns.** The two halves of the window differ by a factor `0.46`
to `0.87` on every start at every mode: no single rate. That is G-ONE-EXP's plant.

**The three-copy starts of the draft (`h = 2/512`, a window of 16,384 beats).** The heavy start's fidelity levels
at `0.19` to `0.27`, and the fitted light rates drift from `1.05e-3` to `2.65e-3` of `Gamma` across the window. That
is why the draft's design was set aside.
