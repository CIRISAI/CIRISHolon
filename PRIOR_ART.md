# PRIOR ART: every credit, by class, and what each search found

This file holds every outside work the record cites or relies on, with what it is to us. It is
written fresh; the file as it stood before is whole in `archive/2026-12-07/PRIOR_ART.md`, and a
citation by line number made before that day refers to the copy there.

**The words.**

- **CONVERGENT FINDING.** We arrived independently at another programme's published result. It is
  credited to them and counted as earned for us. It is never a loss and never a claim of novelty.
- **HIT.** One of our own staked predictions met. A hit can also be a convergent finding; the
  stakes and their counts are in `STANCE.md`.
- **NEW.** Ours, with no prior art found after a search that is named. A search is not proof of
  absence; when a source is found the entry moves to the convergent table with its credit.
- **METHOD OR INSTRUMENT USED**, **BOUND OR DATA TESTED AGAINST**, **CONTEXT**: credit to the people
  whose tools we use, whose measurements we test against, and whose ideas stand nearest.
- **OCCUPIED**, **VACANT**, **OPEN**, in the simulator tables below, are the words of the first
  sweep: OCCUPIED means published by the people named, so cite and never claim.
- **Status of the read.** *Read in full*, *part read* (with the part), *abstract only*, or *not read*
  (bibliographic record only).

**Checked on 2026-12-07.** Every arXiv number in the convergent table was looked up through
arXiv's own index and every DOI through Crossref; title and authors agree with what is written
here unless the row says otherwise. A citation with neither is listed at the end under "Citations
not verified".

## Convergent findings (credited, earned)

### The walk and the frame

| # | our result, and where it is on the record | their result and citation | how the two relate | status of the read |
|---|---|---|---|---|
| C1 | The walk of the palindromic frame, its band `cos w = cos k1 cos k2 cos k3`, and its speed bound of one cell per frame (`lean/CIRISHolon/OffsetWalk.lean`, `speed_bound`; `Tower.lean`, `never_faster_than_one`; `conformance/omega/OFFSET1_RESULTS.md`) | Cedzich, Joye, Werner and Werner, "Exponential tail estimates for quantum lattice dynamics", arXiv:2408.02108, Sec 5.4, Eqs 5.15 to 5.17 (Ann. Henri Poincaré 27, 2843 (2025)) | **The walk itself is theirs**, with its band and its bound. Their Eq 5.15, `W(p) = c1 c2 c3 + i(s1 sigma1 - c1 s2 sigma2 + c1 c2 s3 sigma3)`, is our frame with axes 1 and 3 exchanged, `p -> -p` and a fixed half-turn of the spin (`sigma1 <-> sigma3`, `sigma2 -> -sigma2`): checked against the PDF on 2026-12-07 and on 1,000 random momenta to `6e-16`. They introduce it as a change to Bialynicki-Birula's Weyl walk "to get a spherical propagation region", and say the maximum speed is reached at the conical points. The one-pass end is theirs too: their Eq 5.12 is the one-pass product, Eq 5.13 its clock, and Fig 5 its propagation region, the intersection of three orthogonal cylinders, so the round bound fails there and the top speed is `sqrt(3/2)` along a diagonal. Ours: that the palindromic order of C2 builds this walk; the full set where the speed equals one (the value one is reached on the lines along the axes and only approached at the conical points); the family between their two walks, its clock and the loss of the bound for every offset between; the machine check; what the later floors build on it. Journal: Ann. Henri Poincaré 27, 2843 (2025), DOI 10.1007/s00023-025-01598-4; the equation numbers are arXiv v1's. | part read (Sec 5.4 from the PDF) |
| C2 | The palindromic order `A B C B A`, half steps outside (`engine/crates/holon-closure/src/walk3.rs`; `Tower.lean`, `one_cell_per_frame`) | Fillion-Gourdeau, MacLean and Laflamme, Phys. Rev. A 95, 042343 (2017), arXiv:1611.05484, Eq A1. A nested palindrome: Fillion-Gourdeau, Lorin and Bandrauk, Comput. Phys. Commun. 183, 1403 (2012), arXiv:1107.4650, Eq 34. The symmetric product: Strang, SIAM J. Numer. Anal. 5, 506 (1968) | Their four-component Dirac walk, with mass and fields off, is two copies of our frame. They do not give its dispersion or a speed bound. | read in full (both arXiv papers); Strang not read |
| C3 | A walk in three directions built from one-direction steps, and its one-pass clock `cos w = cos k1 cos k2 cos k3 + sin k1 sin k2 sin k3` (the `d = 1/2` end of the offset family, `conformance/omega/OFFSET1_RESULTS.md`; top speed `sqrt(3/2)`) | Bialynicki-Birula, Phys. Rev. D 49, 6920 (1994), hep-th/9304070, Eq 29; Chandrashekar, arXiv:1103.2704, Eq 13b; Mlodinow and Brun, Phys. Rev. A 97, 042131 (2018), arXiv:1802.03910; D'Ariano, Mosco, Perinotti and Tosini, Entropy 18, 228 (2016), arXiv:1603.06442, Eq 10; Bisio, D'Ariano and Perinotti, Phys. Rev. A 94, 042120 (2016), arXiv:1503.01017, Eq 7; Brun and Mlodinow, Phys. Rev. D 99, 015012 (2019), arXiv:1802.03911, Eq 17; D'Ariano and Perinotti, Phys. Rev. A 90, 062106 (2014), arXiv:1306.1934 (the first of the Weyl walks on the body-centred lattice); Cedzich, Joye, Werner and Werner, arXiv:2408.02108, Eqs 5.12 to 5.14 and Fig 5 | The same relation. Cedzich and coauthors show that this walk runs faster than one cell per frame off the axes. Ours is the family that joins it to the palindrome, and the loss of the even speed bound at every offset between. | read in full (1802.03910); part read (hep-th/9304070; 1103.2704, 1603.06442 and 1503.01017 for their dispersion) |
| C4 | A one-pass walk's speed depends on direction at first order, and the palindrome removes that term (`conformance/omega/OFFSET1_RESULTS.md`; `STEELMAN.md`, paper 1) | Mlodinow and Brun, "Bounds on QCA lattice spacing from data on Lorentz violation", Phys. Rev. D 112, 074513 (2025), arXiv:2506.20136, Eqs 43 to 54 | Their first-order term is the sine term of C3. They bound the cell with it; we remove it by the order of the steps. | read in full |
| C5 | The order of the directions changed from frame to frame, the beat, and the beat started at each of its places (`Tower.lean`, `thirds`) | Strang (1968); Ryu, Jones and Frank, Astrophys. J. 452, 785 (1995), DOI 10.1086/176347, astro-ph/9505073, Sec 2.3; Asbóth and Obuse, "Bulk-boundary correspondence for chiral symmetric quantum walks", Phys. Rev. B 88, 121406(R) (2013), arXiv:1303.1199 (the "time frames" of a split-step walk); that cyclic rotations of a composition are conjugate, Hairer, Lubich and Wanner, *Geometric Numerical Integration*, 2nd ed. (2006) | Permuting the sweep order from step to step is standard in dimensionally split schemes, and the cyclically shifted step operators are Asbóth and Obuse's time frames. Ours is what the three-frame cycle does on this walk: exact thirds. | not read (bibliographic records; Ryu, Jones and Frank's section number is the record's and was not opened) |
| C6 | Return times `1, 2, 3, 4, 6` of the returning modes, and the two families of solutions of `cos k1 cos k2 cos k3 = +-1/2` (`Tower.lean`, `eight_return_times`; paper 2, Thm 1) | The crystallographic restriction, a classical theorem; Niven, *Irrational Numbers* (1956); Lehmer, Amer. Math. Monthly 40, 165 (1933); rational products of sines of rational angles, Myerson, Aequationes Math. 45, 70 (1993), building on Newman, Aequationes Math. 2, 163 (1969); Conway and Jones, Acta Arith. 30, 229 (1976), and its modern form, Kedlaya, Kolpakov, Poonen and Rubinstein, arXiv:2011.14232; the 2-adic valuation on products of cosines, Cohn, Electron. J. Combin. 6, R14 (1999) | The five periods are the orders the restriction allows, by the same fact; the product equation is the subject of Myerson's tables. The periods `8, 16, 32` are the grid's own. Owed: Myerson read, with which of its entries the theorem reproduces. | not read |
| C7 | Three orderings of one beat as three colours, and charge as a count over three; the half of the sixteen's table with the beat bit on (`conformance/omega/COLOUR1_RESULTS.md`; `Tower.lean`, `thirds`, `sixteen`) | Harari, Phys. Lett. B 86, 83 (1979), SLAC-PUB-2310; Shupe, Phys. Lett. B 86, 87 (1979); Harari and Seiberg, "The rishon model", Nucl. Phys. B 204, 141 (1982); Żenczykowski, Phys. Lett. B 660, 567 (2008); Bilson-Thompson, hep-ph/0503213; Furey, Phys. Lett. B 742, 195 (2015), arXiv:1603.04078 | **That half of our table is the Harari-Shupe table**: with ON for their T and OFF for V, TTT is the positron, the three orderings of TTV the up quark, of TVV the anti-down, VVV the neutrino, charge the number of T over three and colour the place of the odd one. It is also Furey's `N/3` spectrum. Ours: the three parts are the beat's three frames, alike because the walk's axes are alike, so the thirds are exact. | abstract only (Furey, Bilson-Thompson); not read (the rest) |
| C8 | One generation as a five-bit word, sixteen allowed words, and the charge as a formula in the bits (`conformance/omega/FRAME_SIXTEEN1_RESULTS.md`; `Tower.lean`, `sixteen`) | Wilczek and Zee, Phys. Rev. D 25, 553 (1982); before them, Mohapatra and Sakita, "SO(2N) in an SU(N) basis", Phys. Rev. D 21, 1062 (1980); Baez and Huerta, Bull. Amer. Math. Soc. 47, 483 (2010), arXiv:0904.1556; Hamilton and McMaken, Phys. Scr. 98, 085306 (2023), arXiv:2307.01243, Eq 5; the `1 + 3 + 3* + 1` split, Günaydin and Gürsey, J. Math. Phys. 14, 1651 (1973); Barducci, Buccella, Casalbuoni, Lusanna and Sorace, Phys. Lett. B 67, 344 (1977); Casalbuoni and Gatto, Phys. Lett. B 88, 306 (1979); `B - L`, Pati and Salam, Phys. Rev. D 10, 275 (1974); the textbook account, Zee, *Quantum Field Theory in a Nutshell*, ch. VII.7 | The five signs are Wilczek and Zee's and Mohapatra and Sakita's; the five-bit code and the bit flip to the antiparticle are Baez and Huerta's. **The charge formula in bits is written by Hamilton and McMaken**, `Q = z - (r + g + b)/3` (their Eq 5, checked in the PDF on 2026-12-07); it follows from Baez and Huerta's Table 4 and is not written there. Ours: the bits read as frames before a read. | part read (Baez and Huerta, Secs 3.1, 3.2, 3.4; Hamilton and McMaken, abstract, Sec 2.1 and Eq 5); not read (the rest) |
| C9 | One irreducible representation with whole charges, chiral and anomaly-free: the 16 of SO(10), `sin^2 theta_W = 3/8`; 4 of 132 (`conformance/unify/GROUP1_RESULTS.md`) | Georgi and Glashow, "Gauge theories without anomalies", Phys. Rev. D 6, 429 (1972), and Phys. Rev. Lett. 32, 438 (1974); Okubo, Phys. Rev. D 16, 3528 (1977); Gürsey, Ramond and Sikivie, Phys. Lett. B 60, 177 (1976) (the 27 of E6); Fritzsch and Minkowski, Ann. Phys. 93, 193 (1975); Georgi, AIP Conf. Proc. 23, 575 (1975); `3/8` at the unification scale, Georgi, Quinn and Weinberg, Phys. Rev. Lett. 33, 451 (1974) | That SO(10) and E6 are the anomaly-safe groups with complex representations is theirs. Ours is a finite search that returns them. | not read |
| C10 | Six anomaly conditions fix the hypercharges of sixteen states (`conformance/unify/CHARGES1_RESULTS.md`) | Geng and Marshak, Phys. Rev. D 39, 693 (1989); Minahan, Ramond and Warner, Phys. Rev. D 41, 715 (1990); Foot, Joshi, Lew and Volkas, Mod. Phys. Lett. A 5, 2721 (1990); Babu and Mohapatra, Phys. Rev. Lett. 63, 938 (1989); Lohitsiri and Tong, SciPost Phys. 8, 009 (2020), arXiv:1907.00514. The conditions themselves: Bouchiat, Iliopoulos and Meyer, Phys. Lett. B 38, 519 (1972); Gross and Jackiw, Phys. Rev. D 6, 477 (1972); Delbourgo and Salam, Phys. Lett. B 40, 381 (1972), and Eguchi and Freund, Phys. Rev. Lett. 37, 1251 (1976) (the mixed gravitational one); Alvarez-Gaumé and Witten, Nucl. Phys. B 234, 269 (1984); Witten, Phys. Lett. B 117, 324 (1982) | A finite instance of their uniqueness result. With a right-handed neutrino the `B - L` direction stays free, as Foot and coauthors and Babu and Mohapatra show. | abstract only (Lohitsiri and Tong); not read (the rest) |
| C11 | The frame read backward is the mirror walk: antimatter as matter run backward (`lean/CIRISHolon/StraightLine.lean`, step 4; `Tower.lean`, `backward_is_mirror`) | Stueckelberg, Helv. Phys. Acta 14, 588 (1941); Feynman, "The Theory of Positrons", Phys. Rev. 76, 749 (1949) | A positron is an electron whose world line runs backward in time. Ours: the statement as an exact identity of one lattice walk, with the mirror named. | not read |
| C12 | A setting changed everywhere at once sends part of a matter pattern back at the same momentum; light along the driven direction reflects nothing; a ramp removes the reflection (`conformance/omega/DRIFT1_STAKE.md`, `DRIFT1_AMEND1.md`) | Morgenthaler, "Velocity Modulation of Electromagnetic Waves", IRE Trans. Microwave Theory Tech. 6, 167 (1958), DOI 10.1109/TMTT.1958.1124533. Seen in the laboratory: Moussa, Xu, Yin, Galiffi, Ra'di and Alù, Nature Physics 19, 863 (2023), DOI 10.1038/s41567-023-01975-y; Segal, Konforty, Schiller, Tolchin, Yasniger, Birk, Palatnik, Saha, Sidorenko, Maria, Plotnik and Segev, "About time: Observation of time reflection at optical frequencies", Science (2026), DOI 10.1126/science.aek6411, arXiv:2605.15632 | Time reflection at a boundary in time, with none for a matched change, is Morgenthaler's; its observation is Moussa and others' (microwave) and Segal and others' (optical). Ours: the same effect on the walk, and the walk's own numbers for the benches (`DRIFT2_AMEND2.md`, on branch `omega/drift2` until merged). | abstract only (Morgenthaler; Moussa and others; the *Science* version); part read (Segal and others, arXiv v1 main text and figures; supplement not read) |
| C13 | The commutator of two frames is an AND gate; NAND trees of depth `d` in `6 * 4^d - 5` frames (`conformance/omega/BARRINGTON1_RESULTS.md`) | Barrington, J. Comput. Syst. Sci. 38, 150 (1989); Ablayev, Moore and Pollett, arXiv:quant-ph/0201139 | Barrington's theorem, and its one-qubit form, on the walk's own frames. | as recorded in the results file, which does not say what was opened |
| C14 | A fixed lattice with interactions slows the electron against light by an amount that does not shrink with the cell (`conformance/unify/LORENTZ1_RESULTS.md`) | Collins, Perez, Sudarsky, Urrutia and Vucetich, Phys. Rev. Lett. 93, 191301 (2004), gr-qc/0403053, Eq A.2; Polchinski, arXiv:1106.6346 | The problem and its size are theirs. The value on this walk is a new evaluation. | part read (Eq A.2) |
| C15 | Read-then-travel and travel-then-read differ at first order in the step, and agree when the read strength is constant (`conformance/baryo/overshoot1/CONST_TAU_WALK.md`; `Tower.lean`, floor 6) | Lie (Lie and Engel, *Theorie der Transformationsgruppen*, 1888 to 1893) and Trotter, Proc. Amer. Math. Soc. 10, 545 (1959), for the two orders of a split step; Strang (1968) for their symmetric composition; Suzuki, Commun. Math. Phys. 51, 183 (1976), and Phys. Lett. A 146, 319 (1990); Blanes, Casas and Murua, "Splitting methods for differential equations", Acta Numerica 33, 1 (2024), arXiv:2401.01722 | The difference between the two orders is the standard first-order splitting error, and the two orders are each other's adjoint method. Ours: the frames taken as physical, so the error is a matter excess, and its exact form on this walk. | part read (Blanes, Casas and Murua, Secs 1.1, 1.2); not read (the rest) |
| C16 | The matter excess keeps its start even at strong washout, and an empty start can turn its sign (`conformance/omega/FIRST_HEAT1_RESULTS.md`, `FIRST_HEAT2_RESULTS.md`) | Engelhard, Grossman, Nardi and Nir, Phys. Rev. Lett. 99, 081802 (2007), hep-ph/0612187, Eq 13; Bertuzzo, Di Bari and Marzola, Nucl. Phys. B 849, 521 (2011), arXiv:1007.1641; Antusch, Di Bari, Jones and King, Nucl. Phys. B 856, 180 (2012), arXiv:1003.5132; Shindou and Yamashita, JHEP 0709, 043 (2007), hep-ph/0703183; Nardi, Nir, Roulet and Racker, JHEP 0601, 164 (2006), hep-ph/0601084 | A start kept through a direction the washout does not touch is theirs; our never-washed component plays the role of their protected direction. | abstract only (all five) |
| C16b | A matter excess with no CP phase in the heavy states' decays (`STEELMAN.md`, floor 6) | Cohen and Kaplan, "Thermodynamic generation of the baryon asymmetry", Phys. Lett. B 199, 251 (1987); Bertolami, Colladay, Kostelecký and Potting, "CPT violation and baryogenesis", Phys. Lett. B 395, 178 (1997); discrete time as physics, T. D. Lee, Phys. Lett. B 122, 217 (1983) | An excess made by a background odd under time reversal or CPT, with no CP phase in any decay, is their class of mechanism and the nearest to ours. Here the time-odd thing is the order of the two halves of a frame. | not read (bibliographic records; named by the blind report on paper 6) |

### Cosmology and the horizon

| # | our result, and where it is on the record | their result and citation | how the two relate | status of the read |
|---|---|---|---|---|
| C17 | `n/N = tanh(3t/2N)`, `Omega_Lambda = tanh^2`, `Lambda = 3/N^2` (`OBJECT.md`; `conformance/omega/DERIVE_N_NOTE.md`) | The flat matter plus Lambda solution, `a(t)` proportional to `sinh^(2/3)(t/t_L)`: Carroll, Press and Turner, Annu. Rev. Astron. Astrophys. 30, 499 (1992), Sec 3.1; Grøn, Eur. J. Phys. 23, 135 (2002), arXiv:0801.0552 | Our curve is two lines from theirs. It carries no priority; the weight of the frame story sits on `N`. | part read (Carroll, Press and Turner, Sec 3.1); abstract only (Grøn) |
| C18 | The Friedmann relation from energy equals temperature times entropy on the horizon (`archive/2026-12-02/OBJECT.md` line 151; `Tower.lean`, floor 7) | Cai and Kim, JHEP 0502, 050 (2005), hep-th/0501055, Eqs 2.11 to 2.17; Akbar and Cai, Phys. Rev. D 75, 084003 (2007), hep-th/0609128, Eq 23; Jacobson, Phys. Rev. Lett. 75, 1260 (1995), gr-qc/9504004 | The route is the published one. The choice of cell stays ours. | part read (the equations named) |
| C19 | The lightest neutrino from the dark-energy scale, `m_nu ~ rho_Lambda^(1/4)` (`conformance/omega/FRAME_JOIN1_STAKE.md`) | Fardon, Nelson and Weiner, JCAP 0410, 005 (2004), astro-ph/0309800, Eq 3.6; Peccei, Phys. Rev. D 71, 023527 (2005), hep-ph/0411137; Hung, hep-ph/0010126; Addazi and Meluccio, arXiv:2604.26982, Eqs 59 and 82 | The coincidence and the scaling are theirs. The `2.24 meV` coefficient and its use as the lightest state were not found. | part read (the equations named) |

### Matter, the lattice chains and unification

| # | our result, and where it is on the record | their result and citation | how the two relate | status of the read |
|---|---|---|---|---|
| C20 | The lattice Schwinger mass shift `m -> m - e^2 a/8`; the chain's hidden mass `1/(8 sqrt x)` (`conformance/crystal/VACUUM_GAP1_RESULTS.md`) | Dempsey, Klebanov, Pufu and Zan, Phys. Rev. Research 4, 043133 (2022), arXiv:2206.05308, Eq 3; implicit in Berruto, Grignani, Semenoff and Sodano, Phys. Rev. D 57, 5070 (1998), hep-lat/9710066 | Theirs, confirmed blind at two new couplings. | part read (Eq 3) |
| C21 | SU(2) and SU(3) chains: the meson formula with coefficient `1.0188`, referee values `3.5196`, `1.9329`, `1.1180`, and Casimir scaling (`conformance/unify/LINKS1_RESULTS.md`) | Smilga, arXiv:2610.08673, Eq 3.8; Bañuls, Cichy, Cirac, Jansen and Kühn, Phys. Rev. X 7, 041046 (2017), arXiv:1707.06434, Table III and Eq 1; Silvi et al., arXiv:1901.04403 | The coefficient is the first zero of `Ai'`, theirs; our values match their table. Casimir scaling is strong-coupling lore restated. | part read (the equations and table named) |
| C22 | The node finder on the walk returns `2^3` doublers, in groups 1, 3, 3, 1 (`conformance/unify/GENERATIONS1_RESULTS.md`) | Karsten and Smit, Nucl. Phys. B 183, 103 (1981); Nielsen and Ninomiya, Nucl. Phys. B 185, 20 (1981) | Lattice fermion doubling, met on the walk. | not read |
| C23 | Two-loop supersymmetric unification with a common threshold: `1/alpha_G = 23.297` (`conformance/unify/RUNNING1_RESULTS.md`, `SPLIT1_RESULTS.md`) | Langacker and Polonsky, Phys. Rev. D 47, 4028 (1993), hep-ph/9210235, Table 5b (`23.28`); PDG 2024, "Grand Unified Theories", Eqs 93.6, 93.9 to 93.11; Hisano, Kuwahara and Nagata, Phys. Lett. B 723, 324 (2013), arXiv:1304.0343, for the trend of `M_U` with the threshold; coefficients, Martin and Vaughn | A published programme reproduced. The table of `M_GUT` against one common threshold at `tan beta = 50` was not found in print. | part read (the table and equations named) |
| C24 | The proton lifetime's scaling, `tau` proportional to `M_X^4/(alpha_G^2 m_p^5)` (`PREDICTIONS.md` item 7; `conformance/unify/TRIPLET1_RESULTS.md`) | PDG 2024, Sec 93.6; the full formula, Hisano, Kobayashi and Nagata, Phys. Lett. B 716, 406 (2012), arXiv:1204.6274, Eqs 14 to 19 and 32 | The scaling is the published one. | part read |
| C25 | One Yukawa fixed by the tau mass; third-family unification at `tan beta` 45 to 55 with a bottom correction of 0.14 to 0.26 (`conformance/unify/MASSES1_RESULTS.md`, `SPECTRUM1_RESULTS.md`) | Ananthanarayan, Lazarides and Shafi; Hall, Rattazzi and Sarid, Phys. Rev. D 50, 7048 (1994), hep-ph/9306309; Elor, Hall, Pinner and Ruderman, arXiv:1206.5301, Eq 1.1; Blazek, Dermisek and Raby, Phys. Rev. Lett. 88, 111804 (2002), hep-ph/0107097; Baer and Ferrandis, Phys. Rev. Lett. 87, 211803 (2001), hep-ph/0106352 | The region and the size of the correction are theirs. Our surviving spectra lie at and beyond the edge of theirs. | part read |
| C26 | The triplet mass `6.17e15` GeV and its lifetime; the Dimopoulos-Wilczek texture; heavy scalars clearing the limit (`conformance/unify/TRIPLET1_RESULTS.md`, `SPLIT1_RESULTS.md`) | Murayama and Pierce, Phys. Rev. D 65, 055009 (2002), hep-ph/0108104; Babu and Barr, Phys. Rev. D 48, 5354 (1993), hep-ph/9306242; Hisano, Kobayashi, Kuwahara and Nagata, JHEP 1307, 038 (2013), arXiv:1304.3651 | Their results, met by our runs. | as recorded in `STANCE.md`; not re-read here |
| C27 | The `Z_4^R` symmetry, unique for `N = 3` to `48`, and no texture of 1,726 keeping it in four dimensions (`conformance/unify/RCHARGES1_RESULTS.md`) | Lee, Raby, Ratz, Ross, Schieren, Schmidt-Hoberg and Vaudrevange, Phys. Lett. B 694, 491 (2011), arXiv:1009.0905, and Nucl. Phys. B 850, 1 (2011), arXiv:1102.3595; Fallbacher, Ratz and Vaudrevange, Phys. Lett. B 705, 503 (2011), arXiv:1109.4797 | Our search agrees with their uniqueness result, and our count is a finite check of their theorem for one texture. | part read |
| C28 | A boundary in place of the triplet: 54 allowed terms, none breaking baryon number; the wall's zero (`conformance/unify/TRIPLET_C1_RESULTS.md`; `Tower.lean`, floor 7) | Kawamura, Prog. Theor. Phys. 105, 999 (2001), hep-ph/0012125; Hall and Nomura, Phys. Rev. D 64, 055003 (2001), hep-ph/0103125, and Phys. Rev. D 65, 125012 (2002), hep-ph/0111068; Alciati, Feruglio, Lin and Varagnolo, JHEP 0611, 039 (2006), hep-ph/0603086 (the published form of our zero); Dermisek and Mafi, Phys. Rev. D 65, 055002 (2002), hep-ph/0108139 | The orbifold boundary and the vanishing couplings on it are theirs. The tower one level long (`M_s/M_c = 1.28`) was not found. | part read (hep-ph/0111068, Sec 2; the others as recorded) |
| C28b | **Staked, not yet read** (KEYSTONE-1, a draft stake not on main): one heavy family and two light from a mass matrix of rank one, the same for up and down | Harari, Haut and Weyers, "Quark masses and Cabibbo angles", Phys. Lett. B 78, 459 (1978); Fritzsch, Phys. Lett. B 73, 317 (1978), and Nucl. Phys. B 155, 189 (1979); Fritzsch and Plankl, Phys. Lett. B 237, 451 (1990); Koide, Phys. Lett. B 120, 161 (1983), and Phys. Rev. D 39, 1391 (1989); Fritzsch and Xing, Phys. Lett. B 372, 265 (1996), hep-ph/9509389, and Prog. Part. Nucl. Phys. 45, 1 (2000), hep-ph/9912358; also Kaus and Meshkov (1988), Tanimoto (1990), Branco, Silva-Marcos and Rebelo (1990), as they cite them | The all-ones ("democratic") matrix, its one massive family, the second family and the mixing from its breaking: all of it is the flavour-democracy programme's. What the stake adds: the three are copies the walk has, and the matrix is rank one because one read sits on one class of sites. No run has been read. | read in full (Fritzsch and Xing 1996); part read (Fritzsch and Xing 2000, Secs 1 to 4.5); abstract only (Harari, Haut and Weyers; Fritzsch and Plankl); not read (the rest) |

### The exact simulator, circuits and closure

| # | our result, and where it is on the record | their result and citation | how the two relate | status of the read |
|---|---|---|---|---|
| C29 | Exact `Z[omega]` arithmetic for Clifford+T in five integers; the exact ring with stabilizer decomposition | Giles and Selinger, Phys. Rev. A 87, 032332 (2013), arXiv:1212.0506; Tsai, Jiang and Jhang (SliQSim), arXiv:2007.09304; Kissinger and van de Wetering (quizx), Quantum Sci. Technol. 7, 044001 (2022), arXiv:2109.01076; the others in "The exact simulator" below | Every ingredient has an owner, named in the table below. What is ours is the assembly with its certificates and theorems. | verified against primary sources by the first sweep |
| C30 | T-gates priced in the light cone, exponent `0.3962` (`conformance/qasm/QVM_ACUITY1_RESULTS.md`) | Qassim, Pashayan and Gosset, Quantum 5, 606 (2021), arXiv:2106.07740 (`0.3963`); Bravyi and Gosset; Kissinger et al. | The standing record, reproduced. | verified numerically (`conformance/srank/verify_qpg.py`) |
| C31 | Search, select and price on circuits (`conformance/qasm/QVM_ACUITY2_RESULTS.md`) | García, arXiv:2607.27075; de Colnet et al., arXiv:2605.29944 | Their adaptive dispatch and cut-rank pricing were published before our freeze. | as recorded below |
| C32 | Stabilizer fidelity: multiplicativity to three qubits and the four-qubit floor `0.23636` (`conformance/rank/STABFID_PRIOR_ART.md`) | Bravyi, Browne, Calpin, Campbell, Gosset and Howard, Quantum 3, 181 (2019), arXiv:1808.00128, Eq 151, Lemma 11, Thm 5, Cor 3 and 4 | Our sweeps confirm their theorem; the floor is their chain at `m = 4` by arithmetic. | part read (the items named) |
| C33 | Stabilizer rank does not rise under projection or postselection (`archive/2026-12-02/CAMPAIGNS.md` section G) | Bravyi, Smith and Smolin, Phys. Rev. X 6, 021043 (2016), arXiv:1506.01396, Appendix C; Qassim, Pashayan and Gosset, arXiv:2106.07740, Sec 2 | Theirs. | part read |
| C34 | No nine-variable cubic above `196` in a screen of 1,471 (`conformance/rank/rm2_n9_evo_cuda.cu`) | Brier and Langevin (2003) | Their covering radius, met. | as recorded below |
| C35 | Redundant, unique and jointly held parts of what views carry (`holon-closure::redundancy`; `Object.lean`) | Zurek, Rev. Mod. Phys. 75, 715 (2003), and Nat. Phys. 5, 181 (2009); Blume-Kohout and Zurek, Phys. Rev. A 73, 062310 (2006); Williams and Beer, arXiv:1004.2515 | Quantum Darwinism's redundancy and the partial information decomposition are theirs. | as recorded below |
| C36 | Closure, view, defect and rent as one object (`conformance/omega/PRIOR_ART_CONVERGENCE.md`) | Tsiokos, "Six Birds" (2026) | As recorded there. | as recorded there |
| C37 | The read as a damping about an axis, and its mixture form `R_n(cos 2 theta) = cos^2 theta I + sin^2 theta F_n` (the read's class `R_n(e)` (paper 0, `papers/0/the_read.tex`; `lean/CIRISHolon/Read.lean`), Theorem 1 (a) to (g)) | Nielsen and Chuang, Quantum Computation and Quantum Information (Cambridge, 2000), Sec 8.3.3 (the phase-flip channel) and Sec 8.3.6 (phase damping, the same channel) | **Convergent finding, credited.** The class is their phase-damping channel and Part (g) their phase-flip form; ours is the machine check stated once for the class, and its use as the programme's one operation on every floor. | cited from the textbook |
| C38 | The read's two-operator form and its reversible step with a fresh bath, `U = exp(-i theta (n.sigma) x sigma_x)`, the bath traced (the read's class `R_n(e)` (paper 0, `papers/0/the_read.tex`; `lean/CIRISHolon/Read.lean`), Sec 2; `conformance/omega/ANTIPARTICLE_FRAME1_RUN.md`) | Kraus, States, Effects, and Operations, Lecture Notes in Physics 190 (Springer, 1983); Stinespring, Proc. Amer. Math. Soc. 6, 211 (1955) | **Convergent finding, credited.** The operator-sum form is Kraus's and the dilation is Stinespring's theorem. | cited |
| C39 | A fresh bath at every read, the read as one meeting per frame (the read's class `R_n(e)` (paper 0, `papers/0/the_read.tex`; `lean/CIRISHolon/Read.lean`), Sec 2) | Rau, Phys. Rev. 129, 1880 (1963); Scarani, Ziman, Stelmachovic, Gisin and Buzek, Phys. Rev. Lett. 88, 097905 (2002) | **Convergent finding, credited.** This is their collision model. | cited |
| C40 | The read's continuous-time limit, a frame of width `h` read at rate `kappa` giving `e = exp(-kappa h)` (the read's class `R_n(e)` (paper 0, `papers/0/the_read.tex`; `lean/CIRISHolon/Read.lean`), Sec 2) | Gorini, Kossakowski and Sudarshan, J. Math. Phys. 17, 821 (1976); Lindblad, Commun. Math. Phys. 48, 119 (1976) | **Convergent finding, credited.** The limit is the GKSL generator. | cited |
| C41 | The two-sector read written as `diag(e, 1, 1)` off the real plane is not completely positive (Choi smallest eigenvalue `-(1 - e)/2`), so the class member is the reading that extends (the read's class `R_n(e)` (paper 0, `papers/0/the_read.tex`; `lean/CIRISHolon/Read.lean`), Sec 4) | Fujiwara and Algoet, Phys. Rev. A 59, 3290 (1999); King and Ruskai, IEEE Trans. Inf. Theory 47, 192 (2001); Ruskai, Szarek and Werner, Linear Algebra Appl. 347, 159 (2002) | **Convergent finding, credited.** Theirs is the complete-positivity condition for Pauli-diagonal qubit maps. | cited |
| C42 | The adjoint of travel-then-read is the adjoint travel after the same read, `(R T)' = T' R`, for every travel: the step order of antimatter (the read's class `R_n(e)` (paper 0, `papers/0/the_read.tex`; `lean/CIRISHolon/Read.lean`), Theorem 1 (e); `Read.read_order_adj`) | Crooks, Phys. Rev. A 77, 034101 (2008) | **Convergent finding, credited.** The time reverse of a channel is his (the Petz map; for a unital channel at the maximally mixed state, the adjoint). Phase damping is unital. | cited |
| C43 | The read as a mixture of two reversible steps, doing nothing and the half-turn (the read's class `R_n(e)` (paper 0, `papers/0/the_read.tex`; `lean/CIRISHolon/Read.lean`), Theorem 1 (g)) | Landau and Streater, Linear Algebra Appl. 193, 107 (1993) | **Convergent finding, credited.** Every unital qubit channel is random-unitary: theirs. | cited |

The lower tiers' convergent findings (the Schwinger meson, the step of the kink, hydrogen to xenon,
the derived liquid, the closed directions of water, and others) are rows 1 to 23 and 37 to 42 of
the ledger in `STANCE.md`, "The convergent-findings ledger", each with whose result it is and our
record. They are not repeated here. Rows C1 to C8, C11, C12 and C14 to C19 above are rows 44 to 59
of that ledger.

**CIRISLock** is a separate repository with its own prior-art section. Its whole shape is a
convergent finding with Distributed Symmetric Key Establishment (Lo, Montagna and von Willich,
arXiv:2205.00615) and with Dolev, Dwork, Waarts and Yung, J. ACM 40, 17 (1993); the credits are in
its `README.md`.

## Methods and instruments used

- **Splitting.** Lie; Trotter, Proc. Amer. Math. Soc. 10, 545 (1959); Strang, SIAM J. Numer. Anal.
  5, 506 (1968); Suzuki, Commun. Math. Phys. 51, 183 (1976), and Phys. Lett. A 146, 319 (1990); Yoshida, Phys.
  Lett. A 150, 262 (1990); Suzuki (1993) and Lorin and
  Bandrauk (2011), as cited by Fillion-Gourdeau, MacLean and Laflamme (neither read; owed,
  `CAMPAIGNS.md` 114); Blanes, Casas and Murua,
  arXiv:2401.01722. Used for the frame's order and the two read orders.
- **Quantum walks.** The split-step walk, Kitagawa, Rudner, Berg and Demler, "Exploring topological
  phases with quantum walks", Phys. Rev. A 82, 033429 (2010), arXiv:1003.1729; Aharonov, Davidovich and Zagury, Phys. Rev. A 48, 1687 (1993); Meyer, J. Stat.
  Phys. 85, 551 (1996); Arrighi, Nesme and Forets, J. Phys. A 47, 465302 (2014), arXiv:1307.3524;
  Lapitski and Dellar, Phil. Trans. R. Soc. A 369, 2155 (2011); Dellar, Lapitski, Palpacelli and
  Succi, "Isotropy of three-dimensional quantum lattice Boltzmann schemes", Phys. Rev. E 83, 046706
  (2011) (not read: no open copy); the spreading law, Grimmett, Janson and Scudo, quant-ph/0309135,
  Thm 3.
- **"Isotropic" in the walk literature** means invariant under a lattice symmetry group, and the
  one-pass Weyl walk is isotropic in that sense: D'Ariano, Erba and Perinotti, Phys. Rev. A 96,
  062101 (2017), arXiv:1708.00826; Bisio, D'Ariano and Perinotti, Found. Phys. 47, 1065 (2017),
  arXiv:1707.08455. Our "one top speed in every direction" is a different statement. Not read.
- **The walk's own boosts.** Bisio, D'Ariano and Perinotti, Phys. Rev. A 94, 042120 (2016),
  arXiv:1503.01017, Eqs 5, 6, 9, 11, 19 to 23, and Bisio, D'Ariano, Perinotti and Tosini,
  arXiv:1601.04832 (`conformance/omega/MOVING_READ1_STAKE.md`, `FRAME_ORIENT1_STAKE.md`); doubly
  special relativity as they cite it, Amelino-Camelia, Phys. Lett. B 510, 255 (2001), and Magueijo
  and Smolin, Phys. Rev. Lett. 88, 190403 (2002), not read.
- **Returning modes (paper 2, "Returning modes of the palindromic split-step walk on a periodic
  lattice: periods, census, speeds and rest").** Periodic walks: Dukes, Results in Physics 4, 189 (2014),
  arXiv:1405.7345; Konno, Shimizu and Takei, arXiv:1504.06396; Arai, Ho, Ide and Konno,
  arXiv:1611.09583; Higuchi, Konno, Sato and Segawa, Interdiscip. Inf. Sci. 23, 75 (2017); Kajiwara, Konno, Koyama
  and Saito, arXiv:1907.01725; Saito,
  arXiv:1811.03235; Jayakody and Nanayakkara, arXiv:1806.07032; Tregenna, Flanagan, Maile and
  Kendon, New J. Phys. 5, 83 (2003); Štefaňák, Kollár, Kiss and Jex, Phys. Scr. T140, 014035
  (2010) (a full revival of period two in the 2-D Grover walk; it states no upper limit on the
  period); Asano, Komatsu, Konno and Narimatsu, arXiv:1811.05302; Chamizo and Santillán, Phys. Rev.
  A 109, 022231 (2024), arXiv:2309.12471. The arithmetic: Lehmer (1933); Niven (1956); Myerson, Aequationes Math. 45, 70
  (1993); Conway and Jones, Acta Arith. 30, 229 (1976); Washington, *Introduction to Cyclotomic
  Fields* (1997). They ask whether a whole walk is periodic; the mode-by-mode census of one fixed
  walk was not found in them.
- **Leptogenesis, the model the read order is run in.** Fukugita and Yanagida, "Barygenesis without grand unification" (the
  printed title), Phys. Lett. B 174, 45 (1986); Sakharov, JETP Lett. 5, 24 (1967), for the conditions; Buchmüller, Di Bari and
  Plümacher, Ann. Phys. 315, 305 (2005), hep-ph/0401240 (Secs 1 to 2.3.3 and 3.4 read); Giudice,
  Notari, Raidal, Riotto and Strumia, Nucl. Phys. B 685, 89 (2004), hep-ph/0310123; Blanchet, Di
  Bari and Raffelt, JCAP 0703, 012 (2007), hep-ph/0611337; Beneke, Garbrecht, Fidler, Herranen and
  Schwaller, Nucl. Phys. B 843, 177 (2011), arXiv:1007.4783; Blanchet and Di Bari, arXiv:1211.0512, Eq 23; Di Bari and Riotto,
  Phys. Lett. B 671, 462 (2009), arXiv:0809.2285, Eq 21; Covi, Roulet and Vissani, hep-ph/9605319;
  Barbieri, Creminelli, Strumia and Tetradis, Nucl. Phys. B 575, 61 (2000), hep-ph/9911315; Abada,
  Davidson, Josse-Michaux, Losada and Riotto, JCAP 0604, 004 (2006), hep-ph/0601083; Abada,
  Davidson, Ibarra, Josse-Michaux, Losada and Riotto, JHEP 0609, 010 (2006), hep-ph/0605281; De
  Simone and Riotto, JCAP 0702, 005 (2007); Di Bari, Nucl. Phys. B 727, 318 (2005),
  hep-ph/0502082, and Vives, Phys. Rev. D 73, 073006 (2006), for the second-lightest state;
  sphalerons, Kuzmin, Rubakov and Shaposhnikov, Phys. Lett. B 155, 36 (1985), and Harvey and
  Turner, Phys. Rev. D 42, 3344 (1990); Pilaftsis and Underwood, "Resonant
  Leptogenesis", Nucl. Phys. B 692, 303 (2004), hep-ph/0309342, Eqs 2.10, 2.11 and 3.35
  (`conformance/omega/nu_derive1/ATTEMPT_2.md`).
- **The first heat.** Asaka, Hamaguchi, Kawasaki and Yanagida, Phys. Lett. B 464, 12 (1999),
  hep-ph/9906366 (read in full); Giudice, Peloso, Riotto and Tkachev, JHEP 9908, 014 (1999),
  hep-ph/9905242 (part read); Hahn-Woernle and Plümacher, Nucl. Phys. B 806, 68 (2009),
  arXiv:0801.3972 (part read); Lazarides and Shafi, Phys. Lett. B 258, 305 (1991) (abstract only);
  Chung, Kolb and Riotto, hep-ph/9802238 (abstract only); Giudice, Kolb and Riotto, hep-ph/0005123;
  Ashoorioon, Dimopoulos, Sheikh-Jabbari and Shiu, arXiv:1306.4914; Easther, Greene, Kinney and
  Shiu, hep-th/0204129; Peiris et al., astro-ph/0302225; Spergel and Zaldarriaga, astro-ph/9705182;
  Hu, Spergel and White, astro-ph/9605193 (`conformance/omega/FIRST_HEAT1_STAKE.md`,
  `FIRST_HEAT2_STAKE.md`).
- **The Lorentz-violation framework.** Kostelecký and Mewes, Phys. Rev. D 85, 096005 (2012),
  arXiv:1112.6395, Eqs 44, 57, 58, 61 and Table II; Kostelecký and Russell, "Data Tables for
  Lorentz and CPT Violation", Rev. Mod. Phys. 83, 11 (2011), arXiv:0801.0287 (v19, Tables D35, P72,
  S4). For hadrons as bundles of partons: Gagnon and Moore, Phys. Rev. D 70, 065002 (2004),
  hep-ph/0404196; Mattingly, Living Rev. Rel. 8, 5 (2005), gr-qc/0502097; thresholds, Jacobson,
  Liberati and Mattingly (a draft stake, not on main).
- **Bench designs for the walk** (branch `omega/drift2`, `DRIFT2_AMEND2.md`). Broome, Fedrizzi,
  Lanyon, Kassal, Aspuru-Guzik and White, Phys. Rev. Lett. 104, 153602 (2010), arXiv:1002.4923
  (setup read); Schreiber, Cassemiro, Potoček, Gábris, Mosley, Andersson, Jex and Silberhorn, Phys.
  Rev. Lett. 104, 050502 (2010), arXiv:0910.2197 (read); Sansoni, Sciarrino, Vallone, Mataloni,
  Crespi, Ramponi and Osellame, Phys. Rev. Lett. 108, 010502 (2012) (not read); Galiffi, Tirole,
  Yin, Li, Vezzoli, Huidobro, Silveirinha, Sapienza, Alù and Pendry, "Photonics of time-varying
  media", Advanced Photonics 4, 014002 (2022) (not read).
- **Unified models.** Slansky, Phys. Rep. 79, 1 (1981); Martin and Vaughn, for the two-loop
  coefficients; the theorem of Nanopoulos and Weinberg (`CAMPAIGNS.md`, owed at its source).
- **An independent check of paper 3.** Marom and Buehler, "FormalGen: Agentic formalization and
  verification of physical mechanisms for compositional design", arXiv:2611.41809 (2026); the tool at
  commit 84c9d2a5 (Apache-2.0). Run on paper 3's PDF alone with `openai/gpt-6-astra`, never shown our
  Lean: it rebuilt the beat's thirds as a composition of 8 maps, proved in Lean 4 that it equals its
  frozen reference on the zone without the origin (117 theorems, standard axioms only), proved
  `Phi > 0` there, and both of its reviews against the paper found no discrepancy; accepted on the
  first attempt (`conformance/formalgen/paper3/`; paper 3, Section 8). Read: the tool's README,
  workflow and verification pages and the code of the stages run; the arXiv paper not opened.
- **The simulator's machinery** is credited row by row in "The exact simulator" below.

## Bounds and data tested against

- **Light's speed against energy and direction** (`conformance/omega/FRAME_ORIENT1_STAKE.md`).
  LHAASO Collaboration, Phys. Rev. Lett. 133, 071501 (2024), arXiv:2402.06009; Piran and Ofengeim,
  Phys. Rev. D 109, L081501 (2024), arXiv:2308.03031 (the adopted subluminal bound; the journal
  reference is now confirmed); Vasileiou et al., Phys. Rev. D 87, 122001 (2013), arXiv:1305.3463;
  H.E.S.S. Collaboration, Astrophys. J. 870, 93 (2019); MAGIC Collaboration, Phys. Rev. Lett. 125,
  021301 (2020), arXiv:2001.09728; Kislat and Krawczynski, Phys. Rev. D 92, 045016 (2015),
  arXiv:1505.02669; Parker, Mewes, Stanwix and Tobar, Phys. Rev. Lett. 106, 180401 (2011),
  arXiv:1102.0081; Michimura et al., Phys. Rev. D 88, 111101 (2013), arXiv:1310.1952; Parker et
  al., arXiv:1508.02490; Pruttivarasin et al., Nature 517, 592 (2015); Sanner et al., Nature 567,
  204 (2019); Dreissen et al., Nat. Commun. 13, 7314 (2022); MINOS, Phys. Rev. Lett. 101, 151601
  (2008), arXiv:0802.3785, and 105, 151601 (2010); MiniBooNE, Phys. Lett. B 718, 1303 (2013),
  arXiv:1109.3480; T2K near detector, Phys. Rev. D 95, 111101 (2017), arXiv:1703.01361.
- **Cosmic rays.** Maccione, Taylor, Mattingly and Liberati, JCAP 0904, 022 (2009), arXiv:0902.1756
  (`FRAME_ORIENT1_STAKE.md`); Pierre Auger Collaboration, JCAP 01 (2022) 023, arXiv:2112.06773, and
  He and Ma, Astrophys. J. 981, 45 (2025), arXiv:2503.03124 (a draft stake, not on main).
- **The electron against light.** Hohensee, Lehnert, Phillips and Walsworth, Phys. Rev. D 80,
  036010 (2009), arXiv:0809.3442; Altschul, arXiv:0905.4346; Duenkel, Niechciol and Risse,
  arXiv:2106.01012; the Kostelecký and Russell tables (`conformance/unify/LORENTZ1_RESULTS.md`,
  `LORENTZ2_RESULTS.md`).
- **Neutrino splittings by direction** (`conformance/omega/MOVING_READ1_STAKE.md`). T2K, Eur. Phys.
  J. C 83, 782 (2023), arXiv:2303.03222; NOvA, Phys. Rev. D 106, 032004 (2022), arXiv:2108.08219;
  Daya Bay, arXiv:2211.14988, with site coordinates from arXiv:1610.04802, Table 1; Super-Kamiokande,
  arXiv:2311.05105, Table V; IceCube DeepCore, arXiv:2405.02163 and arXiv:2304.12236; set aside
  with reasons: RENO, arXiv:1806.00248; JUNO, arXiv:2511.14593; T2K with NOvA, arXiv:2510.19888;
  IceCube, arXiv:1707.07081.
- **Neutrino masses** (`conformance/omega/NU_GAPS1_STAKE.md`; `CAMPAIGNS.md`). NuFIT 6.0 and 6.1;
  DESI DR2 with the CMB, Phys. Rev. D 112, 083515 (2025), arXiv:2503.14738; arXiv:2607.27410;
  Planck 2018 results VI, A&A 641, A6 (2020), arXiv:1807.06209.
- **The first heat's ceiling.** BICEP/Keck, Phys. Rev. Lett. 127, 151301 (2021), arXiv:2110.00483
  (`r < 0.036`); Tristram et al., arXiv:2112.07961, Eq 7 (`r < 0.032`); Planck 2018 VI, Tables 1
  and 2.
- **The proton.** Super-Kamiokande, Takenaka et al., arXiv:2010.16098 (`2.4e34` yr); PDG 2024
  (`6.61e33` yr for `p -> K+ nu-bar`).
- **Leptogenesis floors.** Davidson and Ibarra, Phys. Lett. B 535, 25 (2002), hep-ph/0202239.
- **Gravitinos from a hot bath** (campaign 120). Khlopov and Linde, Phys. Lett. B 138, 265 (1984);
  Kawasaki, Kohri and Moroi, Phys. Rev. D 71, 083502 (2005).
- **Time reflection on a bench.** Segal and others, and Moussa and others, as in row C12: the
  walk's numbers are set beside theirs in `DRIFT2_AMEND2.md` on branch `omega/drift2`.
- **The lattice chains and circuits** are tested against the referees named in "The gauge and
  tensor-network lane" and "The exact simulator" below.

## Context and close relatives

- **Wheeler**, "it from bit" (1989), and law without law (1983) (`PHILOLOGY_BACKPASS.md`;
  `conformance/omega/SELECTOR_MAP.md`, with Deutsch and Marletto, and Rovelli).
- **Three-phase power.** Tesla and Dolivo-Dobrovolsky, for three alike phases a third of a turn
  apart (`STEELMAN.md`, paper 3).
- **Three families** (`conformance/unify/THREE_FAMILIES1_STAKE.md`; the campaign is open and none
  of these is a result of ours). Schmelzer, hep-lat/0311009 (read in full); Banks, Dothan and Horn
  (1982), arXiv:1005.3593 and Catterall, arXiv:2101.01026; Krolikowski, hep-ph/0203107 and
  hep-ph/0504256; Mlodinow and Brun, arXiv:2011.05597 and arXiv:2503.05998; Ma and Rajasekaran,
  Phys. Rev. D 64, 113012 (2001), hep-ph/0106291; Altarelli and Feruglio, Nucl. Phys. B 720, 64
  (2005), hep-ph/0504165; de Medeiros Varzielas, King and Ross, Phys. Lett. B 648, 201 (2007),
  hep-ph/0607045; Harrison, Perkins and Scott (2002); Cabibbo (1978) and Wolfenstein (1978);
  Harari, Haut and Weyers (1978), from memory and not opened; Dubois-Violette and Todorov,
  arXiv:1808.08110; Boyle, arXiv:2006.16265; Furey, JHEP 10 (2014) 046, arXiv:1405.4601; Furey and
  Hughes, arXiv:2409.17948; Gresnigt, arXiv:2609.10569; Bilson-Thompson, Markopoulou and Smolin
  (2006); Wilczek and Zee (1982). Abstracts only unless said.
- **Masses from loops** (the keystone draft, candidate B5). Weinberg, "Electromagnetic and weak
  masses", Phys. Rev. Lett. 29, 388 (1972), and "Models of lepton and quark masses", Phys. Rev. D
  101, 035020 (2020), arXiv:2001.06582 (abstracts only); Georgi and Glashow, Phys. Rev. D 7, 2457
  (1973); Barr and Zee, Phys. Rev. D 15, 2652 (1977), and Phys. Rev. D 17, 1854 (1978).
- **Lattice copies as generations** (the keystone draft). Kogut and Susskind's staggered fermions;
  Banks, Dothan and Horn, "Geometric fermions", Phys. Lett. B 117, 413 (1982) (abstract only);
  Butt, Catterall, Pradhan and Toga, arXiv:2101.01026.
- **Lorentz-invariant discreteness.** Dowker, Henson and Sorkin, Mod. Phys. Lett. A 19, 1829
  (2004), gr-qc/0311055.
- **Reads at intervals.** Facchi and Pascazio, quant-ph/0101044 and quant-ph/0106026; Unruh-DeWitt
  detectors at constant velocity, arXiv:2502.20328 and arXiv:2508.20993; Golterman,
  arXiv:2406.02906, and Kronfeld, arXiv:0711.0699 (search summaries only;
  `conformance/omega/MOVING_READ1_STAKE.md`).
- The close relatives of each result are named with it in the entries below.

## People

- **Drake Stapleton** rebuilt the repository from a clean start at `4e0f4b42` on two machines of
  his own on 2 December 2026 and filed the result as issue 138: the Lean library (1,257
  declarations), the kernel's gates (32 of 32) and the engine's suites, confirmed. Two tests that
  failed on his Mac were corrected from his report (`docs/history/LINEAGE.md`).
- **The reviewers**, human and model, whose reads are filed beside each stake in the
  `*_prefreeze/` folders under `conformance/`.
- **RATCHET** and the earlier papers, and the outside review of July 2026 that found their
  defects, are in `docs/history/LINEAGE.md`.

## The searches, entry by entry

Each entry below is kept as its search wrote it, under its subject. Labels: CONVERGENT FINDING;
NEW (not found in the search named, which was not exhaustive); CLOSE RELATIVE (nearest published
work, not the same statement); NOT LIKE FOR LIKE (a different regulator or observable); UNREAD
(not opened).

### The exact simulator

*Six parallel lanes, 2026-08-27, briefed to attack our own claim. Every occupied axis is cited and pins exactly what remains. The lanes verified load-bearing claims against primary sources (arXiv PDFs, shipped source code); the rank lane's numerical verifications are banked at `conformance/srank/`.*

| claimed element | status | occupier / credit |
|---|---|---|
| Exact Z[ω] arithmetic for Clifford+T | **OCCUPIED — cite, never claim** | The ring theorem: Giles–Selinger 2013 (arXiv:1212.0506). The shipped library: Selinger's `newsynth` (`ZOmega`, bignum). **Our five-integer representation verbatim: SliQSim** (Tsai–Jiang–Jhang, DAC 2021, arXiv:2007.09304 — at tens of thousands of qubits on structured circuits). Exact algebraic DD entries: Niemann–Zulehner–Wille–Drechsler (DATE'19, TCAD'20). Exact ℤ[ζ₈] amplitudes via path sums: de Colnet et al. 2026 (arXiv:2605.29944). The scaling proof we lack: Quist–Coopmans–Laarman 2026 (arXiv:2602.17775, 2^t·poly bound) |
| Exact ring + stabilizer decomposition, together | **OCCUPIED** | **quizx** (Kissinger–van de Wetering, QST 7, 044001 (2022), arXiv:2109.01076): `Scalar4([Dyadic;4])` over D[e^{iπ/4}], with parallel branch evaluation as an implementation fact (no published parallelism/determinism claim) |
| Exact symbolic Clifford+T verification at scale | **OCCUPIED** | Amy's path sums / Feynman (arXiv:1805.06908): ~100 qubits, thousands of T — answers equivalence, not amplitudes; no machine-checked correctness of the tool itself |
| The exponent ladder (magic pricing) | **OCCUPIED, and imported** | BSS 2016 (6→7, α≤0.4679); Bravyi–Gosset 2016 (the simulator); **QPG 2021 α≤0.3963** (Quantum 5, 606 — the standing record, verified in `conformance/srank/verify_qpg.py`); Magic5FromCat (KvdW–Vilmart, TQC 2022) attains it at finite t, Apache-2.0 Rust over our ring; approximate/sampling (0.228) is a different category |
| Bit-identical shard invariance | **OCCUPIED as a property** | ReproBLAS (Demmel–Nguyen–Ahrens, TOMS 2020) states it verbatim for floats — the HARD version. For exact arithmetic it is a free corollary; we say "exactness buys it", never "we achieved it" |
| AC-merge-fold correctness argument | **OCCUPIED, textbook** | CRDTs (Shapiro–Preguiça–Baquero–Zawirski 2011), BSP (Valiant 1990), LVars (Kuper–Newton 2013/14), internal determinism (Blelloch et al. 2012) |
| poly(n) memory per branch | **OCCUPIED** | Inherent to the CH-form (BBCCGH, Quantum 3, 181 (2019)) |
| Parallel branch evaluation (single node) | **OCCUPIED** | quizx (multicore), Aer extended_stabilizer (OpenMP — see its issue #1932, a real non-reproducibility bug in exactly this path), Tsim (QuEra, GPU), SOFT (16×H800, shot-parallel), quEStab (ICS'26, multi-GPU — **UNREAD, must be read before any adjacent claim**), García 2026 (arXiv:2607.27075 — our coordinator/merge design in prose, distribution left as future work; watch it) |
| **Multi-node distributed exact branch sums, real cross-shard merge** | **THIN — contingent on reading quEStab** | Nearest art: tensor-network slice sums (Alibaba/Pan–Zhang/Sunway) — float folds, only approximately associative; pre-empt, don't ignore |
| **Corruption certificates on simulation shards** | **OPEN in quantum** | Machinery ancestry to credit: certifying algorithms (McConnell–Mehlhorn–Näher–Schweitzer, CSR 2011), ABFT (Huang–Abraham 1984), Freivalds 1979, BOINC (whose redundancy exists BECAUSE floats aren't reproducible — the thing exactness makes unnecessary). QCIVET audits a single-device pipeline, not shards |
| **Machine-checked simulator kernel** | **VACANT** | No verified Gottesman–Knill anywhere. Nearest: Pauli-algebra formalizations (Feng et al. CoqPL 2025; Lean-QEC arXiv:2605.16523 — our closest structural precedent and natural counterparty; cite prominently). VOQC/SQIR own verified TRANSFORMATIONS + extraction discipline (the gap a hostile referee probes first: we have no verified path Lean→kernel; never say "verified simulator") |
| Certificate-carrying reproducibility standard | **VACANT, standards-shaped** | Reproducibility crisis documented: 24.4% of QC papers ship code, 64.5% of that fails to run (arXiv:2607.08348). No bit-reproducible or certificate-carrying simulation standard exists. IBM+Algorithmiq (July 2026) frame "trusted quantum computation" statistically and admit conflicting classical predictions with no adjudication — the incumbent stating our problem |
| One engine WASM→cluster | **OPEN, product not research** | QuEST spans laptop→HPC (no browser); Qrack browser→GPU (no cluster); Maestro orchestrates engines rather than being one |

**What survives, exactly.** The claim is the **conjunction plus the certificates plus the theorems**:
exact amplitudes with no coefficient envelope (the CRT carrier), distributed
with a machine-checked merge law (`MergeLaw.lean` — the move no cited system
has made), two-directional corruption certificates (convictions never wrong;
misses impossible on the design window), a refusal boundary instead of
silent approximation, and kernel theorems in Lean about the tier structure.
Each ingredient has an owner; the assembly has none. Three attacks and their
pre-empts are recorded in the sweep; the three pre-publication obligations
stand: **read quEStab (DOI 10.1145/3797905.3816723), watch García
arXiv:2607.27075, cite Aer issue #1932 by number.**

**The campaigns this sweep opened.** Ranked with referees and kills in `CAMPAIGNS.md`: the QPG linear-code
exponent hunt (χ(cat₈) ≤ 5?), the IBM tracker fstate instance, the
stabilizer-fidelity multiplicativity counterexample, the 13-year 3-qubit
T-count frontier, and the verified streaming LRAT checker.

### The gauge and tensor-network lane

| claimed element | status | occupier / credit |
|---|---|---|
| Schwinger-model DMRG/MPS precision | **OCCUPIED, and it is the referee** | Byrnes et al. (PRD 66, 013002: M_V/g=0.56419(4), N≤256 — and their verdict that the Coulomb tail is "no impediment to DMRG"); Bañuls–Cichy–Jansen–Cirac (JHEP 11 (2013) 158); Buyens et al. (arXiv:1411.0020 — condensate to 7 figures); Dempsey et al. (PRR 4, 043133 — the exact mass shift); Arguello Cruz et al. (arXiv:2412.01902 — (m/g)_c to 6 digits at 3000 qubits, and the one published production-cost figure, App. C) |
| **Bit-reproducible DMRG in tensor networks** | **UNCLAIMED** | Zero determinism goals anywhere in TN (ITensor declares it out of scope, ITensors.jl #1699, with non-last-digit divergence quoted). Prior stake exists IN LATTICE QCD: QUDA `QUDA_DETERMINISTIC_REDUCE`, Kate Clark Lattice 2023; Feltor (arXiv:1807.01971) for bitwise-reproducible fluid codes — credit all three, claim TN only |
| Determinism-is-cheap (the synthesis) | **NEW — four legs independently sourced, assembly ours** | gauge invariance forces block-sparse; block-sparse gains only 1.44× from 8 BLAS threads; White's noise term and Hubig's expansion are RNG-free; the fastest published Schwinger DMRG already discards the random initial MPS for convergence. Bit-determinism costs ≲1.4× and surrenders nothing the SOTA wants |
| LGT-specific TN engine | **VACANT** | The canon ran on unnamed in-house codes, then generic ITensor. No incumbent |
| Exact-arithmetic gauge-sector bookkeeping | **VACANT (arithmetic), occupied (quantum numbers)** | Integer quantum numbers standard (Singh–Pfeifer–Vidal); nearest precedents: Rico et al. (arXiv:1312.3127, literal integer MPS matrices carrying the Gauss constraint), LSH integer charges (Raychowdhury–Stryker) |
| Free open question we'd answer in passing | — | whether a Gauss-law penalty term ill-conditions DMRG: grepped across the corpus, no coefficient ever published |

Traps staked by the lane: the 2-flavor factor-2.19 convention gap (do not
stake that rung); the M_S terminology collision (Dempsey's M_S = vector,
Bañuls's M_S = scalar); scalar errors 10–30× vector; "reproducibility" in
this community means cross-method physical agreement, not bitwise — define
our sense explicitly or be misread.

### Certified views, light cones, magic and Lean: the sweep of November 2026

*Follow-up literature sweep (2025 – Nov 2026) across light-cone quantum gravity, certified QVM views, non-Abelian LGT magic, water MBE, and Lean 4 formal verification. Statuses distinguish peer-reviewed, Lean-kernel-verified, and unverified preprints.*

| domain / claimed element | status | occupier / credit & CIRISHolon touchpoint |
|---|---|---|
| Multi-view QVM circuit dispatch (`QVM-ACUITY-2`) | **OCCUPIED for circuit dispatch (cite); core holon ontology predates** | **Timeline:** `CIRISOntology` (closure/view/rent programme) was seeded `2026-07-22` (373 commits before `2026-07-29`); **García** (`2026-07-29`, arXiv:2607.27075, *"quipu-cut"*) published 4-backend adaptive circuit dispatch (`{frame, dense, MPS, stabilizer rank}` by calibrated cost + error budget + recursive spatial cuts) 8 weeks before `QVM-ACUITY-2` froze (`2026-09-23`), and **de Colnet et al.** (May 2026, arXiv:2605.29944) published per-subtree cut-rank vs. magic pricing. García's one-pass structural scan also outperforms our `112×` cadence probe. **What survives:** `CIRISOntology` core theory (predates García), exact `Z[ω]`+CRT+`MergeLaw.lean` shard certificates, referee-free `n > 20` cross-view checks (`QVM-XCHECK-1`, PR #13), and the vacant machine-checked simulator kernel. |
| Light-cone / null-boundary quantization of gravity | **PREPRINT UNDER AUDIT (watch, do not depend on)** | Chandrasekaran (Nov 2026, arXiv:2611.34924 — vacuum 4D Lorentzian GR quantized on intersecting null cones bounding a causal diamond, yielding a type I factor / finite-dimensional local Hilbert space and one-loop log entropy; not peer-reviewed, diffeomorphism/gluing axioms under human audit). Conceptual parallel to holon boundary closure on the cosmological rung, zero engineering dependency. |
| Quantum matter backreaction on light cones | **ESTABLISHED (peer-reviewed)** | Fujita–Sasaki (*Phys. Rev. D* 2026, arXiv:2606.03671): operator-valued Shapiro delay from quantum matter smears sharp light-cone boundaries — physical boundary condition on any classical causal-cone chart. |
| Approximate stabilizer rank & error tradeoffs (`RANK-1` / `ACUITY-1`) | **OCCUPIED (peer-reviewed)** | Kalra–Sinha (*Quantum* 2026, arXiv:2503.04101): Barnes-Wall lattice lower bounds on approximate stabilizer rank of `|H⟩^⊗n` and fidelity-amplification error/rank tradeoffs; directly informs `ACUITY-1` remainder vs. rank and `RANK-1`. (Labib–Russo 2026, arXiv:2605.28586, Lean 4 verified, already recorded above.) |
| Certified Pauli propagation (next QVM view above `n > 20`) | **ACTIVE / IMPORTABLE (preprints)** | Shao–Cheng–Liu (arXiv:2510.22311 — *a priori* Top-`K` truncation bounds from Operator Stabilizer Rényi Entropy) and Xia et al. (Nov 2026, arXiv:2611.15080 — sparse Pauli propagation `ε`-equivalence up to 512 qubits). Strongest candidate for the Heisenberg-picture certified view named in `QVM_ACUITY2_PREREG.md` §5(a). |
| Magic (`M₂`) in Schwinger dynamics & non-Abelian LGT (`GF1` → `GF2`) | **EXTERNAL REFEREES (preprints)** | Grieninger–Savage–Zemlevskiy (Jan 2026, arXiv:2601.08825 — string breaking in Schwinger); Froland–Grabowska (Jun 2026, arXiv:2606.14842 — `SU(2)` LGT magic); Jha et al. (Sep 2026, arXiv:2609.28634 — `(2+1)`D `SU(2)` tensor-network magic under Gauss's law). External cross-checks before lifting `GF2`. |
| Ab initio water MBE (`atom → chemistry`, `COMPARE-0`) | **OCCUPIED / BENCHMARKS (peer-reviewed)** | 2026 *Annual Reviews* (`MB-pol`/`MB-nrg`), *PNAS* (`DP_MBpol`), *ACS* Jul 2026 electronic-structure convergence audit, and Cambridge geometry-dependent 3-/4-body induction model (physics-derived, non-fitted induction reference alongside `EMBED2`). |
| Lean 4 formal verification of quantum circuits | **EXPANDING ECOSYSTEM (Lean 4 kernel-verified)** | DeepMind & Google Quantum AI (Nov 2026, arXiv:2611.09822, `formal-quantum-computation` — open-source Lean 4 Quantum Hoare Logic library for verified quantum circuits), alongside `Lean-QEC` (arXiv:2605.16523, already cited above). Both validate Lean 4 trust gates; neither replaces a verified simulator kernel. *(Nov 2026 GRH announcements: Alpöge/Claude Lean 4 kernel-verified proof under human narrative extraction vs. Masullo's unfinished draft — no technical dependency on CIRISHolon; underscores the value of small, human-auditable Lean kernels.)* |


**What the sweep queued:**
1. **QVM next view:** Evaluate OSE-bounded **Certified Pauli Propagation** (arXiv:2510.22311 / 2611.15080) as a Heisenberg-picture view in the `n > 20` dictionary (now that `QVM-XCHECK-1`, PR #13, validates cross-view certification between Sum and MPS above `n > 20`).
2. **Fold tier (`GF2`):** Use `arXiv:2601.08825` and `arXiv:2606.14842` / `2609.28634` as external referees for non-Abelian `M₂` under Gauss's law.
3. **Lean 4 (`lean/CIRISHolon/`):** Inspect `formal-quantum-computation` (arXiv:2611.09822) and `Lean-QEC` (arXiv:2605.16523) for reusable binary-symplectic / QHL lemmas; track human peer audits of Chandrasekaran (arXiv:2611.34924) before citing it beyond this watch entry.


**The lower tiers set against outside work, 2026-11-29:**
- **Quantum Darwinism & Partial Information Decomposition (Zurek 2003, *Rev. Mod. Phys.* 75, 715; Blume-Kohout & Zurek 2006, *PRA* 73, 062310; Zurek 2009, *Nat. Phys.* 5, 181; Williams & Beer 2010, `arXiv:1004.2515`; Riedel–Zurek–Zwolak 2016) — OCCUPIED / PRIOR ART CREDITED:** The repo's standing open question ("what supplies the consumer when no human declares one?") and its `Object.lean` diagonal-closure theorem directly parallel einselection and Quantum Darwinism, where disjoint environment fragments supply multiple independent consumers and objectivity is measured by **redundancy $R_\delta$**. Splitting information into **Redundant** (shared across fragments, now implemented as `holon-closure::redundancy`), **Unique** (`holon-closure::removable::increment`), and **Synergistic / Global Remainder** (the "+1" held by no partial view) is **Partial Information Decomposition (PID)** (Williams & Beer 2010) and is credited here. Any classical extension (e.g., whether conserved densities, face fluxes, or order parameters read $R_\delta \ge 2$ on physical trajectories while the liquid H-bond network reads $R_\delta < 2$) remains an untested conjecture pending a frozen Part B pre-registration.
- **`RM(2, n) ↔ F_stab` Unification, Cubic `196` Ceiling, `91/91` Orbit Collapse & `STAB-ALIGN` Pricing (verified 2026-11-29):**
  - *Same mathematical object (full-support sector):* For any real Boolean phase state $|f\rangle = 2^{-n/2}\sum_x (-1)^{f(x)}|x\rangle$, the full-support ($k=n$) squared real stabilizer overlap is $(1 - 2\,\mathrm{nl}_2(f)/2^n)^2$ (previously noted only in a code comment in `stabfid_mult_cuda.cu`; full $F_{\text{stab}}$ also maximizes over lower-dimensional affine supports $k < n$; external literature links hypergraph-state magic to $\mathrm{nl}_2(f)$).
  - *Cubic `196` ceiling:* Brier & Langevin (2003) classified all **349** $\mathrm{GL}(9,2)$ orbits of $RM(3,9)/RM(2,9)$ and established that the covering radius of $RM(2,9)$ inside $RM(3,9)$ is **196** — so `196` is the proven ceiling for cubic 9-variable functions, and beating `196` requires degree $\ge 4$.
  - *`91/91` four-qubit orbit collapse (recomputed exactly):* Exact ANF / $\mathrm{AGL}(4,2)/RM(2,4)$ classification of the 13 four-qubit states in `stabfid_mult_cuda.cu` shows they collapse to **exactly 3 orbits** (`1` quadratic stabilizer `tt=0x178E`, `1` cubic orbit `|CCZ⟩⊗|+⟩` [5 states, stabilizer-aligned by BBCCGH $\le 3$q], and `1` quartic orbit `|CCCCZ⟩` [7 states]). Because BBCCGH Theorem 5 proves multiplicativity when **both** states are stabilizer-aligned (and trivially when one is a stabilizer state), `91/91` reduces to **2 non-trivial pairs outside BBCCGH** (`|CCCCZ⟩⊗|CCCCZ⟩` and `|CCZ⟩⊗|CCCCZ⟩`), both of which would be settled immediately by checking whether `|CCCCZ⟩` itself is stabilizer-aligned.
  - *BBCCGH (2019, `arXiv:1808.00128`) alignment & `STAB-ALIGN` kernel pricing:* BBCCGH proved all $\le 3$-qubit states are stabilizer-aligned ($\langle\psi|\Pi_{\mathcal{S}}|\psi\rangle \le 2^{k/2} F(\psi)$ for every stabilizer projector $\Pi_{\mathcal{S}}$ of rank $2^k$, where $r = n - k$ is the number of independent stabilizer generators), so our `2+2`, `3+2`, and `3+3` sweeps confirm a known theorem; open complex territory starts at `4+4 = 8q`. Exact counts of all stabilizer projectors summed over generator counts $r = 1..n$ are: `n=4: 1.50e5`, `n=5: 2.16e7`, `n=6: 7.45e9`, `n=7: 6.33e12`, `n=8: 1.33e16` (peak at $r=6$), `n=9: 6.99e19` (peak at $r=6$). Naive all-code alignment fits on 1× RTX 4090 only through **`n = 7`** (with FWHT over $2^r$ sign bits); `n = 8, 9` require proving a real/CSS-projector reduction first.
- **Sub-atomic fold (`GAUGE-3D-Z2`, `GAUGE-SU2`):** Minimal finite-volume toy exact-diagonalization cells in 3+1D $\mathbb{Z}_2$ (`9` plaquettes, no volume scaling) and non-Abelian $SU(2)$ (`2`-plaquette Wigner-$6j$ ladder; `8/3` is an input Casimir check). `GAUGE-3D-Z2` and `GAUGE-SU2` are toy cells; 3+1D $SU(3)$ (`GF2`) remains gated.

### Cosmology

*Three searches over physics terms only, run on 2026-12-02, for this section and the two after it. Papers were read as arXiv abstract pages, ar5iv text or downloaded PDFs.*

- **`n/N = tanh(3t/2N)`, `Omega_Lambda = tanh^2`, `Lambda = 3/N^2`** (`OBJECT.md`, `conformance/omega/DERIVE_N_NOTE.md`). CONVERGENT FINDING: the standard flat matter plus Lambda solution, `a(t) proportional to sinh^(2/3)(t/t_L)` (Wikipedia "Lambda-CDM model"; Carroll, Press and Turner, ARA&A 30, 499, 1992, Sec 3.1). The tanh form is two lines from it and was not found written out in any source opened. Gron, arXiv:0801.0552, is credited from its abstract; its body is UNREAD. Meaning: the curve is earned and carries no priority claim; the weight of the frame story sits on `N`, not on the curve.
- **The Friedmann relation from the Clausius relation on the horizon** (`archive/2026-12-02/OBJECT.md` line 151). CONVERGENT FINDING: Cai and Kim, hep-th/0501055, Eqs 2.11 to 2.17 (`-dE = T dS` on the apparent horizon with `S = A/4G` gives the Friedmann equation, the integration constant read as Lambda); Akbar and Cai, hep-th/0609128, Eq 23; Jacobson, gr-qc/9504004, for local Rindler horizons. Meaning: the route is the published one; the choice of cell stays the one free input.
- **Horizon entropy `pi N^2` as record capacity, `Omega_Lambda` as the filled fraction.** CLOSE RELATIVE: Cohen, Kaplan and Nelson, hep-th/9803132 (bound `S <= pi M_P^2 L^2`, `rho_Lambda ~ L^-2` when saturated); Li, hep-th/0403127; Hsu, hep-th/0403052; Bousso, hep-th/9905177; Banks, hep-th/0007146; Ahmed, Dodelson, Greene and Sorkin, astro-ph/0209274; Padmanabhan, arXiv:1206.4916 Eq 5 (nearest: expansion driven by the deficit of bulk against horizon degrees of freedom). The identification of `Omega_Lambda` with the fraction of horizon capacity already written was not found in these. Labelled NEW on this search.
- **The baryon asymmetry tied to Lambda, `N x n* = constant`** (`conformance/omega/FRAME_JOIN1_RESULTS.md`, `DERIVE_N_NOTE.md`). NEW: the dimensionless joining relation was not found. Closest: Minamizaki and Sugamoto, arXiv:0705.3682 (PLB 659, 2008), who relate `eta = 6.14e-10` to Lambda in GeV units only, a toy model with no Planck units and no `N`; Bousso, Hall and Nomura, arXiv:0902.2263, for Lambda coincidences; Mena Marugan and Carneiro, gr-qc/0111034, for large numbers and holography. The Dirac-type literature was mostly UNREAD.
- **The lightest neutrino at `2.24 meV` from the dark-energy scale** (`conformance/omega/FRAME_JOIN1_STAKE.md`, `DERIVE_N_NOTE.md`). CONVERGENT FINDING on the coincidence `m_nu ~ rho_Lambda^(1/4)`: Fardon, Nelson and Weiner, astro-ph/0309800, Eq 3.6; Peccei, hep-ph/0411137; Hung, hep-ph/0010126; closest in form, Addazi and Meluccio, arXiv:2604.26982 (2026), Eq 82, `m_nu ~ M_P/N^(1/4)` with `N` the de Sitter entropy count, about 1 meV (Eq 59). The same scaling as ours (`N^(-1/2)` in radius units). The `2.24 meV` coefficient and its use as the lightest state were not found. Our arithmetic from the search: `M_Pl/sqrt(8.49e60)` is `4.2 meV`, so the stake's `2.24 meV` carries an order-one factor of about `0.53` (the `(3/8pi)^(1/4)` in the stake).
- **Read-then-evolve against evolve-then-read, and the log-slope `c = d ln(yield) / d ln(rate)`** (`conformance/baryo/overshoot1/FRAME_COEFF.md`). CLOSE RELATIVE for decoherence setting the yield: Blanchet, Di Bari and Raffelt, hep-ph/0611337; Beneke, Garbrecht, Fidler and Herranen, arXiv:1007.4783 (continuous interpolation between the unflavoured and flavoured regimes; their only ordering statement is a timescale separation). The order effect and the log-slope were not found in the leptogenesis papers read. Outside them, the difference between the two orders of a split step is the standard first-order splitting error (Trotter 1959; Strang 1968; Blanes, Casas and Murua, arXiv:2401.01722): CONVERGENT FINDING, row C15. NEW on these searches: the log-slope form, and the excess read as matter on frames that are physical. The quantum Zeno literature outside leptogenesis was not searched.
- **Leptogenesis at `M ~ 1e16 GeV`** (`conformance/omega/FRAME_JOIN1_STAKE.md`). No source read addresses `M_1 ~ 1e16 GeV`. The lower-bound side is published: Davidson and Ibarra, hep-ph/0202239 (`M_1 >~ 1e9 GeV`); Buchmuller, Di Bari and Plumacher, hep-ph/0401240, whose neglect of `Delta L = 2` washout is stated for `M_1 << 1e14 GeV`. Owed: a targeted search of heavy-neutrino leptogenesis with `Delta L = 2` washout above `1e14 GeV` (SO(10) models). Decided by: that search, before any statement of viability at `1e16 GeV`.
- **The cell's size from the entanglement entropy of a species-counted lattice-fermion band** (`archive/2026-12-02/CAMPAIGNS.md` CELL1: `0.4343` nat per cell, `3.25` to `3.71` Planck lengths). NEW: not found. CLOSE RELATIVE for the idea: Srednicki, hep-th/9303048 (entropy per boundary cell with the cutoff at the Planck scale); Jacobson, gr-qc/9404039 (the species problem) and arXiv:1505.04753 Eq 27 (`G = 1/(4 hbar eta)`); Gioev and Klich, quant-ph/0504151; Casini and Huerta, 0905.2562 (method); Dvali and Redi, arXiv:0710.4344. Owed: confirm that the `0.4343` nat is the Dirac-cone case with an unmodified area law, not the Fermi-surface case where Gioev and Klich find a logarithm. Decided by: the entropy of the band against the cell size on the walk.

### The walk, Lorentz, the lattice chains, the frame ledger

- **The three-axis walk, `cos w = cos k1 cos k2 cos k3`** (`archive/2026-12-02/CAMPAIGNS.md` and `engine/SCAFFOLD.md`: `V = 0.157947`). CONVERGENT FINDING on the dispersion: Cedzich, Joye, Werner and Werner, arXiv:2408.02108, Eqs 5.15 to 5.17, give the same `w = arccos(cos p1 cos p2 cos p3)` and `|grad w|^2` whose zone integral is `3V`; Bialynicki-Birula, hep-th/9304070 (the Weyl walk on a cubic lattice); D'Ariano and Perinotti, arXiv:1306.1934. The same paper gives the speed bound: its Eq 5.17 writes `|grad w|^2` as one minus a positive fraction, so `|grad w| <= 1`, with the maximum at the cone points. CONVERGENT FINDING on the bound as well. Their walk (Eq 5.15) is our palindromic frame itself, up to an exchange of two axes, a reversal of the momentum and a fixed turn of the spin (row C1); they do not write it as a product of axis steps. The palindromic order `U = A B C B A` is in the splitting literature (below, "the walk's neighbours"). The number `0.157947` was not found. The spreading law is Grimmett, Janson and Scudo, quant-ph/0309135, Thm 3.
- **Lorentz violation of a fixed lattice with interactions** (`archive/2026-12-02/OBJECT.md` open item 2; `conformance/unify/LORENTZ1_RESULTS.md`). CONVERGENT FINDING on the problem and its size: Collins, Perez, Sudarsky, Urrutia and Vucetich, PRL 93, 191301 (2004), gr-qc/0403053, Eq A.2, `xi = (g^2/6pi^2)[1 + 2 int x f'(x)^2 dx]`, independent of the cutoff; Polchinski, arXiv:1106.6346, for the dispute. The result on this walk, `kappa = -3.063` (split) and `-4.690` (Cayley), is a new evaluation, not a restatement. Bounds: the supported range is `1.2e-11` (Hohensee et al., arXiv:0809.3442) down to `3e-20` (Kostelecky and Russell data tables, arXiv:0801.0287); our `c_e - c_gamma = -1.99e-2` is nine orders above the weakest and eighteen above the strongest. The earlier figures `7e-8` (Crab) and `5e-21` (electron-photon) were not found in the sources and are replaced by this range.
- **The sixteen as a five-bit word** (`conformance/omega/FRAME_SIXTEEN1_RESULTS.md`). CONVERGENT FINDING: Baez and Huerta, arXiv:0904.1556 (32 states of a generation with antiparticles as five yes/no bits: isospin up, isospin down, red, green, blue; the antiparticle is the bit-flip); Wilczek and Zee, Phys. Rev. D 25, 553 (1982) (SO(10) spinors as strings of five signs). Opened in `conformance/sources/SOURCES2.md`.
- **Charge in thirds with three orderings as colour** (`conformance/omega/COLOUR1_RESULTS.md`). CONVERGENT FINDING on the count: Harari, SLAC-PUB-2310 (1979) (`TTV, TVT, VTT` as the three colours), and Shupe, Phys. Lett. B 86, 87 (1979), independently; Bilson-Thompson, hep-ph/0503213 (the same from braided ribbons). NEW: exact thirds from the sameness of the walk's three axes, and colour as the turn of the beat with one-of-each sets unmoved at first order; six searches found no prior statement (`conformance/sources/SOURCES2.md`). Closest: D'Ariano and Perinotti, arXiv:1306.1934 (isotropic walks are Weyl walks; no charge content).
- **The Lorentz bound's coefficient** (`conformance/unify/LORENTZ2_RESULTS.md`). The walk's speed difference is `kappa-tilde_tr - (4/3) c_00^e` on its negative side: Hohensee et al., arXiv:0809.3442 (`-5.8e-12`); Altschul, arXiv:0905.4346 (`5e-15`); Duenkel, Niechciol and Risse, arXiv:2106.01012 (`-6e-21`).
- **The partner loop adds to the slowing, `kappa = -6.5584`** (`conformance/unify/LORENTZ2_RESULTS.md`). DIFFERENT REGULATOR, NOT LIKE FOR LIKE with Jain and Ralston, PLB 621, 213 (2005), hep-ph/0502106 Eqs 11 to 17: in the continuum Wess-Zumino model with a Lorentz-violating cutoff on the propagators only, the scalar loop (`-4g^2 int`) and the partner loop (`+4g^2 int`) have opposite signs and cancel the quadratic divergence, leaving `xi ~ (M/L)^2 log(M/L)` with soft breaking. Ours compares the electron with the photon inside one walk whose own dispersion is the regulator and breaks supersymmetry and Lorentz together. Groot Nibbelink and Pospelov, hep-ph/0404271, is a theorem on operator dimension for exact supersymmetry with a supersymmetric regulator, which a walk does not have. No source computes the speed shift of a superpartner loop on a lattice or walk, so the adding sign is NEW on this search. Credit for the ways out: custodial symmetry, Collins et al.; Lorentz-invariant discreteness, Dowker, Henson and Sorkin, gr-qc/0311055; supersymmetry, Jain and Ralston and Groot Nibbelink and Pospelov; running of the speeds toward each other, Anber and Donoghue, arXiv:1102.0789. Not the same observable as Collins et al.'s `xi`, so no sign comparison is made with it.
- **The lattice Schwinger mass shift `m -> m - e^2 a/8`** (`conformance/crystal/VACUUM_GAP1_RESULTS.md`). CONVERGENT FINDING: Dempsey, Klebanov, Pufu and Zan, Phys. Rev. Research 4, 043133 (2022), arXiv:2206.05308, Eq 3 (implicit in Berruto, Grignani, Semenoff and Sodano, PRD 57, 5070, 1998, hep-lat/9710066).
- **SU(2) and SU(3) Kogut-Susskind chains** (`conformance/unify/LINKS1_RESULTS.md`). Casimir scaling `sigma = (g^2/2) C_F`: RESTATEMENT of strong-coupling lore, no opened source states it verbatim; Banuls et al., PRX 7, 041046 (arXiv:1707.06434), Eq 1 and Silvi et al., arXiv:1901.04403 are the nearest, and the convention (the `3/4` is per link in `W` units) must be stated. The meson formula with coefficient `1.0188` is CONVERGENT FINDING: Smilga, arXiv:2610.08673, Eq 3.8 (first zero of `Ai'`, `1.01879`). Our referee values `3.5196`, `1.9329`, `1.1180` match Banuls et al. Table III (jmax = 3/2). SU(3) continuum meson and baryon masses and SU(2) baryon masses were not found among the papers opened (Atas et al., arXiv:2102.08920, 2207.03473; Hayata, Hidaka and Nishimura, arXiv:2311.11643: no mass table extracted): NEW on this search.
- **Adaptive resolution with a ledger of hand-overs** (`conformance/mesh/FLUID1_RESULTS.md`). CLOSE RELATIVE: Praprotnik, Delle Site and Kremer, J. Chem. Phys. 123, 224106 (2005) (force interpolation keeps Newton's third law, energy goes to a thermostat); Potestio et al., PRL 110, 108301 (2013), arXiv:1212.4749 (energy kept, momentum not, "no bookkeeping is required": the opposite trade to ours, exact momentum and bookkept energy); Ensing et al., JCTC 3, 1100 (2007), abstract only. The observer-chosen frame and the measured allocation-law crossover were not found. Heyden and Truhlar, JCTC 4, 217 (2008), is UNREAD.

### Unification

- **Two-loop supersymmetric unification with a common threshold** (`conformance/unify/RUNNING1_RESULTS.md`, `SPLIT1_RESULTS.md`). CONVERGENT FINDING: Langacker and Polonsky, hep-ph/9210235, Table 5b (`1/alpha_G = 23.28`, `alpha_s = 0.125` at `M_SUSY = M_Z`; ours `23.297`); PDG 2024 "Grand Unified Theories", Eqs 93.6, 93.9 to 93.11 (`-0.82`); the direction of the trend of `M_U` with `m_S`, Hisano, Kuwahara and Nagata, arXiv:1304.0343 (local slope `-0.32` in our table against the one-loop `-0.298`). NEW: a published table of `M_GUT` against one common `m_S` at two loops with the Yukawa terms at `tan beta = 50` was not found, so `1.044e16` at 3 TeV and the window 522 to 1724 GeV are unmatched in print.
- **The proton lifetime, `p -> e+ pi0`** (`PREDICTIONS.md` item 7: `2.31e35` yr; `conformance/unify/TRIPLET1_RESULTS.md`). CONVERGENT FINDING on the scaling `tau proportional to M_X^4/(alpha_G^2 m_p^5)` (PDG 2024, Sec 93.6). The Super-Kamiokande limit `2.4e34` yr (Takenaka et al., arXiv:2010.16098; journal reference not opened) is the current one found. Owed: re-evaluate the lifetime with the full formula of Hisano, Kobayashi and Nagata, arXiv:1204.6274, Eqs 14 to 19 and 32 (`tau = 1.16e35 (M_X/1e16 GeV)^4` yr with `A_R` near 2.9), against our bare normalisation. By the search's arithmetic our `2.31e35` yr becomes about `1.5e35` yr, `6` times the limit rather than `9.6`. Decided by: the run that states the lifetime under both normalisations. The same re-evaluation takes the `p -> K+ nu-bar` limit from the `5.9e33` yr used in `SPLIT1` and `SPECTRUM1` to the PDG 2024 `6.61e33` yr (306 kton-years), both stated.
- **Third-family Yukawa unification, `tan beta` 45 to 55, `Delta_b` 0.14 to 0.26** (`conformance/unify/SPECTRUM1_RESULTS.md`). CONVERGENT FINDING on the region and the size of the bottom correction: Hall, Rattazzi and Sarid, hep-ph/9306309; Elor, Hall, Pinner and Ruderman, arXiv:1206.5301 (the 10 to 20 percent correction at `tan beta ~ 50`, Eq 1.1). CLOSE RELATIVE for the spectrum: their third-family squarks lie below about 2.5 to 2.8 TeV (9 TeV with matching signs), and our survivors (stops 2.3 to 13.7 TeV, `mu` 2.6 to 19 TeV) lie at and beyond that edge; Blazek, Dermisek and Raby, hep-ph/0107097, find gauginos and `mu` of 100 to 500 GeV; Baer and Ferrandis, hep-ph/0106352. Owed: state our `mu` sign convention against SLHA before the words "mu > 0" are used, since Hall et al. and Elor et al. write the threshold with different signs. Decided by: that comparison.
- **Z4R, unique and ruled out in four dimensions** (`conformance/unify/RCHARGES1_RESULTS.md`; `archive/2026-12-02/STANCE.md` rows 61, 62). CONVERGENT FINDING, credited: R1 and R2 are Lee, Raby, Ratz, Ross, Schieren, Schmidt-Hoberg and Vaudrevange, arXiv:1009.0905 (the unique `Z_4^R` that commutes with SO(10)) and arXiv:1102.3595; our `N = 3` to `48` search returning only `(4,1,0)` and `(4,3,0)` agrees. R3 and R4, `0` of `1,726` two-ten textures, are a finite check of the theorem of Fallbacher, Ratz and Vaudrevange, arXiv:1109.4797 (no unbroken R symmetry in a four-dimensional unified theory with a simple group), for one texture. A published count of the `1,704` false rescues was not found. The Lean 4 formalisation arXiv:2611.20386 was seen as a search snippet only.
- **Five-dimensional orbifold unification, SO(10) to Pati-Salam, and the horizon wall's zero** (`conformance/unify/TRIPLET_C1_RESULTS.md`). CLOSE RELATIVE for the framework and the proton-decay structure: Dermisek and Mafi, hep-ph/0108139 (no dimension-five operators, enhanced dimension six); Alciati, Feruglio, Lin and Varagnolo, hep-ph/0603086 (vanishing minimal couplings of the heavy gauge bosons to matter; the published form of our zero); Nath and Fileviez Perez, hep-ph/0601023, Sec 6.4 (bulk matter gives dimension eight at best). Kim and Raby, hep-ph/0212348, reach unification with `M_c ~ 1.5e14` GeV and `M_*/M_c ~ 1e3`.
- **The tower ratio `M_s/M_c = 1.28` (`ln x = 0.2441`)** (`conformance/unify/TRIPLET_C1_RESULTS.md`). NEW: no published model with a tower this short was found. The literature needs ratios of 60 to 1000: Hall and Nomura, hep-ph/0111068, Sec 2 (about 60 levels for SU(5) at `d = 1`; the unknown ultraviolet term is suppressed against the calculable term only by `1/ln(M_s/M_c)`); Kim and Raby (`M_*/M_c = 2N`); PDG 2024 footnote 8 (a ratio near 100 is the usual maximum consistent with perturbativity). At `ln 1.28 = 0.245` the unknown threshold of order one outweighs the calculable logarithm by about 4 (the search's arithmetic). Owed: TRIPLET-C1's reading must carry that threshold term as an uncertainty and show the survivors' superpartner thresholds supply the correction, which no published model does. Decided by: a run of TRIPLET-C1 with the unknown threshold term scanned over order one.
- **Stabilizer fidelity** (`conformance/rank/STABFID_PRIOR_ART.md`). CONVERGENT FINDING: Bravyi, Browne, Calpin, Campbell, Gosset and Howard, Quantum 3, 181 (2019), arXiv:1808.00128, Eq 151, Lemma 11, Thm 5, Cor 3 and Cor 4; our four-qubit floor `0.23636` is their chain at `m = 4`, a RESTATEMENT by arithmetic. NEW: a published smallest four-qubit stabilizer fidelity was not found. Largest published fidelity computations: Hamaguchi, Hamada, Marumo and Yoshioka, arXiv:2406.16673 (Haar-random states to 9 qubits).
- **Stabilizer rank, projection and postselection monotonicity, lower bounds** (`archive/2026-12-02/CAMPAIGNS.md` section G). CONVERGENT FINDING: Bravyi, Smith and Smolin, arXiv:1506.01396, Appendix C; Qassim, Pashayan and Gosset, arXiv:2106.07740, Sec 2 (the cat-state form `chi(cat_m) >= chi(cat_{m-1})`). Best published lower bounds for copies of `|H>`: Peleg, Shpilka and Volk, arXiv:2106.03214 (`Omega(n)`); Lovitz and Steffan, arXiv:2110.07781; Labib, arXiv:2107.10551 (qudits). No direct lower bound for the cat-type states was found beyond `chi(cat_m) >= chi(T^m)/2`.

### The mirror walk, the time boundary, the cone

*Written on 2026-12-04, the day the drive was staked. None of the sources in this section was opened for it except where it says so.*

- **Antimatter as matter run backward** (`CLAUDE.md`, the straight line, step 4; the amendment to `conformance/omega/DRIFT2_STAKE.md` that stakes it, on branch `omega/drift2`). Ours: swap the two halves of each frame, read then travel in place of travel then read, and the walk that results equals the walk run backward and seen in a mirror (two of the three directions exchanged), to `1.5e-15` at the momenta a reviewer tried. It is checked in Lean (`lean/CIRISHolon/StraightLine.lean`, step 4; `Tower.lean`, `backward_is_mirror`). CONVERGENT FINDING: Stueckelberg, Helv. Phys. Acta 14, 588 (1941), and Feynman, "The Theory of Positrons", Phys. Rev. 76, 749 (1949): a positron is an electron whose world line runs backward in time. Both UNREAD here. What is ours: the statement as an exact identity of one lattice walk, with the mirror named, and its consequence that a region stepped backward holds, seen from outside, the mirror walk.
- **Reflection at a boundary in time, and none for light** (`conformance/omega/DRIFT1_STAKE.md`, amendment 1, and results part 1 on branch `omega/drift1`). Ours: a setting of the walk changed everywhere at once sends part of a matter pattern back along its path at the same momentum, the light-speed pattern along the driven direction reflects exactly nothing, and a ramp of three beats removes the reflection. CONVERGENT FINDING on the effect: Morgenthaler, "Velocity Modulation of Electromagnetic Waves", IRE Trans. Microwave Theory Tech. 6, 167 (1958), DOI 10.1109/TMTT.1958.1124533 (a wave in a medium whose properties change in time splits into a forward and a backward wave at fixed wave number, and an impedance-matched change gives no backward wave). Bibliographic record and abstract checked on 2026-12-04; the paper's text UNREAD. Seen in the laboratory, and credited: at microwave frequencies by Moussa, Xu, Yin, Galiffi, Ra'di and Alù, Nature Physics 19, 863 (2023) (abstract only); at optical frequencies by Segal and eleven others, Science (2026), DOI 10.1126/science.aek6411, arXiv:2605.15632 (arXiv v1 main text and figures read; the *Science* text and the supplement not read). The walk's numbers are set beside theirs in `DRIFT2_AMEND2.md` on branch `omega/drift2`.
- **A hard cone for a walk of finite reach, and none for a fractional hop** (`conformance/omega/DRIFT2_STAKE.md`, A1 and A2, branch `omega/drift2`). Ours: the front of the walk is exactly its hop range per frame under any on-site operation; a hop by a fraction of a cell reaches every cell of the row with weight falling as the inverse square of distance. CLOSE RELATIVE: Lieb and Robinson, Commun. Math. Phys. 28, 251 (1972) (a bound on the speed of signals in lattice systems with finite-range interactions). UNREAD. For quantum walks the strict cone is standard; a targeted search is owed.
- **A region stepped a different whole number of times per outside tick, as an exact rearrangement of one lattice** (`conformance/omega/DRIFT2_STAKE.md`, the slab arms; the echo and the frozen region in its amendment). NEW in the sense of this file: not searched. Owed: a search for position-dependent step counts and time-reversed regions in quantum walks and quantum cellular automata before any claim of novelty is made.

### The walk's neighbours, read in full

*Six of our formulas were searched verbatim (no hit on any) and then by analogy. Two papers were read in full for this section: arXiv:1802.03910 and arXiv:2506.20136. Two more, arXiv:1603.06442 and arXiv:1503.01017, were read for their dispersion relations only. A second search on 5 and 6 December read arXiv:1611.05484, arXiv:1107.4650, hep-th/9304070 and arXiv:2408.02108 Section 5. Labels as above.*

- **A walk in three directions built from one-direction steps.** CONVERGENT FINDING, credited: Bialynicki-Birula, Phys. Rev. D 49, 6920 (1994), hep-th/9304070, whose Eq 29 is the first source found for the one-pass relation `cos w = cos kx cos ky cos kz + sin kx sin ky sin kz`; Chandrashekar (arXiv:1103.2704, now read for its dispersion, Eq 13b); Mlodinow and Brun, "Discrete spacetime, quantum walks and relativistic wave equations" (arXiv:1802.03910, Phys. Rev. A 97, 042131). Their step is one pass, X then Y then Z, a whole cell each, in mutually anticommuting bases; they say the order is arbitrary. The sign of the sine term is set by chirality. The same relation is the dispersion of the Weyl walk of D'Ariano and Perinotti (arXiv:1603.06442, eq. 10; arXiv:1503.01017, eq. 7) and appears with a `px py pz / p` term in Brun and Mlodinow, Phys. Rev. D 99, 015012 (2019), Eq 17.
- **The palindrome.** Ours (`engine/crates/holon-closure/src/walk3.rs`): the frame is `A B C B A`, directions in the order 1, 2, 3, 2, 1 with half-cell steps outside, and `cos w = cos k1 cos k2 cos k3` with no sine term. CONVERGENT FINDING on the order, credited: Fillion-Gourdeau, MacLean and Laflamme, Phys. Rev. A 95, 042343 (2017), arXiv:1611.05484, Eq A1, take half steps in x, y, z mirrored about the middle as a higher-order splitting of a four-component Dirac walk; with mass and fields off it is two copies of our frame. They call its dispersion an intricate formula, do not give it, and state no speed bound. Fillion-Gourdeau, Lorin and Bandrauk, Comput. Phys. Commun. 183, 1403 (2012), arXiv:1107.4650, Eq 34, have a nested palindrome. The symmetrised product is Strang's splitting (1968). CONVERGENT FINDING on the band and its speed bound: Cedzich, Joye, Werner and Werner (arXiv:2408.02108, Eqs 5.15 to 5.17; Ann. Henri Poincaré 27, 2843 (2025)), and on the walk itself: their matrix is the palindromic frame up to a relabelling (row C1). NEW on these searches: that the palindromic order of Fillion-Gourdeau and coauthors builds the walk of Cedzich and coauthors; the offset family and its clock, `cos w = cos k1 cos k2 cos k3 - sin k1 sin k3 sin(2 d k2)`; that the bound fails at every offset other than zero (`conformance/omega/OFFSET1_RESULTS.md`); the equality set of the bound; what the three-frame beat does on this walk (changing the order of the directions from step to step is itself standard in split schemes: Strang, and Ryu, Jones and Frank, astro-ph/9505073, Sec 2.3; row C5). Not read: Dellar, Lapitski, Palpacelli and Succi, Phys. Rev. E 83, 046706 (2011) (no open copy); Lorin and Bandrauk (2011) and Suzuki (1993), cited by the 2017 paper; references 7, 11 and 46 of arXiv:2506.20136.
- **What the palindrome removes.** Mlodinow and Brun, "Bounds on QCA lattice spacing from data on Lorentz violation" (arXiv:2506.20136): a six-component walk for light, one pass X, Y, Z, free of interaction. Its speed depends on direction at first order in the cell size (their eqs. 43 to 54: no change along the axes, up to `0.385` of the small parameter between directions), and they bound the cell from gamma-ray bursts and cavities with it. That term is the sine term. Cycling the order over three steps keeps it; the palindrome removes it, and our free walk first leaves `w = k` at relative order `k^2`. So the palindrome and the beat do two jobs: the palindrome removes the first-order unevenness of a one-pass walk, and the beat makes the three directions alike in the interacting result.
- **The slowing, `(16 ln 3 - 3)/(72 pi^2) = 0.0205144`** (`docs/frame/break.html`). NEW: no source searched carries the number or the form. CLOSE RELATIVES by method, UNREAD: the one-loop renormalisation of the speed of light for anisotropic lattice quark actions (arXiv:hep-lat/0001021) and of the classical velocity in the lattice heavy-quark theory (Mandula and Ogilvie, arXiv:hep-lat/9602004). arXiv:2506.20136 has no loop calculation and neither states nor bounds this number.
- **The commutator of two frames as an AND gate** (`conformance/omega/BARRINGTON1_RESULTS.md`). CONVERGENT FINDING, as recorded there: Barrington (1989); Ablayev, Moore and Pollett (arXiv:quant-ph/0201139).
- **Return times `1, 2, 3, 4, 6` and then `8, 16, 32`.** The first five are the turn orders of the crystallographic restriction, a classical theorem. The last three are the grid's own. Not searched further.
- **Charges `(4 +- sqrt 2)/32` between reads, and one speed `sqrt(2/3)` for the patterns of period 3 and 6.** NEW in the sense of this file: no hit verbatim; nearest are exact values in `2 +- sqrt 2` for absorption in the Hadamard walk (Bach and Borisov, arXiv:0901.4349, UNREAD) and full-state revivals in higher dimensions (arXiv:1806.07032, UNREAD).

## Citations not verified

Looked up on 2026-12-07 against arXiv's index or Crossref, and found as written: every arXiv
number and DOI in rows C1 to C28b, C29, C30, C32, C33 and Williams and Beer in C35; every journal
line in rows C5 to C10, C15, C16b, C22 and C28b that the blind reports on papers 2, 3, 5 and 6
supplied; and every arXiv number under "Methods", "Bounds" and "Context" above. Written as the
record gives them and **not verified**:

- Stueckelberg (1941); Sakharov, JETP Lett. 5, 24 (1967) (original: Pis'ma Zh. Eksp. Teor. Fiz. 5,
  32; its 1991 reprint in Sov. Phys. Usp. 34, 392 resolves); Lie and Engel (1888 to 1893); Lorin
  and Bandrauk (2011) (the record gives no title); Meyer (1996); Suzuki (1993); Niven (1956); Washington (1997);
  Conway and Jones (1976); Hairer, Lubich and Wanner (the book resolves; the edition was not
  checked); Zee's textbook chapter.
- Ananthanarayan, Lazarides and Shafi; Martin and Vaughn; Nanopoulos and Weinberg; Brier and
  Langevin (2003); Tsiokos, "Six Birds" (2026); Harrison, Perkins and Scott; Cabibbo; Wolfenstein;
  Bilson-Thompson, Markopoulou and Smolin; Amelino-Camelia; Magueijo and Smolin; Jacobson, Liberati
  and Mattingly; Lazarides and Shafi (1991); Kaus and Meshkov; Tanimoto; Branco, Silva-Marcos and
  Rebelo; Koide, Z. Phys. C 45, 39; Georgi and Glashow (1973); Barr and Zee; Kogut and Susskind;
  Banks, Dothan and Horn; the correction to Myerson's table by Luk and Cheung that the blind report
  on paper 2 mentions: the record gives names, or a journal line that was not looked up.
- The PDG 2024 section and equation numbers; NuFIT 6.1; Pruttivarasin, Sanner and Dreissen; the
  second MINOS letter.
- Every citation in "The exact simulator", "The gauge and tensor-network lane" and the sweep of
  November 2026 other than those named above: verified by their own sweeps as those sections say,
  not looked up again here.

## Notes from the look-up, for the records that cite these

- arXiv:1802.03911 is titled "Detection of discrete spacetime by matter interferometry" (Brun and
  Mlodinow). Fukugita and Yanagida's title is printed "Barygenesis without grand unification".
- `conformance/unify/THREE_FAMILIES1_STAKE.md` is frozen and stays as written. Two of its citations
  are to be given rightly by its results file: arXiv:2101.01026 is Butt, Catterall, Pradhan and
  Toga, "Anomalies and symmetric mass generation for Kaehler-Dirac fermions" (the stake writes
  "Catterall"); arXiv:1005.3593 is Jourjine, "Mass Mixing, the Fourth Generation, and the Kinematic
  Higgs Mechanism", Phys. Lett. B 693, 149 (2010) (the stake cites it as a later reading of Banks,
  Dothan and Horn).
- Higuchi, Konno, Sato and Segawa is Interdiscip. Inf. Sci. 23, 75 to 86 (2017), as paper 2 has it
  (the blind report's "1 to 8" does not match Crossref). Chamizo and Santillán is published: Phys.
  Rev. A 109, 022231 (2024). Hamilton and McMaken is Phys. Scr. 98, 085306 (2023). Ryu, Jones and
  Frank is Astrophys. J. 452, 785 (1995). Antusch, Di Bari, Jones and King is Nucl. Phys. B 856,
  180 (2012). Baez and Huerta is 2010 in print (the preprint is 2009).
- Corrections to frozen stakes and banked results files are listed, file by file, in
  `conformance/ERRATA_2026-12-07.md`; those files are not edited.
- Baez and Huerta's hypercharge is twice the `Y` used in `conformance/unify/` and paper 5.
- Mlodinow and Brun's bound paper is Phys. Rev. D 112, 074513 (2025), DOI 10.1103/5w6s-jr1d, as
  paper 1 has it. arXiv:1103.2704 has one author, Chandrashekar.
- Piran and Ofengeim's journal reference, marked "to confirm" in `FRAME_ORIENT1_STAKE.md`, is
  Phys. Rev. D 109, L081501 (2024).
