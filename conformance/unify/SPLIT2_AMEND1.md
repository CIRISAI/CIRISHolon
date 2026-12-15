# SPLIT-SPECTRUM-2 amendment 1: line E-D at the derived matching constant (committed alone, before its run)

**Seen when this was written:** the frozen stake's full read (`split_spectrum2_runs/READ.txt`, `99f391be`): line E fires
NO-ROOT at `Delta = -4/pi` (69 Ok, 28 Err) and at `Delta = -56/(3 pi)` (60 Ok, 37 Err); line H fires ROOT-IN at
`4811.26` GeV, and line H at either of those `Delta` fires NO-ROOT-FAR. `MATCHING_CARRIER_RESULTS.md`: at both values,
HALF-1's common-scale root has no root on `[300, 5000]` GeV. Nothing has been run at the value below.

**The addition.** The carrier lane derived the matching from the act (`lean/CIRISHolon/CarrierResponse.lean`,
`conformance/unify/CARRIER_RESPONSE.md`, branch `unify/carrier-response`, closed form committed alone at `9485717f`, number
at `7b59498c`): `Delta = -8/pi = -2.5464790894703255`, `1/alpha_U = 8 pi - 8/pi = 22.58626213924802` at `M_h = 1.353e16`
GeV. **Line E-D** is line E's read at that `Delta`: the same rule (section 4, the code of `examples/matching_scale.rs`
verbatim), the same branches (DIFFERS does not apply: no seen record to replay; ROOT-IN, ROOT-MANY, NO-ROOT) and the
same output lines and bars at any root (section 7). Printed beside, deciding nothing: HALF-1's common-scale root at the same
`Delta`, as `MATCHING_CARRIER_RESULTS.md` read it. No frozen line, gate or bar changes. The read is made twice and the
bytes compared.

**Forecast (counts zero):** E-D fires NO-ROOT (its `Delta` lies between the two values at which line E has no root);
the common-scale root has none either.
