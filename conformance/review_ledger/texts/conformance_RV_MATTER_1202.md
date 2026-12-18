<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-02T17:49:18.705Z
[SendMessage to team-lead] Review of campaigns 57, 67, 71, 75, 76, 77 (read-only; nothing run; 75-77 are not in the worktree's CAMPAIGNS.md, I read them from origin/docs/r4 with git show).

SUMMARY
1. The three orders are one chain with a different read schedule (computed here from two_sector.rs:113-144). Reads compose (R(a)R(b)=R(a+b)), the start has no coherence, and the last read leaves the trace alone, so the read between evolve k and k+1 has width h_k (ER), h_{k+1} (RE), or their mean (Sym). "Opposite step order" = "antileptons are read with the strength schedule one frame later". This answers 67 and 76 at once.
2. Campaign 76, unfavourable as an integrator question: Sym is the Strang split and is its own reverse, so Sym-with-Sym is exactly 0 (banked) and ER-with-Sym is half of ER-with-RE. The excess is exactly the first-order splitting term; it exists only if the finite frame and the one-frame offset are physical.
3. Campaign 75 as worded is contradicted by the code: the read is not unitary, it is a dephasing step, and at the staked point it is very weak per frame (about 2e-6).

76. Step order against the splitting scheme
- STATUS: answerable now. `two_sector_ticks(t, p, kappa, lep, antilep, ..)` and `TauLadder::a_phys(p, kappa, lep, antilep)` already take any pair of orders; no example prints the mixed pairs (examples hardcode ER,RE; same-order only as plants).
- ANSWER: Sym-Sym = 0 exactly (TWO_SECTOR_WALK.md test (a), FRAME_JOIN1_RESULTS.md P-same). ER-Sym = A(ER,RE)/2 + O(1/n^2): Tr_ER - Tr_Sym = (Tr_ER - Tr_RE)/2 + (Tr_ER + Tr_RE - 2 Tr_Sym)/2, and the second term is `-0.0285 n^-2` of the yield at K = 10 (test (f)). Sym-RE is the other half. So a second-order scheme in both sectors gives zero, and one first-order sector against a second-order one gives half. High confidence (algebra plus banked tests). What fixes the order in the frame: nothing yet; CONST_TAU_WALK.md says "nothing in the model says which sector takes which order". The honest deliverable sentence: the excess is the leading splitting term, real only because n is finite (`1.686e4`), and the frame owes a reason why one sector's read uses this frame's width and the other's uses the next.
- NEXT STEP: add a table to `examples/const_tau.rs`: `a_phys` for (ER,RE), (ER,Sym), (Sym,RE), (Sym,Sym) at K = 2.864, p = 0.5, kappa = 0.0358, rungs 32, 64, 128. Expected: X, X/2, X/2, 0.
- CONTRADICTS: S2 in CONST_TAU_WALK.md (`D = 0.0` exactly on uniform-in-z frames) already shows it is the change of frame width, not order as such.

67. Scope of the step-order law
- STATUS: provable now on paper; the counterexample needs a small new piece (a 2x2 Hadamard-plus-dephasing chain; nothing in holon-baryo has it).
- ANSWER: theorem class (computed here): any chain of steps E_k, linear or not, interleaved with a one-parameter commuting family of reads, where (i) the start is unchanged by a read and (ii) the result is unchanged by a final read. Then RE with strengths s_0..s_{m-1} equals ER with s_1..s_{m-1} exactly; the difference is sum_k (dY/ds_k)(s_{k+1} - s_k) to first order and exactly zero at constant strength. Both conditions hold in the model (start `[eq, eq, 0]`, observable the trace). A Hadamard walk that starts with coherence in the dephasing basis, or is measured off that basis, breaks (i) or (ii) and the orders differ at constant strength: the critic is right outside the class, wrong inside it. High confidence.
- NEXT STEP: replace "any system that is read in steps" (PREDICTIONS.md item 9) with the two conditions; run the Hadamard case twice, once inside and once outside the class.

71. Which symmetry the assignment breaks
- STATUS: mostly answered. MISFITS.md:91: "the order-by-sector structure is C, CP and T odd, with the T-odd object the commutator of the two steps"; OBJECT.md:171: "Opposite orders is the CPT-consistent pairing, and the assignment of orders is the CP-odd input".
- ANSWER: C and CP swap the sectors and are broken by giving them different rules; T reverses the composition (ER to RE); the combined swap-and-reverse maps the rule to itself. It is a formal CPT statement only, since washout and dephasing are not reversible. No phase enters: the CP-odd quantity is a one-frame offset in the read schedule, `eps_eff = -c/n` (TWO_SECTOR_WALK.md:13), put in by hand with its sign chosen (the sign flips between the two ladders and with kappa). Unfavourable: a CP-even, CPT-invariant Lagrangian gives equal rates for a process and its conjugate, so it cannot produce the offset (standard physics, confident).
- NEXT STEP: one paragraph stating the above, with "offset of one frame in the read" as the place a phase would otherwise sit.

77. What tests prediction 10
- STATUS: answerable now by argument.
- ANSWER: the oscillation phase does not bear on it. The walk has no mixing-matrix phase, so any measured delta is compatible; and delta = 0 would not exclude ordinary leptogenesis either, whose high-scale phases are independent of delta in general (from memory, unverified: Casas-Ibarra parametrisation, unflavoured regime). Item 10 is a compatibility statement, not a test. What the step orders do fix: `eta = d A_phys(K, p, kappa) / n_M`, hence the reader (tau Yukawa `0.421` to `0.732` at tan beta 45 to 55), `T* = 1.88e16` GeV, lightest neutrino `2.24` meV (FRAME_JOIN1_RESULTS.md). The sign of the excess is not predicted.
- NEXT STEP: reword item 10 to name those observables and say delta is not one.

75. What a read is
- STATUS: answered by the code; the campaign's premise is wrong.
- ANSWER: `readop` multiplies the tau-basis coherence by `exp(-kappa h)` and leaves the trace: a dephasing channel (the model's `-kappa [I_tau,[I_tau,N]]`), irreversible at every application, not a unitary. The record is the which-flavour information taken by the bath through the tau Yukawa. One definition can serve both, but the strengths differ: at the staked point kappa/(n z) = 0.0358/1.686e4 = 2.1e-6 per frame at z = 1 (computed here), a weak read, against OBJECT.md's "between reads a wave, at a read a particle".
- NEXT STEP: state the definition with that per-frame strength; say a full record takes about 1/kappa = 28 expansion times.

57. A_phys in kinetic-equation terms
- STATUS: mostly in the records.
- ANSWER: A_phys = lim n x (final lepton-minus-antilepton number per decay, after washout) = n x eps_eff x efficiency / 2; not a decay asymmetry (eps_trace = 0, TWO_SECTOR_WALK table 2), not a baryon number. At the primary row A_phys = 6.1e-10 x 1.686e4 / 8.92e-3 = 1.153e-3, i.e. 6.84e-8 per decay (computed here), beside the standard requirement eps x efficiency = 6.1e-10/0.0096 = 6.35e-8. `d` checks: 135 zeta(3)/(4 pi^4 x 228.75) = 1.8207e-3; x 8/23 x 7.04 x 2 = 8.92e-3 (computed here, matches FRAME_JOIN1_STAKE.md:28). 8/23 follows from (8 N_f + 4 N_H)/(22 N_f + 13 N_H) at N_f = 3, N_H = 2; N_H = 1 gives 28/79 (from memory, unverified: Harvey and Turner 1990; confident). Benchmark exists: BARYO_REPRO0_RESULTS.md:92, efficiency `3.1612e-2` against `3.8273e-2` at K = 10.
- NEXT STEP: open Harvey-Turner for 8/23; write the three-line identification.

Files: engine/crates/holon-baryo/src/two_sector.rs, src/walk.rs:204-254, conformance/baryo/overshoot1/CONST_TAU_WALK.md, TWO_SECTOR_WALK.md, conformance/omega/FRAME_JOIN1_RESULTS.md and FRAME_JOIN1_STAKE.md, conformance/gravity/MISFITS.md:87-91 (all under the wt-sci worktree).

=== 2026-12-02T17:49:29.151Z
The review of campaigns 57, 67, 71, 75, 76 and 77 is sent to team-lead. It was read-only: nothing was built or run, and the numbers marked "computed here" are hand arithmetic from the records.

Campaigns 75 to 77 are not in the worktree's `CAMPAIGNS.md`; I read them from `origin/docs/r4` with `git show`.

- **One chain, three read schedules (answers 67 and 76).** The three orders in `two_sector.rs` are the same chain. The read between evolve k and k+1 has width `h_k` for ER, `h_{k+1}` for RE and their mean for Sym. "Opposite step order" therefore means antileptons are read with the strength schedule one frame later.
- **76, unfavourable.** Sym is the symmetric split and is its own reverse, so Sym-with-Sym gives exactly 0 (already on record). ER-with-Sym gives half of ER-with-RE, plus a term of order 1/n². The excess is the first-order splitting term, and CONST_TAU_WALK.md itself says nothing in the model assigns the orders to the sectors. The existing API already takes any pair of orders (`two_sector_ticks`, `TauLadder::a_phys`); only a table in an example is missing.
- **67.** The identity is a theorem when the start is unchanged by a read and the result is unchanged by a final read. Outside that class the critic's Hadamard counterexample holds; the run itself needs a small new piece of code.
- **71.** The assignment breaks C and CP and is formally CPT-consistent, as the records already say. No phase enters: the CP-odd input is a one-frame offset in the read, put in by hand with its sign chosen.
- **77.** The oscillation phase does not bear on prediction 10, so it is a compatibility statement, not a test. What the step orders do fix is the reader's tau Yukawa, `T*` and the lightest neutrino mass; the sign of the excess is not predicted.
- **75.** The campaign's premise is wrong: the engine's read is an irreversible dephasing step, not a unitary. At the staked point it is about 2.1e-6 per frame, which is far weaker than the frame's "at a read a particle".
- **57.** `A_phys` is the lepton-minus-antilepton number per decay after washout, times n. The conversion `d = 8.92e-3` checks by hand. The 8/23 sphaleron factor follows from the standard formula but still needs a source opened.

Files, all under `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/wt-sci`:
- `engine/crates/holon-baryo/src/two_sector.rs`
- `engine/crates/holon-baryo/src/walk.rs`
- `conformance/baryo/overshoot1/CONST_TAU_WALK.md`
- `conformance/baryo/overshoot1/TWO_SECTOR_WALK.md`
- `conformance/omega/FRAME_JOIN1_RESULTS.md`
- `conformance/omega/FRAME_JOIN1_STAKE.md`
- `conformance/gravity/MISFITS.md`

