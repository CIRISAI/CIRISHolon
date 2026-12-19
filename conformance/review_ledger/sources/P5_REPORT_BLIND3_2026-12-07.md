<!-- Recovered 2026-12-09 for the review ledger (area UNIFY_PAPERS). VERBATIM below the rule. Blind referee report on paper 5, blind round 3, 2026-12-07 ~02:50Z, reviewer agent "blind-p5" (it read the PDF only). Source: the heredoc in ~/.claude/projects/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/subagents/agent-ablind-p5-edfde2823cbf3e93.jsonl (file scratchpad/blind3/REPORT_P5.md). The review was never committed; its scratch file is gone. -->

---

# Referee report: "Five bits of timing on a three-frame beat: one generation of matter as a word" (E. Moore, 6 December 2026)

Blind report. I read only the PDF (all nine pages, formulas from the page images), the published literature it cites, and my own check scripts in `p5_checks/`. I opened no repository file, record or companion paper.

**Verdict: minor revision.** Every numbered statement is correct and every proof is complete. I found no mathematical error. The corrections needed are to attribution, to one piece of wording ("colour is the start phase") and to how the Lean coverage is described.

## 1. What the paper claims

1. The sixteen left-handed states of one Standard Model generation with a right-handed neutrino are the five-bit words with an even number of OFF bits. This is the known SO(10) spinor code. The paper renames three bits as "frames of a three-frame beat done before a read" and one as "which of two beats", and defines t = b + m/3, Q = t + c, T3 = (w1 - w2)/2, Y = Q - T3.
2. It proves the count 16 and the 1,3,3,1 grouping, shows Q = t - 1 equals u - (r+g+b)/3 under bit complementation, shows that for Y affine in the two counts the four abelian anomaly conditions collapse to one linear condition L = 0, and shows that here this fixes c = -1 (minus the mean read time). At c = -1 the content is exactly one generation with all six anomaly conditions satisfied.
3. It says plainly that none of the mathematics is new, that c = -1 is a centring and not a prediction, and that the walk does not force the reading. Three results are reported as machine-checked in Lean 4.

## 2. Correctness: what I verified and how

I enumerated the words myself (`p5_checks/words.py`, exact rationals, plus sympy for the symbolic identities) and also checked each proof by hand.

**The sixteen words.** Each row marked x3 is three words.

| frame bits | beat bits | m | b | t | Q | T3 | Y | rep | state |
|---|---|---|---|---|---|---|---|---|---|
| 000 | 01 | 0 | 0 | 0 | -1 | -1/2 | -1/2 | (1,2) | e |
| 100, 010, 001 (x3) | 00 | 1 | 0 | 1/3 | -2/3 | 0 | -2/3 | (3*,1) | u^c |
| 110, 011, 101 (x3) | 01 | 2 | 0 | 2/3 | -1/3 | -1/2 | 1/6 | (3,2) | d |
| 111 | 00 | 3 | 0 | 1 | 0 | 0 | 0 | (1,1) | nu^c |
| 000 | 10 | 0 | 1 | 1 | 0 | 1/2 | -1/2 | (1,2) | nu |
| 100, 010, 001 (x3) | 11 | 1 | 1 | 4/3 | 1/3 | 0 | 1/3 | (3*,1) | d^c |
| 110, 011, 101 (x3) | 10 | 2 | 1 | 5/3 | 2/3 | 1/2 | 1/6 | (3,2) | u |
| 111 | 11 | 3 | 1 | 2 | 1 | 0 | 1 | (1,1) | e^c |

This agrees with the paper's Table 1 in every entry, including the start-phase column (S(1,2)=110, S(2,2)=011, S(3,2)=101).

**Anomaly sums over W at c = -1** (convention Q = T3 + Y):

| condition | sum | value |
|---|---|---|
| U(1)^3 | sum Y^3 | 0 |
| gravitational-U(1) | sum Y | 0 |
| SU(2)^2 U(1) | sum Y over the 8 doublet states | 0 |
| SU(3)^2 U(1) | sum Y over the 12 coloured states | 0 |
| SU(3)^3 | states in 3 minus states in 3* | 6 - 6 = 0 |
| Witten SU(2) | number of doublets | 4, even |
| SU(2)^3 | | vanishes identically |

Also: sum Q = 0, sum T3 = 0, sum T3^2 = 2, sum Q^2 = 16/3, ratio 3/8. The same sums vanish on the odd-parity set W', whose content is (3*,2,-1/6), (3,1,2/3), (3,1,-1/3), (1,2,1/2), (1,1,-1), (1,1,0): the conjugate generation, as Proposition 5 says.

**Statement by statement.**

- **Definition 1, Lemma 1.** Correct. Fibres confirmed: p is unique for m in {1,2}, all three p for m in {0,3}, and S(p+1,m) is the cyclic shift.
- **Proposition 1(a)-(d).** Correct, proofs complete. Words built from timing data are exactly W; the map to the first four bits is a bijection; counts 1,3,3,1 for each b; w1 != w2 iff m even.
- **Definition 3, Lean formulas.** 6Q = 3s4 + (s1+s2+s3), 4T3 = s4 - s5, 12Y = 3s4 + 3s5 + 2(s1+s2+s3) hold on all 32 words.
- **Proposition 2.** Correct. I checked the dictionary against Baez and Huerta's Table 4 entry by entry (e+_R = u, d_R = c, e+_L = ud, u_L = uc, d_L = dc, ubar_L = gb, e-_L = drgb, nu_L = urgb, nubar_L = 1). All agree, including the two examples the paper gives and "left-handed in the even grades".
- **Lemma 2.** Correct for every subset T (all 32 checked).
- **Proposition 3.** Correct. The three linear sums are 8L, 4L, 6L. The cubic factorises as 4L(9a^2 + 6ab + 6ag + 5b^2 + 4bg + 2g^2), which is stronger than what the paper states. The non-affine counterexample is valid. The u(5) parametrisation and B-L = 2m/3 - 1 are correct.
- **Proposition 4.** Correct: sum Y_c^3 = 2(c+1)(8c^2 + 16c + 13), linear sums 16(c+1), 8(c+1), 12(c+1), mean read time 1. The quadratic has negative discriminant, so each condition alone forces c = -1.
- **Theorem 1(a)-(d), Proposition 5.** Correct.
- **Section 6 counts.** I recomputed with the Weyl dimension formula (`p5_checks/reps.py`): 30 algebras, 132 irreducible representations of dimension 2 to 32, 52 complex, of which 48 are SU(N) with 3 <= N <= 9, plus 16, 16* of D5 and 27, 27* of E6. All four numbers agree. I did not recompute the anomaly indices of the 48 or the branchings.

## 3. Errors and inaccuracies

None is mathematical.

1. **Charge formula attributed to Baez and Huerta** (abstract; result 2 on p. 2; title of Proposition 2; "Prior work", p. 8: "the charge formula of Proposition 2 are in Baez and Huerta"). I searched the arXiv v2 text and found the five-bit code, the bit flip and the even-grade statement, but no formula for Q in the bits. The formula follows from their Table 4 with Q = I3 + Y/2; it is written explicitly in Hamilton and McMaken, eq. (5), Q = z - (r+g+b)/3. Fix: say "follows from Baez and Huerta's code (their Table 4); written explicitly by Hamilton and McMaken". Also note that Baez and Huerta's hypercharge is twice this paper's Y (they give the quark doublet 1/3).
2. **"Colour is read as the start phase"** (abstract; text after Lemma 1; Proposition 1(c); column p of Table 1). Under the paper's own gauge action in Section 3, an m = 2 word is the vector e_i where i is the one frame after the read, which is p - 1, not p. An m = 1 word is e_j ∧ e_k with anticolour index equal to the one ON frame, which is p. So start phase equals anticolour index for the 3* but is shifted by one from the colour index for the 3. The counting is unaffected. Fix: state "colour = the one frame after the read; anticolour = the one frame before it; start phase is in bijection with each, with a shift of one for the triplet".
3. **Lean coverage** ("What kind of evidence", p. 2: "Three are also machine-checked"). What is checked is the count in Proposition 1(a) (not the bijection or the timing-data clause), Proposition 1(b), and the five sums of Theorem 1(c). That is parts of two numbered statements. The abstract and the note after Theorem 1 state this correctly; p. 2 should match. Section 7 also says "We did not rebuild the Lean project", so "machine-checked" is reported rather than reproduced. Rebuild at the cited commit, or write "reported as proved in".
4. **Bibliographic slips.**
   - The abstract dates Baez and Huerta 2009; reference [4] is 2010.
   - Reference [18] lacks volume and article number (Phys. Scr. 98, 085306, from memory).
   - "its SU(5) content 1 + 10 + 5* ... are Georgi and Glashow's [8]": Georgi and Glashow have 5* + 10; the singlet is not theirs.
   - The introduction quotes Furey as "mirror the behaviour of electric charge"; the abstract reads "mirrors" (Section 8 has it right).
5. **Section 6, "One generation in one representation".** Presented as a computed finding, but that SO(10) and E6 are the anomaly-safe groups with complex representations is classical (Georgi and Glashow 1972; Okubo 1977; Gürsey, Ramond and Sikivie 1976 for the 27). Cite them. "Under every regular embedding searched" needs the number of embeddings.
6. **The opening picture** (p. 1: "the switches that are ON are the frames already done"). For b = 1 all three frames of the first beat are already done, so the sentence is true only of the current beat. Related: t = 1 occurs for two different states, nu^c (111;00) and nu (000;10), so read time does not determine the word. Say so where t is defined.

## 4. Gaps and unstated hypotheses; what is new

- **Relabelling, not derivation.** W is Λ^even C^5 with colour bits complemented; t - 1 is the electric charge; Proposition 3 is the statement that a u(5) Cartan element is anomaly-free on the spinor exactly when its twisted trace vanishes, the plane being the centraliser of SU(3)×SU(2) in SO(10); Proposition 5 is Hodge duality. The paper says all of this, and its "What is chosen" list (i)-(v) is accurate and complete. I confirm: **no part of the mathematics is new, and the paper says so accurately.** The only new thing is the vocabulary.
- **The b = 1 half of Table 1 is the Harari-Shupe table.** With ON = T and OFF = V: TTT = e+, the three orderings of TTV = u, of TVV = dbar, VVV = nu, with charge (number of T)/3 and colour as the position of the odd one out. It is also Furey's N/3 spectrum. The paper credits both, but should state this identity outright; it is closer than "charges in thirds from three constituents" suggests.
- **Lemma 1 carries no constraint.** Every subset of a 3-cycle is a cyclic run; this fails from four frames on (for example {1,3} of 4). So "start phase and count" is the 1+3+3+1 split of 8 in other words. One sentence should say that the timing reading excludes nothing.
- **Only weights are read.** SU(3) mixes start phases continuously and SU(2) superposes read times t and t ± 1; only the Z3 shift and the basis labels have a timing meaning. The paper notes the SU(2) point and should add the SU(3) one.
- **The reading is not canonical.** Section 5 admits that the author's own record calls the opposite bits "before the read". Both readings give the same charges, which shows the labelling fixes nothing.
- **"Left-handed" is a label.** No Lorentz structure or dynamics appears; fine if stated.
- **With a right-handed neutrino the anomaly conditions do not fix hypercharge**: the B-L direction remains. Proposition 3 exhibits this plane; cite Foot, Joshi, Lew and Volkas or Babu and Mohapatra.
- **Dependence on companions.** No proof uses [1]-[3]; they only motivate the word "beat". Sections 5 and 6 depend on repository records a reader cannot check from the paper; move them to an appendix.

## 5. Prior work

Credit to Wilczek and Zee, Georgi, Fritzsch and Minkowski, Georgi and Glashow, Baez and Huerta, Hamilton and McMaken, Furey, Harari, Shupe, Bilson-Thompson, Geng and Marshak, Lohitsiri and Tong is present, and the bibliographic data for [4]-[17] are correct as far as I can tell. I confirmed online Baez and Huerta's Section 3.1 content, Hamilton and McMaken's eq. (5), and Furey's abstract and journal reference.

The admission that ten references "could not be opened" is honest, but a journal will require them to be read before content is attributed to them.

Missing (citations from memory; please check before use):

- R. N. Mohapatra, B. Sakita, "SO(2N) in an SU(N) basis", Phys. Rev. D 21, 1062 (1980). The fermionic-oscillator construction of the spinor; it predates Wilczek and Zee for the binary code.
- J. C. Pati, A. Salam, "Lepton number as the fourth color", Phys. Rev. D 10, 275 (1974). Source of B-L.
- M. Günaydin, F. Gürsey, "Quark structure and octonions", J. Math. Phys. 14, 1651 (1973). The 1 + 3 + 3* + 1 split.
- A. Barducci, F. Buccella, R. Casalbuoni, L. Lusanna, E. Sorace, "Quantized Grassmann variables and unified theories", Phys. Lett. B 67, 344 (1977); R. Casalbuoni, R. Gatto, Phys. Lett. B 88, 306 (1979).
- H. Harari, N. Seiberg, "The rishon model", Nucl. Phys. B 204, 141 (1982); P. Zenczykowski, "The Harari-Shupe preon model and nonrelativistic quantum phase space", Phys. Lett. B 660, 567 (2008).
- H. Georgi, S. L. Glashow, "Gauge theories without anomalies", Phys. Rev. D 6, 429 (1972); S. Okubo, Phys. Rev. D 16, 3528 (1977); F. Gürsey, P. Ramond, P. Sikivie, Phys. Lett. B 60, 177 (1976).
- C. Bouchiat, J. Iliopoulos, P. Meyer, Phys. Lett. B 38, 519 (1972); D. J. Gross, R. Jackiw, Phys. Rev. D 6, 477 (1972). Anomaly cancellation in the Standard Model.
- R. Delbourgo, A. Salam, Phys. Lett. B 40, 381 (1972); T. Eguchi, P. Freund, Phys. Rev. Lett. 37, 1251 (1976). The mixed gravitational anomaly, before [10].
- J. Minahan, P. Ramond, R. Warner, Phys. Rev. D 41, 715 (1990); R. Foot, G. C. Joshi, H. Lew, R. R. Volkas, Mod. Phys. Lett. A 5, 2721 (1990); K. S. Babu, R. N. Mohapatra, Phys. Rev. Lett. 63, 938 (1989).
- H. Georgi, H. Quinn, S. Weinberg, Phys. Rev. Lett. 33, 451 (1974), for 3/8 "at the unification scale".
- For the "8 Weyl nodes in orbits 1,3,3,1" of Section 6: this is lattice fermion doubling. L. Karsten, J. Smit, Nucl. Phys. B 183, 103 (1981); H. B. Nielsen, M. Ninomiya, Nucl. Phys. B 185, 20 (1981).
- A. Zee, Quantum Field Theory in a Nutshell, ch. VII.7, the textbook account Baez and Huerta themselves point to.

## 6. Abstract versus body; Lean

The abstract claims no more than the body proves. It is unusually careful: "the contribution is only a reading", "a centring and not a prediction". Its two inaccuracies are items 1 and 2 above.

Its Lean sentence (count, grouping, sum of charges, four anomaly sums) matches the body. The body's "Three are also machine-checked" slightly overstates, and the Lean build was not rerun (item 3). The Lean part covers c = -1 only, with charges defined directly on signs; it does not cover the timing construction, the identification with the generation, SU(3)^3 or Witten's condition. The paper says this after Theorem 1.

## 7. Readability

The light-switch paragraph is good and a non-specialist can follow Sections 1-2 and Table 1. They are lost at:

- "ΛC^5", "even grade", "3*" and "Weyl", used in Sections 3-4 without a line of explanation.
- "Anomaly", which is never said in plain words: a consistency condition the charges must satisfy for the theory to exist.
- "The gauge representations" paragraph, which is dense and carries the entire physical identification.
- The paragraph after Proposition 3 (u(5), det^(-1/2), commutant).
- Section 5 ("the record's j") and Section 6, which discuss files the reader has never seen.
- "Walk", "palindromic frame" and "beat", which rest on [3]. Add a two-sentence self-contained description.

## 8. Verdict and the three changes that matter most

**Minor revision.** The mathematics is correct and complete, and the framing is honest. Whether a venue wants a note that by its own statement contains no new mathematics is an editorial question; as an expository reading it is sound.

1. Correct the attribution of the charge formula (derived from Baez and Huerta's Table 4, explicit in Hamilton and McMaken), note the factor of two in hypercharge conventions, and add the missing credits. First among these are Mohapatra and Sakita, Pati and Salam, and the outright statement that the b = 1 block is the Harari-Shupe table.
2. Replace "colour is the start phase" by the precise statement (colour is the frame after the read, anticolour the frame before, start phase shifted by one for the triplet), and add that every subset of three cyclic frames is a run, so the reading constrains nothing.
3. Make the Lean statement on p. 2 match what is checked (parts of two statements, at c = -1) and either rebuild at the cited commit or say "reported". Move Sections 5 and 6 to an appendix marked as not checkable from the paper.

Checks: `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/blind3/p5_checks/words.py` and `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/blind3/p5_checks/reps.py`.