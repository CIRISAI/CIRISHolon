# STABFID-6B: the candidate slot is CLOSED, EMPTY (gate G6) — 2026-11-29

Record required by `STABFID6B_PREREG.md` §0.4 and gate G6, committed alone, after the freeze (`ca951cf`) and
before any minimiser run (no ladder run, no G5(a) or G5(c) run and no staked run exists at this commit; the
instrument is not yet built).

**Reader named by the lead:** the agent `close-unread` of the lead's session, which did the check itself from the
full text of each paper (not delegated), under the prereg's blinding rule: a stated value of a 4-qubit minimum or of
a specific 4-qubit state's stabilizer fidelity is not read, only located.

**Papers opened, in full:** `arXiv:2503.04101` (22 pages), `arXiv:2602.23687` (11 pages), `arXiv:2410.21215`
(30 pages), `arXiv:2610.41808` (24 pages).

**Result: none states a 4-qubit stabilizer-fidelity minimum and none names a 4-qubit candidate state.**
No blinding breach. `arXiv:2410.21215` prints robustness-of-magic values for 4-qubit hypergraph states (its Fig. 1(b)),
a different quantity; they were not used. The reader's notes follow unedited.

**Slot contents (§4.2(e)): EMPTY.** The staked start families are those of §4.2(a) to (d) only. A state added after
this commit is not part of this campaign.

---

# STABFID-6B slot reader

Read by me directly from the local pdftotext copies in scratchpad/dlA/ (full text, all pages, of each PDF as fetched from arxiv.org/pdf/<id>, version current on 2026-11-29). I searched by regex and read every hit in context. No value of a 4-qubit minimum or of a specific 4-qubit state's stabilizer fidelity was read or recorded. No computation done.

Search terms run on all four: 4-qubit, four-qubit, four qubit, n = 4, n=4, extremal, maximally magic, minimum, aligned, alignment, Barnes, E8, E_8, Λ16, lattice vector, Clifford magic; plus "4 qubits", "N = 4", "four", "stabilizer fidelity", "stabilizer extent".

## arXiv:2503.04101 (Barnes-Wall lattices and stabilizer ranks)
Hits: "minimum" lines 65, 97, 160 (minimum number of stabilizer states = rank; minimum-length lattice vectors); "alignment" line 90 and "aligned" line 926 (the first lists stabilizer alignment among measures [5]; the second is geometric "aligned along"); "Barnes" throughout (n-qubit BW_n, general n); "lattice vector" lines 906-979 (approximation of |H>^(⊗n)). No hit for 4-qubit, n = 4, extremal, E8, Λ16, Clifford magic.
Result: NO STATEMENT OF A 4-QUBIT MINIMUM OR CANDIDATE.

## arXiv:2602.23687 (stabilizer Renyi entropy of hypergraph/CZ-type states)
Hits: "minimum" lines 245, 283, 339, 395 (minimum number of CZ gates). "four" line 434 (four decoupling patterns), 734 (lattice qubit counts). No stabilizer-fidelity or extent text; no hit for 4-qubit, n = 4, extremal, aligned, Barnes.
Result: NO STATEMENT OF A 4-QUBIT MINIMUM OR CANDIDATE.

## arXiv:2410.21215 (robustness of magic of hypergraph states under noise)
Hits: "4-qubit" lines 102, 219 and 1943 (caption, 14-qubit state), "four qubit" line 1981 (RoM of a 4-qubit reduced density matrix of a Union Jack state), "n = 4"/"n=4" lines 2356, 2391 (plot legend / sum index). Lines 102 and 219 describe Fig. 1(b): numerical noisy robustness-of-magic (RoM, not stabilizer fidelity) for all 4-qubit hypergraph states with edge degree >= 3, distinguished by presence of the degree-4 edge {1,2,3,4}; the text there prints noiseless RoM values for them. These are RoM values, a different quantity from stabilizer fidelity; I did not use them. No statement on fidelity minimum, extremality, alignment.
Result: NO STATEMENT OF A 4-QUBIT STABILIZER-FIDELITY MINIMUM OR CANDIDATE. (Location note for the lead: Fig. 1(b) and its text, page 2, states RoM for 4-qubit hypergraph states; RoM, not fidelity, and it does not call any of them extremal.)

## arXiv:2610.41808 (fidelity bounds, matrix-product/transfer method)
Hits: "E8" lines 1427, 1482, 1498 are equation tag (E8) in Appendix E, not the lattice. "four" lines 375 and 1342-1343: disconnected cluster chains made of four blocks, general n divisible by 4. No hit for 4-qubit, n = 4, extremal, minimum, aligned, Barnes, lattice vector.
Result: NO STATEMENT OF A 4-QUBIT MINIMUM OR CANDIDATE.

## Total
Candidates to add to the slot (by definition): EMPTY.
