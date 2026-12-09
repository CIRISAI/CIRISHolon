# DRIFT-2 results: the line arm (fronts and wall)

2026-12-07. Read on the line gate set, green after amendment 3 (13 gates; plants 5 and 16 convicted by G-CONE;
`drift2/line_gates_amend3.txt`, `line_plants_amend3.txt`). Records: `drift2/line_read_fronts_amend3.txt`,
`drift2/line_read_wall_amend3.txt`. Read per gate set, by the ruling of 2026-12-07. Ring 2048 cells, 63 frames,
64 x 64 transverse momenta, both spin starts. A model run: these are the walk's numbers.

## Fronts

| line | branch | deciding numbers |
|---|---|---|
| O (on-site operations) | **O-ONE**, as derived | O1 to O4 at `eps = 0.0125, 0.025, 0.05`: hard front 63 cells in 63 frames, exactly 1 per frame; weight beyond exactly 0 |
| WH (wider hops) | **holds** | WH-A `7/6`, WH-B `5/3`, D_2 `2`, D_3 `3` cells per frame exactly; weight beyond exactly 0; norm `1` to `6e-14` |
| F (hard front of K_R) | **B0** | staked: hard front `= N R_a` exactly. Read: K_1 `2.33` to `2.65` per frame against `R_a = 2.667`; K_8 `9.48` to `11.5` against `14.33`. At `N = 3` the edge weight is `1e-17` to `1e-32` (G-CONE's record); at `N = 63` it is below the smallest double, so the front reads short. The line as written cannot be met in double arithmetic |
| the smooth turn N (printed) | | bulk speed `1.012500`, `1.025000`, `1.050000` against the band's `1 + lambda`; the front is soft: weight `1.0e-4` to `2.1e-4` beyond 400 cells |
| the flat-top family G_R (printed) | | bulk speed `1 + lambda` to five figures; cone tails beyond `N + 2` cells `1e-7` to `8e-4`, beyond `N + 20` `1e-43` to `3e-17` |

## Wall

Three packet patterns (m32 `[4,4,24]`, `[4,4,8]` twice), three axes, drives N, G_4^flat, G_8^flat, `lambda` in
`0.0125, 0.025, 0.05`, wall widths `w = 0, 8, 16` cells: 243 runs.

| line | branch | deciding numbers |
|---|---|---|
| speed inside (printed) | | `speed_in / speed_free = 1.012501, 1.025003, 1.050010` for N at `w = 0` on axes 1 and 2; `1.0125000` at `w = 8` |
| the plain wall (printed) | | `R_x = 6.97e-4, 2.70e-3, 1.01e-2` at the three strengths (axis 1, N): the square of the strength |
| R (ramped wall) | **R-FAST**, as staked | P4: for `w >= w*` the reflection is at most a tenth of the plain wall's; read `7e-4` to `1.6e-3` of it on axes 1 and 2, `1e-2` to `4e-2` on axis 3; 8 of 9 pairs staked at `w = 8`, 9 of 9 at `w = 16`, all ok |
| W (wall against time boundary) | **W-OFF** | P3: `R_x / R_t` (DRIFT-1's sudden `R_k(0.05)`) `= 110.6, 26.0, 40.8, 51.3, 25.7, 0.32`; staked equal |
| RT (retracing) | **RT-OFF (B0)** | P5: of 90 runs with `R_x >= 1e-4`, 12 retrace within `1e-3`; 42 verdicts differ from the root table (`\|v_refl\| / \|v_inc\| = 0.9980` to `0.9990` where the table has `1`) |
| M (momentum, speed, impulse inside) | **M-OFF (B0)** | P7: `\|k_in - k'\|` at most `1.9e-4` (bar `5e-4`), impulse `3.0e-4` (bar `1e-3`), both met; speed `3.2e-2` against `1e-3`, failing only on `[4,4,24]` axis 3 at `w = 0` |
| E (fixed-energy gain) | **E-OFF (B0)** | on `[4,4,24]` axis 3: `5.0e-3, 1.1e-2, 3.2e-2`; elsewhere the measured gain per unit `lambda` equals `\|v_a\|` to `4e-4` (`0.19238` against `0.19245`; `0.56037` against `0.56084`) |

## What it says

- A region turned by `lambda` carries a packet at `1 + lambda` times its outside speed. An abrupt wall reflects the
  square of the turn (`1 %` at `lambda = 0.05`); a wall ramped over eight cells reflects a thousandth of that.
- An operation done at one place never moves the front past one cell per frame. A step that reaches further has a
  front exactly at its reach.
- The wall's reflection is not the time boundary's: W-OFF, a miss of that staked equality, by factors of 26 to 111.
- RT, M and E are off on the slow pattern `[4,4,24]` along axis 3 (`v_a = 0.176`), the pattern that also fails the
  slab arm's G-COMB. F is a line the arithmetic cannot reach.
- For a bench (targets 1 and 4): speed inside `1 + lambda`; reflection near `1 %` at a `5 %` turn for an abrupt
  wall and near `1e-5` for one ramped over eight cells.
