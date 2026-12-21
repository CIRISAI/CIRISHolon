KEY-BEAT-1, review of draft 1, lens bars, a reader on model family opus who had not seen the plan

Read in full: `conformance/omega/KEY_BEAT1_STAKE.md` (598 lines, draft 1 at commit c139480d9) and `PROCESS.md` (163 lines). Checked where cited: `lean/CIRISHolon/StraightLine.lean` lines 130 to 189 and 410 to 484 (the frames at 156 to 159, the beat at 162); `engine/kernel/SPEC_GOLDWORM.md:273` (`x[i] = wte[b * 192 + i] + wpe[p * 192 + i]`, `STATES[0] = x`); `conformance/gravity/MISFITS.md` lines 13, 23, 52, 53, 59, 73 and 77; RATCHET's `experiments/kindscope/PREREG_VOCAB1.md` lines 19 to 21 and 26 (the same outer_val; its pure-ASCII stories kept, char = byte). Tools: `python3 -B Audit/prereg_audit.py conformance/omega/KEY_BEAT1_STAKE.md` printed a note that 78 of 110 registered misfits have no contact keyword and cannot be caught by the audit (M-BAR-FROM-THE-READ, M-BOUND-HYPOTHESIS-UNMET, M-CONTROL-CANNOT-FAIL, M-NULL-MISSTAKE and M-SPREAD-OF-A-DETERMINISTIC-SERIES among them), then `ADMITTED KEY_BEAT1_STAKE.md`, exit 0; `python3 -B Audit/prereview_check.py conformance/omega/KEY_BEAT1_STAKE.md` printed `PASSED KEY_BEAT1_STAKE.md (its own arithmetic is consistent; this is not a review)`, seven branch notes (4, 4, 20, 4, 48, 4 and 24 outcomes over 2, 2, 3, 2, 4, 2 and 3 readings, each "the outcome space is the draft's own declaration and was not checked against its prose"), and a note that six numbers with a unit (15 GB, 1.80 GB, 0.50 GB, 0.85 GB, 1.80 GB, 10.5 GB) sit in a paragraph naming no existing file and outside a numbers block, refused only under `--strict-numbers`; exit 0. The numerical checks below ran in `/tmp/kb_review_bars/` on synthetic matrices, synthetic text and draws only, with seeds and sizes of my own (seeds 3, 11, 23, 31, 41, 77, 606, 4242, 5150, 8080; D = 48 as 16 blocks of three axes and D = 96; 256 windows a quarter, the stake's 5.3 pairs per dimension; O(n) for n = 2 to 9); the rest is arithmetic on the stake's own numbers. No engine was run, nothing was timed, no staked quantity was computed.

## Holes, in order of weight

### H1. Every key with write 0 on its x side is singular and refused by the stake's own rule, so G11, G12's schedule carriers, D_0 and write 0's confound have no keys (BLOCKS)

Where: `KEY_BEAT1_STAKE.md:259-261` and `:302-303` (write 0's own answer as a confound), `:272-276` (ORDER's write-0 key and the depth key from write 0), `:280` (RETURN at each write), `:286-288` (DEPTH, shares over w = 0..7), `:291` (position 0 left out), `:335` (refusal at `lambda_min / lambda_max < 2^-40`), `:384-385` (G10, 0 refusals), `:388-390` (G11), `:401-404` (G12's carriers on V6D's write 0), `:418` (G15 at write 0), `:459` (K3); `engine/kernel/SPEC_GOLDWORM.md:273`; RATCHET `PREREG_VOCAB1.md:20-21`.

What: Write 0 is `wte[b] + wpe[t]` (stake line 260; spec line 273). Centred per position over a quarter's windows, the x side of a write-0 position key is `wte[b_(t,j)] - mean_j wte[b_(t,j)]`, one vector per distinct byte at position t, so its rank is at most the number of distinct bytes at t in that quarter, less one, and `M` and `S = M^T M` share the bound. A full-rank key of order 192 needs 193 distinct byte values at position t in each quarter of 1,024 windows. ASCII holds 128 values, printable ASCII with newline and tab 97, and RATCHET's VOCAB-1 keeps this same outer_val's pure-ASCII stories and reads char = byte (PREREG_VOCAB1.md lines 20, 21 and 26). So `lambda_min = 0` to rounding and line 335 refuses every write-0 key. A synthetic stand-in (40 symbols embedded in D = 48, 256 windows, seed 77) gives rank 39 and `lambda_min / lambda_max = -8.8e-17`, against `2^-40 = 9.1e-13`. Pooling over positions (ORDER's and RETURN's write-0 keys, the depth key D_0) keeps every x inside the span of the byte rows the text uses, below 192. G12's carriers `x'_t = G_t x_t` give `M' = G_(t+1) M G_t^T`, the same rank. So G11 has no keys; the four schedule carriers have no keys, G12 is red and K3 makes every rule GATE-RED; the confound of lines 260 and 303 is undefined; DEPTH lacks D_0; G15 lacks write 0; G10's "0 refusals" fails. The stake's own reason for leaving position 0 out at writes 1 to 12 (line 291, "its state is a function of one byte") holds at every position of write 0. No line says what a refused key does to the rule that reads it.

Fix: Add to section 6: "Write 0 enters no key: centred per position its states span at most the distinct bytes there less one, below 192, and section 7 refuses them." Read write 0's confound as POSITION's list with TEXT's list, which read its two parts directly in run 0 (lines 260 and 303). Remove G11 (no write from 1 on is known to be stationary) or rebuild it on synthetic states at a read write's measured key noise with one key at every t. Put G12's four schedule carriers on synthetic states at each read write's measured key noise (H2, H4). DEPTH over D_1 to D_11, shares over w = 1..7 (6 of 7 meets 0.8), `z_D` recounted to 42 tests (3.4938). ORDER and RETURN without write 0's keys and D_0: 713 and 372 comparisons. G15 at writes 1, 6 and 12. Add: "a refused key turns the rule that reads it GATE-RED, the key named."

### H2. CHAIN's chi is biased by fit noise: a chain that holds reads CHAIN-BREAKS at moderate noise, and the reversed plant reads no break at high noise (BLOCKS)

Where: `KEY_BEAT1_STAKE.md:309-314` (chi, mu, `s_C`, `B_w`, CHAIN-HOLDS when some write of W has `B_w = 0`), `:316-318` (JOINT's BEAT-HELD and BEAT-SPLIT), `:61` (CHAIN expected CHAIN-BREAKS), `:394-401` (G12's only CHAIN cases, synthetic states at noise `2^-8`), `:569-570` (S-CHAIN).

What: For orthogonal `A`, `B`, `m(A, B) = ||A - B||_F^2 / (2D)`. With the four quarters independent and alike, `E chi_t = ||E C_t - E K_t||_F^2 / (2D)` exactly. When the chain holds (`K` equals the composed chain in the population), `E C` (a product of 15 fits at lag 1) and `E K` (one fit at lag 15, whose cross-covariance carries the fifteenth power of one step's correlation) shrink toward zero by different factors, so `E chi > 0`, growing with the noise until both shrink to nothing; the unit `s_C` comes from mu, which carries K's noise alone. Synthetic check (D = 48, 256 windows a quarter, `x_(t+1) = c R_t x_t + (1 - c^2)^(1/2) e_t` with `R_t` Lean's beat at full amplitude, so the lag-15 population key equals the composed chain exactly; bars from my own counts at family 0.01; seed 11, 64 positions): BEAT in order reads `B = 0` of 64 at c = 1, 0.98 and 0.95, then 64 of 64 at c = 0.9 (position keys' cross-quarter `m` 0.024, median chi 0.0995 against a bar of 0.0508) and at c = 0.8, then 2 of 64 at c = 0.6 and 0 at c = 0.4. Seed 23, 45 positions: in order 0, 0, 45, 45, 0, 0, 0 breaks at c = 1, 0.95, 0.9, 0.8, 0.6, 0.4, 0.2; reversed (P12-chain) 45, 45, 45, 45, 0, 0, 0. Made-up outcome one: v6's position keys carry the noise of c = 0.85 and hold the chain exactly; CHAIN reads CHAIN-BREAKS and a MIRROR-15 write reads BEAT-SPLIT in JOINT. Made-up outcome two: v6's keys carry the noise of c = 0.6 and hold no chain, as the reversed composition holds none; some write has `B_w = 0` and CHAIN reads CHAIN-HOLDS, against the expected CHAIN-BREAKS of line 61. G12 runs CHAIN only at noise `2^-8`, the one regime where both cases come out right.

Fix: Run BEAT in order and P12-chain at each read write's own key noise (G12's synthetic states with `x_(t+1) = c R_t x_t + (1 - c^2)^(1/2) e_t`, c set so that the median over t of `m(R_t^q, R_t^(q+1))` equals that write's, printed after the states are written and before any rule is applied), and add: "a write where the in-order chain shows a break or the reversed chain shows none is VOID for CHAIN and JOINT, named." Take the unit from a null that carries C's noise as well as K's (`avg_q [ m(C^q, C^(q+2)) - m(C^q, C^(q+1)) ]` beside mu), or replace chi by a statistic whose expectation is zero when the chain holds at every noise.

### H3. G6 cannot convict P6b, so by the plant rule G6 is red and K2 turns every rule GATE-RED (BLOCKS)

Where: `KEY_BEAT1_STAKE.md:370-373` (G6), `:346-349` (a plant the gate does not convict turns it red), `:228-231` (CAL-1's windows), `:356-358` (G2's read log, run 0), `:458` (K2), `:575-577` (S-RANGE).

What: Only CAL-1's first block is clamped: its last target is 17,764,705 + 13 x 15 = 17,764,900, its window would start at 17,764,645; block 1's starts at 17,765,109 - 256 = 17,764,853, inside outer_val. Removing the clamp changes the context of 16 of 129,429 targets and nothing G6 counts: 129,429 positions, first 17,764,705 and last 19,447,269 stay EXACT. To move the score past the band of 1e-3, the 16 targets need a mean change of 1e-3 x 129,429 / 16 = 8.09 bits each, eight times the score itself (1.007 bits a byte), and their clamped contexts already run 8 to 203 bytes. P6b passes G6; the plant FAILS; G6 is red; K2 makes every rule GATE-RED. The pre-review block convicts P6b on "bytes read below outer_val's start" (S-RANGE, lands 52), a count G6's text never takes; G2 reads the read log of run 0, before `cal_score.mjs` runs.

Fix: Add to G6: "`cal_score.mjs`'s read log holds no byte below 17,764,697 and none at or above 19,447,282, the count printed, EXACT; P6b lands at 52."

### H4. No detection floor is staked for SCHEDULE, and the BLIND guard sits at a different noise, so NO-PERIOD and K5 cover beats the protocol cannot see (fix first)

Where: `KEY_BEAT1_STAKE.md:286-288` (DEPTH, the guard), `:302-307` (SCHEDULE's words, BLIND), `:320-322` (absence words), `:394-407` (G12: synthetic noise `2^-8`, carriers at full amplitude, return carriers at 1,024 times the state rms), `:461-463` (K5); `MISFITS.md:53` (M-FLOOR-UNSTAKED).

What: Synthetic check (as H2, BEAT with every angle scaled by `alpha`, seed 31): MIRROR-15 at c = 0.95 down to `alpha = 0.06`; at c = 0.8 for `alpha >= 0.12`, NO-PERIOD at 0.06; at c = 0.6 for `alpha >= 0.25`, NO-PERIOD at 0.12 and 0.06. SYN-MOVED reads PERIOD-15 wherever BEAT reads MIRROR-15 and NO-PERIOD below the same floor. Near the floor BEAT's largest share below 15 rises to 0.776 (c = 0.8, `alpha = 0.12`), 0.024 under the bar. SCHEDULE has a floor that rises with the fit noise, and no control in the stake sits at the noise a fitted v6 key carries: G12's synthetic states carry `2^-8`, its return carriers swamp the state 1,024 to 1, its schedule carriers are refused (H1). The guard against blindness is DEPTH, but `D_w` carries no position index (12 keys a quarter), so each depth key is fitted on up to 256 x 1,024 pairs, 256 times a position key's 1,024. Made-up outcome: v6's position keys hold the beat at `alpha = 0.1` with the noise of c = 0.6 and its depth keys alternate. SCHEDULE reads NO-PERIOD at every write, DEPTH reads DEPTH-2 on keys with up to 1/256 of the noise variance, the line reads NO-PERIOD rather than BLIND, JOINT NO-BEAT, and K5 kills the fifteen-step key "on this protocol" with no floor named. M-FLOOR-UNSTAKED asks a measured floor for every quantity a clause reads.

Fix: Run BEAT, SYN-MOVED and SYN-13 at each read write's measured key noise (as H2's fix) and at `alpha = 1, 1/2, 1/4, 1/8, 1/16`; print the least `alpha` at which BEAT reads MIRROR-15 as that write's floor; make BLIND "the noise-matched BEAT at `alpha = 1` reads other than MIRROR-15 at every write"; have NO-PERIOD, NO-BEAT and K5 name the floor.

### H5. The eigen route errs as kappa^2 u, while G10's comb and G15's tolerances assume R orthogonal to working precision; both turn red on a correct instrument inside the admitted range (fix first)

Where: `KEY_BEAT1_STAKE.md:332-338` (`S = M^T M`, refusal at `2^-40`, phases by `acos`), `:384-387` (G10's comb within 1e-8), `:418-421` (G15: `8 D u kappa`, `8 p D^2 u kappa`, `16 D u kappa`).

What: Forming `S = M^T M` squares the condition number, so `R = M V diag(lambda^-1/2) V^T` carries an error and an orthogonality defect of order `kappa^2 u`; the refusal admits `kappa` up to `2^20 = 1.05e6`, where `kappa^2 u = 2^-13 = 1.2e-4`. Synthetic check (cyclic Jacobi in Rutishauser's form against an SVD; D = 48 and 96; seeds 5150 and 4242): the exit test is met in 9 to 14 sweeps; at D = 48, `max |R_eig - R_svd|` is 2.2e-12, 1.2e-10, 3.2e-8 and 1.6e-6 at `kappa` = 1e3, 1e4, 1e5, 1e6, against `8 D u kappa` = 4.3e-11, 4.3e-10, 4.3e-9, 4.3e-8: red from `kappa = 1e5`; at D = 96, 9.5e-9 against 8.5e-9 at `kappa = 1e5`. The comb `|tr R^32 - sum_j cos(32 theta_j)|` by the eigen route is 1.5e-9, 2.4e-8, 1.2e-5 and 1.0e-3 at `kappa` = 1e3 to 1e6 (D = 48), against G10's 1e-8: red from `kappa = 1e4`. The distance `d`: `acos` is ill-conditioned at `cos theta = +-1`, so a phase at 0 or pi comes out within about `u^(1/2)` (2e-8 to 7e-8 measured on exact `+-1` eigenvalues); every key of even D with `det R = -1` has eigenvalues +1 and -1, and `|d_Jacobi - d_LAPACK|` reached 4.7e-11 against `16 D u kappa = 1.7e-13` at `kappa = 1` (D = 96). The stake allows reflections, so G15's distance test fails on det -1 keys of a correct instrument.

Fix: Fit `R` by a one-sided Jacobi SVD of `M` (error of order `kappa u`), or follow the eigen route with one polar Newton step `R <- (R + R^-T) / 2` and print `||R^T R - I||`; take the comb's bar as `p^2 D^2 eps_64 + p D ||R^T R - I||`; take phases by `atan2` on the 2 x 2 blocks of the real Schur form, or derive d's tolerance from the `u^(1/2)` conditioning of `acos`; set the refusal at the `kappa` where the derived tolerances still convict P9, P10b and P15.

### H6. The twin cannot fail: its key has expectation zero on every input, so "a 15 answer needs its twin to read none" convicts nothing (fix first)

Where: `KEY_BEAT1_STAKE.md:220-222` (the twin), `:249-250`, `:274` (ORDER), `:281-282` (RETURN's twin `h`), `:304` (SCHEDULE); `MISFITS.md:73` (M-CONTROL-CANNOT-FAIL).

What: The twin pairs x from window j with y from window j + 2048, two quarters and many stories away, so its cross-covariance has expectation zero for every input and its keys are polar factors of noise, unrelated from one position to the next. Its delta, nu and `h` carry no structure in t: it reads `P_w = 1` and never returns, whatever the model holds. Synthetic check (seed 77): a schedule whose keys read `P_w = 15` (`S(1) = 0.00`, `S(15) = 1.00`, cross-quarter `m` 0.024) has a twin reading `P_w = 1` (`S(1) = 1.00`, cross-quarter `m` 1.006). M-CONTROL-CANNOT-FAIL asks the freeze to name the outcome that counts as the control failing and to show it reachable on the input; no input makes the twin read 15.

Fix: Name the twin's failing outcome (the twin reads a 15) and show it reachable: a plant, a copy of `kb_reads.mjs` that adds a term in `t mod 15` to every delta, under which the twin must read `P_w = 15`. Or replace the twin by a null that keeps each position's key and breaks the order of positions (keys re-indexed by a fixed permutation of t), with the same plant.

### H7. The unit `s_w = 1.4826 median |nu|` measures 2^(1/2) times the null spread of delta, so SCHEDULE's bars sit at z = 7.52, not 5.31 (fix first)

Where: `KEY_BEAT1_STAKE.md:252-254` (family level 0.01), `:293-300` (delta, nu, `s_w`, eps, `nu^e`, `s^e_w`), `:311-312` (mu, `s_C`).

What: Write `N_q` for quarter q's fit noise. Under equality the norm terms cancel: `delta = -sum_q <N_q, N'_(q+2)> / (4D) + (sum_q <N_q, N_(q+1)> + sum_q <N'_q, N'_(q+1)>) / (8D)`, variance `3v / (8 D^2)`; `nu = -(<N_0, N_2> + <N_1, N_3>) / (2D) + sum_q <N_q, N_(q+1)> / (4D)`, variance `3v / (4 D^2)`. So `sd(delta) / sd(nu) = 2^(-1/2) = 0.707`; my synthetic runs (seed 41) give 0.723, 0.715 and 0.790 at c = 0.9, 0.6 and 0.4. The bar `z_S s_w` is then 5.3149 x 2^(1/2) = 7.52 null sd of delta: a tail of 2.8e-14 a test and 5.3e-9 over 187,380 tests, not 0.01; the local-minimum bar `2 z_S s_w` sits likewise. It raises H4's floor. CHAIN's unit has the same form on K alone, while chi also carries C's noise (H2).

Fix: Write `s_w = 1.4826 median_t |nu_t| / 2^(1/2)` and `s^e_w` likewise, with the variance algebra above in section 6, or keep the unit and state the level the bars give.

### H8. DEPTH's unit is a median of 8 or 12 values, which puts its family level at 0.03 to 0.18, not 0.01 (fix first)

Where: `KEY_BEAT1_STAKE.md:254` (`z_D = 3.5293`, 48 tests), `:286-288` ("unit from `nu` over `w`").

What: A median-absolute unit from n values has a relative spread near `1.17 / n^(1/2)`, 0.41 at n = 8, and the tail beyond `z_D s` averaged over that spread exceeds the tail at the true unit. Synthetic check (200,000 draws, seed 606), the union bound over 48 tests averaged over the unit's spread: 0.181 at n = 8 and 0.146 at n = 12 when `sd(delta) = sd(nu)` as the stake assumes, 0.055 and 0.033 at H7's ratio; the unit falls below 0.6 of the true sd in 11.2 % (n = 8) and 7.6 % (n = 12) of draws. "Over w" does not say w = 0..7 or 0..11, and the depth keys alternate attention and MLP writes whose noise differs, so one unit over w misstates each.

Fix: Stake the quantile for an estimated unit: simulate the largest of the 48 ratios `delta / s` with `s` the median unit of n values, n stated (8 or 12), and set `z_D` at its 0.99 point; state the range of w; or take each depth key's unit from its 16 group fits, which ORDER fits already.

### H9. TEXT's `SE_k` is binomial and ignores dependence between pairs and between windows, so TEXT over-lists and feeds CONFOUNDED (fix first)

Where: `KEY_BEAT1_STAKE.md:268-270` (`A(k)`, `SE_k`, bar 3.4119), `:259-260` (TEXT's list as a confound of ORDER and RETURN), `:477-478` (a small byte-agreement peak at 15 on outer_val).

What: `SE_k` treats the 4,096 x (256 - k) pairs as independent. Pairs inside a window share bytes and words, and windows 410 bytes apart sit in the same story. On synthetic Zipf word text (2,048 windows of 128 bytes, 300 replicates, seeds 8080 and 1000 + r) the replicate sd of `A(k) - A(k + 1)` over `SE_k` is 1.18, 1.07, 1.28, 1.19, 1.21, 1.24, 1.42 and 1.30 at k = 2, 4, ..., 16. At a ratio of 1.3 the bar `3.4119 SE_k` is 2.62 true sd: a false listing at most 4.3e-3 a lag and 0.13 over 31 lags (0.25 at 1.42), against 0.01. Each false listing p turns an ORDER or RETURN answer at p into CONFOUNDED(p).

Fix: Take the SE from the spread of the statistic over the 16 groups (its sd over 16^(1/2)) with the Student t quantile at 15 degrees of freedom: 4.2896 at family 0.01 over 31 lags.

### H10. G10's plant P10a is convicted by the 64-sweep throw, not by a refused reconstruction, so G10's text reads the plant as failing (fix first)

Where: `KEY_BEAT1_STAKE.md:332-334` (the throw after 64 sweeps), `:346-348` (a plant not convicted turns the gate red), `:384-387` (G10, P10a).

What: With the sine's sign flipped, the rotated off-diagonal entry is `2 s_pq cos 2 theta` in place of 0; it grows whenever `cos 2 theta > 1/2`, the sweeps never meet the exit test, and the solver throws; no decomposition exists to refuse. Synthetic check (12 x 12 positive definite, seed 3): no convergence in 64 sweeps, off-diagonal norm 0.40 of `||S||_F` at exit. G10's words, "G10 fails if no reconstruction is refused", are then met literally, and by lines 346 to 348 the gate turns red.

Fix: "G10 fails if under P10a the solver returns any decomposition (a throw convicts)"; or flip the sine in V's update only, so S converges, `V Lambda V^T` misses S, and the reconstruction test refuses it.

### H11. The Haar bound's hypothesis is the Haar law, which no read constructs; 0.0062 and 0.0032 are a Haar key's families, and the event |tr R| > 12 is left out (fix first)

Where: `KEY_BEAT1_STAKE.md:128-130` ("a theorem whose hypothesis the reads construct"), `:242-245`, `:254-256`; `MISFITS.md:59` (M-BOUND-HYPOTHESIS-UNMET, its clause of 2026-11-29: a theorem cited as instantiated whose hypothesis the experiment never constructs).

What: `E (tr g^p - eta_p)^4 = 3 p^2` holds for g Haar on O(D). The reads construct the order condition (`4p <= D - 1`) and no fitted key is Haar, so "family at most 0.0062" and "0.0032" are the chance that a Haar key returns, not the false-return level of ORDER or RETURN on fitted keys. The bound also conditions on `|tr R| <= 12` and leaves out `P(|tr R| > 12)`: by the fourth moment alone 1.45e-4 a key (3.6e-3 over 25 keys, beside 0.0062); by the sixteenth moment, exact at order 16 <= 191, 1.1e-11. Without the condition a return needs only `tr R^p >= D / 2`, and 775 x 3 x 32^2 / 95^4 = 0.029.

Fix: Write: "The Haar reference bounds what a key with no structure would do; the reads construct its order condition, not its law. 0.0062 and 0.0032 are a Haar key's families, with `P(|tr R| > 12) <= 1.1e-11` (sixteenth moment) added. On fitted keys a false return is held by the 17 fits."

### H12. The half-step rule's "p is the nearest whole period" holds for one angle; on many angles slow planes decide it (wording)

Where: `KEY_BEAT1_STAKE.md:240-242`; G13 at `:408-411`.

What: `def(p) / def(1) = sum_j w_j (1 - cos p theta_j) / (1 - cos theta_j)` with `w_j` proportional to `1 - cos theta_j`, so a slow plane weighs `theta^2` at p = 1 and grows as `p^2 theta^2`. Keys of 96 planes: 89 at 24 degrees with 7 at 0.05 rad read 15 (ratio 0.244); 88 with 8 read 0 (ratio 0.282 at 15); 91 at 72 degrees with 5 at 50 degrees read 5, though those five planes stand at 250 degrees after 5 steps. G13's mixture (120 and 72 degrees) holds no slow plane.

Fix: Restate: "for several angles the rule compares the `(1 - cos theta)`-weighted mean of the planes' ratios with 1/4." Add to G13: 88 planes at 24 degrees with 8 at 0.05 rad read 0; 89 with 7 read 15; 91 at 72 degrees with 5 at 50 degrees read 5.

### H13. Three words name the wrong quantity or none (wording)

Where: `KEY_BEAT1_STAKE.md:374-376` (G7's `d(K, PE)`), `:248-249` and `:293-294` ("unbiased under equality"), `:252-253` and `:296-298` (7,821; the last t of a share).

What: (a) G7's "largest logit distance `d(K, PE)`" reuses `d`, section 6's eigenphase distance, for a logit distance never defined (largest absolute difference, per window, root mean square). (b) `E delta = ||E R_t - E R_(t+p)||_F^2 / (2D)` over fitted keys: zero when the expected fits are equal, which needs equal true keys and an equal noise law at t and t + p, and early positions have shorter contexts. (c) 7,821 = sum over p = 1..33 of (254 - p) counts 221 unequal tests at p = 33 that no rule takes (`P_w` stops at 32); the 7,600 taken give 184,728 tests and `z_S = 5.3123` against 5.3149. The local-minimum clause at t = 254 - p needs `delta_t(p + 1)`, which does not exist, and the share's rule for that t is unstated.

Fix: (a) Define G7's distance and give it its own symbol. (b) Write "unbiased when the expected fits are equal". (c) Count 7,600, or say 7,821 includes p = 33; state `repeat(t, p)` at t = 254 - p.

## What holds

- The six quantiles match one-sided normal quantiles at family 0.01 to four places: 5.3149 (187,380), 4.4954 (2,880), 3.9473 (253), 3.5293 (48), 3.4119 (31), 3.4205 (32); 7,316, 478, 240, 253 and 48 recount from the rules.
- Haar arithmetic: a return needs `tr R^p >= 3D/4 + tr R / 4`, so with `|tr R| <= 12` it needs `tr R^p - eta_p >= 140`; `3 x 32^2 / 140^4 = 8.0e-6`; 775 and 403 times it give 0.0062 and 0.0032; any return gives `z >= 95 / 32^(1/2) = 16.79` at p = 32.
- The moment range: exact integration by Weyl's formula on O(n), n = 2 to 9, gives `E (tr g^p - eta_p)^2 = p` and `E (tr g^p - eta_p)^4 = 3 p^2` exactly whenever `4p <= 2n`; the stake's `4p <= D - 1` lies inside.
- G8's spreads, `(p / 4000)^(1/2)` for the mean and `p (2 / 3999)^(1/2)` for the variance, are exact for p <= 8.
- The half-step inequality for one angle is true (`1 - cos(phi/2) = 2 sin^2(phi/4) >= 2 sin^2(phi/4) cos^2(phi/4)`), and G13's single-angle answers reproduce: 24 and 24.5 degrees 15, 23 degrees 16, 12 degrees 30, 72 degrees 5, 120 degrees 3; S-RET's ratios 0.095 and 0.429 reproduce.
- `m(A, B) = ||A - B||_F^2 / (2D)` for orthogonal A, B: symmetric, zero only at equality, and it sees orientation; `d` is the squared distance of sorted phase vectors on [0, pi] (sorted pairing is the optimal matching) and is basis-free.
- delta and eps: the norm terms cancel and `E delta = ||E R_t - E R_(t+p)||_F^2 / (2D)`, `E nu = 0` exactly when the four quarters are independent and alike; eps obeys the same algebra on phase vectors.
- Quarters are disjoint sets of windows, so a key's four fits are independent; adjacent positions share windows, which correlates the tests and leaves the union bound conservative.
- The eigen route equals `U V^T` for full-rank M, with `det R = -1` passed through as reflections allowed.
- `(R + R^T) / 2` holds each pair's `cos theta` twice and each real eigenvalue once, so `sum_j cos(p theta_j) = tr R^p` for orthogonal R, repeated phases and -1 included.
- G9: `2 sin 24 degrees = 0.8135`; `D^2 eps_64 = 8.2e-12` stands far above the recovery error at the condition number 4,096 Gaussian pairs give.
- G10's reconstruction bars `2^-40` stand far above Jacobi's backward error of order `D u ||S||`; the exit test `2^-52 ||S||_F` is met in 9 to 14 sweeps when the off-diagonal norm is summed directly; `p^2 D^2 eps_64 = 8.4e-9` at p = 32 is the Chebyshev derivative bound for orthogonal R.
- G7's factor of ten points the right way (the instrument's distance under a tenth of the least planted fault); CAL-1's scores put erf against tanh at about 100 times the page engine against tanh.
- G6's band is CAL-1's bar from a prior stake; P6a lands at 8.000 bits; the clamp arithmetic 17,764,645 = 17,764,705 + 195 + 1 - 256 holds.
- The share bar 0.8 at full amplitude: BEAT's largest share below 15 read 0.597 to 0.642 at every noise level in my runs; SYN-BEAT-DRIFT's 0.731 on paper leaves 0.069.
- `V_w(5)` separates the turned frame from the moved one: in my scans SYN-MOVED read `V_w(5)` = 13 to 19 wherever `P_w = 15`, and never MIRROR-15.
- POSITION's permutation bar, 30 / 3,101 = 0.0097, is a valid one-sided level.

## Verdict

fix first: three holes stop the run or give a wrong answer as written (H1, write 0's singular keys under G11, G12 and the confounds; H2, CHAIN's noise bias; H3, G6 against P6b), and each, with the eight fix-first holes, has a fix inside the stake's present rules, gates and plants.
