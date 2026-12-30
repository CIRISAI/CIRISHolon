/-
CIRISHolon.CopiesAreClasses: the three copies are the three classes of sites, and one read touches one of them.

`OneClass.one_class_read` says that a read on one class of sites leaves a state on another class alone, and it is GIVEN
that the state vanishes off its class. This file proves the step it is given. The class parts are cut from any field, the
walk with a step of three cells keeps them, they are the Fourier combinations of the field's three copies, a read placed
on one class never touches the other two, and the read's rate matrix on the three copies comes out as `Locks.rate`.
It is paper 7's keystone (`archive/2026-12-15f/papers/7/three_copies_one_read.tex`: T1, T2, "Rank one") on fields.

THE OBJECTS, and the library's.
  * Sites are `StraightLine.Site = Z^3`, in half-cells of the fine lattice; the class of a site is `KTNoMixing.cls`, the
    paper's `l = 2(x₁ + x₂ + x₃) mod 3`. The walk on the tripled lattice is the walk with every hop three times as long
    (`DriveGalois.longHops 3`).
  * The copies are taken under the square of the paper's fine shift, which generates the same group of three once the
    full turn `(-1)^{halfSum}` is set aside: `copy j` multiplies a site by `chi x ^ j`, `chi x = ω^{cls x}`, and
    `finePhase x ^ 2 = chi x`, `finePhase x ^ 3 = (-1)^{halfSum x}`. So `copy 1` here is the paper's copy 2, and
    `copy 2` is its copy 1 up to that sign. The paper's class `l` in `ω^{l(a-b)}` therefore stands here as `2 l`.

PROVED.
  Part A, for any spin rule on any additive group.
  * `hop_part`, `run_part`, `run_longHops_part`   hops of sizes divisible by three keep each class part.
  * `part_add_part_add_part`, `part_unique`       the three parts split every field, in one way.
  * `hop_place`, `run_place`                      on each coset `3 y + r` the walk with a step of three is the walk itself,
                                                  and every site lies in exactly one coset (`existsUnique_place`).
  Part B.
  * `finePhase_sq`, `finePhase_cube`              the class phase is the square of the fine shift.
  * `run_copy`                                    the three copies of a field walk alike (spin rule linear, step of three).
  * `part_eq_fourier`, `copy_eq_parts`, `span_copies_eq_span_parts`
                                                  the class parts are the Fourier combinations of the copies, and back.
  Part C.
  * `plane_cls`, `plane_cls_of_frame`             the read's plane stays in one class (T2, on the sites).
  * `never_touched`, `never_taken`                off the read's class a class part walks as if there were no read, and
                                                  gives the read nothing: any schedule, any field.
  * `take_part`                                   the read's take on the three class parts is `(take, 0, 0)`.
  * `rate_entry`, `rateMatrix_eq`                 the matrix of the read's amplitudes between the copies is `Locks.rate`.
  * `rateMatrix_rank`, `rateMatrix_class_vector`, `rateMatrix_other_class`
                                                  so it has rank one, one heavy vector and two that it sends to zero.
  * `one_read_one_class`                          the statements above in one.

ITS LIMITS. That a read has a place is the paper's premise A1, and the read's shape is its channel C1; neither is in Lean.
That a rate is a Dirac mass is its premise R-ONE; it is not in Lean. Here a read is any pair of on-site operators, the
identity and zero off one class, and `take` is the squared length of what the second one gives. The size of the one rate is
a run (1,296 of 1,296 modes), not this file's. The file is about the walk on the infinite grid `Z^3`, with finitely
supported fields where sums are taken.
The paper's copies are three modes, orthogonal and of one length; here they are the three copies of one finitely
supported field as they stand, not made orthonormal, and the rate matrix is that of the read between them.

No `sorry`, no new axiom, no `native_decide`.
-/
import CIRISHolon.KTNoMixing
import CIRISHolon.DriveGalois
import CIRISHolon.WalkCurrent
import CIRISHolon.OneClass

namespace CIRISHolon.CopiesAreClasses

open CIRISHolon.StraightLine
open CIRISHolon.KTNoMixing (halfSum cls finePhase)
open CIRISHolon.DriveGalois (longHops)

noncomputable section

/-! ## Part A. The walk with a step of three keeps the classes -/

section Classes

variable {V : Type} [AddCommGroup V]

/-- A field that lives on the sites of class `c`. -/
def OnClass (c : ZMod 3) (ψ : Site → V) : Prop := ∀ x, cls x ≠ c → ψ x = 0

/-- The class part of a field: the field on the sites of class `c`, zero elsewhere. -/
def part (c : ZMod 3) (ψ : Site → V) : Site → V := fun x => if cls x = c then ψ x else 0

/-- A move of `n` half-cells adds `n` to the sum of the coordinates, along whichever axis. -/
theorem halfSum_move (a : Axis) (n : ℤ) (x : Site) : halfSum (move a n x) = halfSum x + n := by
  fin_cases a <;> simp [halfSum, move] <;> ring

/-- A move by a multiple of three half-cells keeps a site's class. -/
theorem cls_move (a : Axis) {n : ℤ} (hn : 3 ∣ n) (x : Site) : cls (move a n x) = cls x := by
  have h : ((n : ℤ) : ZMod 3) = 0 := (ZMod.intCast_zmod_eq_zero_iff_dvd n 3).2 hn
  rw [cls, cls, halfSum_move, Int.cast_add, h, add_zero]

/-- **A hop by a multiple of three keeps each class part.** -/
theorem hop_part (S : Spin V) (a : Axis) {n : ℤ} (hn : 3 ∣ n) (c : ZMod 3) (ψ : Site → V) :
    hop S a n (part c ψ) = part c (hop S a n ψ) := by
  funext x
  simp only [hop, part, cls_move a hn, cls_move a ((dvd_neg).2 hn)]
  split_ifs
  · rfl
  · rw [WalkCurrent.up_zero, WalkCurrent.dn_zero, add_zero]

/-- **A walk whose hops are all multiples of three keeps each class part.** -/
theorem run_part (S : Spin V) (c : ZMod 3) :
    ∀ (l : List SubStep), (∀ s ∈ l, 3 ∣ s.size) → ∀ ψ : Site → V, run S l (part c ψ) = part c (run S l ψ)
  | [], _, _ => rfl
  | s :: l, h, ψ => by
    have hs : (3 : ℤ) ∣ (s.size : ℤ) := by exact_mod_cast h s List.mem_cons_self
    rw [run_cons, run_cons, hop_part S s.axis hs,
      run_part S c l (fun t ht => h t (List.mem_cons_of_mem _ ht))]

/-- Every hop of the tripled walk is a multiple of three. -/
theorem three_dvd_longHops (l : List SubStep) : ∀ s ∈ longHops 3 l, 3 ∣ s.size := by
  intro s hs
  obtain ⟨t, _, rfl⟩ := List.mem_map.1 hs
  exact dvd_mul_right 3 t.size

/-- **The tripled walk keeps each class part**, for every list of sub-steps. -/
theorem run_longHops_part (S : Spin V) (c : ZMod 3) (l : List SubStep) (ψ : Site → V) :
    run S (longHops 3 l) (part c ψ) = part c (run S (longHops 3 l) ψ) :=
  run_part S c _ (three_dvd_longHops l) ψ

/-- A frame of the tripled walk keeps each class part. -/
theorem frame_part (S : Spin V) (c : ZMod 3) (r : Fin 3) (ψ : Site → V) :
    run S (longHops 3 (frame r)) (part c ψ) = part c (run S (longHops 3 (frame r)) ψ) :=
  run_longHops_part S c _ ψ

/-- The beat of the tripled walk keeps each class part. -/
theorem beat_part (S : Spin V) (c : ZMod 3) (ψ : Site → V) :
    run S (longHops 3 beat) (part c ψ) = part c (run S (longHops 3 beat) ψ) :=
  run_longHops_part S c _ ψ

/-- A class part lives on its class. -/
theorem part_onClass (c : ZMod 3) (ψ : Site → V) : OnClass c (part c ψ) := fun _ hx => ite_eq_right hx

/-- A field on a class is its own class part. -/
theorem part_of_onClass {c : ZMod 3} {ψ : Site → V} (h : OnClass c ψ) : part c ψ = ψ := by
  funext x
  by_cases hx : cls x = c
  · exact ite_eq_left hx
  · rw [h x hx]; exact ite_eq_right hx

/-- **A field on one class stays on it** under every walk whose hops are multiples of three. -/
theorem run_onClass (S : Spin V) (c : ZMod 3) (l : List SubStep) (hl : ∀ s ∈ l, 3 ∣ s.size) (ψ : Site → V)
    (h : OnClass c ψ) : OnClass c (run S l ψ) := by
  rw [← part_of_onClass h, run_part S c l hl]
  exact part_onClass c _

/-- **The three class parts add up to the field.** -/
theorem part_add_part_add_part (ψ : Site → V) : ψ = part 0 ψ + part 1 ψ + part 2 ψ := by
  funext x
  have h : ∀ d : ZMod 3, d = 0 ∨ d = 1 ∨ d = 2 := by decide
  have h01 : (0 : ZMod 3) ≠ 1 := by decide
  have h02 : (0 : ZMod 3) ≠ 2 := by decide
  have h12 : (1 : ZMod 3) ≠ 2 := by decide
  rcases h (cls x) with e | e | e <;> simp [part, e, h01, h02, h12, h01.symm, h02.symm, h12.symm]

/-- A class part of a class part: the part again on the same class, zero on another. -/
theorem part_part (c c' : ZMod 3) (ψ : Site → V) : part c (part c' ψ) = if c = c' then part c ψ else 0 := by
  funext x
  by_cases hc : c = c'
  · subst hc
    simp only [part, ite_true]
    split_ifs <;> rfl
  · simp only [ite_eq_right hc, part, Pi.zero_apply]
    split_ifs with h1 h2
    · exact absurd (h1.symm.trans h2) hc
    · rfl
    · rfl

theorem part_add (c : ZMod 3) (ψ φ : Site → V) : part c (ψ + φ) = part c ψ + part c φ := by
  funext x
  simp only [part, Pi.add_apply]
  split_ifs
  · rfl
  · rw [add_zero]

/-- **The splitting is unique**: fields on the three classes that add up to `ψ` are its class parts. -/
theorem part_unique (ψ : Site → V) (φ : ZMod 3 → Site → V) (hφ : ∀ c, OnClass c (φ c))
    (h : ψ = φ 0 + φ 1 + φ 2) (c : ZMod 3) : φ c = part c ψ := by
  have e : ∀ c', part c (φ c') = if c = c' then φ c' else 0 := by
    intro c'
    conv_lhs => rw [← part_of_onClass (hφ c'), part_part]
    split_ifs with hc
    · rw [hc, part_of_onClass (hφ c')]
    · rfl
  have h3 : ∀ d : ZMod 3, d = 0 ∨ d = 1 ∨ d = 2 := by decide
  have h01 : (0 : ZMod 3) ≠ 1 := by decide
  have h02 : (0 : ZMod 3) ≠ 2 := by decide
  have h12 : (1 : ZMod 3) ≠ 2 := by decide
  rw [h, part_add, part_add, e, e, e]
  rcases h3 c with rfl | rfl | rfl <;> simp [h01, h02, h12, h01.symm, h02.symm, h12.symm]

/-! ### Each coset carries the walk itself -/

/-- The site `3 y + r`. -/
def place (r y : Site) : Site := fun b => 3 * y b + r b

/-- Moving by `n` and then placing is placing and then moving by `3 n`. -/
theorem place_move (r : Site) (a : Axis) (n : ℤ) (y : Site) :
    place r (move a n y) = move a (3 * n) (place r y) := by
  funext b
  simp only [place, move]
  split_ifs <;> ring

/-- **On each coset a hop three times as long is the walk's own hop.** -/
theorem hop_place (S : Spin V) (a : Axis) (n : ℤ) (r : Site) (ψ : Site → V) :
    (hop S a (3 * n) ψ) ∘ place r = hop S a n (ψ ∘ place r) := by
  funext y
  simp only [Function.comp_apply, hop, place_move, mul_neg]

/-- **On each coset the walk with a step of three is the walk itself**, for every list of sub-steps and every field on
`Z^3`: `ForcedThree.step_three_is_the_walk_on_a_class` in three dimensions. -/
theorem run_place (S : Spin V) (r : Site) :
    ∀ (l : List SubStep) (ψ : Site → V), (run S (longHops 3 l) ψ) ∘ place r = run S l (ψ ∘ place r)
  | [], _ => rfl
  | s :: l, ψ => by
    have e : longHops 3 (s :: l) = ⟨s.axis, 3 * s.size⟩ :: longHops 3 l := rfl
    have c : (((3 * s.size : ℕ)) : ℤ) = 3 * (s.size : ℤ) := by push_cast; rfl
    rw [e, run_cons, run_cons, run_place S r l, c, hop_place]

/-- A coset lies in one class. -/
theorem cls_place (r y : Site) : cls (place r y) = cls r := by
  have h : halfSum (place r y) = halfSum r + 3 * halfSum y := by simp only [halfSum, place]; ring
  have h3 : ((3 * halfSum y : ℤ) : ZMod 3) = 0 :=
    (ZMod.intCast_zmod_eq_zero_iff_dvd _ 3).2 (dvd_mul_right 3 _)
  rw [cls, cls, h, Int.cast_add, h3, add_zero]

/-- A placing loses nothing. -/
theorem place_injective (r : Site) : Function.Injective (place r) := by
  intro y y' h
  funext b
  have := congrFun h b
  simp only [place] at this
  omega

/-- Every site is placed: on the coset of its remainders, at its quotients. -/
theorem place_emod (x : Site) : place (fun b => x b % 3) (fun b => x b / 3) = x := by
  funext b
  exact Int.mul_ediv_add_emod (x b) 3

/-- And in no other way. -/
theorem eq_of_place {r y x : Site} (hr : ∀ b, r b % 3 = r b) (h : place r y = x) :
    r = (fun b => x b % 3) ∧ y = fun b => x b / 3 := by
  subst h
  constructor <;> funext b <;> have := hr b <;> simp only [place] <;> omega

/-- **Every site is `3 y + r` for exactly one pair** with each `r b` one of `0, 1, 2`. -/
theorem existsUnique_place (x : Site) :
    ∃! p : Site × Site, (∀ b, p.1 b = 0 ∨ p.1 b = 1 ∨ p.1 b = 2) ∧ place p.1 p.2 = x := by
  refine ⟨(fun b => x b % 3, fun b => x b / 3), ⟨fun b => ?_, place_emod x⟩, ?_⟩
  · show x b % 3 = 0 ∨ x b % 3 = 1 ∨ x b % 3 = 2
    omega
  · rintro ⟨r, y⟩ ⟨hr, h⟩
    have hr' : ∀ b, r b % 3 = r b := fun b => by
      have : r b = 0 ∨ r b = 1 ∨ r b = 2 := hr b
      omega
    obtain ⟨e1, e2⟩ := eq_of_place hr' h
    exact Prod.ext e1 e2

end Classes

/-! ## Part B. The copies are the classes -/

/-- The class phase of a site, `ω^{cls x}`. -/
def chi (x : Site) : ℂ := Locks.omega ^ (cls x).val

theorem omega_ne_zero : Locks.omega ≠ 0 := Complex.exp_ne_zero _

/-- The class phase is `ω` to the half-sum itself. -/
theorem chi_eq_zpow (x : Site) : chi x = Locks.omega ^ halfSum x := by
  have h : (((cls x).val : ℕ) : ℤ) = halfSum x % 3 := by
    have := ZMod.val_intCast (n := 3) (halfSum x)
    simpa [cls] using this
  have h3 : Locks.omega ^ (3 : ℤ) = 1 := by exact_mod_cast Locks.omega_cube
  rw [chi, ← zpow_natCast, h]
  conv_rhs => rw [← Int.mul_ediv_add_emod (halfSum x) 3, zpow_add₀ omega_ne_zero, zpow_mul, h3, one_zpow, one_mul]

/-- **The square of the fine shift is the class phase**: it depends on the site's class alone. -/
theorem finePhase_sq (x : Site) : finePhase x ^ 2 = Locks.omega ^ halfSum x ∧ finePhase x ^ 2 = chi x := by
  have h : finePhase x ^ 2 = Locks.omega ^ halfSum x := by
    rw [finePhase, Locks.omega, ← Complex.exp_natCast_mul, ← Complex.exp_intCast_mul]
    congr 1
    push_cast
    ring
  exact ⟨h, h.trans (chi_eq_zpow x).symm⟩

/-- **The cube of the fine shift is the sign of the half-sum**: the paper's `F_d ^ 3 = ± 1`. -/
theorem finePhase_cube (x : Site) : finePhase x ^ 3 = (-1) ^ halfSum x := by
  rw [finePhase, ← Complex.exp_pi_mul_I, ← Complex.exp_natCast_mul, ← Complex.exp_intCast_mul]
  congr 1
  push_cast
  ring

theorem chi_cube (x : Site) : chi x ^ 3 = 1 := by
  rw [chi, ← pow_mul, mul_comm, pow_mul, Locks.omega_cube, one_pow]

/-- The class phase is unchanged by a move of a multiple of three. -/
theorem chi_move (a : Axis) {n : ℤ} (hn : 3 ∣ n) (x : Site) : chi (move a n x) = chi x := by
  rw [chi, chi, cls_move a hn]

/-- The sum of the class phases over the three copies: three on the class asked for, zero on the other two. -/
theorem fourier_sum (c d : ZMod 3) :
    ∑ j : Fin 3, Locks.omega ^ (2 * c.val * j.val) * (Locks.omega ^ d.val) ^ j.val = if d = c then 3 else 0 := by
  have h : ∀ c d : ZMod 3, 3 ∣ 2 * c.val + d.val ↔ d = c := by decide
  have e : ∀ j : Fin 3, Locks.omega ^ (2 * c.val * j.val) * (Locks.omega ^ d.val) ^ j.val
      = Locks.omega ^ ((2 * c.val + d.val) * j.val) := by
    intro j
    rw [← pow_mul, ← pow_add, add_mul]
  simp only [e]
  split_ifs with hd
  · have h1 := (PlaceMove.omega_pow_eq_one_iff _).2 ((h c d).2 hd)
    simp [pow_mul, h1]
  · exact PlaceMove.class_sum_zero _ fun h' => hd ((h c d).1 h')

section Copies

variable {V : Type} [NormedAddCommGroup V] [InnerProductSpace ℂ V]

/-- The copy `j` of a field: the field times the class phase `j` times. -/
def copy (j : ℕ) (ψ : Site → V) : Site → V := fun x => chi x ^ j • ψ x

theorem copy_zero (ψ : Site → V) : copy 0 ψ = ψ := by
  funext x
  simp [copy]

/-- The third copy is the field again: there are three. -/
theorem copy_three (ψ : Site → V) : copy 3 ψ = ψ := by
  funext x
  simp only [copy, chi_cube, one_smul]

theorem copy_add (i j : ℕ) (ψ : Site → V) : copy (i + j) ψ = copy i (copy j ψ) := by
  funext x
  simp only [copy, pow_add, mul_smul]

/-- A hop by a multiple of three commutes with taking a copy. -/
theorem hop_copy (S : Spin V) (hup : ∀ a (c : ℂ) v, S.up a (c • v) = c • S.up a v)
    (hdn : ∀ a (c : ℂ) v, S.dn a (c • v) = c • S.dn a v) (a : Axis) {n : ℤ} (hn : 3 ∣ n) (j : ℕ) (ψ : Site → V) :
    hop S a n (copy j ψ) = copy j (hop S a n ψ) := by
  funext x
  simp only [hop, copy, chi_move a hn, chi_move a ((dvd_neg).2 hn), hup, hdn, smul_add]

/-- **The three copies of a field walk alike**, at every sub-step, when the spin rule commutes with scalars and every hop
is a multiple of three. -/
theorem run_copy (S : Spin V) (hup : ∀ a (c : ℂ) v, S.up a (c • v) = c • S.up a v)
    (hdn : ∀ a (c : ℂ) v, S.dn a (c • v) = c • S.dn a v) (j : ℕ) :
    ∀ (l : List SubStep), (∀ s ∈ l, 3 ∣ s.size) → ∀ ψ : Site → V, run S l (copy j ψ) = copy j (run S l ψ)
  | [], _, _ => rfl
  | s :: l, h, ψ => by
    have hs : (3 : ℤ) ∣ (s.size : ℤ) := by exact_mod_cast h s List.mem_cons_self
    rw [run_cons, run_cons, hop_copy S hup hdn s.axis hs,
      run_copy S hup hdn j l (fun t ht => h t (List.mem_cons_of_mem _ ht))]

/-- **A class part is a Fourier combination of the three copies.** -/
theorem part_eq_fourier (c : ZMod 3) (ψ : Site → V) :
    part c ψ = (1 / 3 : ℂ) • ∑ j : Fin 3, (Locks.omega ^ (2 * c.val * j.val)) • copy j.val ψ := by
  funext x
  simp only [Pi.smul_apply, Finset.sum_apply, copy, smul_smul, ← Finset.sum_smul, chi, fourier_sum, part]
  split_ifs <;> simp

/-- **A copy is a combination of the three class parts**, each with its own phase. -/
theorem copy_eq_parts (j : ℕ) (ψ : Site → V) :
    copy j ψ = ∑ c : ZMod 3, (Locks.omega ^ (c.val * j)) • part c ψ := by
  funext x
  simp only [Finset.sum_apply, Pi.smul_apply, part, smul_ite, smul_zero, Finset.sum_ite_eq, Finset.mem_univ, ite_true,
    copy, chi, pow_mul]

/-- **The copies are the classes**: the three copies of a field span what its three class parts span. -/
theorem span_copies_eq_span_parts (ψ : Site → V) :
    Submodule.span ℂ (Set.range fun j : Fin 3 => copy j.val ψ) =
      Submodule.span ℂ (Set.range fun c : ZMod 3 => part c ψ) := by
  apply le_antisymm <;> rw [Submodule.span_le]
  · rintro _ ⟨j, rfl⟩
    simp only [copy_eq_parts]
    exact Submodule.sum_mem _ fun c _ => Submodule.smul_mem _ _ (Submodule.subset_span ⟨c, rfl⟩)
  · rintro _ ⟨c, rfl⟩
    simp only [part_eq_fourier]
    exact Submodule.smul_mem _ _
      (Submodule.sum_mem _ fun j _ => Submodule.smul_mem _ _ (Submodule.subset_span ⟨j, rfl⟩))

end Copies

/-! ## Part C. One read, one class -/

/-! ### The read's plane stays in one class -/

/-- A plane whose half-sum is `σ` plus a multiple of three lies in the class of `σ`. -/
theorem plane_cls {σ t : ℤ} (ht : 3 ∣ t) {x : Site} (h : halfSum x = σ + t) : cls x = (σ : ZMod 3) := by
  rw [cls, h, Int.cast_add, (ZMod.intCast_zmod_eq_zero_iff_dvd t 3).2 ht, add_zero]

/-- **T2, on the sites.** The plane that moves with the front (`d = 1`), against it (`d = -1`) or not at all (`d = 0`), at
every place `t` of every frame `r` and after any number `n` of frames, holds only sites of the class of `σ`. The offsets
are `OneClass.planeOffsets`, read off the walk's own frame, and that they are multiples of three is
`OneClass.plane_in_one_class_from_frame`. -/
theorem plane_cls_of_frame (r : Fin 3) (t : ℕ) (ht : t ∈ OneClass.planeOffsets r) (n : ℕ) (d : ℤ)
    (_hd : d = 1 ∨ d = 0 ∨ d = -1) (σ : ℤ) (x : Site) (h : halfSum x = σ + d * ((t : ℤ) + 18 * n)) :
    cls x = (σ : ZMod 3) := by
  have h3 := OneClass.plane_in_one_class_from_frame.2.2 r t ht n
  exact plane_cls (Dvd.dvd.mul_left (by omega) d) h

/-! ### The schedule -/

/-- One act of a schedule: a hop along an axis by `n` half-cells of the walk (three times as many of the fine lattice),
or a read's operator, site by site. -/
inductive Act (V : Type) : Type
  | hop (a : Axis) (n : ℤ) : Act V
  | read (k : Site → V → V) : Act V

section Schedule

variable {V : Type} [AddCommGroup V]

/-- A schedule, run in time order: every hop three times as long, every read site by site. -/
def runActs (S : Spin V) : List (Act V) → (Site → V) → (Site → V)
  | [], ψ => ψ
  | .hop a n :: l, ψ => runActs S l (StraightLine.hop S a (3 * n) ψ)
  | .read k :: l, ψ => runActs S l (fun x => k x (ψ x))

/-- The schedule with its reads left out. -/
def free : List (Act V) → List (Act V)
  | [] => []
  | .hop a n :: l => .hop a n :: free l
  | .read _ :: l => free l

/-- The hops of a list of sub-steps, as a schedule, are the tripled walk. -/
theorem runActs_hops (S : Spin V) :
    ∀ (l : List SubStep) (ψ : Site → V),
      runActs S (l.map fun s => Act.hop s.axis (s.size : ℤ)) ψ = run S (longHops 3 l) ψ
  | [], _ => rfl
  | s :: l, ψ => by
    have e : longHops 3 (s :: l) = ⟨s.axis, 3 * s.size⟩ :: longHops 3 l := rfl
    have c : (((3 * s.size : ℕ)) : ℤ) = 3 * (s.size : ℤ) := by push_cast; rfl
    rw [e, run_cons, List.map_cons, runActs, runActs_hops S l, c]

/-- A schedule keeps each class part, wherever its reads sit, if each of them sends zero to zero. -/
theorem runActs_part (S : Spin V) (c : ZMod 3) :
    ∀ (acts : List (Act V)), (∀ k, Act.read k ∈ acts → ∀ x, k x 0 = 0) → ∀ φ : Site → V,
      runActs S acts (part c φ) = part c (runActs S acts φ)
  | [], _, _ => rfl
  | .hop a n :: l, h, φ => by
    rw [runActs, runActs, hop_part S a (dvd_mul_right 3 n),
      runActs_part S c l fun k hk => h k (List.mem_cons_of_mem _ hk)]
  | .read k :: l, h, φ => by
    have e : (fun x => k x (part c φ x)) = part c fun x => k x (φ x) := by
      funext x
      simp only [part]
      split_ifs
      · rfl
      · exact h k List.mem_cons_self x
    rw [runActs, runActs, e, runActs_part S c l fun k hk => h k (List.mem_cons_of_mem _ hk)]

/-- **Never touched.** Every read of the schedule is the identity off the class `c0` and sends zero to zero. Then the part
of ANY field on another class walks through the whole schedule as if there were no read in it. -/
theorem never_touched (S : Spin V) (c0 : ZMod 3) :
    ∀ (acts : List (Act V)),
      (∀ k, Act.read k ∈ acts → (∀ x, cls x ≠ c0 → ∀ v, k x v = v) ∧ ∀ x, k x 0 = 0) →
      ∀ (φ : Site → V) (c : ZMod 3), c ≠ c0 →
        runActs S acts (part c φ) = part c (runActs S (free acts) φ)
  | [], _, _, _, _ => rfl
  | .hop a n :: l, h, φ, c, hc => by
    rw [runActs, free, runActs, hop_part S a (dvd_mul_right 3 n),
      never_touched S c0 l (fun k hk => h k (List.mem_cons_of_mem _ hk)) _ c hc]
  | .read k :: l, h, φ, c, hc => by
    have e : (fun x => k x (part c φ x)) = part c φ := by
      funext x
      by_cases hx : cls x = c
      · exact (h k List.mem_cons_self).1 x (by rw [hx]; exact hc) _
      · rw [part_onClass c φ x hx]
        exact (h k List.mem_cons_self).2 x
    rw [runActs, free, e, never_touched S c0 l (fun k hk => h k (List.mem_cons_of_mem _ hk)) φ c hc]

/-- **Never taken.** Under the same hypotheses an operator that is zero off the class `c0` takes nothing from the part of
any field on another class, after any schedule. -/
theorem never_taken (S : Spin V) (c0 : ZMod 3) (acts : List (Act V))
    (hacts : ∀ k, Act.read k ∈ acts → (∀ x, cls x ≠ c0 → ∀ v, k x v = v) ∧ ∀ x, k x 0 = 0)
    (k1 : Site → V → V) (hoff : ∀ x, cls x ≠ c0 → ∀ v, k1 x v = 0) (h0 : ∀ x, k1 x 0 = 0)
    (φ : Site → V) (c : ZMod 3) (hc : c ≠ c0) :
    (fun x => k1 x (runActs S acts (part c φ) x)) = fun _ => 0 := by
  rw [never_touched S c0 acts hacts φ c hc]
  funext x
  by_cases hx : cls x = c
  · exact hoff x (by rw [hx]; exact hc) _
  · rw [part_onClass c _ x hx, h0]

/-- A schedule whose reads send zero to zero keeps a field finitely supported. -/
theorem finite_runActs (S : Spin V) :
    ∀ (acts : List (Act V)), (∀ k, Act.read k ∈ acts → ∀ x, k x 0 = 0) → ∀ φ : Site → V,
      (Function.support φ).Finite → (Function.support (runActs S acts φ)).Finite
  | [], _, _, hφ => hφ
  | .hop a n :: l, h, φ, hφ => by
    rw [runActs]
    exact finite_runActs S l (fun k hk => h k (List.mem_cons_of_mem _ hk)) _ (WalkCurrent.finite_hop S a _ φ hφ)
  | .read k :: l, h, φ, hφ => by
    rw [runActs]
    refine finite_runActs S l (fun k hk => h k (List.mem_cons_of_mem _ hk)) _ (hφ.subset fun x hx hx0 => hx ?_)
    show k x (φ x) = 0
    rw [show φ x = 0 from hx0]
    exact h k List.mem_cons_self x

end Schedule

/-! ### The read's take, and its rate matrix on the three copies -/

section Rate

variable {V : Type} [NormedAddCommGroup V] [InnerProductSpace ℂ V]

/-- The three copies of a field go through a schedule alike, when the spin rule and the reads commute with scalars. -/
theorem runActs_copy (S : Spin V) (hup : ∀ a (c : ℂ) v, S.up a (c • v) = c • S.up a v)
    (hdn : ∀ a (c : ℂ) v, S.dn a (c • v) = c • S.dn a v) (j : ℕ) :
    ∀ (acts : List (Act V)), (∀ k, Act.read k ∈ acts → ∀ x (c : ℂ) v, k x (c • v) = c • k x v) → ∀ φ : Site → V,
      runActs S acts (copy j φ) = copy j (runActs S acts φ)
  | [], _, _ => rfl
  | .hop a n :: l, h, φ => by
    rw [runActs, runActs, hop_copy S hup hdn a (dvd_mul_right 3 n),
      runActs_copy S hup hdn j l fun k hk => h k (List.mem_cons_of_mem _ hk)]
  | .read k :: l, h, φ => by
    have e : (fun x => k x (copy j φ x)) = copy j fun x => k x (φ x) :=
      funext fun x => h k List.mem_cons_self x _ _
    rw [runActs, runActs, e, runActs_copy S hup hdn j l fun k hk => h k (List.mem_cons_of_mem _ hk)]

/-- What a read takes from a field: the squared length of what its second operator gives, summed over the sites. -/
def take (k1 : Site → V → V) (ψ : Site → V) : ℝ := ∑ᶠ x, ‖k1 x (ψ x)‖ ^ 2

omit [InnerProductSpace ℂ V] in
/-- What the read gives of a finitely supported field is finitely supported. -/
theorem finite_take (k1 : Site → V → V) (h0 : ∀ x, k1 x 0 = 0) (ψ : Site → V) (hψ : (Function.support ψ).Finite) :
    (Function.support fun x => ‖k1 x (ψ x)‖ ^ 2).Finite := by
  refine hψ.subset fun x hx hx0 => hx ?_
  show ‖k1 x (ψ x)‖ ^ 2 = 0
  rw [show ψ x = 0 from hx0, h0, norm_zero, zero_pow two_ne_zero]

omit [InnerProductSpace ℂ V] in
/-- The take is zero exactly when the read gives nothing at any site. -/
theorem take_eq_zero_iff (k1 : Site → V → V) (h0 : ∀ x, k1 x 0 = 0) (ψ : Site → V)
    (hψ : (Function.support ψ).Finite) : take k1 ψ = 0 ↔ ∀ x, k1 x (ψ x) = 0 := by
  constructor
  · intro h x
    have hx : ‖k1 x (ψ x)‖ ^ 2 ≤ take k1 ψ :=
      single_le_finsum x (finite_take k1 h0 ψ hψ) fun y => sq_nonneg _
    have h2 : ‖k1 x (ψ x)‖ ^ 2 = 0 := le_antisymm (h ▸ hx) (sq_nonneg _)
    exact norm_eq_zero.1 (pow_eq_zero_iff two_ne_zero |>.1 h2)
  · intro h
    simp [take, h]

omit [InnerProductSpace ℂ V] in
/-- **The read's take on the three class parts is `(take, 0, 0)`**: all of it on the read's class. -/
theorem take_part (k1 : Site → V → V) (c0 : ZMod 3) (hoff : ∀ x, cls x ≠ c0 → ∀ v, k1 x v = 0)
    (h0 : ∀ x, k1 x 0 = 0) (ψ : Site → V) (c : ZMod 3) :
    take k1 (part c ψ) = if c = c0 then take k1 ψ else 0 := by
  split_ifs with hc
  · subst hc
    refine finsum_congr fun x => ?_
    by_cases hx : cls x = c
    · rw [part, ite_eq_left hx]
    · rw [hoff x hx, hoff x hx]
  · have e : ∀ x, k1 x (part c ψ x) = 0 := by
      intro x
      by_cases hx : cls x = c
      · exact hoff x (by rw [hx]; exact hc) _
      · rw [part_onClass c ψ x hx, h0]
    simp [take, e]

/-- The read's rate matrix on the three copies of a field: the inner products of what it gives of copy `a` and of
copy `b`, summed over the sites. -/
def rateMatrix (k1 : Site → V → V) (φ : Site → V) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun a b => ∑ᶠ x, inner ℂ (k1 x (copy a.val φ x)) (k1 x (copy b.val φ x))

/-- **One site's entry.** At every site the read's inner product between copy `a` and copy `b` is a phase of `a`, a phase
of `b` and what the read gives of the field there. -/
theorem rate_entry (k1 : Site → V → V) (hk : ∀ x, IsLinearMap ℂ (k1 x)) (c0 : ZMod 3)
    (hoff : ∀ x, cls x ≠ c0 → ∀ v, k1 x v = 0) (φ : Site → V) (a b : ℕ) (x : Site) :
    inner ℂ (k1 x (copy a φ x)) (k1 x (copy b φ x))
      = (Locks.omega ^ (2 * c0.val * a)) * (Locks.omega ^ (c0.val * b)) * ((‖k1 x (φ x)‖ ^ 2 : ℝ) : ℂ) := by
  by_cases hx : cls x = c0
  · have hs : inner ℂ (k1 x (φ x)) (k1 x (φ x)) = ((‖k1 x (φ x)‖ ^ 2 : ℝ) : ℂ) := by
      rw [inner_self_eq_norm_sq_to_K, Complex.ofReal_pow]
      rfl
    simp only [copy, (hk x).map_smul, inner_smul_left, inner_smul_right, hs, chi, hx, map_pow, PlaceMove.star_omega]
    ring
  · simp [hoff x hx]

/-- **The rate matrix, derived.** For a read whose second operator is linear and zero off the class `c0`, the rate matrix
on the three copies of a finitely supported field is `Locks.rate`, with total rate three times the take, at `l = 2 c0`
(the copies here are the even powers of the paper's fine shift, so the paper's `ω^{l(a-b)}`, `l = c0`, stands as
`ω^{2 l (a-b)}`). -/
theorem rateMatrix_eq (k1 : Site → V → V) (hk : ∀ x, IsLinearMap ℂ (k1 x)) (c0 : ZMod 3)
    (hoff : ∀ x, cls x ≠ c0 → ∀ v, k1 x v = 0) (φ : Site → V) (hφ : (Function.support φ).Finite) :
    rateMatrix k1 φ = Locks.rate (3 * (take k1 φ : ℂ)) (2 * c0.val) := by
  have hf := finite_take k1 (fun x => (hk x).map_zero) φ hφ
  have hc : ((take k1 φ : ℝ) : ℂ) = ∑ᶠ x, ((‖k1 x (φ x)‖ ^ 2 : ℝ) : ℂ) :=
    (Complex.ofRealHom : ℝ →+* ℂ).toAddMonoidHom.map_finsum hf
  ext a b
  simp only [rateMatrix, Locks.rate, Matrix.of_apply, rate_entry k1 hk c0 hoff φ]
  rw [← mul_finsum, ← hc]
  have h4 : Locks.omega ^ (2 * (2 * c0.val) * b.val) = Locks.omega ^ (c0.val * b.val) := by
    rw [show 2 * (2 * c0.val) * b.val = 3 * (c0.val * b.val) + c0.val * b.val by ring, pow_add, pow_mul,
      Locks.omega_cube, one_pow, one_mul]
  rw [h4]
  ring

/-- **Rank one**, whenever the read takes anything. -/
theorem rateMatrix_rank (k1 : Site → V → V) (hk : ∀ x, IsLinearMap ℂ (k1 x)) (c0 : ZMod 3)
    (hoff : ∀ x, cls x ≠ c0 → ∀ v, k1 x v = 0) (φ : Site → V) (hφ : (Function.support φ).Finite)
    (ht : take k1 φ ≠ 0) : (rateMatrix k1 φ).rank = 1 := by
  rw [rateMatrix_eq k1 hk c0 hoff φ hφ]
  exact Locks.rate_rank_one _ (mul_ne_zero three_ne_zero (Complex.ofReal_ne_zero.2 ht)) _

/-- If the read takes nothing the rate matrix is zero. -/
theorem rateMatrix_zero (k1 : Site → V → V) (hk : ∀ x, IsLinearMap ℂ (k1 x)) (c0 : ZMod 3)
    (hoff : ∀ x, cls x ≠ c0 → ∀ v, k1 x v = 0) (φ : Site → V) (hφ : (Function.support φ).Finite)
    (ht : take k1 φ = 0) : rateMatrix k1 φ = 0 := by
  rw [rateMatrix_eq k1 hk c0 hoff φ hφ, ht]
  ext a b
  simp [Locks.rate]

/-- **The heavy vector.** The class vector of `c0`, whose combination of the copies is the class part of `c0`
(`part_eq_fourier`), is sent to three times the take times itself. -/
theorem rateMatrix_class_vector (k1 : Site → V → V) (hk : ∀ x, IsLinearMap ℂ (k1 x)) (c0 : ZMod 3)
    (hoff : ∀ x, cls x ≠ c0 → ∀ v, k1 x v = 0) (φ : Site → V) (hφ : (Function.support φ).Finite) :
    (rateMatrix k1 φ).mulVec (fun a => Locks.omega ^ (2 * c0.val * a.val))
      = fun a => 3 * (take k1 φ : ℂ) * Locks.omega ^ (2 * c0.val * a.val) := by
  rw [rateMatrix_eq k1 hk c0 hoff φ hφ]
  exact Locks.rate_class_vector _ _

/-- **The two light vectors.** `Locks.rate` at `l` sends every other class vector to zero. -/
theorem rate_other_class (Γ : ℂ) (l m : ℕ) (h : m % 3 ≠ l % 3) :
    (Locks.rate Γ l).mulVec (fun a => Locks.omega ^ (m * a.val)) = 0 := by
  have hs := PlaceMove.class_sum_zero (2 * l + m) (by omega)
  funext a
  have e : ∀ b : Fin 3, Locks.rate Γ l a b * Locks.omega ^ (m * b.val)
      = Γ / 3 * Locks.omega ^ (l * a.val) * Locks.omega ^ ((2 * l + m) * b.val) := by
    intro b
    rw [Locks.rate, Matrix.of_apply, mul_assoc, ← pow_add, ← add_mul]
  simp only [Matrix.mulVec, dotProduct, e, ← Finset.mul_sum, hs, mul_zero, Pi.zero_apply]

/-- The class vectors of the two classes the read does not sit on are sent to zero. -/
theorem rateMatrix_other_class (k1 : Site → V → V) (hk : ∀ x, IsLinearMap ℂ (k1 x)) (c0 : ZMod 3)
    (hoff : ∀ x, cls x ≠ c0 → ∀ v, k1 x v = 0) (φ : Site → V) (hφ : (Function.support φ).Finite)
    (c : ZMod 3) (hc : c ≠ c0) :
    (rateMatrix k1 φ).mulVec (fun a => Locks.omega ^ (2 * c.val * a.val)) = 0 := by
  have h : ∀ c c0 : ZMod 3, c ≠ c0 → 2 * c.val % 3 ≠ 2 * c0.val % 3 := by decide
  rw [rateMatrix_eq k1 hk c0 hoff φ hφ]
  exact rate_other_class _ _ _ (h c c0 hc)

/-- **One read, one class.** Take the walk with a step of three cells, any schedule of hops and reads whose reads are the
identity off the sites of one class `c0`, any finitely supported field `φ`, and a read's second operator `k1`, linear and
zero off the same class, acting after the schedule. Then:
the parts of `φ` on the two other classes walk as if no read were there, and give the read nothing;
the read's take on the three class parts is `(take, 0, 0)`, all of it on the class `c0`;
the rate matrix on the three copies of the field that reaches the read is `Locks.rate`, of total rate three times the
take; and it has rank one exactly when the read takes anything. With no acts in the schedule the field that reaches the
read is `φ` itself. -/
theorem one_read_one_class (S : Spin V) (c0 : ZMod 3) (acts : List (Act V))
    (hacts : ∀ k, Act.read k ∈ acts → (∀ x, cls x ≠ c0 → ∀ v, k x v = v) ∧ ∀ x, k x 0 = 0)
    (k1 : Site → V → V) (hk : ∀ x, IsLinearMap ℂ (k1 x)) (hoff : ∀ x, cls x ≠ c0 → ∀ v, k1 x v = 0)
    (φ : Site → V) (hφ : (Function.support φ).Finite) :
    (∀ c, c ≠ c0 →
      runActs S acts (part c φ) = part c (runActs S (free acts) φ) ∧
      (fun x => k1 x (runActs S acts (part c φ) x)) = fun _ => 0) ∧
    (∀ c, take k1 (runActs S acts (part c φ)) = if c = c0 then take k1 (runActs S acts φ) else 0) ∧
    rateMatrix k1 (runActs S acts φ) = Locks.rate (3 * (take k1 (runActs S acts φ) : ℂ)) (2 * c0.val) ∧
    ((rateMatrix k1 (runActs S acts φ)).rank = 1 ↔ take k1 (runActs S acts φ) ≠ 0) := by
  have h0 : ∀ x, k1 x 0 = 0 := fun x => (hk x).map_zero
  have hz : ∀ k, Act.read k ∈ acts → ∀ x, k x 0 = 0 := fun k hk' => (hacts k hk').2
  have hfin := finite_runActs S acts hz φ hφ
  refine ⟨fun c hc => ⟨never_touched S c0 acts hacts φ c hc, never_taken S c0 acts hacts k1 hoff h0 φ c hc⟩,
    fun c => ?_, rateMatrix_eq k1 hk c0 hoff _ hfin, fun hr ht => ?_, rateMatrix_rank k1 hk c0 hoff _ hfin⟩
  · rw [runActs_part S c acts hz, take_part k1 c0 hoff h0]
  · rw [rateMatrix_zero k1 hk c0 hoff _ hfin ht, Matrix.rank_zero] at hr
    exact zero_ne_one hr

end Rate

end

end CIRISHolon.CopiesAreClasses
