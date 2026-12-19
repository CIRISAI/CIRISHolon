RETURN of the blind second instrument (agent b16a-second), passed on by the session lead, 2026-12-19.

File written: /Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/b16a_runs/cone_within_search.mjs (the b16a_runs directory was created by it; nothing else touched; nothing committed).

Least refl bound, as it worked it out: with P = diag(-1,1,1), quad(D,Pk) - quad(D,k) = -2 k0 (a k1 + b k2), a = D01+D10, b = D02+D20. Cauchy-Schwarz and AM-GM bound its size by sqrt(a^2+b^2)|k|^2; reached at k = (1, a/r, b/r), r = sqrt(a^2+b^2); so dr = r exactly. Checked at start-up on 300 matrices (identity exact in BigInt; maximum over k numerically). Exact confirmation of a violation uses r_up = (isqrt(S*4^64)+1)/(2^64 L), an upper bound, and coneBound grows with dr.

Seeds 1, 2, 3, 1,000,000 draws per family: violations = 0 for F1 to F8 on every seed (read S = 0). max_ratio: F1, F3 to F6, F8 = 1.00000000000; F2 = 1.0000000004 and F7 = 1.0000000003 (float rounding). A rerun of seed 1 gives the same bytes.

Plants on seed 1, confirmed violations by family: halved: F2 1,000,000; F3 667,053. nocyc: F3 667,053. c2one: F2 500,000, all from the x/t = a half.

Departure from the brief: it prints the first 20 violations per family in full, not every one; --show n prints more. F8 scales D and x/t by 1e-6 and keeps c^2 as drawn. Its outputs are in this folder.
