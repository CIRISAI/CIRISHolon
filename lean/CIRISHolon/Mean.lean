/-
CIRISHolon.Mean — the two ends of a road, and what their mean misses.

The nuclei's motion turns the walk's law `V` into `V + D`. Between the two lies
a road, `V + l·D`, `l` from 0 to 1. What the motion adds to the free energy is
the sum along the road of `D`'s mean on the way. A classical walk reads `D` at
the start of the road, a ring of copies at its end. This file proves, for any
finite set of places and any `V` and `D`, what the two readings say of the sum.

* `free_slope`   — the free energy's slope at `l` is the mean of `D` there.
* `mean_slope`   — that mean falls by `β` times the scatter of `D`.
* `free_concave` — so the free energy bends down along the whole road.
* `end_le`, `le_start` — what is added lies between the two ends' readings: the
  start reads too much and the end too little.
* `start_miss`   — one end alone misses by no more than `β·w²/8`, `w` the whole
  spread of `D` over the places.
* `mean_miss`    — **the mean of the two ends misses by no more than
  `β²·w³/48`**, one power of `β·w` further.
* `middle_miss`  — one look at the middle of the road misses by half of that.
* `columns_miss` — the mean of the two COLUMNS, nothing added and the start's
  reading added, is another thing. It falls short wherever the end reads more
  than half of what the start does.
* `fourth_mean`  — a spring with a fourth power in it, to first order in that
  power: the mean of the counts at the two widths is the truth, at every
  frequency and every temperature.
* `gathered`     — why it is a half: a spring that gives way as its width grows
  gathers on the road half of what it has lost at the end, and no more.
* `gathered_all` — the same for any number of motions that answer one another.
* `step_rings`, `heard_high` — a walk of steps rings higher than its springs, by a
  sine: what an ear on the walk must put right before it counts.

No `sorry`, no new axiom, no `native_decide`.
-/
import Mathlib.Analysis.SpecialFunctions.Trigonometric.DerivHyp
import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Analysis.Calculus.MeanValue
import Mathlib.Analysis.Convex.Slope
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring
import Mathlib.Tactic.FieldSimp

namespace CIRISHolon.Mean

open Real Finset

variable {ι : Type*} (s : Finset ι) (V D : ι → ℝ) (b : ℝ)

/-- The weight of a place at `l` along the road. `b` is one over `kT`. -/
noncomputable def weight (l : ℝ) (i : ι) : ℝ := exp (-b * (V i + l * D i))

/-- The sum of the weights, each times `f`. -/
noncomputable def total (f : ι → ℝ) (l : ℝ) : ℝ := ∑ i ∈ s, weight V D b l i * f i

/-- The mean of `f` at `l`. -/
noncomputable def mean (f : ι → ℝ) (l : ℝ) : ℝ := total s V D b f l / total s V D b (fun _ => 1) l

/-- The free energy at `l`. -/
noncomputable def free (l : ℝ) : ℝ := -(1 / b) * log (total s V D b (fun _ => 1) l)

/-- The scatter of `D` at `l`: its mean square about its mean. -/
noncomputable def scatter (l : ℝ) : ℝ :=
  mean s V D b (fun i => (D i - mean s V D b D l) ^ 2) l

/-! ### Slopes -/

/-- A place's weight is over 0. -/
theorem weight_pos (l : ℝ) (i : ι) : 0 < weight V D b l i := exp_pos _

/-- Over a set that is not empty the weights sum to more than 0. -/
theorem total_pos (hs : s.Nonempty) (l : ℝ) : 0 < total s V D b (fun _ => 1) l :=
  sum_pos (fun i _ => by simpa using weight_pos V D b l i) hs

/-- A weight's slope along the road: `−β` times the weight times `D` at its place. -/
theorem weight_slope (l : ℝ) (i : ι) :
    HasDerivAt (fun x => weight V D b x i) (-b * (weight V D b l i * D i)) l := by
  have h1 : HasDerivAt (fun x : ℝ => -b * (V i + x * D i)) (-b * D i) l := by
    have h := (((hasDerivAt_id l).mul_const (D i)).const_add (V i)).const_mul (-b)
    simpa using h
  have h2 := h1.exp
  unfold weight
  convert h2 using 1
  ring

/-- The slope of a weighted sum of `f`: `−β` times the weighted sum of `f` times `D`. -/
theorem total_slope (f : ι → ℝ) (l : ℝ) :
    HasDerivAt (total s V D b f) (-b * total s V D b (fun i => f i * D i) l) l := by
  have h : HasDerivAt (fun x => ∑ i ∈ s, weight V D b x i * f i)
      (∑ i ∈ s, -b * (weight V D b l i * D i) * f i) l :=
    HasDerivAt.fun_sum fun i _ => (weight_slope V D b l i).mul_const (f i)
  unfold total
  convert h using 1
  rw [mul_sum]
  exact sum_congr rfl fun i _ => by ring

/-- **The free energy's slope along the road is the mean of `D` there.** -/
theorem free_slope (hb : b ≠ 0) (hs : s.Nonempty) (l : ℝ) :
    HasDerivAt (free s V D b) (mean s V D b D l) l := by
  have hz := total_pos s V D b hs l
  have h := ((total_slope s V D b (fun _ => 1) l).log hz.ne').const_mul (-(1 / b))
  unfold free
  convert h using 1
  unfold mean
  simp only [one_mul]
  field_simp

/-- A mean's own slope: `−β` times how `f` and `D` go together. -/
theorem any_slope (hs : s.Nonempty) (f : ι → ℝ) (l : ℝ) :
    HasDerivAt (mean s V D b f)
      (-b * (mean s V D b (fun i => f i * D i) l - mean s V D b f l * mean s V D b D l)) l := by
  have hz := total_pos s V D b hs l
  have h := (total_slope s V D b f l).div (total_slope s V D b (fun _ => 1) l) hz.ne'
  unfold mean
  convert h using 1
  simp only [one_mul]
  field_simp
  ring

/-! ### Means -/

/-- The mean of a sum is the sum of the means. -/
theorem mean_add (f g : ι → ℝ) (l : ℝ) :
    mean s V D b (fun i => f i + g i) l = mean s V D b f l + mean s V D b g l := by
  unfold mean total
  rw [← add_div, ← sum_add_distrib]
  congr 1
  exact sum_congr rfl fun i _ => by ring

/-- A factor that is alike at every place comes out of the mean. -/
theorem mean_mul (c : ℝ) (f : ι → ℝ) (l : ℝ) :
    mean s V D b (fun i => c * f i) l = c * mean s V D b f l := by
  unfold mean total
  rw [← mul_div_assoc, mul_sum]
  congr 1
  exact sum_congr rfl fun i _ => by ring

/-- The mean of what is alike at every place is that one value. -/
theorem mean_const (hs : s.Nonempty) (c l : ℝ) : mean s V D b (fun _ => c) l = c := by
  have hz := total_pos s V D b hs l
  unfold mean
  rw [div_eq_iff hz.ne']
  unfold total
  rw [mul_sum]
  exact sum_congr rfl fun i _ => by ring

/-- A mean keeps order: what is smaller at every place has the smaller mean. -/
theorem mean_mono (hs : s.Nonempty) {f g : ι → ℝ} (h : ∀ i ∈ s, f i ≤ g i) (l : ℝ) :
    mean s V D b f l ≤ mean s V D b g l := by
  have hz := total_pos s V D b hs l
  unfold mean
  apply div_le_div_of_nonneg_right _ hz.le
  exact sum_le_sum fun i hi => mul_le_mul_of_nonneg_left (h i hi) (weight_pos V D b l i).le

/-- The scatter by the mean square. -/
theorem scatter_eq (hs : s.Nonempty) (l : ℝ) :
    scatter s V D b l = mean s V D b (fun i => D i * D i) l - mean s V D b D l ^ 2 := by
  set m := mean s V D b D l with hm
  have e : (fun i => (D i - m) ^ 2) = fun i => (D i * D i + (-2 * m) * D i) + m ^ 2 := by
    funext i; ring
  unfold scatter
  rw [← hm, e, mean_add s V D b (fun i => D i * D i + -2 * m * D i) (fun _ => m ^ 2),
    mean_add s V D b (fun i => D i * D i) (fun i => -2 * m * D i), mean_mul, mean_const s V D b hs, ← hm]
  ring

/-- The scatter is never under 0. -/
theorem scatter_nonneg (hs : s.Nonempty) (l : ℝ) : 0 ≤ scatter s V D b l := by
  have h := mean_mono s V D b hs (f := fun _ => 0) (g := fun i => (D i - mean s V D b D l) ^ 2)
    (fun i _ => sq_nonneg _) l
  rwa [mean_const s V D b hs] at h

/-- **The mean of `D` falls along the road by `β` times its scatter.** -/
theorem mean_slope (hs : s.Nonempty) (l : ℝ) :
    HasDerivAt (mean s V D b D) (-b * scatter s V D b l) l := by
  have h := any_slope s V D b hs D l
  rw [scatter_eq s V D b hs]
  convert h using 1
  ring

/-- The mean of `D` never rises along the road. -/
theorem mean_falls (hb : 0 ≤ b) (hs : s.Nonempty) : Antitone (mean s V D b D) := by
  apply antitone_of_deriv_nonpos
  · exact fun l => (mean_slope s V D b hs l).differentiableAt
  · intro l
    rw [(mean_slope s V D b hs l).deriv]
    nlinarith [scatter_nonneg s V D b hs l]

/-! ### The bend and the two bounds -/

/-- Between two places of the road the free energy's slope is `D`'s mean at one
    place between them. -/
theorem slope_is_mean (hb : 0 < b) (hs : s.Nonempty) {x y : ℝ} (h : x < y) :
    ∃ c ∈ Set.Ioo x y, mean s V D b D c = (free s V D b y - free s V D b x) / (y - x) :=
  exists_hasDerivAt_eq_slope (free s V D b) (mean s V D b D) h
    (fun z _ => (free_slope s V D b hb.ne' hs z).continuousAt.continuousWithinAt)
    (fun z _ => free_slope s V D b hb.ne' hs z)

/-- **The free energy bends down along the whole road.** -/
theorem free_concave (hb : 0 < b) (hs : s.Nonempty) : ConcaveOn ℝ Set.univ (free s V D b) := by
  apply concaveOn_of_slope_anti_adjacent convex_univ
  intro x y z _ _ hxy hyz
  obtain ⟨c, hc, h1⟩ := slope_is_mean s V D b hb hs hxy
  obtain ⟨d, hd, h2⟩ := slope_is_mean s V D b hb hs hyz
  rw [← h1, ← h2]
  exact mean_falls s V D b hb.le hs (hc.2.trans hd.1).le

/-- What the motion adds over the whole road is `D`'s mean at one place strictly inside it. -/
theorem between (hb : 0 < b) (hs : s.Nonempty) :
    ∃ c ∈ Set.Ioo (0 : ℝ) 1, free s V D b 1 - free s V D b 0 = mean s V D b D c := by
  obtain ⟨c, hc, h⟩ := slope_is_mean s V D b hb hs one_pos
  exact ⟨c, hc, by rw [h]; simp⟩

/-- **The start of the road reads too much**, or enough. -/
theorem le_start (hb : 0 < b) (hs : s.Nonempty) :
    free s V D b 1 - free s V D b 0 ≤ mean s V D b D 0 := by
  obtain ⟨c, hc, h⟩ := between s V D b hb hs
  rw [h]
  exact mean_falls s V D b hb.le hs hc.1.le

/-- **The end of the road reads too little**, or enough. -/
theorem end_le (hb : 0 < b) (hs : s.Nonempty) :
    mean s V D b D 1 ≤ free s V D b 1 - free s V D b 0 := by
  obtain ⟨c, hc, h⟩ := between s V D b hb hs
  rw [h]
  exact mean_falls s V D b hb.le hs hc.2.le

/-- The mean of the two ends misses by no more than half of what lies between
    them. This needs no word on `D`. -/
theorem mean_miss_ends (hb : 0 < b) (hs : s.Nonempty) :
    |free s V D b 1 - free s V D b 0 - (mean s V D b D 0 + mean s V D b D 1) / 2|
      ≤ (mean s V D b D 0 - mean s V D b D 1) / 2 := by
  have h0 := le_start s V D b hb hs
  have h1 := end_le s V D b hb hs
  rw [abs_le]
  constructor <;> linarith

/-- **The mean of the two columns falls short.** One column holds nothing of the
    motion, the other the start's whole reading. Their mean misses the truth by at
    least what the end reads past half of the start's reading. -/
theorem columns_miss (hb : 0 < b) (hs : s.Nonempty) :
    mean s V D b D 1 - mean s V D b D 0 / 2
      ≤ free s V D b 1 - (free s V D b 0 + (free s V D b 0 + mean s V D b D 0)) / 2 := by
  have h1 := end_le s V D b hb hs
  linarith

/-! ### How far: one end, the mean of two, the middle -/

/-- What starts at 0 and never falls stays over 0. -/
theorem grows {u u' : ℝ → ℝ} (h : ∀ t, HasDerivAt u (u' t) t) (h0 : u 0 = 0)
    (hu : ∀ t, 0 ≤ t → 0 ≤ u' t) : ∀ t, 0 ≤ t → 0 ≤ u t := by
  have hm : MonotoneOn u (Set.Ici 0) := by
    apply monotoneOn_of_deriv_nonneg (convex_Ici 0)
    · exact fun x _ => (h x).continuousAt.continuousWithinAt
    · exact fun x _ => (h x).differentiableAt.differentiableWithinAt
    · intro x hx
      rw [interior_Ici] at hx
      rw [(h x).deriv]
      exact hu x (le_of_lt hx)
  intro t ht
  have := hm (Set.mem_Ici.2 le_rfl) (Set.mem_Ici.2 ht) ht
  rwa [h0] at this

/-- The third moment of `D` about its mean. -/
noncomputable def lean (l : ℝ) : ℝ := mean s V D b (fun i => (D i - mean s V D b D l) ^ 3) l

/-- The third moment by the means of `D`, of its square and of its cube. -/
theorem lean_eq (hs : s.Nonempty) (l : ℝ) :
    lean s V D b l = mean s V D b (fun i => D i * D i * D i) l
      - 3 * mean s V D b D l * mean s V D b (fun i => D i * D i) l + 2 * mean s V D b D l ^ 3 := by
  set m := mean s V D b D l with hm
  have e : (fun i => (D i - m) ^ 3) =
      fun i => ((D i * D i * D i + (-3 * m) * (D i * D i)) + (3 * m ^ 2) * D i) + -m ^ 3 := by
    funext i; ring
  unfold lean
  rw [← hm, e,
    mean_add s V D b (fun i => D i * D i * D i + -3 * m * (D i * D i) + 3 * m ^ 2 * D i) (fun _ => -m ^ 3),
    mean_add s V D b (fun i => D i * D i * D i + -3 * m * (D i * D i)) (fun i => 3 * m ^ 2 * D i),
    mean_add s V D b (fun i => D i * D i * D i) (fun i => -3 * m * (D i * D i)),
    mean_mul s V D b (-3 * m) (fun i => D i * D i), mean_mul, mean_const s V D b hs, ← hm]
  ring

/-- The scatter's own slope is `−β` times the third moment. -/
theorem scatter_slope (hs : s.Nonempty) (l : ℝ) :
    HasDerivAt (scatter s V D b) (-b * lean s V D b l) l := by
  have e : scatter s V D b =
      fun x => mean s V D b (fun i => D i * D i) x - mean s V D b D x ^ 2 :=
    funext fun x => scatter_eq s V D b hs x
  have h1 := any_slope s V D b hs (fun i => D i * D i) l
  have h2 := (any_slope s V D b hs D l).pow 2
  have h := h1.sub h2
  rw [e, lean_eq s V D b hs]
  convert h using 1
  simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]
  ring

variable {lo hi : ℝ}

/-- Where `D` lies between `lo` and `hi` at every place, so does its mean. -/
theorem mean_mem (hs : s.Nonempty) (h : ∀ i ∈ s, lo ≤ D i ∧ D i ≤ hi) (l : ℝ) :
    lo ≤ mean s V D b D l ∧ mean s V D b D l ≤ hi := by
  constructor
  · have := mean_mono s V D b hs (f := fun _ => lo) (g := D) (fun i hi' => (h i hi').1) l
    rwa [mean_const s V D b hs] at this
  · have := mean_mono s V D b hs (f := D) (g := fun _ => hi) (fun i hi' => (h i hi').2) l
    rwa [mean_const s V D b hs] at this

/-- The scatter of what lies between `lo` and `hi` is at most a quarter of the
    square of their distance. -/
theorem scatter_le (hs : s.Nonempty) (h : ∀ i ∈ s, lo ≤ D i ∧ D i ≤ hi) (l : ℝ) :
    scatter s V D b l ≤ (hi - lo) ^ 2 / 4 := by
  have h1 := mean_mono s V D b hs (f := fun i => D i * D i) (g := fun i => (lo + hi) * D i + -(lo * hi))
    (fun i hi' => by
      show D i * D i ≤ (lo + hi) * D i + -(lo * hi)
      nlinarith [mul_nonneg (sub_nonneg.2 (h i hi').1) (sub_nonneg.2 (h i hi').2)]) l
  rw [mean_add s V D b (fun i => (lo + hi) * D i) (fun _ => -(lo * hi)), mean_mul,
    mean_const s V D b hs] at h1
  rw [scatter_eq s V D b hs]
  nlinarith [sq_nonneg (2 * mean s V D b D l - (lo + hi))]

/-- The third moment of what lies between `lo` and `hi` is within a quarter of the cube of their
    distance, on either side of 0. -/
theorem lean_le (hs : s.Nonempty) (h : ∀ i ∈ s, lo ≤ D i ∧ D i ≤ hi) (l : ℝ) :
    |lean s V D b l| ≤ (hi - lo) ^ 3 / 4 := by
  obtain ⟨m0, m1⟩ := mean_mem s V D b hs h l
  have hw : 0 ≤ hi - lo := by linarith
  have key : ∀ i ∈ s, |D i - mean s V D b D l| ≤ hi - lo := fun i hi' => by
    rw [abs_le]; constructor <;> linarith [(h i hi').1, (h i hi').2]
  have hv := scatter_le s V D b hs h l
  have up : lean s V D b l ≤ (hi - lo) * scatter s V D b l := by
    unfold lean scatter
    rw [← mean_mul]
    refine mean_mono s V D b hs (fun i hi' => ?_) l
    have := (abs_le.1 (key i hi')).2
    nlinarith [sq_nonneg (D i - mean s V D b D l)]
  have dn : -((hi - lo) * scatter s V D b l) ≤ lean s V D b l := by
    unfold lean scatter
    rw [← mean_mul, neg_eq_neg_one_mul, ← mean_mul]
    refine mean_mono s V D b hs (fun i hi' => ?_) l
    have := (abs_le.1 (key i hi')).1
    nlinarith [sq_nonneg (D i - mean s V D b D l)]
  have hq : (hi - lo) * scatter s V D b l ≤ (hi - lo) ^ 3 / 4 := by
    nlinarith [mul_le_mul_of_nonneg_left hv hw]
  rw [abs_le]
  constructor <;> linarith

/-- **One end alone**: the start's reading is over the truth by no more than
    `β·w²/8`. -/
theorem start_miss (hb : 0 < b) (hs : s.Nonempty) (h : ∀ i ∈ s, lo ≤ D i ∧ D i ≤ hi) :
    mean s V D b D 0 - (free s V D b 1 - free s V D b 0) ≤ b * (hi - lo) ^ 2 / 8 := by
  set K := b * (hi - lo) ^ 2 / 4 with hK
  -- the mean falls by no more than `K` a unit of the road
  have h1 : ∀ t, 0 ≤ t → 0 ≤ K * t - (mean s V D b D 0 - mean s V D b D t) := by
    apply grows (u' := fun t => K - b * scatter s V D b t)
    · intro t
      have := ((hasDerivAt_id t).const_mul K).sub ((mean_slope s V D b hs t).const_sub (mean s V D b D 0))
      refine this.congr_deriv ?_
      simp
    · simp
    · intro t _
      have := mul_le_mul_of_nonneg_left (scatter_le s V D b hs h t) hb.le
      rw [hK]; linarith
  have h2 : ∀ t, 0 ≤ t →
      0 ≤ K * t ^ 2 / 2 - (mean s V D b D 0 * t - (free s V D b t - free s V D b 0)) := by
    apply grows (u' := fun t => K * t - (mean s V D b D 0 - mean s V D b D t)) _ (by simp) h1
    intro t
    have a := (((hasDerivAt_id t).pow 2).const_mul K).div_const 2
    have c := ((hasDerivAt_id t).const_mul (mean s V D b D 0)).sub
      ((free_slope s V D b hb.ne' hs t).sub_const (free s V D b 0))
    refine (a.sub c).congr_deriv ?_
    simp
    ring
  have := h2 1 zero_le_one
  rw [hK] at this
  linarith

/-- **The mean of the two ends misses by no more than `β²·w³/48`.** -/
theorem mean_miss (hb : 0 < b) (hs : s.Nonempty) (h : ∀ i ∈ s, lo ≤ D i ∧ D i ≤ hi) :
    |free s V D b 1 - free s V D b 0 - (mean s V D b D 0 + mean s V D b D 1) / 2|
      ≤ b ^ 2 * (hi - lo) ^ 3 / 48 := by
  set K := b ^ 2 * (hi - lo) ^ 3 / 4 with hK
  set g := mean s V D b D with hg
  -- `p t` is how far the mean over `0 .. t` stands from its two ends' mean, times 2; its slope is `q`
  have hq : ∀ t, HasDerivAt (fun x => g x - g 0 - x * (-b * scatter s V D b x))
      (-(t * (b ^ 2 * lean s V D b t))) t := by
    intro t
    have a := (mean_slope s V D b hs t).sub_const (g 0)
    have c := (hasDerivAt_id t).mul ((scatter_slope s V D b hs t).const_mul (-b))
    refine (a.sub c).congr_deriv ?_
    simp only [id]
    ring
  have hp : ∀ t, HasDerivAt (fun x => 2 * (free s V D b x - free s V D b 0) - x * (g 0 + g x))
      (g t - g 0 - t * (-b * scatter s V D b t)) t := by
    intro t
    have a := ((free_slope s V D b hb.ne' hs t).sub_const (free s V D b 0)).const_mul 2
    have c := (hasDerivAt_id t).mul ((mean_slope s V D b hs t).const_add (g 0))
    refine (a.sub c).congr_deriv ?_
    simp
    ring
  have bound : ∀ t, |b ^ 2 * lean s V D b t| ≤ K := fun t => by
    rw [abs_mul, abs_of_nonneg (sq_nonneg b), hK]
    have := mul_le_mul_of_nonneg_left (lean_le s V D b hs h t) (sq_nonneg b)
    linarith
  -- both signs at once
  have side : ∀ e : ℝ, (e = 1 ∨ e = -1) → 0 ≤ K / 6 -
      e * (2 * (free s V D b 1 - free s V D b 0) - (g 0 + g 1)) := by
    intro e he
    have h1 : ∀ t, 0 ≤ t → 0 ≤ K * t ^ 2 / 2 - e * (g t - g 0 - t * (-b * scatter s V D b t)) := by
      apply grows (u' := fun t => K * t - e * -(t * (b ^ 2 * lean s V D b t)))
      · intro t
        have a := (((hasDerivAt_id t).pow 2).const_mul K).div_const 2
        refine (a.sub ((hq t).const_mul e)).congr_deriv ?_
        simp
        ring
      · simp
      · intro t ht
        have hb' := abs_le.1 (bound t)
        rcases he with rfl | rfl
        · nlinarith [mul_nonneg ht (by linarith [hb'.1] : 0 ≤ K + b ^ 2 * lean s V D b t)]
        · nlinarith [mul_nonneg ht (by linarith [hb'.2] : 0 ≤ K - b ^ 2 * lean s V D b t)]
    have h2 : ∀ t, 0 ≤ t → 0 ≤ K * t ^ 3 / 6 -
        e * (2 * (free s V D b t - free s V D b 0) - t * (g 0 + g t)) := by
      apply grows (u' := fun t => K * t ^ 2 / 2 - e * (g t - g 0 - t * (-b * scatter s V D b t))) _
        (by simp) h1
      intro t
      have a := (((hasDerivAt_id t).pow 3).const_mul K).div_const 6
      refine (a.sub ((hp t).const_mul e)).congr_deriv ?_
      simp
      ring
    have := h2 1 zero_le_one
    simpa using this
  have a := side 1 (Or.inl rfl)
  have c := side (-1) (Or.inr rfl)
  rw [hK] at a c
  rw [abs_le]
  constructor <;> linarith

/-- **One look at the middle of the road misses by no more than `β²·w³/96`.** -/
theorem middle_miss (hb : 0 < b) (hs : s.Nonempty) (h : ∀ i ∈ s, lo ≤ D i ∧ D i ≤ hi) :
    |free s V D b 1 - free s V D b 0 - mean s V D b D (1 / 2)| ≤ b ^ 2 * (hi - lo) ^ 3 / 96 := by
  set K := b ^ 2 * (hi - lo) ^ 3 / 4 with hK
  set g := mean s V D b D with hg
  have up : ∀ t : ℝ, HasDerivAt (fun x : ℝ => 1 / 2 + x) 1 t := fun t => (hasDerivAt_id t).const_add _
  have dn : ∀ t : ℝ, HasDerivAt (fun x : ℝ => 1 / 2 - x) (-1) t := fun t => (hasDerivAt_id t).const_sub _
  have bound : ∀ t, |b ^ 2 * lean s V D b t| ≤ K := fun t => by
    rw [abs_mul, abs_of_nonneg (sq_nonneg b), hK]
    have := mul_le_mul_of_nonneg_left (lean_le s V D b hs h t) (sq_nonneg b)
    linarith
  have side : ∀ e : ℝ, (e = 1 ∨ e = -1) → 0 ≤ K / 24 -
      e * (free s V D b 1 - free s V D b 0 - g (1 / 2)) := by
    intro e he
    -- the slopes of the mean at like distances from the middle
    have h0 : ∀ t, 0 ≤ t → 0 ≤ 2 * K * t -
        e * (-b * scatter s V D b (1 / 2 + t) + b * scatter s V D b (1 / 2 - t)) := by
      apply grows (u' := fun t => 2 * K -
        e * (b ^ 2 * lean s V D b (1 / 2 + t) + b ^ 2 * lean s V D b (1 / 2 - t)))
      · intro t
        have a := ((scatter_slope s V D b hs (1 / 2 + t)).scomp t (up t)).const_mul (-b)
        have c := ((scatter_slope s V D b hs (1 / 2 - t)).scomp t (dn t)).const_mul b
        have d := (hasDerivAt_id t).const_mul (2 * K)
        refine (d.sub ((a.add c).const_mul e)).congr_deriv ?_
        simp only [smul_eq_mul]
        ring
      · simp
      · intro t _
        have p := abs_le.1 (bound (1 / 2 + t))
        have q := abs_le.1 (bound (1 / 2 - t))
        rcases he with rfl | rfl <;> linarith [p.1, p.2, q.1, q.2]
    have h1 : ∀ t, 0 ≤ t → 0 ≤ K * t ^ 2 - e * (g (1 / 2 + t) + g (1 / 2 - t) - 2 * g (1 / 2)) := by
      apply grows (u' := fun t => 2 * K * t -
        e * (-b * scatter s V D b (1 / 2 + t) + b * scatter s V D b (1 / 2 - t))) _
        (by simp only [add_zero, sub_zero]; ring) h0
      intro t
      have a := (mean_slope s V D b hs (1 / 2 + t)).scomp t (up t)
      have c := (mean_slope s V D b hs (1 / 2 - t)).scomp t (dn t)
      have d := ((hasDerivAt_id t).pow 2).const_mul K
      refine (d.sub (((a.add c).sub_const (2 * g (1 / 2))).const_mul e)).congr_deriv ?_
      simp
      ring
    have h2 : ∀ t, 0 ≤ t → 0 ≤ K * t ^ 3 / 3 -
        e * (free s V D b (1 / 2 + t) - free s V D b (1 / 2 - t) - 2 * g (1 / 2) * t) := by
      apply grows (u' := fun t => K * t ^ 2 - e * (g (1 / 2 + t) + g (1 / 2 - t) - 2 * g (1 / 2))) _
        (by simp) h1
      intro t
      have a := (free_slope s V D b hb.ne' hs (1 / 2 + t)).scomp t (up t)
      have c := (free_slope s V D b hb.ne' hs (1 / 2 - t)).scomp t (dn t)
      have d := (((hasDerivAt_id t).pow 3).const_mul K).div_const 3
      refine (d.sub (((a.sub c).sub ((hasDerivAt_id t).const_mul (2 * g (1 / 2)))).const_mul e)).congr_deriv ?_
      simp
      ring
    have := h2 (1 / 2) (by norm_num)
    norm_num at this
    linarith
  have a := side 1 (Or.inl rfl)
  have c := side (-1) (Or.inr rfl)
  rw [hK] at a c
  rw [abs_le]
  constructor <;> linarith

/-! ### A spring with a fourth power in it -/

/-- `c` and `q` are the squared widths of the classical and of the counted
    spring, `r` the fourth power's strength. To first order in `r` the motion adds
    `3r(q² − c²)` past the spring's own count. The count at the classical width
    reads `6rc(q − c)`, at the counted width `6rq(q − c)`. **Their mean is the
    truth**, whatever the frequency and the temperature. -/
theorem fourth_mean (r c q : ℝ) :
    3 * r * (q ^ 2 - c ^ 2) = (6 * r * c * (q - c) + 6 * r * q * (q - c)) / 2 := by
  ring

/-- What the count adds to a spring's width, over the classical width, at
    `h = hν/2kT`. `Count.lean` has it as `energy h - 1`. -/
noncomputable def wider (h : ℝ) : ℝ := h * (cosh h / sinh h) - 1

/-- The slope of `wider`: how the kinetic energy answers a change of the
    spring. -/
theorem wider_slope {h : ℝ} (hh : 0 < h) :
    HasDerivAt wider (cosh h / sinh h - h / sinh h ^ 2) h := by
  have hs : sinh h ≠ 0 := (sinh_pos_iff.2 hh).ne'
  have d := ((hasDerivAt_id h).mul ((Real.hasDerivAt_cosh h).div (Real.hasDerivAt_sinh h) hs)).sub_const 1
  unfold wider
  have e : sinh h * sinh h - cosh h * cosh h = -1 := by
    have := cosh_sq h
    linarith [sq (sinh h), sq (cosh h)]
  refine d.congr_deriv ?_
  simp only [id, Pi.div_apply]
  rw [e]
  field_simp
  ring

/-- **Why the mean, and why a half.** Along the road a spring's width grows as
    `wider`, and a change of the spring weighs as the slope of `wider`. The
    product, summed along the road, is half the square of `wider`: half of what
    the end of the road reads, at every `h`. -/
theorem gathered {h : ℝ} (hh : 0 < h) :
    HasDerivAt (fun x => wider x ^ 2 / 2) (wider h * (cosh h / sinh h - h / sinh h ^ 2)) h := by
  have d := ((wider_slope hh).pow 2).div_const 2
  refine d.congr_deriv ?_
  simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]
  ring

/-- **The mean for motions that answer one another.** `W i` is how much the count
    has widened motion `i` along the road, and `x i j` how a width of `i` moves the
    springs of `j`. A change of one answers a change of the other alike, so `x` is
    symmetric. Then the whole gathered along the road is half of what its end
    reads, for any number of motions. -/
theorem gathered_all {κ : Type*} (m : Finset κ) (x : κ → κ → ℝ) (hx : ∀ i j, x i j = x j i)
    (W : κ → ℝ → ℝ) (W' : κ → ℝ) (t : ℝ) (h : ∀ i, HasDerivAt (W i) (W' i) t) :
    HasDerivAt (fun u => (∑ i ∈ m, ∑ j ∈ m, x i j * (W i u * W j u)) / 2)
      (∑ i ∈ m, ∑ j ∈ m, x i j * (W i t * W' j)) t := by
  have d := (HasDerivAt.fun_sum (u := m) fun i _ => HasDerivAt.fun_sum (u := m) fun j _ =>
    (((h i).mul (h j)).const_mul (x i j))).div_const 2
  refine d.congr_deriv ?_
  have e : ∑ i ∈ m, ∑ j ∈ m, x i j * (W' i * W j t) = ∑ i ∈ m, ∑ j ∈ m, x i j * (W i t * W' j) := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
    rw [hx j i]
    ring
  simp only [mul_add, Finset.sum_add_distrib]
  rw [e]
  ring

/-- **A step's own ring.** Places that swing as `cos (n q)`, `q` the angle a step,
    are what a walk of steps makes of a spring whose own angle a step is
    `2 sin (q/2)`, and not `q`. The ear that takes `q` for the spring reads it too
    stiff. -/
theorem step_rings (a q : ℝ) :
    cos (a + q) - 2 * cos a + cos (a - q) = -(2 * sin (q / 2)) ^ 2 * cos a := by
  have e : cos q = 1 - 2 * sin (q / 2) ^ 2 := by
    have h1 := cos_two_mul (q / 2)
    have h2 := sin_sq_add_cos_sq (q / 2)
    rw [mul_div_cancel₀ q two_ne_zero] at h1
    linarith
  rw [cos_add, cos_sub, e]
  ring

/-- The ear is never under: the spring's own angle a step is at most the heard one. -/
theorem heard_high {q : ℝ} (hq : 0 ≤ q) : 2 * sin (q / 2) ≤ q := by
  have d : ∀ y : ℝ, HasDerivAt (fun y : ℝ => y - sin y) (1 - cos y) y := fun y =>
    (hasDerivAt_id' y).sub (Real.hasDerivAt_sin y)
  have up : Monotone (fun y : ℝ => y - sin y) :=
    monotone_of_deriv_nonneg (fun y => (d y).differentiableAt) fun y => by
      rw [(d y).deriv]
      linarith [cos_le_one y]
  have h := up (show (0 : ℝ) ≤ q / 2 by linarith)
  simp only [sin_zero, sub_zero] at h
  linarith

end CIRISHolon.Mean
