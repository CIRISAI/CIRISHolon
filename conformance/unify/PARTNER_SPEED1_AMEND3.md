# PARTNER-SPEED-1, amendment 3 (committed alone, before the split arm's code; a disclosure of the reading method)

Stake `b7dc0d4c`, amendments 1 and 2. **What was already seen:** the referee's gates on line E all green (`822b6da0`,
rerun on amendment 2's exact rule); no number of the split arm.

**G-SPLIT's reading.** The stake's quantity is unchanged: the instrument's split-walk arm reproduces LORENTZ2's K2,
`0.0885434`, within `2.5e-5`. The arm is the referee's frame-time sum (`ps::frame_sum`, the same function line E uses)
taken on LORENTZ2's single frame: one vertex a frame after the frame, the period one frame, the split walk's lines
(`lorentz2::split_frame`, `photino_vs`, `photon_z`, `lorentz::omega`). It is read pointwise against LORENTZ2's integrand
`lorentz2::sigma_y(z, p, l, Closing::Inside, YOpts::default())`, whose integral over the zone is K2 on the record
(`lorentz2_runs/SUMMARY.txt`), at 1,000 points with `z` in `[0.9, 1.1]`, `|p| <= 0.2`, `l` over the zone, within `1e-12`
relative to the integrand's scale. Equal integrands give the same integral, so equality within `1e-12` places the arm's
K2 within far less than `2.5e-5` of the record's. P-SPLIT (the coupling without its `sqrt 2`) halves the arm.
