# triple-cell: can three walkers on the kernel make the object the request calls h2o?

Explorer report for the session lead. Every number below was printed by a program run in this session (file named), or is quoted with its path. Nothing in the repository was written. Instrument: the committed `engine/kernel/kernel_walkers_simd.wasm` (sha256 `474fa987...1583`, checked at load) through a scratch host `tri.mjs` that keeps the stage order of `engine/kernel/walkers.mjs`. "On" = contact on, "off" = theta = 0, same box, same state. Cells = 2 kernel sites. All triple runs: N = 3, relative coordinates (total momentum zero), even sector, all three walkers started at one site, theta = pi/24, 6 pulses a beat, unless a line says otherwise.

## Answer

No. On the committed kernel no typed sector of three walkers holds together, at any of the record's own settings (schedules PAIR_A, PAIR_B, STEP; q = -1/3, 0, 2/3; four per-pair q tables; total spin 3/2, total spin 1/2 with the alike pair symmetric or antisymmetric).

- The travel takes the cell apart before the contact's first pulse. Sector S = 3/2 (L = 16, PAIR_B, hop-level read, `out_hop_L16.txt`): the three-coincidence weight is 5.0000e-1, 1.2500e-1, 3.1250e-2 after sub-steps 1, 2, 3, on and off alike; the first PAIR_B pulse comes after sub-step 3.
- In the minus sector (alike pair antisymmetric, the exclusion cell) the alike pair's coincidence weight is 0.0000e+0 after sub-step 1, on and off: two alike walkers in a spin singlet take opposite hops with certainty.
- After one beat (box-independent: L = 16, 20, 24 agree to five digits) the three-coincidence weight is 2.6313e-3 on against 2.3542e-3 off (S = 3/2, M_n = 3/2) and 2.0857e-5 on against 1.2317e-5 off (both S = 1/2 sectors). After two beats (L = 24) it is 6.0831e-3 on against 6.4892e-3 off, and 7.5826e-3 against 7.5874e-3: the contact now lowers it.
- Mean squared separations and the angle at the odd walker are the free ones: r02^2 = 9.147 on / 9.154 off cells^2 after beat 1 (L = 24, S = 3/2); mean angle 58.39 on / 58.41 off degrees.
- Controls outside the record, theta six and twenty-four times pi/24 (L = 16, PAIR_B): three-coincidence weight after one beat 4.9063e-3 and 6.1982e-4 (S = 3/2), 1.1234e-4 and 1.8709e-4 (minus sector). A contact that turns spins at coincidence does not hold walkers that move one cell a frame.

No kernel read supports naming the [2,1] cell water. DISC-04 does reproduce on a run (section 3), and the run shows that its +z, +z, -2z is a pattern of the beat's three frames for three alike copies, not of three walkers' charges.

## 1. What the paper's [2,1] cell is, and how to prepare it

- Paper, Prop 2.27 (`papers/one_walk/one_walk.tex:683-689`): "The cells of several words, [1,1], [2,1] and [1,1,1], are typed state spaces of the counted sizes, and their exchange-sign sectors have the multiset or exclusion ranks." Computation C.1 (`:741-747`): "They are existence statements at pi/12 on a three-site ring model, each with one witness; nothing is measured on the engine."
- Lean (`lean/CIRISHolon/LocalStateWords.lean:33-39, 94-121, 182-251`): `WordsIdx rule r V ns` has one index block a word; block i holds `ns[i]` occupants, each a mode (fine site, spin) with the block's word, "told apart from other words by their word". `ns` is a list of counts only: [2,1] is two occupants of one word and one of another. Which of the sixteen words, and so which charges, is not in the type. Sizes at the fine cell (one site, two spins), labelled / multiset / exclusion: no reader 8 / 6 / 2; reader per site 16 / 12 / 4; reader per walker 64 / 40 / 24. The sector projector is the one-word projector on the alike pair times the identity on the odd occupant: plus has the multiset rank (6 with no reader), minus the exclusion rank (2). No sign is selected (`LocalState.lean:56-61`).
- On the kernel (no reader bit, no word factor): one tuple x0 = x1 = x2 has 8 spin lanes, the labelled count. Alike pair = walkers 0 and 1, odd walker = walker 2 (the anchor of the relative coordinates). Plus sector (rank 6) = spin states symmetric under the swap of walkers 0 and 1: total spin 3/2 (four states) and total spin 1/2 with the alike pair a triplet (two). Minus sector (rank 2) = alike pair a singlet, total spin 1/2. Spins are quantised along n = (1,1,1)/sqrt 3, the contact's axis. States run (`bind.mjs`): `q32` = UUU; `w32` = (UUD+UDU+DUU)/sqrt 3; `q12s` = sqrt(2/3) UUD - sqrt(1/6)(UDU+DUU); `q12a` = (UDU-DUU)/sqrt 2.
- Checks run: one pulse at triple coincidence multiplies each state by a phase of modulus 1.000000000000: +1.000000, -0.333333, -1.833333, -1.833333 times pi/24 (the eigenphases -theta[(N-J)(N+J+2)/8 + q(M^2-N)/2] of `local_contact`). The sector is conserved: the swap of walkers 0 and 1 has expectation +1.000000000000 (q32, w32, q12s) and -1.000000000000 (q12a) after 8 beats, on and off (L = 12, 16).
- In the fully symmetric state q32 the singlet projector never acts: at q = 0 the run with contact equals the free run in every printed digit (L = 16, beats 1-3: 2.3542e-3, 5.4388e-3, 3.0753e-4). w32 has the same symmetry; it was not run at q = 0.

What a host can do with the committed binary (done in `tri.mjs`, host-side only):
- write the collision tables itself in the layout `prepare` writes, so any unitary on the spins of a coincident group: a q per pair, a three-body term on the triple mask, any angle;
- choose the pulse schedule (the host calls `rs_hit`): PAIR_A, PAIR_B, STEP;
- give each walker its own uniform link angle per axis (`nw_shift`'s last argument);
- write any initial state, read any observable, step sub-step by sub-step.
Gate (`gate.mjs`): with one q the scratch host equals the committed host to 6.29e-18 (N = 3, L = 3 full), 3.69e-18 (L = 12 even relative, also with 2 workers), 8.33e-17 (N = 2, L = 8), 6.94e-18 with a link on walker 0; reversal 4.3e-18 to 9.7e-17. With a per-pair table (alike 2/3, unlike -1/3) the state differs from the one-q state by 1.41e-3 after one beat, norm 1.000000000000001, reversal 4.77e-18.

What a host cannot do without new WAT: put a word on a walker (which steps come before the read, the read, the kept reader bit that `LocalState` has inside the state); give a walker a different travel (every walker takes the same hop; there is no rest amplitude and no mass); make walkers act on each other at a distance (a pulse acts at coincidence, on spins only); impose statistics (the tensor is labelled; a sector is chosen by the initial state and then conserved); change a charge or a number. No record rule maps two word charges to a pair's q: the four per-pair tables below are labelled host settings.

## 2. Binding: runs

Free reference in a box the walk has not filled (`free1.mjs`, N = 1, even sector, L = 240, spin up along n, `out_free1_L240.txt`): the pair coincidence of two free walkers from one site is 2.9427e-2, 5.0329e-2, 6.6083e-3, 2.6240e-3 at beats 1-4 and 5.3176e-5 at beat 16; the three-coincidence at total momentum zero is 2.3542e-3, 6.5664e-3, 4.4795e-4, 3.7879e-5, 4.2594e-6 at beats 1-5 and 3.7479e-7 at beat 8; the pair's mean squared separation is 9.15, 20.38, 38.19, 63.18 cells^2 at beats 1-4 (3.56 cells^2 per beat^2 at beat 16). The triple kernel's free runs give the same 2.3542e-3 at beat 1 on L = 16, 20, 24 (an independent route), 6.4892e-3 at beat 2 on L = 24 (0.9882 of the unfilled-box value) and 4.7393e-4 at beat 3 (1.0580 of it): the L = 24 box is felt from beat 2.

Three walkers, PAIR_B, q = -1/3, on / off (`out_bind_L24_B.txt`, L = 24, side 12 cells, 2,985,984 tuples):

| beat | sector | three-coincidence on / off | pair odd-alike on / off | pair alike on / off | r02^2 cells^2 on / off | mean angle at odd walker on / off | weight of angle in [100,110) on / off |
|---|---|---|---|---|---|---|---|
| 1 | q32 | 2.6313e-3 / 2.3542e-3 | 3.0000e-2 / 2.9427e-2 | 3.0000e-2 / 2.9427e-2 | 9.147 / 9.154 | 58.39 / 58.41 | 0.0402 / 0.0403 |
| 2 | q32 | 6.0831e-3 / 6.4892e-3 | 4.9493e-2 / 5.0337e-2 | 4.9493e-2 / 5.0337e-2 | 18.372 / 18.364 | 65.87 / 65.84 | 0.0548 / 0.0548 |
| 3 | q32 | 4.4071e-4 / 4.7393e-4 | 6.7127e-3 / 6.6912e-3 | 6.7127e-3 / 6.6912e-3 | 26.984 / 26.980 | 75.70 / 75.70 | 0.0652 / 0.0652 |
| 1 | q12a | 2.0857e-5 / 1.2317e-5 | 2.7757e-2 / 2.7540e-2 | 2.1880e-2 / 2.1882e-2 | 9.242 / 9.242 | 59.64 / 59.64 | 0.0415 / 0.0414 |
| 2 | q12a | 7.5826e-3 / 7.5874e-3 | 4.9757e-2 / 4.9991e-2 | 4.8999e-2 / 4.8954e-2 | 18.445 / 18.438 | 66.54 / 66.52 | 0.0560 / 0.0560 |
| 3 | q12a | 5.9536e-4 / 6.0859e-4 | 6.4599e-3 / 6.4590e-3 | 5.7268e-3 / 5.7624e-3 | 27.044 / 27.036 | 76.35 / 76.33 | 0.0666 / 0.0666 |

Ratios on/off of the three-coincidence: q32 1.1177, 0.9374, 0.9299; q12a 1.6934, 0.9994, 0.9783 (beats 1, 2, 3). Norm 1.000000000000 in every row. The angle histogram in 10-degree bins is the same on and off to three decimals (beat 3; no bin stands out at 100-110; an isotropic pair of directions gives 0.0842 there).

Other boxes, all four sectors, PAIR_B, q = -1/3: `out_bind_L12_B.txt` (8 beats), `out_bind_L16_B.txt` (8 beats), `out_bind_L20_B.txt` (6 beats, three sectors). Beat 1 at L = 16 and 20 equals the L = 24 row; q12s has the same three-coincidence as q12a at every beat (2.0857e-5 / 1.2317e-5 at beat 1); w32 has 2.8951e-3 / 2.3542e-3 at beat 1. From beat 3 on these boxes are filled and the on and off columns move together (L = 16, beat 8, q32: 3.5154e-4 / 3.4666e-4).

Settings of the record, L = 16, beat 1 (box-independent), three-coincidence on (off is 2.3542e-3 for q32 and 1.2317e-5 for q12s and q12a) (`out_bind_L16_variants.txt`):

| setting | q32 | q12s | q12a |
|---|---|---|---|
| PAIR_B, q = -1/3 | 2.6313e-3 | 2.0857e-5 | 2.0857e-5 |
| PAIR_A, q = -1/3 | 2.2619e-3 | 4.3381e-5 | 4.3381e-5 |
| STEP, q = -1/3 | 2.3623e-3 | 5.1815e-5 | 5.1815e-5 |
| PAIR_B, q = 0 | 2.3542e-3 | 1.2317e-5 | 1.2317e-5 |
| PAIR_B, q = 2/3 | 2.0581e-3 | 1.2348e-5 | 1.2348e-5 |
| PAIR_B, alike 2/3, unlike -1/3 | 2.3057e-3 | 1.3884e-5 | 2.0864e-5 |
| PAIR_B, alike -1/3, unlike 2/3 | 2.1190e-3 | 1.7074e-5 | 1.2348e-5 |
| PAIR_B, alike 1/9, unlike -2/9 | 2.4308e-3 | 1.2842e-5 | 1.7448e-5 |
| PAIR_B, alike 4/9, unlike -2/9 | 2.3323e-3 | 1.1708e-5 | 1.7450e-5 |

In every setting more than 99.7 % of the weight has left the three-coincidence after one beat. With a per-pair table the state q12s is no longer an eigenstate of the triple pulse (modulus 0.992445, 0.992402, 0.999158, 0.996636 in the four tables); q12a stays one.

Two walkers, a box they do not fill (`pair2.mjs`, N = 2, relative, even sector, L = 144, total momentum zero, PAIR_B, q = -1/3, 11 beats, `out_pair2_L144_B.txt`): singlet coincidence 4.0790e-1, 2.1169e-1, 1.1884e-1 on against 4.0790e-1, 2.1150e-1, 1.1860e-1 off at beats 1-3, on/off at most 1.0107 (beat 11); triplet M_n = 1: on/off between 0.9238 and 0.9809; triplet M_n = 0: between 0.8263 and 0.9974. Mean squared separation at beat 11, on / off: 349.525 / 349.491, 345.212 / 344.129, 344.591 / 344.129 cells^2. The free singlet pair at total momentum zero keeps a slowly falling coincidence (2.1311e-2 at beat 11) with the contact off: a property of the free walk, not a bond.

Hop-level read of the first beat (`hop.mjs`, L = 16, PAIR_B, `out_hop_L16.txt`), three-coincidence on / off: q32: 5.0000e-1 / 5.0000e-1, 1.2500e-1 / 1.2500e-1, 3.1250e-2 / 3.1250e-2, 8.7541e-3 / 7.8125e-3, 2.2316e-3 / 1.9531e-3 after sub-steps 1-5 (one frame). q12a: 0 / 0 after sub-steps 1-4; the alike pair's coincidence is 0.0000e+0 after sub-step 1. With a pulse after every sub-step (STEP, `out_hop_L16_SA.txt`) q32 reads 5.0000e-1, 1.1437e-1, 2.8672e-2, 6.7202e-3, 1.7263e-3 on against 5.0000e-1, 1.2500e-1, 3.1250e-2, 7.8125e-3, 1.9531e-3 off: the pulse lowers it. Under PAIR_A: 5.0000e-1, 1.2500e-1, 2.8592e-2, 7.1876e-3, 2.2151e-3 on. In the minus sector under STEP the alike pair's coincidence is still 0.0000e+0 after sub-steps 1-4.

Why, from the kernel's hop (`contact.wat`, the hop is T(+w)(1+sigma_a)/2 + T(-w)(1-sigma_a)/2): a walker never rests; two walkers stay coincident through a hop only on the part where their spins along the hop's axis are equal; the pulse turns spins at coincidence and moves nothing. The three axes' spins do not commute, so no spin state keeps three walkers together over a frame.

## 3. Thirds (DISC-04) on a run

How the record applies the weighting: it multiplies the turn score of one axis's sub-steps by 1 + eps (`lean/CIRISHolon/ThirdsWeight.lean:31-33`, `gW`; `papers/II.md:47-51`); "READER: does not enter (a score of the travel's sub-steps; no read)" (`lean/CIRISHolon/Paid4.lean:107`). It is not a twist or a link. The turn of a sub-step on a wave is `1 - cos(size * k_axis)` (`StraightLine.lean:492-493`).

Run (`thirds.mjs`, N = 3 full coordinates, contact off): walker j in the plane wave sigma^j k, three different product spinors; after each single-walker shift the score is read from the kernel state as 1 - Re<before|after>.
- L = 5, k = 2 pi (1,2,0)/5 per site (`out_thirds_L5.txt`): every score equals 1 - cos(size * k) to 1.06e-10; the triple's frame shares are 1/3 to 8.1e-12; a lone walker's are 0.400000, 0.434164, 0.165836. L = 3, k = 2 pi (1,0,0)/3: shares 1/3 to 3.8e-13, lone 0.4, 0.2, 0.4 (`out_thirds_L3.txt`).
- The record's weighting applied to the run's scores, L = 5, k = 2 pi (1,2,0)/5: the shifts are +z, +z, -2z with the frame of the weighted axis's double step taking -2z, for each of the three axes; z against the weighting: eps = -0.5: -0.013333333333; 0.1: 0.002150537634; 1: 0.016666666667; 3: 0.033333333333, the record's z = eps(2Y1 - Y2)/(3 Phi (3 + eps)) to 1e-11 (Y1 = Y2 = 2.5, Phi = 12.5). At k = 2 pi (1,1,0)/5, eps = 1: z = -0.007782195208 (`out_thirds_perwalker.txt`).
- A real link (not on the record): a uniform link angle A per site along one axis on all three walkers shifts k to k - A on that axis (run: scores equal 1 - cos(size(k - A)) to 1.1e-10). The triple's frame shares still move as +z, +z, -2z: A = 0.37 on axis 2: +0.026472414232, -0.013236207115, -0.013236207117 (z = -0.013236207113 by the formula); A = 0.1 on axis 0: -0.003465135761, +0.006930271521, -0.003465135760 (z = -0.003465135757); the formula is z = [2Y1' - Y2' - (2Y1 - Y2)]/(3(2 Phi + Phi')) with the primed sums taken at the shifted momenta, and the run meets it to 6e-12. The pattern holds for any change made to one axis: that axis is a unit-step axis in two frames and the double-step axis in one, and shares sum to one. It is forced by the schedule, as neutrality forces it on any AB2 molecule.
- Per walker the pattern is absent: with axis 2 weighted at eps = 1, the three walkers' shares of the beat move by -0.083333333, +0.008125647, +0.075207686 at k = 2 pi (1,2,0)/5. They move by -0.083333333, +0.041666667, +0.041666667 at k = 2 pi (1,1,0)/5, where two walkers carry the same momentum along the weighted axis: an input.
- With the contact on (pi/24, q = -1/3, PAIR_B) the triple's shares leave 1/3 by -2.168e-5, +1.315e-6, +2.037e-5 (L = 5) and -4.075e-4, -5.827e-6, +4.134e-4 (L = 3): exact thirds belong to free waves.

## 4. Water, side by side

| measured water (BRIEF, 20 C, 1 atm) | kernel read, with regime |
|---|---|
| H-O-H 104.5 degrees | angle at the odd walker, L = 24, q32: mean 58.39 on / 58.41 off (beat 1), 65.87 / 65.84 (beat 2); weight in [100,110): 0.0402 / 0.0403 (beat 1); no preferred angle, no difference from the free run |
| O-H 0.9572 A = 5.3351e24 cells (`digests/walk-to-atoms-bridge.md`, reader's arithmetic) | rms odd-alike separation 3.024 on / 3.026 off cells after beat 1, 4.286 / 4.285 after beat 2, growing; no bond length |
| dipole 1.8546 D | no read: the walkers kernel has no charge label |
| charge pattern +z, +z, -2z (forced by neutrality on any AB2) | the triple's frame shares shift by +z, +z, -2z under any one-axis change (z = 0.016666666667 at eps = 1, k = 2 pi (1,2,0)/5, L = 5); per walker: no such pattern at that k |

Coincidences named as coincidences, no derivation on record: the BRIEF's 1.878 D against 1.8546 D and arccos(-1/4) against 104.5 degrees. No run here touches either.

Naming. Not supportable. In the paper's form, as a draft the record should refuse:

*The mathematical object:* the cell [2,1] of Proposition 2.27, two walkers of one word and one of another, in an exchange-sign sector. *Named as:* the water molecule. *The test that would confirm it:* on the exact three-walker kernel at total momentum zero, in a box the walk has not filled, the three-coincidence weight (or the weight within a fixed number of cells) stays above the free run's and does not fall with the beat count or the box, in one typed sector; the angle at the odd walker peaks, with the contact on and not off. *Killed by:* the three-coincidence weight after one beat equal to the free run's within a factor of two and below 1e-2. Read: 2.6313e-3 on, 2.3542e-3 off (L = 16, 20, 24). The naming is killed at beat 1, in every sector and setting run.

Other reasons it fails, from the record: the object of DISC-04 is three alike copies (k, sigma k, sigma^2 k) and its odd one out is a frame, not a walker; under the paper's own open reading of the sixteen words as one generation (`papers/II.md:58`), a neutral [2,1] cell of words with charges -1/3, -1/3, +2/3 would be two down-type words and one up-type word, a neutron's content and not a molecule's (this reader's inference; no record line names a [2,1] cell); the chain walk to atom is owed at the electron's mass and term, the low-energy coupling and the bound state (BRIEF, facts of record).

## 5. Dead ends and what was not run

- Time-averaged coincidence as a finite-size test of binding (`longavg.mjs`, `out_longavg.txt`): not a clean test. The free walk's own revivals rule these boxes: free triple mean over beats 20-60 at L = 12 is 3.2947e-3 (153.718 times the uniform 1/V^2); over beats 12-30 at L = 16 it is 2.0558e-2 (5389.245 times), with a free maximum of 3.5910e-1. Only the comparison stands: on is below off in all five runs (L = 12: 2.5537e-3 / 3.2947e-3 q32, 2.6246e-3 / 3.1461e-3 q12a and q12s; L = 16: 1.9439e-2 / 2.0558e-2 q32, 1.9841e-2 / 2.0494e-2 q12a). L = 16 has near-recurrences like L = 4 and 8.
- The exact triple cannot hold a box it does not fill beyond beat 1: a beat moves a relative coordinate up to 6 cells an axis, and 3 GiB ends at L = 24 (side 12 cells).
- Not run: M_n = -1/2, -3/2; spins along z; sectors w32 and q12s at L = 24; PAIR_A, STEP, q = 0, 2/3 and per-pair tables at L >= 20; a start with the walkers in different cells; total momentum other than zero for N = 3; full coordinates (the lead's L = 4 probe stands); N = 4 to 6; a three-body table; a reader bit (absent from the kernel); thirds at L = 4, 6 and with PAIR_A or STEP; hop-level reads for w32, q12s and for L = 24.

## 6. What to stake, and what a kernel tier would need

Recommended read (a gate that says what the kernel's cell is, in place of a naming): carrier = three exact walkers on `kernel_walkers_simd.wasm`, relative coordinates, even sector, total momentum zero, started at one site; view = the three-coincidence weight and the alike pair's coincidence weight; read = after each of the first beat's 15 sub-steps and after beats 1 and 2, contact on against off, sectors q32, q12s, q12a, PAIR_B, theta = pi/24, q = -1/3, L = 24. Branches: HOLDS (the weight stays above the free run's and does not fall with beats or box) or DISSOLVES (the weight follows the free run). This exploration read DISSOLVES at L = 16, 20, 24. A second gate: DISC-04 on the walkers kernel (frame shares of a closed triple of plane waves; the record's z; the link's z; the contact's breaking of exact thirds).

Parameter points not looked at, free for a stake: sectors w32 and q12s at L = 24; M_n = -1/2 and -3/2; spins along z; hop-level reads at L = 24 and under PAIR_A and STEP; q = 0 and 2/3 at L >= 20; beats 4 and later at L = 24; thirds at L = 4 and 6, at momenta other than 2 pi (1,0,0)/3, 2 pi (1,2,0)/5, 2 pi (1,1,0)/5, with link angles other than 0.37 and 0.1, and with the contact on under PAIR_A or STEP; N = 4.

A tier that could carry a molecule needs what this kernel lacks: a word on each walker (charges, and the place of the read in the beat) and a contact table per pair of words exported by the kernel, not written by a host; the kept reader bit in the state (the object of `LocalState`), since on the record mass comes from the read and a walker here always moves; an action between walkers that are apart (links that move, or a derived pair curve); exports for the hop-level reads used here (coincidence weights, separations, the angle at the odd walker, the per-shift overlap); a total-momentum parameter for N = 3.

## 7. Files

`conformance/unify/reader_explore/triple-cell/`: `tri.mjs` (host), `gate.mjs`, `bind.mjs`, `hop.mjs`, `pair2.mjs`, `free1.mjs`, `thirds.mjs`, `longavg.mjs`; outputs `out_bind_L12_B.txt`, `out_bind_L16_B.txt`, `out_bind_L20_B.txt`, `out_bind_L24_B.txt`, `out_bind_L16_variants.txt`, `out_hop_L16.txt`, `out_hop_L16_SA.txt`, `out_pair2_L144_B.txt`, `out_free1_L240.txt`, `out_thirds_L3.txt`, `out_thirds_L5.txt`, `out_thirds_perwalker.txt`, `out_longavg.txt`. Also `out_gate.txt` and `out_bind_L16_theta_controls.txt` (theta six and twenty-four times pi/24). Timings on this shared machine, 2 workers: L = 24, two sectors, three beats on and off, 68.5 s; L = 16, four sectors, eight beats, 28.2 s.
