# TRACE-FRAME-1 blind review

Reviewer: a fresh agent (model opus), 2026-12-09, shown only `TRACE_FRAME1_STAKE.md` at `578e0cab` and the files it cites;
read-only; its numerical checks off the staked points (no count of L3 to L6 on GoldWorm's shape, no bound evaluated on any
core). Recorded as returned.

**Verdict: FREEZE AFTER FIXES.** The gates and lines hold up as machinery. The derivation (section 4), the edge (section 6),
one hypothesis of the bound, one device plant, and the wording of L7 must be fixed before a freeze. If the research lead wants
the X2 contact itself built on GoldWorm, MUST FIX 1 becomes a rewrite (a new form and new lines).

Checked by the reviewer: audit ADMITTED; every cited misfit is registered; no hedge words; 1,179,648; 589,824;
991,232 = 4 x 968 x 256; 8.0; 14.5/7 = 2.07; `exp_`'s constants (`LN2HI + LN2LO` error -5.50e-14, `k LN2LO` <= 1.07e-11,
Taylor remainder 1.03e-8); `sg cg = 0.01913` at h = 3/4096; TF5's algebra on X2 (kind 0 row `(cg, -i sg)`, kind 2
`(cg, +i sg)`, kind 5 `|det M| = sg cg`, `2|det M| = sin 2g`).

## MUST FIX

1. **Sections 0, 10 (L7), 13: no line tests the lead's theory as stated.** The theory is two things meeting through X2's
   reversible contact; neither FK nor FS contains a contact, a second thing or anything from X2. FK is A relabelled; FS is
   weight absorption (DeepSeek-V2). The contact appears only as an analogy (section 3) and as TF5 (X2 only). L7-DRASTIC
   "meets the research lead's theory" and L7-DRASTIC-TRADED would credit the theory with DeepSeek's cache halving. Fix: reword
   L7's branches to "on the two rewritings read here (FK, FS)"; state in section 0 that the theory's mechanism is addressed
   only by section 4.2 and TF5 and that no count line carries a contact. Alternative: add a form that uses the contact (for
   example the definite-controller step of Statement C as hard, controlled selection), which is a different model whose
   question is quality: a rewrite.
2. **Section 6: the edge sits below every value the record gives, and exactly on the predicted value.** The record's smallest
   "drastic" is 14.5/7 = 2.07; RATCHET section 3's 2-bit comparator is 423.2/211 = 2.006, which "any object must beat", so
   matching it does not beat it. Section 13 predicts FS's L4 at exactly R = 2, so L7 turns on `>=` against `>` at a ratio read
   off the shapes; section 5's "the edge came first" cannot be audited. Fix: take the edge strictly from the record
   (R > 2.006 or R >= 2.07), or give R = 2 its own cell; cite M-RETRODICTION-AS-PREDICTION and
   M-FOREIGN-DOMAIN-CORROBORATION (the fair table's word and RATCHET's stored-weight factor carried over to carried state).
3. **Section 4 row 1 contradicts the contract.** `R_u(0) x = <u,x> u` is the mean, not the centring; `SPEC_GOLDWORM`
   section 1: "The centring `I - u u^T` is not itself a member of `R_n(e)`." Fix: mean a member; centring the across part, not
   a member (it is `readSpan` over `u`'s complement at keep 0 if the class is widened). If widened, row 3's 193 numbers per
   member no longer holds; name the class once.
4. **Rows 3, 4, 5, 7 apply two standards.** Row 5: `c I` is a composition of members (`R_(e1)(c) R_(e2)(c) = c I` at width 2;
   48 coordinate members at head width). Row 3: with `e` unrestricted every square map is a composition; the row's own count
   says it is reached at m >= 192, contradicting "neither"; with `|e| <= 1` (`read_contracts`) compositions are contractions
   and never reach `proj`. Rows 4 and 7: by that standard every row of `qkv` and `proj` is an along sum too, so the label
   separates nothing. Fix: state the keep's range; rows 3 and 5 as compositions at a storage cost no less than the map (or
   unreachable under `|e| <= 1`); say plainly that by row 4's standard every dot product of the pass is an along sum, so the
   verdict's phrase adds no mechanism. Drop row 7's "form of `read_mixture`": attention averages P vectors, Nadaraya-Watson
   kernel regression, to be credited.
5. **Section 4.1's "derived" claim has three gaps.** (a) `F(q)` is unchanged by a common shift of every key and collapses when
   values coincide, so it determines the pairs only generically and up to the shift (about `96P - 48` numbers). (b) W reals
   hold any finite tuple injectively unless the state is continuous or Lipschitz in its inputs (or counted in f32 bits).
   (c) "On every core" is the wrong quantifier (the argument is over sequences for one core); reach one per tier over P tiers
   is not forced to be a fixed-width recurrence. Fix: restate with a continuity hypothesis or a bit count and the corrected
   dimension; credit Jelassi et al. 2024 (arXiv:2402.01032) and Arora et al. 2023 (Zoology, arXiv:2312.04927) as convergent.
6. **Section 8 and L2-VOID: "delta <= 0.3 so `e^(XLO + 2 Delta) <= tau`" is false.** At delta = 0.3, Delta = 0.600005 and
   `e^(XLO + 2 Delta) = 4.05e-38 > 2^-125 = 2.35e-38`; it holds only for Delta <= 0.328 (delta <= 0.164). Fix: delta <= 0.16,
   or carry `tau' = e^(XLO + 2 Delta)`; state which of `e^(XLO + Delta)` and `e^(XLO + 2 Delta)` the bound uses.
7. **TF4's plant cannot fire.** The `--gw` translator emits `__fadd_rn`, `__fmul_rn`, never merged, so `-fmad=true` alone
   changes nothing; GWP5 reads "`-fmad=true`, the rows emitting `a * b + c`". Fix: GWP5's wording and a printed count. TF0
   admits letter (c) (device not certified) while TF4 needs the device: require (a) for TF4 or read no device row under (c).
8. **TF2 decides L1.** Kernel FK = referee FK and referee FK = `lib.rs`, both EXACT, give L1-BITS; and a differing FK turns
   TF2 RED, so L1-DIFF can never fire (M-CONTROL-CANNOT-FAIL). Fix: drop the referee-against-`lib.rs` clause from TF2, or
   state that L1 is decided by TF2 and is a control.

## SHOULD FIX

1. **L4 and PL3 have no instrument:** the counting build marks loads; L4 counts bytes written and kept. Define L4's counter
   (bytes stored to cache regions and kept across steps), hold it in TF3; PL3 as "the FS cache tally doubled", which must
   print exactly twice; do not tie the plant to the predicted branch move.
2. **TF3:** the touched-bytes map has no plant (mark one byte per load: `tf_touch(n)` reads `n`, not `4n`). Define how counting
   is switched on: `$osum_dot_f32` and `$exp_f32` are shared with the MLP; use a global flag set on entry to attention and
   cleared on exit, and count A's GW attention the same way. Say which `n` `tf_touch` takes.
3. **L3 to L6 have no branch for a short work count.** Add a first branch; state each line's work count as a number; write
   the cell tests in integers (`count(A) >= 2 count(form)`).
4. **FK's gather cost is invisible:** P x 384 floats copied per block per step are scratch, outside L4 and L6, so FK reads
   EVEN while moving about twice the memory (M-INSTRUMENT-NOT-THE-STATEMENT). Print the gather's bytes beside L6; say FK's
   EVEN on L3 to L6 holds by construction; L3 is EVEN by construction for both forms.
5. **Section 8:** the f64 factor `1 + 2^-40` is too small (`10^5` terms give about `2^-36.4`; a library `exp` is used): use
   `1 + 2^-30` or directed rounding. The FS underflow term needs `sum_j |Wv_ij|` on the y-stage's `P 2^-149`; delta omits its
   underflow term; "<= 2 gamma_14" reads "<= 2.0002 gamma_14" (`e^(2 x 0.3466) = 2.0001`), the total still under `2^-19`.
6. **L2's strength:** add a plant subtler than a head swap (FS's first read omitting `SC`, or dropping address `t = p`); if it
   cannot reach L2-OUT the record says L2-BOUND certifies only gross faults. State that L5 depends on the data through `exp_`'s
   early return (FS's trajectory differs from A's).
7. **Statement C and TF5:** credit Jozsa and Linden 2003 (quant-ph/0201143) and Vidal 2003 (product evolution is efficiently
   simulable), on which clause 2 rests, rather than BARRINGTON-4 R2, R3, R5. "TF5 checks condition C's three clauses"
   overclaims: it checks clause 1 and the one-contact part of clause 3; reword; clause 3 "a state vector of `2^n` amplitudes",
   not "needs". "Condition C holds by construction" on GoldWorm is a label: a deterministic f32 program carries no amplitudes,
   so the class question does not arise, and "a count, never a class" follows without C. Move TF5 out of K-GATE or say why a
   red X2 gate voids GoldWorm's counts.
8. **Comparators and credits:** name the standard cache reductions beside L4's R (multi-query attention R = 4 at 4 heads,
   grouped-query attention, a bf16 cache R = 2, caching `h_t` and recomputing K and V) (M-BASELINE-STARVED). Credit Blanchard,
   Higham and Higham (IMA J. Numer. Anal. 2021) on log-sum-exp and softmax; Milakov and Gimelshein 2018; Dao et al.,
   FlashAttention, 2022; Nadaraya (1964) and Watson (1964).
9. **Section 1:** "its largest entry is `exp_(0) = 1`" is E's; w's largest is `1/z`; state what happens at `q_hh = 0`. The
   witnesses `readUnitary_add`, `dilatedRead_eq_kraus`, `dilatedRead_bloch`, `reach_onsite` support no step or gate: drop
   them or say where each is used.

## NOTES

1. The time order of sections 5 and 6 cannot be audited; with MUST FIX 2 applied it stops mattering.
2. "No value above `2^127`" does not prevent intermediate overflow; the step's refusal catches it; say L2-VOID fires on any
   refused step.
3. B2X's LX1 clause was written after its first run was seen (`d0174d96`); section 5's "certified" should cite XG3 and XG4
   only.
4. Row 9's "injective" depends on the space; "a copy of reach p" is enough.
5. Section 13's table is otherwise right under the stake's definitions; L7-DRASTIC-TRADED depends only on MUST FIX 2. With a
   strict edge from the record the stake's own figures predict L7-NOT-DRASTIC.
