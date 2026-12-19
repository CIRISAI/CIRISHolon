import b14a_runs.B14aCheck
import CIRISHolon.Species

/-! # B14a gate G5: the binder instrument

Run of the frozen stake `conformance/unify/B14A_SPECIES_STAKE.md` (frozen at 19c80c22),
sections 3.3, 4.3 and 8 (G5). `#binders` (B14aCheck.lean) prints every instance-implicit
binder of a built constant and whether its type mentions the `S` binder.

Run always: `finite_uniform` (known positive, `[Fintype S]`) and `cone_sum_iff` (known
negative, none). Run on `CIRISHolon.ConeQuant.cone_within` and `cone_within_uniform`: on this
branch ConeQuant.lean is not in the built library, and the command prints ABSENT for them.
The fixed terms at `Bare` (section 3.3) are written only when ConeQuant is in the built
library of the run's commit; here PLUG's branch is NOT-DECIDED and they are not written. -/

#binders CIRISHolon.Species.finite_uniform
#binders CIRISHolon.Species.cone_sum_iff
#binders CIRISHolon.ConeQuant.cone_within
#binders CIRISHolon.ConeQuant.cone_within_uniform
