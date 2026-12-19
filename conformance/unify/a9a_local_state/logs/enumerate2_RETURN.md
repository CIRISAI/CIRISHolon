# RETURN2: enumerate2.mjs (box C1..C15, entries D1..D12)

Program: `enumerate2.mjs` (BigInt rationals in Q(sqrt2, sqrt3, i); one thread; no floating point). `enumerate.mjs` and its outputs are untouched.
Numbers are `{"re":[1,r2,r3,r6],"im":[...]}` with rational strings. Kets are comma-separated modes `(site,spin)`; reader bits are strings `b0b1b2`.
`permSign` is the only place a permutation sign is computed. Each run took about 4 minutes.

## Runs (output 9,685,108 bytes)
- as written, Node 26.3.0: sha256 ba5053be233d47471346a53b9d02157eaccdaecd8a1d016086cfd7489cd73582 (`run2A.json`, the full copy)
- `ORDER=reversed`: same sha256 (`run2B.json`)
- third run: only one Node major is installed (node@25 and node@26 both link to 26.3.0), so this is a repeat on the same Node: same sha256 (`run2C.json`)

## How each item was computed
- C1/C3: for each row and column, the integer matrix Q = |G| P is built on the actual index; Q Q = |G| Q is checked entry by entry; trace/|G|; rank by sparse elimination mod 2^31-1 and mod 10^9+7. C2: subsets enumerated times 2^N.
- C4: the nonzero count of P_minus|f> for every point with a repeated carried mode.
- C5/C6: the commutator [R_pi, X] is built column by column; nonzero count and HS^2 exact.
- C7: T commutes with every relabelling is verified exactly (travel; each occupant's read conjugates to the read of the image occupant; reads commute). Then P T (1-P) = T (P - P^2) is computed (columns pushed through the beat). If the verification fails, the program computes P T - P T P directly.
- C8/C10/C13(i): maps are applied as Kraus sets (kept = beat; fresh = frame thrice; lone = tensor of one-walker kept Kraus; identity). "Every operator P rho P" is tested on every P|f><g|P with f, g sorted-mode representatives, in lexicographic order. Outputs are read at the representative positions, which determine them because every map commutes with relabelling. The HS^2 is computed from those coordinates. "Identical Kraus" is an exact shortcut. No search was cut by the operation budget: there are no "undecided" results.
- C9/C11/D: dense exact maps on matrix units.
- C12: pattern state = P X_s P / trace. States are averaged with equal weight over the nonzero patterns (a trace of 0 is reported as `leftOut`). Reader record rec[b,b'] = sum over f' of (K rho K^dagger)((f',b),(f',b')), computed in sector coordinates.
- C13(ii) uses the two named f states and all C12 states with siteDegenerate. C14 is T0 inside C8 to C13. C15 is a copy of C10 (ii) per walker.
- TX: the same items at TX under `extras.TX` (and `extras.entriesTX`, `extras.entriesT2`).

## Readings I made
- Turn assignment: T1 = (4/5,3/5), T2 = (12/13,5/13), T0 = (1,0), TX = (3/5,4/5). pi/2 and the old multiset states and seed state are not recomputed.
- C5 and C7 use T1 and T2 only (T0 not named). C5 one-body and two-body encounters act on the modes-only index (identity on bits).
- C5 and C6 "frame read" is the read alone, without travel. C6 label charge acts on the modes-only index; label pair is sigma_z on occupant 0.
- C8 "first matrix unit on which P(.)P differs": I take the first input P|f><g|P, f then g lexicographic, on which kept and fresh differ. This is the same convention as C10.
- C10 and C13: the first failing f and g are always sorted-mode tuples. This holds because the maps commute with relabelling, so the status depends only on the orbit.
- C12 family E uses only the three two-valued read operators and is run with the read operator it was built from; Z and N are run with all four. Each of the eight patterns counts once.
- ORDER=reversed does not reverse the lexicographic search for the "first" input, since that order is part of the definition.
- Several statuses are certified by identical Kraus matrices, not by enumerating inputs. Examples: kept versus lone per walker, and everything at T0.
