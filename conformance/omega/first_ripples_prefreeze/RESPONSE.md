# Response to the review of the FIRST-RIPPLES note and SURVEY-RIPPLES

Review: `REVIEW.md` beside this file (B 3, M 6, S 5, N 1). Answered 2026-12-14 item by item from the research lead
session's list, in one pass, with the landing of the tilt as derived on the research lead's word of 2026-12-14.

- **B1, applied.** "From the cell's length alone" is gone from the note and the survey (2b, 4). Both now read: the count
  of scales between the first frame's cell and the pivot, `ln K1 = 62.41 = 60.505 + 1.906`, which the record gives from
  `k*/T` (today's temperature and the pivot) and the first frame's temperature per cell. The regime states that the
  pivot `0.05` per Mpc is where Planck quotes the tilt, and gives `n_s(k)` at `0.2`, `0.05`, `0.002` and `1e-4` per Mpc.
- **B2, answered by the ruling.** The research lead ruled on 2026-12-14 that the tilt lands as derived from the whole.
  The rule is now named once, as its own sentence: the whole on the ladder, in which a tier-`j` outcome shifts its
  block's curvature by `u` at each of the `j` nested scales the block holds. In Lean it is a named definition,
  `RipplesTilt.wholeOnLadder`, and the theorems say "under the whole on the ladder". The note's "Ruled" section quotes
  both rulings, 2026-12-13 (the principle) and 2026-12-14 (its reading on the ladder lands as derived). "States",
  "Owes" and survey 2b and 4 agree: the tilt is derived from the whole, the size is owed. No sentence says the ruling
  of the 13th states the ladder rule in its own words.
- **B3, applied.** The local template is dropped as a bound. The one-point cumulants are the result: `S_3 = -651` and
  `S_4 = -2.2e7` at `p_5`, under the whole (M5). At `p_5` a one-read ladder is of order `3.3` sigma from Planck's
  equilateral bound at one-point level. Removed: `M >= 346`, `u <= 9.1e-8` and "every `p` in the forced range is
  excluded". Under the whole the weights are a half each and the third cumulant is zero, stated as the frame's
  statement, with the trispectrum as the read owed. `M u^2` stays, now `2.858e-12` at `q = 1/4`.
- **M1, applied.** The note and the survey say once that four rules were read and that the measured tilt asks
  `p = 2.19 +- 0.26` (`2.25 +- 0.27` under W-SHARP). The `56.98` line is dropped.
- **M2, applied and paid.**
  - The convention and its band are stated.
  - The window fixes the convention: the period-averaged spectrum goes as `(N + mu)^2 + v` (`RipplesTilt.window_tilt`).
  - W-SHARP's mean of `ln x` is a closed form, `mu = int (exp(-t) - phi(t)^3)/(2t) dt = 1.6255` with `phi` in closed
    form, and `v = 1.17`. Referee test: `w_sharp_centroid_in_ln_x`.
  - So the rule gives one number: `n_s = 0.96877` under W-SHARP (`window_ns`), `0.92` sigma. W-ROOT's `0.9696` is
    printed beside it.
- **M3, applied.** The eighteen-kernel product is committed as referee tests in `holon-closure`
  (`tests/ripples_channel.rs`): the kernels rebuild `frame_matrix` at three momenta, the frame channel is
  `diag(1, -1/2, -1/4, +1/4)`, and the beat's is `1/32` on every axis. All three tests are green, run through
  grace-sched. Survey 2b carries the line on conditioning (data processing).
- **M4, applied.** Mukhanov and Chibisov (JETP Lett. 33, 532 (1981)) are credited by name as the match in form.
  Starobinsky 1980 is credited as the `R^2` model. Mukhanov 1303.3925 is quoted as its `alpha = 2` with `N + 1`. Roest
  stays as he was. Ahmed, Dodelson, Greene and Sorkin are credited for a fluctuation of Lambda. McFadden and Skenderis,
  Afshordi and others, and Magueijo, Smolin and Contaldi are named as the nearest relatives in kind.
- **M5, applied.** Gaussianity is now worked under the rule the note states, with `j` from `56.8` to `62.8`.
- **M6, applied.** RIPPLES-2 stays frozen. The note names the runs opened, each once, in "Owes": (a) the bispectrum
  and trispectrum on line L's carrier, with the sign of `u` staked; (b) `M` reads per block. The third run the review
  asked for, the whole on the ladder on the walk, is answered in Lean instead: the closed group keeps its record with
  eigenvalue one at every beat, so the `j` shifts add (`RipplesGroup.lean`, `8a4f9e83`).
- **B2, the strongest objection (the walker gives CHAIN), answered.** The lone walker gives CHAIN, and the spine's object
  is the closed group. `RipplesGroup.lean` proves that the group keeps its record whole at every beat, so the whole on
  the ladder is the group's.
- **S1, applied.** Moot under B3: the survey no longer prints `346` or `350`.
- **S2, applied.** The survey and the note give `n_s(k)` across the sky's scales.
- **S3, applied.** Cumulants are given as magnitudes only; the sign of `u` is a staked read.
- **S4, applied.** Survey section 1 carries one clause: a conserved density's power falls as `k^4` outside the
  horizon, so the bath's number is smaller still.
- **S5, applied.** The sky's floor is `r` below `1e-6`, from the second-order tensors of a scalar ladder of amplitude
  `A_s`. It is stated beside the first frame's own `4.8e-73`.
- **N1, applied.** The large-`N` tilt with no primordial tensors is a test that LiteBIRD and CMB-S4 read. The
  Starobinsky class gives `0.9600` to `0.9667` with `r = 0.0048` to `0.0033`; the rule gives `0.9688` with `r` below
  `1e-6`.
