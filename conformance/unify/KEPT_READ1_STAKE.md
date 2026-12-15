# KEPT-READ-1 stake (DRAFT, before review): the dose run's sign on the beat with one reader kept across it

witness: step 3 (`StraightLine.step3_thirds`, the thirds), step 8 (`StraightLine.step8_speeds`; PERIOD-SPEEDS-1, the speeds
of the returning patterns on the frame and on the beat), `NuOrbits.three_orbits` (the third orbit's pair, CPT images),
`CubeWalk.lean` (`beat_three_cells`: three frames in a row with the axes turned), `ReadStack.lean` (`turn_step`,
`kept_three_thirds`, `fresh_two`, `fresh_three_thirds`). Campaign 118. The research lead's word on 2026-12-15: reading (A).

## What this reads, and what it does not

The rows are the frame rows' momenta carried onto the beat (reading (A)). They are not returning patterns of the beat:
the third pair never returns (beat cosine `-(1 + 2 sqrt 2)/4`, `kept_read1/BEAT_ROWS.md`), and the rest row moves at a
third of light's speed there. This line reads whether the dose run's sign (NU-DOSE-1: the walk takes more from the third
pair's member at `k1 = +pi/4`, at a frame's third of the bit, on one frame repeated with a fresh reader each frame) survives
two changes of regime at once: three stacked frames with the axes turned, and one reader kept across the beat. It does not
read the rule on the beat. Two lines printed beside separate the two changes.

**What was already seen.** NU-DOSE-1 (results and amendments 4, 5, 7, 8): on one frame repeated with a fresh reader each
frame, the window `lambda` from `0.0056998` to `0.6242268`; at `lambda = 0.1339746` (a third of the turn) `Delta_3 =
-1.553700760e-6`, WITH. `BEAT_ROWS.md` (`beat_rows.out`): on the beat the `k1 = +pi/4` member moves along the read's line
at `-0.119136`, the `k1 = -pi/4` member at `+0.119136` (band of `arccos` of the beat's cosine); the fast pair at `+-1`. No
read on the beat carrier and no read with a kept reader.

## The carrier

- **The beat.** Frames `r = 0, 1, 2` (`StraightLine.frame r`, the axes turned one place each), frame `b` of the run is frame
  `b mod 3`. Three blocks `B^r_m`, each lane R's density block of frame `r` with the plane across the middle axis
  (`sxr_blockm` at `a = (0, 1, 0)`), `L = 16`, base `k1 = 0`, `n = 64`, exactly as NU-DOSE-1's block with frame `r`'s
  sub-steps.
- **The plane** moves at light's speed along `+x1`: `sigma2_b = 2b mod 2L` at frame `b`, spin axis `n = (1, 0, 1)/2^(1/2)`,
  as NU-DOSE-1.
- **The members**, each the band `e^(-i omega_b)` of the beat matrix `B^2_m B^1_m B^0_m` at its index (the beat's own
  eigenvector at the momentum):

| pair | block `(k0, k2)` | by `k1` | `m` | velocity along the line on the beat |
|---|---|---|---|---|
| third (staked) | `(pi/4, 0)` | `k1 = +pi/4` (the rule's `12 + 6 sqrt 3`) | `2` | `-0.119136` |
| third | `(pi/4, 0)` | `k1 = -pi/4` | `30` | `+0.119136` |
| first (control) | `(0, 0)` | `k1 = +pi/8` (`g = 0`) | `1` | `+1` |
| first | `(0, 0)` | `k1 = -pi/8` (the lightest) | `31` | `-1` |

**Naming, both ways, printed both ways.** By the sign of `k1` ("with" is `k1 > 0`) and by the direction each moves on the
beat ("with" is velocity `> 0`); for the third pair the two namings are opposite. **The staked branch is stated by `k1`.**
Under reading (A) the rule's masses attach to the momenta (`k1 = +pi/4` carries `12 + 6 sqrt 3` on the record), and the
dose run's sign was stated by `k1`; the question is whether the take still favours that momentum. The naming by the beat's
direction is printed beside.

## The reader: one reader kept across the beat

A reader bit starts in `|0>` at the beat's start. At each frame `r` of the beat the read is the record's dilation of
channel A (`ReadWidth`; `NU_DOSE1_STAKE.md`, C1's Kraus operators): `U = exp(-i theta A_r (x) sigma_x)`, `A_r = P_on(r) s_n`
(`P_on(r)` the plane's sites at frame `r`), `theta = pi/12`, then frame `r`. Three such turns make the quarter turn, one
bit whole at the beat (`ReadStack.kept_three_thirds`). At the beat's end the reader leaves with its record and the next
beat starts with a fresh reader in `|0>`.

**Its exact form on the kernel: the even mixture of two walks.** Every coupling is through `sigma_x`, so the reader's
`sigma_x` basis `|+>`, `|->` is kept through the beat, and `|0> = (|+> + |->)/2^(1/2)`. On `|+->` the frame-`r` read is the
walker's unitary `V^r_+- = P_off + P_on e^(-+ i theta s_n) = K0 -+ i K1` (with `K0 = P_off + cos theta P_on`,
`K1 = sin theta P_on s_n`, channel A at `2p = sin^2 theta`). Tracing the reader at the beat's end (`<+|-> = 0`) gives
`rho -> (1/2) (W_+ rho W_+^dag + W_- rho W_-^dag)`, `W_+- = F2 V^2_+- F1 V^1_+- F0 V^0_+-`. That is the right form: exact,
not a model. A fresh reader each frame is instead the average over all eight sign strings, frame by frame
`(1/2)(V_+ rho V_+^dag + V_- rho V_-^dag) = K0 rho K0^dag + K1 rho K1^dag`, which is channel A (`sxr_read`) at
`2p = sin^2 theta` (`h = -ln (1 - sin^2 theta)`, `lambda = 1 - cos (pi/6) = 0.1339746`).

## Definitions fixed before any run

- `T = 171` beats (513 frames). `F(t)`: the fidelity with the start after `t` beats (at the beat's end, after the mixture).
  `G`: minus the least-squares slope of `ln F(t)` over `t = 22 .. 171` beats (frames 66 to 513), a rate per beat.
- `Delta_3K = G(k1 = -pi/4) - G(k1 = +pi/4)` on the beat with the kept reader. `Delta_1K = G(m = 31) - G(m = 1)`.
- **Bar, derived.** Each beat is, on each branch, three reads and three frames (`3 n eps` a beat on NU-DOSE-1's count of
  `n eps` a frame), and the mixture one addition; rounding moves `ln F(t)` by at most `3 n eps t / F_min` after `t` beats;
  the slope over beats 22 to 171 moves by at most `1.930086` times the per-beat bound
  (`sum |t - tbar| t / sum (t - tbar)^2` over that window). `z_G = 1.930086 x 3 n eps / F_min`, `n = 64`, `eps = 2^-52`,
  `F_min` the smaller of the pair's two least `F` over beats 1 to 171; a point with `F_min < 0.25` is refused. At
  `F_min = 0.5`, `2 z_G = 3.2914e-13`.

## The staked line, M3K (exactly one branch fires)

- **NOT-READ:** a gate red, a replay differing, `F_min < 0.25` on the third pair, or the two reads of the stage differing
  in a byte.
- **WITH:** none of those, and `Delta_3K < -2 z_G`: the kept reader on the beat takes more from the `k1 = +pi/4` member;
  the dose run's sign survives both changes.
- **AGAINST:** none of those, and `Delta_3K > 2 z_G`.
- **TIE:** none of those, and `|Delta_3K| <= 2 z_G`.

**Control, C1K.** The first pair on the beat with the kept reader: `Delta_1K > 2 z_G1` (`F_min` of the first pair), the
member at `k1 = -pi/8` taken more, as C1 on the frame at every strength read. C1K fails otherwise; a failing control is
reported beside the branch and voids no branch.

**Beside, deciding nothing, each with its bar:** (i) the beat with a fresh reader each frame (the stacked frames alone);
(ii) one frame repeated (frame 0 three times a beat) with the kept reader (the kept reader alone); (iii) the naming by the
beat's direction for every line; (iv) `Delta` printed also as 64-bit hex.

**Forecast (counts zero).** WITH.

## The instrument and the tier

A fork of lane R's certified WebAssembly kernel (sha256 `6e83934a...`), on NU-DOSE-1's fork (`kernel/e0_blockm.wat`,
`sxr_blockm`), with two new fragments on pages of their own: `sxr_turn(place, sign, theta)`, the density update
`rho -> V rho V^dag` with `V = P_off + P_on e^(-+ i theta s_n)` on the plane at `place`; and `sxr_mixb`, the branch copy
and the even average of two density blocks. The certified `sxr_walk`, `sxr_read`, `sxr_fid` unchanged. The referee is
lane R's Rust `walkr` in kernel mode (`engine/crates/holon-kernel-ref`, BREAK-RANK-ONE-1 amendment 1), extended with the
same two operations in the same order; the fork is bit for bit with it (G-TURN). A Node host and driver on the processor,
each stage one scheduler job; the stage read twice, its logs compared byte for byte (the lines from the scheduler removed).
The instrument is built after this stake freezes.

## Gates, each with its plant (a red gate stops the run; no staked read is taken)

- **G-FORK.** Every function body of the fork other than the new fragments is byte-equal to NU-DOSE-1's fork; NU-DOSE-1's
  G-FORK and G-REF rerun green. Plant: a fork whose `sxr_turn` stores one entry with its sign turned: convicted by G-TURN.
- **G-BEAT (convicts one frame repeated).** The three blocks `B^r_m` at `a = (0, 1, 0)` are each bit-equal to the certified
  `sxr_block`'s at frame `r`'s sub-steps and shifted momenta; the beat matrix at the third pair has cosine
  `-(1 + 2 sqrt 2)/4` within `40 eps`. Plant: the carrier with frame 0 at all three places of the beat: its beat cosine at
  the third pair is `1/2`-derived, not `-(1 + 2 sqrt 2)/4`: convicted.
- **G-TURN.** `sxr_turn` and `sxr_mixb` bit-equal to the Rust referee on 32 drawn density blocks and places. Plant: the
  referee with `theta -> -theta`: convicted.
- **G-KEPT (convicts a reader reset every frame).** With the frames replaced by the identity and the plane held at one
  place, one beat of the kept reader on the member's start equals the closed form
  `(1/2)(e^(-3 i theta S) rho e^(3 i theta S) + e^(3 i theta S) rho e^(-3 i theta S))`, `S = P_on s_n` (three turns as one,
  `ReadStack.turn_step`), within `10 n eps`. Plant: the same with the average taken every frame (a reader reset every
  frame): differs by `sin^2 3 theta - (1 - cos^3 2 theta)/2`-weighted terms: convicted.
- **G-FRESH.** The average over the two signs taken every frame (the fresh reader) equals channel A, `sxr_read` at
  `h = -ln (1 - sin^2 (pi/12))`, within `10 n eps` per frame over 513 frames on one frame repeated; and NU-DOSE-1
  amendment 8's `Delta_3 = -1.553700760e-6` is reproduced within its bar `2 z_G = 8.9978e-14`. Plant: `theta = pi/6`:
  convicted.
- **G-MODE.** Each member's start is an eigenvector of its beat matrix within `64 eps`. Plant: the frame's band in place
  of the beat's at the third pair: convicted.
- **G-RANGE.** Every staked series has `F(t) >= 0.25` over beats 1 to 171. Plant: `theta = pi/4`: convicted.
- **G-ZERO.** At `theta = 0` every member's `F(t) = 1` within `3 n eps T` over 171 beats. Plant: `theta = pi/12`: convicted.

Nothing is run before the freeze.

## Prior art

As NU-DOSE-1. The dilation of a dephasing channel into a coupling with an ancilla and the mixture of two unitaries it
gives for a kept ancilla is standard (Nielsen and Chuang, chapter 8, operator-sum and environment representations), a
convergent finding; `PRIOR_ART.md` is read for it before any page calls it new.
