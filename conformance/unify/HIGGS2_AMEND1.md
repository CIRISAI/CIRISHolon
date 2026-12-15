# HIGGS-2 amendment 1: G-FN's second clause (committed alone, before any code ran)

**Seen when this was written: nothing.** No instrument for HIGGS-2 exists; no gate has run. Found while writing the
instrument from the frozen stake (`b0793e72`).

G-FN's second clause reads: "S2's `f1, f2` and the Eq. (16) bracket finite and continuous at `mu^ = 1` (the means at
`1 +- h` within `1e-5` of each other)". Two values of a function of nonzero slope taken `2h = 2e-3` apart differ by about
`2h f'`, which exceeds `1e-5` whenever `|f'| > 5e-3`; the clause as written tests the slope, not continuity, and would
convict a correct function. It is a fault in the gate.

**The clause now reads:** for each of S2's `f1`, `f2` and the Eq. (16) bracket, the value at `mu^ = 1` under the
numerical rules (the mean of the values at `1 - h` and `1 + h`) is finite and lies within `4 h^2 |c| + 1e-9` of the mean
of the values at `1 - 2h` and `1 + 2h`, with `c` the function's central second difference at step `0.02` around `1`
(the two symmetric means differ by `(4h^2 - h^2) f''/2 <= 2 h^2 |f''|`, inside the bar). The plant P-FN is unchanged
and acts on the first clause; the second clause's plant is P-FN2: S2's `f2` with its leading `1 +` written `2 +`
(the bracket no longer vanishes at `mu^ = 1`, so `f2` has a pole there; the mean at `1 +- h` and the mean at `1 +- 2h`
then differ at order `1/h`, far past the bar).

No bar of any line moves.
