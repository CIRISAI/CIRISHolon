/-
CIRISHolon.ForceWholeHand: the force's act's angle set beside the hand's strength.

`ForceWholeAct`: under the record's rule `hone` is the act's expected count set to one, and on
colour's axis it fixes the act's angle `theta`, the turn per unit of charge inside the read's
chance: `theta^2 = 3` at first order. The hand (campaign 44) has two strengths on the record:
HAND-5's `lambda`, in the mass `m(k) = lambda G(k) / 3` (`HAND5_STAKE.md`, section 2; the
hypothesis `H_mass` of `ClosedGroup.one_function` at `lambda = 1`), and the drive's whole-hop
setting `m` of `ForcedThree.kick_proportional_is_turn`, which the kept beat takes at `+1` or
`-1` only (`ClosedGroupHand.kept_is_not_drive`). This file says how the three stand.

THE ANSWER. In the record's definitions they are three objects, and none is a function of
another. All three are read off one function, the read's chance after a hop on colour's axis,
`ClosedGroup.lossChance colour a phi`, at three places: `theta` sets the angle inside it,
`lambda` multiplies its sum over the beat's fifteen hops, and the setting `m` multiplies the
mode, a whole number. The definition that would join `theta` and `lambda` is named below and
its map proved.

PROVED.

  * `act_is_hop_leak`        The act's chance on a word whose turn `theta t` equals a hop's turn
                             `w k_a` is that hop's leak (`ClosedGroup.colour_loss_is_leak`): the act
                             and a hop are one chance at one angle.
  * `hand_scales_sum`        HAND-5's mass at strength `lambda` is `lambda` times the summed
                             chance of the beat's fifteen hops (`ClosedGroup.beat_loss_sum`).
  * `independent`            For every `lambda` the hand's mass is defined, and the act's
                             first-order whole fixes `theta^2 = 3` whatever `lambda` is: the
                             definitions share no variable.
  * `setting_whole`          The kept beat's setting is `1` or `-1` on each line.
  * `angle_not_setting`      No whole number squared is `3`: the act's first-order angle is not
                             a whole-hop setting.
  * `join_map`               THE JOINING DEFINITION, as a hypothesis: the act's chance on a word
                             is the hand's chance at strength `lambda` on one hop `(a, w)` at mode
                             `k`. Under it `sin^2 (theta t / 2) = lambda sin^2 (w k_a / 2)`.
  * `join_at_one`            At `lambda = 1` the join gives `cos (theta t) = cos (w k_a)`: the act's
                             turn is the hop's turn, up to sign and whole revolutions.
  * `join_whole`             Under the join, on the eight words of charge `1/2`, `hone`'s exact
                             form `sin^2 (theta / 4) = 3/16` is `lambda sin^2 (w k_a / 2) = 3/16`.

NOT IN THIS FILE. The price `0.0205` is the slowing per unit of the coupling: it multiplies a
coupling that is given, and fixes none. No value of `theta` follows from it, and none is printed.
-/
import CIRISHolon.ForceWholeAct
import CIRISHolon.ClosedGroupHand

namespace CIRISHolon.ForceWholeHand

open CIRISHolon CIRISHolon.Read

/-- **The act and a hop are one chance.** When the act's turn on a word, `theta t`, equals the
    hop `(a, w)`'s turn at mode `k`, `w k_a`, the act's chance is that hop's leak. -/
theorem act_is_hop_leak (k : Fin 3 → ℝ) (a : Fin 3) (w : ℕ) (θ t : ℝ) (h : θ * t = (w : ℝ) * k a) :
    ClosedGroup.lossChance ClosedGroup.colour a (θ * t) = ReadLeak.leak k (a, w) := by
  rw [h]
  exact ClosedGroup.colour_loss_is_leak k (a, w)

/-- **The hand's strength multiplies the beat's summed chance.** HAND-5's mass at `lambda`,
    `lambda G k / 3`, is `lambda` times the fifteen hops' chances added. -/
theorem hand_scales_sum (lam : ℝ) (k : Fin 3 → ℝ) :
    lam * ReadLaw.G k / 3
      = lam * (OrderBlind.subs.map (fun t => ClosedGroup.lossChance ClosedGroup.colour t.1
          ((t.2 : ℝ) * k t.1))).sum := by
  rw [ClosedGroup.beat_loss_sum]; ring

/-- **The definitions share no variable.** For every `lambda` the hand's mass is defined, and the
    act's first-order whole fixes `theta^2 = 3` whatever `lambda` is. -/
theorem independent (lam θ : ℝ) (a : Fin 3) :
    (∃ m : (Fin 3 → ℝ) → ℝ, ∀ k, m k = lam * ReadLaw.G k / 3) ∧
    (ForceWhole.coupling ClosedGroup.colour a θ = 1 / 2 ↔ θ ^ 2 = 3) :=
  ⟨⟨fun k => lam * ReadLaw.G k / 3, fun _ => rfl⟩, ForceWholeAct.first_order_angle a θ⟩

/-- **The kept beat's setting is `1` or `-1`** on each line (`ClosedGroupHand.branch_setting`). -/
theorem setting_whole (ε : ClosedGroupBeat.Branch) (a : Fin 3) :
    ClosedGroupHand.branch_setting ε a = 1 ∨ ClosedGroupHand.branch_setting ε a = -1 := by
  unfold ClosedGroupHand.branch_setting
  split_ifs <;> simp

/-- **The act's first-order angle is not a whole-hop setting:** no whole number squared is `3`. -/
theorem angle_not_setting (m : ℤ) : m ^ 2 ≠ 3 := by
  intro h
  have h1 : m < 2 := by nlinarith
  have h2 : -2 < m := by nlinarith
  interval_cases m <;> norm_num at h

/-- **The joining definition, and its map.** If the act's chance on a word equals the hand's
    chance at strength `lambda` on the hop `(a, w)` at mode `k`, then
    `sin^2 (theta t / 2) = lambda sin^2 (w k_a / 2)`. -/
theorem join_map (k : Fin 3 → ℝ) (a : Fin 3) (w : ℕ) (lam θ t : ℝ)
    (hjoin : ClosedGroup.lossChance ClosedGroup.colour a (θ * t) = lam * ReadLeak.leak k (a, w)) :
    Real.sin (θ * t / 2) ^ 2 = lam * Real.sin ((w : ℝ) * k a / 2) ^ 2 := by
  rw [ForceWhole.chance_exact, ClosedGroup.colour_sq, ReadLeak.leak] at hjoin
  simp only at hjoin
  linarith

/-- **At `lambda = 1` the act's turn is the hop's turn,** up to sign and whole revolutions:
    `cos (theta t) = cos (w k_a)`. -/
theorem join_at_one (k : Fin 3 → ℝ) (a : Fin 3) (w : ℕ) (θ t : ℝ)
    (hjoin : ClosedGroup.lossChance ClosedGroup.colour a (θ * t) = 1 * ReadLeak.leak k (a, w)) :
    Real.cos (θ * t) = Real.cos ((w : ℝ) * k a) := by
  have h := join_map k a w 1 θ t hjoin
  rw [Real.sin_sq_eq_half_sub, Real.sin_sq_eq_half_sub,
    show 2 * (θ * t / 2) = θ * t by ring, show 2 * ((w : ℝ) * k a / 2) = (w : ℝ) * k a by ring] at h
  linarith

/-- **`hone` under the join.** On the eight words of charge `1/2`, the exact whole
    `sin^2 (theta / 4) = 3/16` is `lambda sin^2 (w k_a / 2) = 3/16`. -/
theorem join_whole (k : Fin 3 → ℝ) (a : Fin 3) (w : ℕ) (lam θ : ℝ)
    (hjoin : ClosedGroup.lossChance ClosedGroup.colour a (θ * (1 / 2)) = lam * ReadLeak.leak k (a, w)) :
    (Real.sin (θ / 4) ^ 2 = 3 / 16 ↔ lam * Real.sin ((w : ℝ) * k a / 2) ^ 2 = 3 / 16) := by
  have h := join_map k a w lam θ (1 / 2) hjoin
  rw [show θ * (1 / 2) / 2 = θ / 4 by ring] at h
  rw [h]

end CIRISHolon.ForceWholeHand
