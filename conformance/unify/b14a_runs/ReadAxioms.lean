import b14a_runs.SpeciesGen1
import CIRISHolon.SpeciesPlug
import CIRISHolon.SpeciesCopies
/-! B14a SPECIES, the read: the printed axiom list of each graded statement
(B14A_SPECIES_AMENDMENT_3.md item 3: reported beside each grade, so the literal word of section 4.1
can be compared with the grade). A read file: it proves nothing and is not imported by any file.
L1 to L13 (rule LEAN), E1 to E5 (rule EXTEND, which reads builds only), the PLUG pair (rule PLUG,
which reads binders and elaboration only). -/
#print axioms CIRISHolon.Species.species_card
#print axioms CIRISHolon.Species.Species.forall_iff
#print axioms CIRISHolon.Species.empty_cone_vacuous
#print axioms CIRISHolon.Species.species_cone_can_fail
#print axioms CIRISHolon.Species.charged_alone_not_cone
#print axioms CIRISHolon.Species.species_cone_iff_cross
#print axioms CIRISHolon.Species.cone_restrict
#print axioms CIRISHolon.Species.cone_sum_iff
#print axioms CIRISHolon.Species.cross_sum_iff
#print axioms CIRISHolon.Species.finite_uniform
#print axioms CIRISHolon.Species.Copies.within_restrict
#print axioms CIRISHolon.Species.Copies.within_sum_iff
#print axioms CIRISHolon.Species.Copies.slow_member_eps
#print axioms gen1_to_gen0
#print axioms gen1_iff
#print axioms gen1_cone_iff_cross
#print axioms gen1_card
#print axioms gen1_reader
#print axioms CIRISHolon.Species.Plug.species_cone_within
#print axioms CIRISHolon.Species.Plug.species_cone_within_uniform
