# TRACE-FRAME-1 stake: attention written as the walk's frame at a model's scale, on lane GW

DRAFT 2026-12-09, revision 2: the blind review's fixes applied in one pass (`TRACE_FRAME1_REVIEW.md`, `e35ab3b5`; draft
`578e0cab`; section 16). Not for freezing by its drafter: the trace contract is shared with RATCHET and with the ladder, and
the freeze, the edge of section 6 and the choices of section 15 are the research lead's. **Nothing in this file has been
written, built or run.** Branch `stake/trace-frame1`, from `origin/main` `b19a6cfd`. Log: `conformance/omega/TRACE_FRAME1_LOG.md`.

## 0. The question, in one piece

The trace contract (`engine/kernel/SPEC_GOLDWORM.md`, frozen at `7e69974d`, section 1 and section 18 decision 10; the same
paragraph in the `SPEC_TRACE.md` draft) designates attention a travel, then a read: the walk's frame at a model's scale. Its
owed growth is a frame per tier. The research lead's theory (2026-12-09): two things carried through the kernel's frame and
meeting through the read's reversible contact (tier X2, `kernel/b2x`, `B2X_RESULTS.md`) "should allow a drastic improvement
in our classical computing goals in silicon", on the GoldWorm object.

This stake reads three things on GoldWorm's attention (RATCHET `d60123e7`, `experiments/trace_engine/src/lib.rs`, vendored
on `kernel/goldworm`):

1. **Does the frame reproduce the bound engine's attention?** In bits for the frame the contract designates (FK); within a
   derived bound for the frame that reads each address's own state (FS).
2. **What does each form store, and what does it cost?** Bytes of stored core, bytes of carried state, f32 operations and
   bytes read, per byte per layer, counted by the kernel, never timed.
3. **Is the difference drastic?** Against an edge taken from the record (section 6).

**What reaches the theory and what does not.** FK and FS are two rewritings of attention as a frame. Neither contains a
contact, a second spinor or any part of X2. The theory's mechanism, the two-thing contact, enters through the derivation of
section 4.2 (Statement C) and its gate TF5 on X2; no count line carries a contact. L7 therefore reads the theory on these two
rewritings only. A form that uses the contact on GoldWorm (a definite controller selecting what is read, Statement C's step) is
a different model whose question is quality; it is named in section 15 as the research lead's and RATCHET's choice.

The stake leads with a derivation (section 4): which parts of attention are members of the read's class, which are
compositions, and which are neither. The derivation predicts every count line's branch (section 13), so the count lines are
not blind; the equality lines read the kernel.

## 1. The spine

witness: `CIRISHolon.Read.read`
witness: `CIRISHolon.Read.dot_read`
witness: `CIRISHolon.Read.read_symm`
witness: `CIRISHolon.Read.read_axis`
witness: `CIRISHolon.Read.read_contracts`
witness: `CIRISHolon.ReadAny.readMat_mulVec`
witness: `CIRISHolon.ReadAny.read_eq_readSpan`
witness: `CIRISHolon.ReadAny.readSpan_along`
witness: `CIRISHolon.ReadAny.readSpan_symm`
witness: `CIRISHolon.Antiparticle.readUnitary_unitary`
witness: `CIRISHolon.Antiparticle.dilatedRead_bloch`
witness: `CIRISHolon.StraightLine.step1_one_cell_per_frame`
witness: `CIRISHolon.StraightLine.cone_frames`
witness: `CIRISHolon.StraightLine.run_bijective`
witness: `CIRISHolon.StraightLine.reach_onsite`

**What the spine proves, and where each is used.** `Read.lean` and `ReadAny.lean` prove, at width 3 and at every width, that
the read `R_n(e) x = e x + (1 - e) <n, x> n` (`readMat_mulVec`: the matrix `e I + (1 - e) n n^T`) keeps the part along its axis
exactly for every keep (`dot_read`; `readSpan_along`: `P_S (R(e) x) = P_S x`), is its own adjoint (`read_symm`,
`readSpan_symm`), fixes its axis (`read_axis`), and for `0 <= e <= 1` never lengthens a vector (`read_contracts`). Section 4
uses these to classify attention's parts (rows 3 to 7). `Antiparticle.lean` proves the read's reversible form
`U(n, theta) = cos theta 1 - i sin theta (n . s) (x) s_x` unitary (`readUnitary_unitary`) and equal to the read on Bloch
vectors when a fresh bath is traced (`dilatedRead_bloch`); section 3 and Statement C use them for the contact. `StraightLine.lean`
proves the walk's travel reaches one cell per frame (`step1_one_cell_per_frame`, `cone_frames`) and is a bijection
(`run_bijective`), and that a read at one site adds no reach (`reach_onsite`); section 4.1 uses them for attention's travel
and for the reads after the gather, which act at the reading address alone. No gate or line re-tests a theorem.

**Hypotheses, and which the stake constructs.** The class read here is `R_n(e)` with `n` a unit axis and `0 <= e <= 1` (the
contract's `gw_read` admits `e` in `[0, 1]`). `dot_read` needs a unit axis; the identity used, `a . f = a . R_(a/|a|)(e) f` for
every `e`, constructs the unit axis `a / |a|` for every `a != 0`. The weight axis `w` is never zero: its largest entry is
`1 / z >= 1 / P`. The score axis `q_hh` is zero only on a core that makes it so; then every score is `0` and the weights are
uniform, the identity reads `0 = 0`, and no unit axis is constructed or needed. `dilatedRead_bloch` needs a unit axis and a
fresh bath: TF5 constructs both on X2 (axis `e_3`, bath `|0>`). `step1_one_cell_per_frame` and `run_bijective` carry no
hypothesis beyond the walk's own sub-steps; section 4.1 states that attention's travel meets neither property.

misfits: M-SPINE-UNREAD, M-LABEL-WITHOUT-MECHANISM, M-TAG-AS-PROPERTY, M-SOLVED-THEN-PREDICTED, M-RETRODICTION-AS-PREDICTION,
M-FOREIGN-DOMAIN-CORROBORATION, M-VACUOUS-SUCCESS, M-NO-HEAD-TO-HEAD, M-BASELINE-STARVED, M-REDISCOVERY-UNCREDITED,
M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-BOUND-HYPOTHESIS-UNMET, M-PROBE-EIGENSTATE,
M-INSTRUMENT-NOT-THE-STATEMENT, M-WORD-NAMES-THE-WRONG-QUANTITY, M-LEGS-SHARE-A-FOOT, M-DEVICE-CLASS, M-PROVENANCE-OVERREACH,
M-LOOP-BLIND, M-HOMOG, M-NONBIJECTIVE-STEP, M-INEQUALITY-READ-AS-EQUALITY, M-SCREEN-SCOPE-UNSTATED

How each stands:
- **M-SPINE-UNREAD.** The spine's read, its along part, its reversible form and the walk's reach are named above, each with
  its use; no line re-tests a theorem.
- **M-LABEL-WITHOUT-MECHANISM, M-TAG-AS-PROPERTY.** By the standard of section 4 row 4, every dot product of the forward pass
  (each row of `qkv`, of `proj`, of the output table) is an along sum of a member: the label separates nothing and adds no
  mechanism. The stake gives it no weight. What the derivation does carry is which axes are set by the state (rows 4 and 7)
  and which part is neither (row 6). FK is A's arithmetic plus a gather; its four count lines are EVEN by construction
  (section 13). FS changes the mechanism, and its equality is line L2.
- **M-SOLVED-THEN-PREDICTED, M-RETRODICTION-AS-PREDICTION.** Section 13 derives each count line's branch from the contract's
  shapes; the run counts. The count lines are not blind, and the record says so. The edge of section 6 was moved after the
  review pointed at FS's carried state sitting exactly on the draft's edge (section 5).
- **M-FOREIGN-DOMAIN-CORROBORATION.** The edge's two sources are a ratio of table rows (`CLAUDE.md`) and a ratio of stored
  weights (RATCHET); both are carried over to bytes and operations of attention. Section 6 states this and takes the larger.
- **M-VACUOUS-SUCCESS.** The synthetic cores are themselves a hash of each entry's address (`SPEC_GOLDWORM` section 9): on
  them every map is "traced" for free. No storage line counts a synthetic core's generator as a saving; L3 and L4 count the
  bytes a form holds for a fitted core of the same shape. Every gate and line states its work count; a short count fires the
  line's first branch or turns the gate RED (K-COUNT).
- **M-NO-HEAD-TO-HEAD, M-BASELINE-STARVED.** Every count line compares two forms on the same core, the same bytes and the
  same layers, each form held first to A by its equality line, each given the same history (every previous step's carried
  state). The standard cache reductions on the same object are printed beside L4 as comparators (section 10).
- **M-REDISCOVERY-UNCREDITED.** FS is weight absorption (DeepSeek-AI, 2024) with the latent the full normed state; the
  weighted sum is Nadaraya-Watson kernel regression; the recurrence bound of section 4.1 is Jelassi et al.'s and Arora et al.'s;
  Statement C's clause 2 is Jozsa and Linden's and Vidal's. All credited in section 14. Nothing here is called new.
- **M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL.** Every plant names where it is planted, the gate or line it must turn,
  and where it is nonzero; for every plant whose landing depends on the cores, the referee prints its count of changed values
  (or of entries outside the bound), committed before the gate or line that reads the plant first runs; a plant whose count is
  zero is replaced by a ruling before that run. L1 is read by the line, not decided by a gate (TF2 holds the kernel to the
  referee only).
- **M-BOUND-HYPOTHESIS-UNMET.** Section 8's bound holds on finite values, on steps the lane does not refuse, with
  `(P + 193) u < 1` and `delta <= 0.16`; the referee checks each per entry, and L2 fires `L2-VOID` where any fails.
- **M-PROBE-EIGENSTATE.** TF5's clause (i) uses eigenstate controllers on purpose; its clause (ii) runs the controller `|+>`,
  off the generator's eigenstates, so a contact that does nothing cannot pass.
- **M-INSTRUMENT-NOT-THE-STATEMENT, M-WORD-NAMES-THE-WRONG-QUANTITY.** "Bytes read" names distinct bytes of stored core and
  carried state loaded in one step, not load instructions executed and not the gather's copies (printed beside L6); "carried
  state" names distinct bytes stored into the cache regions and kept across steps; "f32 operations" names executed `f32.add`,
  `sub`, `mul`, `div`, `sqrt` inside attention. Each is counted by the kernel's counting build and held to the referee (TF3).
- **M-LEGS-SHARE-A-FOOT.** L1 compares the kernel's FK with RATCHET's `lib.rs` (R-N's files): separate texts. L2's bound is
  evaluated by the referee from magnitudes, never from either form's output.
- **M-DEVICE-CLASS, M-PROVENANCE-OVERREACH.** The device is held to the kernel's bits (TF4), never to a tolerance; every file
  is named by commit and digest (sha256), never by which build ran.
- **M-LOOP-BLIND.** "Loop" means program loops over indices; no holonomy is read.
- **M-HOMOG, M-NONBIJECTIVE-STEP.** Section 4.1 states that attention's travel is a gather of reach `p`, not the walk's travel
  of reach one, and a copy, not a bijection. No locality claim is staked.
- **M-INEQUALITY-READ-AS-EQUALITY.** L2 reads FS within a bound; it is never reported as equality.
- **M-SCREEN-SCOPE-UNSTATED.** `PRIOR_ART.md` holds no row on attention, softmax or fast weights (searched 2026-12-09 for
  attention, softmax, fast weight, Hopfield, transformer, DeltaNet); section 14 lists the works cited, as proposals.

## 2. The object, from the code

GoldWorm's attention at byte position `p` in block `l` (`lib.rs` at `d60123e7`, lines 129 to 151; `SPEC_GOLDWORM` section 4,
steps 2.1 to 2.5). Width `D = 192`, four heads of `HD = 48`, `P = p + 1` addresses read. Every value f32; every sum left to
right from `+0.0`; no fused multiply-add.

1. `h = LN(x_p)`: the mean (the read `R_u(0)` about the uniform axis), the centring (what that read takes off), the rescale and
   the stored affine (`SPEC_GOLDWORM` section 3, item 3).
2. `qkv[o] = sum_i W[o, i] h_i`, `o < 576`: one stored map `W` (`576 x 192`, the core's `l.qkv`). `q = qkv[0..192]`,
   `k_p = qkv[192..384]`, `v_p = qkv[384..576]`. `k_p` and `v_p` are appended to the cache (`KC`, `VC`).
3. Per head `hh`, for `t = 0 .. p`: `s_t = (sum_j q[48 hh + j] KC[t][48 hh + j]) * SC`, `SC = 1 / sqrt(48)` in f32.
4. `mx = max_t s_t` (first strict maximum in `t` order, from `-inf`); `E_t = exp_(s_t - mx)`; `z = sum_t E_t` in `t` order.
5. `o[48 hh + i] = sum_t (E_t / z) * VC[t][48 hh + i]`, the quotient formed first, in `t` order from `+0.0`.
6. `x_p = x_p + sum_i proj[j, i] o_i` for each `j`: the stored map `proj` (`192 x 192`), then the tier sum.

What the bound engine carries per sequence: `KC` and `VC`, `2 x 6 x 256 x 192` f32. What it stores in the core for attention:
`qkv` and `proj` per block, `147,456` floats a block (`SPEC_GOLDWORM` section 5: "attention 884,736" over six blocks).

## 3. The frames, written on the object

Two forms are read beside A (the bound engine's attention, section 2).

**FK, the frame the contract designates** (travel through the stored maps). Steps 1, 2 and 6 as A.
- **The travel:** the gather. Every earlier address's key and value rows, `KC[t]` and `VC[t]` for `t = 0 .. p`, are copied in
  `t` order into a stack at the reading address `p`. A copy of reach `p`: exact, no arithmetic.
- **The read, first:** per head, the controller's state sets the axis `a = q_hh` (address `p`'s state through the stored map);
  the thing read is each gathered key `k_t,hh`. The along sum `a . k_t,hh` is taken, in A's order, and multiplied by `SC`.
- **The axis rule:** A's step 4 (`mx`, `exp_`, `z`) and the quotients `w_t = E_t / z`. It turns the first read's outcomes into
  the second read's axis.
- **The read, second:** the axis is `w = (w_0, ..., w_p)`, in address space; the things read are the gathered value channels
  `f_i = (v_0,i, ..., v_p,i)`. The along sum `w . f_i` is `o_i`, in A's order.

**FS, the frame that reads each address's own state.** Step 1 as A; the cache holds `h_t` (the normed state of address `t` in
block `l`, 192 floats) in place of `k_t` and `v_t`.
- **The axis:** per head, `q_hh = Wq_hh h_p` (48 sums of 192), then `ã_hh = Wk_hh^T q_hh` (192 sums of 48): address `p`'s
  state sets an axis in the state space of every other address.
- **The travel:** the gather of `h_t`, `t = 0 .. p`.
- **The read, first:** `s_t = (ã_hh . h_t) * SC`: the along sum about `ã_hh` on address `t`'s own state.
- **The axis rule:** as FK.
- **The read, second:** `y_hh = sum_t w_t h_t` (192 along sums in address space), then `o_hh = Wv_hh y_hh` (48 sums of 192).
- Step 6 as A.

In reals FS equals A: `q . (Wk h_t) = (Wk^T q) . h_t` and `sum_t w_t (Wv h_t) = Wv (sum_t w_t h_t)`. In f32 the sums are
associated differently, so FS is held to A within the bound of section 8 (line L2), never in bits.

**What the two-thing contact supplies that the one-thing read does not.** The one-thing read `R_n(e)` takes its axis and keep
from the frame, never from another thing. The contact `U_read(n, g) = cos g I - i sin g (n . s_A) (x) s_(1,B)` (X2's E-COUP;
with the bath traced it is the read, `dilatedRead_bloch`) makes what happens to `B` depend on `A`'s state: with `A` in an
eigenstate of `n . s_A` with eigenvalue `lambda = +-1`, `U_read |a>|b> = |a> (cos g - i lambda sin g s_1)|b>`, so `A`'s value
decides which turn `B` takes, exactly, and `A` is unchanged (B2X: `W(x)` is controlled on `A` and returns its input on `|00>`
and `|01>`). FK and FS share that structure: one address's state decides the axis with which the others are read. Two
differences are stated, not absorbed: the contact's control is two-valued (`lambda = +-1`) where attention's controller sets a
continuous axis; and the contact's dial `g` (the keep `e = cos 2g`) has no place in attention, whose reads take only the along
part, where every keep gives the same value (`readSpan_along`).

## 4. The derivation: which parts are reads

The class is `R_n(e)`, `n` a unit axis, `0 <= e <= 1`. Its members are square, symmetric and positive semidefinite, and for
`e` in `[0, 1]` each is a contraction (`read_contracts`); a composition of members is a contraction with nonnegative
determinant.

| # | part (section 2) | a member of `R_n(e)`, a composition of members, or neither | what it is |
|---|---|---|---|
| 1 | the norm's mean | **member**, `R_u(0)` at width 192 (already in the contract) | the read about the uniform axis |
| 1b | the norm's centring `x - R_u(0) x` | **neither**: `I - u u^T` has eigenvalue `0` on `u`, and every member fixes its axis (`SPEC_GOLDWORM` section 1) | the read's across part |
| 2 | the norm's rescale and affine | **neither** (not linear in the state; a stored diagonal affine) | core arithmetic and stored core |
| 3 | `qkv` and `proj` | **neither.** `qkv` is `576 x 192`, not square; a composition of members is a contraction with nonnegative determinant, so it reaches no map of norm above `1` or negative determinant, and a general `proj` is outside it | stored maps, stored core |
| 4 | the score `q . k_t` | **the along sum of a member** about the unnormalised axis `q`: `q . k = q . R_(q/|q|)(e) k` for every `e` (`dot_read`, `read_symm`, `readSpan_along`). By this standard every dot product of the pass is an along sum; the content is that the axis `q` is set by another address's state | in bits, the read's first sum `$osum_dot_f32(a, f)` of `$read_axis_f32` |
| 5 | the multiply by `SC` | applied as A applies it, to the scalar score: **neither** (at width 1 the one member is the identity). Applied instead to `q` at width 48, it is a composition of 48 coordinate members with keep `SC` (`0 < SC < 1`), with other bits | a stored constant |
| 6 | `mx`, `exp_`, `z`, `E_t / z` | **neither.** A member is linear; `exp_` is not, and `w = E / z` is homogeneous of degree zero in `E`. `z = 1 . E` alone is the along sum about the uniform axis in address space, the norm's own axis | **the axis rule:** a Gibbs weighting (Bridle 1990) mapping the first read's outcomes to the second read's axis, on the simplex. As `SC -> 0` its axis tends to the uniform axis (the second read becomes the mean over addresses); as `SC -> inf` it tends to a coordinate axis (one address is read) |
| 7 | the weighted sum `w . f_i` | **the along sum of a member** about the unnormalised axis `w` in address space, on each value channel; the keep does not enter (`readSpan_along`) | in bits, `$osum_dot_f32(w, 1, f, 192, P)`; with `w` on the simplex, the weighted average of the values: Nadaraya-Watson kernel regression with the exponential kernel |
| 8 | the add into the stream | the contract's ordered sum over tiers | the tier sum |
| 9 | the gather of `k_t, v_t` (FK) or `h_t` (FS) | **neither, and not the walk's travel** (section 4.1) | a copy of reach `p` |

**The verdict.** Attention is not a member of the read's class and not a composition of members: it is nonlinear in the state
(rows 1b, 2 and 6, and the products of row 4 are bilinear in two addresses' states). Its two mixing stages are each an along
sum about an axis set by the state, the first by the controller (the query at `p`), the second by the axis rule; that a dot
product is an along sum is a label (row 4), and the derivation's content is which axis the state sets. The keep `e` is unread
in both. Between them sits the axis rule (row 6), which is neither and has no counterpart in the contract: it is the one part
the frame per tier must add as a new kind of part. Around them sit stored maps (row 3) that the frame does not remove.

### 4.1 The travel

The walk's travel reaches one cell per frame (`step1_one_cell_per_frame`, `cone_frames`) and is a bijection
(`run_bijective`). Attention's travel reaches every earlier address in one tier and copies: reach `p`, and not a bijection.
After the gather, both reads act at the reading address alone (`reach_onsite`: no further reach). So attention is the walk's
frame at a model's scale only with a travel that has neither of the walk's two properties.

The walk's travel at a model's scale, if it carries a state of fixed width `W` from address to address, is a recurrence (the
class of linear-recurrent token mixers: Katharopoulos et al. 2020; Schlag, Irie and Schmidhuber 2021; Gated DeltaNet, Yang,
Kautz and Hatamizadeh 2025, which Qwen3.5 uses in 18 of its 24 mixers, RATCHET `OBJECT_DESIGN.md` section 0). **Derived, for
one core, over the sequences of `P` addresses:** for a fixed head, A's output at a later address is
`F(q) = sum_t e^(q . k_t) v_t / sum_t e^(q . k_t)` for whatever query `q` arrives. `F` is unchanged by a common shift of every
key, and for keys in general position (distinct after the shift, values nonzero) the functions `e^(q . k_t)` are linearly
independent, so `F` determines the pairs up to that shift: `96 P - 48` numbers per head on an open set of sequences. A carried
state that is a continuous function of the inputs and serves every later query is then a continuous injection of that open
set, which needs `W >= 96 P - 48` (invariance of domain). This is the known lower bound for fixed-state mixers on recall
(Jelassi et al. 2024; Arora et al. 2023), a convergent finding credited to them. A recurrence is therefore a different model:
its question is quality, not equality, and it is not read here (section 15).

### 4.2 The classical point, derived

**Statement C.** Let `n` things each be carried as its own state, and let every contact act with its controller in a definite
state: an eigenstate of the contact's generator on the controller (for `U_read(n, g)`, an eigenstate of `n . s_A`). Then

1. each contact leaves the controller unchanged and applies one fixed `2 x 2` unitary (`readUnitary_unitary`) to the
   controlled thing, chosen by the controller's eigenvalue (section 3): one thing decides what happens to another, exactly;
2. a product state stays a product: after any sequence of such contacts the whole is carried in `2 n` amplitudes, and each
   contact costs one `2 x 2` update; the cost is linear in the number of things and the number of contacts. Evolution that
   stays in product states is classically simulable at that cost (Jozsa and Linden 2003; Vidal 2003), a convergent finding;
3. without the condition, one contact on a controller off its eigenstates leaves the product states (for `A = |+>`, `B = |0>`:
   concurrence `sin 2g`, X2's `C_max`), and the general state of `n` things is a vector of `2^n` amplitudes.

The walk's computing reach rests on superposed controllers: BARRINGTON-2 and C44 (the contact is an entangler, dense in SU(4)
with one thing's frames), BARRINGTON-4 R2 (walk with the linear CPTP read: BQP) and R3 (the read is Born measurement, not
postselection). A definite controller gives a controlled step and nothing more.

**On the model.** GoldWorm's forward pass is a deterministic f32 program: it carries no amplitudes, so the question of a
complexity class beyond the program's own does not arise, and Statement C is not needed for it. **Consequence for the
theory:** any improvement a frame gives GoldWorm on silicon is a count (bytes, operations), never a change of complexity
class. Gate TF5 checks clause 1 and the one-contact part of clause 3 on X2, the certified two-thing tier; clause 2 is the
cited theorem, not run.

## 5. What was already seen

- **The derivation of sections 4 and 13** was worked by the drafter while drafting: FK's arithmetic is A's (every count line
  EVEN by construction); FS holds the same four maps (L3 EVEN by construction), carries `192` floats per address per block
  against A's `384` (L4 at exactly `2`), does `192` multiplies per address per head in each mixing stage against A's `48` (L5
  below `1`), and reads distinct bytes between `1` and `2` times fewer (L6). For FS at `P = 256` on the GoldWorm shape the
  drafter worked by hand the per-step bytes of maps plus carried rows, `1.25` times fewer than A. No count was taken by any
  instrument.
- **The edge.** The draft (`578e0cab`) staked `R >= 2`, from the same two sources, read before the derivation was worked. The
  blind review showed that edge sits below both sources' values and exactly on FS's L4 ratio. This revision takes the record's
  smallest drastic ratio, `29/14` (section 6), with FS's L4 ratio of `2` already known; the move makes the line stricter, and
  under it the derivation predicts L7-NOT-DRASTIC (section 13).
- **The bound's size.** The drafter guessed the order of section 8's bound on GoldWorm's synthetic scales (`SPEC_GOLDWORM`
  section 9) at `1e-2` to `1e-1` of the largest value magnitude; no core entry was read for it.
- **Scratch arithmetic, off every staked point:** `exp_`'s constants only (section 8, `epsilon_E`).
- **X2** (`B2X_RESULTS.md`, `934a9705`): XG3 (the dilated read, worst `3.3e-16`) and XG4 (the keep law on `|+0>`, worst
  `3.3e-16`) GREEN, with their plants convicted. TF5's outcome follows from X2's contract and those certified bits; it is a
  gate on the instrument, not a blind read.
- **Lane GW**: steps 0 to 2 committed on `kernel/goldworm` (`0c986002`: R-N, R-W, H-R equal on 16 of 16 `gw-logits` pins;
  RATCHET's `S32`/`T2` digest matched); the lanes kernel merged at `5f126445`; no WAT fragment, no letter. No frame code exists.

## 6. The edge for "drastic", from the record

`R` is the bound engine's count divided by the form's count (larger is better for the form). Both sources below carry a ratio
from another domain over to bytes and operations of attention (M-FOREIGN-DOMAIN-CORROBORATION); the edge takes the larger.

- `CLAUDE.md` ("How to hold the line", the research lead's ruling of 2026-12-07): "The frame leads drastically: 14.5 rows of
  18, twice the smooth GUT's 7 and seven times the Standard Model's 2." The smallest ratio the record calls drastic is
  `14.5 / 7 = 29/14 = 2.0714`.
- RATCHET's `OBJECT_DESIGN.md` at `d60123e7`, section 2 (computed): on the phone budget "generation can at most roughly double
  the weights a token uses per byte read"; section 3: the comparison any object must beat includes 2-bit computed codes, which
  take int4 Qwen from `423.2` MB to `211` MB, a factor of `2.006`, which a drastic form must exceed.

**The edge: `R >= 29/14` is drastic**, tested in integers as `14 count(A) >= 29 count(form)`. The cell edges of every count
line are `R = 1` and `R = 29/14`. A stricter edge is on the record too: the trace gave this lane's MLPs a factor of `8.0`
(dense `1.77` M parameters, RATCHET `OBJECT_DESIGN.md` section 2, against the traced `221,184` floats at `q = 32`,
`SPEC_GOLDWORM` section 5); it is offered to the research lead in section 15, not staked.

## 7. The kernel tier and the instrument

**The tier:** lane GW's kernel (`SPEC_GOLDWORM`, `kernel/goldworm`), certified with its letter, extended by one fragment
`src/g1_frame.wat` at the model's width: the gather (`$tf_gather_f32`: copy `P` rows of a given stride into a contiguous
stack), FK's attention (`$tf_attn_fk`) and FS's (`$tf_attn_fs`) on GW's primitives (`$osum_dot_f32`, `$exp_f32`) and the
same numerics, the FS cache region, and the exports `tf_step(byte, form)` (`form` 0 for A, GW's own `$gw_attn`; 1 for FK; 2
for FS), `tf_attn_out(l, hh)` (the 48 values of `o_hh` at the last step), `tf_counts()`, and the calibration exports
`tf_calib_dot(n)` and `tf_touch(n)` (`n` in `{1, 48, 192}`).

**The counting build** `kernel_count.wasm` is made from the same text by inserting: after each f32 `add`, `sub`, `mul`, `div`,
`sqrt`, one `i64` increment of the operation counter; after each load from `CORE` or a cache region, one mark per byte loaded
in the step's touched-bytes map; after each store into a cache region, one mark per byte in the carried-bytes map. Every
insertion is guarded by a global flag `$tf_counting`, set on entry to the attention function of the form being run (`$gw_attn`
for A, `$tf_attn_fk`, `$tf_attn_fs`) and cleared on its exit, so the shared primitives count inside attention and nowhere else
(the MLP's calls are not counted). `tf_calib_dot(n)` sets the flag, calls `gw_dot(n)`, and clears it; `tf_touch(n)` sets it,
loads `n` consecutive f32 of `CORE`, and clears it. TF3 holds the counting build's logits to the plain build's.

**The device** is GW's `--gw` translation of the fragment (`SPEC_GOLDWORM` section 10), held to the kernel's bits; it runs only
when lane GW's letter is (a). X2 (width 2, `kernel/b2x`) is the certified pattern for the contact and the instrument of TF5
only.

**The tier's contract is owed before any fragment:** `SPEC_TF1.md`, committed alone, binding names, offsets, the FS operation
order, the counting build's insertion rule and the region (the first `0x10000`-aligned region above the joined kernel's last,
assigned by the research lead as for X2). It moves no gate, bar, plant, line or branch of this stake.

**The referee:** `holon-kernel-ref/src/trace_frame.rs`, FK and FS in Rust on the vendored `lib.rs` leaves, operation for
operation with the fragment, with the same three counters; and the f64 evaluator of section 8's bound.

**Scheduler** (every build and run): `~/.local/bin/grace-sched run --owner holon --kind "TRACE-FRAME-1 <step>" --peak <GB>
--priority low --wait 86400 -- env RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/emoore/CIRISHolon/.claude/target-trace-frame
CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo ...`; device jobs inside `flock -w 86400
/home/emoore/CIRISHolon/.claude/gpu.lock` under the machine rules.

## 8. Derived tolerances

`u = 2^-24`; `gamma_n = n u / (1 - n u)` (Higham 2002, section 3.1); a sum of `n` products formed left to right without fused
multiply-add satisfies `|fl(x . y) - x . y| <= gamma_n sum |x_i y_i| + n 2^-149` (the second term for products below
`2^-126`).

**`epsilon_E = 2^-19`, `exp_`'s relative error on `[XLO, 0]`.** With `k = floor(x LOG2E + 0.5)`, `|r| <= 0.3466`. `LN2HI` has
15 significant bits and `|k| <= 126`, so `k LN2HI` is exact and `x - k LN2HI` is exact (Sterbenz; `r = x` at `k = 0`);
`k LN2LO` rounds by at most `1.1e-11`; `LN2HI + LN2LO - ln 2 = -5.5e-14`, times `|k| <= 126`. So
`|r - (x - k ln 2)| <= u |r| + 2e-11`, relative `2.2e-8` on `e^r`. The degree-7 Taylor remainder at `|r| <= 0.3466` is
`1.03e-8` relative; the coefficients' rounding adds `3e-10`; Horner's rounding in f32 is at most
`gamma_14 sum |c_j r^j| / p(r) <= 2.0002 gamma_14 = 1.6692e-6` (`e^(2 x 0.3466) = 2.0001`). The multiply by `2^k` is exact for
normal results. Total `1.702e-6 <= 2^-19 = 1.907e-6`. Below `2^-126` the error is absolute, at most `2^-150`; for arguments
below `XLO`, where `exp_` returns `0`, it is the true value, at most `e^XLO = 1.22e-38`.

**The FS bound, per output entry.** For one block, head and address `p`, with `P = p + 1`, `q` the query (the same bits in A
and FS), `h_t` the normed states (the same bits: FS is fed A's states, line L2), `Wk`, `Wv` the head's rows, evaluated by the
referee in f64:
- `G_t = sum_(i, j) |q_j| |Wk_(j,i)| |h_(t,i)|`; `delta = SC (gamma_241 max_t G_t + 240 2^-149) + 2^-149`. Each form's score is
  within `delta` of the real-arithmetic score `sigma_t = SC q^T Wk h_t` (A: `gamma_48` on the 48-sum over keys rounded within
  `gamma_192`; FS: `gamma_192` over `ã` rounded within `gamma_48`; `(1 + gamma_a)(1 + gamma_b) <= 1 + gamma_(a+b)`; one
  rounding for `SC`).
- `Delta = 2 delta + 88 u` (the max and the subtraction `s_t - mx`, whose rounding is at most `u |s_t - mx|`, with
  `|s_t - mx| <= 88` wherever `exp_` is not `0`).
- `kappa = e^(2 Delta) ((1 + epsilon_E) / (1 - epsilon_E)) ((1 + u) / (1 - gamma_P)) - 1`, which bounds `|w_t / w*_t - 1|`
  for each form against the real softmax `w*` of `sigma` (the numerator `E_t` and the sum `z` each within `e^Delta (1 +
  epsilon_E)`, `z` within `gamma_(P-1)` more, one division). The absolute terms: where `exp_` returns `0`, the true weight is
  at most `e^(XLO + Delta)` over a true sum of at least `e^(-Delta)`, so `w*_t <= e^(XLO + 2 Delta) <= tau = 2^-125` when
  `Delta <= 0.328`, which `delta <= 0.16` secures; where the result is below `2^-126`, `2^-150` over `z >= 1` (the maximum's
  term is `exp_(0) = 1`). Each weight carries `2 tau` absolute.
- `V_(t,i) = sum_j |Wv_(i,j)| |h_(t,j)|`, `M_i = max_t V_(t,i)`, `S_i = sum_t V_(t,i)`, `N_i = sum_j |Wv_(i,j)|`.
- Each form's `o_i` is within `[(1 + kappa)(1 + gamma_(P+192)) - 1] M_i + 2 tau (1 + gamma_(P+192)) S_i
  + (P + 192) 2^-149 (1 + N_i)` of the real `o*_i = sum_t w*_t (Wv h_t)_i` (A: `gamma_192` on the values, `gamma_P` on the sum;
  FS: `gamma_P` on `y`, then `gamma_192` on `Wv y`, the `y` stage's underflow carried through `N_i`; `sum_t w*_t = 1`).
- **`B_i` = twice that**, multiplied by `1 + 2^-30` for the f64 evaluation (sums of at most `10^5` nonnegative terms, error at
  most `10^5 x 2^-53 = 1.1e-11 < 2^-36`, and the library `exp` within one ulp).

Hypotheses the referee checks per entry, and which line L2 constructs: finite inputs; a step the lane does not refuse (an
intermediate overflow refuses the step); `P <= 256`, so `(P + 193) u < 1`; and `delta <= 0.16`. Where any fails, L2 fires
`L2-VOID`. The bound is a worst-case forward bound: it convicts a structural fault (a wrong head, a wrong address, a dropped
term); PL2b reads whether it convicts a dropped scale.

**`tol_short = 1e-12`** for TF5: X2's own derived tolerance (`SPEC_B2X` section 9), for at most two complex products and a sum
per amplitude after one contact.

## 9. Gates, each with its plant

Every gate of K-GATE GREEN and every plant CONVICTED before any line is read; a red gate means no line is read. Every gate
prints every row and every red row, and its work count.

- **TF0 lane GW certified** (1 letter). `engine/kernel/GOLDWORM_RESULTS.md` on the branch the tier builds on carries letter (a)
  or (c), with GW0, GW2, GW-RD, GW-SM, GW1, GW3 (R-N, R-W, H-R, H-W, H-S), GW4 and GW5 GREEN, EXACT. Under (c) TF4 is not run
  and no device row is read; the lines are read on the kernel. *Plant (host):* TF0 run against a copy of the results file whose
  letter is (d); TF0 must turn RED, and the plant fails if TF0 stays GREEN. Nonzero in: the one letter field.
- **TF1 regime** (1 module). The joined kernel with `g1_frame.wat` imports nothing, uses only `SPEC_GOLDWORM` section 6's
  instruction list in the new functions, declares the memory line `SPEC_TF1` binds, and every earlier lane's pins (GW's
  included) regenerate byte-identical, EXACT. *Plant (fragment copy):* a `Math.exp` import; TF1 must turn RED (1 import), and
  the plant fails if TF1 stays GREEN. Nonzero in: the module's import section.
- **TF2 kernel against referee** (every pin of L1 and L2, both forms). FK's and FS's logits, states and `tf_attn_out` values
  from the kernel equal the referee's in bits, EXACT. The referee is not held to `lib.rs` here; L1 reads that. *Plant (kernel
  copy):* FK's second read forms `(E_t * v) / z` in place of `(E_t / z) * v`; TF2 must report the pins DIFF; the referee
  prints the count of `S32`/`T1` step-0 logits the plant changes, committed before TF2 first runs, and the plant stands only if
  that count is nonzero. The plant fails if TF2 reports EXACT. Nonzero in: every weighted-sum entry whose product rounds
  differently in the two orders.
- **TF3 the counters** (every count of L3 to L6, three forms, and 6 calibration calls). The counting build's logits equal the
  plain build's, EXACT; its three counts equal the referee's for A, FK and FS, EXACT; `tf_calib_dot(n)` reads `2 n` f32
  operations and `tf_touch(n)` reads `4 n` bytes, for `n` in `{1, 48, 192}`, EXACT. *Plant a (counting-build copy):* the
  increment after `f32.add` removed; `tf_calib_dot(48)` then reads `48`, not `96`; TF3 must turn RED, and the plant fails if
  it stays GREEN. Nonzero in: every add. *Plant b (counting-build copy):* one mark per load in place of one per byte;
  `tf_touch(48)` then reads `48`, not `192`; TF3 must turn RED, and the plant fails if it stays GREEN. Nonzero in: every load.
- **TF4 the device** (every pin of L1 and L2, both forms; run only under letter (a)). The device's values equal the kernel's at
  blocks of 32 and 256 threads, twice, EXACT, with `SPEC_GOLDWORM` section 10's PTX gate. *Plant:* GWP5's form, the device
  built with `-fmad=true` and the rows emitting `a * b + c`; TF4 must turn RED (the PTX gate, and the pins DIFF, whose count
  the referee prints before TF4 first runs); the plant fails if TF4 stays GREEN. Nonzero in: every product followed by an add.
- **TF5 the classical point on X2** (8 widths x 3 probes = 24 runs). On X2 (`kernel/b2x` at `d0174d96`, or the join of the
  forks carrying X2's pins byte-identical), for each `h` of X2's `H = {3/4096, 3/512, 3/128, 3/16, 1/2, 1, 3/2, 2}`:
  `x2_init(0, 0, kind)`, then `x2_contact(h, 1)` (`U_read(e_3, g)`, generator `s_3 (x) s_1`); `M` is the `2 x 2` matrix of the
  four amplitudes (rows `A`, columns `B`, from `x2_amp`), `cg = 1 / sqrt(1 + h/2)`, `sg = sqrt(h/2) cg`.
  (i) kinds 0 and 2 (`A = |0>`, `|1>`; `B = |0>`): `|det M| <= tol_short`; the row of `A`'s state is `(cg, -i lambda sg)`
  with `lambda = +1` for kind 0 and `-1` for kind 2, and the other row is `0`, each within `tol_short`. (ii) kind 5
  (`A = |+>`, `B = |0>`): `|2 |det M| - 2 sg cg| <= tol_short`, and `2 sg cg > 1e-6`. EXACT on the count 24/24. *Plant
  (host):* clause (i) run on kind 5 in place of kind 2; `|det M| = sg cg >= 0.0191` at the smallest `h`, above `tol_short`;
  TF5 must turn RED, and the plant fails if TF5 stays GREEN. Nonzero in: the controller `|+>`, off the generator's
  eigenstates, at every `h` (`sg >= 0.0191`). TF5 is outside K-GATE: a red TF5 voids Statement C's record, not the lines,
  which carry no contact.
- **TF6 the bound covers rounding** (`S32` and `S64` on `T2`: 2 x 256 x 6 x 4 x 48 = 589,824 entries). A against A with the
  second read's sum taken in reverse `t` order (a pure reassociation, which section 8's analysis covers): every entry within
  `B_i`, EXACT on the count. *Plant (referee copy):* `B_i` multiplied by `2^-30`; TF6 must turn RED on at least one entry;
  the referee prints the count of entries the shrunk bound fails, committed before TF6 first runs, and the plant stands only
  if it is nonzero. The plant fails if TF6 stays GREEN. Nonzero in: every entry where the reversed sum differs from A's.

## 10. Lines and branches

Within each line the branches are tested top to bottom; exactly one fires. Every count line is read once per form, FK and FS.

**Line L1: FK reproduces A in bits** (the kernel's FK against R-N's `lib.rs` files: the `gw-logits` pins, `S32`, `S16`,
`S64`, `S32P` on `T1` to `T4`, 16 files, 991,232 logits; and FK's thirteen states on `S32` and `S64`, `T2`, 256 steps, against
the referee's `Gw::step_states`, which GW2 holds to `lib.rs`).

| branch | condition |
|---|---|
| **L1-BITS** | every logit and every state entry of FK equals A's, 0 differing bits, on the full work count |
| **L1-DIFF** | any differs, or the work count is short |

**Line L2: FS reproduces A within the derived bound** (`tf_attn_out` with FS fed A's states: `S32` and `S64` on `T1` and
`T2`, 4 x 256 x 6 x 4 x 48 = 1,179,648 entries).

| branch | condition |
|---|---|
| **L2-VOID** | a hypothesis of section 8 fails at any entry, or the lane refuses a step |
| **L2-BOUND** | every entry `|o_FS,i - o_A,i| <= B_i` on the full work count |
| **L2-OUT** | any entry exceeds `B_i`, or the work count is short |

**The count lines.** All on `S32` and `T1`: one full run per form, 256 steps x 6 blocks = 1,536 attention calls each ("per
byte per layer" divides by `1,536`), counted by the counting build and held to the referee (TF3). `R = count(A) / count(form)`;
every test below is in integers. A form is counted only if its equality line held (L1-BITS for FK, L2-BOUND for FS). L5
depends on the data through `exp_`'s early return below `XLO`; each form is counted on its own run.

- **L3, stored core:** bytes of `CORE` the form's attention loads over the run (distinct addresses, times 4), on the layout
  of the `S32` shape; EVEN by construction for both forms (section 13).
- **L4, carried state:** distinct bytes stored into the cache regions by attention and kept across steps over the run at 256
  bytes of context (`KC` and `VC` for A and FK; the FS cache). Per-step scratch is printed, not counted. Printed beside it as
  comparators, each given the same history (every previous step's cache), not staked: multi-query attention, one key and value
  head (`R = 4`), grouped-query attention with two groups (`R = 2`), a bf16 cache (`R = 2`).
- **L5, f32 operations:** executed `f32.add`, `sub`, `mul`, `div`, `sqrt` inside attention (from `h` to the write added into
  the stream), per byte per layer.
- **L6, bytes read:** distinct bytes of `CORE` and carried state loaded by attention in each step, summed over steps, per byte
  per layer. The bytes the gather copies into scratch are printed beside it, not counted.

Each of L3, L4, L5, L6, for each form:

| branch | condition |
|---|---|
| **NOT-READ** | the form's equality line did not hold |
| **COUNT-SHORT** | the run's attention calls are fewer than `1,536`, or TF3's counts disagree |
| **DRASTIC** | `14 count(A) >= 29 count(form)` |
| **GAIN** | `count(A) > count(form)` and `14 count(A) < 29 count(form)` |
| **EVEN** | `count(A) = count(form)` |
| **WORSE** | `count(A) < count(form)` |

**Line L7: the theory, on the two rewritings read here (FK, FS).**

| branch | condition |
|---|---|
| **L7-DRASTIC** | FK or FS fires DRASTIC on at least one of L3 to L6 and WORSE on none of them |
| **L7-DRASTIC-TRADED** | not L7-DRASTIC, and FK or FS fires DRASTIC on at least one of L3 to L6 |
| **L7-NOT-DRASTIC** | neither fires DRASTIC on any of L3 to L6 (including when neither equality line holds) |

L7-DRASTIC meets the research lead's theory on these rewritings of GoldWorm's attention; L7-DRASTIC-TRADED meets it on one
resource at the price of another; L7-NOT-DRASTIC fails it for these rewritings. No branch reads the contact itself on
GoldWorm (section 0).

## 11. Line plants

- **PL1 (kernel copy):** FK's gather in reverse address order (`t = p .. 0`), which reorders the second read's sum. L1 must
  fire L1-DIFF; the referee prints the count of changed `S32`/`T1` logits, committed before L1 is read, and the plant stands
  only if it is nonzero. The plant fails if L1-BITS fires. Nonzero in: every step `p >= 1` whose sum rounds differently.
- **PL2 (kernel copy):** FS's first read takes head `(hh + 1) mod 4`'s axis. L2 must fire L2-OUT; the referee prints the
  count of entries outside `B_i`, committed before L2 is read, and the plant stands only if it is nonzero. The plant fails if
  L2-BOUND fires. Nonzero in: every step `p >= 1`, where the weights depend on the axis.
- **PL2b (kernel copy):** FS's first read omits the multiply by `SC` (scores `sqrt(48) = 6.93` times too large). L2 must fire
  L2-OUT; the referee prints the count of entries outside `B_i`, committed before L2 is read. If that count is zero, a ruling
  before L2 is read replaces the plant, and the record states that L2-BOUND convicts only faults larger than a sevenfold
  scale. The plant fails if L2-BOUND fires. Nonzero in: every step `p >= 1` whose scores are not all equal.
- **PL3 (counting-build copy):** the FS carried-bytes tally doubled. FS's L4 count must print exactly twice the plain count;
  the plant fails if it does not. Nonzero in: every carried byte.
- **PL4 (kernel copy):** FK with the first read run twice per address (the score recomputed and discarded). FK's L5 count must
  exceed A's, firing WORSE; the plant fails if it does not. Nonzero in: every address read, `48` multiplies and adds per head.

## 12. Kills

- **K-GATE:** any of TF0 to TF4 or TF6 RED (TF4 only where it runs), or any of their plants not CONVICTED: no line is read. A
  red TF5 voids Statement C's record only.
- **K-COUNT:** a gate whose work count falls short of the count it states is RED; a line's short count fires its stated branch.
- **K-ORDER:** a line read before its gates, or a plant's printed count committed after the gate or line that reads it, voids
  that line.

## 13. Predictions, derived before any count

| line | FK | FS |
|---|---|---|
| L1 / L2 | L1-BITS (FK's arithmetic is A's; the gather is a copy) | L2-BOUND (the bound covers every rounding of the reassociation) |
| L3 stored core | EVEN, by construction (the same `qkv` and `proj`) | EVEN, by construction (FS reads `Wq`, `Wk`, `Wv`, `proj`: the same tensors) |
| L4 carried state | EVEN, by construction (the same `KC`, `VC`) | GAIN, `R = 2` exactly (`192` floats per address per block against `384`), below `29/14` |
| L5 f32 operations | EVEN, by construction (the same arithmetic) | WORSE (per address, per head, `192` multiply-adds in each mixing stage against `48`; the per-step maps cost the same `221,184` operations in both) |
| L6 bytes read | EVEN, by construction (the gather's copies printed apart) | GAIN (the maps are read whole in both; the carried rows read are half) |
| L7 | | **L7-NOT-DRASTIC** |

The prediction for the theory on these rewritings: the frame per tier, as a faithful rewriting of attention, stores the same
maps and costs at least the same arithmetic. FS halves the carried state at four times the mixing arithmetic, which is weight
absorption (DeepSeek-AI, 2024) and below the record's drastic ratio. A drastic gain needs an object that is not a rewriting of
A: attention's maps traced from the hash and pools (the trace contract's term), the walk's reach-one travel (a recurrence), or
a form in which the contact's definite controller selects what is read. Each is a different model whose question is quality
(section 15).

## 14. Credits and prior art

Searched in `PRIOR_ART.md` (2026-12-09): no row on attention, softmax, fast weights or weight absorption. Cited here, each
"not read" (bibliographic record only), proposed as rows:
- Attention: Bahdanau, Cho and Bengio, arXiv:1409.0473 (2014); Vaswani et al., "Attention is all you need", arXiv:1706.03762
  (2017).
- The softmax as a normalised exponential weighting: Bridle, in *Neurocomputing* (1990). Its numerics: Blanchard, Higham and
  Higham, "Accurate computation of the log-sum-exp and softmax functions", IMA J. Numer. Anal. 41 (2021); the max-shifted,
  reassociated softmax: Milakov and Gimelshein, arXiv:1805.02867 (2018); Dao et al., FlashAttention, arXiv:2205.14135 (2022).
- The weighted average as kernel regression: Nadaraya, Theory Probab. Appl. 9 (1964); Watson, Sankhya A 26 (1964).
- Attention as fast weights and as a recurrence: Schlag, Irie and Schmidhuber, arXiv:2102.11174 (2021); Katharopoulos, Vyas,
  Pappas and Fleuret, arXiv:2006.16236 (2020); Yang, Kautz and Hatamizadeh, Gated DeltaNet, arXiv:2412.06464 (2025).
- Fixed-state mixers cannot recall what attention recalls (convergent with section 4.1): Jelassi, Brandfonbrener, Kakade and
  Malach, arXiv:2402.01032 (2024); Arora et al., Zoology, arXiv:2312.04927 (2023).
- Softmax attention as the update of a modern Hopfield network: Ramsauer et al., arXiv:2008.02217 (2020).
- Weight absorption with a cached latent (FS's form): DeepSeek-AI, DeepSeek-V2, arXiv:2405.04434 (2024); fewer cached keys:
  Shazeer, arXiv:1911.02150 (2019); Ainslie et al., arXiv:2305.13245 (2023).
- Product-state evolution is classically simulable (Statement C, clause 2): Jozsa and Linden, arXiv:quant-ph/0201143 (2003);
  Vidal, Phys. Rev. Lett. 91, 147902 (2003).
- Error bounds: Higham, *Accuracy and Stability of Numerical Algorithms*, 2nd ed. (2002), section 3.1; Sterbenz,
  *Floating-Point Computation* (1974).
- On the record already: C37 and C38 (the read's mixture and reversible forms), C44 to C46 (the contact, BQP, Born
  measurement), and RATCHET's `OBJECT_DESIGN.md` (static generation folds into the multiply: QTIP, SeedLM, HashedNets).

## 15. What is owed, and what is the research lead's

Owed, as runs and documents: `SPEC_TF1.md` (the tier's contract, committed alone, before any fragment); lane GW's letter
(TF0); then the tier, its referee, its counting build and the gates; then the lines.

The research lead's: the freeze of this stake; the edge of section 6 (the record gives `29/14`; the trace's own factor on this
lane's MLPs, `8`, is the stricter one); the region of `SPEC_TF1`; whether the frame per tier, as the contract's growth, is the
gather of reach `p` read here or the walk's reach-one travel (section 4.1), which is a recurrence and a different model; and
whether a form that carries the contact itself on GoldWorm (a definite controller selecting which address is read) is staked.
RATCHET's: whether a traced attention (the maps from the trace term, as the MLPs are), a recurrent mixer or a contact form is
staked on GoldWorm, and its quality, which is RATCHET's question as ABG-1's is.

## 16. Review applied (`TRACE_FRAME1_REVIEW.md`, `e35ab3b5`)

- **M1** Section 0 states that FK and FS carry no contact and that the theory's mechanism enters through section 4.2 and TF5
  only; L7 reads "on the two rewritings read here"; a contact form is named in sections 13 and 15.
- **M2** The edge is `29/14`, the record's smallest drastic ratio, above RATCHET's `2.006`, tested in integers; section 5
  discloses the move and that FS's L4 ratio was known; M-RETRODICTION-AS-PREDICTION and M-FOREIGN-DOMAIN-CORROBORATION cited;
  the prediction is now L7-NOT-DRASTIC.
- **M3** Row 1 split: the mean a member; the centring (row 1b) neither.
- **M4** The class named once (`0 <= e <= 1`); row 3 by contraction and determinant; row 5 by where `SC` is applied; rows 4
  and 7 say every dot product is an along sum and the label adds no mechanism; row 7 credits Nadaraya-Watson in place of
  `read_mixture`.
- **M5** Section 4.1 restated for one core over sequences, with the common shift (`96 P - 48`), general position and a
  continuous state (invariance of domain); Jelassi et al. and Arora et al. credited.
- **M6** `delta <= 0.16`, and the absolute term derived from `e^(XLO + 2 Delta)`.
- **M7** TF4's plant is GWP5's form with a printed count; TF4 runs only under letter (a).
- **M8** TF2 holds the kernel to the referee only; L1 reads FK against `lib.rs`.
- **S1** L4 counted by a carried-bytes map held in TF3; PL3 prints exactly twice.
- **S2** TF3 plant b on the touched-bytes map; the counting flag `$tf_counting` on attention's entry and exit, for A as well;
  `n` in `{1, 48, 192}`.
- **S3** COUNT-SHORT branch, work count `1,536` calls per form, integer tests.
- **S4** The gather's copies printed beside L6; FK's four count lines and L3 for both forms stated EVEN by construction.
- **S5** `1 + 2^-30`; underflow terms in `delta` and through `N_i`; `2.0002 gamma_14`.
- **S6** PL2b (the dropped `SC`) with its ruling rule; L5's data dependence stated.
- **S7** Jozsa and Linden, Vidal credited for clause 2; TF5's scope stated as clause 1 and the one-contact part of clause 3;
  clause 3 reworded; GoldWorm's class question stated without C; TF5 outside K-GATE.
- **S8** Comparators printed beside L4 (multi-query, grouped-query, bf16); Blanchard, Higham and Higham, Milakov and
  Gimelshein, Dao et al., Nadaraya, Watson credited.
- **S9** `w`'s largest entry `1 / z`; `q_hh = 0` stated; witnesses `readUnitary_add`, `dilatedRead_eq_kraus`, `read_mixture`
  dropped, `read_contracts` added, each kept witness's use stated.
- **Notes** L2-VOID on a refused step (N2); X2 cited by XG3 and XG4 only (N3); "injective" dropped (N4).
