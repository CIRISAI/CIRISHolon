# The read once a frame: what it gives beside the read after every hop

2026-12-14. A note to stand beside the compounded keep (the read after every hop, `ReadLeak.hop_keep`,
`K_b = 1 - Π_s (1 - p_s)`), which lands as derived. This note states what the other cadence gives: five hops, then one
width-zero read along the colour axis, three reads a beat (`StraightLine` step 4, "a frame is a travel and then a read").

## 1. The frame's leak

A frame's five hops turn the spin by the frame's rotation `R_f (k)`, the hops' rotations by `w_s k_a` about `a_s` in time
order (`OrderBlind.rot`, half-angle `w_s k_a / 2`; `subs` in three blocks of five). A width-zero read along
`n = (1, 1, 1) / √3` then keeps `(1 + n · R_f n) / 2`, the rule `hop_keep` states for one hop, here for the frame's
rotation. The frame's leak is

`L_f (k) = (1 - n · R_f (k) n) / 2`, in `[0, 1]`,

and the read leaves `|n⟩`, so the beat keeps `Π_f (1 - L_f)`. Near the origin each frame turns every axis by `2 k_a`,
so `L_f = |k|^2 - (k · n)^2 + O (|k|^3)` (ratio `1.00000` at `|k| = 1e-3`, 15 directions): the frame's read sees only the
turn across the colour axis, where the read after every hop sees `Σ_s p_s = G / 3 = (4/3) |k|^2` at second order.

## 2. Four facts, on the matrices of the frame's rotation (no carrier, no integrand)

1. **The zone's eight corners are massless.** At every `k ∈ {0, π}^3` each hop turns by `0`, `π` or `2π` about a
   coordinate axis; these are diagonal sign matrices in `SO(3)` and commute, and each frame turns every axis by `2 k_a`,
   so `R_f = I` and `L_f = 0` in all three frames (`0` to `1e-16`). The corners off the origin are the three `π e_a`, the
   three `(π, π, 0)` and `(π, π, π)`, ConeCount's orbits 3, 4, 5; with the origin, the count `57`, whose share is
   `-88890 + 80001 - 26667 = -35556` (units `1e-4`, `ConeCount.W`), nonzero, since `ConeCount.zero_counts` allows a zero
   share only at the counts `0, 1, 192, 193`. Any mass built on `L_f` leaves these seven cones massless
   (`WilsonRead.gap_iff` at `m = 0`), and light's logarithm returns with them. A `96^3` grid with descent from its ten
   lowest points off the corners finds no other zero of `Σ_f L_f`. The per-hop product carriers on the matrices
   (`hand7_prefreeze/COMPOUND_KEEP_CHECK.txt`, 949526d2 on `hand1/h5-electron`, the SameSlot rows) close at the same
   corners, `(π, 0, 0)`, `(π, π, 0)`, `(π, π, π)`, at every strength read.
2. **A frame's keep reaches zero.** `L_f = 1` where `R_f n = -n`, two conditions on three momenta, so on curves: frame 1
   at `k = (-2.13431, -π/2, π/4)` gives `L_1 = 1.0000000000000002`. There `Γ = -Σ_f ln (1 - L_f)` is unbounded.
3. **The turn.** `L_f (T k) = L_{f+1} (k)` with `(T k)_a = k_{a+1}` (`frame_turn`; the turn fixes `n`): `2.2e-16` at
   1,000 points; the other assignment differs by `0.88`.
4. **The read after every hop is the other cadence.** `ReadLeak`'s sum over a frame's hops, `G_f / 3`, is the leak with
   a read after each of the five hops, at first order: HAND-7's frame mass. It is not zero at the corners (`4/3`, `0`,
   `4/3` at `π e_0`), because a read after each hop catches each half-turn by `π` before the next hop undoes it, where
   the frame's one read sees the frame's whole turn, a whole revolution. On the every-hop compounded keep every corner
   is gapped: `K_b = 1 - 3^-4`, `1 - 3^-8`, `1 - 3^-12` at `π e_a`, `(π, π, 0)`, `(π, π, π)`; on the matrices the
   once-a-beat carrier with `μ = K_b` and HAND-5's mirror keeps the turn (`8.3e-16`) and its smallest half-gap off the
   origin at `λ = 1` is `0.738` (COMPOUND_KEEP_CHECK).

## 3. What it gives

The read once a frame, taken exactly, gives no mass to the zone's seven corners off the origin, so on it light has no
finite price at zero momentum: the frame's cadence is not the cadence of the mass. The read after every hop gaps every
node off the origin, and the compounded keep is that read's weight over the beat. HAND-8 reads both on one table
(`HAND8_STAKE.md`, and its amendment 1 for the frame's cadence, with the check line of the seven corner weights).

## 4. Prior art

A read that sees only the frame's net rotation is a stroboscopic measurement; a read after every step is the
quantum Zeno regime of frequent measurement (Misra and Sudarshan, 1977), in which the kept weight is the product of
the per-step keeps. That the coarse read is blind where the steps compose to the identity is the stroboscopic
measurement's known blindness at commensurate rotations; here it falls on the zone's corners, the points
`{0, π}^3` whose cones the record counts.

misfits: M-SPINE-UNREAD (the frame's rotation from `OrderBlind.subs`, the keep from `hop_keep`, the count from
`ConeCount.zero_counts`), M-REDISCOVERY-UNCREDITED (Misra and Sudarshan credited)

witness: `CIRISHolon.ReadLeak.hop_keep`, `CIRISHolon.OrderBlind.subs`, `CIRISHolon.ConeCount.zero_counts`,
`CIRISHolon.WilsonRead.gap_iff`, `CIRISHolon.StraightLine.step4_frame_read_backward`
