# RETURN: second instrument for a9a local_state_2

Built `enumerate.mjs` (this folder). Node, BigInt, exact arithmetic in the field Q(sqrt2, sqrt3, i) (each element = 8 rational coefficients). No floating point anywhere. One thread, no arguments, one JSON object on stdout. `ORDER=reversed` reverses every loop (modes, occupants, permutations, columns, pivots). Nothing in the repository was read.

## Runs (about 4 minutes each)
All three produced byte-identical output, sha256 `e9252569d87ca366c518d28641b1d7187e52a13b2f18ca444fcc42a7bcc744de` (79387 bytes). Full copy: `runA.json`.
1. as written, Node 26.3.0 (`runA.json`)
2. `ORDER=reversed`, Node 26.3.0 (`runB.json`)
3. as written again via `/opt/homebrew/opt/node@25/bin/node` (`runC.json`). Only ONE Node major is installed: node@25 and node@26 are both symlinks to Cellar/node/26.3.0, so there was no second major version to test.

## How each quantity is computed
- Ranks: for each N = 1..4 and each word-block partition of N, enumerate all functions from labels to carried modes, build the integer matrix M = sum over the relabelling group (the Young subgroup of the word blocks; sign-weighted for minus) of f -> f o pi^-1, check M^2 = |G| M exactly, rank = trace/|G|, and check the rank by sparse elimination mod 1000003 and mod 67108859. Done for 12 carried modes per label (mode+bit), for 6 (modes only), and the reading (b) dimension C(6W,N)*2^N. The ranks equal C(12+n-1,n) and C(12,n) per block, and the two primes agree.
- Single walker: the read on (mode, bit) or (mode, three site readers), unitarity checked, one-walker beat and frame as Kraus maps (readers start at 0), per-mode record probabilities, trace preservation.
- Three occupants: states are exact density matrices on 6^3 modes. The two-valued A (spin, walkAll, siteDegenerate) get the parity witnesses. Each pattern state is the normalized sector projection of the sum of E(+/-) tensor products over the pattern's distinct orderings (E = (1 +/- A)/2). Each state is stored as V C V^dagger, with C the inverse Gram matrix over r. Beat output = sum over reader records of (K_b V) C (K_b V)^dagger, with the beat pushed through three sparse frames. The lone-walker product is the one-walker Kraus set applied on each occupant separately (all readers traced). Hilbert-Schmidt squared distances are exact. Pair marginals are traced out before the beat (beat of marginal, with the 2-occupant beat) and after (marginal of beat). The reader record is the 8x8 reader density matrix after the beat. The fresh channel is one frame, trace, three times.

## Main numbers (theta with cos 3/5, sin 4/5)
- Labelled with bit, one word: N=3 plus 364, minus 220; N=2 78/66; reading (b) N=3 is 160, N=2 is 60. Modes only: N=3 plus 56, minus 20. Words (2,1): plus 936, minus 792; (1,1,1): 1728.
- per walker: the beat equals the product of lone-walker maps exactly (HS^2 = 0) for every state.
- per site: differs from the lone product for spin, walkOn, walkAll; HS^2 = 0 for siteDegenerate (each walker visits every site once in a beat, so no dephasing difference).
- Pair marginals: HS^2 = 0 for all states and both variants (the other occupant's read commutes and drops out when its mode and the readers are traced).
- walkOn is three-valued (A^2 is a projector, not the identity), so it gets seed states only, no parity witnesses. Witness ranks, e.g. walkAll plus: even 28 (10+18), odd 28 (18+10); minus: 10 and 10. siteDegenerate minus even has the empty {+++} pattern (rank 0).
- The even and odd witnesses give the same distances for spin and walkAll plus/minus. They differ for siteDegenerate in rank (24 vs 32 plus; 12 vs 8 minus) but not in the distances reported.

## Ambiguities and how I read them
1. theta is not given. I used cos 3/5, sin 4/5 for the three-occupant work, plus theta = pi/2 (cos 0, sin 1) for single-walker tables.
2. Which quantities to report was not specified; the list above is my choice.
3. "Uniform mixtures of symmetrized patterns": I took the distinct multisets ({+++},{+--} even; {++-},{---} odd), each state normalized, mixed uniformly. Using ordered tuples as weights would give different weights.
4. Multi-word: the words are fixed per label block, so the relabelling group is the Young subgroup of the blocks. Dynamics were run for one word only.
5. The per-site read of an occupant uses the site it stands at after travel; every A given is site-diagonal, so this is unambiguous.
6. Lone-walker reader record for per site: each occupant has its own three readers; I folded them onto the shared record by XOR per site (per walker: the three bits). That folding is my choice.
7. The reader record is the full 8x8 matrix; the JSON gives its diagonal, off-diagonal norm and a hash of the full matrix.
8. Seed state: the sector projection of the basis function with modes (0,5,2) (two of them land on one site after the first travel). Used besides the witnesses.
9. R acts on the mode space with the readers traced; the fresh channel is likewise.
