/-
CIRISHolon.WordCurrent: the conserved current normalised to the word charges, in a field on the links, and the
sixteen's counts hand by hand.

`LinkField` couples one field to the links through a charge's action. Here the field has one component a word, and
the action turns word `w` by `q w` times the link's angle: the field on the links is coupled to the word charges on
one walk. The conserved density is `Σ_w q_w ρ_w`, and its current is `Σ_w q_w J_w`, the walk's own current
(`WalkCurrent.current`) of each word weighted by its charge.

PROVED (no sorry, no new axiom, no native_decide):
  * `wordSpin`, `wordCharge`      the spin rule and the charge's action on a field of words; each is what
                                  `LinkField.Charge` asks.
  * `linkHop_word`                each word walks in the link field scaled by its own charge: word `w` crosses a link
                                  of angle `θ` turned by `q_w θ`.
  * `splits_word`, `invariant_word`: the charge-weighted density splits over the spin rule, and the action keeps it.
  * `current_word`, `divergence_word`: the word current is the charge-weighted sum of each word's own current.
  * `word_local_law`              THE LAW, exact, in every link field: the change of `Σ_w q_w ρ_w` at a site in one
                                  step is minus the divergence of `Σ_w q_w J_w`.
  * `word_gauss_kept`             Gauss's law for the word charges is kept by the step with its deposit.
  * `wordDensity_single`          a field in one word alone has that word's charge times its own density: the
                                  current is normalised to the word charges.
  * `neutral_filling`             a set of words whose charges sum to zero, filled alike, has no charge density.
  * THE SIXTEEN. With `q6 i` six times the electric charge of the sixteen's state `i` (`StraightLine.charge6` on
    `Forced.wordOf`), and `CornerHands.hand` the hand of its corner:
      `q6_table`                  the charges: `-6, -4, -4, -2, -4, -2, -2, 0, 0, 2, 2, 4, 2, 4, 4, 6`.
      `hand_table`                the hand is `+` on four states (the corners `000` and `111`) and `-` on twelve.
      `charge_in_thirds`          every `q6` is even, and one is `2`: the charges are whole thirds, a third among them.
      `each_hand_neutral`         EACH HAND IS NEUTRAL BY ITSELF: the sum of the charge and the sum of its cube vanish
                                  over the `+` hand's states, and over the `-` hand's states.
      `each_hand_squares`         the squared charge: `72` on the `+` hand, `120` on the `-` hand (`2` and `10/3`).
      `sixteen_neutral`, `sixteen_squares`: the sixteen's charges sum to zero; their squares to `192` (`16/3`).
      `hand_charge_square`        the hands' sum of the squared charge is `-48`: `-4/3` in units of the charge.
      `hand_count`                the hands of the sixteen's corners sum to `-8`.
      `sixteen_filling_neutral`   the sixteen filled alike has no charge density; so has each hand's set.
      `sixteen_local_law`         the law for the sixteen's charges, in every link field.

WHAT THIS DOES NOT GIVE. The charge is a label on the field's components. `LinkField.pairRun_gauge` takes a contact that
commutes with the pair's total turn at a shared site (`LinkField.KeepsPair`), and `LinkGauss.pairBeat_commutes_gauss`
one that commutes with the function of the constraint in hand, with each walker's charge fixed. For ENCOUNTER-1's rule,
on words that it leaves as they are, both are proved (`LinkMeet.encounter_gauge_words`,
`LinkMeet.encounter_commutes_gauss`), and for every rule that leaves the words as they are and passes complex numbers,
at any number of walkers (`LinkCrew.crew_gauge_words`, `LinkCrew.wordwise_commutes`). Whether the walk's own encounter
moves the label is `GANTT.md`'s A10; a contact that does is `LinkJoin.labelContact_commutes_iff`. The rate at which the
hand's own count changes in a field with `E . B` is not derived here: the counts `hand_charge_square` and `hand_count`
are the coefficients it would carry. No pole is found.

CREDIT. Charges in thirds from three bits: Harari (1979), Shupe (1979), convergent findings. The sums of the charge
and of its cube as the conditions on a set of handed states: Bouchiat, Iliopoulos and Meyer (1972); Gross and
Jackiw (1972); for the sum of the charge, Delbourgo and Salam (1972) and Eguchi and Freund (1976) (`PRIOR_ART.md`
row C10). The change of a hand's count in a field with `E . B`: Adler (1969); Bell and Jackiw (1969). What was read
of each source, and which has a row of `PRIOR_ART.md`, is in `conformance/unify/LINK_FIELD_PAID.md`, "Credit".
-/
import CIRISHolon.LinkField
import CIRISHolon.CornerHands

namespace CIRISHolon.WordCurrent

open CIRISHolon.StraightLine CIRISHolon.WalkCurrent CIRISHolon.LinkField

noncomputable section

/-! ## 1. A field of words -/

section Words

variable {V : Type} [AddCommGroup V] {ι : Type}

/-- The spin rule on a field with one component a word: each component moves by the walk's own rule. -/
def wordSpin (ι : Type) (S : Spin V) : Spin (ι → V) where
  up := fun a v w => S.up a (v w)
  dn := fun a v w => S.dn a (v w)
  up_add := fun a v v' => by funext w; exact S.up_add a (v w) (v' w)
  dn_add := fun a v v' => by funext w; exact S.dn_add a (v w) (v' w)
  up_up := fun a v => by funext w; exact S.up_up a (v w)
  dn_dn := fun a v => by funext w; exact S.dn_dn a (v w)
  up_dn := fun a v => by funext w; exact S.up_dn a (v w)
  dn_up := fun a v => by funext w; exact S.dn_up a (v w)
  whole := fun a v => by funext w; exact S.whole a (v w)

variable {G : Type} [AddCommGroup G]

/-- The charge's action on words: word `w` is turned by `q w` times the angle. -/
def wordCharge (S : Spin V) (c : Charge S G) (q : ι → ℤ) : Charge (wordSpin ι S) G where
  act := fun g v w => c.act (q w • g) (v w)
  act_zero := fun v => by
    funext w
    show c.act (q w • (0 : G)) (v w) = v w
    rw [smul_zero, c.act_zero]
  act_add := fun g h v => by
    funext w
    show c.act (q w • (g + h)) (v w) = c.act (q w • g) (c.act (q w • h) (v w))
    rw [smul_add, c.act_add]
  act_map_add := fun g v v' => by
    funext w
    exact c.act_map_add (q w • g) (v w) (v' w)
  act_up := fun g a v => by
    funext w
    exact c.act_up (q w • g) a (v w)
  act_dn := fun g a v => by
    funext w
    exact c.act_dn (q w • g) a (v w)

/-- **Each word walks in the link field scaled by its own charge.** -/
theorem linkHop_word (S : Spin V) (c : Charge S G) (q : ι → ℤ) (u : Links G) (a : Axis) (n : ℕ)
    (ψ : Site → ι → V) (x : Site) (w : ι) :
    linkHop (wordSpin ι S) (wordCharge S c q) u a n ψ x w
      = linkHop S c (fun b z => q w • u b z) a n (fun y => ψ y w) x := by
  have h : ∀ s : Site, along (fun b z => q w • u b z) a n s = q w • along u a n s := by
    intro s
    unfold along
    rw [Finset.smul_sum]
  show S.up a (c.act (q w • along u a n (move a (-(n : ℤ)) x)) (ψ (move a (-(n : ℤ)) x) w))
      + S.dn a (c.act (q w • -(along u a n x)) (ψ (move a (n : ℤ) x) w))
    = S.up a (c.act (along (fun b z => q w • u b z) a n (move a (-(n : ℤ)) x)) (ψ (move a (-(n : ℤ)) x) w))
      + S.dn a (c.act (-(along (fun b z => q w • u b z) a n x)) (ψ (move a (n : ℤ) x) w))
  rw [h, h, smul_neg]

variable {M : Type} [AddCommGroup M] [Fintype ι]

/-- The charge density of a field of words: each word's density, weighted by its charge. -/
def wordDensity (q : ι → ℤ) (f : V → M) (v : ι → V) : M := ∑ w, q w • f (v w)

/-- The charge-weighted density splits over the spin rule. -/
theorem splits_word (S : Spin V) (f : V → M) (hf : Splits S f) (q : ι → ℤ) :
    Splits (wordSpin ι S) (wordDensity q f) := by
  intro a v v'
  show ∑ w, q w • f (S.up a (v w) + S.dn a (v' w))
    = ∑ w, q w • f (S.up a (v w)) + ∑ w, q w • f (S.dn a (v' w))
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun w _ => ?_
  rw [hf a, smul_add]

/-- The charge's action keeps the charge-weighted density. -/
theorem invariant_word (S : Spin V) (c : Charge S G) (f : V → M) (hc : Invariant c f) (q : ι → ℤ) :
    Invariant (wordCharge S c q) (wordDensity q f) := by
  intro g v
  show ∑ w, q w • f (c.act (q w • g) (v w)) = ∑ w, q w • f (v w)
  refine Finset.sum_congr rfl fun w _ => ?_
  rw [hc]

/-- **The word current is the charge-weighted sum of each word's own current.** -/
theorem current_word (S : Spin V) (f : V → M) (q : ι → ℤ) (a : Axis) (n : ℕ) (ψ : Site → ι → V) (x : Site) :
    current (wordSpin ι S) (wordDensity q f) a n ψ x = ∑ w, q w • current S f a n (fun y => ψ y w) x := by
  have h : ∀ w : ι, q w • current S f a n (fun y => ψ y w) x
      = ∑ k ∈ Finset.range n, q w • (f (S.up a (ψ (move a (-(k : ℤ)) x) w))
          - f (S.dn a (ψ (move a ((k : ℤ) + 1) x) w))) := by
    intro w
    unfold current
    rw [Finset.smul_sum]
  simp only [h]
  rw [Finset.sum_comm]
  unfold current
  refine Finset.sum_congr rfl fun k _ => ?_
  show (∑ w, q w • f (S.up a (ψ (move a (-(k : ℤ)) x) w)))
      - (∑ w, q w • f (S.dn a (ψ (move a ((k : ℤ) + 1) x) w)))
    = ∑ w, q w • (f (S.up a (ψ (move a (-(k : ℤ)) x) w)) - f (S.dn a (ψ (move a ((k : ℤ) + 1) x) w)))
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun w _ => ?_
  rw [smul_sub]

theorem divergence_word (S : Spin V) (f : V → M) (q : ι → ℤ) (a : Axis) (n : ℕ) (ψ : Site → ι → V) (x : Site) :
    divergence (wordSpin ι S) (wordDensity q f) a n ψ x
      = ∑ w, q w • divergence S f a n (fun y => ψ y w) x := by
  unfold divergence
  rw [current_word, current_word, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun w _ => ?_
  rw [smul_sub]

/-- **The law for the word charges, exact, in every link field.** The change of `Σ_w q_w ρ_w` at a site in one step
    is minus the divergence of `Σ_w q_w J_w`, each word's own current weighted by its charge. -/
theorem word_local_law (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (q : ι → ℤ) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → ι → V) (x : Site) :
    wordDensity q f (linkHop (wordSpin ι S) (wordCharge S c q) u a n ψ x) - wordDensity q f (ψ x)
      = -(∑ w, q w • divergence S f a n (fun y => ψ y w) x) := by
  rw [coupled_local_law (wordSpin ι S) (wordCharge S c q) (wordDensity q f) (splits_word S f hf q)
    (invariant_word S c f hc q), divergence_word]

/-- **Gauss's law for the word charges is kept** by the step with its deposit, at every site, in every link field. -/
theorem word_gauss_kept (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (q : ι → ℤ) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → ι → V) (E : Axis → Site → M) (x : Site) :
    gauss (wordDensity q f) (E - stepCurrent (wordSpin ι S) (wordDensity q f) a n ψ)
        (linkHop (wordSpin ι S) (wordCharge S c q) u a n ψ) x
      = gauss (wordDensity q f) E ψ x :=
  gauss_kept (wordSpin ι S) (wordCharge S c q) (wordDensity q f) (splits_word S f hf q)
    (invariant_word S c f hc q) u a n ψ E x

/-- **The current is normalised to the word charges.** A value in one word alone has that word's charge times its
    own density. -/
theorem wordDensity_single (S : Spin V) (f : V → M) (hf : Splits S f) (q : ι → ℤ) (w : ι) (v : ι → V)
    (hv : ∀ w', w' ≠ w → v w' = 0) : wordDensity q f v = q w • f (v w) := by
  unfold wordDensity
  refine Finset.sum_eq_single w (fun w' _ hw' => ?_) (fun h => absurd (Finset.mem_univ w) h)
  rw [hv w' hw', density_zero S f hf, smul_zero]

omit [AddCommGroup V] in
/-- **A neutral set of words, filled alike, has no charge density.** -/
theorem neutral_filling (f : V → M) (q : ι → ℤ) (hq : ∑ w, q w = 0) (v₀ : V) :
    wordDensity q f (fun _ => v₀) = 0 := by
  unfold wordDensity
  rw [← Finset.sum_smul, hq, zero_smul]

end Words

/-! ## 2. The sixteen, hand by hand -/

section Sixteen

open CIRISHolon.Forced CIRISHolon.CornerHands

/-- Six times the electric charge of the sixteen's state `i`. -/
def q6 (i : ℕ) : ℤ := charge6 (wordOf (stateAt i) true)

/-- The sixteen's charges, in sixths. -/
theorem q6_table :
    (List.range 16).map q6 = [-6, -4, -4, -2, -4, -2, -2, 0, 0, 2, 2, 4, 2, 4, 4, 6] := by decide

/-- The hand of each state's corner: `+` on the corners `000` and `111`, `-` on the six others. -/
theorem hand_table :
    (List.range 16).map (fun i => hand (cornerAt i))
      = [true, false, false, false, false, false, false, true,
         true, false, false, false, false, false, false, true] := by decide

/-- **The charges are whole thirds**: every charge in sixths is even, and one is a third. -/
theorem charge_in_thirds : (∀ i, i < 16 → q6 i % 2 = 0) ∧ q6 9 = 2 := by decide

/-- The sum over the states of one hand of a function of the charge. -/
def handSum (h : Bool) (F : ℤ → ℤ) : ℤ :=
  ((List.range 16).map fun i => if hand (cornerAt i) = h then F (q6 i) else 0).sum

/-- **Each hand is neutral by itself**: over the `+` hand's states, and over the `-` hand's states, the sum of the
    charge vanishes and the sum of its cube vanishes. -/
theorem each_hand_neutral :
    handSum true (fun q => q) = 0 ∧ handSum false (fun q => q) = 0 ∧
    handSum true (fun q => q ^ 3) = 0 ∧ handSum false (fun q => q ^ 3) = 0 := by decide

/- PLANTED FALSE (must fail): the frame's hand in place of the beat's.
theorem each_hand_neutral_planted :
    ((List.range 16).map fun i => if frameHand 0 (cornerAt i) = true then q6 i else 0).sum = 0 := by decide
-/

/-- The squared charge of each hand: `72` on the `+` hand and `120` on the `-` hand, `2` and `10/3` in units of the
    charge. -/
theorem each_hand_squares :
    handSum true (fun q => q ^ 2) = 72 ∧ handSum false (fun q => q ^ 2) = 120 := by decide

/-- The sixteen's charges sum to zero. -/
theorem sixteen_neutral : ((List.range 16).map q6).sum = 0 := by decide

/-- The sixteen's squared charges sum to `192`: `16/3` in units of the charge (`Locks.sixteen_charge_sq`). -/
theorem sixteen_squares : ((List.range 16).map fun i => q6 i ^ 2).sum = 192 := by decide

/-- **The hands' sum of the squared charge is `-48`**: `-4/3` in units of the charge. -/
theorem hand_charge_square : ((List.range 16).map fun i => sg (hand (cornerAt i)) * q6 i ^ 2).sum = -48 := by
  decide

/- PLANTED FALSE (must fail): one number changed, `-48` to `-46`.
theorem hand_charge_square_planted :
    ((List.range 16).map fun i => sg (hand (cornerAt i)) * q6 i ^ 2).sum = -46 := by
  decide
-/

/-- The hands of the sixteen's corners sum to `-8`. -/
theorem hand_count : ((List.range 16).map fun i => sg (hand (cornerAt i))).sum = -8 := by decide

/-- The two sums of `CornerHands.beat_passes` are the difference of the two hands' sums. -/
theorem beat_passes_by_hand :
    chargeSum hand = handSum true (fun q => q) - handSum false (fun q => q) ∧
    chargeCube hand = handSum true (fun q => q ^ 3) - handSum false (fun q => q ^ 3) := by decide

/-- The sixteen's charges as a function on its sixteen states. -/
def q16 (i : Fin 16) : ℤ := q6 i.val

/-- The charges of one hand's states, zero on the other hand's. -/
def q16Hand (h : Bool) (i : Fin 16) : ℤ := if hand (cornerAt i.val) = h then q6 i.val else 0

theorem q16_sum : ∑ i : Fin 16, q16 i = 0 := by decide

theorem q16Hand_sum : ∀ h : Bool, ∑ i : Fin 16, q16Hand h i = 0 := by decide

variable {V : Type} [AddCommGroup V] {M : Type} [AddCommGroup M]

omit [AddCommGroup V] in
/-- **The sixteen filled alike has no charge density**, and neither has either hand's set filled alike. -/
theorem sixteen_filling_neutral (f : V → M) (v₀ : V) :
    wordDensity q16 f (fun _ => v₀) = 0 ∧ ∀ h : Bool, wordDensity (q16Hand h) f (fun _ => v₀) = 0 :=
  ⟨neutral_filling f q16 q16_sum v₀, fun h => neutral_filling f (q16Hand h) (q16Hand_sum h) v₀⟩

/-- **The law for the sixteen's charges, exact, in every link field.** -/
theorem sixteen_local_law {G : Type} [AddCommGroup G] (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f)
    (hc : Invariant c f) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → Fin 16 → V) (x : Site) :
    wordDensity q16 f (linkHop (wordSpin (Fin 16) S) (wordCharge S c q16) u a n ψ x) - wordDensity q16 f (ψ x)
      = -(∑ w, q16 w • divergence S f a n (fun y => ψ y w) x) :=
  word_local_law S c f hf hc q16 u a n ψ x

end Sixteen

end

end CIRISHolon.WordCurrent
