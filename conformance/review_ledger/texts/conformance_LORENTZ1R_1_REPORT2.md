<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
<!-- 2026-12-03T19:25:05.482Z /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review1r/REPORT2.md -->
# Review of LORENTZ-1R stake draft 3 (read-only; sources of wt-1q read, nothing run on a blind list)

## Verdict
NOT YET: freeze after the four blocking edits below (C1 to C4). The law is well posed, the arithmetic of the seen tables fits it
(single frame G_A = 1 - sum kappa^2 gives -2,-1,-1,0; beat P gives 2/3 and 2/3 - 16/9 = -10/9; 16/9 * 7/8 = 14/9), and R1 can fail.

## What checks out
- b_j: the tool uses comp = (1/2) tr(sigma_j .) and 0.5 / v_j; the probe's 0.25 / v_j on the full trace is the same. v_j = sigma_j
  component of walk_matrix(list, +0.8 mu e_j) = N * 0.8 mu, so b_j = (dc_j/dp)/N. Matches `big_b_img_ls` (0.5 / v[j], zb = e^(-0.6 N mu)).
- a: `sig_diff_img_ls` uses 1/2 tr [L(zb) - L(1)] with zb = e^(-N mu); A = -d/(zb-1) there, a = +d/(zb-1) here, G_A = +int s^3 a,
  G_B = -int s^3 b: the signs of draft 1 and the tool agree.
- tau, kappa: tool takes -Im c0 / N and Im c_a / N of the sums; tau = 1 for any list of whole frames (each half-step pair flips together).
- The finite-mu bias is negligible: I computed one-sided Z and p = 0.8 mu differences against the exact derivative (45 digits,
  single frame, 2 directions, unshifted and axis-0 image, s = 4e-3, 2e-3, 1e-3): error 1e-7 of the unit after the quadratic
  extrapolation. 2e-3 is 5000 times the seen worst (4e-7) and 10 times G2/G3/G4's bars: fair, not tight; keep it.
- P2: contact is O(1/s) (checked in round 1: identical to 4 decimals). Section 3's weight claim is right: the image weight
  prod cos^2((l_a + 2 pi)/4) = prod sin^2(l_a/4) ~ s^2 n_a^2/16, so image density ~ s^-3 * s^2 * s^2 ds is integrable: no logarithm.
  14/9 is right.
- P1's loop is untouched: `loop_impl` builds its vertices from `sub_terms` directly; `vertex_spatial_l_opt` only changes the measured kappa.

## BLOCKING

### C1. Section 3: "on every shifted image" is false for the single frame
Sentence: "free of the regulator if and only if `w_e = 0` on every image on which some `kappa_j` is not `+-1`: for the single frame and
for beat P, on every shifted image."
Shifting axis 2 alone changes nothing for the single frame (a whole-cell axis: U, X and the vertex flip by sign only, kappa_2 = -1).
Computed at 45 digits at s = 1e-4 for the seen frame: image (0,0,1) gives A = -2 and B = (3.5714, 2.2857, 0.1429)/8 per unit, identical
to the unshifted image; (1,0,1) equals (1,0,0); (1,1,1) equals (1,1,0). So for the single frame the images with kappa != +-1 are those
with e_0 or e_1 = 1 (6 of 8), not "every shifted image" (7 of 8), and the periodic zone's delta_0, delta_1 is 3/4 * 2 = 3/2... (compute
from the tool; the prediction's four-image mean 1 is the old two-axis arm). Replacement: "for the single frame, on every image with
e_0 = 1 or e_1 = 1; for beat P, on every shifted image." The same affects section 0 and R2: the tool's `run_list` runs eight images of
the single frame (32 entries), but only the four images with e_2 = 0 were seen (16 entries); R2 says "the single frame's sixteen entries". Replacement
for R2: "the single frame's sixteen entries at e_2 = 0 and beat P's thirty-two agree with section 0 to 2e-3; the eight images of
the single frame with e_2 = 1 are read against the law as blind entries (the law predicts each equal to its e_2 = 0 partner)."

### C2. R3's scope rule is abusable, and the tool does not implement the stake's rule
Sentence: "If more than a quarter of the blind images fall outside, the law is reported as not general and R1 is read on the rest only,
with that stated."
Ways to dodge a miss: (a) scope is decided by `strengths` at one direction n = (0.36, 0.48, 0.8) and a 1e-6 form test, so an image where the
vertex has a stray component or depends on direction is silently removed from R1; (b) up to a quarter may be dropped with no remark;
(c) the tool prints "R1 MET" from `worst` over in-scope images only (a list with all eight images outside gives worst = 0, MET);
(d) the out-vertex alone defines kappa, while the law is a statement about a product so * si: on a non-palindromic list
(beat_rev, broken_reversal, F(1,2,0) F(0,1,2)) the in-vertex (prefix at k, suffix at p) need not equal the out-vertex and kappa_out^2
is not kappa_out kappa_in; (e) the single point/direction measurement of a quantity the law applies on the whole sphere.
Replacement for R3 and the R1 verdict: "R3 scope. Before any coefficient is computed, the strengths (tau, kappa_a of the out-vertex
and kappa_a of the in-vertex `vertex_spatial_l(list, a, -l, p-l...)` as the loop forms it) are written to a file for each image at
three directions; an image is in scope where tau = 1 and all six strengths exist to 1e-6 at all three directions with kappa_out = kappa_in.
Every image, in scope or not, is then run and listed with its coefficients. R1 is Met where every image of the six lists is in
scope and every entry agrees to 2e-3; Missed where one entry disagrees; and 'law not general' (neither Met nor Missed, the in-scope
entries reported) where an image is outside scope and every in-scope entry agrees. The law is cited only after Met."
(If the stake prefers a quarter rule, then name which of the three outcomes it gives; as written it gives two at once, "R1 read on the rest" and "not general".)

### C3. The tool at the freeze commit does not compile: `sig_diff_point` exists in no committed source
`lorentz1r.rs`, `lorentz1r_probe2.rs`, `lorentz1r_probe3.rs` import `holon_unify::lorentz3::sig_diff_point`; `cargo run --example
lorentz1r_probe3` in wt-1q fails with E0432. Only `sig_diff_point_abs` and `sig_diff_img` are in `lorentz3.rs`. G1 rests on this
function ("LG2's own function, 8.5e-14 against the kernel's referee"). Add before the freeze: "`sig_diff_point` is committed in
`lorentz3.rs` (its commit named here) and the tool builds at the freeze commit; G1 runs `lorentz1r SEEN` as a build and a
reproduction test." Otherwise nobody can check the tool the stake is run with, and G1 as written cannot fail (it is a citation).

### C4. R4 and R2/R1 verdicts: undefined outcomes and a noise trap
- R4 has no verdict words; replacement: "R4 Met where every |G| at s = 1e-3 is below 1e-2 and every entry above 1e-5 at s = 2e-3
  falls by a factor 1.8 or more to s = 1e-3; Missed otherwise." The tool's fall test uses every entry above 1e-9, where entries
  at the f64 noise floor (1e-9 to 1e-8 of the unit) do not fall and can force a false miss; 1e-5 clears the noise and still
  covers every logarithm. Also the 1e-2 bar was set from the single frame (s = 1e-3 values ~3e-3 per direction); POINTS has not been run on beat P (N = 3),
  so state "the bar is set before POINTS is run on beat P, and is not moved".
- R2: "A failure is a fault of the tool: no reading" is a third outcome; say "R2 is a gate: failure stops the campaign, R1 is not run".

## Answers to the other questions
(3) See C2. (4) Section 3 needs two edits besides C1:
 - "No term is negative" assumes |kappa| <= 1, not shown; state "wherever |kappa_j| <= 1, true on every image seen".
 - The "if and only if `w_e = 0`" is for constant weights. The interpolation weight is `w_e(l) ~ s^2`, not 0. Replacement: "free of the
   regulator if and only if each w_e(l) with some kappa_j != +-1 tends to 0 faster than any power s^-epsilon... precisely, w_e = O(s^epsilon), epsilon > 0, at the
   point". The claim about the linear interpolation (order s^2 at an image, from cos^2((l+2 pi)/4) = sin^2(l/4)) is correct.
(5) P1: correct that the loop is unchanged, and kappa_0 = 1/2 (one of the two equal terms). But "must fail by 2(1 - 1/4) = 1.5 in
 G_delta,0" is not what R1 compares: R1 compares G_A and G_B,j. With kappa = (1/2, 1, 1): law G_A = -1.25 vs -2 (0.75), G_B,0 = -2.75 vs -2 (0.75),
 G_B,1 = G_B,2 = -1.25 vs -2 (0.75); the tool's `worst` is 0.75. Replacement: "the law's G_delta,0 is 1.5 where the walk gives 0, and
 every compared entry is off by 0.75: the comparison must be red by 0.75." P3: sound, and it can fail only if R1 is met (it is a check that the bar
 separates the right law from one wrong by (1 - kappa_j^2) = 8/9 on beat P); say "P3 is read only on lists on which R1 is met".
 One further control worth staking: a third law that also fits the seen tables is not possible with kappa in {0, 1/3, 1} only if the blind lists
 carry other kappa values; the stake may state that the blind lists are chosen because their kappa are not all in that set, but the strengths cannot be written down before
 the file of C2 exists.

## Minor
- Section 0 lists "B_j of triple_list" as blind but the tool runs `triple_list` as a seventh list that also compares G_A (seen); say "six blind lists
  and the B_j of the seventh; G_A of triple_list is a check, not a blind entry", and R1's "six" accordingly.
- G1's text "(8.5e-14 against the kernel's referee)" is a quotation of an earlier result; mark it as such.
- G3 compares 24/48 with 16/32 for the seen lists only; the blind lists should be included ("every list").
- "kappa_a real": say "real to 1e-6 and its sign is not used".
- Section 1: say that `N` = number of distinct `frame` labels (the tool's `nframes`) and that the same N scales both the strengths and Z.