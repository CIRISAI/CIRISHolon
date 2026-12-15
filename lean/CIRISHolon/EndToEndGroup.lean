/-
CIRISHolon.EndToEndGroup: the gauge group row as a link of the chain.

`GaugeGroup.lean` proves GROUP-1's search in the Lean kernel (`conformance/unify/GAUGE_GROUP_LEAN.md`); its check is long, so
`EndToEnd.lean` does not import it, and this file imports both.

  * `link_gauge_group`  Of the 132 candidates (every irreducible representation of dimension 2 to 32 of the thirty compact
                        simple Lie algebras of rank at most 8), 52 are complex, and exactly four are consistent (complex,
                        anomaly-free, holding a generation): SO(10)'s 16 and 16bar and E6's 27 and 27bar. Each of the four
                        holds a generation. SO(10)'s 16 is one of them, and link 7's sixteen allowed words are sixteen.
-/
import CIRISHolon.EndToEnd
import CIRISHolon.GaugeGroup

namespace CIRISHolon.EndToEndGroup

open CIRISHolon CIRISHolon.StraightLine

/-- **Link 7b, the gauge group.** -/
theorem link_gauge_group :
    GaugeGroup.candidates.length = 132 ∧
    GaugeGroup.candidates.countP GaugeGroup.Cand.complex = 52 ∧
    (∀ c ∈ GaugeGroup.candidates,
      c.consistent ↔ c ∈ [GaugeGroup.so10_16, GaugeGroup.so10_16bar, GaugeGroup.e6_27, GaugeGroup.e6_27bar]) ∧
    (GaugeGroup.HoldsGeneration GaugeGroup.so10_16 ∧ GaugeGroup.HoldsGeneration GaugeGroup.so10_16bar ∧
      GaugeGroup.HoldsGeneration GaugeGroup.e6_27 ∧ GaugeGroup.HoldsGeneration GaugeGroup.e6_27bar) ∧
    GaugeGroup.so10_16 ∈ [GaugeGroup.so10_16, GaugeGroup.so10_16bar, GaugeGroup.e6_27, GaugeGroup.e6_27bar] ∧
    Fintype.card {w : Word // Allowed w} = 16 :=
  ⟨GaugeGroup.candidates_count, GaugeGroup.complex_count, GaugeGroup.gauge_group_four_of_132,
    GaugeGroup.four_hold_a_generation, by simp, Tower.sixteen⟩

end CIRISHolon.EndToEndGroup
