# KEPT-HAND forms, task 1: the kept reader's leak per beat (committed alone, before any number)

The carrier the lead names (2026-12-15): one reader kept across the beat, the quarter turn shared among the fifteen
hops by their sizes, read along colour's axis `n = (1,1,1)/sqrt 3`. Hop `i` (`StraightLine.beat_list`, sizes `w_i` in
`1 1 2 1 1` half-cells a frame, `18` a beat) is the turn `R_i(k) = cos(w_i k_{a_i}/2) + sin(w_i k_{a_i}/2) e_{a_i}`
(unit quaternions, `OrderBlind.rot`, each later hop on the left); the read after it, on the reader's `sigma_x` branch
`+-`, is `E_i^+- = exp(-+ theta_i n)`, `theta_i = (pi/4) w_i / 18` (`KEPT_READ1_STAKE.md`, the even mixture; the reader
traced at the beat's end).

**K1. The closed form.** `W_+-(k) = E_15 R_15 E_14 R_14 ... E_1 R_1 = s_+- + v_+-` (a unit quaternion; `s - i v.sigma`
on the spin). The leak per beat is `L(k) = (1/2) sum_+- |n x v_+-|^2 = (1/2) sum_+- (1 - s_+-^2 - (n.v_+-)^2)`.

**K2. The zero set.** `L(k) = 0` exactly when both `W_+` and `W_-` turn about `n` alone.

**K3. The interaction form.** With `P_j = E_j ... E_1 = exp(-+ Theta_j n)`, `Theta_j = (pi/4) S_j / 18`, `S_j` the sizes
of the first `j` hops: `W = P_15 prod_{i = 15..1} (P_{i-1}^-1 R_i P_{i-1})`, each hop's axis turned about `n` by
`-+ 2 Theta_{i-1}`, and `P_15 = exp(-+ (pi/4) n)`.

**K4. The quadratic form at the origin.** To second order in `k`, `|n x v|^2 = |x_perp|^2` with
`x = sum_i (w_i k_{a_i} / 2) R_n(-+ 2 Theta_{i-1}) e_{a_i}` (the cross term `(n x x).x_perp` vanishes, and
`cos^2 + sin^2` of the quarter turn's half-angle is one). In the plane across `n`, `e_a` projects to
`sqrt(2/3) omega^a`, `omega = e^{2 pi i / 3}` (orientation fixed by the host against K1), so

`L(k) = (1/12) sum_+- |sum_a k_a Z_a^+-|^2 + O(k^3)`, `Z_a^+- = omega^a sum_{i: a_i = a} w_i e^{-+ i pi S_{i-1} / 36}`,

a quadratic form `M_ab = (1/12) sum_+- Re(Z_a^+- conj Z_b^+-)` with entries in `Q(cos(pi/36), sin(pi/36), sqrt 3)`.
Printed: `M`, its values along `x, y, z`, along `n` and across `n`, and its eigenvalues; against the record's first order
`(4/3) |k|^2` (`CompoundKeep.Kb`, `lambda G / 3`).

**K5. The axes turned and the beat's start.** Turning the axes one place (`(T k)_a = k_{a+1}`) maps the beat's frames
one place round, so `L(T k)` is the leak of the beat started one frame later with the same reader. The host prints `M`
for the three starts and checks `M_start(r+1) = T^t M_start(r) T`. The leak is alike on the three axes exactly when `M`
is the same for the three starts.

**K6. The ten orbits.** `L` at each of the 36 nodes (`NODES.md`), grouped by orbit, against the record's `K_b(1, k)`.

Checks: K4 against K1 by finite differences at `|k| = 1e-3` along 50 directions; the zero set on a `48^3` grid.

## K7. Task 2: the share of the quarter turn within the beat (added alone, before any number of it)

The forms K1 to K6 with the reads' turns `theta_i` (sum `pi/4` over the beat) placed four ways:
- **SIZE:** `theta_i = (pi/4) w_i / 18` after hop `i` (the lead's arithmetic);
- **STEP:** `theta_i = pi/60` after every hop, the read's strength the same at each hop (`CompoundKeep`'s carrier: one
  `lambda` for all fifteen hops, the hop's size entering only through its turn `w k_a`; "a beat is fifteen steps");
- **END:** `pi/12` after the fifth hop of each frame ("a frame is a travel and then a read", step 4), none between;
- **START:** `pi/12` before the first hop of each frame (KEPT-READ-1's order `W = F2 V2 F1 V1 F0 V0`).
For each: `M` (K4's cosine form with `Theta` the turns before each hop), its values along `x, y, z`, along `n`, its
eigenvalues, its average over the three starts, and `L` over the ten orbits.
