# DIAL-2 results: the shape of the slow handle

Stake `DIAL2_STAKE.md` (frozen after one adversarial review, committed alone). Instrument
`engine/crates/holon-closure/examples/dial2.rs`; full output `DIAL2_RUN.txt`. Run 2026-12-02.

**Branch B2 by the stake's letter: E0, E2, E3, E4 and the plant hold; E1 holds at strength `0.03`
and fails at `0.06` by `0.000116` against `0.000100`. The constant drive's first and third shares are
not yet converged in the history's length at `0.06`; its second share is, to `0.6 %`.**

## The swinging drive: the double step's frame moves by `-2z`, the others by `+z`

Four cycles, strength `0.05`, the fitted vectors of the three frames' shares:

| driven axis | frame holding it as a double step | `z_1` | `z_2` | `z_3` |
|---|---|---|---|---|
| 1 | 2 | `(+0.001764, -0.000511)` | `(-0.003535, +0.001024)` | `(+0.001770, -0.000513)` |
| 2 | 3 | `(+0.001764, -0.000511)` | `(+0.001769, -0.000512)` | `(-0.003533, +0.001022)` |
| 3 | 1 | `(-0.003537, +0.001024)` | `(+0.001766, -0.000511)` | `(+0.001770, -0.000513)` |

The two single-step frames agree to `0.4 %` and the double-step frame is `-2` times them to `0.2 %`,
for each axis (E4). `z` is the same vector whichever axis is driven. All three axes driven alike:
`0.000009` (the plant).

It is linear in strength: `|z_1| = 0.000918`, `0.001837`, `0.003673` at `0.025`, `0.05`, `0.1`, ratios `2.0000` and
`1.9999` (E3). Against the number of cycles at strength `0.05` (reported): `0.000777`, `0.000979`, `0.001837`,
`0.003526`, `0.006755` for 1, 2, 4, 8, 16 cycles. A faster drive moves more, about in proportion from
four cycles up.

## The constant drive

Shifts of the three shares, estimate `E_b`:

| strength | `ds_1` | `ds_2` | `ds_3` |
|---|---|---|---|
| `0.005` | `+0.000162` | `-0.000321` | `+0.000159` |
| `0.010` | `+0.000293` | `-0.000580` | `+0.000287` |
| `0.020` | `+0.000453` | `-0.000890` | `+0.000438` |
| `0.030` | `+0.000466` | `-0.000904` | `+0.000438` |
| `0.040` | `+0.000326` | `-0.000610` | `+0.000284` |
| `0.060` | `-0.000383` | `+0.000841` | `-0.000458` |
| `0.080` | `-0.001506` | `+0.003117` | `-0.001611` |
| `0.100` | `-0.002707` | `+0.005537` | `-0.002830` |

It has the same pattern, `+d, -2d, +d` with the double step's frame in the middle. It is linear
when weak (ratio `1.805` between `0.005` and `0.01`, E2), turns near `0.025` and changes sign near `0.05`.
DIAL-1's failed stake sat on either side of that turn. The second share's curve is the same in
both estimates to under 1 %, so the turn and the sign change are the model's. The split between
the first and third shares still moves with the history's length (E1 at `0.06`), and by `E_b` the
two are closer to equal than by `E_a`.

## The undriven thirds

`E_a`: `0.333129`, `0.666519`. `E_b`: `0.333283`, `0.666630`. Three-point: `0.333334`, `0.666666`. The remainder
falls as the history lengthens, and the three-point estimate is the thirds to one part in a
million.

Owed: the constant drive at `T = 2048` to close E1, and its curve's turn derived (the constant
drive changes the total phase on one axis, so its second-order term is the model's own
dependence on `Phi` made uneven).
