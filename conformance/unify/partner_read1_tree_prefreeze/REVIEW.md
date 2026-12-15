# PARTNER-READ-1: the one adversarial review, and the answer item by item

Reviewer: a fresh agent (model opus), read-only, numerical checks off the staked point (symbolic checks, and the
record's word half-gaps `0.7589` and `0.6615` by hand from the hop list). Reviewed: `PARTNER_READ1_STAKE.md` at
3b565294. Verdict returned: REDESIGN.

## The review, as returned (condensed to its items, each with its fix)

1. BLOCKER. The stake reads the object the record names, with one definite instrument, but the result holds for any
   `E` that is the identity on spin and any `U` in SU(2): tracing over mirror too, the read before or after the
   trace, the per-hop carrier (`per_hop_w_form`) all give the same. A split needs a read that acts on spin, or a
   partner whose own leak differs from its word's (the scalar's hops carry no `sigma_a`). Fix: land the identity as a
   derivation; restake on a construction whose answer is open.
2. BLOCKER. The algebra checks and is stronger: `e tau_z e = tau_z`, so
   `W = cos omega (cos K_b - i sin K_b tau_x) - i sin omega tau_z (n . sigma)`, `H = cos omega cos K_b 1`,
   `K_W = 2 cos omega cos K_b 1`: `R = 1` at every `k` and every `lambda`. Not a Lean theorem, so not barred by the
   letter of the rule; the run certifies rounding. Fix: `PartnerTrace.lean`, landed as a derivation.
3. MAJOR. The floor `1 - cos Phi >= 1.651e-4` at `|k| >= 0.2605` checks, and the 35 nodes sit above it. The
   `gamma = 2^10 u` step is not sound: sums of products carry `gamma_n sum |terms|`, and the Jacobi's count depends
   on convergence. Fix: an absolute bound with summed magnitudes and a cap on sweeps; G-REC inherits it.
4. MAJOR. G-REC and G-REF have no plants, and G-REF cannot fail on a correct tier: add P-REC (`K_b` at
   `lambda = 0.99`) and P-REF (a `kappa` scaled by 2). G-FREE's exclusion must read `1 - |cos omega|`. P-FREE lands.
   P-BIT can be absorbed at small `K_b`: flip `R`'s last bit at a named point. P-UNREAD: state the exact bound
   `R = (1 - x)/(1 - x cos K_b)` in `(0, 1)`.
5. MAJOR. The line reads only `R_med`; half the grid could split and DEGENERATE still fire. Fix: classify on
   `max |R - 1|` with the derived bar, `R_med` printed. The table's `[26.2, 39.1]` needs a source.
6. MINOR. `2e0149ed` is the wasm's digest (commit 1b2a7f68). `engine/kernel/b4/82_b4_f64.wat` holds a certified
   `$herm4` Jacobi, op for op with `holon_closure`, not with `hand5::herm_eig`. Fix: name which Jacobi the tier copies.
7. MAJOR. Under DEGENERATE the ruling of section 7 makes a selectron the electron's mass; the results line must say
   what the row then owes.

## The answer, item by item (fixes applied in one pass at the freeze)

1 and 2. The algebra is taken whole into section 5, at every `k` and every `lambda`, with the reviewer's form of `W`.
The stake is not redesigned: the research lead's instruction for this read is to make the read the stake prescribes,
with no moving goalposts, and the choice of another construction of the partner (a read that acts on spin, or the
scalar's own leak) is the research lead's to rule. The concern is said once, in section 5 and in the results.
3. Fixed: section 3 now derives an absolute bound (Frobenius norms through every product, Weyl for the eigenvalues, a
   per-rotation bound for the Jacobi), and a new gate G-SWEEP caps the sweeps it uses, with its plant. The per-point
   bound is `3.8e-9`; the bar `1e-8` stands. G-REC's bar is rederived, `1e-11`.
4. Fixed: P-REC and P-REF added; G-FREE's exclusion reads `1 - |cos omega|`, its count printed; P-BIT flips the last
   bit of `R` at `(pi/3) e_0`; P-UNREAD's bound is stated exactly.
5. Fixed: DEGENERATE now needs `max |R - 1|` over grid and nodes within the bar as well as `R_med`; the branches stay
   exactly one per outcome. `[26.2, 39.1]` is cited to `PARTNER_SCALE_NOTE.md` (ruling 2).
6. Fixed: the base is labelled as the digest `2e0149ed` of `kernel_h8e2.wasm` (commit 1b2a7f68); the tier copies
   `hand5::herm_eig` op for op, and `$herm4` is named and not used.
7. Fixed: the DEGENERATE row states what the row then owes.
