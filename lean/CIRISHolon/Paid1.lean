/-
CIRISHolon.Paid1: four owed written derivations, put in Lean as far as Lean can carry them (pay1: P10, P23, P26, P69).

Checked on Lean v4.14.0 with the manifest's Mathlib (`lean CIRISHolon/Paid1.lean`, zero errors and zero warnings;
each planted variant below fails). No `sorry`, no new axiom, no `native_decide`.

Each of the four items is a written derivation the record owes. None is proved here as its source states it: each
theorem below is the part Lean can check, with the piece the record still owes as a NAMED hypothesis or, for P10, as
a table entered by hand. Every theorem's docstring says what it pays, the outcome expected, what it must not assume,
whether it speaks of one thing or of the set, and where the reader is (`conformance/gravity/MISFITS.md`:
M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED). After each theorem a comment block holds a planted
false variant (one number or one direction changed) for a later check that it fails.

The record's statements this file stands on, each opened and cited by its own name and binders:
  * `EndToEnd.dLin`, `slopeD`, `lamStar`, `dLin_root`, `slopeD_pos`, `diff_hand_numbers`, `Measured` (`EndToEnd.lean`);
  * `DerivedBars.barB`, `tHi`, `nu`, `lightShare`, `hand_meets` (`DerivedBars.lean`);
  * `LinkRead.dress`, `spectrum_kept`, `turn_vertex_origin` (`LinkRead.lean`);
  * `ContactEndToEnd.independent_stiffness` (`ContactEndToEnd.lean`);
  * `NuWeakRead.lightest` (`NuWeakRead.lean`, beside `link_scaling`).

P10 (leg `steelman.l108.remainder_c1_c12`; tasks A14, B7b, B13, B14, B16). The cross table.
  * `OwedHyp`, `RuledRow`, `Bridge`, `ChainBinder`, `Run`: the audit's 13 owed hypotheses, its 10 ruled rows, the
    twelve bridges C1 to C12 of `ASTRA_FINITE_DENSITY_END_TO_END_2026-12-15.md` (section 4.7), the 29 `Prop` binders
    of `short_chain`, `rca_end_to_end` and `contact_end_to_end`, and the seven runs owed.
  * `table_counts`, `table_lists_complete`, `owed_per_run`   13, 10, 12, 29; seven runs holding 4, 1, 1, 2, 1, 1, 3.
  * `every_owed_has_bridge`, `every_ruled_has_bridge`, `every_binder_has_bridge`.
  * `bridges_without_owed`, `bridges_without_owed_or_ruled`, `bridges_without_binder`, `not_one_for_one`,
    `remainder_not_matched`   C2, C9 and C12 carry no owed hypothesis; C2 and C12 carry no ruled row either; C3, C5,
    C10 and C12 have no binder in any of the three chain theorems; the two lists do not match one for one.

P23 (legs `steelman.l158.holds_strength`, `l875.cancelling_term_owed`, `l807.excess_owed`; tasks B4, F3, E1).
  * `contactStep`             The contact as a rule on the read's strength: one frame lowers it by `kappa d`.
  * `contact_step_d`, `d_iter`, `hand_is_frame_rate`   Under that rule the hand is a rate that depends on the frame:
                              `|1 - kappa s|^n` times its first value.
  * `contact_fixed_iff`, `lamStar_stated`   Its one fixed strength is `lambda*`, `0.94645 < lambda* < 0.94646`.
  * `restores_iff`, `lowers_where_light_slower`, `wrong_sign_drives_away`   The sign: it restores exactly when it
                              lowers the strength where light is slower, and does not overshoot.
  * `fall_numbers`, `running_at_most`, `fall_factor`, `running_alone_fails`   The ask (a): a fall by `334` to
                              `1.198e-5` by frame `21400`; the running's `1.91` alone leaves the hand `174` times over.
  * `d_never_grows`, `contact_holds_whole`   B4's deliverable with E1's bound: once inside the derived bar, the hand
                              meets the whole last write at every later frame.

P26 (leg `steelman.l59.independent_stiffness`; tasks B7b, B10).
  * `induced_blind_to_longitudinal`   What matter induces does not see a longitudinal link (`LinkRead.spectrum_kept`).
  * `quadratic_kills_gauge`   A quadratic action unchanged by a longitudinal link has no term along it.
  * `read_contact_induced`    The read's own contact with the link at the origin: first order `0`, second `m^2 > 0`.
  * `link_action_fork`        With terms of its own the ratio is free; wholly induced, it is the matter's `B0 / E0`.

P69 (legs `steelman.l660.early_universe_row`, `l656.matter_excess`, `l907.rank_join_root3`, `l807.last_write`;
task F10b; E6, E7, C15, C21, B25 to B27).
  * `countN`, `count_shift`, `tilt_band_iff`, `pivot_in_band`   E6 to E7: the count's dependence on H0's coefficient,
                              and the band of counts the measured tilt allows.
  * `productAsked`, `product_numbers`, `product_antitone`, `product_read_outside`   Campaign 136.
  * `joinFactorSq`, `join_factor_numbers`, `root3_inside_rounding`, `root3_inside_iff`, `root3_error_asked`
                              Campaign 130.
  * `m1_fourth`, `m1_fourth_from_horizon`   C21.
  * `share_range_from_running`   B25 to B27.
-/
import Mathlib.Tactic
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Analysis.SpecialFunctions.Pow.Real
import CIRISHolon.EndToEnd
import CIRISHolon.DerivedBars
import CIRISHolon.LinkRead
import CIRISHolon.ContactEndToEnd
import CIRISHolon.NuWeakRead

namespace CIRISHolon.Paid1

open CIRISHolon

/-! ## P10. The cross table: the audit's owed and ruled rows against C1 to C12 and the chain theorems' binders

Source: `conformance/unify/END_TO_END_AUDIT_M4.md` ("The count", the tables of rows 1 to 104, R1 to R12, RA1 to RA8,
EC1, EC2, CC1 to CC8, and F10b) and `conformance/unify/ASTRA_FINITE_DENSITY_END_TO_END_2026-12-15.md`, section 4.7
(C1 to C12). The audit's "C11 -> C12", "C19", "C20", "C21" are GANTT task IDs, not these bridges; the bridges are the
type `Bridge` below. No generator of F10a's ledger exists in the tree, so the cells are entered by hand, each with its
reason; Lean checks the counts and what follows from the cells, not the cells. -/

/-- The audit's thirteen owed hypotheses (`END_TO_END_AUDIT_M4.md`, "The count", Owed). -/
inductive OwedHyp where
  | row14 | row15 | row55 | r9
  | row47
  | row93
  | row59 | row63
  | shareRange
  | ra8
  | ec1 | ec2 | cc8
  deriving DecidableEq

/-- The audit's ten ruled rows, on seven fields of `EndToEnd.Ruled` (F10b). -/
inductive RuledRow where
  | row11 | row12 | row23 | row32 | row40 | row41 | row49 | row61 | row62 | row68
  deriving DecidableEq

/-- The twelve owed bridges C1 to C12 (the Astra document, section 4.7; `STEELMAN.md` line 108). -/
inductive Bridge where
  | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 | C10 | C11 | C12
  deriving DecidableEq

/-- The seven runs the audit names for the thirteen owed hypotheses (GANTT task IDs). -/
inductive Run where
  | e6e7 | c19c20 | c21 | b4e1 | b25b27 | c11c12 | a14b16b14
  deriving DecidableEq

/-- The 29 distinct `Prop` binders of the three chain theorems: `EndToEndShort.short_chain` (`NuThirdRead.Rows`' four
fields, `EndToEnd.Ruled`'s seven), `RelationalEndToEnd.rca_end_to_end` (`hPQ`, `hreturn`, `hinj`, the five fields of
`RELATIONAL_RETURN_ALGEBRA_01`, the two of `EffectiveCone`) and `ContactEndToEnd.contact_end_to_end` (the first eight
of those and `he`, `hb`, `ht`, `axis`, `symm`, `cyc`, `refl`, `cross`). -/
inductive ChainBinder where
  | rowsDeltaT | rowsBarT | rowsDeltaW | rowsBarW
  | actFills | lightWhole | holderSpan | forceWholeEveryScale | lightWholeEveryScale | fillIsRecord | softHold
  | hPQ | hreturn | hinj
  | accessible | classTransfer | scalarCommutant | noncommuting | cp
  | conePositive | coneCommon
  | ccHe | ccHb | ccHt | ccAxis | ccSymm | ccCyc | ccRefl | ccCross
  deriving DecidableEq

def owedAll : List OwedHyp :=
  [.row14, .row15, .row55, .r9, .row47, .row93, .row59, .row63, .shareRange, .ra8, .ec1, .ec2, .cc8]

def ruledAll : List RuledRow :=
  [.row11, .row12, .row23, .row32, .row40, .row41, .row49, .row61, .row62, .row68]

def bridgeAll : List Bridge := [.C1, .C2, .C3, .C4, .C5, .C6, .C7, .C8, .C9, .C10, .C11, .C12]

def binderAll : List ChainBinder :=
  [.rowsDeltaT, .rowsBarT, .rowsDeltaW, .rowsBarW,
   .actFills, .lightWhole, .holderSpan, .forceWholeEveryScale, .lightWholeEveryScale, .fillIsRecord, .softHold,
   .hPQ, .hreturn, .hinj, .accessible, .classTransfer, .scalarCommutant, .noncommuting, .cp,
   .conePositive, .coneCommon,
   .ccHe, .ccHb, .ccHt, .ccAxis, .ccSymm, .ccCyc, .ccRefl, .ccCross]

/-- The run the audit names for each owed hypothesis. -/
def runOf : OwedHyp → Run
  | .row14 => .e6e7 | .row15 => .e6e7 | .row55 => .e6e7 | .r9 => .e6e7
  | .row47 => .c19c20
  | .row93 => .c21
  | .row59 => .b4e1 | .row63 => .b4e1
  | .shareRange => .b25b27
  | .ra8 => .c11c12
  | .ec1 => .a14b16b14 | .ec2 => .a14b16b14 | .cc8 => .a14b16b14

/-- **The cells, owed side.** The bridges each owed hypothesis falls under, with the reason:
  * rows 14, 15, 55 and R9 (`ln K1`, `pivotY`, `hH0`: the walk's `a(t)`, `H(t)`, `T(t)`): C11 names exactly these;
  * row 47 (the weak read on the rule's rows): C5 (which excitations are the weak-read states) and C7 (Row 13);
  * row 93 (`m1_link`, the lightest neutrino equal to the dark-energy scale): C7 (`(m1, m2, m3)`) with C10 (the
    horizon's density): a joint of two bridges;
  * rows 59 and 63 (what holds the read's strength, one speed for light and the electron): C4 (a common `c`) and C6;
  * `share_range` (light's coupling carried from `M_Z` to `M*`): C6 (scale dependence);
  * RA8 (`returns.cp`): C8;
  * EC1, EC2 (`cone.positive`, `cone.common` at the walk): C1 (A14's `U_RCA`) and C4;
  * CC8 (`cross`): C1, C3 (each species' limit), C4 and C6 (`Z_E`, `Z_B`). -/
def bridgesOf : OwedHyp → List Bridge
  | .row14 => [.C11] | .row15 => [.C11] | .row55 => [.C11] | .r9 => [.C11]
  | .row47 => [.C5, .C7]
  | .row93 => [.C7, .C10]
  | .row59 => [.C4, .C6] | .row63 => [.C4, .C6]
  | .shareRange => [.C6]
  | .ra8 => [.C8]
  | .ec1 => [.C1, .C4] | .ec2 => [.C1, .C4]
  | .cc8 => [.C1, .C3, .C4, .C6]

/-- **The cells, ruled side.** Rows 11, 12 (the couplings at the cell) and 23, 40, 41, 61, 62 (at every scale): C6;
row 32 (the holder, the Hubble radius of `2n` cells): C10 and C11; row 49 (the fill as a record): C9; row 68 (the soft
terms held): C6 and C7. -/
def ruledBridges : RuledRow → List Bridge
  | .row11 => [.C6] | .row12 => [.C6] | .row23 => [.C6] | .row40 => [.C6] | .row41 => [.C6]
  | .row61 => [.C6] | .row62 => [.C6]
  | .row32 => [.C10, .C11]
  | .row49 => [.C9]
  | .row68 => [.C6, .C7]

/-- **The cells, binder side.** The binders of the three chain theorems each bridge would discharge at the walk:
  * C1: `hPQ`, `hreturn`, `hinj` (the operators as restrictions of one `U_RCA`);
  * C2: `returns.accessible`, `classTransfer`, `scalarCommutant` (the retained sector and its observables);
  * C3: none: no chain theorem states a limit;
  * C4: `cone.positive`, `cone.common`, and `ht`, `axis`, `symm`, `cyc`, `refl`, `cross`;
  * C5: none: the species type is an implicit binder, not a `Prop` (B14a);
  * C6: `Ruled.act_fills`, `light_whole`, `force_whole_every_scale`, `light_whole_every_scale`, and `he`, `hb`, `cross`;
  * C7: `Rows`' four fields, `Ruled.soft_hold`, `returns.noncommuting`;
  * C8: `returns.cp`;
  * C9: `Ruled.fill_is_record`;
  * C10: none;
  * C11: `Ruled.holder_span`;
  * C12: none. -/
def dischargedBy : Bridge → List ChainBinder
  | .C1 => [.hPQ, .hreturn, .hinj]
  | .C2 => [.accessible, .classTransfer, .scalarCommutant]
  | .C3 => []
  | .C4 => [.conePositive, .coneCommon, .ccHt, .ccAxis, .ccSymm, .ccCyc, .ccRefl, .ccCross]
  | .C5 => []
  | .C6 => [.actFills, .lightWhole, .forceWholeEveryScale, .lightWholeEveryScale, .ccHe, .ccHb, .ccCross]
  | .C7 => [.rowsDeltaT, .rowsBarT, .rowsDeltaW, .rowsBarW, .softHold, .noncommuting]
  | .C8 => [.cp]
  | .C9 => [.fillIsRecord]
  | .C10 => []
  | .C11 => [.holderSpan]
  | .C12 => []

/-- One bridge whose list holds each binder (`cross` is also in C6's). -/
def firstBridge : ChainBinder → Bridge
  | .rowsDeltaT => .C7 | .rowsBarT => .C7 | .rowsDeltaW => .C7 | .rowsBarW => .C7
  | .actFills => .C6 | .lightWhole => .C6 | .holderSpan => .C11 | .forceWholeEveryScale => .C6
  | .lightWholeEveryScale => .C6 | .fillIsRecord => .C9 | .softHold => .C7
  | .hPQ => .C1 | .hreturn => .C1 | .hinj => .C1
  | .accessible => .C2 | .classTransfer => .C2 | .scalarCommutant => .C2 | .noncommuting => .C7 | .cp => .C8
  | .conePositive => .C4 | .coneCommon => .C4
  | .ccHe => .C6 | .ccHb => .C6 | .ccHt => .C4 | .ccAxis => .C4 | .ccSymm => .C4 | .ccCyc => .C4
  | .ccRefl => .C4 | .ccCross => .C4

/-- **The counts.**
PAYS: P10, leg `steelman.l108.remainder_c1_c12`, tasks A14, B7b, B13, B14, B16: the table's four margins.
EXPECT: 13 owed, 10 ruled, 12 bridges, 29 binders, as the audit counts them.
NOT ASSUMED: nothing about which row falls under which bridge; these are the lengths of the four lists.
ONE OR SET: the set: each number is a count over a whole list.
READER: does not enter (a count of hypotheses, no read of the walk). -/
theorem table_counts :
    owedAll.length = 13 ∧ ruledAll.length = 10 ∧ bridgeAll.length = 12 ∧ binderAll.length = 29 :=
  ⟨rfl, rfl, rfl, rfl⟩

/- PLANTED FALSE (must fail): one number changed, `13` to `12`.
theorem table_counts_planted :
    owedAll.length = 12 ∧ ruledAll.length = 10 ∧ bridgeAll.length = 12 ∧ binderAll.length = 29 :=
  ⟨rfl, rfl, rfl, rfl⟩
-/

/-- **The four lists leave nothing out.**
PAYS: P10 (the same leg and tasks): every row, bridge and binder of the types is in its list, so the counts are of
the whole types.
EXPECT: holds by cases.
NOT ASSUMED: that the types themselves hold every hypothesis of the chain; that is the audit's reading, taken as it
stands.
ONE OR SET: the set.
READER: does not enter. -/
theorem table_lists_complete :
    (∀ h : OwedHyp, h ∈ owedAll) ∧ (∀ r : RuledRow, r ∈ ruledAll) ∧ (∀ c : Bridge, c ∈ bridgeAll) ∧
    (∀ b : ChainBinder, b ∈ binderAll) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro x; cases x <;> decide
  · intro x; cases x <;> decide
  · intro x; cases x <;> decide
  · intro x; cases x <;> decide

/- PLANTED FALSE (must fail): the direction changed, every bridge is in the list of owed rows' first bridges.
theorem table_lists_complete_planted : ∀ c : Bridge, c ∈ [Bridge.C11, Bridge.C5, Bridge.C7] := by
  intro x; cases x <;> decide
-/

/-- **Thirteen owed hypotheses on seven runs.**
PAYS: P10: the audit's line "13 hypotheses on seven runs owed", run by run: E6 to E7 holds four, C19 with C20 one,
C21 one, B4 with E1 two, B25 to B27 one, C11 to C12 one, A14 with B16 and B13 to B14 three.
EXPECT: `4, 1, 1, 2, 1, 1, 3`.
NOT ASSUMED: the bridges; this is the audit's own grouping (`runOf`).
ONE OR SET: the set: counts over the thirteen.
READER: does not enter. -/
theorem owed_per_run :
    owedAll.countP (fun h => decide (runOf h = Run.e6e7)) = 4 ∧
    owedAll.countP (fun h => decide (runOf h = Run.c19c20)) = 1 ∧
    owedAll.countP (fun h => decide (runOf h = Run.c21)) = 1 ∧
    owedAll.countP (fun h => decide (runOf h = Run.b4e1)) = 2 ∧
    owedAll.countP (fun h => decide (runOf h = Run.b25b27)) = 1 ∧
    owedAll.countP (fun h => decide (runOf h = Run.c11c12)) = 1 ∧
    owedAll.countP (fun h => decide (runOf h = Run.a14b16b14)) = 3 := by
  decide

/- PLANTED FALSE (must fail): one number changed, E6 to E7 holds `3`.
theorem owed_per_run_planted : owedAll.countP (fun h => decide (runOf h = Run.e6e7)) = 3 := by
  decide
-/

/-- **Every owed hypothesis falls under a bridge.**
PAYS: P10: the first outcome that would hurt the leg, "an owed hypothesis with no C item" (rows 14 and 93 were the
candidates), does not occur on this table: C11 names `a(t)`, `H(t)`, `T(t)` and C7 names `(m1, m2, m3)`.
EXPECT: holds.
NOT ASSUMED: that the bridge, once proved, discharges the hypothesis; `bridgesOf` records under which bridge the
hypothesis's subject falls, entered by hand.
ONE OR SET: the set; row 93 and six others (rows 47, 59, 63, EC1, EC2, CC8) fall under more than one bridge, a joint
no single bridge holds.
READER: does not enter. -/
theorem every_owed_has_bridge : ∀ h : OwedHyp, bridgesOf h ≠ [] := by
  intro h; cases h <;> decide

/- PLANTED FALSE (must fail): the direction changed, every owed hypothesis has no bridge.
theorem every_owed_has_bridge_planted : ∀ h : OwedHyp, bridgesOf h = [] := by
  intro h; cases h <;> decide
-/

/-- **Every ruled row falls under a bridge.**
PAYS: P10: the ten ruled rows against C1 to C12.
EXPECT: holds; seven of the ten fall under C6 alone.
NOT ASSUMED: that a ruling is a derivation; the rows stay ruled.
ONE OR SET: the set.
READER: does not enter. -/
theorem every_ruled_has_bridge : ∀ r : RuledRow, ruledBridges r ≠ [] := by
  intro r; cases r <;> decide

/- PLANTED FALSE (must fail): one number changed, every ruled row falls under C6.
theorem every_ruled_has_bridge_planted : ∀ r : RuledRow, Bridge.C6 ∈ ruledBridges r := by
  intro r; cases r <;> decide
-/

/-- **Every binder of the three chain theorems is placed under a bridge.**
PAYS: P10: "each C item against the binder of `short_chain`, `rca_end_to_end` or `contact_end_to_end` it would
discharge", read from the binder's side: none of the 29 is left over.
EXPECT: holds.
NOT ASSUMED: that the binder is owed: `Rows`' four fields are run with their gates met, and RA4 to RA6 are used by no
proof (the audit's classes stand).
ONE OR SET: the set.
READER: does not enter. -/
theorem every_binder_has_bridge : ∀ b : ChainBinder, b ∈ dischargedBy (firstBridge b) := by
  intro b; cases b <;> decide

/- PLANTED FALSE (must fail): one number changed, every binder is under C4.
theorem every_binder_has_bridge_planted : ∀ b : ChainBinder, b ∈ dischargedBy Bridge.C4 := by
  intro b; cases b <;> decide
-/

/-- **Three bridges carry no owed hypothesis of the chain.**
PAYS: P10: the second outcome that would hurt, from the owed side: C2 (the physical sector), C9 (survival of the
excess) and C12 (the transfer to the sky) are under no owed hypothesis of any chain theorem.
EXPECT: holds: the chain theorems do not state what these three bridges would prove.
NOT ASSUMED: that these bridges are paid; they are owed and the chain does not yet ask for them.
ONE OR SET: the set.
READER: does not enter. -/
theorem bridges_without_owed :
    ∀ h : OwedHyp, Bridge.C2 ∉ bridgesOf h ∧ Bridge.C9 ∉ bridgesOf h ∧ Bridge.C12 ∉ bridgesOf h := by
  intro h; cases h <;> decide

/- PLANTED FALSE (must fail): one number changed, `C9` to `C11`.
theorem bridges_without_owed_planted :
    ∀ h : OwedHyp, Bridge.C2 ∉ bridgesOf h ∧ Bridge.C11 ∉ bridgesOf h ∧ Bridge.C12 ∉ bridgesOf h := by
  intro h; cases h <;> decide
-/

/-- **Two bridges carry neither an owed hypothesis nor a ruled row.**
PAYS: P10: C2 and C12 are under no ruled row either (C9 is under row 49's ruling).
EXPECT: holds.
NOT ASSUMED: as above.
ONE OR SET: the set.
READER: does not enter. -/
theorem bridges_without_owed_or_ruled :
    ∀ r : RuledRow, Bridge.C2 ∉ ruledBridges r ∧ Bridge.C12 ∉ ruledBridges r := by
  intro r; cases r <;> decide

/- PLANTED FALSE (must fail): one number changed, `C12` to `C9`.
theorem bridges_without_owed_or_ruled_planted :
    ∀ r : RuledRow, Bridge.C2 ∉ ruledBridges r ∧ Bridge.C9 ∉ ruledBridges r := by
  intro r; cases r <;> decide
-/

/-- **Four bridges have no binder in any of the three chain theorems.**
PAYS: P10: "a C item with no binder in any chain theorem (C10 emergent gravity is the likely one)": C3, C5, C10 and
C12 have none.
EXPECT: holds; C10 is among them, as the leg's evaluation expected.
NOT ASSUMED: that a binder could not be written for them; none of the three theorems has one today.
ONE OR SET: the set.
READER: does not enter. -/
theorem bridges_without_binder :
    dischargedBy Bridge.C3 = [] ∧ dischargedBy Bridge.C5 = [] ∧ dischargedBy Bridge.C10 = [] ∧
    dischargedBy Bridge.C12 = [] :=
  ⟨rfl, rfl, rfl, rfl⟩

/- PLANTED FALSE (must fail): one number changed, `C10` to `C11`.
theorem bridges_without_binder_planted :
    dischargedBy Bridge.C3 = [] ∧ dischargedBy Bridge.C5 = [] ∧ dischargedBy Bridge.C11 = [] ∧
    dischargedBy Bridge.C12 = [] :=
  ⟨rfl, rfl, rfl, rfl⟩
-/

/-- **The two lists do not match one for one.**
PAYS: P10: the completeness word. Four owed hypotheses share one bridge (C11), and one owed hypothesis falls under
four bridges (CC8).
EXPECT: holds: neither list is the other's relabelling.
NOT ASSUMED: nothing beyond the cells.
ONE OR SET: the set; CC8's four bridges are a joint.
READER: does not enter. -/
theorem not_one_for_one :
    bridgesOf OwedHyp.row14 = bridgesOf OwedHyp.row15 ∧ OwedHyp.row14 ≠ OwedHyp.row15 ∧
    (bridgesOf OwedHyp.cc8).length = 4 := by
  refine ⟨rfl, ?_, rfl⟩
  decide

/- PLANTED FALSE (must fail): one number changed, CC8 falls under `1` bridge.
theorem not_one_for_one_planted : (bridgesOf OwedHyp.cc8).length = 1 := rfl
-/

/-- **"The exact remainder", read as "every bridge is asked for by an owed hypothesis of the chain", fails.**
PAYS: P10: the statement the leg's relabel asks to drop.
EXPECT: refuted on this table, by C12.
NOT ASSUMED: nothing beyond the cells.
ONE OR SET: the set.
READER: does not enter. -/
theorem remainder_not_matched : ¬ (∀ c : Bridge, ∃ h : OwedHyp, c ∈ bridgesOf h) := by
  intro H
  obtain ⟨h, hh⟩ := H Bridge.C12
  exact (bridges_without_owed h).2.2 hh

/- PLANTED FALSE (must fail): the direction changed, the negation dropped.
theorem remainder_not_matched_planted : ∀ c : Bridge, ∃ h : OwedHyp, c ∈ bridgesOf h := by
  intro c; cases c <;> exact ⟨OwedHyp.row14, by decide⟩
-/

noncomputable section

/-! ## P23. F3's contact as a rate that depends on the frame

Source: `weak_links` `l158.holds_strength`, `l807.excess_owed`; `END_TO_END_AUDIT_M4.md` rows 59 and 63. The record's
hand is the same at every frame (`HandEpoch.hand_steady`) and `334` times the ripples' ask. What is owed is a contact
that ends. The derivation of the contact from the walk is NOT here: the rule `contactStep` is the named hypothesis
(`hContact` below). What is here is everything that follows once a contact has that form, and what its sign and rate
must be to meet the record's two asks.

Regime: F0's segment, where HAND-6's difference `d = delta_gamma - delta_f` is linear, `EndToEnd.dLin`, between the
ladder's `0.90` and `0.95`; `dLin` is used off the segment only as the same line.

Reader (M-READER-LEFT-OUT): the rule carries the strength frame to frame, which only a kept reader does, but the line
`dLin` it acts on is HAND-6's, read with a fresh reader after every hop. The proofs use only that `dLin` is affine
with positive slope (`dLin_root`, `slopeD_pos`), so every theorem below carries to the kept reader's line once HAND-9
gives it in that form; until then `lamStar`'s value and the numbers through `barB` are the fresh reader's, and
`contact_holds_whole` is not offered as the kept reader's result. -/

/-- The contact as a rule on the read's strength: in one frame the strength falls by `kappa` times the price
difference `d` there. `kappa > 0` lowers the strength where light is slower (`d > 0`). -/
def contactStep (κ l : ℝ) : ℝ := l - κ * EndToEnd.dLin l

/-- **One frame of the contact multiplies the difference by `1 - kappa s`.**
PAYS: P23, leg `steelman.l158.holds_strength`, tasks F3 and B4: the step every later statement uses.
EXPECT: holds, an identity on F0's line.
NOT ASSUMED: any value of the strength, of `kappa`, or that the difference is small.
ONE OR SET: the set: `d` is the difference of two walkers' prices, light's and the electron's, and has no meaning for
one of them alone.
READER: kept: the strength `l` is the reader's own, carried from one frame to the next; a fresh reader each frame
would drop it and the rule would have nothing to act on. -/
theorem contact_step_d (κ l : ℝ) :
    EndToEnd.dLin (contactStep κ l) = (1 - κ * EndToEnd.slopeD) * EndToEnd.dLin l := by
  unfold contactStep EndToEnd.dLin
  ring

/- PLANTED FALSE (must fail): the direction changed, `1 - kappa s` to `1 + kappa s`.
theorem contact_step_d_planted (κ l : ℝ) :
    EndToEnd.dLin (contactStep κ l) = (1 + κ * EndToEnd.slopeD) * EndToEnd.dLin l := by
  unfold contactStep EndToEnd.dLin
  ring
-/

/-- **The contact's one fixed strength is `lambda*`.**
PAYS: P23, tasks B4 and F3: "giving `lambda*`": a contact of this form, at any rate `kappa` other than zero, rests at
the strength where light and the electron have one price and nowhere else.
EXPECT: holds.
NOT ASSUMED: that the read sits at `lambda*`; the strength is free and the theorem says where the rule leaves it.
ONE OR SET: the set (the two prices).
READER: kept. -/
theorem contact_fixed_iff (κ l : ℝ) (hκ : κ ≠ 0) : contactStep κ l = l ↔ l = EndToEnd.lamStar := by
  have hs : (0 : ℝ) < EndToEnd.slopeD := by linarith [EndToEnd.slopeD_pos.1]
  unfold contactStep
  rw [EndToEnd.dLin_root]
  constructor
  · intro h
    have h1 : κ * (EndToEnd.slopeD * (l - EndToEnd.lamStar)) = 0 := by linarith
    rcases mul_eq_zero.mp h1 with h2 | h2
    · exact absurd h2 hκ
    · rcases mul_eq_zero.mp h2 with h3 | h3
      · exact absurd h3 hs.ne'
      · linarith
  · intro h
    rw [h]
    ring

/- PLANTED FALSE (must fail): one number changed, the fixed strength is the walk's `1`.
theorem contact_fixed_iff_planted (κ l : ℝ) (hκ : κ ≠ 0) : contactStep κ l = l ↔ l = 1 := by
  have hs : (0 : ℝ) < EndToEnd.slopeD := by linarith [EndToEnd.slopeD_pos.1]
  unfold contactStep
  rw [EndToEnd.dLin_root]
  constructor
  · intro h; nlinarith
  · intro h; rw [h]; ring
-/

/-- **`lambda*`, stated before the locating read.**
PAYS: P23, leg `steelman.l807.excess_owed`, task B4: B4's deliverable asks `lambda*` written down before B4a's
locating read. From HAND-6's two ladder reads at `0.90` and `0.95` alone: `0.94645 < lambda* < 0.94646`, and it is
the only zero of the difference on F0's line.
EXPECT: holds (`EndToEnd.diff_hand_numbers`, `dLin_root`).
NOT ASSUMED: any read at `lambda*` itself; B4a's read is not an input.
ONE OR SET: the set (the two prices).
READER: fresh in the reads this stands on (HAND-6 took a fresh reader after every hop, M-READER-LEFT-OUT); the value
is owed again on the kept reader's carrier (HAND-9). -/
theorem lamStar_stated :
    (0.94645 < EndToEnd.lamStar ∧ EndToEnd.lamStar < 0.94646) ∧
    ∀ l : ℝ, EndToEnd.dLin l = 0 ↔ l = EndToEnd.lamStar := by
  have hs : (0 : ℝ) < EndToEnd.slopeD := by linarith [EndToEnd.slopeD_pos.1]
  refine ⟨EndToEnd.diff_hand_numbers.1, ?_⟩
  intro l
  rw [EndToEnd.dLin_root]
  constructor
  · intro h
    rcases mul_eq_zero.mp h with h1 | h1
    · exact absurd h1 hs.ne'
    · linarith
  · intro h
    rw [h]
    ring

/- PLANTED FALSE (must fail): one number changed, `0.94646` to `0.94645` in the upper bound.
theorem lamStar_stated_planted : 0.94645 < EndToEnd.lamStar ∧ EndToEnd.lamStar < 0.94645 :=
  EndToEnd.diff_hand_numbers.1
-/

/-- **After `n` frames the difference is `(1 - kappa s)^n` times its first value.**
PAYS: P23, task F3: the contact's effect over frames.
EXPECT: holds, by induction on the frame.
NOT ASSUMED: the rule itself is the named hypothesis `hContact` (F3's derivation from the walk, owed); nothing is
assumed about where the strength starts.
ONE OR SET: the set.
READER: kept across all `n` frames. -/
theorem d_iter (κ : ℝ) (lam : ℕ → ℝ) (hContact : ∀ n, lam (n + 1) = contactStep κ (lam n)) (n : ℕ) :
    EndToEnd.dLin (lam n) = (1 - κ * EndToEnd.slopeD) ^ n * EndToEnd.dLin (lam 0) := by
  induction n with
  | zero => simp
  | succ n ih =>
    rw [hContact n, contact_step_d, ih]
    ring

/- PLANTED FALSE (must fail): one number changed, the power `n` to `n + 1`.
theorem d_iter_planted (κ : ℝ) (lam : ℕ → ℝ) (hContact : ∀ n, lam (n + 1) = contactStep κ (lam n)) (n : ℕ) :
    EndToEnd.dLin (lam n) = (1 - κ * EndToEnd.slopeD) ^ (n + 1) * EndToEnd.dLin (lam 0) := by
  induction n with
  | zero => simp
  | succ n ih =>
    rw [hContact n, contact_step_d, ih]
    ring
-/

/-- **The hand is a rate that depends on the frame.** With light's share `sh` of the difference, the hand at frame
`n` is `|1 - kappa s|^n` times the hand at the first frame.
PAYS: P23, leg `steelman.l158.holds_strength`, task F3: "F3's contact as a frame-dependent rate: a hand that ends".
EXPECT: proved with the added hypothesis `hContact`. Against it stands `HandEpoch.hand_steady`: every hand now on the
record is the same at every frame.
NOT ASSUMED: that the hand is small at any frame, or that the strength is near `lambda*`.
ONE OR SET: the set: the hand is the contact between light and the electron.
READER: kept. -/
theorem hand_is_frame_rate (sh κ : ℝ) (lam : ℕ → ℝ) (hContact : ∀ n, lam (n + 1) = contactStep κ (lam n))
    (n : ℕ) :
    sh * |EndToEnd.dLin (lam n)| = |1 - κ * EndToEnd.slopeD| ^ n * (sh * |EndToEnd.dLin (lam 0)|) := by
  rw [d_iter κ lam hContact n, abs_mul, abs_pow]
  ring

/- PLANTED FALSE (must fail): the direction changed, the hand does not depend on the frame.
theorem hand_is_frame_rate_planted (sh κ : ℝ) (lam : ℕ → ℝ)
    (hContact : ∀ n, lam (n + 1) = contactStep κ (lam n)) (n : ℕ) :
    sh * |EndToEnd.dLin (lam n)| = sh * |EndToEnd.dLin (lam 0)| := by
  rw [d_iter κ lam hContact n, abs_mul, abs_pow]
  ring
-/

/-- **The sign of the restoring effect.** The contact shrinks the difference exactly when `kappa > 0` and
`kappa s < 2`: it lowers the strength where light is slower, and does not overshoot past the mirror point.
PAYS: P23, task F3, ask (b): "lower strength where light is slower (`d_tot > 0`), since `d` crosses zero upward"
(`EndToEnd.slopeD_pos`: the slope is positive).
EXPECT: holds.
NOT ASSUMED: the sign of `kappa`; the theorem says which sign restores.
ONE OR SET: the set.
READER: kept. -/
theorem restores_iff (κ : ℝ) :
    |1 - κ * EndToEnd.slopeD| < 1 ↔ 0 < κ ∧ κ * EndToEnd.slopeD < 2 := by
  have hs : (0 : ℝ) < EndToEnd.slopeD := by linarith [EndToEnd.slopeD_pos.1]
  rw [abs_lt]
  constructor
  · rintro ⟨h1, h2⟩
    refine ⟨?_, by linarith⟩
    by_contra hk
    push_neg at hk
    have h3 := mul_nonneg (neg_nonneg.mpr hk) hs.le
    nlinarith [h3]
  · rintro ⟨h1, h2⟩
    have h3 := mul_pos h1 hs
    constructor <;> linarith

/- PLANTED FALSE (must fail): the direction changed, `0 < kappa` to `kappa < 0`.
theorem restores_iff_planted (κ : ℝ) :
    |1 - κ * EndToEnd.slopeD| < 1 ↔ κ < 0 ∧ κ * EndToEnd.slopeD < 2 := by
  have hs : (0 : ℝ) < EndToEnd.slopeD := by linarith [EndToEnd.slopeD_pos.1]
  rw [abs_lt]
  constructor
  · rintro ⟨h1, h2⟩
    refine ⟨?_, by linarith⟩
    nlinarith
  · rintro ⟨h1, h2⟩
    have h3 := mul_pos_of_neg_of_neg h1 (neg_neg_of_pos hs)
    constructor <;> nlinarith
-/

/-- **With `kappa > 0` one frame lowers the strength where light is slower, and raises it where light is faster.**
PAYS: P23, task F3, ask (b), frame by frame.
EXPECT: holds.
NOT ASSUMED: the size of `kappa` or of the difference.
ONE OR SET: the set.
READER: kept. -/
theorem lowers_where_light_slower (κ l : ℝ) (hκ : 0 < κ) :
    (0 < EndToEnd.dLin l → contactStep κ l < l) ∧ (EndToEnd.dLin l < 0 → l < contactStep κ l) := by
  unfold contactStep
  constructor
  · intro hd
    have h := mul_pos hκ hd
    linarith
  · intro hd
    have h := mul_pos hκ (neg_pos.mpr hd)
    nlinarith [h]

/- PLANTED FALSE (must fail): the direction changed, the strength rises where light is slower.
theorem lowers_where_light_slower_planted (κ l : ℝ) (hκ : 0 < κ) :
    0 < EndToEnd.dLin l → l < contactStep κ l := by
  unfold contactStep
  intro hd
  have h := mul_pos hκ hd
  linarith
-/

/-- **The other sign drives the strength away.** With `kappa < 0` every frame makes the difference larger.
PAYS: P23, task F3: the leg's "outcome that would hurt": a contact whose sign drives the strength away from
`lambda*`.
EXPECT: holds: such a contact fails ask (b) at every strength off `lambda*`.
NOT ASSUMED: the size of `kappa`.
ONE OR SET: the set.
READER: kept. -/
theorem wrong_sign_drives_away (κ l : ℝ) (hκ : κ < 0) (hd : EndToEnd.dLin l ≠ 0) :
    |EndToEnd.dLin l| < |EndToEnd.dLin (contactStep κ l)| := by
  have hs : (0 : ℝ) < EndToEnd.slopeD := by linarith [EndToEnd.slopeD_pos.1]
  have h0 := mul_pos (neg_pos.mpr hκ) hs
  have hq : (0 : ℝ) < 1 - κ * EndToEnd.slopeD - 1 := by nlinarith [h0]
  have hpos : 0 < |EndToEnd.dLin l| := abs_pos.mpr hd
  rw [contact_step_d, abs_mul, abs_of_pos (by linarith : (0 : ℝ) < 1 - κ * EndToEnd.slopeD)]
  nlinarith [mul_pos hq hpos]

/- PLANTED FALSE (must fail): the direction changed, `<` to `>`.
theorem wrong_sign_drives_away_planted (κ l : ℝ) (hκ : κ < 0) (hd : EndToEnd.dLin l ≠ 0) :
    |EndToEnd.dLin (contactStep κ l)| < |EndToEnd.dLin l| := by
  have hs : (0 : ℝ) < EndToEnd.slopeD := by linarith [EndToEnd.slopeD_pos.1]
  have hpos : 0 < |EndToEnd.dLin l| := abs_pos.mpr hd
  rw [contact_step_d, abs_mul]
  nlinarith
-/

/-- **The ask (a), in numbers.** At frame `21400` the ripples ask a hand of `nu / (2 t)`, between `1.198e-5` and
`1.199e-5`; the record's hand `(3/16) X_0` is between `334` and `335` times that.
PAYS: P23, task F3, ask (a): "a fall by a factor 334 to below 1.198e-5 by frame 2.140e4".
EXPECT: holds (arithmetic on PLACE-MOVE-1's `0.5129` and HAND-5's `0.0213699295377`, both run numbers).
NOT ASSUMED: that any hand meets the ask.
ONE OR SET: the set: the hand is light's share of the electron's price, two walkers.
READER: fresh in HAND-5's read of `X_0`; the number is taken as the record holds it. -/
theorem fall_numbers :
    ((1.198e-5 : ℝ) < 0.5129 / (2 * 21400) ∧ (0.5129 : ℝ) / (2 * 21400) < 1.199e-5) ∧
    ((334 : ℝ) * (0.5129 / (2 * 21400)) < 3 / 16 * 0.0213699295377 ∧
      (3 : ℝ) / 16 * 0.0213699295377 < 335 * (0.5129 / (2 * 21400))) := by
  norm_num

/- PLANTED FALSE (must fail): one number changed, `334` to `340`.
theorem fall_numbers_planted :
    (340 : ℝ) * (0.5129 / (2 * 21400)) < 3 / 16 * 0.0213699295377 := by
  norm_num
-/

/-- **The running gives at most `1.91`.** Light's coupling squared falls from the whole's `3/16` to no lower than
its measured floor `4 pi / 127.95`: a factor under `1.91`.
PAYS: P23, task F3, ask (a): "in a span where the coupling's running gives at most 1.91".
EXPECT: holds.
NOT ASSUMED: any running law; only the two ends.
ONE OR SET: one thing: light's coupling.
READER: does not enter. -/
theorem running_at_most : (3 : ℝ) / 16 * 127.95 < 1.91 * (4 * Real.pi) := by
  have hp := Real.pi_gt_d4
  linarith

/- PLANTED FALSE (must fail): one number changed, `1.91` to `1.90`.
theorem running_at_most_planted : (3 : ℝ) / 16 * 127.95 < 1.90 * (4 * Real.pi) := by
  have hp := Real.pi_gt_d4
  linarith
-/

/-- **What the fall asks of the contact's rate.** A hand that starts more than `333` times the ask `b` and is
`q^N` times its first value at frame `N`, and meets the ask there, has `q^N < 1 / 333`.
PAYS: P23, task F3, ask (a), as a condition on the rate: with `q = |1 - kappa s|` and `N = 21400`
(`hand_is_frame_rate`, `fall_numbers`).
EXPECT: holds.
NOT ASSUMED: that such a `q` exists on the walk; this is what a contact must supply.
ONE OR SET: the set (the hand).
READER: kept over the `N` frames. -/
theorem fall_factor (q b h0 : ℝ) (N : ℕ) (hb : 0 < b) (h0lo : 333 * b < h0) (hend : q ^ N * h0 ≤ b) :
    q ^ N * 333 < 1 := by
  by_contra hc
  push_neg at hc
  have hpos : 0 < q ^ N := by linarith
  have h1 := mul_pos hpos (sub_pos.mpr h0lo)
  have h2 := mul_le_mul_of_nonneg_right hc hb.le
  nlinarith [h1, h2, hend]

/- PLANTED FALSE (must fail): one number changed, `333` to `3330` in the conclusion.
theorem fall_factor_planted (q b h0 : ℝ) (N : ℕ) (hb : 0 < b) (h0lo : 333 * b < h0) (hend : q ^ N * h0 ≤ b) :
    q ^ N * 3330 < 1 := by
  by_contra hc
  push_neg at hc
  have hpos : 0 < q ^ N := by linarith
  have h1 := mul_pos hpos (sub_pos.mpr h0lo)
  have h2 := mul_le_mul_of_nonneg_right hc hb.le
  nlinarith [h1, h2, hend]
-/

/-- **The running alone does not meet the ask.** A hand that falls by no more than the running's `1.91` from more
than `333` times the ask is still more than `174` times the ask.
PAYS: P23, task F3, ask (a): why the contact must end by itself and not through the coupling.
EXPECT: holds.
NOT ASSUMED: the form of the hand between its two ends.
ONE OR SET: the set (the hand).
READER: does not enter. -/
theorem running_alone_fails (b h0 hEnd : ℝ) (hb : 0 < b) (h0lo : 333 * b < h0) (hrun : h0 ≤ 1.91 * hEnd) :
    174 * b < hEnd := by
  linarith

/- PLANTED FALSE (must fail): one number changed, `174` to `180`.
theorem running_alone_fails_planted (b h0 hEnd : ℝ) (hb : 0 < b) (h0lo : 333 * b < h0)
    (hrun : h0 ≤ 1.91 * hEnd) : 180 * b < hEnd := by
  linarith
-/

/-- **A restoring contact never lets the difference grow.**
PAYS: P23, task E1: the step E1's bound uses: from any frame on, the difference is no larger than it was.
EXPECT: holds, by induction on the frames after `n0`.
NOT ASSUMED: that the difference is inside any bar at `n0`.
ONE OR SET: the set.
READER: kept: the bound passes from frame to frame through the reader's strength. -/
theorem d_never_grows (κ : ℝ) (lam : ℕ → ℝ) (hContact : ∀ n, lam (n + 1) = contactStep κ (lam n))
    (hκ0 : 0 < κ) (hκ2 : κ * EndToEnd.slopeD < 2) (n0 k : ℕ) :
    |EndToEnd.dLin (lam (n0 + k))| ≤ |EndToEnd.dLin (lam n0)| := by
  have hq : |1 - κ * EndToEnd.slopeD| < 1 := (restores_iff κ).2 ⟨hκ0, hκ2⟩
  induction k with
  | zero => simp
  | succ k ih =>
    rw [← add_assoc, hContact (n0 + k), contact_step_d, abs_mul]
    have h0 := abs_nonneg (EndToEnd.dLin (lam (n0 + k)))
    nlinarith [mul_le_mul_of_nonneg_right hq.le h0, ih]

/- PLANTED FALSE (must fail): the direction changed, `≤` to `>`.
theorem d_never_grows_planted (κ : ℝ) (lam : ℕ → ℝ) (hContact : ∀ n, lam (n + 1) = contactStep κ (lam n))
    (hκ0 : 0 < κ) (hκ2 : κ * EndToEnd.slopeD < 2) (n0 k : ℕ) :
    |EndToEnd.dLin (lam n0)| < |EndToEnd.dLin (lam (n0 + k))| := by
  have hq : |1 - κ * EndToEnd.slopeD| < 1 := (restores_iff κ).2 ⟨hκ0, hκ2⟩
  induction k with
  | zero => simp
  | succ k ih =>
    rw [← add_assoc, hContact (n0 + k), contact_step_d, abs_mul]
    nlinarith
-/

/-- **B4's deliverable with E1's bound.** A restoring contact that has brought the difference inside the derived
bar by frame `N` holds the hand under the ripples' ask at every later frame and at every epoch the ripples allow:
`(3/16) |d| <= nu / (2 t)` for every `t <= 21480` (`DerivedBars.hand_meets`, `barB`).
PAYS: P23, legs `steelman.l158.holds_strength` and `l807.excess_owed`, tasks B4 and E1; audit rows 59 and 63: the
mechanism "that holds the read there from the last move on", then "E1's bound after the last move".
EXPECT: proved with added hypotheses: `hContact` (F3's contact has this form: owed, not derived from the walk here)
and `hN` (its rate is fast enough: `|1 - kappa s|^N |d_0| <= B`; by `fall_factor` that is a fall of more than `333`).
NOT ASSUMED: `Owed.last_write_whole` or any strength near `lambda*`: the first strength `lam 0` is free. The
conclusion is `DerivedBars.hand_meets`' form, not `2 t <= nu / hand`, which is false in Lean at `d = 0` exactly
(division by zero is zero) and needs `d ≠ 0` as `DerivedBars.bar_from_spine` takes it.
ONE OR SET: the set: light and the electron together; nothing here is a statement about one of them.
READER: kept, from frame `0` through every frame after `N`. -/
theorem contact_holds_whole (κ : ℝ) (lam : ℕ → ℝ) (hContact : ∀ n, lam (n + 1) = contactStep κ (lam n))
    (hκ0 : 0 < κ) (hκ2 : κ * EndToEnd.slopeD < 2) (N : ℕ)
    (hN : |1 - κ * EndToEnd.slopeD| ^ N * |EndToEnd.dLin (lam 0)| ≤ DerivedBars.barB)
    (k : ℕ) (t : ℝ) (ht0 : 0 < t) (ht : t ≤ DerivedBars.tHi) :
    DerivedBars.lightShare * |EndToEnd.dLin (lam (N + k))| ≤ DerivedBars.nu / (2 * t) := by
  have hin : |EndToEnd.dLin (lam N)| ≤ DerivedBars.barB := by
    rw [d_iter κ lam hContact N, abs_mul, abs_pow]
    exact hN
  exact DerivedBars.hand_meets _ t ht0 ht (le_trans (d_never_grows κ lam hContact hκ0 hκ2 N k) hin)

/- PLANTED FALSE (must fail): the direction changed, the hypothesis `hκ0 : 0 < κ` turned to `κ < 0`.
theorem contact_holds_whole_planted (κ : ℝ) (lam : ℕ → ℝ) (hContact : ∀ n, lam (n + 1) = contactStep κ (lam n))
    (hκ0 : κ < 0) (N : ℕ)
    (hN : |1 - κ * EndToEnd.slopeD| ^ N * |EndToEnd.dLin (lam 0)| ≤ DerivedBars.barB)
    (k : ℕ) (t : ℝ) (ht0 : 0 < t) (ht : t ≤ DerivedBars.tHi) :
    DerivedBars.lightShare * |EndToEnd.dLin (lam (N + k))| ≤ DerivedBars.nu / (2 * t) := by
  have hin : |EndToEnd.dLin (lam N)| ≤ DerivedBars.barB := by
    rw [d_iter κ lam hContact N, abs_mul, abs_pow]
    exact hN
  exact DerivedBars.hand_meets _ t ht0 ht (le_trans (by nlinarith) hin)
-/

/-! ## P26. B7b: the link's quadratic action, of its own or induced by matter

Source: `weak_links` `l59.independent_stiffness`. B7b waits on B7a (the gauge transformation and the Gauss
constraint, in Lean) and A13a. The action `K_mu_nu(Omega, q)` itself is NOT derived here. What is here: the part of
the question Lean can already settle from `LinkRead` (what matter induces is blind to a longitudinal link, so a
quadratic action it induces has no longitudinal term; the read's own contact is not zero), and the fork the leg turns
on, with the branch as a named hypothesis. -/

/-- **What matter induces does not see a longitudinal link.** For every `z` the determinant of `z - K` on the
dressed beat is the undressed one: any action built from the beat's spectrum is unchanged by a longitudinal link, at
every order.
PAYS: P26, leg `steelman.l59.independent_stiffness`, task B7b: the induced part's gauge invariance, the input to
"its transverse part that B8 and B10 read".
EXPECT: holds (`LinkRead.spectrum_kept`, cited whole).
NOT ASSUMED: that the link has no action of its own; this speaks of the induced part only.
ONE OR SET: the set: the walk and the read together carry the link (`W` and `R` both dressed);
`LinkRead.read_off_the_link_shows` is what happens when one of them is left out.
READER: kept in the beat and dressed with the walk: the read's hops carry the same phase as the walk's. -/
theorem induced_blind_to_longitudinal {n : Type*} [Fintype n] [DecidableEq n]
    (g : n → ℂ) (hg : ∀ i, g i ≠ 0) (W R : Matrix n n ℂ) (z : ℂ) :
    (z • (1 : Matrix n n ℂ) - LinkRead.dress g W * LinkRead.dress g R).det
      = (z • (1 : Matrix n n ℂ) - W * R).det :=
  LinkRead.spectrum_kept g hg W R z

/- PLANTED FALSE (must fail): the direction changed, the link on the walk's hops and not on the read's.
theorem induced_blind_to_longitudinal_planted {n : Type*} [Fintype n] [DecidableEq n]
    (g : n → ℂ) (hg : ∀ i, g i ≠ 0) (W R : Matrix n n ℂ) (z : ℂ) :
    (z • (1 : Matrix n n ℂ) - LinkRead.dress g W * R).det
      = (z • (1 : Matrix n n ℂ) - W * R).det :=
  LinkRead.spectrum_kept g hg W R z
-/

/-- **A quadratic action unchanged by a longitudinal link has no term along it.** `K` is the symmetric bilinear
form of the quadratic action on link configurations; `g` is a longitudinal one. If adding `g` never changes the
action, then `K a g = 0` for every `a`: in a mode, `K_mu_nu q^nu = 0`, and only the transverse part is left.
PAYS: P26, task B7b: "the quadratic action `K_mu_nu(Omega, q)` with its transverse part".
EXPECT: proved with an added hypothesis, `hinv`: that the quadratic action is unchanged by a longitudinal link.
For the induced part `induced_blind_to_longitudinal` gives the invariance of the whole action; the step from that
to its quadratic part is B7a's and is not in Lean.
NOT ASSUMED: that `K` is transverse (the conclusion), or anything of `K`'s size.
ONE OR SET: the set: `K a g` is a pairing of two link configurations.
READER: kept and dressed, as above; it enters through `hinv`. -/
theorem quadratic_kills_gauge {V : Type*} [AddCommGroup V] (K : V → V → ℝ)
    (hadd : ∀ a b c, K (a + b) c = K a c + K b c) (hsymm : ∀ a b, K a b = K b a)
    (g : V) (hinv : ∀ a, K (a + g) (a + g) = K a a) :
    ∀ a, K a g = 0 ∧ K g a = 0 := by
  have hz : K 0 0 = 0 := by
    have z := hadd 0 0 0
    rw [add_zero] at z
    linarith
  have hgg : K g g = 0 := by
    have z := hinv 0
    rw [zero_add] at z
    linarith
  intro a
  have e1 := hadd a g (a + g)
  have e2 : K a (a + g) = K a a + K g a := by rw [hsymm a (a + g), hadd a g a]
  have e3 : K g (a + g) = K a g + K g g := by rw [hsymm g (a + g), hadd a g g]
  have e4 := hsymm g a
  have e5 := hinv a
  constructor <;> linarith

/- PLANTED FALSE (must fail): the direction changed, the invariance hypothesis `hinv` dropped.
theorem quadratic_kills_gauge_planted {V : Type*} [AddCommGroup V] (K : V → V → ℝ)
    (hadd : ∀ a b c, K (a + b) c = K a c + K b c) (hsymm : ∀ a b, K a b = K b a) (g : V) :
    ∀ a, K a g = 0 ∧ K g a = 0 := by
  intro a
  have e1 := hadd a g (a + g)
  have e4 := hsymm g a
  constructor <;> linarith
-/

/-- **The read's own contact with the link is not zero.** At the origin the read's first contact with a link at a
sub-step of `m` half-cells is zero and its second is `m^2 > 0`.
PAYS: P26, task B7b: "whether it has terms of its own or is wholly induced": the induced part exists, and at the
origin it is the read's second-order contact.
EXPECT: holds (`LinkRead.turn_vertex_origin`; `LinkRead.turn_contact`'s value at `k = 0`).
NOT ASSUMED: that this is the whole of `K`; the walk's hops add theirs.
ONE OR SET: one thing: one mode's turn under the read.
READER: kept: the turn `1 - cos (m k)` is the read's own, built of the walk's hops. -/
theorem read_contact_induced (m : ℕ) (hm : 1 ≤ m) :
    (m : ℝ) * Real.sin ((m : ℝ) * 0) = 0 ∧ 0 < (m : ℝ) ^ 2 * Real.cos ((m : ℝ) * 0) := by
  refine ⟨LinkRead.turn_vertex_origin m, ?_⟩
  have hm' : (1 : ℝ) ≤ (m : ℝ) := by exact_mod_cast hm
  rw [mul_zero, Real.cos_zero, mul_one]
  exact pow_pos (by linarith) 2

/- PLANTED FALSE (must fail): the direction changed, the second contact is negative.
theorem read_contact_induced_planted (m : ℕ) (hm : 1 ≤ m) :
    (m : ℝ) ^ 2 * Real.cos ((m : ℝ) * 0) < 0 := by
  have hm' : (1 : ℝ) ≤ (m : ℝ) := by exact_mod_cast hm
  rw [mul_zero, Real.cos_zero, mul_one]
  nlinarith
-/

/-- **The fork.** `E0`, `B0` are what matter induces; `e`, `b` are the link's own electric and magnetic terms.
With positive terms of its own the ratio can be any positive speed squared
(`ContactEndToEnd.independent_stiffness`); with none it is the matter's `B0 / E0` and nothing else.
PAYS: P26, leg `steelman.l59.independent_stiffness`, tasks B7b and B10: "whether it has terms of its own or is wholly
induced by matter", as the two branches with what each gives.
EXPECT: proved with an added hypothesis: the second branch takes `e = 0` and `b = 0` (named `hOwnE`, `hOwnB`), the
statement B7b owes. Which branch the walk is in is NOT decided here. In `LinkRead` the link enters only as phases on
hops, which is the second branch's form; B7a's Gauss constraint and A13a's branches are what would settle it. If the
second branch holds, the gauge measurement is a check and the leg's sentence as worded fails.
NOT ASSUMED: either branch.
ONE OR SET: the set: the ratio is of the link's response with matter's, never of one alone.
READER: does not enter the fork; it enters `E0` and `B0` through `induced_blind_to_longitudinal`. -/
theorem link_action_fork (E₀ B₀ : ℝ) :
    (∀ v : ℝ, 0 < v → ∃ e b : ℝ, 0 < e ∧ 0 < b ∧ 0 < E₀ + e ∧ 0 < B₀ + b ∧ (B₀ + b) / (E₀ + e) = v) ∧
    (∀ e b v : ℝ, e = 0 → b = 0 → (B₀ + b) / (E₀ + e) = v → v = B₀ / E₀) := by
  refine ⟨fun v hv => ContactEndToEnd.independent_stiffness E₀ B₀ v hv, ?_⟩
  intro e b v hOwnE hOwnB h
  rw [hOwnE, hOwnB, add_zero, add_zero] at h
  exact h.symm

/- PLANTED FALSE (must fail): the direction changed, with no terms of its own the ratio is still free.
theorem link_action_fork_planted (E₀ B₀ : ℝ) :
    ∀ v : ℝ, 0 < v → ∃ e b : ℝ, e = 0 ∧ b = 0 ∧ (B₀ + b) / (E₀ + e) = v := by
  intro v hv
  exact ⟨0, 0, rfl, rfl, by simp⟩
-/

/-! ## P69. Derivations off the M4 chain, owed on F10b's rows

Five pieces. Each derivation the record owes stays owed; each theorem is the arithmetic or the algebra the owed
derivation would have to meet, with the owed piece named. -/

/-! ### E6 to E7: the count `N`, in place of the assumed radiation era -/

/-- H0's count of scales between the first frame's cell and the pivot, as the record computes it
(`conformance/omega/FIRST_RIPPLES_NOTE.md`, "The regime"; `FIRST_HEAT3_STAKE.md`, H0): `L = -ln (k*/T)` from today's
temperature and the pivot (`60.505`), plus `-ln T(1)` with the first frame's temperature per cell
`T(1) = a / sqrt (2 h a)`, which is `(1/2) ln (2 h / a)` (`1.906`); `h = 1.66 sqrt g*` is H0's coefficient
(`25.1067` at `g* = 228.75`) and `a` the cell. -/
def countN (L h a : ℝ) : ℝ := L + (1 / 2) * Real.log (2 * h / a)

/-- **The count moves by half the logarithm of the coefficient's ratio.** So by a quarter of the logarithm of the
ratio of `g*`: the assumed `g* = 228.75` enters the count `62.411` only through `(1/4) ln g*`.
PAYS: P69, leg `steelman.l660.early_universe_row`, tasks E6 and E7; audit rows 14, 15, 55 and R9: how the count
depends on the one coefficient the radiation era assumes.
EXPECT: proved with an added hypothesis: the form `countN` is H0's (the Hubble radius of `2n` cells, ruled as
`Ruled.holder_span`, and Friedmann's `T(n) = M_Pl / sqrt (2 h a n)`); the walk's own `a(t)`, `H(t)`, `T(t)` are NOT
derived here and stay owed to E6 and E7.
NOT ASSUMED: any value of `h` or `g*`; the theorem holds for every positive pair.
ONE OR SET: the set: the count is of scales between two ends, the first frame's cell and the sky's pivot.
READER: fresh at each end (the first frame's read and today's sky are two readers); what they hold together, the
joint, is not measured: it is computed through H0. -/
theorem count_shift (L h h' a : ℝ) (hh : 0 < h) (hh' : 0 < h') (ha : 0 < a) :
    countN L h a - countN L h' a = (1 / 2) * Real.log (h / h') := by
  have e : ∀ x : ℝ, 0 < x → Real.log (2 * x / a) = Real.log 2 + Real.log x - Real.log a := by
    intro x hx
    rw [Real.log_div (mul_pos two_pos hx).ne' ha.ne', Real.log_mul (by norm_num : (2 : ℝ) ≠ 0) hx.ne']
  unfold countN
  rw [e h hh, e h' hh', Real.log_div hh.ne' hh'.ne']
  ring

/- PLANTED FALSE (must fail): one number changed, `1 / 2` to `1 / 4`.
theorem count_shift_planted (L h h' a : ℝ) (hh : 0 < h) (hh' : 0 < h') (ha : 0 < a) :
    countN L h a - countN L h' a = (1 / 4) * Real.log (h / h') := by
  have e : ∀ x : ℝ, 0 < x → Real.log (2 * x / a) = Real.log 2 + Real.log x - Real.log a := by
    intro x hx
    rw [Real.log_div (mul_pos two_pos hx).ne' ha.ne', Real.log_mul (by norm_num : (2 : ℝ) ≠ 0) hx.ne']
  unfold countN
  rw [e h hh, e h' hh', Real.log_div hh.ne' hh'.ne']
  ring
-/

/-- **The counts the measured tilt allows.** The tilt's bare form `1 - 2 / y` is within the measured
`0.9649 +- 0.0042` exactly when `2 <= 0.0393 y` and `0.0309 y <= 2`: `y` between `50.9` and `64.7`.
PAYS: P69, tasks E6 and E7: the leg's "outcome that would hurt": "the walk's own history gives `N + mu` above 64.7
or below 50.9".
EXPECT: holds. The bare form is `RipplesTilt.window_ns`'s at `v = 0`; that theorem carries `v`.
NOT ASSUMED: the count; `y` is free.
ONE OR SET: the set, as above.
READER: fresh at each end; the measured band is the sky's reader's (Planck 2018), with no credit record on file. -/
theorem tilt_band_iff (y : ℝ) (hy : 0 < y) :
    (0.9607 ≤ 1 - 2 / y ∧ 1 - 2 / y ≤ 0.9691) ↔ (2 ≤ 0.0393 * y ∧ 0.0309 * y ≤ 2) := by
  have e1 : 2 / y ≤ 0.0393 ↔ 2 ≤ 0.0393 * y := div_le_iff₀ hy
  have e2 : 0.0309 ≤ 2 / y ↔ 0.0309 * y ≤ 2 := le_div_iff₀ hy
  constructor
  · rintro ⟨a, b⟩
    exact ⟨e1.1 (by linarith), e2.1 (by linarith)⟩
  · rintro ⟨a, b⟩
    have h1 := e1.2 a
    have h2 := e2.2 b
    constructor <;> linarith

/- PLANTED FALSE (must fail): one number changed, `0.0393` to `0.0293`.
theorem tilt_band_iff_planted (y : ℝ) (hy : 0 < y) :
    (0.9607 ≤ 1 - 2 / y ∧ 1 - 2 / y ≤ 0.9691) ↔ (2 ≤ 0.0293 * y ∧ 0.0309 * y ≤ 2) := by
  have e1 : 2 / y ≤ 0.0393 ↔ 2 ≤ 0.0393 * y := div_le_iff₀ hy
  have e2 : 0.0309 ≤ 2 / y ↔ 0.0309 * y ≤ 2 := le_div_iff₀ hy
  constructor
  · rintro ⟨a, b⟩
    exact ⟨by linarith [e1.1 (by linarith)], e2.1 (by linarith)⟩
  · rintro ⟨a, b⟩
    have h2 := e2.2 b
    constructor <;> linarith
-/

/-- **The record's pivot is inside the band, and `0.68` more would leave it.** Every `y` in the chain's window
`[64.02, 64.05]` (`Measured.pivotY_window`) is inside; every `y >= 64.73` is outside.
PAYS: P69, tasks E6 and E7: the room the owed derivation has: a count `0.68` to `0.71` higher than H0's leaves the
measured band; by `count_shift` that is `g*` larger by a factor `e^(2.7)` or more, with everything else held.
EXPECT: holds.
NOT ASSUMED: that the walk's count is in the window (that is rows 14 and 55, owed).
ONE OR SET: the set.
READER: fresh at each end, the joint computed and not measured. -/
theorem pivot_in_band :
    (∀ y : ℝ, 64.02 ≤ y → y ≤ 64.05 → 2 ≤ 0.0393 * y ∧ 0.0309 * y ≤ 2) ∧
    (∀ y : ℝ, 64.73 ≤ y → ¬ (0.0309 * y ≤ 2)) := by
  constructor
  · intro y h1 h2
    constructor <;> linarith
  · intro y h1 h2
    linarith

/- PLANTED FALSE (must fail): one number changed, `64.73` to `64.70`.
theorem pivot_in_band_planted : ∀ y : ℝ, 64.70 ≤ y → ¬ (0.0309 * y ≤ 2) := by
  intro y h1 h2
  linarith
-/

/-! ### Campaign 136: the reader's rate product at the join -/

/-- The product `X = F_y F_susy F_U` the join asks at the unified coupling `y`
(`conformance/unify/ONE_TAN_BETA_NOTE.md`, step 7): `X = m_c (y_H / y)^2 / (F_half F_coup)` with THIRD-JOIN-1's
`m_c = 1.17630`, `y_H^2 = 1/3`, `F_half = 1/2` and JOIN-RATE-1's `F_coup = 1.53446`. -/
def productAsked (y : ℝ) : ℝ := 1.17630 / (3 * y ^ 2 * (1 / 2 * 1.53446))

/-- **The note's three products.** At the bar's low edge (`y_u = 0.501876`) the product asked is `2.02898`; at the
top's own coupling (`0.567349`) it is `1.58771`; at the bar's high edge (`0.661965`) it is `1.16628`.
PAYS: P69, leg `steelman.l656.matter_excess`, task C15 (campaign 136): the interval `[1.1663, 2.0290]` and the
`1.588` the top asks, from the note's formula.
EXPECT: holds (arithmetic on the note's own inputs).
NOT ASSUMED: the product itself; these are what the join asks, not what the reader's diagrams give.
ONE OR SET: the set: the product is three ratios of rates and the interval is the joint condition that one tan beta
serves the join and the top together.
READER: the reader is the rate's own (the bath's read of the heavy state); kept across the loop, at leading order. -/
theorem product_numbers :
    (2.02898 < productAsked 0.501876 ∧ productAsked 0.501876 < 2.02899) ∧
    (1.58770 < productAsked 0.567349 ∧ productAsked 0.567349 < 1.58771) ∧
    (1.16627 < productAsked 0.661965 ∧ productAsked 0.661965 < 1.16628) := by
  unfold productAsked
  norm_num

/- PLANTED FALSE (must fail): one number changed, `1.58770` to `1.68770`.
theorem product_numbers_planted : 1.68770 < productAsked 0.567349 := by
  unfold productAsked
  norm_num
-/

/-- **A larger coupling asks a smaller product.** So the couplings between the bar's edges are exactly those whose
product lies between the two edge values.
PAYS: P69, task C15: why the interval's edges are the bar's edges.
EXPECT: holds.
NOT ASSUMED: the masses engine's map from tan beta to the coupling; that map is the instrument's.
ONE OR SET: the set, as above.
READER: as above. -/
theorem product_antitone (y y' : ℝ) (hy : 0 < y) (hyy' : y ≤ y') : productAsked y' ≤ productAsked y := by
  have hy2 : 0 < y ^ 2 := pow_pos hy 2
  have hle : y ^ 2 ≤ y' ^ 2 := pow_le_pow_left₀ hy.le hyy' 2
  have hb : (0 : ℝ) < 3 * y ^ 2 * (1 / 2 * 1.53446) := mul_pos (mul_pos (by norm_num) hy2) (by norm_num)
  have hc : (3 : ℝ) * y ^ 2 * (1 / 2 * 1.53446) ≤ 3 * y' ^ 2 * (1 / 2 * 1.53446) :=
    mul_le_mul_of_nonneg_right (mul_le_mul_of_nonneg_left hle (by norm_num)) (by norm_num)
  unfold productAsked
  exact div_le_div_of_nonneg_left (by norm_num) hb hc

/- PLANTED FALSE (must fail): the direction changed, a larger coupling asks a larger product.
theorem product_antitone_planted (y y' : ℝ) (hy : 0 < y) (hyy' : y ≤ y') :
    productAsked y ≤ productAsked y' := by
  have hy2 : 0 < y ^ 2 := pow_pos hy 2
  have hle : y ^ 2 ≤ y' ^ 2 := pow_le_pow_left₀ hy.le hyy' 2
  have hb : (0 : ℝ) < 3 * y ^ 2 * (1 / 2 * 1.53446) := mul_pos (mul_pos (by norm_num) hy2) (by norm_num)
  have hc : (3 : ℝ) * y ^ 2 * (1 / 2 * 1.53446) ≤ 3 * y' ^ 2 * (1 / 2 * 1.53446) :=
    mul_le_mul_of_nonneg_right (mul_le_mul_of_nonneg_left hle (by norm_num)) (by norm_num)
  unfold productAsked
  exact div_le_div_of_nonneg_left (by norm_num) hb hc
-/

/-- **The product on the record is outside the interval.** JOIN-PRODUCT-1 reads `X_B = 7.823`, and its smallest
alternative `2.764`; both are above the largest product any coupling inside the bar asks.
PAYS: P69, task C15 (campaign 136): the comparison "with the interval ONE_TAN_BETA_NOTE.md states", made with the
one read on the record (P-LOW, B-ROBUST).
EXPECT: holds: on that read no single tan beta serves the join and the top. The derivation campaign 136 owes (the
rate beyond the fit and beyond leading order) is NOT here; if it gives a product in the interval, this read is what
it corrects.
NOT ASSUMED: that `7.823` is the reader's true product.
ONE OR SET: the set.
READER: as above. -/
theorem product_read_outside (y : ℝ) (hy : 0.501876 ≤ y) :
    productAsked y < 2.764 ∧ (2.764 : ℝ) < 7.823 := by
  have h := product_antitone 0.501876 y (by norm_num) hy
  have h2 := product_numbers.1.2
  constructor
  · linarith
  · norm_num

/- PLANTED FALSE (must fail): one number changed, the smallest alternative `2.764` to `1.764`.
theorem product_read_outside_planted (y : ℝ) (hy : 0.501876 ≤ y) : productAsked y < 1.764 := by
  have h := product_antitone 0.501876 y (by norm_num) hy
  have h2 := product_numbers.1.2
  linarith
-/

/-! ### Campaign 130: an error on the factor the join asks, and whether `sqrt 3` lies inside -/

/-- The square of the factor RANK-JOIN-1 prints (`conformance/unify/RANK_JOIN1_RESULTS.md`, "The coupling factor"),
as a function of rank one's coupling `y`: `K m* T* / sin^2 beta / (174 y)^2` with `K = 2.02450`,
`m* = 0.782187` meV, `T* = 2.06759e16` GeV (so `m* T* = 0.782187 x 20675.9` GeV^2) and `sin^2 beta = 2500 / 2501`.
RANK-JOIN-1 took `y = 0.601`. -/
def joinFactorSq (y : ℝ) : ℝ := 2.02450 * 0.782187 * 20675.9 * (2501 / 2500) / (174 * y) ^ 2

/-- **The factor's square at the record's couplings.** At RANK-JOIN-1's `0.601` it is `2.99515` (the factor
`1.7307`); at the six-figure coupling the record holds for the same point, `0.600649` (THIRD-JOIN-1's G-PIN-M, tan
beta 50), it is `2.99865` (the factor `1.7317`); and `3` lies between its values at `0.6015` and `0.6005`, the two
ends of what `0.601` can stand for.
PAYS: P69, leg `steelman.l907.rank_join_root3`, task C15 (campaign 130): "an error on the 1.7307 the join asks".
EXPECT: holds (arithmetic on the record's printed reads).
NOT ASSUMED: that the factor is `sqrt 3`.
ONE OR SET: the set: the factor is the whole's coupling over one copy's, a statement about the three copies together.
READER: the join's reader (the rate at the band's edge), one reader; no joint with the top's read is taken here. -/
theorem join_factor_numbers :
    (2.99515 < joinFactorSq 0.601 ∧ joinFactorSq 0.601 < 2.99516) ∧
    (2.99865 < joinFactorSq 0.600649 ∧ joinFactorSq 0.600649 < 2.99866) ∧
    joinFactorSq 0.6015 < 3 ∧ 3 < joinFactorSq 0.6005 := by
  unfold joinFactorSq
  norm_num

/- PLANTED FALSE (must fail): one number changed, `0.6005` to `0.6010` in the last clause.
theorem join_factor_numbers_planted : 3 < joinFactorSq 0.6010 := by
  unfold joinFactorSq
  norm_num
-/

/-- **`sqrt 3` lies inside the rounding of the coupling alone.** The factor at `0.6015` is below `sqrt 3` and the
factor at `0.6005` is above it.
PAYS: P69, task C15 (campaign 130): "whether `sqrt 3` lies inside".
EXPECT: holds: inside, on the one error the record states (the coupling printed to three figures). At the six-figure
coupling the factor is `1.7317`, `3.9e-4` under `sqrt 3`, and that error is gone: see `root3_error_asked`.
NOT ASSUMED: any error on `K`'s band edge, `m*`, `T*` or tan beta; the record prints none.
ONE OR SET: the set (the three copies).
READER: as above. -/
theorem root3_inside_rounding :
    Real.sqrt (joinFactorSq 0.6015) < Real.sqrt 3 ∧ Real.sqrt 3 < Real.sqrt (joinFactorSq 0.6005) := by
  obtain ⟨_, _, h1, h2⟩ := join_factor_numbers
  have h0 : (0 : ℝ) ≤ joinFactorSq 0.6015 := by
    unfold joinFactorSq
    norm_num
  exact ⟨Real.sqrt_lt_sqrt h0 h1, Real.sqrt_lt_sqrt (by norm_num) h2⟩

/- PLANTED FALSE (must fail): the direction changed, `sqrt 3` is below the factor at `0.6015`.
theorem root3_inside_rounding_planted : Real.sqrt 3 < Real.sqrt (joinFactorSq 0.6015) := by
  obtain ⟨_, _, h1, h2⟩ := join_factor_numbers
  exact Real.sqrt_lt_sqrt (by norm_num) h1
-/

/-- **The test, for any error.** With the factor's square read as `F < 3` and a relative error `rho` on it, `3` is
inside `[F (1 - rho), F (1 + rho)]` exactly when `3 - F <= F rho`.
PAYS: P69, task C15 (campaign 130): the comparison that can fail, for whatever error the propagation gives.
EXPECT: proved with an added hypothesis: `rho`, the error "propagated from K's band edge, m*, T* and tan beta", is
NOT on the record and is not derived here; the theorem takes it as given.
NOT ASSUMED: that `rho` is large enough.
ONE OR SET: the set.
READER: as above. -/
theorem root3_inside_iff (F ρ : ℝ) (hF0 : 0 < F) (hF3 : F < 3) (hρ : 0 ≤ ρ) :
    (F * (1 - ρ) ≤ 3 ∧ 3 ≤ F * (1 + ρ)) ↔ 3 - F ≤ F * ρ := by
  have hFρ : 0 ≤ F * ρ := mul_nonneg hF0.le hρ
  constructor
  · rintro ⟨_, h⟩
    nlinarith [h]
  · intro h
    constructor <;> nlinarith [h, hFρ]

/- PLANTED FALSE (must fail): the direction changed, `3 - F <= F rho` to `F rho <= 3 - F`.
theorem root3_inside_iff_planted (F ρ : ℝ) (hF0 : 0 < F) (hF3 : F < 3) (hρ : 0 ≤ ρ) :
    (F * (1 - ρ) ≤ 3 ∧ 3 ≤ F * (1 + ρ)) ↔ F * ρ ≤ 3 - F := by
  have hFρ : 0 ≤ F * ρ := mul_nonneg hF0.le hρ
  constructor
  · rintro ⟨_, h⟩
    nlinarith [h]
  · intro h
    constructor <;> nlinarith [h, hFρ]
-/

/-- **The error asked.** For `3` to lie inside, the relative error on the factor's square must be at least
`1.618e-3` at RANK-JOIN-1's `0.601` (`8.1e-4` on the factor), and at least `4.48e-4` at `0.600649` (`2.2e-4` on the
factor).
PAYS: P69, task C15 (campaign 130): the number the owed error is set against.
EXPECT: holds.
NOT ASSUMED: the error.
ONE OR SET: the set.
READER: as above. -/
theorem root3_error_asked :
    (1.618e-3 * joinFactorSq 0.601 < 3 - joinFactorSq 0.601 ∧
      3 - joinFactorSq 0.601 < 1.619e-3 * joinFactorSq 0.601) ∧
    (4.48e-4 * joinFactorSq 0.600649 < 3 - joinFactorSq 0.600649 ∧
      3 - joinFactorSq 0.600649 < 4.49e-4 * joinFactorSq 0.600649) := by
  unfold joinFactorSq
  norm_num

/- PLANTED FALSE (must fail): one number changed, `1.618e-3` to `1.718e-3`.
theorem root3_error_asked_planted : 1.718e-3 * joinFactorSq 0.601 < 3 - joinFactorSq 0.601 := by
  unfold joinFactorSq
  norm_num
-/

/-! ### C21: `m1^4 = 3 / (8 pi N^2)` -/

/-- **The lightest mass's fourth power.** In Planck units (`M = 1`) the lightest mass of a horizon of `N` cells,
`NuWeakRead.lightest 1 N`, has fourth power `3 / (8 pi N^2)`.
PAYS: P69, leg `steelman.l807.last_write`, task C21; audit row 93: the form `m1^4 = 3 / (8 pi N^2)` as a theorem on
the record's own definition.
EXPECT: holds.
NOT ASSUMED: that the lightest neutrino has this mass (`Owed.m1_link`); this is what the definition equals.
ONE OR SET: the set: `N` is the horizon's count of cells, a property of the whole and not of one walker.
READER: does not enter the algebra; the horizon is the reader's own (what one reader can have been reached by). -/
theorem m1_fourth (N : ℝ) (hN : 0 < N) :
    NuWeakRead.lightest 1 N ^ 4 = 3 / (8 * Real.pi * N ^ 2) := by
  have hx : (0 : ℝ) ≤ 3 / (8 * Real.pi) := by positivity
  have e : (1 : ℝ) / 4 * ((4 : ℕ) : ℝ) = 1 := by norm_num
  have h1 : ((3 / (8 * Real.pi)) ^ ((1 : ℝ) / 4)) ^ 4 = 3 / (8 * Real.pi) := by
    rw [← Real.rpow_natCast, ← Real.rpow_mul hx, e, Real.rpow_one]
  have h2 : Real.sqrt N ^ 4 = N ^ 2 := by
    rw [show Real.sqrt N ^ 4 = (Real.sqrt N ^ 2) ^ 2 by ring, Real.sq_sqrt hN.le]
  simp only [NuWeakRead.lightest]
  rw [one_mul, div_pow, h1, h2, div_div]

/- PLANTED FALSE (must fail): one number changed, `8` to `4`.
theorem m1_fourth_planted (N : ℝ) (hN : 0 < N) :
    NuWeakRead.lightest 1 N ^ 4 = 3 / (4 * Real.pi * N ^ 2) := by
  have hx : (0 : ℝ) ≤ 3 / (8 * Real.pi) := by positivity
  have e : (1 : ℝ) / 4 * ((4 : ℕ) : ℝ) = 1 := by norm_num
  have h1 : ((3 / (8 * Real.pi)) ^ ((1 : ℝ) / 4)) ^ 4 = 3 / (8 * Real.pi) := by
    rw [← Real.rpow_natCast, ← Real.rpow_mul hx, e, Real.rpow_one]
  have h2 : Real.sqrt N ^ 4 = N ^ 2 := by
    rw [show Real.sqrt N ^ 4 = (Real.sqrt N ^ 2) ^ 2 by ring, Real.sq_sqrt hN.le]
  simp only [NuWeakRead.lightest]
  rw [one_mul, div_pow, h1, h2, div_div]
-/

/-- **From the horizon.** If the density is the critical one, `rho = 3 H^2 / (8 pi)` in Planck units, the horizon
is `N` cells, `H N = 1`, and the lightest mass carries that density, `m^4 = rho`, then `m^4` is the lightest mass's
fourth power, `3 / (8 pi N^2)`.
PAYS: P69, task C21; audit row 93: "C21, `m1^4 = 3 / (8 pi N^2)` established on its own".
EXPECT: proved with added hypotheses, all three named: `hFriedmann` (the critical density, which is C10's), `hHorizon`
(the horizon's count), and `hLink` (the mass carries the density: this is `Owed.m1_link` itself, NOT derived). So
C21 is not established on its own here; what is established is that these three and nothing else give the form.
NOT ASSUMED: the value `2.2404` meV or the walk's `1.61` meV; `NuWeakRead.link_scaling` relates the two by the
horizon's ratio.
ONE OR SET: the set: a joint of the lightest state with the horizon; neither alone holds it.
READER: the horizon's reader; kept (one reader's whole past). -/
theorem m1_fourth_from_horizon (m ρ H N : ℝ) (hN : 0 < N)
    (hFriedmann : ρ = 3 * H ^ 2 / (8 * Real.pi)) (hHorizon : H * N = 1) (hLink : m ^ 4 = ρ) :
    m ^ 4 = NuWeakRead.lightest 1 N ^ 4 := by
  have h8 : (8 * Real.pi) ≠ 0 := (mul_pos (by norm_num : (0 : ℝ) < 8) Real.pi_pos).ne'
  have hd : 8 * Real.pi * N ^ 2 ≠ 0 :=
    (mul_pos (mul_pos (by norm_num : (0 : ℝ) < 8) Real.pi_pos) (pow_pos hN 2)).ne'
  have hHN : H ^ 2 * N ^ 2 = 1 := by rw [← mul_pow, hHorizon, one_pow]
  rw [m1_fourth N hN, hLink, hFriedmann, eq_div_iff hd, div_mul_eq_mul_div, div_eq_iff h8]
  linear_combination (24 * Real.pi) * hHN

/- PLANTED FALSE (must fail): one number changed, the horizon `H N = 1` to `H N = 2`.
theorem m1_fourth_from_horizon_planted (m ρ H N : ℝ) (hN : 0 < N)
    (hFriedmann : ρ = 3 * H ^ 2 / (8 * Real.pi)) (hHorizon : H * N = 2) (hLink : m ^ 4 = ρ) :
    m ^ 4 = NuWeakRead.lightest 1 N ^ 4 := by
  have h8 : (8 * Real.pi) ≠ 0 := (mul_pos (by norm_num : (0 : ℝ) < 8) Real.pi_pos).ne'
  have hd : 8 * Real.pi * N ^ 2 ≠ 0 :=
    (mul_pos (mul_pos (by norm_num : (0 : ℝ) < 8) Real.pi_pos) (pow_pos hN 2)).ne'
  have hHN : H ^ 2 * N ^ 2 = 4 := by rw [← mul_pow, hHorizon]; norm_num
  rw [m1_fourth N hN, hLink, hFriedmann, eq_div_iff hd, div_mul_eq_mul_div, div_eq_iff h8]
  linear_combination (24 * Real.pi) * hHN
-/

/-! ### B25 to B27: `share_range`'s running -/

/-- **`share_range` from a running that only falls.** If light's inverse coupling `1 / alpha` is the measured
`127.95` at `M_Z`, is the whole's `64 pi / 3` (light's `3/16`) at `M*`, and does not rise with the scale between
them, then at every scale between them light's share `4 pi alpha` is between its measured floor and `3/16`:
`Owed.share_range`'s two inequalities.
PAYS: P69, task F10b; B25 to B27; the audit's binder `Owed.share_range`: the binder, from the running.
EXPECT: proved with added hypotheses: `hRun` (the inverse coupling does not rise with the scale: B25 to B27's
thresholds and running, NOT derived here), `hZ` (the measured end) and `hStar` (the whole at `M*`, which is the
ruling `Ruled.light_whole_every_scale`, not a derivation).
NOT ASSUMED: the share at the last move's scale, or any running law beyond its direction.
ONE OR SET: one thing: light's coupling. The three couplings jointly are B26's and are not spoken of here
(M-LONE-READ-FOR-A-JOINT: this one alone cannot show they meet).
READER: does not enter. -/
theorem share_range_from_running (m : EndToEnd.Measured) (αinv : ℝ → ℝ) (MZ Mstar μ : ℝ)
    (hZ : αinv MZ = m.alphaInvMZ) (hStar : αinv Mstar = 64 * Real.pi / 3)
    (hRun : ∀ a b, MZ ≤ a → a ≤ b → b ≤ Mstar → αinv b ≤ αinv a)
    (h1 : MZ ≤ μ) (h2 : μ ≤ Mstar) :
    4 * Real.pi / m.alphaInvMZ ≤ 4 * Real.pi / αinv μ ∧ 4 * Real.pi / αinv μ ≤ 3 / 16 := by
  have hp := Real.pi_pos
  have hlo : 64 * Real.pi / 3 ≤ αinv μ := by
    rw [← hStar]
    exact hRun μ Mstar h1 h2 le_rfl
  have hhi : αinv μ ≤ m.alphaInvMZ := by
    rw [← hZ]
    exact hRun MZ μ le_rfl h1 h2
  have hpos : 0 < αinv μ := by linarith
  constructor
  · exact div_le_div_of_nonneg_left (by linarith) hpos hhi
  · rw [div_le_iff₀ hpos]
    linarith

/- PLANTED FALSE (must fail): one number changed, the upper bound `3 / 16` to `1 / 8`.
theorem share_range_from_running_planted (m : EndToEnd.Measured) (αinv : ℝ → ℝ) (MZ Mstar μ : ℝ)
    (hZ : αinv MZ = m.alphaInvMZ) (hStar : αinv Mstar = 64 * Real.pi / 3)
    (hRun : ∀ a b, MZ ≤ a → a ≤ b → b ≤ Mstar → αinv b ≤ αinv a)
    (h1 : MZ ≤ μ) (h2 : μ ≤ Mstar) :
    4 * Real.pi / m.alphaInvMZ ≤ 4 * Real.pi / αinv μ ∧ 4 * Real.pi / αinv μ ≤ 1 / 8 := by
  have hp := Real.pi_pos
  have hlo : 64 * Real.pi / 3 ≤ αinv μ := by
    rw [← hStar]
    exact hRun μ Mstar h1 h2 le_rfl
  have hhi : αinv μ ≤ m.alphaInvMZ := by
    rw [← hZ]
    exact hRun MZ μ le_rfl h1 h2
  have hpos : 0 < αinv μ := by linarith
  constructor
  · exact div_le_div_of_nonneg_left (by linarith) hpos hhi
  · rw [div_le_iff₀ hpos]
    linarith
-/

end

end CIRISHolon.Paid1
