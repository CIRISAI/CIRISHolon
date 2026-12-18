<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-11-23T17:43:36.991Z
[SendMessage to team-lead] Third pass, part 3 of 3: the sandbox, the twin, depicts, the documents, and the verdict.

SANDBOX (engine/crates/holon-sandbox/src/tier.rs). Faithful; nothing promoted.
- The evaluators: gauge GaugePlaquette (:482), crystal Unavailable(NoValidatedEvaluator) (:497), grain Cohesive, sandbox GranularContact, landscape Cohesive, planet, galactic and cosmic GeodesicChart (:570-608).
- The test at :1193-1229 confirms that only the crystal refuses wholesale.
- The below-order (gauge → crystal → grain → sandbox → landscape → planet → galactic → cosmic) matches.
- Notes:
  (i) the gravity tiers evaluate per scene and "a gravity tier can still refuse" (:1206-1208), so `simulated` holds per scene;
  (ii) the engine path for all seven is tier.rs, the table, not the evaluator code in ciris_sim_core;
  (iii) the source quotes are code fragments such as `name: "gauge",` (E3's hole: they show nothing);
  (iv) the crystal's lattice "from published cell parameters is data" (:150-153), so `catalogue` fits better than `declared`.
- Census::Observed is correctly called a declared figure.

TWIN (the cewp checkout is now at 04e3b4b).
- All 19 `layer-*` claims are class MODEL, and 18 are live. The 14 declared `simulated` wait on engine_external, which is the stated reason, and it is true.
- SHOULD-FIX: `simulated` is defined, in the vocabulary and in HOLON-DECL §4.1, as "computed by an engine of the DECLARING repository". These layers are computed by CEWP's engine. Either add a status, or declare them `catalogue`/MODEL-external, or change the definition to "an engine named".
- The four wm cards are `catalogue`, but three of them draw THIS repository's own derived tables (UNEVEN-0, POWER-0, PRESENCE-0, "Via CIRISHolon UNEVEN-0"). They should cite the record here (e.g. the UNEVEN0 results file) by path, not only as an external.
- twin.ocean_and_atmosphere's label is now "decoration, no data", which matches layers.js:28. Fixed.

DEPICTS: both are supported by the engine's own lines.
- ladder.nucleus → tiers.nucleus: "The nucleus is a DECLARED input of this repository (TIERS.md, the nucleus row …)" (micro/nucleus.rs:58).
- ladder.water → tiers.molecule: "A picture of the model this repository MEASURED its water on (TIERS.md, the molecule and fluid rows; MOLSEARCH1_RESULTS.md): rigid molecules" (micro/water.rs source). The molecule tier is the right target. "fluid rows" could also justify depicts tiers.fluid_element, but one is enough.

DOCUMENTS IN 4defba9.
- HOLON-DECL §6 says "the three `function` relations among the tier rows (the molecule on chemistry, the fluid element and the sectors on the molecule)". There are FIVE: molecule → chemistry, fluid_element → molecule, and each of the three sectors → molecule. Fix the count. Also say that two of the five bases quote TIERS's definition of a tier and two quote carrier descriptions, so none of the five quotes shows a function.
- §6's counts are right: 1 tier, 3 sectors, 14 recorded, 5 inputs, 1 medium, 36 rungs, 46 admitted and 14 waiting. So is "ladder: none function, 9 shared_edge, 3 context".
- §4.1: "the twin's ledger says nothing on its page is PROJECTED" is true (claims.js, the PROJECTED class text).
- §4.2's owes column says a closure certificate for tier and sector, which the code no longer requires (E1).
- OBJECT.md's entry: "60 declarations: the scale ladder's 13 rungs, every row of TIERS.md, the sandbox's eight tiers, the CEWP twin's 19 layers, and the air" is true (13+19+8+19+1). "Of the six rows TIERS.md calls physical tiers it declares ONE a tier …" is true of the register. "because their rows state no budget and bound it can compare" is fair; the molecule row states a price (+0.325 kT) that is not a budget comparison.
- REVIEW-2026-11-23 "After the reviews": the counts are true (85 vectors, 47 refusals). The five bullets need the resolutions in part 2: two real TIERS errors, three citation gaps. And "parity with stim … names no record" should say the number is in MESH_CLIFFORD_RESULTS.md:387, uncited.

NOTHING NEW OF BLOCKER CLASS IN THE CODE. The nearest is E1, where the vocabulary (the "one copy") and the code disagree on what a tier owes. The registry itself carries five factually wrong sentences:
1. the order parameter's range;
2. qvm.dispatch's "the record's 80/80";
3. qvm.tableau's "which record banks it was not established";
4. tiers.chemistry's "the record's own RMS" (MB-pol's, not the law's);
5. HOLON-DECL's "three" function relations.
Plus one vacuous kill.

VERDICT. Coverage is complete as of today: all 19 TIERS rows, 8 sandbox tiers, 19 twin layers, 13 rungs and the air. But the registry is NOT yet fit to push, even as a draft, until these are done:
1. E1: make vocabulary.json, HOLON-DECL §4.2 and holonc.py agree on what a tier and a sector owe. My recommendation: a closure certificate plus a price for a tier; for a fluid element without a closure certificate, either declare one from REPLACE1 G1 (R1″ 0.180) or say in §4.2 that a price alone is accepted in v0.
2. Fix the five wrong sentences above, and the wager's kill (full quote, stated_at 2026-09-01, an owed note that the DR3 threshold is external).
3. Resolve REVIEW's five bullets as in part 2. Raise TWO dated CORRECTIONs for TIERS.md with the owner, since the house rule is that only a CORRECTION changes it: the 2.10 mHa is against the exact answer, in sample, not MB-pol; and the hydrogen-bond network is "closed on S2, its σ under S1's bar". Add the citations for 893.8 (CENSUS_RESULTS.md), +0.325 (replace0/README.md) and d = 221 (MESH_CLIFFORD_RESULTS.md:387).
4. tiers.fluid_element: quote the lead's "BANKED AS (a)" verdict (REPLACE1:252), state that the 0.005 budget was chosen after the read, and correct the consumer (the target is the block's own next state, not tiers.continuum, which declares context).
After that it is fit to push as "version 0 of a draft, register complete as of 2026-11-23, the tier rows reviewed once".
Before anything uses `recorded` or `quote` as evidence, fix E2 and E3 (SE and null on a price, a minimum quote length, a ban on negations).

Not checked: the 85 vectors under the concurrent governance edits (I reviewed 4defba9 frozen); every sentence of every twin and sandbox `plain` (spot-checked 5 of 27); the planet's "certified at a measured 7.0e-10" claim in the sandbox code, which the declaration rightly does not carry. I ran no cargo.

=== 2026-11-23T17:43:53.797Z
The registry covers everything as of today, but it isn't ready to push as a draft yet. I sent the full third-pass report to team-lead in three messages. Coverage is all 19 TIERS.md rows, the 8 sandbox tiers, the twin's 19 layers, the 13 rungs and the air. I reviewed a frozen copy of commit 4defba9, so the concurrent edits didn't affect it; at that commit the compiler gives 46 admitted, 14 waiting, 0 refused.

**What must change before pushing:**
1. **What a tier owes.** The code now accepts a `price` certificate in place of a closure certificate, while `vocabulary.json` and section 4.2 still say a tier and a sector owe closure. A price shows only that the block is carried. So the fluid element is admitted as a tier with no closure certified; its closure figure, D = 0.180, sits in free text.
2. **Five wrong sentences in the register:**
   - The order parameter's increment range: it is −0.0007 to −0.0126, not −0.0032 to −0.0126.
   - `qvm.dispatch` quotes the wrong "80/80" (a price-query check, not the certificate result).
   - `qvm.tableau` says no record holds the d = 221 parity; `MESH_CLIFFORD_RESULTS.md:387` does: 31.08 s against stim's 35.78 s.
   - `tiers.chemistry` calls MB-pol's error "the record's own RMS".
   - HOLON-DECL counts three `function` relations among the tier rows; there are five, and none of their quotes shows a function.
3. **The cosmological wager's kill is a pointer, not a kill.** It reads "DESI DR3: if it fires"; no DR3 threshold appears anywhere in this repository. Its quote is a five-word fragment. Its date should be 2026-09-01, when DR3 first entered the record, not 2026-09-26.
4. **The fluid element:**
   - It should quote the lead's verdict "BANKED AS (a)" (`REPLACE1_RESULTS.md:252`), which is what makes it a tier.
   - It should say the 0.005 budget was chosen after the results were read.
   - Its consumer is mislabelled: the gate's target is the block's own next state. The declared consumer, `tiers.continuum`, says its relation to the fluid element is `context`, i.e. it derives nothing from it.

**The six discrepancies the other agent reported:** two are real errors in TIERS.md, three are numbers that are right but cited to the wrong record, and one is not a problem.
- **Real:** "2.10 mHa RMS against MB-pol" is wrong. The 2.10 mHa is the law's error against the exact answer of its own model, measured on data it was fitted to; MB-pol is 7.06 mHa off that same answer.
- **Real:** "closed? yes: σ = 0.46" rests on a stake the record reads "between". The record calls the sector closed on a different stake, S2.
- **Citation gaps:** 893.8 is in `CENSUS_RESULTS.md`, +0.325 in `replace0/README.md`, and the d = 221 parity in `MESH_CLIFFORD_RESULTS.md`.
- **Not a discrepancy:** "77 of 80" is 20 + 19 + 20 + 18 from the record's own table.
- **The order parameter's "between"** is a tension inside its own record, not a TIERS.md error.

The two real errors need dated CORRECTIONs in TIERS.md, which is the owner's call under the house rule. The REVIEW file's five bullets need updating to match.

**Fine as declared:** the sandbox tiers match `tier.rs`, with nothing promoted. Both `depicts` links are backed by the engine's own source lines. The fluid element's numbers match OBJECTIVE-1 and REPLACE-1, including the killed stake G3a and Amendment 1.

**Second tier of fixes:**
- The 14 twin layers marked `simulated` are computed by CEWP's engine, but `simulated` is defined as computed by an engine of the declaring repository; they do wait for the stated reason.
- `recorded` plus `quote` admits a measured row on a single-character quote, the word "carried" lifted out of "not carried", or the register citing itself. Section 10 discloses this, but it is wider than it says.
- The price test is a bare comparison, with no standard error, no null, and no check that the budget falls inside the window.

**Not checked:** the 85 vectors under the concurrent edits, most of the twin and sandbox descriptions (5 of 27 spot-checked), and nothing was run with cargo.

The harness and attacks are in `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review/` (`h3.py`, `t31.py`); the frozen copy of the commit is in `s3/` there.

