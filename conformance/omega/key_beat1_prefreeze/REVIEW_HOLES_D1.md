KEY-BEAT-1, review of draft 1, lens holes, a reader on model family opus who had not seen the plan

Read in full: `conformance/omega/KEY_BEAT1_STAKE.md` (598 lines, draft 1 at `c139480d9`) and `PROCESS.md` (163 lines). Checked where cited: `lean/CIRISHolon/StraightLine.lean:142-182` and `:419-476`; `engine/kernel/SPEC_GOLDWORM.md:270-296`, `:298-323`, `:444-461`; `engine/kernel/SPEC_WGSL.md:13`; `engine/kernel/build.sh:35-40`; `engine/kernel/build_gw.sh`; `engine/kernel/pinsgw.json` (its 16 gw-logits pins); `engine/kernel/gw.wasm` (its section list only); `conformance/reasoning/FOLD_THEORY.md:15`; `papers/II.md:31`; in RATCHET at `8e3ae80`, `experiments/kindscope/vendor/goldworm-v6/model.safetensors` (the 8-byte length and the JSON header, no tensor), `experiments/kindscope/vendor/goldworm-v6/upstream/eval_results.json:105`, `experiments/kindscope/vendor/goldworm-v6/upstream/config.json`, `experiments/kindscope/vendor/goldworm-v6/goldworm.py`, `experiments/kindscope/PREREG_CAL1.md:16-18` and `:33`, `experiments/kindscope/HOLD.md:3`, `experiments/kindscope/abg_export.py:58-67`, and the sha256 of `docs/kindscope/workbench/engine.wasm`. Tools: `python3 -B Audit/prereg_audit.py conformance/omega/KEY_BEAT1_STAKE.md` printed a note that 78 of 110 registered misfits have no contact keyword and cannot be caught by the audit, then `ADMITTED KEY_BEAT1_STAKE.md`, exit 0; `python3 -B Audit/prereview_check.py conformance/omega/KEY_BEAT1_STAKE.md` printed `PASSED KEY_BEAT1_STAKE.md (its own arithmetic is consistent; this is not a review)` with seven notes that the branches blocks enumerate 4, 4, 20, 4, 48, 4 and 24 outcomes over 2, 2, 3, 2, 4, 2 and 3 readings, the outcome space being the draft's own declaration and not checked against its prose, and one note that 15 GB, 1.80 GB, 0.50 GB, 0.85 GB, 1.80 GB and 10.5 GB sit in a paragraph that names no existing file and are in no numbers block (reported; refused only under `--strict-numbers`), exit 0. Synthetic checks on seeds and sizes of my own, none of the stake's, are in `/tmp/kb_review_holes/` (`polar_kappa.py`, `twin_kappa.py`, `group_twin_kappa.py`, `schedule_logic.py`, `jacobi_flip.py`, `jacobi192.py`, `g15_tol.py`, `position_ctrl.py`, `text_se.py`). No engine was run, nothing was timed, no staked quantity was computed.

## Holes, in order of weight

### H1. Write 0's keys are rank-deficient and refused, so G11, G12's carriers and G15 at write 0 have no keys, and K3 sets every rule to GATE-RED (BLOCKS)

Where: `KEY_BEAT1_STAKE.md:260-261`, `:291`, `:224-226`, `:335`, `:384-385`, `:388-390`, `:401-404`, `:418`, `:259-260`, `:272-276`, `:286`, `:459`.

What: Write 0 is `wte[b] + wpe[t]` (line 260): at a fixed position its state is a function of one byte, the reason line 291 gives for leaving position 0 out of SCHEDULE. Centred per position (line 224), the 1,024 write-0 states of a quarter fit at position `t` span at most `n_t - 1` dimensions, `n_t` the number of distinct byte values at `t` among the fit's windows. `M = sum y x^T` then has rank at most `min(n_t, n_(t+1)) - 1`; full rank needs `n_t >= 193` at both positions of the key, and printable ASCII with newline is 96 values. A rank-deficient `M` puts `lambda_min / lambda_max` of `S = M^T M` at rounding level, far below `2^-40`, and line 335 refuses the key. Made-up outcome: `n_t = 60` at every `t`. All 1,016 write-0 position keys of a set are refused. G11's `U_0(1)` (line 388) has no `delta_t(1)` to count. G12's carriers `x'_t = G_t x_t` (lines 401-404) apply an orthogonal `G_t`, keep the rank and are refused, so the beat, moved, 13 and unturned carriers read no `P_w`. G15 at write 0 (line 418) has no key to compare, and G10's "0 refusals" (line 385) is red. G12 red sets every rule to GATE-RED by K3 (line 459). The same bound holds for write 0's pooled keys (ORDER's write-0 confound, line 275; RETURN's at write 0; DEPTH's `D_0`, line 286) unless the fit's windows hold at least 193 distinct byte values, and "write 0's own answer" (line 260) is then undefined for every confound.

Fix: Fit each key on the span its centred states occupy (the polar factor restricted to that subspace, its rank printed per key), or move G11 and G12's schedule carriers to a write whose centred states are full rank; and state that a refused key is an error naming write, position and quarter, with what it does to each rule's answer.

### H2. G10's comb bar of 1e-8 and its "0 refusals" go red on a correct instrument: twin keys are polar factors of noise matrices (BLOCKS)

Where: `KEY_BEAT1_STAKE.md:384-387`, `:335`, `:221-222`, `:249-250`, `:304`, `:444`, `:418-421`.

What: A twin key is the polar factor of `M = sum_j y_(j+2048) x_j^T` over unpaired windows, a sum with mean zero after centring: a noise matrix whatever the data. For a `D x D` Gaussian matrix `P(kappa > t)` is about `2D / t` (Edelman); at `D = 192` the refusal edge `kappa(M) = 2^20` (the `lambda` ratio `2^-40` of line 335) is crossed by 3.7e-4 of twin keys, and a set has `13 x (1,016 + 561) = 20,501` twin keys (line 444): about 7.5 refusals a set against "0 refusals". The comb bar `p^2 D^2 eps_64` is derived for an orthogonal `R`; `sum_j cos(p theta_j) = tr R^p` holds only for orthogonal `R`, and `R = M V Lambda^-1/2 V^T` from `S = M^T M` carries an orthogonality error that grows with `kappa(M)^2`. Synthetic checks of my own (seeds 7, 101, 8675309; `D = 192`): the comb difference was 2.1e-9, 1.6e-7, 3.7e-6 and 1.1e-3 at `kappa(M)` = 1e3, 1e4, 1e5 and 1e6; twin-like cross-sums of 1,024 pairs had median `kappa` 784 and `kappa > 1e4` on 4.3 %, of 256 pairs (a group fit) median 1,662 and 8.9 %; the bar was crossed on 25 of 300 twin-like keys. BEAT, SYN-MOVED and SYN-BEAT-DRIFT need their twins to read their words (line 304), so G10 is red at step 2 on G12's synthetic states with a correct instrument, and no rule is read. G15's key-entry tolerance `8 D u kappa` (line 419) is first order in `kappa` while the instrument's route is second order: at `kappa = 1e6` the instrument's entries differ from an SVD route's by 6.7e-7 against `8 D u kappa = 1.7e-7` (within at 1e5).

Fix: Derive the comb and G15 tolerances with `kappa(M)^2` (for example `p D^2 u kappa^2`, `kappa` printed per key), or compute `R` by a one-sided Jacobi SVD of `M`, whose error is first order in `kappa`; replace "0 refusals" by a printed count of refusals per kind of key, with each rule's treatment of a refused twin stated.

### H3. G6 cannot convict P6b: the clamp moves 16 of 129,429 targets and G6 takes no read count (BLOCKS)

Where: `KEY_BEAT1_STAKE.md:370-373`, `:229-231`, `:347`, `:356-358`, `:575-577`, `:458`.

What: P6b removes the clamp of line 230. Only the first block of 16 targets (positions 17,764,705 to 17,764,900, window end 17,764,901) has a window reaching below 17,764,697; the second block's window starts at 17,764,853. The 129,429 positions, the first and the last are unchanged and pass G6's EXACT checks. The score is a mean over 129,429 targets: to move it past the `1e-3` bar the 16 costs must change by 129.4 bits in sum, 8.1 bits each, from 52 more bytes of left context. Made-up outcome: each of the 16 costs falls by 0.5 bit; the score moves by `8 / 129,429 = 6.2e-5`; G6 passes P6b. By line 347 the plant fails, G6 is red, and K2 (line 458) sets every rule to GATE-RED. The prereview's S-RANGE (lines 575-577) convicts P6b on a count of bytes read below 17,764,697, a count G6 does not take; G2's read log (line 357) is the state host's, checked at run 0.

Fix: G6 takes `cal_score.mjs`'s read log and is red when it holds a byte below 17,764,697 or at or above 19,447,282, the count printed; P6b is convicted on that count (52 bytes).

### H4. S32 is the traced architecture, not V6D's dense one, so ARCHITECTURE-15 tests the wrong architecture (fix first)

Where: `KEY_BEAT1_STAKE.md:201`, `:38-39`, `:155-156`, `:199-200`, `:277`, `:305-306`, `:316`, `:100`; `engine/kernel/SPEC_GOLDWORM.md:285-289`, `:457`.

What: S32 is "the lane's pin, all drawn" on `gw.wasm`, the traced shape (`traced_32`, `SPEC_GOLDWORM.md:457`), whose MLP is the object term of items 2.7 to 2.10 (`ut`, `s`, the codes `Az` and `Ay` over 768 atoms, `s2`, `v`; lines 285-289). V6D runs the dense MLP of section 3, `fc` [768, 192] and `fproj` [192, 768], which line 155 says has no slot in the traced layout. ARCHITECTURE-15 (lines 277, 305, 316) and HA, "the drawn architecture carries it" (line 100), compare V6D with a drawn model of another architecture. Made-up outcome: the dense architecture with drawn weights carries a 15 at write 4 and the traced one does not; V6D's write 4 reads PERIOD-15, S32's NO-PERIOD, and the line reads PERIOD-15, giving training what the architecture carries. DS (line 200) is the dense architecture drawn, and it is read only for G4's pins.

Fix: Name DS (on `gwd.wasm`) as the control that enters ARCHITECTURE-15, with one more state set (10,468,982,784 bytes, deleted after its reads); S32 is printed beside V6Q32Z.

### H5. K5 kills the fifteen-step key on SCHEDULE PERIOD-15 and on BLIND (fix first)

Where: `KEY_BEAT1_STAKE.md:461-463`, `:98`, `:103`, `:302-307`, `:316-318`.

What: K5 fires on gates green, JOINT NO-BEAT, ORDER NO-PERIOD and RETURN NO-RETURN. JOINT reads NO-BEAT under SCHEDULE PERIOD-15 (HS, line 98) and under BLIND (HB, line 103). Made-up outcome 1: write 7 reads PERIOD-15 with `V_7(5) = 12`, its twin NO-PERIOD, S32's write 7 NO-PERIOD; SCHEDULE reads PERIOD-15; JOINT has no MIRROR-15, no CONFOUNDED(15) and no UNRESOLVED write and reads NO-BEAT; ORDER reads NO-PERIOD and RETURN NO-RETURN; K5 kills the fifteen-step key on the run that found a fifteen-step schedule. Made-up outcome 2: every write reads NO-PERIOD and DEPTH reads DEPTH-NOT-2(0); SCHEDULE reads BLIND, and K5 kills on a read the SCHEDULE line itself names blind.

Fix: K5's condition adds SCHEDULE NO-PERIOD and CHAIN CHAIN-BREAKS, the expected line's words.

### H6. Unresolved keys read as absence and hold words: NO-PERIOD and CHAIN-HOLDS come out of noise, and BLIND is gated on depth keys with 254 times the pairs (fix first)

Where: `KEY_BEAT1_STAKE.md:296-298`, `:302`, `:306-307`, `:286-288`, `:309-314`, `:400-401`, `:321-322`, `:461`.

What: SCHEDULE's unit is the real keys' own cross-quarter spread, so a schedule weaker than the fit noise reads `P_w = 1`, NO-PERIOD, the word of a stationary schedule. BLIND needs DEPTH-NOT-2, but the depth keys pool positions (about 2.6e5 pairs a quarter fit against 1,024 for a position key), so DEPTH-2 says nothing of the position keys' resolution. At a write whose composed and direct keys are both at noise, `chi_t` sits near 0 and `B_w = 0`, CHAIN-HOLDS, for either order of composition; P12-chain checks the reversed order only on BEAT at noise `2^-8` (line 400). Made-up run of my own (seed 31337; `D = 24`, 1,024 windows a quarter, 64 positions, a schedule of period 15): at signal 1.0 the real keys read `P_w = 15` and the reversed chain breaks at 48 of 48 positions; at signal 0.08 the real keys' cross-quarter `m` is 0.967 against the twins' 0.965, `P_w = 1` (NO-PERIOD), and the in-order and reversed chains both read `B = 0` (`m(C^q, C^(q+1)) = 1.008`, `m(K^q, K^(q+1)) = 0.996`). One such write among 12 gives CHAIN-HOLDS (line 313); NO-PERIOD at every write with DEPTH-2 gives SCHEDULE NO-PERIOD, JOINT NO-BEAT and K5's kill.

Fix: A per-write power read before any absence or hold word: the reversed composition at that write must break (`B_w > 0` reversed) for CHAIN to read there, and the real position keys' median cross-quarter `m` must sit below their twins' by a derived bar for NO-PERIOD to stand; a write failing either reads BLIND, and the SCHEDULE and CHAIN lines read BLIND when every write does.

### H7. ARCHITECTURE-15 by first match hides an unshared V6D 15, and the HA row's JOINT column disagrees with JOINT's rule (fix first)

Where: `KEY_BEAT1_STAKE.md:276-278`, `:284`, `:305-307`, `:313-318`, `:97`, `:100`, `:462-463`.

What: ARCHITECTURE-15 is item 2 of the ORDER, RETURN and SCHEDULE lines and fires when any one V6D 15 is shared with S32, ahead of an unshared one. Made-up outcome: V6D's write 3 reads PERIOD-15 and S32's write 3 PERIOD-15; V6D's write 9 reads MIRROR-15, S32's write 9 NO-PERIOD, `B_9 = 0`. SCHEDULE reads ARCHITECTURE-15, CHAIN CHAIN-HOLDS (write 9), JOINT BEAT-HELD (its item 2 needs a shared MIRROR-15, and write 3 is PERIOD-15). The combination is in no row of the hypotheses table: HM needs SCHEDULE MIRROR-15, HA needs JOINT ARCHITECTURE-15. K5's surprise (line 462) sits at write 9 while the SCHEDULE line names the architecture. The same holds for ORDER: a shared PERIOD-15 depth key hides an unshared PERIOD-15 byte key (HK). The HA row (line 100) gives JOINT ARCHITECTURE-15 where JOINT's rule gives NO-BEAT on a shared PERIOD-15 with no MIRROR-15.

Fix: ARCHITECTURE-15 only when every V6D 15-answer of the line is shared with the control; otherwise the line takes the unshared answer's word with its writes or keys named and the shared ones printed; the HA row's JOINT column reads "ARCHITECTURE-15 when a MIRROR-15 is shared, else NO-BEAT".

### H8. RETURN's "the fits disagree" has no object: K is defined over all 17 fits at once (fix first)

Where: `KEY_BEAT1_STAKE.md:280-284`.

What: `K` holds the `k` that meet three conditions "on the full fit and all 16 group fits": one set over 17 fits. "UNRESOLVED when the fits disagree" then compares nothing. Made-up outcome: `k = 15` meets the conditions on the full fit and on 15 group fits and fails on group 9; no other `k` meets them on any fit. `K` is empty, so NO-RETURN by the definition of `K`; the fits disagree at `k = 15`, so UNRESOLVED by the first item. The rule gives no way to choose.

Fix: Define `K_f` on each fit `f`; the write's answer stands when the least members of all 17 `K_f` agree (empty sets agreeing), else UNRESOLVED.

### H9. POSITION and TEXT get two answers: their GATE-RED lists disagree with section 8 and with K1 to K3 (fix first)

Where: `KEY_BEAT1_STAKE.md:265`, `:270`, `:346`, `:437-438`, `:457-459`; `PROCESS.md:70`.

What: POSITION's item 1 names G0, G1 and G13, and TEXT's names G2 and G13; both are read at run 0 (line 438). K1, K2 and K3 set every rule to GATE-RED on G4, on G6 or G7, and on G12 or G13 red; line 346 says a red gate stops the rules it serves; `PROCESS.md:70` says a red gate means no rule is read. Made-up outcome: run 0 reads POSITION WPE-NO-PERIOD with G0, G1 and G13 green; at step 2 G6 is red. POSITION's rule gives WPE-NO-PERIOD and K2 gives GATE-RED: two answers on one line. TEXT's list leaves out G0, the instrument's digests, which serves every rule.

Fix: K1 to K3 name ORDER to JOINT, the rules their gates serve; TEXT's item 1 adds G0; one sentence states that a gate red after run 0 leaves run 0's answers as read on run 0's gates.

### H10. G12's synthetic sets pass through the confound step and the S32 step, so a listed 15 in POSITION turns G12 red and HP cannot be read (fix first)

Where: `KEY_BEAT1_STAKE.md:302-303`, `:305-306`, `:316`, `:391-407`, `:438`, `:440`, `:101`, `:459`.

What: G12 reads its synthetic sets and carriers with SCHEDULE's per-write rule, whose step 3 reads CONFOUNDED(`P_w`) when `P_w` is in POSITION's list, a list taken from v6's `wpe` at run 0. Made-up outcome: POSITION reads WPE-PERIOD(15) (HP, line 101). At step 2 BEAT reads CONFOUNDED(15), not MIRROR-15; G12 is red; K3 sets every rule to GATE-RED; SCHEDULE's CONFOUNDED(15) and JOINT's CONFOUNDED, HP's row, are never read with gates green. A list holding 5, 13 or 17 turns SYN-5, SYN-13 or SYN-17 red the same way. JOINT's item 2 on BEAT reads "S32's same write", which a synthetic set does not have, and S32's states are computed at step 4 (line 440), after G12 (line 438). "Write 0's own `P`" has no meaning on a synthetic set.

Fix: State that G12's synthetic sets and carriers are read without step 3 and without the S32 items, their words taken from SCHEDULE's per-write steps 2, 4, 5 and 6 and from CHAIN and JOINT's items 3 to 7.

### H11. G2's read-log check runs before any host reads a window, so the state host's and the score host's reads are never checked (fix first)

Where: `KEY_BEAT1_STAKE.md:356-358`, `:437-439`, `:191-193`.

What: G2 runs at run 0 (line 438). `host_states.mjs` first reads a window at step 3 (line 439) and `cal_score.mjs` at G6 in step 2; at run 0 neither has a read log. P2 (every start minus 1) is convicted at run 0 by the list of 4,096 starts, never by a log; the log clause compares nothing (M-VACUOUS-SUCCESS). Made-up outcome: `host_states.mjs` computes `s_j = 17,764,697 + 410 j - 1`, reads byte 17,764,696, and G2, run before it, is green.

Fix: G2's log check runs on the log of each program that reads the text, after that program reads: run 0's TEXT read, `cal_score.mjs` (this mends H3) and `host_states.mjs` at step 3, each with its count of bytes read printed; P2 is planted in a copy of `host_states.mjs`.

### H12. P10a is stopped by the 64-sweep throw, never by the reconstruction bar, and by the letter of G10 it is not convicted (fix first)

Where: `KEY_BEAT1_STAKE.md:386-387`, `:332-334`; `PROCESS.md:68`, `:90-91`.

What: Cyclic Jacobi with the rotation's sine negated does not annihilate its pivot. A synthetic check of my own (seed 5): with the sign flipped the off-diagonal norm stood at 20.5 at order 8 and 62.6 at order 16 after 64 sweeps; with the correct sign the exit test was met in 5 to 6 sweeps. Under P10a the solver throws at the 64-sweep cap (line 333) before any `V Lambda V^T` is formed. G10's clause reads "G10 fails if no reconstruction is refused": no reconstruction exists, none is refused, and by the letter the plant is not convicted, so G10 is red. Read as convicted by the throw, the plant is stopped by a sweep count, the exit `PROCESS.md:90-91` and M-EXIT-DISCRIMINATOR rule out, and no plant convicts the reconstruction bar.

Fix: P10a negates the sine only in the accumulation of `V`, the rotation applied to `S` unchanged; the solver converges, its `V Lambda V^T` misses `S` by far more than `2^-40 max |S|`, and the reconstruction is refused.

### H13. P4b changes 191 values per state, not 192; its bar and its landing do not follow from the stride (fix first)

Where: `KEY_BEAT1_STAKE.md:365-366`, `:174`, `:578-579`.

What: The dense step reads row `i` of `fproj` at `i * 768` (line 174). Read at stride 192, row 0 starts at 0 under both strides, so `x[0]` at write 2 is unchanged and 191 of 192 values change in each state. "G4 fails if fewer than 192 state values differ at write 2" convicts P4b when the count runs over all states compared (191 a state) and fails it when read per state (191 < 192). S-SLOT's landing of 192 (line 579) follows from neither.

Fix: "G4 fails if no state value at write 2 differs"; P4b lands 191 values a state, the total printed.

### H14. G5's byte-identical rebuild names no wasm-tools version (fix first)

Where: `KEY_BEAT1_STAKE.md:367-369`, `:51`, `:539`; `engine/kernel/SPEC_WGSL.md:13`; `engine/kernel/build.sh:35`.

What: G5 requires `gw.wasm` and `kernel.wasm` to rebuild byte-identical and says only "wasm-tools installed by version and recorded". The committed `gw.wasm` (5,518 bytes) holds a custom name section of 1,348 bytes, and both modules are the output of `wasm-tools parse` (`build.sh:35`) at one version. The repository records 1.263.0 for `kernel.wasm` (`SPEC_WGSL.md:13`) and no version for `gw.wasm`; section 17 (line 539) records the tool absent from the container. Made-up outcome: the version installed at the build encodes the name section differently; `gw.wasm` rebuilds from unchanged sources with another digest, and G5 is red on a correct instrument.

Fix: Name the version in the stake block's regime line and in G5 (1.263.0, once `gw.wasm` is shown to rebuild with it, digest printed).

### H15. TEXT's SE treats overlapping byte pairs as independent; on word-structured text the spread across windows is 1.4 to 2.8 times larger, lag 15 included (fix first)

Where: `KEY_BEAT1_STAKE.md:268-270`, `:477-478`, `:259-260`, `:412-413`.

What: `SE_k = sqrt(2 A(k) (1 - A(k)) / (4096 (256 - k)))` counts `4096 (256 - k)` independent pairs. In text with words, the pairs `(t, t + k)` and `(t + 1, t + 1 + k)` share structure, and `A(k)` varies across windows more than the binomial allows. Synthetic word text of my own (seed 271828; 60 words of 2 to 7 letters with Zipf weights, 4,096 windows of 256 bytes): the spread across windows of `A(k) - max(A(k - 1), A(k + 1))`, over `sqrt(4096)`, was 1.37, 2.50, 2.83, 1.75 and 1.91 times the stake's `SE_k` at `k` = 4, 7, 9, 12 and 15. A bar of 3.4119 binomial SE is then 1.2 to 2.5 spread SE. The record discloses a small peak at 15 (line 477), and whether TEXT lists 15 decides CONFOUNDED(15) for ORDER and RETURN (line 259). G13's drawn-bytes control has independent pairs and cannot see this.

Fix: `SE_k` from the spread over the 4,096 windows: `SE_k = sd_j(A_j(k) - A_j(k')) / sqrt(4096)`, `k'` the neighbour attaining the pooled maximum.

### H16. G13 names keys where its rules read states, its 120/72 mixture has no proportion, and its period-7 control lists 7, 14, 21 and 28 (fix first)

Where: `KEY_BEAT1_STAKE.md:408-414`, `:554`, `:247-250`, `:280-282`, `:286-287`, `:394`.

What: (1) G13 names keys ("stationary keys (96 planes)", "two keys alternating"); ORDER reads 17 fits and a twin (lines 247-250), RETURN lag keys with twins and group fits (lines 280-282), DEPTH quarter fits (line 286). Line 394 says how G12's states are made; nothing says how G13's are, so the replication and twin parts of the rules are left undefined on G13's inputs. (2) The 120/72-degree mixture has no proportion. With `n` planes at 72 degrees and `96 - n` at 120, `def(p) = (96 - n) 2 (1 - cos 120p) + n 2 (1 - cos 72p)`: `p = 3` returns for `n <= 17`, `p = 6` for `18 <= n <= 40`, `p = 5` for `n >= 84`, and `p* = 15` needs `41 <= n <= 83`. Made-up outcome: 90 planes at 120 degrees and 6 at 72 give `def(1) = 278.3`, `def(3) = 21.7 <= 69.6`, `p* = 3`, and G13 is red on a correct instrument; 48 and 48 give 15. (3) A 7-byte word repeated has equal bytes at every multiple of 7; a run of my own (seed 271828, 4,096 windows, 10 % of bytes redrawn) lists 7, 14, 21 and 28, so "must list 7" read as the list is red on a correct instrument.

Fix: G13's inputs are states made as G12's (`x_(t+1) = R x_t + 2^-8 e_t`, 4,096 windows, `D = 192`, a seed of its own), with lag and depth keys fitted from them; the mixture is 48 planes at 120 degrees and 48 at 72; the TEXT control must read TEXT-PERIOD(7, 14, 21, 28).

### H17. The memory sentence mixes offsets from `$HEADGW` with an absolute end (wording)

Where: `KEY_BEAT1_STAKE.md:163-165`, `:595`.

What: The sentence opens "from `$HEADGW = 0x10000`" and gives offsets (the lane's map to `0x250000`, `DH` at `0xAB00`, `CORE` at `0x250000`, `0xA90000` bytes), then "end `0xCF0000`", an absolute address: `CORE`'s end offset is `0x250000 + 0xA90000 = 0xCE0000`, and `0x10000 + 0xCE0000 = 0xCF0000 = 207 x 65,536`. The numbers block (line 595) derives it as absolute.

Fix: "end offset `0xCE0000`, absolute `0xCF0000` = 207 pages".

### H18. SCHEDULE's test count does not count the rule's tests, and the dip at `t = 254 - p` reads a key that does not exist (wording)

Where: `KEY_BEAT1_STAKE.md:252-253`, `:296-298`, `:300`.

What: `7,821 = sum_(p=1..33) (254 - p)` counts unequal tests at `p = 33`, which no share reads; `7,316 = sum_(p=2..32) (253 - p)` leaves out the 252 dips at `p = 1` (`delta_t(0)` is defined: it equals `nu_t`). The rule makes 7,600 unequal tests and 7,568 dips a write: `12 x (7,600 + 7,568 + 478) = 187,752`, quantile 5.3152 against the stated 5.3149. The share at `p` runs over `t` in `1..254 - p`, and its dip at `t = 254 - p` reads `delta_t(p + 1)`, whose key `R_255` does not exist.

Fix: Count the tests the rule makes (187,752, `z_S = 5.3152`) and state the dip clause false at `t = 254 - p`.

### H19. The resources paragraph leaves out the lag keys' twins and the depth keys' second state file (wording)

Where: `KEY_BEAT1_STAKE.md:444`, `:447-449`.

What: Line 444 gives the lag keys twins; the 0.50 GB of the lag pass is 561 keys at `3 x 294,912` bytes without them (0.99 GB with 1,122 keys; 0.66 GB if twins hold `M` only). The pass maximum stays 1.80 GB. A depth key reads two writes' state files, 1.61 GB, where line 449 gives a worker one (0.81 GB); four workers then hold at most `4 x (1.80 + 1.61) = 13.6` GB, under 15 GB.

Fix: State the lag pass with its twins and the depth keys' two files, and the four-worker total of 13.6 GB.

### H20. G7's "logit distance `d(K, PE)`" is undefined and reuses `d` (wording)

Where: `KEY_BEAT1_STAKE.md:374-376`, `:237`.

What: "The largest logit distance" names no norm (the largest absolute difference over logits, or a distance between logit vectors per position), and `d` is defined at line 237 as the mean squared eigenphase difference.

Fix: Name it, for example `e(K, PE)`, the maximum over the 32 windows, 256 positions and 256 logits of `|K - PE|`.

### H21. "S32's same write reads the same" and "shared with S32" do not say which word S32 must read (wording)

Where: `KEY_BEAT1_STAKE.md:277`, `:305-306`, `:316`.

What: Made-up outcome: V6D's write 5 reads MIRROR-15 and S32's write 5 PERIOD-15. SCHEDULE's item 2 fires if "the same" means any 15-answer and does not fire if it means the same word; JOINT's "shared" has the same two readings.

Fix: Write the word S32 must read, in both lines (for example "S32's same write reads MIRROR-15 or PERIOD-15").

### H22. The depth keys' positions, their confound, DEPTH's unit range and the 48 behind `z_D` are unstated (wording)

Where: `KEY_BEAT1_STAKE.md:272-273`, `:286-288`, `:254`, `:259`.

What: The positions the depth keys pool are not named (0 to 255 or 1 to 254); the confound paragraph covers byte answers only, so ORDER's per-key CONFOUNDED(`p*`) for a depth key has no list; DEPTH's unit "from `nu` over `w`" names no range of `w` (0 to 11, or 0 to 7); the 48 behind `z_D` is not split into parts (8 values of `w` x 3 lags x 2 clauses gives 48; unequal tests at lags 1 to 4 would give 56).

Fix: Name the positions, state that a depth key reads no confound, give the range of `w` for the unit, and write 48 as `8 x 3 x 2`.

### H23. The twin's unit is unstated, and its shift moves `y` into quarter `q + 2`, so the twins of quarters `q` and `q + 2` share their window pairs (wording)

Where: `KEY_BEAT1_STAKE.md:221-222`, `:249-250`, `:293-295`, `:304`.

What: Which unit the twin's SCHEDULE read uses (its own `s_w` or the real key's) is not stated. The shift `j + 2048` moves `y` into quarter `q + 2`, so the twin of quarter `q` (`x` from `q`, `y` from `q + 2`) and the twin of quarter `q + 2` (`x` from `q + 2`, `y` from `q`) are fitted on the same 1,024 window pairs with `x` and `y` exchanged. `delta` and `nu` compare `q` with `q + 2`, so for the twin "only the pairing of windows changes" (line 222) and "unbiased when two keys are equal" (line 249) do not hold.

Fix: State the twin's unit; take the twin's `y` from window `1024 q + ((j + 512) mod 1024)`, inside the fit's own quarter (for a group fit, `256 g + ((j + 128) mod 256)`).

## What holds

- Every quantile matches its count at family level 0.01: `z_S` 5.3149 (187,380), `z_C` 4.4954 (2,880), `z_0` 3.9473 (253), `z_D` 3.5293 (48), TEXT 3.4119 (31), Haar 3.4205 (32).
- The Haar bound: a return needs `tr R^p - eta_p >= (3D - 12) / 4 - 1 = 140`; `3 x 32^2 / 140^4 = 8.0e-6`; `z >= 95 / sqrt(32) = 16.8`; ORDER `775 x 8.0e-6 = 0.0062`; RETURN `403 x 8.0e-6 = 0.0032`; POSITION `30 / 3,101 = 0.0097`; total order `4p <= 191` for `p <= 32`.
- Windows: `s_4095 = 19,443,647`, end 19,443,903 inside outer_val; 154 bytes between windows; `1,024 / 192 = 5.3` pairs per dimension.
- Byte counts: `805,306,368 = 4,096 x 256 x 192 x 4`; `10,468,982,784 = 13 x 805,306,368`; `2,757,504 = 2 x 49,152 + 384 + 6 x 443,136`, times 4 = 11,030,016; `0xA90000` holds it; `DH`'s 3,072 bytes fit the `0x5500` spare at `0xAB00`.
- The weight file's header: length 4,656, 53 F32 tensors, 2,806,656 values (2,757,504 plus `head.weight`'s 49,152), data end 11,231,288, the file's size; no linear bias; 6 blocks, width 192, 4 heads, context 256, tied; tanh GELU and norm eps 1e-5 in `goldworm.py`, as section 3's dense step reads them.
- CAL-1: positions `17,764,705 + 13 k`, 129,429 of them, last 19,447,269; the clamp of `PREREG_CAL1.md:16-18`; the unclamped first start 17,764,645, 52 below outer_val; 8,090 windows, about 2.07e6 bytes; target 1.007349040 and bar 1e-3 as `eval_results.json:105` and `PREREG_CAL1.md:33` give them.
- Citations read back: `engine.wasm`'s sha256; `FOLD_THEORY.md:15`'s clock; `papers/II.md:31`'s 36 nodes, +1 at 14, -1 at 22; `HOLD.md:3`'s words; `abg_export.py:58-67`'s order; 16 gw-logits pins in `pinsgw.json`.
- Work and memory: about 3.0e6 multiply-adds a byte (491,520 a block x 6 plus 49,152 for the readout); 1.80 GB = 2,032 keys x 3 x 294,912 bytes; 0.85 GB = 960 keys x 3 x 294,912 bytes.
- G8: SE `sqrt(p / 4000)` for the means and `p sqrt(2 / 3999)` for the variances; 16 two-sided tests at 3.4205; a mean of -7.79 lands at `z = -7.79 x sqrt(4000) = -493`.
- G9: `2 sin 24 degrees = 0.8135`; `D^2 eps_64 = 8.2e-12`; 4,096 Gaussian pairs give a Gram condition number near 2.4.
- G10's reconstruction and orthogonality bars: a correct cyclic Jacobi at `D = 192` (seed 9) reconstructed `S` to 2.0e-15 and 2.4e-15 at `kappa(M)` = 10 and 1e3 (10 and 14 sweeps), against `2^-40 = 9.1e-13`.
- G12's paper share: Lean's frame list gives equal sub-steps at 6 of 15 places at lags 2, 4, 11 and 13, consistent with 0.599 at lag 11 with strict returns; the share bar 0.8 sits midway between 0.6 and 1.
- The half-step rule and G13's single-angle `p*`: 24 degrees 15; 24.5 degrees 15 (`def(15) / def(1) = 0.095`); 23 degrees 16 (0.429 at 15); 72 degrees 5; 120 degrees 3; 12 degrees 30; 0.05 rad 0; harmonics over 15 give 15 and over 13 give 13.
- POSITION's rule on G13's tables (seed 424242, 3,100 permutations): the cosine rows list (15), `Pw(15) = 0.49`; three Gaussian tables list nothing.
- `delta_t(p)` and `chi_t` are unbiased under equal keys, and at equal keys `nu_t`'s spread bounds `delta`'s, so the median-absolute unit is not anti-conservative.
- The stake block's answer lists match the rule lines word for word and in order; section 19's seven branches blocks match the lines; each word of the expected line is reachable in its rule's logic.
- G15's tolerances hold at the typical condition number: 0 of 200 twin-like keys (median `kappa` 918) past `8 D u kappa` or `16 D u kappa`.
- G0, G1, G3, G14 and P7 convict their plants where they act; P6a gives exactly 8.000 bits (`log2 256`); a reversed composition broke at 48 of 48 positions in my run at signal 1.0 (seed 31337), as P12-chain needs.

## Verdict

fix first: three gates go red on a correct instrument or cannot convict their plant as written (H1, H2, H3), so every rule ends in GATE-RED and the expected line is unreachable, and each of these and the thirteen fix-first holes has a local fix in the stake's text that leaves the question, the carrier and the arms as they stand.
