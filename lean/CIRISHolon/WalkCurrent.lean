/-
CIRISHolon.WalkCurrent: the walk's exact local conservation law (a conserved current for the free step).

The paper (`papers/one_walk/one_walk.tex`, Identification 3.2, "Thirds are charge") names as its test "the conserved
current normalised to the word charges, and its charged pole". This file proves the part of that which is plain
mathematics about the walk's own step: the step has an exact LOCAL conservation law, with a current on the links,
for the norm density and for every charge that commutes with the spin rule.

THE SETTING. The field is `ψ : Site → V` on the half-cell grid `Z^3` (`StraightLine.Site`), the step is
`StraightLine.hop` (Definitions 1.2, 1.3: the forward part `U_a = S.up a` arrives from `n` half-cells behind, the back
part `D_a = S.dn a` from `n` half-cells ahead), the frame and the beat are `StraightLine.frame`, `StraightLine.beat`
(Definitions 1.5, 1.6; fifteen steps). The grid is the infinite grid `Z^3`, not a torus; the global statements are on
finitely supported fields (`finsum` over `Site`). The local statements need no support condition.

THE DENSITY, ABSTRACTLY. A density is any map `f : V → M` into an additive group that SPLITS over the spin rule:
`f (U_a v + D_a w) = f (U_a v) + f (D_a w)` (`Splits`). Two instances are proved:
  * `splits_normSq`: `f v = ‖v‖ ^ 2`, when `V` is an inner product space over `𝕜` (`ℝ` or `ℂ`) and `U_a, D_a` are
    complementary ORTHOGONAL projections (`Orth`: `⟪U_a v, D_a w⟫ = 0`; complementarity and idempotence are already
    the fields of `Spin`);
  * `splits_charge`: `f v = ⟪v, Q v⟫` for every additive `Q : V → V` commuting with the spin rule
    (`Commutes`: `Q U_a = U_a Q`, `Q D_a = D_a Q`). `Q = id` gives `⟪v, v⟫ = ‖v‖ ^ 2` again.

THE CURRENT. For a step along `a` of size `n` half-cells, the current on the link from `x` to `x + e_a` is
  `J_a(x) = sum_{k < n} ( f (U_a ψ (x - k e_a)) - f (D_a ψ (x + (k + 1) e_a)) )`
(the forward part's density that crosses the link going forward, minus the back part's that crosses it going back),
and its divergence is `J_a(x) - J_a(x - e_a)` (`current`, `divergence`).

PROVED (no sorry, no new axiom, no native_decide):
  * `rho_after`          after one step, `f (ψ' x) = f (U_a ψ (x - n e_a)) + f (D_a ψ (x + n e_a))`.
  * `local_law`          ONE STEP, EXACT: `f (ψ' x) - f (ψ x) = -(J_a(x) - J_a(x - e_a))`.
  * `run_local_law`      any list of steps: the change at `x` is minus the sum of the steps' divergences, each
                         computed on the field before its step (`divRun`, the telescoped sum).
  * `frame_local_law`, `beat_local_law`: the same for a frame (five steps) and for the beat (fifteen steps).
  * `total_hop`, `total_run`, `total_frame`, `total_beat`: on finitely supported fields the total
                         `sum_x f (ψ x)` is conserved by a step, any list of steps, a frame and the beat
                         (`finite_hop`, `finite_run`: finite support is kept).
  * `normSq_local_law`, `normSq_beat_local_law`, `normSq_total_beat`: the instances for `|ψ(x)|^2`.
  * `charge_local_law`, `charge_beat_local_law`, `charge_total_beat`: the instances for `⟪ψ(x), Q ψ(x)⟫`.
  * THE READ. An on-site read `R : Site → V → V` (the shape of `StraightLine.siteRead`) that KEEPS the density at
    every site (`Keeps`: `f (R x v) = f v`) adds no source: `matterRun_local_law` (travel then read, frame by
    frame: `StraightLine.matterRun`), `antiRun_local_law` (read then travel: `StraightLine.antiRun`), and the totals
    `matterRun_total`. `keeps_charge` and `keeps_normSq`: a read that keeps the inner product
    (`⟪R v, R w⟫ = ⟪v, w⟫`) and commutes with `Q` keeps the charge density, and keeps the norm density. That is
    the hypothesis under which the law survives the read: the read is site-local, preserves the inner product on
    `V`, and commutes with `Q`.
  * The hypotheses are met, not vacuous: `twoComp` (on `C^2`, the first component rides forward, the second back)
    satisfies `Orth` (`orth_twoComp`), and the forward component's number operator `upCount` commutes with it
    (`commutes_upCount`).

WHAT THIS DOES NOT GIVE. It is an exact local conserved current for the walk's OWN step (and frame, beat, and
site-local inner-product-preserving reads commuting with the charge). It does NOT give the current of the
interacting walk: the reader-dilated read (`Antiparticle.dilatedRead`, a channel on `V` once the reader is traced,
not an isometry of `V`) and the contact are not covered, and it does not normalise any current to the word charges,
nor produce a charged pole. Those remain the registered test of Identification 3.2.
-/
import CIRISHolon.StraightLine
import Mathlib.Analysis.InnerProductSpace.Basic
import Mathlib.Algebra.BigOperators.Finprod
import Mathlib.Analysis.InnerProductSpace.PiL2

namespace CIRISHolon.WalkCurrent

open CIRISHolon.StraightLine

noncomputable section

section General

variable {V : Type} [AddCommGroup V] {M : Type} [AddCommGroup M]

/-- A density SPLITS over the spin rule when the density of a forward part plus a back part is the sum of theirs. -/
def Splits (S : Spin V) (f : V → M) : Prop :=
  ∀ (a : Axis) (v w : V), f (S.up a v + S.dn a w) = f (S.up a v) + f (S.dn a w)

/-- The current on the link from `x` to `x + e_a` for a step along `a` of size `n` half-cells: the forward part's
    density crossing it going forward, minus the back part's crossing it going back. -/
def current (S : Spin V) (f : V → M) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) : M :=
  ∑ k ∈ Finset.range n,
    (f (S.up a (ψ (move a (-(k : ℤ)) x))) - f (S.dn a (ψ (move a ((k : ℤ) + 1) x))))

/-- The discrete divergence of the current at `x`: `J_a(x) - J_a(x - e_a)`. -/
def divergence (S : Spin V) (f : V → M) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) : M :=
  current S f a n ψ x - current S f a n ψ (move a (-1) x)

/-- A density read off before the step: forward part plus back part. -/
theorem rho_before (S : Spin V) (f : V → M) (hf : Splits S f) (a : Axis) (v : V) :
    f v = f (S.up a v) + f (S.dn a v) := by
  conv_lhs => rw [← S.whole a v]
  exact hf a v v

/-- **The density after one step**: the forward part from `n` behind plus the back part from `n` ahead. -/
theorem rho_after (S : Spin V) (f : V → M) (hf : Splits S f) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) :
    f (hop S a (n : ℤ) ψ x)
      = f (S.up a (ψ (move a (-(n : ℤ)) x))) + f (S.dn a (ψ (move a (n : ℤ) x))) :=
  hf a _ _

/-- A telescoping sum. -/
theorem telescope (g : ℕ → M) : ∀ n : ℕ, ∑ k ∈ Finset.range n, (g k - g (k + 1)) = g 0 - g n
  | 0 => by simp
  | m + 1 => by rw [Finset.sum_range_succ, telescope g m]; abel

/-- The divergence, evaluated: forward and back parts here, minus those that arrive. -/
theorem divergence_eq (S : Spin V) (f : V → M) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) :
    divergence S f a n ψ x
      = (f (S.up a (ψ x)) + f (S.dn a (ψ x)))
        - (f (S.up a (ψ (move a (-(n : ℤ)) x))) + f (S.dn a (ψ (move a (n : ℤ) x)))) := by
  set u : ℕ → M := fun k => f (S.up a (ψ (move a (-(k : ℤ)) x))) with hu
  set d : ℕ → M := fun k => f (S.dn a (ψ (move a (k : ℤ) x))) with hd
  have h1 : current S f a n ψ x = ∑ k ∈ Finset.range n, (u k - d (k + 1)) := by
    unfold current
    refine Finset.sum_congr rfl fun k _ => ?_
    simp only [hu, hd, Nat.cast_add, Nat.cast_one]
  have h2 : current S f a n ψ (move a (-1) x) = ∑ k ∈ Finset.range n, (u (k + 1) - d k) := by
    unfold current
    refine Finset.sum_congr rfl fun k _ => ?_
    simp only [hu, hd, move_move, Nat.cast_add, Nat.cast_one]
    congr 4 <;> ring_nf
  have hu0 : u 0 = f (S.up a (ψ x)) := by simp [hu, move_zero]
  have hd0 : d 0 = f (S.dn a (ψ x)) := by simp [hd, move_zero]
  have hsum : ∀ g : ℕ → M, ∑ k ∈ Finset.range n, (g k - g (k + 1)) = g 0 - g n :=
    fun g => telescope g n
  have key : divergence S f a n ψ x
      = (∑ k ∈ Finset.range n, (u k - u (k + 1))) + (∑ k ∈ Finset.range n, (d k - d (k + 1))) := by
    unfold divergence
    rw [h1, h2, ← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun k _ => ?_
    abel
  rw [key, hsum u, hsum d, hu0, hd0]
  simp only [hu, hd]
  abel

/-- **The local conservation law, one step, exact**: the change of the density at `x` is minus the discrete
    divergence of the current, `rho_after(x) - rho_before(x) = -(J_a(x) - J_a(x - e_a))`. -/
theorem local_law (S : Spin V) (f : V → M) (hf : Splits S f) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) :
    f (hop S a (n : ℤ) ψ x) - f (ψ x) = -divergence S f a n ψ x := by
  rw [divergence_eq, rho_after S f hf, rho_before S f hf a (ψ x)]
  abel

/-- The telescoped divergence of a list of steps: each step's divergence, on the field before that step. -/
def divRun (S : Spin V) (f : V → M) : List SubStep → (Site → V) → Site → M
  | [], _, _ => 0
  | s :: l, ψ, x => divergence S f s.axis s.size ψ x + divRun S f l (hop S s.axis (s.size : ℤ) ψ) x

/-- **The law for any list of steps**: the change at `x` is minus the sum of the steps' divergences. -/
theorem run_local_law (S : Spin V) (f : V → M) (hf : Splits S f) :
    ∀ (l : List SubStep) (ψ : Site → V) (x : Site), f (run S l ψ x) - f (ψ x) = -divRun S f l ψ x
  | [], ψ, x => by simp [run_nil, divRun]
  | s :: l, ψ, x => by
    rw [run_cons, divRun]
    have h1 := run_local_law S f hf l (hop S s.axis (s.size : ℤ) ψ) x
    have h2 := local_law S f hf s.axis s.size ψ x
    rw [neg_add, ← h1, ← h2]
    abel

/-- **The law for a frame** (five steps). -/
theorem frame_local_law (S : Spin V) (f : V → M) (hf : Splits S f) (r : Fin 3) (ψ : Site → V) (x : Site) :
    f (run S (frame r) ψ x) - f (ψ x) = -divRun S f (frame r) ψ x :=
  run_local_law S f hf _ ψ x

/-- **The law for the beat**, the telescoped sum of its fifteen steps' divergences. -/
theorem beat_local_law (S : Spin V) (f : V → M) (hf : Splits S f) (ψ : Site → V) (x : Site) :
    f (run S beat ψ x) - f (ψ x) = -divRun S f beat ψ x :=
  run_local_law S f hf _ ψ x

/-! ### The totals on finitely supported fields -/

/-- Moving a site, as a bijection. -/
def moveEquiv (a : Axis) (n : ℤ) : Site ≃ Site where
  toFun := move a n
  invFun := move a (-n)
  left_inv := fun x => by simp [move_move, move_zero]
  right_inv := fun x => by simp [move_move, move_zero]

theorem up_zero (S : Spin V) (a : Axis) : S.up a 0 = 0 := by
  have h := S.up_add a 0 0
  rw [add_zero] at h
  exact (left_eq_add.mp h)

theorem dn_zero (S : Spin V) (a : Axis) : S.dn a 0 = 0 := by
  have h := S.dn_add a 0 0
  rw [add_zero] at h
  exact (left_eq_add.mp h)

/-- A splitting density vanishes at zero. -/
theorem density_zero (S : Spin V) (f : V → M) (hf : Splits S f) : f 0 = 0 := by
  have h := hf 0 0 0
  rw [up_zero, dn_zero, add_zero] at h
  exact left_eq_add.mp h

/-- A step keeps a field finitely supported. -/
theorem finite_hop (S : Spin V) (a : Axis) (n : ℤ) (ψ : Site → V) (hψ : (Function.support ψ).Finite) :
    (Function.support (hop S a n ψ)).Finite := by
  have h1 : ((moveEquiv a (-n)) ⁻¹' Function.support ψ).Finite :=
    hψ.preimage (moveEquiv a (-n)).injective.injOn
  have h2 : ((moveEquiv a n) ⁻¹' Function.support ψ).Finite :=
    hψ.preimage (moveEquiv a n).injective.injOn
  refine (h1.union h2).subset ?_
  intro x hx
  by_contra hc
  simp only [Set.mem_union, Set.mem_preimage, Function.mem_support, not_or, not_not] at hc
  apply hx
  simp only [hop]
  have e1 : ψ (move a (-n) x) = 0 := hc.1
  have e2 : ψ (move a n x) = 0 := hc.2
  rw [e1, e2, up_zero, dn_zero, add_zero]

/-- Any list of steps keeps a field finitely supported. -/
theorem finite_run (S : Spin V) :
    ∀ (l : List SubStep) (ψ : Site → V), (Function.support ψ).Finite → (Function.support (run S l ψ)).Finite
  | [], _, h => h
  | s :: l, ψ, h => by
    rw [run_cons]
    exact finite_run S l _ (finite_hop S s.axis _ ψ h)

/-- **One step conserves the total** `sum_x f (ψ x)` of a finitely supported field. -/
theorem total_hop (S : Spin V) (f : V → M) (hf : Splits S f) (a : Axis) (n : ℤ) (ψ : Site → V)
    (hψ : (Function.support ψ).Finite) :
    ∑ᶠ x, f (hop S a n ψ x) = ∑ᶠ x, f (ψ x) := by
  have f0 := density_zero S f hf
  set u : Site → M := fun y => f (S.up a (ψ y)) with hu
  set d : Site → M := fun y => f (S.dn a (ψ y)) with hd
  have su : (Function.support u).Finite := hψ.subset fun y hy h0 => hy (by
    simp only [hu]; rw [show ψ y = 0 from h0, up_zero, f0])
  have sd : (Function.support d).Finite := hψ.subset fun y hy h0 => hy (by
    simp only [hd]; rw [show ψ y = 0 from h0, dn_zero, f0])
  have e : ∀ x, f (hop S a n ψ x) = u (moveEquiv a (-n) x) + d (moveEquiv a n x) := fun x => hf a _ _
  simp only [e]
  have su' : (Function.support fun x => u (moveEquiv a (-n) x)).Finite := by
    have := su.preimage (moveEquiv a (-n)).injective.injOn
    exact this.subset fun x hx => hx
  have sd' : (Function.support fun x => d (moveEquiv a n x)).Finite := by
    have := sd.preimage (moveEquiv a n).injective.injOn
    exact this.subset fun x hx => hx
  rw [finsum_add_distrib su' sd', finsum_comp_equiv (moveEquiv a (-n)) (f := u),
    finsum_comp_equiv (moveEquiv a n) (f := d), ← finsum_add_distrib su sd]
  refine finsum_congr fun y => ?_
  exact (rho_before S f hf a (ψ y)).symm

/-- **Any list of steps conserves the total.** -/
theorem total_run (S : Spin V) (f : V → M) (hf : Splits S f) :
    ∀ (l : List SubStep) (ψ : Site → V), (Function.support ψ).Finite →
      ∑ᶠ x, f (run S l ψ x) = ∑ᶠ x, f (ψ x)
  | [], _, _ => rfl
  | s :: l, ψ, h => by
    rw [run_cons, total_run S f hf l _ (finite_hop S s.axis _ ψ h), total_hop S f hf _ _ ψ h]

theorem total_frame (S : Spin V) (f : V → M) (hf : Splits S f) (r : Fin 3) (ψ : Site → V)
    (h : (Function.support ψ).Finite) : ∑ᶠ x, f (run S (frame r) ψ x) = ∑ᶠ x, f (ψ x) :=
  total_run S f hf _ ψ h

theorem total_beat (S : Spin V) (f : V → M) (hf : Splits S f) (ψ : Site → V)
    (h : (Function.support ψ).Finite) : ∑ᶠ x, f (run S beat ψ x) = ∑ᶠ x, f (ψ x) :=
  total_run S f hf _ ψ h

/-! ### The read -/

/-- An on-site read: each site's value is changed by a map of that site alone (`StraightLine.siteRead`). -/
def onSite (R : Site → V → V) (ψ : Site → V) : Site → V := fun x => R x (ψ x)

/-- A read KEEPS a density when it keeps it at every site. -/
def Keeps (f : V → M) (R : Site → V → V) : Prop := ∀ x v, f (R x v) = f v

/-- **The law survives travel then read** (`StraightLine.matterRun`, frame by frame, the read after the frame's
    travel), when every read keeps the density: the change at `x` after `n` frames is minus the sum of the frames'
    telescoped divergences, each on the field before its frame. -/
theorem matterRun_local_law (S : Spin V) (f : V → M) (hf : Splits S f) (Rd : ℕ → Site → V → V)
    (hR : ∀ k, Keeps f (Rd k)) (ψ0 : Site → V) (x : Site) :
    ∀ n : ℕ, f (matterRun (walkFrame S) (fun k => onSite (Rd k)) ψ0 n x) - f (ψ0 x)
      = -∑ k ∈ Finset.range n,
          divRun S f (frame (frameOf k)) (matterRun (walkFrame S) (fun k => onSite (Rd k)) ψ0 k) x
  | 0 => by simp [matterRun]
  | n + 1 => by
    have ih := matterRun_local_law S f hf Rd hR ψ0 x n
    have hstep := run_local_law S f hf (frame (frameOf n))
      (matterRun (walkFrame S) (fun k => onSite (Rd k)) ψ0 n) x
    simp only [matterRun, onSite, hR n x, walkFrame] at ih hstep ⊢
    rw [Finset.sum_range_succ, neg_add, ← ih, ← hstep]
    abel

/-- **The law survives read then travel** (`StraightLine.antiRun`). -/
theorem antiRun_local_law (S : Spin V) (f : V → M) (hf : Splits S f) (Rd : ℕ → Site → V → V)
    (hR : ∀ k, Keeps f (Rd k)) (ψ0 : Site → V) (x : Site) :
    ∀ n : ℕ, f (antiRun (walkFrame S) (fun k => onSite (Rd k)) ψ0 n x) - f (ψ0 x)
      = -∑ k ∈ Finset.range n,
          divRun S f (frame (frameOf k)) (onSite (Rd k) (antiRun (walkFrame S) (fun k => onSite (Rd k)) ψ0 k)) x
  | 0 => by simp [antiRun]
  | n + 1 => by
    have ih := antiRun_local_law S f hf Rd hR ψ0 x n
    have hstep := run_local_law S f hf (frame (frameOf n))
      (onSite (Rd n) (antiRun (walkFrame S) (fun k => onSite (Rd k)) ψ0 n)) x
    have hk : f (onSite (Rd n) (antiRun (walkFrame S) (fun k => onSite (Rd k)) ψ0 n) x)
        = f (antiRun (walkFrame S) (fun k => onSite (Rd k)) ψ0 n x) := hR n x _
    have he : antiRun (walkFrame S) (fun k => onSite (Rd k)) ψ0 (n + 1)
        = run S (frame (frameOf n)) (onSite (Rd n) (antiRun (walkFrame S) (fun k => onSite (Rd k)) ψ0 n)) := rfl
    rw [he, Finset.sum_range_succ, neg_add, ← ih, ← hstep, hk]
    abel

/-- An on-site read that keeps the density keeps finite support when it fixes zero. -/
theorem finite_onSite (R : Site → V → V) (h0 : ∀ x, R x 0 = 0) (ψ : Site → V)
    (hψ : (Function.support ψ).Finite) : (Function.support (onSite R ψ)).Finite :=
  hψ.subset fun x hx h => hx (by simp only [onSite]; rw [show ψ x = 0 from h, h0])

/-- **The total survives travel then read**, on finitely supported fields, when each read keeps the density and
    fixes zero. -/
theorem matterRun_total (S : Spin V) (f : V → M) (hf : Splits S f) (Rd : ℕ → Site → V → V)
    (hR : ∀ k, Keeps f (Rd k)) (h0 : ∀ k x, Rd k x 0 = 0) (ψ0 : Site → V)
    (hψ : (Function.support ψ0).Finite) :
    ∀ n : ℕ, (Function.support (matterRun (walkFrame S) (fun k => onSite (Rd k)) ψ0 n)).Finite ∧
      ∑ᶠ x, f (matterRun (walkFrame S) (fun k => onSite (Rd k)) ψ0 n x) = ∑ᶠ x, f (ψ0 x)
  | 0 => ⟨hψ, rfl⟩
  | n + 1 => by
    obtain ⟨hfin, htot⟩ := matterRun_total S f hf Rd hR h0 ψ0 hψ n
    have hrun := finite_run S (frame (frameOf n)) _ hfin
    refine ⟨finite_onSite _ (h0 n) _ hrun, ?_⟩
    have hk : ∀ x v, f (Rd n x v) = f v := hR n
    simp only [matterRun, onSite, hk, walkFrame]
    rw [total_run S f hf _ _ hfin, htot]

end General

/-! ## The instances: the norm density and every charge commuting with the spin rule -/

section Inner

variable {𝕜 : Type} [RCLike 𝕜] {V : Type} [NormedAddCommGroup V] [InnerProductSpace 𝕜 V]

/-- The two parts of the spin rule are ORTHOGONAL projections: the forward and back ranges are orthogonal.
    (Idempotence and complementarity are fields of `Spin`.) -/
def Orth (S : Spin V) : Prop := ∀ (a : Axis) (v w : V), @inner 𝕜 V _ (S.up a v) (S.dn a w) = 0

/-- A charge `Q` COMMUTES with the spin rule: `Q U_a = U_a Q` and `Q D_a = D_a Q` on every axis. -/
def Commutes (S : Spin V) (Q : V →+ V) : Prop :=
  ∀ (a : Axis) (v : V), Q (S.up a v) = S.up a (Q v) ∧ Q (S.dn a v) = S.dn a (Q v)

/-- The charge density `⟪v, Q v⟫`. -/
def chargeDensity (Q : V →+ V) (v : V) : 𝕜 := @inner 𝕜 V _ v (Q v)

/-- The norm density `‖v‖ ^ 2`. -/
def normSq (v : V) : ℝ := ‖v‖ ^ 2

/-- **The norm density splits** over orthogonal complementary projections (Pythagoras). -/
theorem splits_normSq (S : Spin V) (hS : Orth (𝕜 := 𝕜) S) : Splits S (normSq (V := V)) := by
  intro a v w
  have h := norm_add_sq_eq_norm_sq_add_norm_sq_of_inner_eq_zero (𝕜 := 𝕜) (S.up a v) (S.dn a w) (hS a v w)
  simp only [normSq, sq]
  exact h

/-- **Every charge commuting with the spin rule splits.** -/
theorem splits_charge (S : Spin V) (hS : Orth (𝕜 := 𝕜) S) (Q : V →+ V) (hQ : Commutes S Q) :
    Splits S (chargeDensity (𝕜 := 𝕜) Q) := by
  intro a v w
  simp only [chargeDensity, map_add, inner_add_left, inner_add_right]
  have c1 : @inner 𝕜 V _ (S.up a v) (Q (S.dn a w)) = 0 := by rw [(hQ a w).2]; exact hS a v _
  have c2 : @inner 𝕜 V _ (S.dn a w) (Q (S.up a v)) = 0 := by
    rw [(hQ a v).1]; exact inner_eq_zero_symm.mp (hS a _ w)
  rw [c1, c2]
  ring

/-- `|ψ(x)|^2`, one step, exact. -/
theorem normSq_local_law (S : Spin V) (hS : Orth (𝕜 := 𝕜) S) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) :
    normSq (hop S a (n : ℤ) ψ x) - normSq (ψ x) = -divergence S normSq a n ψ x :=
  local_law S _ (splits_normSq (𝕜 := 𝕜) S hS) a n ψ x

/-- `|ψ(x)|^2` over the beat: the telescoped sum of its fifteen steps' divergences. -/
theorem normSq_beat_local_law (S : Spin V) (hS : Orth (𝕜 := 𝕜) S) (ψ : Site → V) (x : Site) :
    normSq (run S beat ψ x) - normSq (ψ x) = -divRun S normSq beat ψ x :=
  beat_local_law S _ (splits_normSq (𝕜 := 𝕜) S hS) ψ x

/-- The total `sum_x |ψ(x)|^2` of a finitely supported field is conserved by the beat (and by each step:
    `total_hop`). -/
theorem normSq_total_beat (S : Spin V) (hS : Orth (𝕜 := 𝕜) S) (ψ : Site → V)
    (h : (Function.support ψ).Finite) : ∑ᶠ x, normSq (run S beat ψ x) = ∑ᶠ x, normSq (ψ x) :=
  total_beat S _ (splits_normSq (𝕜 := 𝕜) S hS) ψ h

/-- `⟪ψ(x), Q ψ(x)⟫`, one step, exact, for every charge commuting with the spin rule. -/
theorem charge_local_law (S : Spin V) (hS : Orth (𝕜 := 𝕜) S) (Q : V →+ V) (hQ : Commutes S Q)
    (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) :
    chargeDensity (𝕜 := 𝕜) Q (hop S a (n : ℤ) ψ x) - chargeDensity Q (ψ x)
      = -divergence S (chargeDensity (𝕜 := 𝕜) Q) a n ψ x :=
  local_law S _ (splits_charge S hS Q hQ) a n ψ x

/-- The charge over the beat. -/
theorem charge_beat_local_law (S : Spin V) (hS : Orth (𝕜 := 𝕜) S) (Q : V →+ V) (hQ : Commutes S Q)
    (ψ : Site → V) (x : Site) :
    chargeDensity (𝕜 := 𝕜) Q (run S beat ψ x) - chargeDensity Q (ψ x)
      = -divRun S (chargeDensity (𝕜 := 𝕜) Q) beat ψ x :=
  beat_local_law S _ (splits_charge S hS Q hQ) ψ x

/-- The total charge of a finitely supported field is conserved by the beat. -/
theorem charge_total_beat (S : Spin V) (hS : Orth (𝕜 := 𝕜) S) (Q : V →+ V) (hQ : Commutes S Q)
    (ψ : Site → V) (h : (Function.support ψ).Finite) :
    ∑ᶠ x, chargeDensity (𝕜 := 𝕜) Q (run S beat ψ x) = ∑ᶠ x, chargeDensity (𝕜 := 𝕜) Q (ψ x) :=
  total_beat S _ (splits_charge S hS Q hQ) ψ h

/-- **A read that keeps the inner product and commutes with `Q` keeps the charge density.** -/
theorem keeps_charge (Q : V →+ V) (R : Site → V → V)
    (hU : ∀ x v w, @inner 𝕜 V _ (R x v) (R x w) = @inner 𝕜 V _ v w) (hRQ : ∀ x v, R x (Q v) = Q (R x v)) :
    Keeps (chargeDensity (𝕜 := 𝕜) Q) R := by
  intro x v
  simp only [chargeDensity]
  rw [← hRQ, hU]

/-- A read that keeps the inner product keeps the norm density. -/
theorem keeps_normSq (R : Site → V → V) (hU : ∀ x v w, @inner 𝕜 V _ (R x v) (R x w) = @inner 𝕜 V _ v w) :
    Keeps (normSq (V := V)) R := by
  intro x v
  simp only [normSq]
  have h1 := inner_self_eq_norm_sq_to_K (𝕜 := 𝕜) (R x v)
  have h2 := inner_self_eq_norm_sq_to_K (𝕜 := 𝕜) v
  rw [hU, h2] at h1
  have h3 : ((‖v‖ ^ 2 : ℝ) : 𝕜) = ((‖R x v‖ ^ 2 : ℝ) : 𝕜) := by push_cast; exact h1
  exact (RCLike.ofReal_inj.mp h3).symm

/-- **The charge law survives the read**: travel then read, frame by frame, with on-site reads that keep the inner
    product and commute with `Q`. -/
theorem charge_matterRun_local_law (S : Spin V) (hS : Orth (𝕜 := 𝕜) S) (Q : V →+ V) (hQ : Commutes S Q)
    (Rd : ℕ → Site → V → V)
    (hU : ∀ k x v w, @inner 𝕜 V _ (Rd k x v) (Rd k x w) = @inner 𝕜 V _ v w)
    (hRQ : ∀ k x v, Rd k x (Q v) = Q (Rd k x v)) (ψ0 : Site → V) (x : Site) (n : ℕ) :
    chargeDensity (𝕜 := 𝕜) Q (matterRun (walkFrame S) (fun k => onSite (Rd k)) ψ0 n x)
        - chargeDensity Q (ψ0 x)
      = -∑ k ∈ Finset.range n, divRun S (chargeDensity (𝕜 := 𝕜) Q) (frame (frameOf k))
          (matterRun (walkFrame S) (fun k => onSite (Rd k)) ψ0 k) x :=
  matterRun_local_law S _ (splits_charge S hS Q hQ) Rd (fun k => keeps_charge Q (Rd k) (hU k) (hRQ k)) ψ0 x n

/-! ### The hypotheses are met: the two-component spin rule -/

/-- The two-component spin rule on `C^2` (`EuclideanSpace ℂ (Fin 2)`): on every axis the first component rides
    forward and the second rides back (the engine's two halves of a two-component value). -/
def twoComp : Spin (EuclideanSpace ℂ (Fin 2)) where
  up := fun _ v => EuclideanSpace.single 0 (v 0)
  dn := fun _ v => EuclideanSpace.single 1 (v 1)
  up_add := fun _ v w => by ext i; fin_cases i <;> simp
  dn_add := fun _ v w => by ext i; fin_cases i <;> simp
  up_up := fun _ v => by ext i; fin_cases i <;> simp
  dn_dn := fun _ v => by ext i; fin_cases i <;> simp
  up_dn := fun _ v => by ext i; fin_cases i <;> simp
  dn_up := fun _ v => by ext i; fin_cases i <;> simp
  whole := fun _ v => by ext i; fin_cases i <;> simp

/-- Its two parts are orthogonal projections. -/
theorem orth_twoComp : Orth (𝕜 := ℂ) twoComp := by
  intro a v w
  simp [twoComp, EuclideanSpace.inner_single_left]

/-- The number operator of the forward component, a charge commuting with the two-component rule, is a nonzero
    example of `Commutes`. -/
def upCount : EuclideanSpace ℂ (Fin 2) →+ EuclideanSpace ℂ (Fin 2) where
  toFun := fun v => EuclideanSpace.single 0 (v 0)
  map_zero' := by ext i; fin_cases i <;> simp
  map_add' := fun v w => by ext i; fin_cases i <;> simp

theorem commutes_upCount : Commutes twoComp upCount := by
  intro a v
  constructor <;> (ext i; fin_cases i <;> simp [twoComp, upCount])

end Inner

end

end CIRISHolon.WalkCurrent
