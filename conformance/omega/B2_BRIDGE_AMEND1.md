# B2-BRIDGE Amendment 1: active sub-circuits for Plant P-B4

Committed alone before any staked read is taken (`K-GATE` aborted the first run prior to Lines L1–L3). Amends Plant P-B4 in `conformance/omega/B2_BRIDGE_STAKE.md` (`33794853`). No gate bar, no tolerance, no line condition, and no branch condition changes.

## What was already seen

On the first run of `examples/b2_bridge.rs` (prior to `gate_b2_bridge.mjs` and prior to any staked read of Lines L1–L3):
- Gates B1, B2 (Rust pins), B4 (`cliff = 6.661e-16`, `magic = 2.887e-15`, `exact_cyc = true`, `stab = true`), B5 (`id_err = 0.000e0`, `a_err = 1.531e-17`), and B6 (`norm = 1.110e-16`, `rot = 1.110e-16`, `kraus = 1.110e-16`) all passed GREEN.
- Plants P-B1, P-B2 (Rust pin), P-B5 (`rev_x_err = 0.765367`), and P-B6 (`e3_err = 0.148461`) were CONVICTED.
- In Plant P-B4, sub-faults `TableauCxPhase` (`0.5000`) and `holon::stabrank` rejection of `x|+>` (`true`) were CONVICTED, while three sub-faults returned `0.0000` error and triggered `K-GATE` (`panic!`, zero staked lines read):
  1. `Mutation::TableauSPhase` on `K(pi/4)|++>` in X-basis: `S` acts on `|+>` (`X` stabilizer, `x = 1, z = 0`), where `x & z = 0`, so dropping `r ^= x & z` is inert.
  2. `Mutation::MagicSCross` on `h q[0]; h q[1]; cx q[0],q[1]; t q[0]; s q[1]; h q[1];`: measuring `q[1]` in X-basis while keeping `q[0]` in Z-basis yields `|1 +- i|^2 = 2` for both signs of the dropped `(-1)^{u_0 u_1}` cross term, hiding the phase error.
  3. `Mutation::MagicGauss` on `W(y)|+0>` in X-basis: the `Affine::h_gate` calls in `W(y)|+0>` did not trigger an odd-`d` Gauss sum that alters the output distribution.

## Amended Plant P-B4 (all 5 active faults)

Replace the three inert sub-circuits in Plant P-B4 with exact active witnesses derived from `holon-qasm`'s `Tableau::apply` and `magic::Affine`:
1. **`Mutation::TableauCxPhase` (unchanged):** entangled-input `K(pi/4)` (`h q[0]; cx q[0],q[1];` followed by `K(pi/4)` and X-basis readout; already observed error `0.5000`).
2. **`Mutation::TableauSPhase` (amended):** `h q[0]; s q[0]; s q[0]; h q[0];` (second `s q[0]` acts on `+Y` stabilizer `x = 1, z = 1`; intact gives `P(1) = 1.0`, mutated gives `P(0) = 1.0`, exact error `1.0`).
3. **`Mutation::MagicSCross` (amended):** `h q[0]; h q[1]; cx q[0],q[1]; t q[0]; s q[1]; h q[0];` (measures `q[0]` in X-basis; intact gives `P(00) = 0.426777, P(10) = 0.073223`, mutated swaps them via the dropped `(-1)^{u_0 u_1}` sign, exact error `1 / (2 sqrt 2) = 0.353553`).
4. **`Mutation::MagicGauss` (amended):** `h q[0]; s q[0]; t q[0]; h q[0];` (`s q[0]` sets odd `d[0] = 1` before `t` and `h`, triggering odd-`d` `gauss_sum_out(0)` across the two `T` branches).
5. **`holon::stabrank` rejection of `x|+>` (unchanged):** already observed `true`.

All five faults must exceed `0.1` probability error (or reject `x|+>` as non-stabilizer) to convict P-B4 before any staked read is taken.
