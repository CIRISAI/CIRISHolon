# RIPPLES-3 amendment 1: the blind review

**Verdict: FREEZE AFTER FIXES.** Four must-fix items, eight should-fix items and seven notes. None of the fixes moves a line's branch, edge, bar or prediction. Each one either makes the record say plainly what the frozen text would do, or puts back a check that the draft drops.

Reviewed: the draft `conformance/omega/RIPPLES3_AMEND1.md` at `7115552d` on `omega/ripples-reads`, with the committed `RIPPLES3_FIG28_CROP.png`. That PNG's sha256 is `e718b8f7...`, the same as the stake's.

Read for this review:
- `RIPPLES3_STAKE.md` (frozen `3b60525e`), in full;
- `SPEC_S1X_AMEND9.md`, in full;
- `RIPPLES2_STAKE.md`, line H and item 4;
- `RIPPLES2_AMEND1.md`, in full;
- RIPPLES-1 amendments 1, 2 and 3, on C-7, W-SHARP and the range;
- `SPEC_S1X.md` section 9, the audit;
- the RIPPLES-2 gate record `ripples2_runs/gates/gates1.txt`, `gates1b.txt` and `p-h1.txt`;
- `engine/kernel/pinsdw.json`, its structure only (no amplitude was decoded);
- the uncommitted host `engine/crates/holon-kernel-ref/examples/ripples3_host.rs`.

`Audit/prereg_audit.py` ADMITS the draft. The review's own arithmetic was done in `node`, in scratch, off the staked point. It is described under item 4.

## Answers to the review questions, in brief

1. **Does any item widen a tolerance by hand, or pick a reading to suit an outcome?**
   - Items 1, 2, 4 and 5 each fix a gate text that is red, or cannot be checked, whatever the lane does. Each is derived from the stake's own text.
   - Item 3 is the exception. It does not fix the W-SHARP problem: it drops W-SHARP from two gates. That happens after the drafter has seen that C-7 differs from the scratch rule by 1.7 % at factor 3, which is above G-TONE's `1e-2` bar. There is a derived fix that keeps the gate's scope: put W-SHARP's expected value on C-7 itself (M2).
2. **G-H.** `2^88 = 3.0949e26`, so `3.09e26` at three figures is right.
   - Turning the wall clause into a printed column follows from P-SPREAD's text and RIPPLES-2 item 4.
   - The draft must say plainly that the literal clause fires the RED branches, and that no history which holds the clause is the doubling (M1).
   - The remaining bar still catches the plant. Planted `K1 = 2.519e27` at `a = 3.53` is above `2^91 - 1 = 2.476e27`, so it needs 92 frames against the staked 90.
3. **G-SLOPE.** "Printed figures" is the derived bar for the cells printed to 2–4 figures. Under the draft's rule some cells have no teeth (S1).
   - Example: the W-ROOT factor-2 cells are about `2e-9`, under a `1e-6` bar.
   - The plant still turns the gate red through the W-GAUSS cells and the sawtooth row.
4. **W-SHARP.** Not gating W-SHARP against the scratch figures is justified. Not gating it at all is not.
   - The C-7 route is the one that decides lines S2, S3, R2 and R3, and the draft leaves it untested.
   - Gate the projection against C-7's own `A_W` (M2), and add one closed-form check and one check against the record (S2).
5. **The Hann taper.** The leakage argument is right, and the draft understates its own case. The mean, not only W-SHARP's ring, leaks into the tone under a plain trapezoid, and it does so on every window. My check (below) confirms the taper and finds a span condition the text must bind (S3).
6. **G-FIG.** Sound (notes N3 and N4).
7. **Protocol.** The read order puts G-CONV, G-SYM, G-UNITAL and G-BIT ahead of the commit of the raw moments, but all four form the doubling history's moments (M3). There are smaller gaps against SPEC_S1X_AMEND9 sections 4, 9 and 10 (S4).
8. **The disclosure.** One line is factually wrong about `pinsdw.json` (M4). Two lines need tightening (S5).
9. **Witness and misfits.** Item 1 changes how `m_tick_slab_bulk` enters a gate, yet neither the witness lines nor the misfits name it (S6).

## Must-fix

**M1. Item 1 and the opening: say what the literal gate texts would fire.**
- Read literally, G-H is red whatever the lane does, and red in two places:
  - the printed `3.10e26` against `2^88 = 3.09e26`;
  - the wall clause at every frame `n = 2 .. 91` (`a = 1`) and `2 .. 90` (`a = 3.53`). The uncommitted host's reading, "to the printed figures", also fails at the early frames.
- A red G-H fires S2-RED and R2-RED. Read literally, G-SLOPE's `1e-6` on the sawtooth row and G-TONE's plain projection (item 4) are also red whatever the lane does.
- RIPPLES-2 amendment 1, the precedent, says this outright ("Read literally ... the clause is red unplanted ... whatever the lane does"). This draft says only "No branch ... moves".
- The deeper fact belongs in the record. No history that holds the wall clause is the carrier:
  - RIPPLES-2's wall-held history has fronts `floor(W_n sqrt(n) - 2)`, a reach of `345` cells at frame 10 against `1023`, and covers the pivot at 92 and 91 frames;
  - the stake's closing frames and scales (`f_j = j`, `s_j = 1`) are derived for multipliers `2^(n-1)` only.
- So the clause cannot be held without moving the carrier. Instead:
  - after the bold sentence of the opening paragraph, add:
    > Three gate texts are read here as their bars are derived. Each, read literally, is red whatever the lane does and would fire S2-RED and R2-RED: G-H's printed `3.10e26` and its wall clause (item 1), G-SLOPE's `1e-6` on the cells printed to two or three figures (item 2), and G-TONE's unwritten projection taken as a plain sum (item 4). One gate's expected value moves to the route the stake binds: W-SHARP in G-TONE (item 3).
  - at the end of item 1.2, add:
    > Read literally as a pass condition, the clause is red, unplanted, at every turned frame. No history that holds it is the doubling. RIPPLES-2's wall-held history has fronts `floor(W_n sqrt(n) - 2)`, not `2^(n-1) sqrt(n)`, and the stake's closing frames and scales (`f_j = j`, `s_j = 1`) are derived for multipliers `2^(n-1)` only. The carrier therefore rests on P-SPREAD's saturation. `m_tick_slab_bulk`'s wall-distance hypothesis does not cover it (unmet by `2` cells at every turned frame), and `m_tick_slab_perm` does not forbid it (RIPPLES-2 item 4). That is recorded as a fact of the carrier. It moves no line: the read is the moments at `f <= 7`, and the pivot's frame count enters only A-SIZE's printed frames.
  - in "The record after this amendment", G-H row, after-amendment column, add: "the literal clause red on the stake's own carrier, stated; the carrier rests on P-SPREAD's saturation".

**M2. Item 3: put W-SHARP on C-7; do not drop it.**
- The stake binds W-SHARP's `A_W` to C-7 (W-3). The fault is that the printed `0.0350` comes from scratch. The derived fix is to hold the W-SHARP projection against `0.05 A_W^(C-7)(Omega_(2,1))`.
- That is a check between two routes: the projection of the tier sum against the Mellin first harmonic of the same profile. It is not circular.
- W-SHARP is also the hardest case for the projection: its ring is 8 times the tone, as the draft's own disclosure says. Dropping exactly that window leaves the deciding window's route ungated.
- With W-SHARP dropped, G-SLOPE-P's stated sector ("every window") no longer holds, so the misfits line's M-PLANT-SECTOR claim is wrong as drafted.
- Replace item 3's text from "G-TONE and G-SLOPE test the host's projection and fit:" to the end with:
  > G-TONE holds the projection of each window's tier sum against `0.05 A_W(Omega_(2,1))` at `1e-2` relative. The Gamma windows' `A_W` are the closed forms, and those are checked against the printed `0.0564`, `0.0371`, `0.0158` at three figures. W-SHARP's `A_W` is C-7's first harmonic at `Omega_(2,1)`: the profile `prof` on the `100 x 200` rule, which decides, on amendment 2's range `t` in `[-10, 10]`, no tier outside it, with the `200 x 400` rule printed beside. The scratch `0.0350` is printed beside and not gated. G-SLOPE's W-SHARP cells are computed through C-7 and printed beside the scratch figures, not gated. G-SLOPE-P's sector is the Gamma windows' cells. W-SHARP's values in lines S2, S3, R2 and R3 are C-7's, as the stake binds.
- Change the record table's row to: "G-TONE: W-SHARP against C-7's own `A_W`; G-SLOPE: W-SHARP printed through C-7".

**M3. Item 6, "Step 5's order": the gates that form the read run before the read's bits are committed.**
- G-CONV is a function of `E_k(3 .. 7)`. G-SYM compares the `r_0 = 0` moments, which are the read. G-UNITAL reads `sum U` at `f = 1 .. 7`.
- G-BIT's pins include the doubling history's `mom` block trees over every `f <= 6` and the first `2^20` sites of `f = 7`. Combined, those are the moments.
- SPEC_S1X_AMEND9 XW1 says the doubling moments "first appear in the step-4 reads file committed alone". RIPPLES-2 amendment 1 split its order for this reason.
- Replace the bullet with:
  > **Step 5's order.** (i) The gates that form no moment of the doubling history, each with its plant: G-H, G-TIERS, G-KERNEL, G-MOVER, G-TRIPLE, G-CONE, G-FIG, G-FOURIER, G-TONE, G-SLOPE, G-A, and the device's XW6 with XW-P4 and XW-P5.
  > (ii) G-BIT and G-BIT-P. They compare bits and print counts and file digests, never a sum. Their block-tree files are held for (iii).
  > (iii) The doubling history's raw outputs, as hexadecimal bits with the kernel's digest and a `SHA256SUMS`, committed alone under `conformance/omega/ripples3_runs/reads/`: `sum U`, the three moment trees at `f = 1 .. 7` and `r_0 = 0, 1, 2` (`f <= 6` on the kernel through the runner, `f = 7` on the device after (ii) is green, audited), and G-BIT's block-tree files.
  > (iv) G-UNITAL, G-SYM and G-CONV, each with its plant, on those committed bits.
  > (v) The host once, every branch in `RIPPLES3_RESULTS.md`.
- Change the record table's protocol row to match.

**M4. The disclosure about `pinsdw.json` is wrong.**
- The pins carry the doubling history by digests *and* by amplitudes. They hold 4,096 drawn sites per pinned `f` in hexadecimal:
  - doubling at `r_0 = 0, 1, 2`: `f = 6` and `7`, with 2,011 nonzero sites at `r_0 = 0`;
  - padded: `f = 5` and `6`.
- That is as XW1 binds, and as `16edcdfc`'s own message says ("by digests and sites only").
- In "What was already seen", replace "the pins of `pinsdw.json` carry the doubling history by digests only" with:
  > the pins of `pinsdw.json` carry the doubling history by the digests of `A_f` (`f <= 6`) and by the amplitudes, as hexadecimal bits, at 4,096 drawn sites per pinned `f` (`f = 6` and `7` at `r_0 = 0, 1, 2`; `f = 5` and `6` padded), as XW1 binds (`16edcdfc`). No host or agent decoded them, and no sum over sites was formed.

## Should-fix

**S1. Item 2: define "printed to", and name the cells where the bar has no teeth.**
- Under the draft's rule, every cell whose last printed place is `1e-6` or finer stays at the frozen `1e-6` absolute. Only the sawtooth row moves to its printed figures (at most `5e-5`).
- That is derived: the frozen bar cannot be met against two- and three-figure cells. Where it is kept, it is as frozen, so nothing is widened by hand.
- But some cells cannot be turned red by anything at their own scale:
  - W-ROOT factor 2 (`-1.6e-9`, `-2.2e-9`): the bar is about 500 times the cell;
  - W-ROOT factor 3, constant (`-1.53e-6`, `1.25e-6`);
  - W-POISSON factor 2 (`5.6e-6`, `5.3e-6`): a window of about ±20 %.
- The plant still convicts. Widths `a = 1` and `a = 3.53` differ by `0.63` e-folds in `k*`, which already moves W-GAUSS factor 3 from `2.785e-4` to `-5.772e-4`; the plant's `ln(2 pi) = 1.84` moves it by far more than `1e-6`. The sawtooth row's slow tones also change phase.
- Add to item 2:
  > "Printed to `1e-6` or finer" means the place value of the cell's last printed digit is at most `1e-6`. The cells whose value is below the bar's own scale (W-ROOT factor 2 and factor 3 constant, W-POISSON factor 2) are printed with their bar and are not claimed in G-SLOPE-P's sector; the plant is read on the W-GAUSS cells and the sawtooth row. `Delta^2(k) = sum_(j >= 1) Q_j e^(3 t_j) |W(e^(t_j))|^2`, `t_j = ln(k b^j)`, `k` in inverse first-frame cells (`t <= 60` for the Gamma windows, `[-10, 10]` for W-SHARP). If the bound fit misses a printed cell, G-SLOPE is red. The spacing and the formula are not chosen again after a gate is read, except by an amendment committed alone that says what was seen.
- Add M-VACUOUS-SUCCESS to the misfits for those cells.

**S2. Item 3: add the two W-SHARP checks the record already supports.**
- The record already holds two W-SHARP checks that are off the staked point and test the machinery behind S2's and S3's deciding slope:
  - Parseval's closed form, `M_W(0) = 2 pi^2` for the unit cube (RIPPLES-1 amendment 2);
  - RIPPLES-2's G-WIN value, C-7 W-SHARP `A_1 = 2.858971e-1` at factor 3 (`gates1b.txt`).
- Add to item 3:
  > Two W-SHARP checks gate G-TONE. (a) C-7's `M(0)` for W-SHARP equals `2 pi^2` within the Porod tail `12 pi e^(-10) = 1.7e-3` plus the two rules' printed difference. (b) C-7's W-SHARP `A_1` at factor 3, on the joined kernel, equals RIPPLES-2's `2.858971e-1` to its seven printed figures. And the factor-3, constant-`Q` W-SHARP tier sum built for G-SLOPE gives that `A_1` over one period within `1e-4` absolute, G-WIN's derived bar.

**S3. Item 4: bind the span exactly, require every tier to be present, and correct the leakage account.**
- "The span nearest 200 e-folds that holds a whole number of the tone's periods" cannot hold exactly on the `ln 3 / 64` grid, because `Omega ln 3 / 2 pi` is irrational. The text also does not bind where the span starts.
- My check (below) found that a tier sum which drops contributing tiers inside the span misses the planted tone by about 10 %, even with the Hann taper.
- The disclosure's account of leakage names only W-SHARP's ring. The dominant leak under the plain trapezoid is the mean. It is of order `4 / (Omega L)` in A's units, about `8e-3` at the stake's printed `Omega` and `L`, against printed tone values from `0.0158` to `0.0564`. So the frozen procedure fails on every window, not only W-SHARP.
- Replace item 4's first sentence's span clause with:
  > on the grid `u_i = (I_0 + i) h`, `h = ln 3 / 64`, `I_0 = -round(212 / h)`, `i = 0 .. N`, `N = round(200 / h)` (the frozen 200 e-folds), with every tier `j >= 1` whose `t = u_i + j ln 3` lies in the window's range present at every point.
  
  (Or keep whole periods with `K = round(200 Omega / 2 pi)` and `N = round(K (2 pi / Omega) / h)`. With the taper the difference is below `1e-4`.)
- In the disclosure, replace "the leakage is of the order ... at `5.7192` (its `A_W` is 8 times the tone's)" with:
  > the leakage is of order `1 / (Delta Omega L)` of each neighbour. The largest is the mean (`Delta Omega = Omega`), of order `4 / (Omega L)` in A's units against tones of `0.0158` to `0.0564`, on every window. Over whole periods the mean's share vanishes, and W-SHARP's ring at `5.7192`, 8 times the tone, still leaks above the bar. The frozen projection as a plain sum is red whatever the lane does.

**S4. Item 6: smaller protocol gaps.**
- (a) **Waiting versus RED.** If the device does not certify (AMEND9 letter (c)), say whether the lines wait or fire RED. S2's gate list includes G-BIT, so a G-BIT that is not yet green must not be read as red. Add:
  > While XW6, G-BIT or their plants are not green and caught, no line is read; the lines wait (AMEND9 section 9, letter (c)), and no RED branch fires on a gate not yet run.
- (b) Define "the run's spec text" for `s0`, for example: "the bytes of the runner's job file for the production call, as committed".
- (c) Cite the literal command: "Every build and run by SPEC_S1X_AMEND9 section 10's literal scheduler and `gpu_run.sh` commands". Add M-IDLE-CALIBRATED-TIMEOUT to the misfits, since `gpu_run.sh` takes a timeout.
- (d) Name the D-W Node runner's file, or declare it new.
- (e) Say that the production run's device digests of `A_f` for `f <= 6` are compared with the kernel's in that same run.

**S5. The disclosure, two tightenings.**
- (a) "G-TIERS's and G-A's printed figures reproduce" sits beside "No gate of RIPPLES-3 has been read as green or red". Write instead:
  > The agent's arithmetic reproduced G-TIERS's and G-A's printed figures. Neither gate has been run with its plant through the host.
- (b) Add:
  > The C-7 value `0.2859` is RIPPLES-2's committed G-WIN record (`gates1b.txt`). No C-7 value at `Omega_(2,1)`, no W-SHARP slope through C-7, and no projection of any tier sum was formed.
- Also list RIPPLES-2's `gates1.txt` (the wall-held history) among what was read.

**S6. Witness lines and misfits.**
- Add:
  > witness: m_tick_slab_bulk (item 1: the wall clause, printed; its wall-distance hypothesis unmet by 2 cells on the saturated carrier)
  
  > witness: m_tick_slab_perm (item 1: why the clause is not a pass condition, per RIPPLES-2 item 4)
- Add to misfits:
  - M-SPINE-UNREAD: item 1 reads step 10's slab theorems;
  - M-BOUND-HYPOTHESIS-UNMET: the saturated carrier does not meet `m_tick_slab_bulk`'s hypothesis; it rests on P-SPREAD;
  - M-VACUOUS-SUCCESS (see S1).
- Change M-PLANT-SECTOR's gloss to: "each plant keeps its stake's sector; G-SLOPE-P is read on the Gamma windows' cells with teeth (item 2)".

**S7. S3-RED and R3-RED name their gates only as "a gate of line S3, G-CONV among them".**
- This list is unwritten, and it decides which RED fires. Bind it:
  > S3-RED and R3-RED: a gate of S2's list, or G-CONV, G-FOURIER or G-TONE, or its plant, fails.

**S8. "Four places" in the opening paragraph.**
- The items fix six things. Write "six places", or list them.

## Notes

- **N1.** The host as written implements the *frozen* readings:
  - the plain trapezoid decides, with the Hann taper printed beside;
  - `1e-6` decides G-SLOPE;
  - the wall clause is a pass condition;
  - W-SHARP's `0.05 A_W` is checked against `0.0350`.
  
  It must be brought to items 1–4 before any gate runs, and the record should name its committed digest.
- **N2.** In the G-H table, every row other than row 89 reproduces at the printed figures:
  - `m_89 = 2.92e27`, reach `6.19e26`;
  - row 90: `6.19e26`, `5.87e27`, `1.24e27`;
  - row 91: `1.24e27`, `1.18e28`, `2.48e27`;
  - row 10: `1,619`; row 3: `6.93`; row 2: `2.83`.
- **N3.** G-FIG should print `pdftoppm -v` beside the render check, because render equality is now a pass condition tied to 24.02.0.
- **N4.** Add a source line for the committed raster: Planck 2018 X, A&A 641, A10 (2020), arXiv:1807.06211v2, Fig. 28 left panel.
- **N5.** W-SHARP's slope runs on C-7's `t <= 10` cut. The Porod tail per dropped tier is `12 pi e^(-10) = 1.7e-3` against a tier sum of order `2 pi^2 / ln b`. Print the resulting bound on `s_*` beside W-SHARP's slope, as amendment 2 did for `A_1`.
- **N6.** The `f = 7` moments decide `P_inf`. `sxdw_mom_next` lets the kernel form the whole `f = 7` moment set from `A_6` without storing `A_7`. A full kernel recomputation, with the device held to it in bits, would be stronger than the 16 audited blocks plus the first `2^20` sites. It is optional: AMEND9 binds the audit.
- **N7.** The stake's W-4 names `-p holon-unify`. The host is in `holon-kernel-ref` (AMEND9 section 6). The protocol row could say so.

## The review's numerical check (item 4), off the staked point

Both checks were in `node`, in `/tmp/claude-1000/s/194484402520/scratchpad/sub-ripples/review3/`. Neither used `Omega_(2,1)`, `c_1 = 0.05`, `ln 3` tiers, or any staked window value.

- **(a) A sum of lines** on a `ln 5 / 64` grid:
  - mean `1`; tone `1.71` at amplitude `0.03`; a neighbour at `2.61`; a ring at `4.05` of `0.25` (8 times the tone); a harmonic at `8.1`.
  - Worst relative error of `A = 2|S_Omega| / S_0` against the planted `0.03`, over 200 start offsets:

    | | 200 e-folds | whole periods |
    |---|---|---|
    | plain trapezoid | `3.8e-1` | `2.9e-2` |
    | Hann taper | `1.3e-4` | `1.3e-5` |
- **(b) A real tier sum:**
  - factor-5 tiers; the wander `frac(j log2 5)`; planted `c_1 = 0.08`;
  - window `G(t) = x^3 / (1 + x^2)^3`, `x = e^t`;
  - tone `(3, 1)` at `Omega = 2.6472`, `A_W = 0.50071`, so the planted value is `c_1 A_W = 4.006e-2`;
  - span 150 e-folds.
  - Worst relative error over 12 starts:

    | | 150 e-folds | whole periods |
    |---|---|---|
    | plain trapezoid | `1.5e-1` | `1.5e-2` |
    | Hann taper | `4.6e-5` | `1.5e-5` |
  - With the tier set cut inside the span, the Hann projection missed by `9.7e-2`. That is the reason for S3's tier-presence clause.

**Reading.** The plain sum fails on the mean's leak. Whole periods remove the mean's leak but leave the ring's above `1e-2`. The Hann taper brings every neighbour, the mean included, two or more orders below the bar, as the draft claims (sidelobes falling as the cube of `1 / (Delta Omega L)`). The taper keeps the plant's teeth: under `frac(j log3 2)` the nearest line to `Omega_(2,1)` is `2.111`, about 8 bins away, so the plant's projection is about `0` against the expected value.

FREEZE AFTER FIXES
