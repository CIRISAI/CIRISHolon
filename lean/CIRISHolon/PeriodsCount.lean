/-
CIRISHolon.PeriodsCount: how many modes return at each frame, on every grid (DISC-02-count; paper 2, Theorems
t:periods, t:axis, t:dyadic and t:rest).

`PeriodsEveryL` says which modes of the `L`-grid return and when. This file counts them.

PROVED (every `L ≥ 1`):

  * `table_every_L`       **the multiplicity table**: the modes first returning at frame `r` number
                          `PeriodsAllL.tableCount L r`, at every `r`.
  * `modesOn_32`          at `L = 32` the count is the census `Periods.modesOfPeriod`.
  * `returning_odd`, `returning_even`  how many modes return: `3 L - 2` on an odd grid; on an even one
                          `8 + 12 (L - 2)`, and `L³ - (L-2)³ - 24` more when `4 ∣ L`, and 96 more when `8 ∣ L`.
  * `dyadic_census`, `dyadic_census_small`  `L = 2^e`, `e ≥ 3`: `3 · 2^(f+1)` modes at frame `2^f`, `3 ≤ f ≤ e`; 4, 4,
                          `L³ - (L-2)³`, 48 and 48 at frames 1, 2, 4, 3 and 6.
  * `rest_count`          two of the three cosines are 0 at `12 L - 16` modes when `4 ∣ L`, and at none otherwise;
                          368 at `L = 32` (`rest_count_32`); there the frame's phase is `π / 2` (`rest_phase`).
  * `returning_eight`, `dyadic_never`  where `8 ∣ L` the returning modes number `6 L² + 64`; on `L = 2^e`, `e ≥ 3`,
                          `(L - 2)³ - 12 L - 56` modes never return.
  * `dyadic_returns_iff`  on `L = 2^e` the returning modes are exactly those of kinds (a), (b), (c) and (d)(ii).

One momentum is counted by the order of its root of unity: `φ(r)` momenta have order `r` when `r ∣ L`, and none
otherwise (`cnt_order`). On an even grid a shift by `L/2` changes the root's sign, so a sign in front does not change
the count (`cnt_order_sign`). Three momenta are counted by slices (`cnt3_slice`): fix the last two, count the first.
The kinds of mode in `PeriodsEveryL.ReturnKind` are made disjoint, and the three axes are alike (`cnt3_three`).

No `sorry`, no new axiom, no `native_decide`.
-/
import CIRISHolon.PeriodsEveryL
import Mathlib.Data.Nat.Totient

namespace CIRISHolon.PeriodsCount

open Real CIRISHolon.StraightLine CIRISHolon.Periods CIRISHolon.PeriodsAllL CIRISHolon.PeriodsEveryL
open scoped Classical

/-- The number of modes of the `L`-grid whose first return is at frame `r`. -/
noncomputable def modesOn (L r : ℕ) : ℕ :=
  (Finset.univ.filter fun n : Fin L × Fin L × Fin L =>
    HasPeriod (phase (latL L n.1) (latL L n.2.1) (latL L n.2.2)) r).card

/-! ## One momentum: the grid's momenta counted by the order of their roots -/

/-- The number of momenta of the `L`-grid with property `P`. -/
noncomputable def cnt (L : ℕ) (P : ℕ → Prop) : ℕ := (Finset.univ.filter fun n : Fin L => P n).card

theorem cnt_congr {L : ℕ} {P Q : ℕ → Prop} (h : ∀ n < L, (P n ↔ Q n)) : cnt L P = cnt L Q := by
  unfold cnt
  congr 1
  exact Finset.filter_congr fun n _ => h n n.2

theorem cnt_eq_range (L : ℕ) (P : ℕ → Prop) : cnt L P = ((Finset.range L).filter P).card := by
  unfold cnt
  refine Finset.card_bij (fun n _ => (n : ℕ)) ?_ ?_ ?_
  · intro n hn
    exact Finset.mem_filter.mpr ⟨Finset.mem_range.mpr n.2, (Finset.mem_filter.mp hn).2⟩
  · intro a _ b _ h; exact Fin.ext h
  · intro n hn
    rw [Finset.mem_filter, Finset.mem_range] at hn
    exact ⟨⟨n, hn.1⟩, Finset.mem_filter.mpr ⟨Finset.mem_univ _, hn.2⟩, rfl⟩

theorem cnt_false {L : ℕ} {P : ℕ → Prop} (h : ∀ n < L, ¬P n) : cnt L P = 0 := by
  unfold cnt
  rw [Finset.card_eq_zero, Finset.filter_eq_empty_iff]
  exact fun n _ => h n n.2

theorem orderOf_root (L n : ℕ) (hL : 0 < L) : orderOf (root L n) = L / L.gcd n := by
  have ho : orderOf (root L 1) = L := (root_one_primitive L hL).eq_orderOf.symm
  have hf : IsOfFinOrder (root L 1) := by
    rw [← orderOf_pos_iff, ho]; exact hL
  rw [root_eq_pow, hf.orderOf_pow, ho]

/-- **The momenta whose root has order `r`** number `φ(r)` when `r ∣ L`, and none otherwise. -/
theorem cnt_order (L r : ℕ) (hL : 0 < L) :
    cnt L (fun n => orderOf (root L n) = r) = if r ∣ L then Nat.totient r else 0 := by
  split_ifs with hr
  · have hr0 : 0 < r := Nat.pos_of_dvd_of_pos hr hL
    obtain ⟨d, rfl⟩ := hr
    have hd : 0 < d := Nat.pos_of_mul_pos_left hL
    have h := Nat.totient_div_of_dvd (n := r * d) (d := d) (dvd_mul_left d r)
    rw [Nat.mul_div_cancel _ hd] at h
    rw [h, cnt_eq_range]
    refine congrArg Finset.card (Finset.ext fun n => ?_)
    simp only [Finset.mem_filter]
    refine and_congr_right fun _ => ?_
    rw [orderOf_root _ _ hL]
    have hg : (r * d).gcd n ∣ r * d := Nat.gcd_dvd_left _ _
    have hg0 : 0 < (r * d).gcd n := Nat.gcd_pos_of_pos_left _ hL
    rw [Nat.div_eq_iff_eq_mul_left hg0 hg]
    exact ⟨fun h => (Nat.eq_of_mul_eq_mul_left hr0 h).symm, fun h => by rw [h]⟩
  · refine cnt_false fun n _ h => hr ?_
    rw [← h]; exact orderOf_dvd_of_pow_eq_one (root_pow_L L n hL)

theorem root_add (L a b : ℕ) : root L (a + b) = root L a * root L b := by
  rw [root_eq_pow L (a + b), pow_add, ← root_eq_pow, ← root_eq_pow]

theorem root_mod (L n : ℕ) (hL : 0 < L) : root L (n % L) = root L n := by
  conv_rhs => rw [← Nat.mod_add_div n L]
  rw [root_add, root_eq_pow L (L * _), pow_mul, (root_one_primitive L hL).pow_eq_one, one_pow, mul_one]

/-- On an even grid the half turn is a mode: its root is `-1`. -/
theorem root_half (q : ℕ) (hq : 0 < q) : root (2 * q) q = -1 := by
  have h2 : root (2 * q) q ^ 2 = 1 := (root_sq_eq_one_iff _ _ (by omega)).mpr dvd_rfl
  rcases sq_eq_one_iff.mp h2 with h | h
  · have := (root_pow_eq_one_iff (2 * q) q 1 (by omega)).mp (by rw [pow_one, h])
    have := Nat.le_of_dvd (by omega) this
    omega
  · exact h

/-- The shift by the half turn is a bijection of an even grid: it changes the root's sign. -/
theorem cnt_neg (L : ℕ) (hL : 0 < L) (h2 : 2 ∣ L) (P : ℂ → Prop) :
    cnt L (fun n => P (-root L n)) = cnt L (fun n => P (root L n)) := by
  obtain ⟨q, rfl⟩ := h2
  have hq : 0 < q := by omega
  have e : ∀ n, root (2 * q) ((n + q) % (2 * q)) = -root (2 * q) n := fun n => by
    rw [root_mod _ _ hL, root_add, root_half q hq]; ring
  have inv : ∀ n < 2 * q, ((n + q) % (2 * q) + q) % (2 * q) = n := fun n hn => by
    rcases Nat.lt_or_ge n q with h | h
    · rw [Nat.mod_eq_of_lt (by omega : n + q < 2 * q), show n + q + q = n + 2 * q by ring,
        Nat.add_mod_right, Nat.mod_eq_of_lt hn]
    · rw [Nat.mod_eq_sub_mod (by omega : 2 * q ≤ n + q), Nat.mod_eq_of_lt (by omega : n + q - 2 * q < 2 * q),
        show n + q - 2 * q + q = n by omega, Nat.mod_eq_of_lt hn]
  unfold cnt
  refine Finset.card_nbij' (fun n => ⟨(n + q) % (2 * q), Nat.mod_lt _ hL⟩)
    (fun n => ⟨(n + q) % (2 * q), Nat.mod_lt _ hL⟩) ?_ ?_ ?_ ?_
  · intro n hn; simpa [e] using hn
  · intro n hn; simpa [e] using hn
  · intro n _; exact Fin.ext (inv n n.2)
  · intro n _; exact Fin.ext (inv n n.2)

/-- With a sign `ε` in front, `ε = -1` only on an even grid, the count is the same. -/
theorem cnt_order_sign (L r : ℕ) (hL : 0 < L) (ε : ℂ) (hε : ε = 1 ∨ (ε = -1 ∧ 2 ∣ L)) :
    cnt L (fun n => orderOf (ε * root L n) = r) = if r ∣ L then Nat.totient r else 0 := by
  rw [← cnt_order L r hL]
  rcases hε with rfl | ⟨rfl, h2⟩
  · simp only [one_mul]
  · simp only [neg_one_mul]
    exact cnt_neg L hL h2 (fun z => orderOf z = r)

/-! ## The kinds of momentum, counted -/

/-- A grid cosine is a sign exactly when the root is. -/
theorem cos_eq_sign_iff (L n : ℕ) (x : ℝ) (hx : x ^ 2 = 1) :
    cos (latL L n) = x ↔ root L n = (x : ℂ) := by
  have hs := root_add_inv L n
  have hm := root_mul_inv L n
  constructor
  · intro h
    have h2 := root_sq_of_cos_sq L n (by rw [h, hx])
    have hv : rootInv L n = root L n := by linear_combination root L n * hm - rootInv L n * h2
    rw [hv, h] at hs
    linear_combination (1 / 2 : ℂ) * hs
  · intro h
    have h2 : root L n ^ 2 = 1 := by rw [h]; exact_mod_cast hx
    have hv : rootInv L n = root L n := by linear_combination root L n * hm - rootInv L n * h2
    rw [hv, h] at hs
    have : ((cos (latL L n) : ℝ) : ℂ) = (x : ℂ) := by linear_combination (-1 / 2 : ℂ) * hs
    exact_mod_cast this

theorem cnt_cos_one (L : ℕ) (hL : 0 < L) : cnt L (fun n => cos (latL L n) = 1) = 1 := by
  have h := cnt_order L 1 hL
  rw [ite_eq_left (one_dvd L), Nat.totient_one] at h
  rw [← h]
  refine cnt_congr fun n _ => ?_
  rw [cos_eq_sign_iff L n 1 (by norm_num), orderOf_eq_one_iff, Complex.ofReal_one]

theorem cnt_cos_sign (L : ℕ) (hL : 0 < L) (h2 : 2 ∣ L) (x : ℝ) (hx : x ^ 2 = 1) :
    cnt L (fun n => cos (latL L n) = x) = 1 := by
  rcases sq_eq_one_iff.mp hx with rfl | rfl
  · exact cnt_cos_one L hL
  · rw [← cnt_cos_one L hL, cnt_congr (fun n _ => cos_eq_sign_iff L n 1 (by norm_num)),
      cnt_congr (fun n _ => cos_eq_sign_iff L n (-1) (by norm_num)),
      ← cnt_neg L hL h2 (fun z => z = ((1 : ℝ) : ℂ))]
    refine cnt_congr fun n _ => ?_
    push_cast
    exact ⟨fun h => by rw [h, neg_neg], fun h => by rw [← h, neg_neg]⟩

theorem axis_iff_cos (L n : ℕ) (hL : 0 < L) : OnAxis L n ↔ cos (latL L n) ^ 2 = 1 := by
  rw [OnAxis, ← root_sq_eq_one_iff L n hL]
  exact ⟨cos_sq_of_root_sq L n, root_sq_of_cos_sq L n⟩

/-- On an odd grid the only momentum at `0` or `π` is 0. -/
theorem cos_axis_odd (L n : ℕ) (hL : 0 < L) (hodd : ¬2 ∣ L) (h : OnAxis L n) : cos (latL L n) = 1 := by
  have hc : Nat.Coprime L 2 := ((Nat.prime_two.coprime_iff_not_dvd).mpr hodd).symm
  have hd : L ∣ n := hc.dvd_of_dvd_mul_left h
  rw [cos_eq_sign_iff L n 1 (by norm_num)]
  have := (root_pow_eq_one_iff L n 1 hL).mpr (by simpa using hd)
  simpa using this

theorem cnt_or {L : ℕ} {P Q : ℕ → Prop} (h : ∀ n < L, P n → ¬Q n) :
    cnt L (fun n => P n ∨ Q n) = cnt L P + cnt L Q := by
  unfold cnt
  have hd : Disjoint (Finset.univ.filter fun n : Fin L => P n) (Finset.univ.filter fun n : Fin L => Q n) :=
    Finset.disjoint_filter.mpr fun n _ => h n n.2
  rw [← Finset.card_union_of_disjoint hd, ← Finset.filter_or]
  refine congrArg Finset.card (Finset.ext fun n => ?_)
  simp only [Finset.mem_filter]

/-- Momenta at `0` or `π`: one on an odd grid, two on an even one. -/
theorem cnt_axis (L : ℕ) (hL : 0 < L) : cnt L (OnAxis L) = if 2 ∣ L then 2 else 1 := by
  split_ifs with h2
  · rw [cnt_congr (Q := fun n => cos (latL L n) = 1 ∨ cos (latL L n) = -1)
      (fun n _ => by rw [axis_iff_cos L n hL, sq_eq_one_iff]), cnt_or (fun n _ h h' => by rw [h] at h'; norm_num at h'),
      cnt_cos_one L hL, cnt_cos_sign L hL h2 (-1) (by norm_num)]
  · rw [← cnt_cos_one L hL]
    refine cnt_congr fun n _ => ⟨cos_axis_odd L n hL h2, fun h => ?_⟩
    rw [axis_iff_cos L n hL, h]; norm_num

theorem orderOf_two_pow_root (L f n : ℕ) (hL : 0 < L) :
    orderOf (root L n) = 2 ^ (f + 1) ↔ L ∣ 2 ^ (f + 1) * n ∧ ¬L ∣ 2 ^ f * n := by
  rw [Nat.mul_comm _ n, Nat.mul_comm _ n, ← root_pow_eq_one_iff L n _ hL, ← root_pow_eq_one_iff L n _ hL]
  constructor
  · intro h
    refine ⟨by rw [← h]; exact pow_orderOf_eq_one _, fun hb => ?_⟩
    have hd := Nat.le_of_dvd (by positivity) (orderOf_dvd_of_pow_eq_one hb)
    rw [h, pow_succ] at hd
    have : 0 < 2 ^ f := by positivity
    omega
  · rintro ⟨h1, h2⟩
    have : Fact (Nat.Prime 2) := ⟨Nat.prime_two⟩
    exact orderOf_eq_prime_pow h2 h1

/-- Quarter turns: two when `4 ∣ L`. -/
theorem cnt_quarter (L : ℕ) (hL : 0 < L) : cnt L (Quarter L) = if 4 ∣ L then 2 else 0 := by
  have h := cnt_order L 4 hL
  rw [show Nat.totient 4 = 2 by decide] at h
  rw [← h]
  exact cnt_congr fun n _ => (orderOf_two_pow_root L 1 n hL).symm

/-- Odd multiples of `π/4`: four when `8 ∣ L`. -/
theorem cnt_eighth (L : ℕ) (hL : 0 < L) : cnt L (Eighth L) = if 8 ∣ L then 4 else 0 := by
  have h := cnt_order L 8 hL
  rw [show Nat.totient 8 = 4 by decide] at h
  rw [← h]
  exact cnt_congr fun n _ => (orderOf_two_pow_root L 2 n hL).symm

/-! ## Three momenta: counting by slices -/

/-- The number of modes of the `L`-grid with property `P`. -/
noncomputable def cnt3 (L : ℕ) (P : ℕ → ℕ → ℕ → Prop) : ℕ :=
  (Finset.univ.filter fun n : Fin L × Fin L × Fin L => P n.1 n.2.1 n.2.2).card

theorem cnt3_congr {L : ℕ} {P Q : ℕ → ℕ → ℕ → Prop}
    (h : ∀ a < L, ∀ b < L, ∀ c < L, (P a b c ↔ Q a b c)) : cnt3 L P = cnt3 L Q := by
  unfold cnt3
  congr 1
  exact Finset.filter_congr fun n _ => h _ n.1.2 _ n.2.1.2 _ n.2.2.2

theorem cnt3_false {L : ℕ} {P : ℕ → ℕ → ℕ → Prop} (h : ∀ a < L, ∀ b < L, ∀ c < L, ¬P a b c) :
    cnt3 L P = 0 := by
  unfold cnt3
  rw [Finset.card_eq_zero, Finset.filter_eq_empty_iff]
  exact fun n _ => h _ n.1.2 _ n.2.1.2 _ n.2.2.2

theorem cnt3_or {L : ℕ} {P Q : ℕ → ℕ → ℕ → Prop} (h : ∀ a < L, ∀ b < L, ∀ c < L, P a b c → ¬Q a b c) :
    cnt3 L (fun a b c => P a b c ∨ Q a b c) = cnt3 L P + cnt3 L Q := by
  unfold cnt3
  rw [← Finset.card_union_of_disjoint
    (Finset.disjoint_filter.mpr fun n _ => h _ n.1.2 _ n.2.1.2 _ n.2.2.2), ← Finset.filter_or]
  refine congrArg Finset.card (Finset.ext fun n => ?_)
  simp only [Finset.mem_filter]

theorem cnt3_not (L : ℕ) (P : ℕ → ℕ → ℕ → Prop) :
    cnt3 L P + cnt3 L (fun a b c => ¬P a b c) = L ^ 3 := by
  unfold cnt3
  rw [Finset.card_filter_add_card_filter_not]
  simp [Fintype.card_prod]; ring

theorem cnt_not (L : ℕ) (P : ℕ → Prop) : cnt L P + cnt L (fun n => ¬P n) = L := by
  unfold cnt
  rw [Finset.card_filter_add_card_filter_not]
  simp

/-- The order of the first two momenta does not matter to a count. -/
theorem cnt3_swap (L : ℕ) (P : ℕ → ℕ → ℕ → Prop) : cnt3 L (fun a b c => P b a c) = cnt3 L P := by
  unfold cnt3
  refine Finset.card_nbij' (fun n => (n.2.1, n.1, n.2.2)) (fun n => (n.2.1, n.1, n.2.2)) ?_ ?_ ?_ ?_
  · intro n hn; simpa using hn
  · intro n hn; simpa using hn
  · intro n _; rfl
  · intro n _; rfl

/-- Nor does turning the three momenta one place. -/
theorem cnt3_rot (L : ℕ) (P : ℕ → ℕ → ℕ → Prop) : cnt3 L (fun a b c => P b c a) = cnt3 L P := by
  unfold cnt3
  refine Finset.card_nbij' (fun n => (n.2.1, n.2.2, n.1)) (fun n => (n.2.2, n.1, n.2.1)) ?_ ?_ ?_ ?_
  · intro n hn; simpa using hn
  · intro n hn; simpa using hn
  · intro n _; rfl
  · intro n _; rfl

/-- **Counting by slices.** If every choice of the last two momenta leaves `k` choices of the first, the count is
    `k` times the number of choices of the last two. -/
theorem cnt3_slice (L k : ℕ) (B C : ℕ → Prop) (F : ℕ → ℕ → ℕ → Prop)
    (h : ∀ b < L, ∀ c < L, B b → C c → cnt L (fun a => F a b c) = k) :
    cnt3 L (fun a b c => B b ∧ C c ∧ F a b c) = cnt L B * cnt L C * k := by
  unfold cnt3
  rw [Finset.card_eq_sum_card_fiberwise (f := Prod.snd)
    (t := (Finset.univ.filter fun n : Fin L => B n) ×ˢ (Finset.univ.filter fun n : Fin L => C n))]
  · rw [Finset.sum_const_nat (m := k), Finset.card_product]
    · rfl
    · rintro ⟨b, c⟩ hbc
      simp only [Finset.mem_product, Finset.mem_filter, Finset.mem_univ, true_and] at hbc
      rw [← h b b.2 c c.2 hbc.1 hbc.2]
      unfold cnt
      refine Finset.card_nbij' (fun n => n.1) (fun a => (a, b, c)) ?_ ?_ ?_ ?_
      · rintro ⟨a, b', c'⟩ hn
        simp only [Finset.coe_filter, Finset.mem_filter, Finset.mem_univ, true_and, Set.mem_ofPred_eq,
          Prod.mk.injEq] at hn ⊢
        obtain ⟨⟨-, -, hF⟩, rfl, rfl⟩ := hn
        exact hF
      · intro a ha
        simp only [Finset.coe_filter, Finset.mem_filter, Finset.mem_univ, true_and, Set.mem_ofPred_eq] at ha ⊢
        exact ⟨⟨hbc.1, hbc.2, ha⟩, trivial⟩
      · rintro ⟨a, b', c'⟩ hn
        simp only [Finset.coe_filter, Finset.mem_filter, Finset.mem_univ, true_and, Set.mem_ofPred_eq,
          Prod.mk.injEq] at hn
        obtain ⟨-, rfl, rfl⟩ := hn
        rfl
      · intro a _; rfl
  · intro n hn
    simp only [Finset.coe_filter, Finset.mem_univ, true_and, Set.mem_ofPred_eq] at hn
    simp only [Finset.coe_product, Finset.coe_filter, Finset.mem_univ, true_and, Set.mem_prod, Set.mem_ofPred_eq]
    exact ⟨hn.1, hn.2.1⟩

/-- Three properties, one for each momentum: the count is the product. -/
theorem cnt3_prod (L : ℕ) (A B C : ℕ → Prop) :
    cnt3 L (fun a b c => B b ∧ C c ∧ A a) = cnt L B * cnt L C * cnt L A :=
  cnt3_slice L _ B C (fun a _ _ => A a) fun _ _ _ _ _ _ => rfl

/-! ## The kinds exclude one another -/

theorem not_quarter_of_axis {L n : ℕ} (h : OnAxis L n) : ¬Quarter L n := fun h' => h'.2 h

theorem not_eighth_of_axis {L n : ℕ} (h : OnAxis L n) : ¬Eighth L n := fun h' =>
  h'.2 (by rw [show 4 * n = 2 * (2 * n) by ring]; exact Dvd.dvd.mul_left h 2)

theorem not_eighth_of_quarter {L n : ℕ} (h : Quarter L n) : ¬Eighth L n := fun h' => h'.2 h.1

/-! ## The table -/

/-- The mode `(a, b, c)` of the `L`-grid first returns at frame `r`. -/
def Per (L r a b c : ℕ) : Prop := HasPeriod (phase (latL L a) (latL L b) (latL L c)) r

theorem modesOn_eq (L r : ℕ) : modesOn L r = cnt3 L (Per L r) := rfl

theorem per_swap (L r a b c : ℕ) : Per L r b a c ↔ Per L r a b c := by
  have h : frameCos (latL L b) (latL L a) (latL L c) = frameCos (latL L a) (latL L b) (latL L c) := by
    unfold frameCos; ring
  unfold Per phase; rw [h]

theorem per_rot (L r a b c : ℕ) : Per L r b c a ↔ Per L r a b c := by
  have h : frameCos (latL L b) (latL L c) (latL L a) = frameCos (latL L a) (latL L b) (latL L c) := by
    unfold frameCos; ring
  unfold Per phase; rw [h]

/-- A frame that is no first return time of the grid has no mode. -/
theorem modesOn_zero (L r : ℕ) (h1 : ¬r ∣ L) (h2 : ¬(8 ∣ L ∧ (r = 3 ∨ r = 6))) : modesOn L r = 0 := by
  rw [modesOn_eq]
  refine cnt3_false fun a ha b hb c hc h => ?_
  rcases exclusion L r ⟨(⟨a, ha⟩, ⟨b, hb⟩, ⟨c, hc⟩), h⟩ with h' | h'
  exacts [h1 h', h2 h']

theorem sq_sign {x y : ℝ} (hx : x ^ 2 = 1) (hy : y ^ 2 = 1) : (x * y) ^ 2 = 1 := by
  rw [mul_pow, hx, hy, one_mul]

/-- **Frames 1 and 2, any grid with the sign on it**: `δ = 1` is frame 1, `δ = -1` is frame 2. -/
theorem cnt3_cos_sign (L : ℕ) (hL : 0 < L) (δ : ℝ) (hδ : δ ^ 2 = 1) (h : 2 ∣ L ∨ δ = 1) :
    cnt3 L (fun a b c => OnAxis L b ∧ OnAxis L c ∧
      cos (latL L a) * cos (latL L b) * cos (latL L c) = δ) = if 2 ∣ L then 4 else 1 := by
  rw [cnt3_slice L 1, cnt_axis L hL]
  · split_ifs <;> rfl
  · intro b _ c _ hb hc
    have hs := sq_sign ((axis_iff_cos L b hL).mp hb) ((axis_iff_cos L c hL).mp hc)
    have e : ∀ x : ℝ, x * cos (latL L b) * cos (latL L c) = δ ↔ x = cos (latL L b) * cos (latL L c) * δ := by
      intro x
      constructor
      · intro h'; linear_combination cos (latL L b) * cos (latL L c) * h' - x * hs
      · intro h'; linear_combination cos (latL L b) * cos (latL L c) * h' + δ * hs
    simp only [e]
    by_cases h2 : 2 ∣ L
    · exact cnt_cos_sign L hL h2 _ (sq_sign hs hδ)
    · rw [cos_axis_odd L b hL h2 hb, cos_axis_odd L c hL h2 hc, h.resolve_left h2]
      simpa using cnt_cos_one L hL

theorem modesOn_one (L : ℕ) (hL : 0 < L) : modesOn L 1 = if 2 ∣ L then 4 else 1 := by
  rw [← cnt3_cos_sign L hL 1 (by norm_num) (Or.inr rfl), modesOn_eq]
  refine cnt3_congr fun a _ b _ c _ => ?_
  unfold Per
  constructor
  · intro h
    have h' := (period_one_or_two_iff L hL a b c).mp (Or.inl h)
    exact ⟨h'.2.1, h'.2.2, (period_one_iff _ _ _).mp h⟩
  · exact fun h => (period_one_iff _ _ _).mpr h.2.2

theorem modesOn_two (L : ℕ) (hL : 0 < L) (h2 : 2 ∣ L) : modesOn L 2 = 4 := by
  have h := cnt3_cos_sign L hL (-1) (by norm_num) (Or.inl h2)
  rw [ite_eq_left h2] at h
  rw [← h, modesOn_eq]
  refine cnt3_congr fun a _ b _ c _ => ?_
  unfold Per
  constructor
  · intro h
    have h' := (period_one_or_two_iff L hL a b c).mp (Or.inr h)
    exact ⟨h'.2.1, h'.2.2, (period_two_iff _ _ _).mp h⟩
  · exact fun h => (period_two_iff _ _ _).mpr h.2.2

/-- The modes with a quarter turn among their momenta, with the rest. -/
theorem cnt3_quarter (L : ℕ) :
    cnt3 L (fun a b c => Quarter L a ∨ Quarter L b ∨ Quarter L c) + (L - cnt L (Quarter L)) ^ 3 = L ^ 3 := by
  have h1 := cnt_not L (Quarter L)
  have h2 : cnt3 L (fun a b c => ¬(Quarter L a ∨ Quarter L b ∨ Quarter L c)) = (L - cnt L (Quarter L)) ^ 3 := by
    rw [show L - cnt L (Quarter L) = cnt L (fun n => ¬Quarter L n) by omega, pow_succ, sq, ← cnt3_prod]
    exact cnt3_congr fun a _ b _ c _ => by tauto
  rw [← h2]
  exact cnt3_not L _

theorem modesOn_four (L : ℕ) (hL : 0 < L) (h4 : 4 ∣ L) : modesOn L 4 = L ^ 3 - (L - 2) ^ 3 := by
  have h := cnt3_quarter L
  rw [cnt_quarter L hL, ite_eq_left h4] at h
  have h' : modesOn L 4 = cnt3 L (fun a b c => Quarter L a ∨ Quarter L b ∨ Quarter L c) :=
    cnt3_congr (P := Per L 4) fun a _ b _ c _ => period_four_iff L hL a b c
  omega

/-- One axis line's worth: two momenta at `0` or `π`, first return at frame `r`. -/
theorem cnt3_axis (L r : ℕ) (hL : 0 < L) (hr : 0 < r) :
    cnt3 L (fun a b c => OnAxis L b ∧ OnAxis L c ∧ Per L r a b c) =
      (if 2 ∣ L then 4 else 1) * (if r ∣ L then Nat.totient r else 0) := by
  rw [cnt3_slice L (if r ∣ L then Nat.totient r else 0), cnt_axis L hL]
  · congr 1; split_ifs <;> rfl
  · intro b _ c _ hb hc
    have hx := (axis_iff_cos L b hL).mp hb
    have hy := (axis_iff_cos L c hL).mp hc
    have hε : ((cos (latL L b) * cos (latL L c) : ℝ) : ℂ) = 1 ∨
        (((cos (latL L b) * cos (latL L c) : ℝ) : ℂ) = -1 ∧ 2 ∣ L) := by
      by_cases h2 : 2 ∣ L
      · rcases sq_eq_one_iff.mp (sq_sign hx hy) with h | h
        · left; rw [h]; norm_num
        · right; rw [h]; exact ⟨by norm_num, h2⟩
      · left; rw [cos_axis_odd L b hL h2 hb, cos_axis_odd L c hL h2 hc]; norm_num
    rw [← cnt_order_sign L r hL _ hε]
    refine cnt_congr fun a _ => ?_
    exact axis_period L _ _ a hx hy _ _ _ (by simp only [frameCos]; ring) r hr

/-- One axis and two eighths, at frame 3 (`δ = -1`) or 6 (`δ = 1`): sixteen modes when `8 ∣ L`. -/
theorem cnt3_eighth_sign (L : ℕ) (hL : 0 < L) (δ : ℝ) (hδ : δ ^ 2 = 1) :
    cnt3 L (fun a b c => Eighth L b ∧ Eighth L c ∧
      (OnAxis L a ∧ 2 * (cos (latL L a) * cos (latL L b) * cos (latL L c)) = δ)) = if 8 ∣ L then 16 else 0 := by
  have e8 : ∀ n, Eighth L n → 2 * cos (latL L n) ^ 2 = 1 := fun n h =>
    cos_sq_of_root_pow_four L n ((root_pow_four_eq_neg_one_iff L n hL).mpr h)
  rw [cnt3_slice L 1, cnt_eighth L hL]
  · split_ifs <;> rfl
  · intro b _ c _ hb hc
    have h8 : 8 ∣ L := by
      by_contra h
      have h0 := cnt_eighth L hL
      rw [ite_eq_right h, cnt_eq_range, Finset.card_eq_zero, Finset.filter_eq_empty_iff] at h0
      exact h0 (Finset.mem_range.mpr ‹b < L›) hb
    have hs : (2 * (cos (latL L b) * cos (latL L c))) ^ 2 = 1 := by
      linear_combination 2 * cos (latL L c) ^ 2 * e8 b hb + e8 c hc
    have hs' := sq_sign hs hδ
    refine Eq.trans (cnt_congr fun a _ => ?_) (cnt_cos_sign L hL (Dvd.dvd.trans (by norm_num) h8) _ hs')
    constructor
    · rintro ⟨-, h⟩
      linear_combination 2 * (cos (latL L b) * cos (latL L c)) * h - cos (latL L a) * hs
    · intro h
      refine ⟨by rw [axis_iff_cos L a hL, h]; exact hs', ?_⟩
      rw [h]; linear_combination δ * hs

theorem cnt3_eighth (L r : ℕ) (hL : 0 < L) :
    cnt3 L (fun a b c => Eighth L b ∧ Eighth L c ∧ (OnAxis L a ∧ Per L r a b c)) =
      if 8 ∣ L ∧ (r = 3 ∨ r = 6) then 16 else 0 := by
  by_cases h3 : r = 3
  · subst h3
    simp only [true_or, and_true]
    rw [← cnt3_eighth_sign L hL (-1) (by norm_num)]
    refine cnt3_congr fun a _ b _ c _ => ?_
    unfold Per
    rw [period_three_iff, frameCos]
    refine and_congr_right fun _ => and_congr_right fun _ => and_congr_right fun _ => ?_
    constructor <;> intro h <;> linarith
  · by_cases h6 : r = 6
    · subst h6
      simp only [or_true, and_true]
      rw [← cnt3_eighth_sign L hL 1 (by norm_num)]
      refine cnt3_congr fun a _ b _ c _ => ?_
      unfold Per
      rw [period_six_iff, frameCos]
      refine and_congr_right fun _ => and_congr_right fun _ => and_congr_right fun _ => ?_
      constructor <;> intro h <;> linarith
    · rw [ite_eq_right (by tauto)]
      refine cnt3_false fun a _ b _ c _ => ?_
      rintro ⟨hb, hc, ha, h⟩
      rcases (period_three_or_six_iff L hL a b c).mpr (Or.inr (Or.inl ⟨ha, hb, hc⟩)) with h' | h'
      · exact h3 (period_unique h h')
      · exact h6 (period_unique h h')

/-- A count of modes that splits over the three axes, by the symmetry of the three momenta. -/
theorem cnt3_three (L : ℕ) (P : ℕ → ℕ → ℕ → Prop)
    (h1 : ∀ a b c, P a b c → ¬P b a c) (h2 : ∀ a b c, P a b c → ¬P c a b) (h3 : ∀ a b c, P b a c → ¬P c a b) :
    cnt3 L (fun a b c => P a b c ∨ P b a c ∨ P c a b) = 3 * cnt3 L P := by
  rw [cnt3_or (P := P) (Q := fun a b c => P b a c ∨ P c a b)
      (fun a _ b _ c _ h h' => h'.elim (h1 a b c h) (h2 a b c h)),
    cnt3_or (P := fun a b c => P b a c) (Q := fun a b c => P c a b) (fun a _ b _ c _ h => h3 a b c h), cnt3_swap L P,
    show cnt3 L (fun a b c => P c a b) = cnt3 L P from (cnt3_rot L (fun a b c => P c a b)).symm]
  ring

/-- **Every frame from 3 on, except 4**: three axes, four choices (one on an odd grid) of the two momenta at `0` or
    `π`, and `φ(r)` of the third; and the 48 modes with two odd eighths at frames 3 and 6. -/
theorem modesOn_ge_three (L r : ℕ) (hL : 0 < L) (h3 : 3 ≤ r) (h4 : r ≠ 4) :
    modesOn L r = 3 * ((if 2 ∣ L then 4 else 1) * (if r ∣ L then Nat.totient r else 0)) +
      3 * (if 8 ∣ L ∧ (r = 3 ∨ r = 6) then 16 else 0) := by
  have not3 : ∀ a b c, OnAxis L a → OnAxis L b → OnAxis L c → ¬Per L r a b c := by
    intro a b c ha hb hc h
    rcases (period_one_or_two_iff L hL a b c).mpr ⟨ha, hb, hc⟩ with h' | h'
    · have := period_unique h h'; omega
    · have := period_unique h h'; omega
  have na := @not_eighth_of_axis L
  rw [← cnt3_axis L r hL (by omega), ← cnt3_eighth L r hL, ← cnt3_three, ← cnt3_three, ← cnt3_or, modesOn_eq]
  · refine cnt3_congr fun a _ b _ c _ => ?_
    have p1 := per_swap L r a b c
    have p2 := per_rot L r c a b
    constructor
    · intro h
      rcases kind_of_period L r hL a b c h with hq | (⟨x, y⟩ | ⟨x, y⟩ | ⟨x, y⟩) | (⟨x, y, z⟩ | ⟨x, y, z⟩ | ⟨x, y, z⟩)
      · exact absurd (period_unique h ((period_four_iff L hL a b c).mpr hq)) h4
      · exact Or.inl (Or.inr (Or.inr ⟨x, y, p2.mp h⟩))
      · exact Or.inl (Or.inr (Or.inl ⟨x, y, p1.mpr h⟩))
      · exact Or.inl (Or.inl ⟨x, y, h⟩)
      · exact Or.inr (Or.inl ⟨y, z, x, h⟩)
      · exact Or.inr (Or.inr (Or.inl ⟨y, z, x, p1.mpr h⟩))
      · exact Or.inr (Or.inr (Or.inr ⟨y, z, x, p2.mp h⟩))
    · rintro ((⟨-, -, h⟩ | ⟨-, -, h⟩ | ⟨-, -, h⟩) | (⟨-, -, -, h⟩ | ⟨-, -, -, h⟩ | ⟨-, -, -, h⟩))
      exacts [h, p1.mp h, p2.mpr h, h, p1.mp h, p2.mpr h]
  · rintro a _ b _ c _ (⟨x, y, -⟩ | ⟨x, y, -⟩ | ⟨x, y, -⟩) (⟨u, v, -⟩ | ⟨u, v, -⟩ | ⟨u, v, -⟩) <;>
      first | exact na x u | exact na x v | exact na y u | exact na y v
  · rintro a b c ⟨-, -, x, -⟩ ⟨u, -, -⟩; exact na x u
  · rintro a b c ⟨-, -, x, -⟩ ⟨u, -, -⟩; exact na x u
  · rintro a b c ⟨-, -, x, -⟩ ⟨-, u, -⟩; exact na x u
  · rintro a b c ⟨hb, hc, h⟩ ⟨ha, -, -⟩; exact not3 a b c ha hb hc h
  · rintro a b c ⟨hb, hc, h⟩ ⟨ha, -, -⟩; exact not3 a b c ha hb hc h
  · rintro a b c ⟨ha, hc, h⟩ ⟨-, hb, -⟩; exact not3 b a c hb ha hc h

/-- **The multiplicity table on every grid** (paper 2, Theorems t:periods (a) and t:axis). -/
theorem table_every_L (L : ℕ) (hL : 0 < L) (r : ℕ) : modesOn L r = tableCount L r := by
  have h2L : L % 2 = 1 ↔ ¬2 ∣ L := by omega
  unfold tableCount
  simp only [h2L]
  by_cases r1 : r = 1
  · subst r1; rw [modesOn_one L hL]; split_ifs <;> simp_all
  by_cases r2 : r = 2
  · subst r2
    by_cases h2 : 2 ∣ L
    · rw [modesOn_two L hL h2]; simp [h2]
    · rw [modesOn_zero L 2 h2 (by omega)]; simp [h2]
  by_cases r4 : r = 4
  · subst r4
    by_cases h4 : 4 ∣ L
    · have h2 : 2 ∣ L := by omega
      rw [modesOn_four L hL h4]; simp [h4, h2]
    · rw [modesOn_zero L 4 h4 (by omega)]; simp [h4]
  by_cases r0 : r = 0
  · subst r0
    have h0 : ¬0 ∣ L := by rw [zero_dvd_iff]; omega
    rw [modesOn_zero L 0 h0 (by omega)]; simp
  rw [modesOn_ge_three L r hL (by omega) r4]
  simp only [r1, r2, r4, or_self, false_and, ite_false]
  split_ifs <;> omega

/-- At 32 this is the census already proved. -/
theorem modesOn_32 (r : ℕ) : modesOn 32 r = Periods.modesOfPeriod r := by
  rw [table_every_L 32 (by norm_num) r, table_32]

/-! ## The modes that return, together -/

/-- The number of modes of the `L`-grid that return. -/
noncomputable def returning (L : ℕ) : ℕ :=
  (Finset.univ.filter fun n : Fin L × Fin L × Fin L =>
    ∃ r, HasPeriod (phase (latL L n.1) (latL L n.2.1) (latL L n.2.2)) r).card

/-- The returning modes by kind: a quarter turn somewhere; three momenta at `0` or `π`; exactly two of them, on three
    axes; one of them and two odd eighths, on three axes. -/
theorem returning_eq (L : ℕ) (hL : 0 < L) :
    returning L + (L - cnt L (Quarter L)) ^ 3 =
      L ^ 3 + cnt L (OnAxis L) ^ 3 +
        3 * (cnt L (OnAxis L) ^ 2 * (L - cnt L (OnAxis L) - cnt L (Quarter L))) +
        3 * (cnt L (Eighth L) ^ 2 * cnt L (OnAxis L)) := by
  have nq := @not_quarter_of_axis L
  have ne := @not_eighth_of_axis L
  have nqe := @not_eighth_of_quarter L
  have hN : cnt L (fun n => ¬(OnAxis L n ∨ Quarter L n)) = L - cnt L (OnAxis L) - cnt L (Quarter L) := by
    have h1 := cnt_not L (fun n => OnAxis L n ∨ Quarter L n)
    have h2 := cnt_or (L := L) (P := OnAxis L) (Q := Quarter L) fun n _ h => nq h
    omega
  have hT := cnt3_prod L (fun n => ¬(OnAxis L n ∨ Quarter L n)) (OnAxis L) (OnAxis L)
  have hA := cnt3_prod L (OnAxis L) (OnAxis L) (OnAxis L)
  have hE := cnt3_prod L (OnAxis L) (Eighth L) (Eighth L)
  have hT3 := cnt3_three L (fun a b c => OnAxis L b ∧ OnAxis L c ∧ ¬(OnAxis L a ∨ Quarter L a))
    (fun a b c h h' => h.2.2 (Or.inl h'.1)) (fun a b c h h' => h.2.2 (Or.inl h'.1))
    (fun a b c h h' => h.2.2 (Or.inl h'.2.1))
  have hE3 := cnt3_three L (fun a b c => Eighth L b ∧ Eighth L c ∧ OnAxis L a)
    (fun a b c h h' => ne h.2.2 h'.1) (fun a b c h h' => ne h.2.2 h'.1) (fun a b c h h' => ne h.2.2 h'.2.1)
  have hQ := cnt3_quarter L
  have key : returning L = cnt3 L (fun a b c => (Quarter L a ∨ Quarter L b ∨ Quarter L c)) +
      (cnt3 L (fun a b c => OnAxis L b ∧ OnAxis L c ∧ OnAxis L a) +
      (cnt3 L (fun a b c => (OnAxis L b ∧ OnAxis L c ∧ ¬(OnAxis L a ∨ Quarter L a)) ∨
        (OnAxis L a ∧ OnAxis L c ∧ ¬(OnAxis L b ∨ Quarter L b)) ∨
        (OnAxis L a ∧ OnAxis L b ∧ ¬(OnAxis L c ∨ Quarter L c))) +
      cnt3 L (fun a b c => (Eighth L b ∧ Eighth L c ∧ OnAxis L a) ∨ (Eighth L a ∧ Eighth L c ∧ OnAxis L b) ∨
        (Eighth L a ∧ Eighth L b ∧ OnAxis L c)))) := by
    rw [← cnt3_or, ← cnt3_or, ← cnt3_or]
    · refine cnt3_congr (P := fun a b c => ∃ r, Per L r a b c) fun a _ b _ c _ => ?_
      refine (returns_iff L hL a b c).trans ?_
      unfold ReturnKind
      have n1 := nq (n := a); have n2 := nq (n := b); have n3 := nq (n := c)
      clear nq ne nqe hN hT hA hE hT3 hE3 hQ
      generalize OnAxis L a = A1 at *; generalize OnAxis L b = A2 at *; generalize OnAxis L c = A3 at *
      generalize Quarter L a = Q1 at *; generalize Quarter L b = Q2 at *; generalize Quarter L c = Q3 at *
      generalize Eighth L a = E1 at *; generalize Eighth L b = E2 at *; generalize Eighth L c = E3 at *
      by_cases ha : A1 <;> by_cases hb : A2 <;> by_cases hc : A3 <;>
        simp only [ha, hb, hc, true_and, and_true, false_and, and_false, or_false, false_or, true_or, or_true,
          not_true_eq_false] <;> tauto
    · intro a _ b _ c _
      have n1 := nq (n := a); have n2 := nq (n := b); have n3 := nq (n := c)
      have m1 := nqe (n := a); have m2 := nqe (n := b); have m3 := nqe (n := c)
      clear nq ne nqe hN hT hA hE hT3 hE3 hQ
      generalize OnAxis L a = A1 at *; generalize OnAxis L b = A2 at *; generalize OnAxis L c = A3 at *
      generalize Quarter L a = Q1 at *; generalize Quarter L b = Q2 at *; generalize Quarter L c = Q3 at *
      generalize Eighth L a = E1 at *; generalize Eighth L b = E2 at *; generalize Eighth L c = E3 at *
      rintro (h | h | h) (⟨x, y, z⟩ | (⟨x, y, z⟩ | ⟨x, y, z⟩ | ⟨x, y, z⟩) | (⟨x, y, z⟩ | ⟨x, y, z⟩ | ⟨x, y, z⟩)) <;>
        tauto
    · intro a _ b _ c _
      have n1 := ne (n := a); have n2 := ne (n := b); have n3 := ne (n := c)
      clear nq ne nqe hN hT hA hE hT3 hE3 hQ
      generalize OnAxis L a = A1 at *; generalize OnAxis L b = A2 at *; generalize OnAxis L c = A3 at *
      generalize Quarter L a = Q1 at *; generalize Quarter L b = Q2 at *; generalize Quarter L c = Q3 at *
      generalize Eighth L a = E1 at *; generalize Eighth L b = E2 at *; generalize Eighth L c = E3 at *
      rintro ⟨h1, h2, h3⟩ ((⟨x, y, z⟩ | ⟨x, y, z⟩ | ⟨x, y, z⟩) | (⟨x, y, z⟩ | ⟨x, y, z⟩ | ⟨x, y, z⟩)) <;> tauto
    · intro a _ b _ c _
      have n1 := ne (n := a); have n2 := ne (n := b); have n3 := ne (n := c)
      clear nq ne nqe hN hT hA hE hT3 hE3 hQ
      generalize OnAxis L a = A1 at *; generalize OnAxis L b = A2 at *; generalize OnAxis L c = A3 at *
      generalize Quarter L a = Q1 at *; generalize Quarter L b = Q2 at *; generalize Quarter L c = Q3 at *
      generalize Eighth L a = E1 at *; generalize Eighth L b = E2 at *; generalize Eighth L c = E3 at *
      rintro (⟨x, y, z⟩ | ⟨x, y, z⟩ | ⟨x, y, z⟩) (⟨u, v, w⟩ | ⟨u, v, w⟩ | ⟨u, v, w⟩) <;> tauto
  rw [key, hA, hT3, hE3, hT, hE, hN]
  linear_combination hQ

/-- **Odd grids** (paper 2, Theorem t:periods (a)): `3 L - 2` modes return. -/
theorem returning_odd (L : ℕ) (hL : 0 < L) (hodd : Odd L) : returning L = 3 * L - 2 := by
  have h2 : ¬2 ∣ L := hodd.not_two_dvd_nat
  have h := returning_eq L hL
  rw [cnt_quarter L hL, cnt_axis L hL, cnt_eighth L hL, ite_eq_right h2, ite_eq_right (by omega : ¬4 ∣ L),
    ite_eq_right (by omega : ¬8 ∣ L)] at h
  simp only [Nat.sub_zero] at h
  omega

/-- **Even grids** (paper 2, Theorem t:axis): how many modes return. -/
theorem returning_even (L : ℕ) (hL : 0 < L) (heven : Even L) :
    returning L = 8 + 12 * (L - 2) + (if 4 ∣ L then L ^ 3 - (L - 2) ^ 3 - 24 else 0) +
      (if 8 ∣ L then 96 else 0) := by
  have h2 : 2 ∣ L := heven.two_dvd
  have h := returning_eq L hL
  rw [cnt_quarter L hL, cnt_axis L hL, cnt_eighth L hL, ite_eq_left h2] at h
  by_cases h4 : 4 ∣ L
  · obtain ⟨m, rfl⟩ : ∃ m, L = m + 4 := ⟨L - 4, by omega⟩
    have e : (m + 4) ^ 3 = (m + 4 - 2) ^ 3 + (6 * m ^ 2 + 36 * m + 56) := by
      rw [show m + 4 - 2 = m + 2 by omega]; ring
    simp only [h4, ite_true] at h ⊢
    split_ifs at h ⊢ <;> omega
  · have h8 : ¬8 ∣ L := by omega
    simp only [h4, h8, ite_false, Nat.sub_zero] at h ⊢
    omega

/-! ## Dyadic grids -/

/-- **Dyadic grids** (paper 2, Theorem t:dyadic): on `L = 2^e`, `e ≥ 3`, frame `2^f` with `3 ≤ f ≤ e` has
    `3 · 2^(f+1)` modes. -/
theorem dyadic_census (e : ℕ) (he : 3 ≤ e) (f : ℕ) (hf : 3 ≤ f) (hfe : f ≤ e) :
    modesOn (2 ^ e) (2 ^ f) = 3 * 2 ^ (f + 1) := by
  have _ := he
  obtain ⟨g, rfl⟩ : ∃ g, f = g + 3 := ⟨f - 3, by omega⟩
  obtain ⟨d, rfl⟩ : ∃ d, e = d + 1 := ⟨e - 1, by omega⟩
  have hd : 2 ^ (g + 3) ∣ 2 ^ (d + 1) := Nat.pow_dvd_pow 2 hfe
  have hp : 2 ^ (g + 3) = 8 * 2 ^ g := by ring
  have hg : 0 < 2 ^ g := by positivity
  have h2 : 2 ∣ 2 ^ (d + 1) := dvd_pow_self 2 (by omega)
  rw [modesOn_ge_three _ _ (by positivity) (by omega) (by omega), ite_eq_left h2, ite_eq_left hd,
    ite_eq_right (by omega), Nat.totient_prime_pow Nat.prime_two (by omega)]
  rw [show g + 3 - 1 = g + 2 by omega]
  ring

/-- **Dyadic grids, the other frames** (paper 2, Theorem t:dyadic): 4, 4, `L³ - (L-2)³`, 48 and 48 modes at frames
    1, 2, 4, 3 and 6. -/
theorem dyadic_census_small (e : ℕ) (he : 3 ≤ e) :
    modesOn (2 ^ e) 1 = 4 ∧ modesOn (2 ^ e) 2 = 4 ∧ modesOn (2 ^ e) 4 = (2 ^ e) ^ 3 - (2 ^ e - 2) ^ 3 ∧
      modesOn (2 ^ e) 3 = 48 ∧ modesOn (2 ^ e) 6 = 48 := by
  have hL : 0 < 2 ^ e := by positivity
  have h8 : 8 ∣ 2 ^ e := Nat.pow_dvd_pow 2 he
  have h3 : ¬3 ∣ 2 ^ e := fun h => by
    have := Nat.prime_three.dvd_of_dvd_pow h; omega
  have h6 : ¬6 ∣ 2 ^ e := fun h => h3 (Dvd.dvd.trans (by norm_num) h)
  have h2 : 2 ∣ 2 ^ e := Dvd.dvd.trans (by norm_num) h8
  refine ⟨?_, modesOn_two _ hL h2, modesOn_four _ hL (Dvd.dvd.trans (by norm_num) h8), ?_, ?_⟩
  · rw [modesOn_one _ hL, ite_eq_left h2]
  · rw [modesOn_ge_three _ _ hL (by norm_num) (by norm_num)]; simp [h3, h8]
  · rw [modesOn_ge_three _ _ hL (by norm_num) (by norm_num)]; simp [h6, h8]

/-! ## Rest -/

theorem quarter_iff_cos (L n : ℕ) (hL : 0 < L) : Quarter L n ↔ cos (latL L n) = 0 := by
  rw [Quarter, ← root_sq_eq_neg_one_iff L n hL]
  exact ⟨cos_of_root_sq_neg L n, root_sq_neg_of_cos L n⟩

/-- The number of modes of the `L`-grid with two of their three cosines 0: the modes at rest (`rest_iff`). -/
noncomputable def restModes (L : ℕ) : ℕ :=
  (Finset.univ.filter fun n : Fin L × Fin L × Fin L =>
    (cos (latL L n.1) = 0 ∧ cos (latL L n.2.1) = 0) ∨ (cos (latL L n.1) = 0 ∧ cos (latL L n.2.2) = 0) ∨
      (cos (latL L n.2.1) = 0 ∧ cos (latL L n.2.2) = 0)).card

/-- **Modes at rest** (paper 2, Theorem t:rest): `12 L - 16` when `4 ∣ L`, and none otherwise. -/
theorem rest_count (L : ℕ) (hL : 0 < L) : restModes L = if 4 ∣ L then 12 * L - 16 else 0 := by
  have hA := cnt3_prod L (Quarter L) (Quarter L) (Quarter L)
  have hT := cnt3_prod L (fun n => ¬Quarter L n) (Quarter L) (Quarter L)
  have hT3 := cnt3_three L (fun a b c => Quarter L b ∧ Quarter L c ∧ ¬Quarter L a)
    (fun a b c h h' => h.2.2 h'.1) (fun a b c h h' => h.2.2 h'.1) (fun a b c h h' => h.2.2 h'.2.1)
  have hN := cnt_not L (Quarter L)
  have key : restModes L = cnt3 L (fun a b c => Quarter L b ∧ Quarter L c ∧ Quarter L a) +
      cnt3 L (fun a b c => (Quarter L b ∧ Quarter L c ∧ ¬Quarter L a) ∨
        (Quarter L a ∧ Quarter L c ∧ ¬Quarter L b) ∨ (Quarter L a ∧ Quarter L b ∧ ¬Quarter L c)) := by
    rw [← cnt3_or]
    · unfold restModes cnt3
      refine congrArg Finset.card (Finset.ext fun n => ?_)
      simp only [Finset.mem_filter, ← quarter_iff_cos L _ hL]
      tauto
    · intro a _ b _ c _; tauto
  rw [key, hT3, hA, hT]
  rw [cnt_quarter L hL] at hN ⊢
  split_ifs at hN ⊢ with h4
  · have := Nat.le_of_dvd hL h4; omega
  · simp

/-- The grid's size at 32: 368 modes have two vanishing cosines. -/
theorem rest_count_32 : restModes 32 = 368 := by
  rw [rest_count 32 (by norm_num), ite_eq_left (by norm_num)]

/-- At a mode with two vanishing cosines the frame turns the wave by a quarter turn: `ω = π / 2`
    (paper 2, t:rest). -/
theorem rest_phase (k0 k1 k2 : ℝ)
    (h : (cos k0 = 0 ∧ cos k1 = 0) ∨ (cos k0 = 0 ∧ cos k2 = 0) ∨ (cos k1 = 0 ∧ cos k2 = 0)) :
    phase k0 k1 k2 = π / 2 := by
  have h0 : frameCos k0 k1 k2 = 0 := by
    rcases h with ⟨a, -⟩ | ⟨a, -⟩ | ⟨a, -⟩ <;> simp [frameCos, a]
  rw [phase, h0, Real.arccos_zero]

/-! ## Grids of a multiple of 8, and the modes that never return -/

/-- Where 8 divides `L` the returning modes number `6 L² + 64`. -/
theorem returning_eight (L : ℕ) (hL : 0 < L) (h8 : 8 ∣ L) : returning L = 6 * L ^ 2 + 64 := by
  obtain ⟨m, rfl⟩ := h8
  obtain ⟨k, rfl⟩ : ∃ k, m = k + 1 := ⟨m - 1, by omega⟩
  have heven : Even (8 * (k + 1)) := ⟨4 * (k + 1), by ring⟩
  rw [returning_even (8 * (k + 1)) hL heven, ite_eq_left ⟨2 * (k + 1), by ring⟩, ite_eq_left ⟨k + 1, rfl⟩]
  have e1 : 8 * (k + 1) - 2 = 8 * k + 6 := by omega
  have e2 : (8 * (k + 1)) ^ 3 - (8 * k + 6) ^ 3 = 384 * k ^ 2 + 672 * k + 296 := by
    apply Nat.sub_eq_of_eq_add; ring
  have e3 : 384 * k ^ 2 + 672 * k + 296 - 24 = 384 * k ^ 2 + 672 * k + 272 := by omega
  rw [e1, e2, e3]; ring

/-- **Dyadic grids, the modes that never return** (paper 2, t:dyadic): of the `L³` modes of the grid `L = 2^e`,
    `e ≥ 3`, exactly `(L - 2)³ - 12 L - 56` never return. -/
theorem dyadic_never (e : ℕ) (he : 3 ≤ e) :
    (2 ^ e) ^ 3 - returning (2 ^ e) = (2 ^ e - 2) ^ 3 - 12 * 2 ^ e - 56 := by
  obtain ⟨d, rfl⟩ : ∃ d, e = d + 3 := ⟨e - 3, by omega⟩
  have hpow : (2 : ℕ) ^ (d + 3) = 8 * 2 ^ d := by ring
  have h8 : (8 : ℕ) ∣ 2 ^ (d + 3) := ⟨2 ^ d, hpow⟩
  rw [returning_eight _ (by positivity) h8]
  obtain ⟨k, hk⟩ : ∃ k, (2 : ℕ) ^ (d + 3) = 8 * k + 8 := by
    have hd : 0 < (2 : ℕ) ^ d := by positivity
    exact ⟨2 ^ d - 1, by omega⟩
  rw [hk]
  have e1 : 8 * k + 8 - 2 = 8 * k + 6 := by omega
  have lhs : (8 * k + 8) ^ 3 - (6 * (8 * k + 8) ^ 2 + 64) = 512 * k ^ 3 + 1152 * k ^ 2 + 768 * k + 64 := by
    apply Nat.sub_eq_of_eq_add; ring
  have rhs : (8 * k + 6) ^ 3 - 12 * (8 * k + 8) - 56 = 512 * k ^ 3 + 1152 * k ^ 2 + 768 * k + 64 := by
    have h : (8 * k + 6) ^ 3 = 512 * k ^ 3 + 1152 * k ^ 2 + 768 * k + 64 + 56 + 12 * (8 * k + 8) := by ring
    rw [h]; omega
  rw [e1, lhs, rhs]

/-! ## Dyadic grids: the returning modes by kind -/

/-- On a dyadic grid a momentum is `0` or `π`, or a quarter turn, or `2 π a / 2^f` with `a` odd and
    `3 ≤ f ≤ e`. -/
theorem dyadic_momentum (e n : ℕ) :
    OnAxis (2 ^ e) n ∨ Quarter (2 ^ e) n ∨ ∃ f, 3 ≤ f ∧ f ≤ e ∧ OddOver (2 ^ e) f n := by
  classical
  have hex : ∃ f, 2 ^ e ∣ 2 ^ f * n := ⟨e, Dvd.intro _ rfl⟩
  obtain ⟨f, hfs, hmin⟩ : ∃ f, 2 ^ e ∣ 2 ^ f * n ∧ ∀ g, g < f → ¬2 ^ e ∣ 2 ^ g * n :=
    ⟨Nat.find hex, Nat.find_spec hex, fun g hg => Nat.find_min hex hg⟩
  have hfe : f ≤ e := by
    by_contra hlt
    exact hmin e (by omega) (Dvd.intro _ rfl)
  rcases (by omega : f = 0 ∨ f = 1 ∨ f = 2 ∨ 3 ≤ f) with rfl | rfl | rfl | h3
  · left
    have h : 2 ^ e ∣ n := by simpa using hfs
    exact Dvd.dvd.mul_left h 2
  · left
    have h : 2 ^ e ∣ 2 * n := by simpa using hfs
    exact h
  · right; left
    have h4 : 2 ^ e ∣ 4 * n := by simpa using hfs
    have h2 : ¬2 ^ e ∣ 2 * n := by simpa using hmin 1 (by norm_num)
    exact And.intro h4 h2
  · right; right
    exact ⟨f, h3, hfe, And.intro hfs (hmin (f - 1) (by omega))⟩

/-- **Dyadic grids, the returning modes** (paper 2, t:dyadic): on `L = 2^e` a mode returns exactly when it is of
    kind (a), (b), (c) or (d)(ii) of t:modes: every momentum `0` or `π`; some momentum a quarter turn; two momenta
    `0` or `π` and the third `2 π a / 2^f` with `a` odd, `3 ≤ f ≤ e`; one momentum `0` or `π` and two odd eighths. -/
theorem dyadic_returns_iff (e : ℕ) (n₀ n₁ n₂ : ℕ) :
    (∃ r, HasPeriod (phase (latL (2 ^ e) n₀) (latL (2 ^ e) n₁) (latL (2 ^ e) n₂)) r) ↔
      (OnAxis (2 ^ e) n₀ ∧ OnAxis (2 ^ e) n₁ ∧ OnAxis (2 ^ e) n₂) ∨
      (Quarter (2 ^ e) n₀ ∨ Quarter (2 ^ e) n₁ ∨ Quarter (2 ^ e) n₂) ∨
      (∃ f, 3 ≤ f ∧ f ≤ e ∧ ((OnAxis (2 ^ e) n₀ ∧ OnAxis (2 ^ e) n₁ ∧ OddOver (2 ^ e) f n₂) ∨
        (OnAxis (2 ^ e) n₀ ∧ OnAxis (2 ^ e) n₂ ∧ OddOver (2 ^ e) f n₁) ∨
        (OnAxis (2 ^ e) n₁ ∧ OnAxis (2 ^ e) n₂ ∧ OddOver (2 ^ e) f n₀))) ∨
      ((OnAxis (2 ^ e) n₀ ∧ Eighth (2 ^ e) n₁ ∧ Eighth (2 ^ e) n₂) ∨
        (OnAxis (2 ^ e) n₁ ∧ Eighth (2 ^ e) n₀ ∧ Eighth (2 ^ e) n₂) ∨
        (OnAxis (2 ^ e) n₂ ∧ Eighth (2 ^ e) n₀ ∧ Eighth (2 ^ e) n₁)) := by
  rw [returns_iff (2 ^ e) (by positivity)]
  unfold ReturnKind
  constructor
  · rintro (hq | ht | he)
    · exact Or.inr (Or.inl hq)
    · rcases ht with ⟨a, b⟩ | ⟨a, b⟩ | ⟨a, b⟩
      · rcases dyadic_momentum e n₂ with c | c | ⟨f, h3, hfe, c⟩
        · exact Or.inl ⟨a, b, c⟩
        · exact Or.inr (Or.inl (Or.inr (Or.inr c)))
        · exact Or.inr (Or.inr (Or.inl ⟨f, h3, hfe, Or.inl ⟨a, b, c⟩⟩))
      · rcases dyadic_momentum e n₁ with c | c | ⟨f, h3, hfe, c⟩
        · exact Or.inl ⟨a, c, b⟩
        · exact Or.inr (Or.inl (Or.inr (Or.inl c)))
        · exact Or.inr (Or.inr (Or.inl ⟨f, h3, hfe, Or.inr (Or.inl ⟨a, b, c⟩)⟩))
      · rcases dyadic_momentum e n₀ with c | c | ⟨f, h3, hfe, c⟩
        · exact Or.inl ⟨c, a, b⟩
        · exact Or.inr (Or.inl (Or.inl c))
        · exact Or.inr (Or.inr (Or.inl ⟨f, h3, hfe, Or.inr (Or.inr ⟨a, b, c⟩)⟩))
    · exact Or.inr (Or.inr (Or.inr he))
  · rintro (⟨a, b, -⟩ | hq | ⟨f, -, -, h⟩ | he)
    · exact Or.inr (Or.inl (Or.inl ⟨a, b⟩))
    · exact Or.inl hq
    · rcases h with ⟨a, b, -⟩ | ⟨a, b, -⟩ | ⟨a, b, -⟩
      · exact Or.inr (Or.inl (Or.inl ⟨a, b⟩))
      · exact Or.inr (Or.inl (Or.inr (Or.inl ⟨a, b⟩)))
      · exact Or.inr (Or.inl (Or.inr (Or.inr ⟨a, b⟩)))
    · exact Or.inr (Or.inr he)

end CIRISHolon.PeriodsCount
