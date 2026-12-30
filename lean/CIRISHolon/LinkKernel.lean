/-
CIRISHolon.LinkKernel: the kernel's own walk in a field on the links. Its spin rule, its lines, its whole numbers,
several fields on one ledger, the torus and the twist in quarter turns.

`LinkField` and `LinkLedger` hold for every spin rule. The one rule on `C^2` with an instance there,
`WalkCurrent.twoComp`, takes the same projection on all three axes. The kernel's walk (`engine/kernel/SPEC_S1.md`)
takes `(1 ± σ_a)/2`, a different projection on each axis. This file gives that rule its instance, so that every
theorem of the link files is a statement about the walk the kernel steps, and proves what a tier that carries the
walk in whole numbers stands on.

PROVED (no sorry, no new axiom, no native_decide):
  * `pauli`, `orth_pauli`, `pauli_splits`: THE KERNEL'S SPIN RULE. `half s a` is `(1 + s σ_a)/2` written out, with
                            the axes `0, 1, 2` on `σ_x, σ_y, σ_z`; `pauli` takes `s = 1` for the part that moves up
                            an axis and `s = -1` for the part that moves down. It is a `Spin`, its two parts are
                            orthogonal on every axis, and the norm density splits over them.
  * `two_half_x`, `two_half_y`, `half_z`: THE KERNEL'S LINES. The doubled parts are the sums the specification
                            writes: `u + d` and `u - d` along the first axis, `u - i d` and `u + i d` along the
                            second, `u` and `d` along the third.
  * `deposit_x`, `deposit_y`, `deposit_z`: THE DEPOSIT'S LINES. The density of a doubled part is twice one squared
                            sum along the first two axes, and, with no doubling, one component's square along the
                            third.
  * `whole_step_xy`, `whole_step_z`, `whole_words_xy`, `whole_words_z`: WHOLE NUMBERS STAY WHOLE. In links of
                            quarter turns, a field whose parts are whole numbers at every site has whole-number
                            parts after the doubled sub-step along the first two axes, and after the plain sub-step
                            along the third. No value is rounded.
  * `kernel_gauss_doubled`, `kernel_gauss_plain`: SEVERAL FIELDS, ONE LEDGER. Fields with whole-number charges in
                            one field of quarter turns, the kernel's rule: with the values doubled and the ledger
                            multiplied by 4 after its deposit the residual is 4 times the residual before, at every
                            site; with neither, it is the residual before.
  * `wholeR_deposit_xy`, `wholeR_deposit_z`, `deposit_half`, `whole_ledger_xy`, `whole_ledger_z`: THE LEDGER STAYS
                            WHOLE. For values with whole parts, four times the density of a part is a whole number
                            along the first two axes, where the part itself carries a half (`deposit_half`), and
                            the density of a part is whole along the third. So a ledger of whole numbers, after
                            its deposit and its factor 4 along the first two axes, and after its deposit alone
                            along the third, is a ledger of whole numbers.
  * `onTorus_linkHop_links`, `onTorus_linkRun_links`, `current_onTorus`, `ledger_onTorus`: ON A TORUS. A field,
                            links and a ledger of period `L` along every axis keep that period through the step with
                            its deposit, for every spin rule and every charge. So each identity of the link files
                            that holds site by site is an identity of the torus's own sites.
                            `kernel_torus_neutral`: a torus's ledger on which Gauss's law holds over one period
                            holds a neutral total (`LinkLedger.torus_neutral`, through `LinksOnTorus`).
                            `torus_total_linkHop`, `torus_total_linkRun`: THE STEP KEEPS A TORUS'S TOTAL. For a
                            field of a torus's period the total over one period of a density the spin rule splits
                            and the charge's action keeps is the same after the step, in any link field, and
                            after any list of steps in a torus's links.
  * `I_zpow_eq_one_iff`, `quarter_ramp_onTorus`, `quarter_ramp_only`, `quarter_removed_only`: THE TWIST IN QUARTER
                            TURNS. A uniform link of `k` quarter turns is taken off a torus of side `L` by the
                            ramp's site phase when 4 divides `L k`; the ramp's dress keeps the torus's fields only
                            then, and when 4 does not divide `L k` no site function whose dress keeps the torus's
                            fields takes the link off (`quarter_removed_only`) or takes it to links whose angles
                            turn no value (`quarter_removed_only_act`). The ramp of three on one quarter turn
                            leaves four quarter turns on every link, which are not zero (`four_turns_not_off`)
                            and turn no value (`four_turns_turn_nothing`); its dress keeps the fields of a torus
                            only of a side that 4 divides (`four_turns_only`; a ramp, so `quarter_ramp_only`
                            gives the same). `bent`, the ramp of three with four times the square of the first
                            place, is no ramp (`bent_not_ramp`), leaves whole turns that are not all zero
                            (`bent_turn_nothing`, `bent_not_off`) and keeps the fields of the torus of side 4
                            (`bent_onTorus`). `quarter_removed_only_act` covers it and `quarter_removed_only` does
                            not (`bent_only`); its dress is the dress of the ramp of three (`bent_dress`), so
                            `quarter_ramp_only` gives the same.
  * `quarter_turns_nothing`, `quarter_turns_nothing_only`, `kernel_twist_period`, `kernel_twist_sum_zero`: THE
                            KERNEL'S TWIST PERIOD. The angle `L k` of quarter turns turns no value exactly when 4
                            divides `L k`, which is `LinkTwist`'s hypothesis for this charge. So on a torus of side
                            `L`, with the kernel's spin rule, every read of the torus's walk that is blind to the
                            dress has the period `k` in the uniform link, and its second difference summed over one
                            period is zero. `twist_side_six`: on side 6 the `k` that meet the period's condition
                            are the even ones, the smallest a half turn; `twist_side_four_n`: on a side that 4
                            divides, every `k` meets it. `words_turn_nothing_iff`, `words_twist_period`: for
                            several fields of charges `q w` the angle `L k` turns no value exactly when 4 divides
                            `q w L k` for every field, and then `k` is a period; `twist_gate_side_six` is the
                            arithmetic at charge 3 and side 6, where `k = 2` meets the condition and `k = 1` does
                            not.
  * `torus_side_hop`, `side_six_returns_zero`, `side_six_returns_one`, `side_six_returns_two`,
    `twist_one_differs_side_six`, `twist_gate_differs_side_six`: ON SIDE 6 ONE QUARTER TURN IS TOLD FROM NONE by a
                            read blind to the dress. The read is whether the walk of one hop of the side is back at
                            its start after one pass: it is 1 with no link, 0 at one quarter turn and 1 at two. For
                            one field of charge 3, the gate's three thirds, the same (`gate_six_returns_zero`,
                            `gate_six_returns_one`, `gate_six_returns_two`). So on side 6 `k = 1` is not a period
                            of the reads blind to the dress and `k = 2` is. The return is the witness that
                            `LinkTwist.DressBlind` has an instance (`LinkTwist.dressBlind_returnsAt`). What it
                            reads is a sign: at one quarter turn the walk is minus the walk with no link on every
                            field (`side_six_neg`), every read even in the value, a density among them, is the
                            same at the two (`side_six_even_read`), and the return after two passes is 1 at both
                            (`side_six_two_passes`).
  * `torus_side_hop_id`, `torusRun_three_twos`, `gate_round_none`, `gate_round_one`, `gate_round_two`,
    `gate_round_three`, `gate_round_differs`: THE SAME ON THE TIER'S OWN STEPS. Three steps of two half-cells
                            along one axis are one step of six (`LinkField.linkHop_linkHop`), so on side 6 they go
                            once round. For the gate's two fields of charges 3 and -3, with `k` quarter turns on
                            every link along the first axis (`engine/kernel/briefs/CHARGE.md`, script `round`),
                            those three steps bring both fields back at `k = 0` and `k = 2` and take both to minus
                            themselves at `k = 1` and `k = 3`, at every site and from every start. The kernel
                            carries each of the three without its halving (`whole_step_xy`), and three steps
                            stored so are 8 times the three steps (`storedHop`, `three_stored_steps`): the stored
                            numbers of the two fields come back as 8 times the start at `k = 0` and `k = 2` and as
                            -8 times at `k = 1` and `k = 3` (`gate_stored_none`, `gate_stored_one`,
                            `gate_stored_two`, `gate_stored_three`). The gate's read of a density on the kernel's
                            frames (G6, script `twist`) is a run: on the walk's own frame at side 6 no value of
                            the return is proved.
  * `levelRead`, `levelRead_blind`, `levelRead_side_hop`, `twistRead_eq`, `twist_curvature_at_levelRead`: A READ OF
                            THE WALK WITH CURVATURE. With the phase for the charge on the kernel's spin rule, the
                            infimum of the real parts of the walk's levels (`0` where there is no level or the
                            real parts have no lower bound) is a read blind to every dress. On the walk of one
                            hop of the side `n` along the third axis every level has the real part `cos (n θ)`, so
                            the read is the cosine of `n` times the twist: its second derivative in the twist is
                            `-n²` at twist zero and integrates to zero over the period `2π/n`
                            (`LinkTwist.phase_curvature_average_zero`). `side_six_returns_iff`: the return read on
                            the walk of one hop of side 6 is 1 exactly when 4 divides `6 k`, at every number `k` of
                            quarter turns; for a field of charge `q`, exactly when 4 divides `q (6 k)`
                            (`word_returns_iff`).
  * `kernel_linear_is_number`, `kernel_additive_passes_I`, `kernel_real_linear_is_number`, `conjC2_not_passes`: ON
                            ONE FIELD UNDER THE RULE. A complex-linear map of `C^2` that commutes with the up
                            part of the rule on the first and third axes is the multiplication by one number; an
                            additive map that commutes with it on the three axes commutes with the multiplication
                            by `i`, the product of the rule's three matrices (`pauliSig_xyz`), so where it passes
                            the real numbers through it is the multiplication by one number too; and the
                            conjugation of `C^2`, which is additive, does not pass the rule. So the linear
                            functions of the constraint that `LinkJoin.fluxBeatRead_gaussMul` covers on one
                            field are the numbers read off it, and an additive function that passes the rule
                            and is no number is not real-linear.

WHAT THIS DOES NOT GIVE. No kernel is built here and no number is read. The bound on the ledger's size is arithmetic
of the brief (`engine/kernel/briefs/CHARGE.md`, part 2) and is not stated here. The links stand still: nothing here
moves them. A read formed from the walk's levels, the infimum of their real parts, is proved blind to the dress
(`levelRead_blind`). No sum over the levels is formed here: a trace and a filled sea's energy are formed in
`LinkSea`, and are blind to the dress there for a charge whose action passes complex numbers, on values of finite
dimension (`LinkSea.dressBlind_levelSum`).

RELATIONAL (`conformance/gravity/MISFITS.md`). One thing or the set: the set, the fields with their links and their
ledger; `kernel_gauss_doubled` is one identity of all three. Reader: none enters. Joint: the residual is the joint of
every field's density and the ledger at one site, and it is what is proved kept.

CREDIT. The walk is Cedzich, Joye, Werner and Werner's (arXiv:2408.02108, Sec 5.4), a change to Bialynicki-Birula's
Weyl walk (`PRIOR_ART.md`, row C1). The palindromic order of one-direction steps: Fillion-Gourdeau, MacLean and
Laflamme (2017), with the nested palindrome of Fillion-Gourdeau, Lorin and Bandrauk (2012) and Strang's symmetric
product (row C2). A walk in three directions built from one-direction steps: Bialynicki-Birula (1994) and the others
row C3 names. Convergent findings, credited. The instance and its orthogonality were first written and checked in a
scratch file by this repository's Study review of the brief, 2026-12-29.
-/
import CIRISHolon.LinkLedger
import CIRISHolon.WordCurrent
import CIRISHolon.LinkTwist

namespace CIRISHolon.LinkKernel

open CIRISHolon.StraightLine CIRISHolon.WalkCurrent CIRISHolon.LinkField CIRISHolon.LinkLedger
  CIRISHolon.WordCurrent CIRISHolon.LinkTwist

noncomputable section

/-! ## 1. The kernel's spin rule -/

/-- `C^2`: the kernel's value at a site, `(u, d)`. -/
abbrev C2 := EuclideanSpace ℂ (Fin 2)

/-- `(1 + s σ_a)/2` on `C^2`, written out: `engine/kernel/SPEC_S1.md`'s rule, with `s = 1` for the part that moves
    up the axis and `s = -1` for the part that moves down. The axes `0, 1, 2` take `σ_x, σ_y, σ_z`. -/
def half (s : ℂ) (a : Axis) (v : C2) : C2 :=
  (WithLp.equiv 2 (Fin 2 → ℂ)).symm
    (![![(v 0 + s * v 1) / 2, (v 1 + s * v 0) / 2],
       ![(v 0 - s * Complex.I * v 1) / 2, (v 1 + s * Complex.I * v 0) / 2],
       ![(1 + s) / 2 * v 0, (1 - s) / 2 * v 1]] a)

theorem half_add (s : ℂ) (a : Axis) (v w : C2) : half s a (v + w) = half s a v + half s a w := by
  fin_cases a <;> ext i <;> fin_cases i <;> simp [half] <;> ring

theorem half_smul (s : ℂ) (a : Axis) (z : ℂ) (v : C2) : half s a (z • v) = z • half s a v := by
  fin_cases a <;> ext i <;> fin_cases i <;> simp [half] <;> ring

/-- **The spin rule of the kernel's walk**: `(1 + σ_a)/2` moves up axis `a` and `(1 - σ_a)/2` moves down. -/
def pauli : Spin C2 where
  up := half 1
  dn := half (-1)
  up_add := half_add 1
  dn_add := half_add (-1)
  up_up := fun a v => by
    fin_cases a <;> ext i <;> fin_cases i <;> simp [half] <;> ring_nf <;> simp [Complex.I_sq] <;> ring
  dn_dn := fun a v => by
    fin_cases a <;> ext i <;> fin_cases i <;> simp [half] <;> ring_nf <;> simp [Complex.I_sq] <;> ring
  up_dn := fun a v => by
    fin_cases a <;> ext i <;> fin_cases i <;> simp [half] <;> ring_nf <;> simp [Complex.I_sq]
  dn_up := fun a v => by
    fin_cases a <;> ext i <;> fin_cases i <;> simp [half] <;> ring_nf <;> simp [Complex.I_sq]
  whole := fun a v => by fin_cases a <;> ext i <;> fin_cases i <;> simp [half] <;> ring

theorem pauli_up (a : Axis) (v : C2) : pauli.up a v = half 1 a v := rfl

theorem pauli_dn (a : Axis) (v : C2) : pauli.dn a v = half (-1) a v := rfl

/-- The two parts are orthogonal on every axis. -/
theorem orth_pauli : Orth (𝕜 := ℂ) pauli := by
  intro a v w
  fin_cases a <;> simp [pauli, half, PiLp.inner_apply, Fin.sum_univ_two, map_div₀] <;> ring_nf
  simp [Complex.I_sq]

/-- The norm density splits over the kernel's rule. -/
theorem pauli_splits : Splits pauli (normSq (V := C2)) := splits_normSq pauli orth_pauli

/-- The quarter turns on the kernel's rule: the angle `k` turns a value by `i^k`. -/
def quarter : Charge pauli ℤ := quarterCharge pauli (half_smul 1) (half_smul (-1))

theorem quarter_act (k : ℤ) (v : C2) : quarter.act k v = (Complex.I ^ k) • v := rfl

/-- A quarter turn keeps the norm density. -/
theorem quarter_invariant : Invariant quarter (normSq (V := C2)) :=
  invariant_quarter pauli (half_smul 1) (half_smul (-1))

/-! ## 2. The kernel's lines -/

/-- **The first axis.** The doubled part is `u + s d` in the first place and `d + s u` in the second: with `s = 1`
    the sum `u + d` in both, with `s = -1` the difference `u - d` and its negative (`SPEC_S1.md`, axis 1). -/
theorem two_half_x (s : ℂ) (v : C2) :
    ((2 : ℂ) • half s 0 v) 0 = v 0 + s * v 1 ∧ ((2 : ℂ) • half s 0 v) 1 = v 1 + s * v 0 := by
  constructor <;> simp [half] <;> ring

/-- **The second axis.** The doubled part is `u - s i d` in the first place and `d + s i u` in the second
    (`SPEC_S1.md`, axis 2). -/
theorem two_half_y (s : ℂ) (v : C2) :
    ((2 : ℂ) • half s 1 v) 0 = v 0 - s * Complex.I * v 1
      ∧ ((2 : ℂ) • half s 1 v) 1 = v 1 + s * Complex.I * v 0 := by
  constructor <;> simp [half] <;> ring

/-- **The third axis.** The part that moves up is `(u, 0)` and the part that moves down is `(0, d)`, with no halving
    (`SPEC_S1.md`, axis 3). -/
theorem half_z (v : C2) :
    (half 1 2 v) 0 = v 0 ∧ (half 1 2 v) 1 = 0 ∧ (half (-1) 2 v) 0 = 0 ∧ (half (-1) 2 v) 1 = v 1 := by
  refine ⟨?_, ?_, ?_, ?_⟩ <;> simp [half]

/-- The norm density on `C^2` is the sum of the two squares. -/
theorem normSq_C2 (v : C2) : normSq v = ‖v 0‖ ^ 2 + ‖v 1‖ ^ 2 := by
  simp only [normSq]
  rw [PiLp.norm_sq_eq_of_L2]
  exact Fin.sum_univ_two _

/-- **The deposit's lines, first axis.** The density of the doubled part that moves up is `2 |u + d|²`, and of the
    one that moves down `2 |u - d|²`. -/
theorem deposit_x (v : C2) :
    normSq ((2 : ℂ) • half 1 0 v) = 2 * ‖v 0 + v 1‖ ^ 2
      ∧ normSq ((2 : ℂ) • half (-1) 0 v) = 2 * ‖v 0 - v 1‖ ^ 2 := by
  constructor
  · rw [normSq_C2, (two_half_x 1 v).1, (two_half_x 1 v).2]
    have h : v 1 + 1 * v 0 = v 0 + 1 * v 1 := by ring
    have h2 : v 0 + 1 * v 1 = v 0 + v 1 := by ring
    rw [h, h2]
    ring
  · rw [normSq_C2, (two_half_x (-1) v).1, (two_half_x (-1) v).2]
    have h : v 1 + -1 * v 0 = -(v 0 + -1 * v 1) := by ring
    have h2 : v 0 + -1 * v 1 = v 0 - v 1 := by ring
    rw [h, norm_neg, h2]
    ring

/-- **The deposit's lines, second axis.** `2 |u - i d|²` moves up and `2 |u + i d|²` moves down. -/
theorem deposit_y (v : C2) :
    normSq ((2 : ℂ) • half 1 1 v) = 2 * ‖v 0 - Complex.I * v 1‖ ^ 2
      ∧ normSq ((2 : ℂ) • half (-1) 1 v) = 2 * ‖v 0 + Complex.I * v 1‖ ^ 2 := by
  constructor
  · rw [normSq_C2, (two_half_y 1 v).1, (two_half_y 1 v).2]
    have h : v 1 + 1 * Complex.I * v 0 = Complex.I * (v 0 - 1 * Complex.I * v 1) := by
      linear_combination (v 1) * Complex.I_sq
    have h2 : v 0 - 1 * Complex.I * v 1 = v 0 - Complex.I * v 1 := by ring
    rw [h, h2, norm_mul, Complex.norm_I]
    ring
  · rw [normSq_C2, (two_half_y (-1) v).1, (two_half_y (-1) v).2]
    have h : v 1 + -1 * Complex.I * v 0 = -Complex.I * (v 0 - -1 * Complex.I * v 1) := by
      linear_combination (v 1) * Complex.I_sq
    have h2 : v 0 - -1 * Complex.I * v 1 = v 0 + Complex.I * v 1 := by ring
    rw [h, h2, norm_mul, norm_neg, Complex.norm_I]
    ring

/-- **The deposit's lines, third axis.** `|u|²` moves up and `|d|²` moves down. -/
theorem deposit_z (v : C2) :
    normSq (half 1 2 v) = ‖v 0‖ ^ 2 ∧ normSq (half (-1) 2 v) = ‖v 1‖ ^ 2 := by
  obtain ⟨h1, h2, h3, h4⟩ := half_z v
  constructor
  · rw [normSq_C2, h1, h2, norm_zero]
    ring
  · rw [normSq_C2, h3, h4, norm_zero]
    ring

/-! ## 3. Whole numbers stay whole -/

/-- A complex number with whole-number parts. -/
def Whole (z : ℂ) : Prop := ∃ m n : ℤ, z = (m : ℂ) + (n : ℂ) * Complex.I

theorem whole_zero : Whole 0 := ⟨0, 0, by simp⟩

theorem whole_add {z w : ℂ} (hz : Whole z) (hw : Whole w) : Whole (z + w) := by
  obtain ⟨m, n, rfl⟩ := hz
  obtain ⟨m', n', rfl⟩ := hw
  exact ⟨m + m', n + n', by push_cast; ring⟩

theorem whole_neg {z : ℂ} (hz : Whole z) : Whole (-z) := by
  obtain ⟨m, n, rfl⟩ := hz
  exact ⟨-m, -n, by push_cast; ring⟩

theorem whole_sub {z w : ℂ} (hz : Whole z) (hw : Whole w) : Whole (z - w) := by
  rw [sub_eq_add_neg]
  exact whole_add hz (whole_neg hw)

theorem whole_I_mul {z : ℂ} (hz : Whole z) : Whole (Complex.I * z) := by
  obtain ⟨m, n, rfl⟩ := hz
  refine ⟨-n, m, ?_⟩
  push_cast
  linear_combination (n : ℂ) * Complex.I_sq

/-- A quarter turn of a whole number is a whole number. -/
theorem whole_quarter (k : ℤ) {z : ℂ} (hz : Whole z) : Whole (Complex.I ^ k * z) := by
  rcases quarter_values k with h | h | h | h <;> rw [h]
  · rw [one_mul]
    exact hz
  · exact whole_I_mul hz
  · rw [neg_one_mul]
    exact whole_neg hz
  · rw [neg_mul]
    exact whole_neg (whole_I_mul hz)

theorem whole_sign {s : ℂ} (hs : s = 1 ∨ s = -1) {z : ℂ} (hz : Whole z) : Whole (s * z) := by
  rcases hs with rfl | rfl
  · rw [one_mul]
    exact hz
  · rw [neg_one_mul]
    exact whole_neg hz

/-- A value of `C^2` with whole-number parts: what the kernel stores, four whole numbers a site. -/
def WholeV (v : C2) : Prop := ∀ i, Whole (v i)

theorem wholeV_iff (v : C2) : WholeV v ↔ Whole (v 0) ∧ Whole (v 1) := Fin.forall_fin_two

theorem wholeV_add {v w : C2} (hv : WholeV v) (hw : WholeV w) : WholeV (v + w) := fun i =>
  whole_add (hv i) (hw i)

theorem wholeV_quarter (k : ℤ) {v : C2} (hv : WholeV v) : WholeV ((Complex.I ^ k) • v) := fun i =>
  whole_quarter k (hv i)

/-- The doubled parts along the first axis are whole. -/
theorem wholeV_two_half_x {s : ℂ} (hs : s = 1 ∨ s = -1) {v : C2} (hv : WholeV v) :
    WholeV ((2 : ℂ) • half s 0 v) := by
  rw [wholeV_iff, (two_half_x s v).1, (two_half_x s v).2]
  exact ⟨whole_add (hv 0) (whole_sign hs (hv 1)), whole_add (hv 1) (whole_sign hs (hv 0))⟩

/-- The doubled parts along the second axis are whole. -/
theorem wholeV_two_half_y {s : ℂ} (hs : s = 1 ∨ s = -1) {v : C2} (hv : WholeV v) :
    WholeV ((2 : ℂ) • half s 1 v) := by
  rw [wholeV_iff, (two_half_y s v).1, (two_half_y s v).2]
  refine ⟨whole_sub (hv 0) ?_, whole_add (hv 1) ?_⟩
  · rw [mul_assoc]
    exact whole_sign hs (whole_I_mul (hv 1))
  · rw [mul_assoc]
    exact whole_sign hs (whole_I_mul (hv 0))

/-- The parts along the third axis are whole, with no doubling. -/
theorem wholeV_half_z {v : C2} (hv : WholeV v) : WholeV (half 1 2 v) ∧ WholeV (half (-1) 2 v) := by
  obtain ⟨h1, h2, h3, h4⟩ := half_z v
  constructor
  · rw [wholeV_iff, h1, h2]
    exact ⟨hv 0, whole_zero⟩
  · rw [wholeV_iff, h3, h4]
    exact ⟨whole_zero, hv 1⟩

/-- **Whole numbers stay whole, first two axes.** In links of quarter turns, the sub-step along the first or the
    second axis, carried without its halving, takes a field with whole-number parts at every site to one. -/
theorem whole_step_xy (u : Links ℤ) (a : Axis) (ha : a = 0 ∨ a = 1) (n : ℕ) (X : Site → C2)
    (hX : ∀ y, WholeV (X y)) (x : Site) : WholeV ((2 : ℂ) • linkHop pauli quarter u a n X x) := by
  simp only [linkHop, pauli_up, pauli_dn, quarter_act, smul_add]
  rcases ha with rfl | rfl
  · exact wholeV_add (wholeV_two_half_x (Or.inl rfl) (wholeV_quarter _ (hX _)))
      (wholeV_two_half_x (Or.inr rfl) (wholeV_quarter _ (hX _)))
  · exact wholeV_add (wholeV_two_half_y (Or.inl rfl) (wholeV_quarter _ (hX _)))
      (wholeV_two_half_y (Or.inr rfl) (wholeV_quarter _ (hX _)))

/-- **Whole numbers stay whole, third axis**, with no doubling. -/
theorem whole_step_z (u : Links ℤ) (n : ℕ) (X : Site → C2) (hX : ∀ y, WholeV (X y)) (x : Site) :
    WholeV (linkHop pauli quarter u 2 n X x) := by
  simp only [linkHop, pauli_up, pauli_dn, quarter_act]
  exact wholeV_add (wholeV_half_z (wholeV_quarter _ (hX _))).1 (wholeV_half_z (wholeV_quarter _ (hX _))).2

/-! ## 4. Several fields, one ledger -/

section Words

variable {ι : Type}

/-- **Several fields stay whole, first two axes.** Each field walks in the links scaled by its own charge. -/
theorem whole_words_xy (q : ι → ℤ) (u : Links ℤ) (a : Axis) (ha : a = 0 ∨ a = 1) (n : ℕ) (X : Site → ι → C2)
    (hX : ∀ y w, WholeV (X y w)) (x : Site) (w : ι) :
    WholeV ((2 : ℂ) • linkHop (wordSpin ι pauli) (wordCharge pauli quarter q) u a n X x w) := by
  rw [linkHop_word]
  exact whole_step_xy (fun b z => q w • u b z) a ha n (fun y => X y w) (fun y => hX y w) x

/-- **Several fields stay whole, third axis.** -/
theorem whole_words_z (q : ι → ℤ) (u : Links ℤ) (n : ℕ) (X : Site → ι → C2) (hX : ∀ y w, WholeV (X y w))
    (x : Site) (w : ι) :
    WholeV (linkHop (wordSpin ι pauli) (wordCharge pauli quarter q) u 2 n X x w) := by
  rw [linkHop_word]
  exact whole_step_z (fun b z => q w • u b z) n (fun y => X y w) (fun y => hX y w) x

variable [Fintype ι]

/-- Doubling every field's value multiplies the charge density by 4. -/
theorem wordDensity_doubled (q : ι → ℤ) (v : ι → C2) :
    wordDensity q (normSq (V := C2)) (fun w => (2 : ℂ) • v w) = 4 • wordDensity q (normSq (V := C2)) v := by
  unfold wordDensity
  rw [Finset.smul_sum]
  refine Finset.sum_congr rfl fun w _ => ?_
  have h : normSq ((2 : ℂ) • v w) = 4 * normSq (v w) := by
    simp only [normSq, norm_smul]
    norm_num
    ring
  rw [h, nsmul_eq_mul, zsmul_eq_mul, zsmul_eq_mul]
  push_cast
  ring

/-- **The kernel's sub-step keeps Gauss's law at the kernel's scale.** Several fields with charges `q` in one field
    of quarter turns, the kernel's spin rule, the values doubled on the site, the ledger multiplied by 4 after its
    deposit: the residual is 4 times the residual before, at every site. It is the sub-step along the first two
    axes. That the ledger's entries are then whole numbers is `whole_ledger_xy`. -/
theorem kernel_gauss_doubled (q : ι → ℤ) (u : Links ℤ) (a : Axis) (n : ℕ) (X : Site → ι → C2)
    (E : Axis → Site → ℝ) (x : Site) :
    gauss (wordDensity q (normSq (V := C2)))
        (fun b y => 4 • (E - stepCurrent (wordSpin ι pauli) (wordDensity q (normSq (V := C2))) a n X) b y)
        (fun y w => (2 : ℂ) • linkHop (wordSpin ι pauli) (wordCharge pauli quarter q) u a n X y w) x
      = 4 • gauss (wordDensity q (normSq (V := C2))) E X x :=
  gauss_kept_scaled (wordSpin ι pauli) (wordCharge pauli quarter q) (wordDensity q (normSq (V := C2)))
    (splits_word pauli normSq pauli_splits q) (invariant_word pauli quarter normSq quarter_invariant q)
    (fun v w => (2 : ℂ) • v w) 4 (wordDensity_doubled q) u a n X E x

/-- **The kernel's sub-step with no doubling keeps the residual as it is.** It is the sub-step along the third
    axis. -/
theorem kernel_gauss_plain (q : ι → ℤ) (u : Links ℤ) (a : Axis) (n : ℕ) (X : Site → ι → C2)
    (E : Axis → Site → ℝ) (x : Site) :
    gauss (wordDensity q (normSq (V := C2)))
        (E - stepCurrent (wordSpin ι pauli) (wordDensity q (normSq (V := C2))) a n X)
        (linkHop (wordSpin ι pauli) (wordCharge pauli quarter q) u a n X) x
      = gauss (wordDensity q (normSq (V := C2))) E X x :=
  word_gauss_kept pauli quarter normSq pauli_splits quarter_invariant q u a n X E x

/- PLANTED FALSE (must fail): the factor 4 left off the ledger while the values are doubled.
theorem kernel_gauss_planted (q : ι → ℤ) (u : Links ℤ) (a : Axis) (n : ℕ) (X : Site → ι → C2)
    (E : Axis → Site → ℝ) (x : Site) :
    gauss (wordDensity q (normSq (V := C2)))
        (E - stepCurrent (wordSpin ι pauli) (wordDensity q (normSq (V := C2))) a n X)
        (fun y w => (2 : ℂ) • linkHop (wordSpin ι pauli) (wordCharge pauli quarter q) u a n X y w) x
      = 4 • gauss (wordDensity q (normSq (V := C2))) E X x :=
  kernel_gauss_doubled q u a n X E x
-/

end Words

/-! ## 4b. The ledger in whole numbers -/

/-- A real number that is a whole number: what the kernel's ledger stores on a link. -/
def WholeR (r : ℝ) : Prop := ∃ m : ℤ, r = (m : ℝ)

theorem wholeR_zero : WholeR 0 := ⟨0, by simp⟩

theorem wholeR_add {r s : ℝ} (hr : WholeR r) (hs : WholeR s) : WholeR (r + s) := by
  obtain ⟨m, rfl⟩ := hr
  obtain ⟨n, rfl⟩ := hs
  exact ⟨m + n, by push_cast; ring⟩

theorem wholeR_sub {r s : ℝ} (hr : WholeR r) (hs : WholeR s) : WholeR (r - s) := by
  obtain ⟨m, rfl⟩ := hr
  obtain ⟨n, rfl⟩ := hs
  exact ⟨m - n, by push_cast; ring⟩

theorem wholeR_int_mul (k : ℤ) {r : ℝ} (hr : WholeR r) : WholeR ((k : ℝ) * r) := by
  obtain ⟨m, rfl⟩ := hr
  exact ⟨k * m, by push_cast; ring⟩

theorem wholeR_sum {α : Type} (s : Finset α) (f : α → ℝ) (h : ∀ i ∈ s, WholeR (f i)) :
    WholeR (∑ i ∈ s, f i) := by
  classical
  induction s using Finset.induction_on with
  | empty => simpa using wholeR_zero
  | insert _ _ hi ih =>
    rw [Finset.sum_insert hi]
    exact wholeR_add (h _ (Finset.mem_insert_self _ _))
      (ih fun i hi' => h i (Finset.mem_insert_of_mem hi'))

/-- The squared size of a complex number with whole parts is whole. -/
theorem wholeR_norm_sq {z : ℂ} (hz : Whole z) : WholeR (‖z‖ ^ 2) := by
  obtain ⟨m, n, rfl⟩ := hz
  refine ⟨m ^ 2 + n ^ 2, ?_⟩
  rw [Complex.sq_norm]
  have h : ((m : ℂ) + (n : ℂ) * Complex.I) = (((m : ℝ) : ℂ) + ((n : ℝ) : ℂ) * Complex.I) := by
    push_cast
    ring
  rw [h, Complex.normSq_add_mul_I]
  push_cast
  ring

/-- The density of a value of `C^2` with whole parts is whole. -/
theorem wholeR_normSq {v : C2} (hv : WholeV v) : WholeR (normSq v) := by
  rw [normSq_C2]
  exact wholeR_add (wholeR_norm_sq (hv 0)) (wholeR_norm_sq (hv 1))

theorem normSq_two_smul (v : C2) : normSq ((2 : ℂ) • v) = 4 * normSq v := by
  simp only [normSq, norm_smul]
  norm_num
  ring

/-- **The deposit at the kernel's scale is whole, first two axes.** Four times the density of a part of a value
    with whole parts is a whole number. The part itself carries halves: at `(1, 0)` its density is `1/2`. -/
theorem wholeR_deposit_xy {s : ℂ} (hs : s = 1 ∨ s = -1) (a : Axis) (ha : a = 0 ∨ a = 1) {v : C2}
    (hv : WholeV v) : WholeR (4 * normSq (half s a v)) := by
  rw [← normSq_two_smul]
  rcases ha with rfl | rfl
  · exact wholeR_normSq (wholeV_two_half_x hs hv)
  · exact wholeR_normSq (wholeV_two_half_y hs hv)

/-- **The deposit is whole with no doubling, third axis.** -/
theorem wholeR_deposit_z {v : C2} (hv : WholeV v) :
    WholeR (normSq (half 1 2 v)) ∧ WholeR (normSq (half (-1) 2 v)) :=
  ⟨wholeR_normSq (wholeV_half_z hv).1, wholeR_normSq (wholeV_half_z hv).2⟩

/-- The half the first two axes carry: the part of `(1, 0)` that moves up the first axis has density `1/2`. -/
theorem deposit_half : normSq (half 1 0 (EuclideanSpace.single 0 1)) = 1 / 2 := by
  have h := (deposit_x (EuclideanSpace.single (0 : Fin 2) (1 : ℂ))).1
  rw [normSq_two_smul] at h
  have e : (EuclideanSpace.single (0 : Fin 2) (1 : ℂ) : C2) 0 + (EuclideanSpace.single (0 : Fin 2) (1 : ℂ) : C2) 1
      = 1 := by simp
  rw [e, norm_one] at h
  linarith

section WholeWords

variable {ι : Type} [Fintype ι]

/-- **One field's current at the kernel's scale is whole, first two axes.** -/
theorem wholeR_current_xy (a : Axis) (ha : a = 0 ∨ a = 1) (n : ℕ) (ψ : Site → C2) (hψ : ∀ y, WholeV (ψ y))
    (y : Site) : WholeR (4 * current pauli (normSq (V := C2)) a n ψ y) := by
  unfold current
  rw [Finset.mul_sum]
  refine wholeR_sum _ _ fun k _ => ?_
  rw [mul_sub, pauli_up, pauli_dn]
  exact wholeR_sub (wholeR_deposit_xy (Or.inl rfl) a ha (hψ _)) (wholeR_deposit_xy (Or.inr rfl) a ha (hψ _))

/-- **One field's current is whole with no doubling, third axis.** -/
theorem wholeR_current_z (n : ℕ) (ψ : Site → C2) (hψ : ∀ y, WholeV (ψ y)) (y : Site) :
    WholeR (current pauli (normSq (V := C2)) 2 n ψ y) := by
  unfold current
  refine wholeR_sum _ _ fun k _ => ?_
  rw [pauli_up, pauli_dn]
  exact wholeR_sub (wholeR_deposit_z (hψ _)).1 (wholeR_deposit_z (hψ _)).2

/-- **A whole ledger stays whole, first two axes.** The ledger of `kernel_gauss_doubled`: where the fields' values
    and the ledger are whole numbers before the sub-step, the ledger after it, with its deposit and its factor 4,
    is whole on every link. -/
theorem whole_ledger_xy (q : ι → ℤ) (a : Axis) (ha : a = 0 ∨ a = 1) (n : ℕ) (X : Site → ι → C2)
    (hX : ∀ y w, WholeV (X y w)) (E : Axis → Site → ℝ) (hE : ∀ b y, WholeR (E b y)) (b : Axis) (y : Site) :
    WholeR (4 • (E - stepCurrent (wordSpin ι pauli) (wordDensity q (normSq (V := C2))) a n X) b y) := by
  have hJ : WholeR (4 * stepCurrent (wordSpin ι pauli) (wordDensity q (normSq (V := C2))) a n X b y) := by
    unfold stepCurrent
    by_cases hb : b = a
    · rw [if_pos hb, current_word, Finset.mul_sum]
      refine wholeR_sum _ _ fun w _ => ?_
      rw [zsmul_eq_mul, mul_left_comm]
      exact wholeR_int_mul (q w) (wholeR_current_xy a ha n (fun z => X z w) (fun z => hX z w) y)
    · rw [if_neg hb, mul_zero]
      exact wholeR_zero
  have e : (4 • (E - stepCurrent (wordSpin ι pauli) (wordDensity q (normSq (V := C2))) a n X) b y : ℝ)
      = ((4 : ℤ) : ℝ) * E b y
        - 4 * stepCurrent (wordSpin ι pauli) (wordDensity q (normSq (V := C2))) a n X b y := by
    rw [nsmul_eq_mul, Pi.sub_apply, Pi.sub_apply]
    push_cast
    ring
  rw [e]
  exact wholeR_sub (wholeR_int_mul 4 (hE b y)) hJ

/-- **A whole ledger stays whole, third axis**, with no factor. -/
theorem whole_ledger_z (q : ι → ℤ) (n : ℕ) (X : Site → ι → C2) (hX : ∀ y w, WholeV (X y w))
    (E : Axis → Site → ℝ) (hE : ∀ b y, WholeR (E b y)) (b : Axis) (y : Site) :
    WholeR ((E - stepCurrent (wordSpin ι pauli) (wordDensity q (normSq (V := C2))) 2 n X) b y) := by
  rw [Pi.sub_apply, Pi.sub_apply]
  refine wholeR_sub (hE b y) ?_
  unfold stepCurrent
  by_cases hb : b = 2
  · rw [if_pos hb, current_word]
    refine wholeR_sum _ _ fun w _ => ?_
    rw [zsmul_eq_mul]
    exact wholeR_int_mul (q w) (wholeR_current_z n (fun z => X z w) (fun z => hX z w) y)
  · rw [if_neg hb]
    exact wholeR_zero

end WholeWords

/-! ## 5. On a torus -/

section Torus

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {M : Type} [AddCommGroup M]

/-- Links of period `L` along every axis: the links, or the ledger, of a torus of side `L`. -/
def LinksOnTorus (L : ℤ) (u : Links G) : Prop := ∀ (b a : Axis) (x : Site), u a (move b L x) = u a x

theorem along_onTorus (L : ℤ) (u : Links G) (hu : LinksOnTorus L u) (a : Axis) (n : ℕ) (b : Axis) (x : Site) :
    along u a n (move b L x) = along u a n x := by
  unfold along
  refine Finset.sum_congr rfl fun k _ => ?_
  rw [move_comm a b (k : ℤ) L x, hu b a]

/-- **The step of a torus's field in a torus's links is a torus's field**, for every spin rule and every charge. -/
theorem onTorus_linkHop_links (S : Spin V) (c : Charge S G) (L : ℤ) (u : Links G) (hu : LinksOnTorus L u)
    (a : Axis) (n : ℕ) (ψ : Site → V) (hψ : OnTorus L ψ) : OnTorus L (linkHop S c u a n ψ) := by
  intro b x
  simp only [linkHop]
  rw [move_comm a b (-(n : ℤ)) L x, move_comm a b (n : ℤ) L x, hψ b, hψ b, along_onTorus L u hu a n b,
    along_onTorus L u hu a n b]

/-- Any list of steps: a frame, the beat. -/
theorem onTorus_linkRun_links (S : Spin V) (c : Charge S G) (L : ℤ) (u : Links G) (hu : LinksOnTorus L u) :
    ∀ (l : List SubStep) (ψ : Site → V), OnTorus L ψ → OnTorus L (linkRun S c u l ψ)
  | [], _, h => h
  | s :: l, ψ, h => by
    rw [linkRun_cons]
    exact onTorus_linkRun_links S c L u hu l _ (onTorus_linkHop_links S c L u hu s.axis s.size ψ h)

/-- The current of a torus's field has the torus's period. -/
theorem current_onTorus (S : Spin V) (f : V → M) (L : ℤ) (a : Axis) (n : ℕ) (ψ : Site → V) (hψ : OnTorus L ψ)
    (b : Axis) (x : Site) : current S f a n ψ (move b L x) = current S f a n ψ x := by
  unfold current
  refine Finset.sum_congr rfl fun k _ => ?_
  rw [move_comm a b (-(k : ℤ)) L x, move_comm a b ((k : ℤ) + 1) L x, hψ b, hψ b]

/-- **The ledger after its deposit is a torus's ledger.** -/
theorem ledger_onTorus (S : Spin V) (f : V → M) (L : ℤ) (a : Axis) (n : ℕ) (ψ : Site → V) (hψ : OnTorus L ψ)
    (E : Axis → Site → M) (hE : LinksOnTorus L E) : LinksOnTorus L (E - stepCurrent S f a n ψ) := by
  intro b a' x
  simp only [Pi.sub_apply, stepCurrent]
  rw [hE b a']
  by_cases h : a' = a
  · rw [if_pos h, if_pos h, current_onTorus S f L a n ψ hψ b x]
  · rw [if_neg h, if_neg h]

/-- **A torus's ledger holds a neutral total.** A ledger of the torus of side `L` (`LinksOnTorus`) on which Gauss's
    law holds over one period: the period's total charge is zero. The ledger `ledger_onTorus` keeps on the torus is
    such a ledger. -/
theorem kernel_torus_neutral {M : Type} [AddCommGroup M] (ρ : Site → M) (E : Axis → Site → M) (L : ℕ)
    (hE : LinksOnTorus (L : ℤ) E) (hG : ∀ x ∈ box L, divL E x = ρ x) : ∑ x ∈ box L, ρ x = 0 :=
  torus_neutral ρ E L (fun a x => hE a a x) hG

/-- **The step keeps a torus's total.** For a field of period `L` along every axis, in any link field, the total
    over one period of a density the spin rule splits and the charge's action keeps is the same after the step:
    what leaves the period through one side comes in through the opposite one. -/
theorem torus_total_linkHop (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (L : ℕ) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) (hψ : OnTorus (L : ℤ) ψ) :
    ∑ x ∈ box L, f (linkHop S c u a n ψ x) = ∑ x ∈ box L, f (ψ x) := by
  have h : ∀ x, f (linkHop S c u a n ψ x) = f (ψ x) - divL (stepCurrent S f a n ψ) x := fun x => by
    rw [density_after S c f hf hc, divL_stepCurrent]
  have hper : ∀ (b : Axis) (x : Site),
      stepCurrent S f a n ψ b (move b (L : ℤ) x) = stepCurrent S f a n ψ b x := by
    intro b x
    show (if b = a then current S f a n ψ (move b (L : ℤ) x) else 0)
      = (if b = a then current S f a n ψ x else 0)
    by_cases hb : b = a
    · rw [if_pos hb, if_pos hb, current_onTorus S f (L : ℤ) a n ψ hψ b x]
    · rw [if_neg hb, if_neg hb]
  simp only [h]
  rw [Finset.sum_sub_distrib, torus_total_divL (stepCurrent S f a n ψ) L hper, sub_zero]

/- PLANTED FALSE (must fail): the walk's own step claimed to give four times the total, as the kernel's stored
   numbers do on a step along the first or the second axis.
theorem torus_total_linkHop_planted (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f)
    (hc : Invariant c f) (L : ℕ) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) (hψ : OnTorus (L : ℤ) ψ) :
    ∑ x ∈ box L, f (linkHop S c u a n ψ x) = 4 • ∑ x ∈ box L, f (ψ x) := by
  have h : ∀ x, f (linkHop S c u a n ψ x) = f (ψ x) - divL (stepCurrent S f a n ψ) x := fun x => by
    rw [density_after S c f hf hc, divL_stepCurrent]
  have hper : ∀ (b : Axis) (x : Site),
      stepCurrent S f a n ψ b (move b (L : ℤ) x) = stepCurrent S f a n ψ b x := by
    intro b x
    show (if b = a then current S f a n ψ (move b (L : ℤ) x) else 0)
      = (if b = a then current S f a n ψ x else 0)
    by_cases hb : b = a
    · rw [if_pos hb, if_pos hb, current_onTorus S f (L : ℤ) a n ψ hψ b x]
    · rw [if_neg hb, if_neg hb]
  simp only [h]
  rw [Finset.sum_sub_distrib, torus_total_divL (stepCurrent S f a n ψ) L hper, sub_zero]
-/

/-- **Any list of steps keeps a torus's total**, in a torus's links: a frame, the beat. -/
theorem torus_total_linkRun (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (L : ℕ) (u : Links G) (hu : LinksOnTorus (L : ℤ) u) :
    ∀ (l : List SubStep) (ψ : Site → V), OnTorus (L : ℤ) ψ →
      ∑ x ∈ box L, f (linkRun S c u l ψ x) = ∑ x ∈ box L, f (ψ x)
  | [], _, _ => rfl
  | s :: l, ψ, h => by
    rw [linkRun_cons, torus_total_linkRun S c f hf hc L u hu l _
      (onTorus_linkHop_links S c (L : ℤ) u hu s.axis s.size ψ h),
      torus_total_linkHop S c f hf hc L u s.axis s.size ψ h]

end Torus

/-! ## 6. The twist in quarter turns -/

theorem I_zpow_four : Complex.I ^ (4 : ℤ) = 1 := by
  have h : Complex.I ^ (4 : ℕ) = 1 := Complex.I_pow_four
  exact_mod_cast h

theorem I_zpow_mod (k : ℤ) : Complex.I ^ k = Complex.I ^ (k % 4) := by
  conv_lhs => rw [← Int.emod_add_mul_ediv k 4]
  rw [zpow_add₀ Complex.I_ne_zero, zpow_mul, I_zpow_four, one_zpow, mul_one]

/-- **`i^m = 1` exactly when 4 divides `m`.** -/
theorem I_zpow_eq_one_iff (m : ℤ) : Complex.I ^ m = 1 ↔ (4 : ℤ) ∣ m := by
  constructor
  · intro h
    rw [I_zpow_mod] at h
    have hr : m % 4 = 0 ∨ m % 4 = 1 ∨ m % 4 = 2 ∨ m % 4 = 3 := by omega
    rcases hr with h0 | h1 | h2 | h3
    · exact Int.dvd_of_emod_eq_zero h0
    · exfalso
      rw [h1, zpow_one] at h
      have := congrArg Complex.im h
      simp at this
    · exfalso
      rw [h2] at h
      have h' : Complex.I ^ (2 : ℕ) = 1 := by exact_mod_cast h
      rw [Complex.I_sq] at h'
      norm_num at h'
    · exfalso
      rw [h3] at h
      have h' : Complex.I ^ (3 : ℕ) = 1 := by exact_mod_cast h
      rw [pow_succ, Complex.I_sq] at h'
      have := congrArg Complex.im h'
      simp at this
  · rintro ⟨t, rfl⟩
    rw [zpow_mul, I_zpow_four, one_zpow]

/-- **A uniform link of quarter turns is a twist of the torus when 4 divides `L k`.** The ramp's site phase keeps
    the torus's fields the torus's, so the walk in the uniform link `k` is the free walk dressed by it. -/
theorem quarter_ramp_onTorus (L : ℤ) (k : Axis → ℤ) (hk : ∀ a, (4 : ℤ) ∣ L * k a) (ψ : Site → C2)
    (hψ : OnTorus L ψ) : OnTorus L (gaugeField quarter (ramp k) ψ) := by
  intro a x
  show quarter.act (ramp k (move a L x)) (ψ (move a L x)) = quarter.act (ramp k x) (ψ x)
  rw [hψ a x, ramp_move, quarter_act, quarter_act, zpow_add₀ Complex.I_ne_zero, smul_eq_mul,
    (I_zpow_eq_one_iff (L * k a)).mpr (hk a), mul_one]

/-- **And only then.** If the ramp's site phase keeps every field of the torus a field of the torus, 4 divides
    `L k` on every axis. -/
theorem quarter_ramp_only (L : ℤ) (k : Axis → ℤ)
    (h : ∀ ψ : Site → C2, OnTorus L ψ → OnTorus L (gaugeField quarter (ramp k) ψ)) (a : Axis) :
    (4 : ℤ) ∣ L * k a := by
  let v : C2 := EuclideanSpace.single 0 1
  have hv : v 0 = 1 := by simp [v]
  have h0 := h (fun _ => v) (fun _ _ => rfl) a (fun _ => 0)
  have h1 : quarter.act (ramp k (move a L (fun _ => 0))) v = quarter.act (ramp k (fun _ => 0)) v := h0
  rw [ramp_move, quarter_act, quarter_act, zpow_add₀ Complex.I_ne_zero, smul_eq_mul] at h1
  have h2 := congrArg (fun u : C2 => u 0) h1
  simp only [PiLp.smul_apply, smul_eq_mul, hv, mul_one] at h2
  have h3 : Complex.I ^ ramp k (fun _ => 0) ≠ 0 := zpow_ne_zero _ Complex.I_ne_zero
  have h4 : Complex.I ^ (L * k a) = 1 := by
    have h5 : Complex.I ^ ramp k (fun _ => 0) * Complex.I ^ (L * k a) = Complex.I ^ ramp k (fun _ => 0) * 1 := by
      rw [mul_one]
      exact h2
    exact mul_left_cancel₀ h3 h5
  exact (I_zpow_eq_one_iff (L * k a)).mp h4

/-- The angle `L k` of quarter turns turns no value when 4 divides `L k`: `LinkTwist`'s hypothesis, for the
    kernel's charge. -/
theorem quarter_turns_nothing (L : ℤ) (k : Axis → ℤ) (hk : ∀ a, (4 : ℤ) ∣ L * k a) (a : Axis) (v : C2) :
    quarter.act (L • k a) v = v := by
  rw [quarter_act, smul_eq_mul, (I_zpow_eq_one_iff (L * k a)).mpr (hk a), one_smul]

/-- And only then. -/
theorem quarter_turns_nothing_only (L : ℤ) (k : Axis → ℤ) (h : ∀ a (v : C2), quarter.act (L • k a) v = v)
    (a : Axis) : (4 : ℤ) ∣ L * k a := by
  let v : C2 := EuclideanSpace.single 0 1
  have hv : v 0 = 1 := by simp [v]
  have h1 := h a v
  rw [quarter_act, smul_eq_mul] at h1
  have h2 := congrArg (fun u : C2 => u 0) h1
  simp only [PiLp.smul_apply, smul_eq_mul, hv, mul_one] at h2
  exact (I_zpow_eq_one_iff (L * k a)).mp h2

/-- **A uniform link of quarter turns is taken off a torus only when 4 divides `L k`**, by any site function whose
    dress keeps the torus's fields: `LinkField.uniform_removed_only` for the kernel's charge. -/
theorem quarter_removed_only (L : ℤ) (k : Axis → ℤ) (g : Site → ℤ)
    (hoff : gaugeLinks g (uniform k) = noLinks)
    (hper : ∀ ψ : Site → C2, OnTorus L ψ → OnTorus L (gaugeField quarter g ψ)) (a : Axis) :
    (4 : ℤ) ∣ L * k a :=
  quarter_turns_nothing_only L k (uniform_removed_only quarter k L g hoff hper) a

/-- **The same for every site function that leaves whole turns on the links.** A uniform link of quarter turns is
    taken to links whose angles turn no value, by a site function whose dress keeps the torus's fields, only when
    4 divides `L k`: `LinkField.uniform_removed_only_act` for the kernel's charge. -/
theorem quarter_removed_only_act (L : ℤ) (k : Axis → ℤ) (g : Site → ℤ)
    (hoff : ∀ a x (v : C2), quarter.act (gaugeLinks g (uniform k) a x) v = v)
    (hper : ∀ ψ : Site → C2, OnTorus L ψ → OnTorus L (gaugeField quarter g ψ)) (a : Axis) :
    (4 : ℤ) ∣ L * k a :=
  quarter_turns_nothing_only L k (uniform_removed_only_act quarter k L g hoff hper) a

/-- A site function `quarter_removed_only` leaves out: on one quarter turn a link, the ramp of three leaves four
    quarter turns on every link, which are not zero. -/
theorem four_turns_not_off :
    gaugeLinks (ramp (fun _ : Axis => (3 : ℤ))) (uniform (fun _ : Axis => (1 : ℤ))) ≠ noLinks := by
  intro h
  have h1 := congrFun (congrFun h 0) (fun _ => 0)
  simp only [gaugeLinks, uniform, noLinks, ramp_move, one_zsmul] at h1
  omega

/-- And they turn no value, so `quarter_removed_only_act` covers the ramp of three (`four_turns_only`). -/
theorem four_turns_turn_nothing (a : Axis) (x : Site) (v : C2) :
    quarter.act (gaugeLinks (ramp (fun _ : Axis => (3 : ℤ))) (uniform (fun _ : Axis => (1 : ℤ))) a x) v = v := by
  have e : gaugeLinks (ramp (fun _ : Axis => (3 : ℤ))) (uniform (fun _ : Axis => (1 : ℤ))) a x = 4 := by
    simp only [gaugeLinks, uniform, ramp_move, one_zsmul]
    omega
  rw [e, quarter_act, I_zpow_four, one_smul]

/-- The dress of the ramp of three keeps the fields of a torus of side `L` only when 4 divides `L`. The function is
    a ramp, so `quarter_ramp_only` gives the same; `bent_only` is for a site function that is no ramp. -/
theorem four_turns_only (L : ℤ)
    (hper : ∀ ψ : Site → C2, OnTorus L ψ →
      OnTorus L (gaugeField quarter (ramp (fun _ : Axis => (3 : ℤ))) ψ)) : (4 : ℤ) ∣ L :=
  (mul_one L) ▸ quarter_removed_only_act L (fun _ => 1) (ramp (fun _ : Axis => (3 : ℤ)))
    four_turns_turn_nothing hper 0

/-- A site function that is no ramp: the ramp of three with four times the square of the first place. -/
def bent (x : Site) : ℤ := ramp (fun _ : Axis => (3 : ℤ)) x + 4 * (x 0) ^ 2

/-- On one quarter turn a link it leaves a multiple of four quarter turns on every link. -/
theorem bent_links (a : Axis) (x : Site) :
    gaugeLinks bent (uniform (fun _ : Axis => (1 : ℤ))) a x = 4 * (1 + ((move a 1 x) 0) ^ 2 - (x 0) ^ 2) := by
  show (1 : ℤ) + (ramp (fun _ : Axis => (3 : ℤ)) (move a 1 x) + 4 * ((move a 1 x) 0) ^ 2)
      - (ramp (fun _ : Axis => (3 : ℤ)) x + 4 * (x 0) ^ 2) = 4 * (1 + ((move a 1 x) 0) ^ 2 - (x 0) ^ 2)
  rw [ramp_move, one_zsmul]
  ring

/-- Those angles turn no value. -/
theorem bent_turn_nothing (a : Axis) (x : Site) (v : C2) :
    quarter.act (gaugeLinks bent (uniform (fun _ : Axis => (1 : ℤ))) a x) v = v := by
  rw [bent_links, quarter_act, zpow_mul, I_zpow_four, one_zpow, one_smul]

/-- They are not all zero: the link is not taken off. -/
theorem bent_not_off : gaugeLinks bent (uniform (fun _ : Axis => (1 : ℤ))) ≠ noLinks := by
  intro h
  have h1 : gaugeLinks bent (uniform (fun _ : Axis => (1 : ℤ))) 1 (fun _ => 0) = 0 :=
    congrFun (congrFun h 1) (fun _ => 0)
  rw [bent_links] at h1
  have h2 : (move (1 : Axis) 1 (fun _ => 0)) 0 = 0 := by
    show (if (0 : Axis) = 1 then (0 : ℤ) + 1 else 0) = 0
    rw [if_neg (by decide)]
  rw [h2] at h1
  norm_num at h1

/- PLANTED FALSE (must fail): the site function that is no ramp claimed to take the link off.
theorem bent_off_planted : gaugeLinks bent (uniform (fun _ : Axis => (1 : ℤ))) = noLinks := by
  funext a x
  rw [bent_links]
  rfl
-/

theorem bent_at (n : ℤ) :
    bent (move 0 n (fun _ => 0)) = ramp (fun _ : Axis => (3 : ℤ)) (fun _ => 0) + n * 3 + 4 * n ^ 2 := by
  have hm : (move (0 : Axis) n (fun _ => 0)) 0 = n := by
    show (if (0 : Axis) = 0 then (0 : ℤ) + n else 0) = n
    rw [if_pos rfl, zero_add]
  show ramp (fun _ : Axis => (3 : ℤ)) (move 0 n (fun _ => 0)) + 4 * ((move (0 : Axis) n (fun _ => 0)) 0) ^ 2
    = ramp (fun _ : Axis => (3 : ℤ)) (fun _ => 0) + n * 3 + 4 * n ^ 2
  rw [ramp_move, hm, smul_eq_mul]

/-- It is no ramp. -/
theorem bent_not_ramp (k : Axis → ℤ) : bent ≠ ramp k := by
  intro h
  have h0 := congrFun h (move 0 0 (fun _ => 0))
  have h1 := congrFun h (move 0 1 (fun _ => 0))
  have h2 := congrFun h (move 0 2 (fun _ => 0))
  rw [bent_at, ramp_move, smul_eq_mul] at h0 h1 h2
  norm_num at h0 h1 h2
  omega

/-- Four half-cells along an axis move it by a multiple of four. -/
theorem bent_period (a : Axis) (x : Site) : ∃ k : ℤ, bent (move a 4 x) = 4 * k + bent x := by
  by_cases ha : a = 0
  · subst ha
    refine ⟨3 + 8 * x 0 + 16, ?_⟩
    have hm : (move (0 : Axis) 4 x) 0 = x 0 + 4 := by
      show (if (0 : Axis) = 0 then x 0 + 4 else x 0) = x 0 + 4
      rw [if_pos rfl]
    show ramp (fun _ : Axis => (3 : ℤ)) (move 0 4 x) + 4 * ((move (0 : Axis) 4 x) 0) ^ 2
      = 4 * (3 + 8 * x 0 + 16) + (ramp (fun _ : Axis => (3 : ℤ)) x + 4 * (x 0) ^ 2)
    rw [ramp_move, hm, smul_eq_mul]
    ring
  · refine ⟨3, ?_⟩
    have hm : (move a 4 x) 0 = x 0 := by
      show (if (0 : Axis) = a then x 0 + 4 else x 0) = x 0
      rw [if_neg (fun h => ha h.symm)]
    show ramp (fun _ : Axis => (3 : ℤ)) (move a 4 x) + 4 * ((move a 4 x) 0) ^ 2
      = 4 * 3 + (ramp (fun _ : Axis => (3 : ℤ)) x + 4 * (x 0) ^ 2)
    rw [ramp_move, hm, smul_eq_mul]
    ring

/-- Its dress keeps the fields of the torus of side 4. -/
theorem bent_onTorus (ψ : Site → C2) (hψ : OnTorus 4 ψ) : OnTorus 4 (gaugeField quarter bent ψ) := by
  intro a x
  show quarter.act (bent (move a 4 x)) (ψ (move a 4 x)) = quarter.act (bent x) (ψ x)
  obtain ⟨k, hk⟩ := bent_period a x
  rw [hψ a x, hk, quarter.act_add, quarter_act, zpow_mul, I_zpow_four, one_zpow, one_smul]

/-- Four quarter turns turn no value, so the dress of `bent` is the dress of the ramp of three, on every field. -/
theorem bent_dress (ψ : Site → C2) :
    gaugeField quarter bent ψ = gaugeField quarter (ramp (fun _ : Axis => (3 : ℤ))) ψ := by
  funext x
  show quarter.act (ramp (fun _ : Axis => (3 : ℤ)) x + 4 * (x 0) ^ 2) (ψ x)
    = quarter.act (ramp (fun _ : Axis => (3 : ℤ)) x) (ψ x)
  rw [quarter.act_add, quarter_act (4 * (x 0) ^ 2), (I_zpow_eq_one_iff _).mpr ⟨(x 0) ^ 2, rfl⟩, one_smul]

/-- **`quarter_removed_only_act` on a site function that is no ramp.** The dress of `bent` keeps the fields of a
    torus of side `L` only when 4 divides `L`. `bent` is no ramp (`bent_not_ramp`). It does not take the link off
    (`bent_not_off`), so `quarter_removed_only` does not reach it; on the side 4 the two hypotheses of
    `quarter_removed_only_act` hold together (`bent_turn_nothing`, `bent_onTorus`). Its dress is the dress of the
    ramp of three (`bent_dress`), so `quarter_ramp_only` gives the same. -/
theorem bent_only (L : ℤ)
    (hper : ∀ ψ : Site → C2, OnTorus L ψ → OnTorus L (gaugeField quarter bent ψ)) : (4 : ℤ) ∣ L :=
  (mul_one L) ▸ quarter_removed_only_act L (fun _ => 1) bent bent_turn_nothing hper 0

/-- **The kernel's twist period.** On a torus of side `L`, with the kernel's spin rule and links of quarter turns,
    a read of the torus's walk that is blind to the dress takes the same value at the uniform link `θ + k` as at
    `θ`, for every `k` with `4 ∣ L k`, after any list of steps. -/
theorem kernel_twist_period (L : ℤ) (θ k : Axis → ℤ) (hk : ∀ a, (4 : ℤ) ∣ L * k a) (l : List SubStep) {M : Type}
    (Φ : (Torus L C2 → Torus L C2) → M) (hΦ : DressBlind quarter L k (quarter_turns_nothing L k hk) Φ) :
    Φ (torusRun pauli quarter L (fun a => θ a + k a) l) = Φ (torusRun pauli quarter L θ l) :=
  twist_read_period pauli quarter L θ k (quarter_turns_nothing L k hk) l Φ hΦ

/-- **The kernel's twist average.** With `N` steps of `δ` quarter turns making one period (`4 ∣ L N δ`), the
    second difference of such a read in the twist, summed over the `N` twists of the period, is zero. -/
theorem kernel_twist_sum_zero {M : Type} [AddCommGroup M] (L : ℤ) (θ δ : Axis → ℤ) (N : ℕ)
    (hδ : ∀ a, (4 : ℤ) ∣ L * ((N : ℤ) • δ a)) (l : List SubStep) (Φ : (Torus L C2 → Torus L C2) → M)
    (hΦ : DressBlind quarter L (fun a => (N : ℤ) • δ a)
      (quarter_turns_nothing L (fun a => (N : ℤ) • δ a) hδ) Φ) :
    ∑ j ∈ Finset.range N,
      ((Φ (torusRun pauli quarter L (fun a => θ a + ((j : ℤ) + 1) • δ a) l)
          - Φ (torusRun pauli quarter L (fun a => θ a + (j : ℤ) • δ a) l))
        - (Φ (torusRun pauli quarter L (fun a => θ a + (j : ℤ) • δ a) l)
          - Φ (torusRun pauli quarter L (fun a => θ a + ((j : ℤ) - 1) • δ a) l))) = 0 :=
  twist_sum_zero pauli quarter L θ δ N (quarter_turns_nothing L (fun a => (N : ℤ) • δ a) hδ) l Φ hΦ

/-- On a torus of side 6 the numbers of quarter turns that meet the period's condition are the even ones: the
    smallest is a half turn. -/
theorem twist_side_six (k : ℤ) : (4 : ℤ) ∣ 6 * k ↔ (2 : ℤ) ∣ k := by
  constructor
  · rintro ⟨t, ht⟩
    exact ⟨t - k, by omega⟩
  · rintro ⟨t, rfl⟩
    exact ⟨3 * t, by ring⟩

/-- On a torus whose side 4 divides, every number of quarter turns is a period: the side 32 of the exact tier. -/
theorem twist_side_four_n (n k : ℤ) : (4 : ℤ) ∣ (4 * n) * k := ⟨n * k, by ring⟩

/-- **The twist's period for several fields.** Fields of charges `q w` in one field of quarter turns: the angle
    `L k` turns no value of any field exactly when 4 divides `q w L k` for every field `w`. -/
theorem words_turn_nothing_iff {ι : Type} (q : ι → ℤ) (L : ℤ) (k : Axis → ℤ) :
    (∀ a (v : ι → C2), (wordCharge pauli quarter q).act (L • k a) v = v)
      ↔ ∀ w a, (4 : ℤ) ∣ q w * (L * k a) := by
  constructor
  · intro h w a
    let e : C2 := EuclideanSpace.single 0 1
    have he : e 0 = 1 := by simp [e]
    have h1 := congrFun (h a (fun _ => e)) w
    have h2 : (Complex.I ^ (q w * (L * k a))) • e = e := h1
    have h3 := congrArg (fun u : C2 => u 0) h2
    simp only [PiLp.smul_apply, smul_eq_mul, he, mul_one] at h3
    exact (I_zpow_eq_one_iff _).mp h3
  · intro h a v
    funext w
    show (Complex.I ^ (q w * (L * k a))) • v w = v w
    rw [(I_zpow_eq_one_iff _).mpr (h w a), one_smul]

/-- **The kernel's twist period, several fields.** Every read of the torus's walk of the fields `w`, blind to the
    dress, has the period `k` in the uniform link when 4 divides `q w L k` for every field. -/
theorem words_twist_period {ι : Type} (q : ι → ℤ) (L : ℤ) (θ k : Axis → ℤ)
    (hk : ∀ w a, (4 : ℤ) ∣ q w * (L * k a)) (l : List SubStep) {M : Type}
    (Φ : (Torus L (ι → C2) → Torus L (ι → C2)) → M)
    (hΦ : DressBlind (wordCharge pauli quarter q) L k ((words_turn_nothing_iff q L k).mpr hk) Φ) :
    Φ (torusRun (wordSpin ι pauli) (wordCharge pauli quarter q) L (fun a => θ a + k a) l)
      = Φ (torusRun (wordSpin ι pauli) (wordCharge pauli quarter q) L θ l) :=
  twist_read_period (wordSpin ι pauli) (wordCharge pauli quarter q) L θ k
    ((words_turn_nothing_iff q L k).mpr hk) l Φ hΦ

/-- The gate's numbers: for charges of three thirds on side 6, two quarter turns meet the period's condition and one
    does not. -/
theorem twist_gate_side_six : (4 : ℤ) ∣ 3 * (6 * 2) ∧ ¬ (4 : ℤ) ∣ 3 * (6 * 1) := by
  constructor <;> norm_num

/-! ## 7. One quarter turn told from none -/

section SideHop

variable {V G : Type} [AddCommGroup V] [AddCommGroup G]

/-- On the torus of side `n`, a hop of `n` half-cells along `a` in the uniform link `θ` turns the part that moves
    up by the action of `n θ_a` and the part that moves down by the action of `-(n θ_a)`, at every site. -/
theorem torus_side_hop (S : Spin V) (c : Charge S G) (L : ℤ) (n : ℕ) (hn : (n : ℤ) = L) (θ : Axis → G) (a : Axis)
    (ψ : Torus L V) (x : Site) :
    (torusRun S c L θ [⟨a, n⟩] ψ).1 x
      = S.up a (c.act (n • θ a) (ψ.1 x)) + S.dn a (c.act (-(n • θ a)) (ψ.1 x)) := by
  subst hn
  have hb : ψ.1 (move a (-(n : ℤ)) x) = ψ.1 x := by
    have h := ψ.2 a (move a (-(n : ℤ)) x)
    rw [move_back a (n : ℤ) x] at h
    exact h.symm
  have hf : ψ.1 (move a (n : ℤ) x) = ψ.1 x := ψ.2 a x
  show linkHop S c (uniform θ) a n ψ.1 x = _
  simp only [linkHop, along_uniform, hb, hf]

/-- With no link angle that hop is the identity of the torus's fields. -/
theorem torus_side_hop_zero (S : Spin V) (c : Charge S G) (L : ℤ) (n : ℕ) (hn : (n : ℤ) = L) (a : Axis) :
    torusRun S c L (fun _ => 0) [⟨a, n⟩] = id := by
  funext ψ
  apply Subtype.ext
  funext x
  show (torusRun S c L (fun _ => 0) [⟨a, n⟩] ψ).1 x = ψ.1 x
  rw [torus_side_hop S c L n hn (fun _ => 0) a ψ x]
  simp only [smul_zero, neg_zero, c.act_zero]
  exact S.whole a (ψ.1 x)

/-- Where the action of `n θ_a` is `-1`, that hop is `-1`. -/
theorem torus_side_hop_neg (S : Spin V) (c : Charge S G) (L : ℤ) (n : ℕ) (hn : (n : ℤ) = L) (θ : Axis → G)
    (a : Axis) (hm : ∀ v, c.act (n • θ a) v = -v) (ψ : Torus L V) (x : Site) :
    (torusRun S c L θ [⟨a, n⟩] ψ).1 x = -(ψ.1 x) := by
  have hadd_up : ∀ v, S.up a (-v) = -(S.up a v) := fun v =>
    map_neg (AddMonoidHom.mk' (S.up a) (S.up_add a)) v
  have hadd_dn : ∀ v, S.dn a (-v) = -(S.dn a v) := fun v =>
    map_neg (AddMonoidHom.mk' (S.dn a) (S.dn_add a)) v
  have hact : ∀ g v, c.act g (-v) = -(c.act g v) := fun g v =>
    map_neg (AddMonoidHom.mk' (c.act g) (c.act_map_add g)) v
  have hneg : c.act (-(n • θ a)) (ψ.1 x) = -(ψ.1 x) := by
    have e := c.act_neg_act (n • θ a) (ψ.1 x)
    rw [hm, hact] at e
    exact neg_eq_iff_eq_neg.mp e
  rw [torus_side_hop S c L n hn θ a ψ x, hm, hneg, hadd_up, hadd_dn, ← neg_add, S.whole]

/-- On the torus of side `n`, where `n θ_a` turns no value the hop of the side along `a` changes nothing. -/
theorem torus_side_hop_id (S : Spin V) (c : Charge S G) (L : ℤ) (n : ℕ) (hn : (n : ℤ) = L) (θ : Axis → G)
    (a : Axis) (h1 : ∀ v, c.act (n • θ a) v = v) : torusRun S c L θ [⟨a, n⟩] = id := by
  funext ψ
  apply Subtype.ext
  funext x
  show (torusRun S c L θ [⟨a, n⟩] ψ).1 x = ψ.1 x
  have hneg : c.act (-(n • θ a)) (ψ.1 x) = ψ.1 x := by
    have e := c.act_neg_act (n • θ a) (ψ.1 x)
    rwa [h1] at e
  rw [torus_side_hop S c L n hn θ a ψ x, h1, hneg, S.whole]

/-- **Three steps of two half-cells along one axis are one step of six**, on every torus and in every uniform link. -/
theorem torusRun_three_twos (S : Spin V) (c : Charge S G) (L : ℤ) (θ : Axis → G) (a : Axis) :
    torusRun S c L θ [⟨a, 2⟩, ⟨a, 2⟩, ⟨a, 2⟩] = torusRun S c L θ [⟨a, 6⟩] := by
  funext ψ
  apply Subtype.ext
  show linkHop S c (uniform θ) a 2 (linkHop S c (uniform θ) a 2 (linkHop S c (uniform θ) a 2 ψ.1))
    = linkHop S c (uniform θ) a 6 ψ.1
  rw [linkHop_linkHop, linkHop_linkHop]

end SideHop

/-- The first basis value of `C^2`. -/
def e₀ : C2 := EuclideanSpace.single 0 1

theorem e₀_zero : e₀ 0 = 1 := by simp [e₀]

theorem I_zpow_six : Complex.I ^ (6 : ℤ) = -1 := by
  have h : Complex.I ^ (6 : ℕ) = -1 := by
    rw [show (6 : ℕ) = 2 * 3 from rfl, pow_mul, Complex.I_sq]
    norm_num
  exact_mod_cast h

theorem I_zpow_eighteen : Complex.I ^ (18 : ℤ) = -1 := by
  have h : Complex.I ^ (18 : ℕ) = -1 := by
    rw [show (18 : ℕ) = 2 * 9 from rfl, pow_mul, Complex.I_sq]
    norm_num
  exact_mod_cast h

/-- With no link, the walk of one hop of the side on the torus of side 6 is back at its start after one pass. -/
theorem side_six_returns_zero : returnsAt 6 C2 1 (torusRun pauli quarter 6 (fun _ => 0) [⟨2, 6⟩]) = 1 := by
  unfold returnsAt
  rw [if_pos]
  funext ψ
  exact congrFun (torus_side_hop_zero pauli quarter 6 6 (by norm_num) 2) ψ

/-- In a uniform link of one quarter turn it is not. -/
theorem side_six_returns_one : returnsAt 6 C2 1 (torusRun pauli quarter 6 (fun _ => 1) [⟨2, 6⟩]) = 0 := by
  have hact : ∀ v : C2, quarter.act ((6 : ℕ) • (fun _ : Axis => (1 : ℤ)) 2) v = -v := by
    intro v
    show quarter.act ((6 : ℕ) • (1 : ℤ)) v = -v
    rw [quarter_act]
    have e : ((6 : ℕ) • (1 : ℤ)) = 6 := by norm_num
    rw [e, I_zpow_six, neg_one_smul]
  unfold returnsAt
  rw [if_neg]
  intro h
  have h1 : (torusRun pauli quarter 6 (fun _ => 1) [⟨2, 6⟩] ⟨fun _ => e₀, fun _ _ => rfl⟩).1 (fun _ => 0)
      = e₀ :=
    congrFun (congrArg Subtype.val (congrFun h ⟨fun _ => e₀, fun _ _ => rfl⟩)) (fun _ => 0)
  have h2 : -e₀ = e₀ :=
    (torus_side_hop_neg pauli quarter 6 6 (by norm_num) (fun _ => 1) 2 hact
      ⟨fun _ => e₀, fun _ _ => rfl⟩ (fun _ => 0)).symm.trans h1
  have h3 := congrArg (fun u : C2 => u 0) h2
  simp only [PiLp.neg_apply, e₀_zero] at h3
  norm_num at h3

/-- In a uniform link of two quarter turns it is again, by the period. -/
theorem side_six_returns_two : returnsAt 6 C2 1 (torusRun pauli quarter 6 (fun _ => 2) [⟨2, 6⟩]) = 1 := by
  have h := kernel_twist_period 6 (fun _ => 0) (fun _ => 2) (fun _ => ⟨3, by norm_num⟩) [⟨2, 6⟩]
    (returnsAt 6 C2 1) (dressBlind_returnsAt quarter 6 (fun _ => 2) _ 1)
  simp only [zero_add] at h
  rw [h]
  exact side_six_returns_zero

/-- **On side 6 one quarter turn is told from none by a read blind to the dress.** The read is whether the walk of one
    hop of the side is back at its start after one pass (`LinkTwist.dressBlind_returnsAt`). So `k = 1` is not a period
    of the reads blind to the dress on side 6, and `k = 2` is (`kernel_twist_period`). What the read tells apart is a
    sign: at one quarter turn the walk is minus the walk with no link on every field (`side_six_neg`), no read even in
    the value sees it (`side_six_even_read`), and after two passes the return is 1 at both (`side_six_two_passes`). -/
theorem twist_one_differs_side_six :
    returnsAt 6 C2 1 (torusRun pauli quarter 6 (fun _ => 1) [⟨2, 6⟩])
      ≠ returnsAt 6 C2 1 (torusRun pauli quarter 6 (fun _ => 0) [⟨2, 6⟩]) := by
  rw [side_six_returns_one, side_six_returns_zero]
  norm_num

/-! ### What the return reads on side 6 is a sign -/

theorem side_six_hact : ∀ v : C2, quarter.act ((6 : ℕ) • (fun _ : Axis => (1 : ℤ)) 2) v = -v := by
  intro v
  show quarter.act ((6 : ℕ) • (1 : ℤ)) v = -v
  rw [quarter_act]
  have e : ((6 : ℕ) • (1 : ℤ)) = 6 := by norm_num
  rw [e, I_zpow_six, neg_one_smul]

/-- **At one quarter turn the walk of one hop of side 6 is minus the walk with no link**, at every field and
    site. -/
theorem side_six_neg (ψ : Torus 6 C2) (x : Site) :
    (torusRun pauli quarter 6 (fun _ => 1) [⟨2, 6⟩] ψ).1 x
      = -((torusRun pauli quarter 6 (fun _ => 0) [⟨2, 6⟩] ψ).1 x) := by
  have h1 := torus_side_hop_neg pauli quarter 6 6 (by norm_num) (fun _ => 1) 2 side_six_hact ψ x
  have h0 : (torusRun pauli quarter 6 (fun _ => 0) [⟨2, 6⟩] ψ).1 x = ψ.1 x :=
    congrFun (congrArg Subtype.val (congrFun (torus_side_hop_zero pauli quarter 6 6 (by norm_num) 2) ψ)) x
  rw [h1, h0]

/-- **No read that is even in the value tells the two apart.** Every function of the value at a site that takes
    `v` and `-v` to one thing, the norm density and every density quadratic in the value among them, reads the
    same on the walk at one quarter turn as on the walk with no link. What `twist_one_differs_side_six` reads is
    the sign of the whole walk. -/
theorem side_six_even_read {α : Type} (f : C2 → α) (hf : ∀ v, f (-v) = f v) (ψ : Torus 6 C2) (x : Site) :
    f ((torusRun pauli quarter 6 (fun _ => 1) [⟨2, 6⟩] ψ).1 x)
      = f ((torusRun pauli quarter 6 (fun _ => 0) [⟨2, 6⟩] ψ).1 x) := by
  rw [side_six_neg ψ x, hf]

/-- **And the return after two passes is 1 at both.** -/
theorem side_six_two_passes :
    returnsAt 6 C2 2 (torusRun pauli quarter 6 (fun _ => 1) [⟨2, 6⟩]) = 1
      ∧ returnsAt 6 C2 2 (torusRun pauli quarter 6 (fun _ => 0) [⟨2, 6⟩]) = 1 := by
  constructor
  · unfold returnsAt
    rw [if_pos]
    funext ψ
    apply Subtype.ext
    funext x
    show (torusRun pauli quarter 6 (fun _ => 1) [⟨2, 6⟩]
      (torusRun pauli quarter 6 (fun _ => 1) [⟨2, 6⟩] ψ)).1 x = ψ.1 x
    rw [torus_side_hop_neg pauli quarter 6 6 (by norm_num) (fun _ => 1) 2 side_six_hact,
      torus_side_hop_neg pauli quarter 6 6 (by norm_num) (fun _ => 1) 2 side_six_hact, neg_neg]
  · unfold returnsAt
    rw [if_pos]
    have h0 : torusRun pauli quarter 6 (fun _ => 0) [⟨2, 6⟩] = id :=
      torus_side_hop_zero pauli quarter 6 6 (by norm_num) 2
    rw [h0]
    exact Function.iterate_id 2

/-- The same for one field of charge 3, the gate's charge of three thirds: with no link the walk returns. -/
theorem gate_six_returns_zero :
    returnsAt 6 (Unit → C2) 1
      (torusRun (wordSpin Unit pauli) (wordCharge pauli quarter fun _ => 3) 6 (fun _ => 0) [⟨2, 6⟩]) = 1 := by
  unfold returnsAt
  rw [if_pos]
  funext ψ
  exact congrFun (torus_side_hop_zero (wordSpin Unit pauli) (wordCharge pauli quarter fun _ => 3) 6 6
    (by norm_num) 2) ψ

/-- At charge 3 and one quarter turn it does not. -/
theorem gate_six_returns_one :
    returnsAt 6 (Unit → C2) 1
      (torusRun (wordSpin Unit pauli) (wordCharge pauli quarter fun _ => 3) 6 (fun _ => 1) [⟨2, 6⟩]) = 0 := by
  have hact : ∀ v : Unit → C2,
      (wordCharge pauli quarter (fun _ : Unit => (3 : ℤ))).act ((6 : ℕ) • (fun _ : Axis => (1 : ℤ)) 2) v = -v := by
    intro v
    funext w
    show quarter.act ((3 : ℤ) • ((6 : ℕ) • (1 : ℤ))) (v w) = -(v w)
    rw [quarter_act]
    have e : ((3 : ℤ) • ((6 : ℕ) • (1 : ℤ))) = 18 := by norm_num
    rw [e, I_zpow_eighteen, neg_one_smul]
  unfold returnsAt
  rw [if_neg]
  intro h
  have h1 : (torusRun (wordSpin Unit pauli) (wordCharge pauli quarter fun _ => 3) 6 (fun _ => 1) [⟨2, 6⟩]
      ⟨fun _ _ => e₀, fun _ _ => rfl⟩).1 (fun _ => 0) = fun _ => e₀ :=
    congrFun (congrArg Subtype.val (congrFun h ⟨fun _ _ => e₀, fun _ _ => rfl⟩)) (fun _ => 0)
  have h2 : -(fun _ : Unit => e₀) = fun _ : Unit => e₀ :=
    (torus_side_hop_neg (wordSpin Unit pauli) (wordCharge pauli quarter fun _ => 3) 6 6 (by norm_num)
      (fun _ => 1) 2 hact ⟨fun _ _ => e₀, fun _ _ => rfl⟩ (fun _ => 0)).symm.trans h1
  have h3 := congrArg (fun u : C2 => u 0) (congrFun h2 ())
  simp only [Pi.neg_apply, PiLp.neg_apply, e₀_zero] at h3
  norm_num at h3

/-- At charge 3 and two quarter turns it does again, by the period. -/
theorem gate_six_returns_two :
    returnsAt 6 (Unit → C2) 1
      (torusRun (wordSpin Unit pauli) (wordCharge pauli quarter fun _ => 3) 6 (fun _ => 2) [⟨2, 6⟩]) = 1 := by
  have h := words_twist_period (fun _ : Unit => (3 : ℤ)) 6 (fun _ => 0) (fun _ => 2)
    (fun _ _ => ⟨9, by norm_num⟩) [⟨2, 6⟩] (returnsAt 6 (Unit → C2) 1)
    (dressBlind_returnsAt (wordCharge pauli quarter fun _ : Unit => (3 : ℤ)) 6 (fun _ => 2) _ 1)
  simp only [zero_add] at h
  rw [h]
  exact gate_six_returns_zero

/-- **One quarter turn told from none, at the gate's charge.** For one field of charge 3 on side 6, with the uniform
    link on every axis, the walk of one hop of the side along the third axis is back at its start with no link and is
    not with one quarter turn: a read blind to the dress (`LinkTwist.dressBlind_returnsAt`) tells the two apart. With
    `twist_gate_side_six`: `k = 2` meets the period's condition and `k = 1` is not a period. The hop of the side is
    three of the brief's tier's steps of two half-cells (`torusRun_three_twos`), and the gate lays its link along the
    first axis for two fields of charges 3 and -3 (`engine/kernel/briefs/CHARGE.md`, script `round`): on those steps
    and those fields it is `gate_round_differs`. -/
theorem twist_gate_differs_side_six :
    returnsAt 6 (Unit → C2) 1
        (torusRun (wordSpin Unit pauli) (wordCharge pauli quarter fun _ => 3) 6 (fun _ => 1) [⟨2, 6⟩])
      ≠ returnsAt 6 (Unit → C2) 1
        (torusRun (wordSpin Unit pauli) (wordCharge pauli quarter fun _ => 3) 6 (fun _ => 0) [⟨2, 6⟩]) := by
  rw [gate_six_returns_one, gate_six_returns_zero]
  norm_num

/-! ## 8. The same on the tier's own steps -/

/-- The gate's two fields: charges of 3 and -3 thirds (`engine/kernel/briefs/CHARGE.md`, scripts `twist` and
    `round`). -/
def gateCharges : Bool → ℤ := fun b => if b then 3 else -3

/-- The gate's link: `k` quarter turns on every link along the first axis, none along the others. -/
def gateLink (k : ℤ) : Axis → ℤ := fun a => if a = 0 then k else 0

/-- Three of the tier's steps, each two half-cells along the first axis: on side 6 they go once round. -/
def gateRound : List SubStep := [⟨0, 2⟩, ⟨0, 2⟩, ⟨0, 2⟩]

theorem I_zpow_neg_eighteen : Complex.I ^ (-18 : ℤ) = -1 := by
  rw [zpow_neg, I_zpow_eighteen]
  norm_num

theorem I_zpow_thirtysix : Complex.I ^ (36 : ℤ) = 1 := by
  have h : Complex.I ^ (36 : ℕ) = 1 := by
    rw [show (36 : ℕ) = 4 * 9 from rfl, pow_mul, Complex.I_pow_four, one_pow]
  exact_mod_cast h

theorem I_zpow_neg_thirtysix : Complex.I ^ (-36 : ℤ) = 1 := by
  rw [zpow_neg, I_zpow_thirtysix, inv_one]

theorem I_zpow_fiftyfour : Complex.I ^ (54 : ℤ) = -1 := by
  have h : Complex.I ^ (54 : ℕ) = -1 := by
    rw [show (54 : ℕ) = 2 * 27 from rfl, pow_mul, Complex.I_sq]
    norm_num
  exact_mod_cast h

theorem I_zpow_neg_fiftyfour : Complex.I ^ (-54 : ℤ) = -1 := by
  rw [zpow_neg, I_zpow_fiftyfour]
  norm_num

/-- With no link the three steps bring both fields back. -/
theorem gate_round_none :
    torusRun (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) 6 (gateLink 0) gateRound = id := by
  show torusRun _ _ 6 (gateLink 0) [⟨0, 2⟩, ⟨0, 2⟩, ⟨0, 2⟩] = id
  rw [torusRun_three_twos]
  refine torus_side_hop_id _ _ 6 6 (by norm_num) (gateLink 0) 0 fun v => ?_
  funext w
  show quarter.act (gateCharges w • ((6 : ℕ) • gateLink 0 0)) (v w) = v w
  have e : gateCharges w • ((6 : ℕ) • gateLink 0 0) = 0 := by simp [gateLink]
  rw [e, quarter.act_zero]

/-- **At one quarter turn the three steps take both fields to minus themselves**, at every site and from every
    start. -/
theorem gate_round_one (ψ : Torus 6 (Bool → C2)) (x : Site) :
    (torusRun (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) 6 (gateLink 1) gateRound ψ).1 x
      = -(ψ.1 x) := by
  have hact : ∀ v : Bool → C2,
      (wordCharge pauli quarter gateCharges).act ((6 : ℕ) • gateLink 1 0) v = -v := by
    intro v
    funext w
    show quarter.act (gateCharges w • ((6 : ℕ) • gateLink 1 0)) (v w) = -(v w)
    rw [quarter_act]
    cases w
    · have e : gateCharges false • ((6 : ℕ) • gateLink 1 0) = -18 := by simp [gateCharges, gateLink]
      rw [e, I_zpow_neg_eighteen, neg_one_smul]
    · have e : gateCharges true • ((6 : ℕ) • gateLink 1 0) = 18 := by simp [gateCharges, gateLink]
      rw [e, I_zpow_eighteen, neg_one_smul]
  show (torusRun _ _ 6 (gateLink 1) [⟨0, 2⟩, ⟨0, 2⟩, ⟨0, 2⟩] ψ).1 x = -(ψ.1 x)
  rw [torusRun_three_twos]
  exact torus_side_hop_neg (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) 6 6 (by norm_num)
    (gateLink 1) 0 hact ψ x

/- PLANTED FALSE (must fail): the three steps claimed to bring both fields back at one quarter turn.
theorem gate_round_one_planted :
    torusRun (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) 6 (gateLink 1) gateRound = id := by
  show torusRun _ _ 6 (gateLink 1) [⟨0, 2⟩, ⟨0, 2⟩, ⟨0, 2⟩] = id
  rw [torusRun_three_twos]
  refine torus_side_hop_id _ _ 6 6 (by norm_num) (gateLink 1) 0 fun v => ?_
  funext w
  show quarter.act (gateCharges w • ((6 : ℕ) • gateLink 1 0)) (v w) = v w
  rw [quarter_act]
  cases w
  · have e : gateCharges false • ((6 : ℕ) • gateLink 1 0) = -18 := by simp [gateCharges, gateLink]
    rw [e, I_zpow_neg_eighteen, one_smul]
  · have e : gateCharges true • ((6 : ℕ) • gateLink 1 0) = 18 := by simp [gateCharges, gateLink]
    rw [e, I_zpow_eighteen, one_smul]
-/

/-- At two quarter turns the three steps bring both fields back. -/
theorem gate_round_two :
    torusRun (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) 6 (gateLink 2) gateRound = id := by
  show torusRun _ _ 6 (gateLink 2) [⟨0, 2⟩, ⟨0, 2⟩, ⟨0, 2⟩] = id
  rw [torusRun_three_twos]
  refine torus_side_hop_id _ _ 6 6 (by norm_num) (gateLink 2) 0 fun v => ?_
  funext w
  show quarter.act (gateCharges w • ((6 : ℕ) • gateLink 2 0)) (v w) = v w
  rw [quarter_act]
  cases w
  · have e : gateCharges false • ((6 : ℕ) • gateLink 2 0) = -36 := by simp [gateCharges, gateLink]
    rw [e, I_zpow_neg_thirtysix, one_smul]
  · have e : gateCharges true • ((6 : ℕ) • gateLink 2 0) = 36 := by simp [gateCharges, gateLink]
    rw [e, I_zpow_thirtysix, one_smul]

/-- At three quarter turns the three steps take both fields to minus themselves. -/
theorem gate_round_three (ψ : Torus 6 (Bool → C2)) (x : Site) :
    (torusRun (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) 6 (gateLink 3) gateRound ψ).1 x
      = -(ψ.1 x) := by
  have hact : ∀ v : Bool → C2,
      (wordCharge pauli quarter gateCharges).act ((6 : ℕ) • gateLink 3 0) v = -v := by
    intro v
    funext w
    show quarter.act (gateCharges w • ((6 : ℕ) • gateLink 3 0)) (v w) = -(v w)
    rw [quarter_act]
    cases w
    · have e : gateCharges false • ((6 : ℕ) • gateLink 3 0) = -54 := by simp [gateCharges, gateLink]
      rw [e, I_zpow_neg_fiftyfour, neg_one_smul]
    · have e : gateCharges true • ((6 : ℕ) • gateLink 3 0) = 54 := by simp [gateCharges, gateLink]
      rw [e, I_zpow_fiftyfour, neg_one_smul]
  show (torusRun _ _ 6 (gateLink 3) [⟨0, 2⟩, ⟨0, 2⟩, ⟨0, 2⟩] ψ).1 x = -(ψ.1 x)
  rw [torusRun_three_twos]
  exact torus_side_hop_neg (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) 6 6 (by norm_num)
    (gateLink 3) 0 hact ψ x

/-- **The gate's fields, link and steps tell one quarter turn from none.** On side 6, for the two fields of charges
    3 and -3 with the link along the first axis, three of the tier's steps of two half-cells along that axis bring
    the walk back with no link and do not with one quarter turn (with two they do, `gate_round_two`). The read,
    whether the walk is back, is blind to the dress (`LinkTwist.dressBlind_returnsAt`). -/
theorem gate_round_differs :
    returnsAt 6 (Bool → C2) 1
        (torusRun (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) 6 (gateLink 1) gateRound)
      ≠ returnsAt 6 (Bool → C2) 1
        (torusRun (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) 6 (gateLink 0) gateRound) := by
  have h0 : returnsAt 6 (Bool → C2) 1
      (torusRun (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) 6 (gateLink 0) gateRound) = 1 := by
    unfold returnsAt
    rw [if_pos]
    rw [gate_round_none]
    rfl
  have h1 : returnsAt 6 (Bool → C2) 1
      (torusRun (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) 6 (gateLink 1) gateRound) = 0 := by
    unfold returnsAt
    rw [if_neg]
    intro h
    have h' : (torusRun (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) 6 (gateLink 1) gateRound
        ⟨fun _ _ => e₀, fun _ _ => rfl⟩).1 (fun _ => 0) = fun _ => e₀ :=
      congrFun (congrArg Subtype.val (congrFun h ⟨fun _ _ => e₀, fun _ _ => rfl⟩)) (fun _ => 0)
    have h2 : -(fun _ : Bool => e₀) = fun _ : Bool => e₀ :=
      (gate_round_one ⟨fun _ _ => e₀, fun _ _ => rfl⟩ (fun _ => 0)).symm.trans h'
    have h3 := congrArg (fun u : C2 => u 0) (congrFun h2 true)
    simp only [Pi.neg_apply, PiLp.neg_apply, e₀_zero] at h3
    norm_num at h3
  rw [h1, h0]
  norm_num

/-- **A number passes through the step**, for a spin rule and an action that pass numbers. -/
theorem linkHop_smul {V : Type} [AddCommGroup V] [Module ℂ V] {G : Type} [AddCommGroup G] (S : Spin V)
    (c : Charge S G) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v)
    (hact : ∀ (g : G) (z : ℂ) (v : V), c.act g (z • v) = z • c.act g v) (z : ℂ) (u : Links G) (a : Axis) (n : ℕ)
    (ψ : Site → V) :
    linkHop S c u a n (fun x => z • ψ x) = fun x => z • linkHop S c u a n ψ x :=
  linkHop_map S c (fun v => z • v) (fun v w => smul_add z v w) (fun a v => (hup a z v).symm)
    (fun a v => (hdn a z v).symm) (fun g v => (hact g z v).symm) u a n ψ

/-- Twice the step. Along the first and the second axis that is the step as the kernel stores it, carried without the
    rule's halving (`whole_step_xy`); along the third the kernel stores the step itself (`whole_step_z`). -/
def storedHop {V : Type} [AddCommGroup V] [Module ℂ V] {G : Type} [AddCommGroup G] (S : Spin V) (c : Charge S G)
    (u : Links G) (a : Axis) (n : ℕ) (X : Site → V) : Site → V :=
  fun x => (2 : ℂ) • linkHop S c u a n X x

/-- **Three steps stored without their halving are 8 times the three steps**, for a spin rule and an action that
    pass numbers. -/
theorem three_stored_steps {V : Type} [AddCommGroup V] [Module ℂ V] {G : Type} [AddCommGroup G] (S : Spin V)
    (c : Charge S G) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v)
    (hact : ∀ (g : G) (z : ℂ) (v : V), c.act g (z • v) = z • c.act g v) (u : Links G) (a : Axis) (n : ℕ)
    (ψ : Site → V) (x : Site) :
    storedHop S c u a n (storedHop S c u a n (storedHop S c u a n ψ)) x
      = (8 : ℂ) • linkHop S c u a n (linkHop S c u a n (linkHop S c u a n ψ)) x := by
  have e1 : linkHop S c u a n (fun y => (2 : ℂ) • linkHop S c u a n ψ y)
      = fun y => (2 : ℂ) • linkHop S c u a n (linkHop S c u a n ψ) y :=
    linkHop_smul S c hup hdn hact 2 u a n (linkHop S c u a n ψ)
  have e2 : linkHop S c u a n (fun y => (2 : ℂ) • linkHop S c u a n (linkHop S c u a n ψ) y)
      = fun y => (2 : ℂ) • linkHop S c u a n (linkHop S c u a n (linkHop S c u a n ψ)) y :=
    linkHop_smul S c hup hdn hact 2 u a n (linkHop S c u a n (linkHop S c u a n ψ))
  have e3 : linkHop S c u a n (fun y => (2 : ℂ) • ((2 : ℂ) • linkHop S c u a n (linkHop S c u a n ψ) y))
      = fun y => (2 : ℂ) • linkHop S c u a n
          (fun y => (2 : ℂ) • linkHop S c u a n (linkHop S c u a n ψ) y) y :=
    linkHop_smul S c hup hdn hact 2 u a n (fun y => (2 : ℂ) • linkHop S c u a n (linkHop S c u a n ψ) y)
  calc storedHop S c u a n (storedHop S c u a n (storedHop S c u a n ψ)) x
      = (2 : ℂ) • linkHop S c u a n (fun y => (2 : ℂ) • linkHop S c u a n
          (fun y => (2 : ℂ) • linkHop S c u a n ψ y) y) x := rfl
    _ = (2 : ℂ) • linkHop S c u a n
          (fun y => (2 : ℂ) • ((2 : ℂ) • linkHop S c u a n (linkHop S c u a n ψ) y)) x := by
        rw [e1]
    _ = (2 : ℂ) • ((2 : ℂ) • linkHop S c u a n
          (fun y => (2 : ℂ) • linkHop S c u a n (linkHop S c u a n ψ) y) x) := by
        rw [e3]
    _ = (2 : ℂ) • ((2 : ℂ) • ((2 : ℂ) • linkHop S c u a n (linkHop S c u a n (linkHop S c u a n ψ)) x)) := by
        rw [e2]
    _ = (8 : ℂ) • linkHop S c u a n (linkHop S c u a n (linkHop S c u a n ψ)) x := by
        rw [smul_smul, smul_smul]
        norm_num

/-- The gate's three steps as the kernel stores them, with `k` quarter turns on every link along the first axis. -/
def gateStored (k : ℤ) (X : Site → Bool → C2) : Site → Bool → C2 :=
  storedHop (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) (uniform (gateLink k)) 0 2
    (storedHop (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) (uniform (gateLink k)) 0 2
      (storedHop (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) (uniform (gateLink k)) 0 2 X))

/-- The gate's three stored steps are 8 times the torus's walk of the gate's three steps, at every number `k` of
    quarter turns. -/
theorem gateStored_eq (k : ℤ) (ψ : Torus 6 (Bool → C2)) (x : Site) :
    gateStored k ψ.1 x
      = (8 : ℂ) • (torusRun (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) 6 (gateLink k) gateRound
          ψ).1 x := by
  have hup : ∀ (a : Axis) (z : ℂ) (v : Bool → C2),
      (wordSpin Bool pauli).up a (z • v) = z • (wordSpin Bool pauli).up a v := by
    intro a z v
    funext w
    exact half_smul 1 a z (v w)
  have hdn : ∀ (a : Axis) (z : ℂ) (v : Bool → C2),
      (wordSpin Bool pauli).dn a (z • v) = z • (wordSpin Bool pauli).dn a v := by
    intro a z v
    funext w
    exact half_smul (-1) a z (v w)
  have hact : ∀ (g : ℤ) (z : ℂ) (v : Bool → C2),
      (wordCharge pauli quarter gateCharges).act g (z • v)
        = z • (wordCharge pauli quarter gateCharges).act g v := by
    intro g z v
    funext w
    show (Complex.I ^ (gateCharges w • g)) • (z • v w) = z • ((Complex.I ^ (gateCharges w • g)) • v w)
    exact smul_comm _ _ _
  unfold gateStored
  refine (three_stored_steps (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) hup hdn hact
    (uniform (gateLink k)) 0 2 ψ.1 x).trans ?_
  simp only [torusRun, gateRound, linkRun_cons, linkRun_nil]

/-- **With no link the two fields' stored numbers come back as 8 times the start**, at every site and from every
    start (`engine/kernel/briefs/CHARGE.md`, script `round`). -/
theorem gate_stored_none (ψ : Torus 6 (Bool → C2)) (x : Site) : gateStored 0 ψ.1 x = (8 : ℂ) • ψ.1 x := by
  have h : (torusRun (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) 6 (gateLink 0) gateRound ψ).1 x
      = ψ.1 x := congrFun (congrArg Subtype.val (congrFun gate_round_none ψ)) x
  rw [gateStored_eq, h]

/-- **At one quarter turn they come back as -8 times the start.** -/
theorem gate_stored_one (ψ : Torus 6 (Bool → C2)) (x : Site) : gateStored 1 ψ.1 x = (-8 : ℂ) • ψ.1 x := by
  rw [gateStored_eq, gate_round_one, smul_neg, neg_smul]

/- PLANTED FALSE (must fail): the stored round at one quarter turn claimed to come back as 8 times the start.
theorem gate_stored_one_planted (ψ : Torus 6 (Bool → C2)) (x : Site) : gateStored 1 ψ.1 x = (8 : ℂ) • ψ.1 x :=
  gate_stored_one ψ x
-/

/-- At two quarter turns they come back as 8 times the start. -/
theorem gate_stored_two (ψ : Torus 6 (Bool → C2)) (x : Site) : gateStored 2 ψ.1 x = (8 : ℂ) • ψ.1 x := by
  have h : (torusRun (wordSpin Bool pauli) (wordCharge pauli quarter gateCharges) 6 (gateLink 2) gateRound ψ).1 x
      = ψ.1 x := congrFun (congrArg Subtype.val (congrFun gate_round_two ψ)) x
  rw [gateStored_eq, h]

/-- At three quarter turns they come back as -8 times the start. -/
theorem gate_stored_three (ψ : Torus 6 (Bool → C2)) (x : Site) : gateStored 3 ψ.1 x = (-8 : ℂ) • ψ.1 x := by
  rw [gateStored_eq, gate_round_three, smul_neg, neg_smul]

/-! ## 9. A read of the walk with curvature -/

/-- The second basis place of the first basis value is zero. -/
theorem e₀_one : e₀ 1 = 0 := by simp [e₀]

/-- Two values of `C^2` with the same two places are one value. -/
theorem C2_ext (v w : C2) (h0 : v 0 = w 0) (h1 : v 1 = w 1) : v = w := by
  have h : ∀ i : Fin 2, v i = w i := Fin.forall_fin_two.2 ⟨h0, h1⟩
  exact PiLp.ext h

theorem e₀_ne : e₀ ≠ 0 := by
  intro h
  have h1 : e₀ 0 = (0 : C2) 0 := congrArg (fun u : C2 => u 0) h
  rw [e₀_zero] at h1
  have h2 : (1 : ℂ) = 0 := h1
  exact one_ne_zero h2

/-- The constant field `e₀`, a field of every torus. -/
def e₀T (L : ℤ) : Torus L C2 := ⟨fun _ => e₀, fun _ _ => rfl⟩

theorem e₀T_ne (L : ℤ) : (e₀T L).1 ≠ 0 := by
  intro h
  exact e₀_ne (congrFun h (fun _ => 0))

/-- The phase for the charge, on the kernel's spin rule. -/
abbrev phaseKernel : Charge pauli ℝ := phaseCharge pauli (half_smul 1) (half_smul (-1))

theorem phaseKernel_act (g : ℝ) (v : C2) : phaseKernel.act g v = Complex.exp ((g : ℂ) * Complex.I) • v := rfl

theorem phaseKernel_lin (g : ℝ) (z : ℂ) (v : C2) : phaseKernel.act g (z • v) = z • phaseKernel.act g v := by
  show Complex.exp ((g : ℂ) * Complex.I) • (z • v) = z • (Complex.exp ((g : ℂ) * Complex.I) • v)
  exact smul_comm _ _ _

/-- **A read of the torus's walk formed from its levels**: the infimum of the real parts of the levels, `0` where
    there is no level or the real parts have no lower bound. -/
def levelRead (L : ℤ) (T : Torus L C2 → Torus L C2) : ℝ := sInf (Complex.re '' levels L T)

/-- **It is blind to every dress**, since the set of levels is (`LinkTwist.dressBlind_levels`). -/
theorem levelRead_blind (L : ℤ) (θ₀ : Axis → ℝ) (hθ₀ : ∀ a v, phaseKernel.act (L • θ₀ a) v = v) :
    DressBlind phaseKernel L θ₀ hθ₀ (levelRead L) := by
  intro T
  exact congrArg (fun s : Set ℂ => sInf (Complex.re '' s))
    (dressBlind_levels phaseKernel phaseKernel_lin L θ₀ hθ₀ T)

theorem side_hop_phase (n : ℕ) (θ : Axis → ℝ) (ψ : Torus (n : ℤ) C2) (x : Site) :
    (torusRun pauli phaseKernel (n : ℤ) θ [⟨2, n⟩] ψ).1 x 0
        = Complex.exp (((n • θ 2 : ℝ) : ℂ) * Complex.I) * ψ.1 x 0
      ∧ (torusRun pauli phaseKernel (n : ℤ) θ [⟨2, n⟩] ψ).1 x 1
        = Complex.exp (((-(n • θ 2) : ℝ) : ℂ) * Complex.I) * ψ.1 x 1 := by
  have hT : (torusRun pauli phaseKernel (n : ℤ) θ [⟨2, n⟩] ψ).1 x
      = half 1 2 (phaseKernel.act (n • θ 2) (ψ.1 x)) + half (-1) 2 (phaseKernel.act (-(n • θ 2)) (ψ.1 x)) :=
    torus_side_hop pauli phaseKernel (n : ℤ) n rfl θ 2 ψ x
  obtain ⟨a1, a2, -, -⟩ := half_z (phaseKernel.act (n • θ 2) (ψ.1 x))
  obtain ⟨-, -, b3, b4⟩ := half_z (phaseKernel.act (-(n • θ 2)) (ψ.1 x))
  have e0 : (half 1 2 (phaseKernel.act (n • θ 2) (ψ.1 x)) + half (-1) 2 (phaseKernel.act (-(n • θ 2)) (ψ.1 x))) 0
      = phaseKernel.act (n • θ 2) (ψ.1 x) 0 := by
    rw [PiLp.add_apply, a1, b3, add_zero]
  have e1 : (half 1 2 (phaseKernel.act (n • θ 2) (ψ.1 x)) + half (-1) 2 (phaseKernel.act (-(n • θ 2)) (ψ.1 x))) 1
      = phaseKernel.act (-(n • θ 2)) (ψ.1 x) 1 := by
    rw [PiLp.add_apply, a2, b4, zero_add]
  have c0 : phaseKernel.act (n • θ 2) (ψ.1 x) 0 = Complex.exp (((n • θ 2 : ℝ) : ℂ) * Complex.I) * ψ.1 x 0 := by
    rfl
  have c1 : phaseKernel.act (-(n • θ 2)) (ψ.1 x) 1
      = Complex.exp (((-(n • θ 2) : ℝ) : ℂ) * Complex.I) * ψ.1 x 1 := by
    rfl
  exact ⟨((congrArg (fun u : C2 => u 0) hT).trans e0).trans c0,
    ((congrArg (fun u : C2 => u 1) hT).trans e1).trans c1⟩

/-- The field of `e₀` is on the level `exp(i n θ)`. -/
theorem side_hop_e₀ (n : ℕ) (θ : Axis → ℝ) :
    torusRun pauli phaseKernel (n : ℤ) θ [⟨2, n⟩] (e₀T (n : ℤ))
      = scaleT (n : ℤ) (Complex.exp (((n • θ 2 : ℝ) : ℂ) * Complex.I)) (e₀T (n : ℤ)) := by
  apply Subtype.ext
  funext x
  apply C2_ext
  · exact (side_hop_phase n θ (e₀T (n : ℤ)) x).1
  · have h := (side_hop_phase n θ (e₀T (n : ℤ)) x).2
    have e1 : (e₀T (n : ℤ)).1 x 1 = 0 := e₀_one
    rw [e1, mul_zero] at h
    have e2 : (scaleT (n : ℤ) (Complex.exp (((n • θ 2 : ℝ) : ℂ) * Complex.I)) (e₀T (n : ℤ))).1 x 1
        = Complex.exp (((n • θ 2 : ℝ) : ℂ) * Complex.I) * e₀ 1 := rfl
    rw [e₀_one, mul_zero] at e2
    exact h.trans e2.symm

/-- Every level of that walk has the real part `cos (n θ)`. -/
theorem side_level_re (n : ℕ) (θ : Axis → ℝ) (μ : ℂ) (ψ : Torus (n : ℤ) C2)
    (hψ : torusRun pauli phaseKernel (n : ℤ) θ [⟨2, n⟩] ψ = scaleT (n : ℤ) μ ψ) (hne : ψ.1 ≠ 0) :
    μ.re = Real.cos (n • θ 2) := by
  have hx : ∃ x, ψ.1 x ≠ 0 := by
    by_contra hcon
    push_neg at hcon
    exact hne (funext hcon)
  obtain ⟨x, hx⟩ := hx
  have hlev : (torusRun pauli phaseKernel (n : ℤ) θ [⟨2, n⟩] ψ).1 x = μ • ψ.1 x :=
    congrFun (congrArg Subtype.val hψ) x
  have l0 : (μ • ψ.1 x) 0 = μ * ψ.1 x 0 := rfl
  have l1 : (μ • ψ.1 x) 1 = μ * ψ.1 x 1 := rfl
  have h0 : Complex.exp (((n • θ 2 : ℝ) : ℂ) * Complex.I) * ψ.1 x 0 = μ * ψ.1 x 0 :=
    ((side_hop_phase n θ ψ x).1.symm.trans (congrArg (fun u : C2 => u 0) hlev)).trans l0
  have h1 : Complex.exp (((-(n • θ 2) : ℝ) : ℂ) * Complex.I) * ψ.1 x 1 = μ * ψ.1 x 1 :=
    ((side_hop_phase n θ ψ x).2.symm.trans (congrArg (fun u : C2 => u 1) hlev)).trans l1
  by_cases hc : ψ.1 x 0 = 0
  · have hc1 : ψ.1 x 1 ≠ 0 := by
      intro h
      have hz0 : ψ.1 x 0 = (0 : C2) 0 := hc
      have hz1 : ψ.1 x 1 = (0 : C2) 1 := h
      exact hx (C2_ext _ _ hz0 hz1)
    have hμ : μ = Complex.exp (((-(n • θ 2) : ℝ) : ℂ) * Complex.I) := (mul_right_cancel₀ hc1 h1).symm
    rw [hμ, Complex.exp_ofReal_mul_I_re, Real.cos_neg]
  · have hμ : μ = Complex.exp (((n • θ 2 : ℝ) : ℂ) * Complex.I) := (mul_right_cancel₀ hc h0).symm
    rw [hμ, Complex.exp_ofReal_mul_I_re]

theorem side_levels_re (n : ℕ) (θ : Axis → ℝ) :
    Complex.re '' levels (n : ℤ) (torusRun pauli phaseKernel (n : ℤ) θ [⟨2, n⟩]) = {Real.cos (n • θ 2)} := by
  apply Set.eq_singleton_iff_unique_mem.mpr
  refine ⟨?_, ?_⟩
  · exact ⟨Complex.exp (((n • θ 2 : ℝ) : ℂ) * Complex.I),
      ⟨e₀T (n : ℤ), side_hop_e₀ n θ, e₀T_ne (n : ℤ)⟩, Complex.exp_ofReal_mul_I_re _⟩
  · rintro r ⟨μ, ⟨ψ, hψ, hne⟩, rfl⟩
    exact side_level_re n θ μ ψ hψ hne

/-- **The read on that walk is the cosine of the side times the twist.** -/
theorem levelRead_side_hop (n : ℕ) (θ : Axis → ℝ) :
    levelRead (n : ℤ) (torusRun pauli phaseKernel (n : ℤ) θ [⟨2, n⟩]) = Real.cos (n • θ 2) := by
  unfold levelRead
  rw [side_levels_re, csInf_singleton]

def noTwist : Axis → ℝ := fun _ => 0

/-- The read as a function of the twist along the third axis, in the form `phase_curvature_average_zero`
    takes. -/
def twistRead (n : ℕ) : ℝ → ℝ := fun t =>
  levelRead (n : ℤ) (torusRun pauli phaseKernel (n : ℤ) (fun b => noTwist b + LinkTwist.alongAxis 2 t b) [⟨2, n⟩])

theorem twistRead_eq (n : ℕ) : twistRead n = fun t : ℝ => Real.cos (((n : ℤ) : ℝ) * t) := by
  funext t
  have h := levelRead_side_hop n (fun b => noTwist b + LinkTwist.alongAxis 2 t b)
  have e : (n • (noTwist 2 + LinkTwist.alongAxis 2 t 2) : ℝ) = ((n : ℤ) : ℝ) * t := by
    simp [LinkTwist.alongAxis, noTwist]
  have h' : twistRead n t = Real.cos (n • (noTwist 2 + LinkTwist.alongAxis 2 t 2)) := h
  rw [h', e]

theorem cos_twist_d1 (L : ℤ) :
    deriv (fun t : ℝ => Real.cos ((L : ℝ) * t)) = fun t => -((L : ℝ) * Real.sin ((L : ℝ) * t)) := by
  funext t
  have h : HasDerivAt (fun t : ℝ => Real.cos ((L : ℝ) * t)) (-Real.sin ((L : ℝ) * t) * (L : ℝ)) t := by
    have := (Real.hasDerivAt_cos ((L : ℝ) * t)).comp t ((hasDerivAt_id t).const_mul (L : ℝ))
    simpa [Function.comp_def] using this
  rw [h.deriv]
  ring

theorem cos_twist_d2 (L : ℤ) :
    deriv (deriv fun t : ℝ => Real.cos ((L : ℝ) * t)) = fun t => -((L : ℝ) ^ 2 * Real.cos ((L : ℝ) * t)) := by
  rw [cos_twist_d1]
  funext t
  have h : HasDerivAt (fun t : ℝ => -((L : ℝ) * Real.sin ((L : ℝ) * t)))
      (-((L : ℝ) * (Real.cos ((L : ℝ) * t) * (L : ℝ)))) t := by
    have := ((Real.hasDerivAt_sin ((L : ℝ) * t)).comp t ((hasDerivAt_id t).const_mul (L : ℝ))).const_mul
      (L : ℝ)
    simpa using this.fun_neg
  rw [h.deriv]
  ring

/-- **The twist average at a read of the walk with curvature.** On the torus of side `n`, the read `levelRead` of
    the walk of one hop of the side along the third axis is blind to the dress and is the cosine of `n` times the
    twist (`twistRead_eq`). Its second derivative in the twist is `-n²` at twist zero, and it integrates to zero
    over the period `2π/n` by `LinkTwist.phase_curvature_average_zero`. At one twist the curvature is a number that
    is not zero; over the period it averages to zero. -/
theorem twist_curvature_at_levelRead (n : ℕ) (hn : n ≠ 0) :
    (∫ t in (0 : ℝ)..(2 * Real.pi / (((n : ℤ) : ℝ))), deriv (deriv (twistRead n)) t = 0)
      ∧ deriv (deriv (twistRead n)) 0 = -((((n : ℤ) : ℝ)) ^ 2) := by
  have hL : (n : ℤ) ≠ 0 := by exact_mod_cast hn
  have hd2 : Differentiable ℝ (deriv (twistRead n)) := by
    rw [twistRead_eq, cos_twist_d1]
    exact ((Real.differentiable_sin.comp (differentiable_id.const_mul _)).const_mul _).neg
  have hc : Continuous (deriv (deriv (twistRead n))) := by
    rw [twistRead_eq, cos_twist_d2]
    exact (continuous_const.mul (Real.continuous_cos.comp (continuous_const.mul continuous_id))).neg
  refine ⟨?_, ?_⟩
  · exact phase_curvature_average_zero pauli (half_smul 1) (half_smul (-1)) (n : ℤ) hL 2 noTwist [⟨2, n⟩]
      (levelRead (n : ℤ)) (levelRead_blind (n : ℤ) _ _) hd2 hc
  · rw [twistRead_eq]
    exact (curvature_average_cos (n : ℤ) hL).2

/- PLANTED FALSE (must fail): the read's curvature claimed zero at twist zero, as its average over the period is.
theorem twist_curvature_planted (n : ℕ) (hn : n ≠ 0) : deriv (deriv (twistRead n)) 0 = 0 := by
  rw [twistRead_eq]
  exact (curvature_average_cos (n : ℤ) (by exact_mod_cast hn)).2
-/

/-! ### The return read at every number of quarter turns -/

/-- The first place of the witness walk's value, at every number of quarter turns. -/
theorem side_six_hop_place (k : ℤ) (ψ : Torus 6 C2) (x : Site) :
    (torusRun pauli quarter 6 (fun _ => k) [⟨2, 6⟩] ψ).1 x 0 = Complex.I ^ (6 * k) * ψ.1 x 0 := by
  have hT : (torusRun pauli quarter 6 (fun _ => k) [⟨2, 6⟩] ψ).1 x
      = half 1 2 (quarter.act ((6 : ℕ) • k) (ψ.1 x)) + half (-1) 2 (quarter.act (-((6 : ℕ) • k)) (ψ.1 x)) :=
    torus_side_hop pauli quarter 6 6 (by norm_num) (fun _ => k) 2 ψ x
  have e6 : ((6 : ℕ) • k) = 6 * k := by
    simp
  rw [e6] at hT
  have a1 := (half_z (quarter.act (6 * k) (ψ.1 x))).1
  have b3 := (half_z (quarter.act (-(6 * k)) (ψ.1 x))).2.2.1
  have e0 : (half 1 2 (quarter.act (6 * k) (ψ.1 x)) + half (-1) 2 (quarter.act (-(6 * k)) (ψ.1 x))) 0
      = quarter.act (6 * k) (ψ.1 x) 0 := by
    rw [PiLp.add_apply, a1, b3, add_zero]
  have e1 : quarter.act (6 * k) (ψ.1 x) 0 = Complex.I ^ (6 * k) * ψ.1 x 0 := by
    rfl
  exact ((congrArg (fun u : C2 => u 0) hT).trans e0).trans e1

/-- **The return read on the walk of one hop of side 6 is the period's condition**, at every number of quarter
    turns: the walk is back at its start after one pass exactly when 4 divides `6 k`. `side_six_returns_zero`,
    `side_six_returns_one` and `side_six_returns_two` are `k = 0`, `1` and `2`. -/
theorem side_six_returns_iff (k : ℤ) :
    returnsAt 6 C2 1 (torusRun pauli quarter 6 (fun _ => k) [⟨2, 6⟩]) = 1 ↔ (4 : ℤ) ∣ 6 * k := by
  constructor
  · intro h
    have hid : (torusRun pauli quarter 6 (fun _ => k) [⟨2, 6⟩])^[1] = id := by
      by_contra hne
      unfold returnsAt at h
      rw [if_neg hne] at h
      exact zero_ne_one h
    have h1 : (torusRun pauli quarter 6 (fun _ => k) [⟨2, 6⟩] (e₀T 6)).1 (fun _ => 0) 0 = e₀ 0 :=
      congrArg (fun u : C2 => u 0)
        (congrFun (congrArg Subtype.val (congrFun hid (e₀T 6))) (fun _ => 0))
    rw [side_six_hop_place k (e₀T 6) (fun _ => 0)] at h1
    have h3 : Complex.I ^ (6 * k) * e₀ 0 = e₀ 0 := h1
    rw [e₀_zero, mul_one] at h3
    exact (I_zpow_eq_one_iff (6 * k)).mp h3
  · intro hk
    have h := kernel_twist_period 6 (fun _ => 0) (fun _ => k) (fun _ => hk) [⟨2, 6⟩]
      (returnsAt 6 C2 1) (dressBlind_returnsAt quarter 6 (fun _ => k) _ 1)
    simp only [zero_add] at h
    rw [h]
    exact side_six_returns_zero

/-- **The same for a field of charge `q`**: on side 6, with `k` quarter turns on every link, the walk of one hop of the
    side is back at its start after one pass exactly when 4 divides `q (6 k)`. At the gate's charge 3 that is 4
    dividing `6 k`. -/
theorem word_returns_iff (q k : ℤ) :
    returnsAt 6 (Unit → C2) 1
      (torusRun (wordSpin Unit pauli) (wordCharge pauli quarter fun _ => q) 6 (fun _ => k) [⟨2, 6⟩]) = 1
      ↔ (4 : ℤ) ∣ q * (6 * k) := by
  constructor
  · intro h
    have hid : (torusRun (wordSpin Unit pauli) (wordCharge pauli quarter fun _ => q) 6 (fun _ => k)
        [⟨2, 6⟩])^[1] = id := by
      by_contra hne
      unfold returnsAt at h
      rw [if_neg hne] at h
      exact zero_ne_one h
    have h1 : (torusRun (wordSpin Unit pauli) (wordCharge pauli quarter fun _ => q) 6 (fun _ => k) [⟨2, 6⟩]
        ⟨fun _ _ => e₀, fun _ _ => rfl⟩).1 (fun _ => 0) () = e₀ :=
      congrFun (congrFun (congrArg Subtype.val (congrFun hid ⟨fun _ _ => e₀, fun _ _ => rfl⟩)) (fun _ => 0)) ()
    have h2 : (torusRun (wordSpin Unit pauli) (wordCharge pauli quarter fun _ => q) 6 (fun _ => k) [⟨2, 6⟩]
        ⟨fun _ _ => e₀, fun _ _ => rfl⟩).1 (fun _ => 0) ()
        = (torusRun pauli quarter 6 (fun _ => q * k) [⟨2, 6⟩] (e₀T 6)).1 (fun _ => 0) :=
      linkHop_word pauli quarter (fun _ : Unit => q) (uniform fun _ => k) 2 6 (fun _ _ => e₀) (fun _ => 0) ()
    have h3 := side_six_hop_place (q * k) (e₀T 6) (fun _ => 0)
    rw [← h2, h1] at h3
    have h4 : e₀ 0 = Complex.I ^ (6 * (q * k)) * e₀ 0 := h3
    rw [e₀_zero, mul_one] at h4
    have h5 := (I_zpow_eq_one_iff (6 * (q * k))).mp h4.symm
    have e : q * (6 * k) = 6 * (q * k) := by ring
    rw [e]
    exact h5
  · intro hk
    have h := words_twist_period (fun _ : Unit => q) 6 (fun _ => 0) (fun _ => k) (fun _ _ => hk) [⟨2, 6⟩]
      (returnsAt 6 (Unit → C2) 1)
      (dressBlind_returnsAt (wordCharge pauli quarter fun _ : Unit => q) 6 (fun _ => k) _ 1)
    simp only [zero_add] at h
    rw [h]
    unfold returnsAt
    rw [if_pos]
    funext ψ
    exact congrFun (torus_side_hop_zero (wordSpin Unit pauli) (wordCharge pauli quarter fun _ => q) 6 6
      (by norm_num) 2) ψ

/-! ## 10. On one field under the kernel's rule

Which functions of a value pass the rule. A complex-linear one is a number; an additive one passes `i`, and is a
number where it is real-linear. -/

/-- The second basis value of `C^2`. -/
def e₁ : C2 := EuclideanSpace.single 1 1

theorem e₁_zero : e₁ 0 = 0 := by simp [e₁]

theorem e₁_one : e₁ 1 = 1 := by simp [e₁]

/-- Every value of `C^2` is its two places on the two basis values. -/
theorem C2_span (v : C2) : v = v 0 • e₀ + v 1 • e₁ := by
  apply C2_ext
  · rw [PiLp.add_apply, PiLp.smul_apply, PiLp.smul_apply, e₀_zero, e₁_zero]
    simp
  · rw [PiLp.add_apply, PiLp.smul_apply, PiLp.smul_apply, e₀_one, e₁_one]
    simp

/-- The first axis, written out. -/
theorem half_x (v : C2) : (half 1 0 v) 0 = (v 0 + v 1) / 2 ∧ (half 1 0 v) 1 = (v 1 + v 0) / 2 := by
  constructor <;> simp [half]

/-- **A linear function that passes the kernel's rule is a number.** A complex-linear map of `C^2` that commutes
    with the up part of the rule on the first and third axes is the multiplication by one complex number. So on
    one field under the kernel's rule the linear functions of the constraint that
    `LinkJoin.fluxBeatRead_gaussMul` covers are the numbers read off the constraint. -/
theorem kernel_linear_is_number (φ : C2 →ₗ[ℂ] C2)
    (h2 : ∀ v, φ (half 1 2 v) = half 1 2 (φ v)) (h0 : ∀ v, φ (half 1 0 v) = half 1 0 (φ v)) :
    ∃ z : ℂ, ∀ v, φ v = z • v := by
  have z2e₀ : half 1 2 e₀ = e₀ := by
    apply C2_ext
    · exact (half_z e₀).1
    · exact (half_z e₀).2.1.trans e₀_one.symm
  have z2e₁ : half 1 2 e₁ = 0 := by
    apply C2_ext
    · exact (half_z e₁).1.trans e₁_zero
    · exact (half_z e₁).2.1
  have p1 : φ e₀ 1 = 0 := by
    have h := congrArg (fun u : C2 => u 1) (h2 e₀)
    rw [z2e₀] at h
    exact h.trans (half_z (φ e₀)).2.1
  have p2 : φ e₁ 0 = 0 := by
    have h := congrArg (fun u : C2 => u 0) (h2 e₁)
    rw [z2e₁, map_zero] at h
    have h' : (0 : ℂ) = half 1 2 (φ e₁) 0 := h
    exact ((half_z (φ e₁)).1.symm.trans h'.symm)
  have hspan : ∀ v : C2, φ v = v 0 • φ e₀ + v 1 • φ e₁ := by
    intro v
    have h : φ v = φ (v 0 • e₀ + v 1 • e₁) := congrArg (fun w => φ w) (C2_span v)
    rw [map_add, map_smul, map_smul] at h
    exact h
  have hx := congrArg (fun u : C2 => u 1) (h0 e₀)
  rw [hspan (half 1 0 e₀)] at hx
  simp only [PiLp.add_apply, PiLp.smul_apply, smul_eq_mul] at hx
  rw [p1, (half_x e₀).2, (half_x (φ e₀)).2, p1, e₀_zero, e₀_one] at hx
  have p3 : φ e₁ 1 = φ e₀ 0 := by linear_combination 2 * hx
  refine ⟨φ e₀ 0, fun v => ?_⟩
  rw [hspan v]
  apply C2_ext
  · rw [PiLp.add_apply, PiLp.smul_apply, PiLp.smul_apply, PiLp.smul_apply, p2]
    simp only [smul_eq_mul, mul_zero, add_zero]
    ring
  · rw [PiLp.add_apply, PiLp.smul_apply, PiLp.smul_apply, PiLp.smul_apply, p1, p3]
    simp only [smul_eq_mul, mul_zero, zero_add]
    ring

/- PLANTED FALSE (must fail): a linear map that passes the rule on the third axis alone claimed to be a number.
theorem kernel_linear_is_number_planted (φ : C2 →ₗ[ℂ] C2) (h2 : ∀ v, φ (half 1 2 v) = half 1 2 (φ v)) :
    ∃ z : ℂ, ∀ v, φ v = z • v :=
  kernel_linear_is_number φ h2 (fun v => h2 v)
-/

theorem C2_sub_apply (w v : C2) (i : Fin 2) : (w - v) i = w i - v i := rfl

theorem C2_two_smul_apply (w : C2) (i : Fin 2) : ((2 : ℂ) • w) i = 2 * w i := rfl

/-- The matrix `σ_a` of the kernel's rule: twice the up part less the value. -/
def pauliSig (a : Axis) (v : C2) : C2 := (2 : ℂ) • half 1 a v - v

theorem pauliSig_x (v : C2) : (pauliSig 0 v) 0 = v 1 ∧ (pauliSig 0 v) 1 = v 0 := by
  constructor
  · show ((2 : ℂ) • half 1 0 v - v) 0 = v 1
    rw [C2_sub_apply, (two_half_x 1 v).1]
    ring
  · show ((2 : ℂ) • half 1 0 v - v) 1 = v 0
    rw [C2_sub_apply, (two_half_x 1 v).2]
    ring

theorem pauliSig_y (v : C2) :
    (pauliSig 1 v) 0 = -(Complex.I * v 1) ∧ (pauliSig 1 v) 1 = Complex.I * v 0 := by
  constructor
  · show ((2 : ℂ) • half 1 1 v - v) 0 = -(Complex.I * v 1)
    rw [C2_sub_apply, (two_half_y 1 v).1]
    ring
  · show ((2 : ℂ) • half 1 1 v - v) 1 = Complex.I * v 0
    rw [C2_sub_apply, (two_half_y 1 v).2]
    ring

theorem pauliSig_z (v : C2) : (pauliSig 2 v) 0 = v 0 ∧ (pauliSig 2 v) 1 = -(v 1) := by
  constructor
  · show ((2 : ℂ) • half 1 2 v - v) 0 = v 0
    rw [C2_sub_apply, C2_two_smul_apply, (half_z v).1]
    ring
  · show ((2 : ℂ) • half 1 2 v - v) 1 = -(v 1)
    rw [C2_sub_apply, C2_two_smul_apply, (half_z v).2.1]
    ring

/-- The three matrices of the rule, one after another, are the multiplication by `i`. -/
theorem pauliSig_xyz (v : C2) : pauliSig 0 (pauliSig 1 (pauliSig 2 v)) = Complex.I • v := by
  apply C2_ext
  · rw [(pauliSig_x _).1, (pauliSig_y _).2, (pauliSig_z _).1]
    rfl
  · rw [(pauliSig_x _).2, (pauliSig_y _).1, (pauliSig_z _).2]
    show -(Complex.I * -(v 1)) = Complex.I * v 1
    ring

theorem pauliSig_comm (φ : C2 → C2) (hadd : ∀ v w, φ (v + w) = φ v + φ w) (a : Axis)
    (h : ∀ v, φ (half 1 a v) = half 1 a (φ v)) (v : C2) : φ (pauliSig a v) = pauliSig a (φ v) := by
  have hsub : ∀ v w, φ (v - w) = φ v - φ w := by
    intro v w
    have e := hadd (v - w) w
    rw [sub_add_cancel] at e
    exact eq_sub_of_add_eq e.symm
  show φ ((2 : ℂ) • half 1 a v - v) = (2 : ℂ) • half 1 a (φ v) - φ v
  rw [hsub, two_smul ℂ, two_smul ℂ, hadd, h]

/-- **Every additive function that passes the kernel's rule passes `i`.** An additive map of `C^2` that commutes
    with the up part of the rule on the three axes commutes with the multiplication by `i`: the three matrices
    of the rule multiply to it. Where the map passes the real numbers through, it is then a number
    (`kernel_real_linear_is_number`). The conjugation of `C^2`, which is additive, does not pass the rule
    (`conjC2_not_passes`). -/
theorem kernel_additive_passes_I (φ : C2 → C2) (hadd : ∀ v w, φ (v + w) = φ v + φ w)
    (h : ∀ a v, φ (pauli.up a v) = pauli.up a (φ v)) (v : C2) : φ (Complex.I • v) = Complex.I • φ v := by
  have h' : ∀ a v, φ (half 1 a v) = half 1 a (φ v) := h
  have e : Complex.I • v = pauliSig 0 (pauliSig 1 (pauliSig 2 v)) := (pauliSig_xyz v).symm
  rw [e, pauliSig_comm φ hadd 0 (h' 0), pauliSig_comm φ hadd 1 (h' 1), pauliSig_comm φ hadd 2 (h' 2),
    pauliSig_xyz]

/-- **A real-linear function that passes the kernel's rule is a complex number.** An additive map of `C^2` that
    passes the real numbers through and commutes with the up part of the rule on the three axes is the
    multiplication by one complex number: it passes `i` (`kernel_additive_passes_I`), so it is complex-linear, and
    `kernel_linear_is_number` applies. So the additive functions that pass the rule and are not numbers are not
    real-linear. -/
theorem kernel_real_linear_is_number (φ : C2 → C2) (hadd : ∀ v w, φ (v + w) = φ v + φ w)
    (hreal : ∀ (r : ℝ) (v : C2), φ ((r : ℂ) • v) = (r : ℂ) • φ v)
    (h : ∀ a v, φ (pauli.up a v) = pauli.up a (φ v)) :
    ∃ z : ℂ, ∀ v, φ v = z • v := by
  have hI : ∀ v, φ (Complex.I • v) = Complex.I • φ v := kernel_additive_passes_I φ hadd h
  have hsmul : ∀ (z : ℂ) (v : C2), φ (z • v) = z • φ v := by
    intro z v
    have hz : z • v = (z.re : ℂ) • v + Complex.I • ((z.im : ℂ) • v) := by
      rw [smul_smul, ← add_smul, mul_comm, Complex.re_add_im]
    rw [hz, hadd, hreal, hI, hreal, smul_smul, ← add_smul, mul_comm, Complex.re_add_im]
  have h' : ∀ a v, φ (half 1 a v) = half 1 a (φ v) := h
  obtain ⟨z, hz⟩ := kernel_linear_is_number (IsLinearMap.mk' φ ⟨hadd, hsmul⟩) (fun v => h' 2 v)
    (fun v => h' 0 v)
  exact ⟨z, fun v => hz v⟩

/- PLANTED FALSE (must fail): the second axis dropped; the conjugation of `C^2` passes the first and the third.
theorem kernel_real_linear_planted (φ : C2 → C2) (hadd : ∀ v w, φ (v + w) = φ v + φ w)
    (hreal : ∀ (r : ℝ) (v : C2), φ ((r : ℂ) • v) = (r : ℂ) • φ v)
    (h0 : ∀ v, φ (half 1 0 v) = half 1 0 (φ v)) (h2 : ∀ v, φ (half 1 2 v) = half 1 2 (φ v)) :
    ∃ z : ℂ, ∀ v, φ v = z • v :=
  kernel_real_linear_is_number φ hadd hreal (Fin.forall_fin_succ.2 ⟨h0, Fin.forall_fin_two.2 ⟨h0, h2⟩⟩)
-/

/-- The conjugation of `C^2`, place by place. -/
def conjC2 (v : C2) : C2 := (WithLp.equiv 2 (Fin 2 → ℂ)).symm (fun i => (starRingEnd ℂ) (v i))

/-- It is additive. -/
theorem conjC2_add (v w : C2) : conjC2 (v + w) = conjC2 v + conjC2 w := by
  apply C2_ext
  · show (starRingEnd ℂ) (v 0 + w 0) = (starRingEnd ℂ) (v 0) + (starRingEnd ℂ) (w 0)
    exact map_add (starRingEnd ℂ) (v 0) (w 0)
  · show (starRingEnd ℂ) (v 1 + w 1) = (starRingEnd ℂ) (v 1) + (starRingEnd ℂ) (w 1)
    exact map_add (starRingEnd ℂ) (v 1) (w 1)

/-- **The conjugation of `C^2` does not pass the kernel's rule.** It is additive, and it does not commute with the
    multiplication by `i`, which every additive function that passes the rule does (`kernel_additive_passes_I`). -/
theorem conjC2_not_passes : ¬ ∀ (a : Axis) (v : C2), conjC2 (pauli.up a v) = pauli.up a (conjC2 v) := by
  intro h
  have key := kernel_additive_passes_I conjC2 conjC2_add h e₀
  have k1 : (starRingEnd ℂ) (Complex.I * e₀ 0) = Complex.I * (starRingEnd ℂ) (e₀ 0) :=
    congrArg (fun u : C2 => u 0) key
  simp only [e₀_zero, mul_one, map_one, Complex.conj_I] at k1
  have him : (-Complex.I).im = Complex.I.im := congrArg Complex.im k1
  rw [Complex.neg_im, Complex.I_im] at him
  norm_num at him

end

end CIRISHolon.LinkKernel
