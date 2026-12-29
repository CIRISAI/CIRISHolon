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
                            sum along the first two axes, and one component's square along the third.
  * `whole_step_xy`, `whole_step_z`, `whole_words_xy`, `whole_words_z`: WHOLE NUMBERS STAY WHOLE. In links of
                            quarter turns, a field whose parts are whole numbers at every site has whole-number
                            parts after the doubled sub-step along the first two axes, and after the plain sub-step
                            along the third. No value is rounded.
  * `kernel_gauss_doubled`, `kernel_gauss_plain`: SEVERAL FIELDS, ONE LEDGER. Fields with whole-number charges in
                            one field of quarter turns, the kernel's rule: with the values doubled and the ledger
                            multiplied by 4 after its deposit the residual is 4 times the residual before, at every
                            site; with neither, it is the residual before.
  * `onTorus_linkHop_links`, `onTorus_linkRun_links`, `current_onTorus`, `ledger_onTorus`: ON A TORUS. A field,
                            links and a ledger of period `L` along every axis keep that period through the step with
                            its deposit, for every spin rule and every charge. So each identity of the link files,
                            which holds at every site of `Z^3`, is an identity of the torus's own sites.
  * `I_zpow_eq_one_iff`, `quarter_ramp_onTorus`, `quarter_ramp_only`: THE TWIST IN QUARTER TURNS. A uniform link of
                            `k` quarter turns is taken off a torus of side `L` by a site phase of the torus exactly
                            when 4 divides `L k`.
  * `quarter_turns_nothing`, `quarter_turns_nothing_only`, `kernel_twist_period`, `kernel_twist_sum_zero`: THE
                            KERNEL'S TWIST PERIOD. The angle `L k` of quarter turns turns no value exactly when 4
                            divides `L k`, which is `LinkTwist`'s hypothesis for this charge. So on a torus of side
                            `L`, with the kernel's spin rule, every read of the torus's walk that is blind to the
                            dress has the period `k` in the uniform link, and its second difference summed over one
                            period is zero. `twist_side_six`: on side 6 the periods are the even `k`, the smallest
                            a half turn; `twist_side_four_n`: on a side that 4 divides, every `k`.
                            `words_turn_nothing_iff`, `words_twist_period`: for several fields of charges `q w` the
                            period is `k` exactly when 4 divides `q w L k` for every field; `twist_gate_side_six`
                            is that at charge 3 and side 6, where `k = 2` is a period and `k = 1` is not.

WHAT THIS DOES NOT GIVE. No kernel is built here and no number is read. The bound on the ledger's size is arithmetic
of the brief (`engine/kernel/briefs/CHARGE.md`, part 2) and is not stated here. The total of a field over a torus is
not formed: `LinkField.total_linkRun` is on `Z^3`. The links stand still: nothing here moves them. That a given
read of the kernel (a trace, a sea energy) is blind to the dress is `kernel_twist_period`'s hypothesis and is not
proved here.

RELATIONAL (`conformance/gravity/MISFITS.md`). One thing or the set: the set, the fields with their links and their
ledger; `kernel_gauss_doubled` is one identity of all three. Reader: none enters. Joint: the residual is the joint of
every field's density and the ledger at one site, and it is what is proved kept.

CREDIT. The projections `(1 ± σ_a)/2` on a cubic grid: the split-step Dirac walks of Bialynicki-Birula (1994),
Arrighi, Nesme and Forets (2014) and Fillion-Gourdeau, Lorin and Bandrauk (2012), convergent findings
(`PRIOR_ART.md`, rows C2 and C3 and its list of quantum walks). The instance
and its orthogonality were first written and checked in a scratch file by this repository's Study review of the
brief, 2026-12-29.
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

/-- **The kernel's sub-step keeps Gauss's law in whole numbers.** Several fields with charges `q` in one field of
    quarter turns, the kernel's spin rule, the values doubled on the site, the ledger multiplied by 4 after its
    deposit: the residual is 4 times the residual before, at every site. It is the sub-step along the first two
    axes. -/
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

end Torus

/-! ## 6. The twist in quarter turns -/

theorem I_zpow_four : Complex.I ^ (4 : ℤ) = 1 := by
  have h : Complex.I ^ (4 : ℕ) = 1 := Complex.I_pow_four
  exact_mod_cast h

theorem I_zpow_mod (k : ℤ) : Complex.I ^ k = Complex.I ^ (k % 4) := by
  conv_lhs => rw [← Int.emod_add_ediv k 4]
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
  have h2 := congrFun h1 0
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
  have h2 := congrFun h1 0
  simp only [PiLp.smul_apply, smul_eq_mul, hv, mul_one] at h2
  exact (I_zpow_eq_one_iff (L * k a)).mp h2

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

/-- On a torus of side 6 the periods are the even numbers of quarter turns: the smallest twist is a half turn. -/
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
    have h3 := congrFun h2 0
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

/-- The gate's numbers: for charges of three thirds on side 6, two quarter turns are a period and one is not. -/
theorem twist_gate_side_six : (4 : ℤ) ∣ 3 * (6 * 2) ∧ ¬ (4 : ℤ) ∣ 3 * (6 * 1) := by
  constructor <;> norm_num

end

end CIRISHolon.LinkKernel
