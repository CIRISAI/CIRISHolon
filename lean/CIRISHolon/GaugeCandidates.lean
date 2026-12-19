/-
CIRISHolon.GaugeCandidates: what fixes the 132 of chain link 14 (`EndToEndGroup.link_gauge_group`).

The candidate list `GaugeGroup.candidates` is built by a search: thirty algebras, a label box cut at the first label
whose dimension passes 32, filtered to dimension 2 to 32. Here the set it searches is a definition, and the list is
exactly that set, each member once.

  * `InSearch c`            `c`'s algebra is one of the thirty compact simple Lie algebras of rank at most 8
                            (`GaugeGroup.groups`: A1 to A8, B2 to B8, C3 to C8, D4 to D8, E6, E7, F4, G2), and its
                            highest weight is a dominant weight (nonnegative Dynkin labels, one per simple root) whose
                            Weyl dimension is between 2 and 32.

PROVED:

  * `candidates_sound`      every listed candidate is `InSearch`.
  * `candidates_exactly`    a candidate is listed if and only if it is `InSearch` (with
                            `GaugeGroup.candidates_complete` for the converse).
  * `candidates_nodup`      no candidate is listed twice.
  * `link_14_candidates`    so the list is exactly the set `InSearch`, and it has 132 members.

Scope: that the thirty `Alg` records are the Cartan data of the named algebras is the content of
`GaugeGroup.groups` and its literals (`groups_eq`); E8 is left out because it has no representation below 248.
-/
import CIRISHolon.GaugeGroup

namespace CIRISHolon.GaugeCandidates

open GaugeGroup

/-- **The set the search covers.** -/
def InSearch (c : Cand) : Prop :=
  c.g ∈ groups ∧ c.hw.length = c.g.rank ∧ NN c.hw ∧ 2 ≤ c.g.dim c.hw ∧ c.g.dim c.hw ≤ 32

theorem box_mem : ∀ (bs : List Nat) (l : List Int), l ∈ box bs → l.length = bs.length ∧ NN l
  | [], l, h => by
    simp [box] at h; subst h; exact ⟨rfl, fun x hx => by simp at hx⟩
  | b :: bs, l, h => by
    simp only [box, List.mem_flatMap, List.mem_range, List.mem_map] at h
    obtain ⟨t, _, rest, hrest, rfl⟩ := h
    obtain ⟨hlen, hnn⟩ := box_mem bs rest hrest
    refine ⟨by simp [hlen], ?_⟩
    intro x hx
    simp only [List.mem_cons] at hx
    rcases hx with rfl | hx
    · omega
    · exact hnn x hx

theorem irreps_sound (g : Alg) (l : List Int) (h : l ∈ g.irreps) :
    l.length = g.rank ∧ NN l ∧ 2 ≤ g.dim l ∧ g.dim l ≤ 32 := by
  simp only [Alg.irreps, List.mem_filter, inRange, Bool.and_eq_true, decide_eq_true_eq] at h
  obtain ⟨hb, h2, h32⟩ := h
  obtain ⟨hlen, hnn⟩ := box_mem _ l hb
  exact ⟨by simpa using hlen, hnn, h2, h32⟩

/-- **Every listed candidate is in the search's set.** -/
theorem candidates_sound (c : Cand) (h : c ∈ candidates) : InSearch c := by
  simp only [candidates, candidatesOf, List.mem_flatMap, List.mem_map] at h
  obtain ⟨g, hg, hw, hhw, rfl⟩ := h
  exact ⟨hg, irreps_sound g hw hhw⟩

/-- **The list is exactly the set.** -/
theorem candidates_exactly (c : Cand) : c ∈ candidates ↔ InSearch c := by
  refine ⟨candidates_sound c, ?_⟩
  rintro ⟨hg, hlen, hnn, h2, h32⟩
  exact candidates_complete c.g hg c.hw hlen hnn h2 h32

set_option maxRecDepth 1000000 in
/-- The names and highest weights of the 132, as the search reads them. -/
theorem names_nodup : (bigSummary.map fun s => (s.1, s.2.1)).Nodup := by decide

/-- **No candidate is listed twice.** -/
theorem candidates_nodup : candidates.Nodup := by
  have h : (candidates.map fun c => (c.g.name, c.hw)) = bigSummary.map fun s => (s.1, s.2.1) := by
    rw [← candidates_summary, List.map_map]; rfl
  have hn : (candidates.map fun c => (c.g.name, c.hw)).Nodup := by rw [h]; exact names_nodup
  exact List.Pairwise.of_map _ (fun a b h e => h (congrArg (fun c : Cand => (c.g.name, c.hw)) e)) hn

/-- **Link 14's 132**: the candidate list is exactly the set `InSearch`, each member once, 132 members. -/
theorem link_14_candidates :
    (∀ c, c ∈ candidates ↔ InSearch c) ∧ candidates.Nodup ∧ candidates.length = 132 :=
  ⟨candidates_exactly, candidates_nodup, candidates_count⟩

end CIRISHolon.GaugeCandidates
