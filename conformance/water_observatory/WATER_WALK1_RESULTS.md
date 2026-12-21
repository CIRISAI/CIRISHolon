# WATER-WALK-1 results: the water cube's water read as the walk's beat-step lattice Boltzmann carrier

**Headline.** On the carrier WW-B read once a beat, the lines read: mass kept to rounding (A-KEPT, `1.9786689647860456e-18` a beat), momentum at the read kept to rounding (B-KEPT, `1.3103258605112637e-13`), sound of `1.3241152365643127` cells a beat on IND and alike in every direction at long waves on IND and not on COH (D-MET, D2-COST), the weight of a walled column at `0.57142863485535711` of `g` in `-ln rho` slope, the carrier's `4/7` with the stake's wall remnant (E-MET), and a shear viscosity at the forced reader's floor, `0.91163693457420181` cells squared a beat, that is anisotropic at one read a beat (V-MET, C-ANISO `0.59730251952906688`, CH-ANISO `0.45912084670774078`), which kills the claim that WW-B computes water's viscous stress.

Written 2026-12-21 by the independent reader of the campaign, on the branch `water/walk-water-1-instrument`, not by the agent that wrote the stake or ran it. The runner reported answers and evidence; this document checks each against the frozen rules and words the result. The stake is `WATER_WALK1_PREREG.md`, frozen at `2b52f0075` (`git diff 2b52f0075 HEAD -- conformance/water_observatory/WATER_WALK1_PREREG.md` is empty). The records are under `conformance/water_observatory/water_walk1/`: `gates/` and `reads/`. The reads were taken at `b4521909d` (the instrument at that commit), after every gate read GREEN (`303695e0b`), and recorded at `714d418b7`.

## 1. The lines

Each region is the stake's `prereview` cell widened by its margin. The row is the line's row in `reads/lines.tsv`. The reader recomputed every region membership from the `prereview` block of the stake with its own script, and every ratio from `reads/transfer.tsv` (`R`, `V`, `D`, the four D2 ratios, `C2`); each reproduces the recorded quantity to the digit printed.

| line | quantity | region (edges) | answer | record row |
|---|---|---|---|---|
| A, mass audit | `1.9786689647860456e-18` a beat | MET (at most `5.773159728051137e-14`) | A-KEPT | `lines.tsv` row 8 |
| B, momentum audit | `1.3103258605112637e-13` | MET (at most `3.501554601825972e-10`) | B-KEPT | row 9 |
| V, the forced viscosity (IND) | `0.91163693457420181` | MET (`0.9116366951814209` to `0.911637174018579`) | V-MET | row 10 |
| C, isotropy of the shear viscosity (IND) | `R = 0.59730251952906688` | ANISO (`0.5973015648256836` to `0.5973034741743164`) | C-ANISO | row 11 |
| CH, the same on COH | `R = 0.45912084670774078` | ANISO (`0.45911989202568354` to `0.4591218013743164`) | CH-ANISO | row 12 |
| C2, the stress carry | `5.1142290281768448` | MATTERS (`5.114228073525683` to `5.114229982874316`) | C2-MATTERS | row 13 |
| D, sound (IND) | `1.3241152365643127` cells a beat | MET (`1.3241152206988387` to `1.3241152525011612`) | D-MET | row 14 |
| D2, sound alike in every direction, IND and COH | IND `1.0000507801423977` at `2 pi/64`, `1.0000030789042051` at `2 pi/128`; COH `1.2942251545452317` and `1.2942183591247167` | IND ALIKE, ALIKE; COH UNEVEN, UNEVEN (ALIKE `[1.000050512347, 1.000050904609]` and `[1.000002959273, 1.000003198167]`; UNEVEN `[1.294225090469, 1.294225227144]` and `[1.294218239913, 1.294218478362]`) | D2-COST | row 15 |
| E, weight (IND, walled column) | `0.57142863485535711` | MET (`0.5714285835976776` to `0.5714286862023223`) | E-MET | row 16 |

All nine answers are the answers the stake expected. The runner's report matches `lines.tsv` in every digit.

Site-beats computed per line, from `lines.tsv`: A and B `43,035,648`; V `256`; C and CH `1,098,496`; C2 `512`; D `256`; D2 `38,740,992`; E `2,097,152`. No count is zero (G7).

The quantities behind them, from `reads/transfer.tsv` and `reads/quantities.tsv`: IND's fourteen shear rates per `|k|^2` run from `0.54453591857684347` (along `(1,1,0)`, the slower polarisation) to `0.91165849929000919` (along `(1,0,0)`); COH's from `0.5571178227` (along `(1,0,1)`) to `1.2134448407` (along `(0,1,0)`); the D3Q19 control reads `R = 0.99919530233306109`. CARRY's polarisation-mean rate at `k = (2 pi/64)(1,0,0)` is `4.6623200739575381` against IND's `0.91163693457420181`. The long-wave sound of IND's seven directions runs from `1.3228022465441469` to `1.3228694186305905`; COH's from `1.1180330156633220` to `1.4469864524835343`.

## 2. What the lines read, by the carrier's definition and across arms

The stake names which lines hold by the carrier's definition (section 5). Lines A, B, V, C2, D and E hold by the carrier's definition given its shares and keeps (`sum W = 1`; `sum c W (c . S^-1 j) = j`; `51/56`, `(1 + e)/(1 - e)`, `sqrt(cs2)` and `1/cs2` with their finite-`k` terms). They read whether the instrument reproduces the derived values, and it does. They are not findings about water. Lines C, CH and D2 read across directions and arms; they are the lines that carry physical findings.

What the carrier keeps exactly: mass (A) and momentum at the read (B), to rounding, in binary64; sound at `1.3241152365643127` cells a beat on `k = (2 pi/64)(1,0,0)` (D), alike in every direction at long waves with the lattice's `k^4` term on IND (D2 IND ALIKE at both wavevectors), and not on COH, whose long-wave sound differs by `1.2942` between y and z (D2 COH UNEVEN at both). D2-COST says that taking each frame's places independently is what makes the sound alike. The weight of a column balances against the carrier's own pressure at `0.57142863485535711` of `g` (E); the stake names the force as the scene's weight applied as the impulse `-rho g` at the read, not as the walk's own (section 3g).

What the carrier does not give: an isotropic shear viscosity at one read a beat. The least shear rate on IND is `0.59730251952906688` of the greatest across the seven box wavevectors, and on COH `0.45912084670774078`; the D3Q19 control reads `0.99919530233306109` on the same instrument. The forced reader's viscosity (V) is the class's floor, keep 0, `0.91163693457420181` along an axis at `k = (2 pi/64)(1,0,0)`, against D3Q19's `0.16666663797013304`. The stress carry multiplies the shear decay by `5.1142290281768448` (C2) at that wavevector; the stake reads CARRY as kinetic at that wavevector and not hydrodynamic on the cube's grid (a gap of 32.8 % between `n = 1` and `n = 2`), so C2 is a ratio of the box's longest shear wave's decay and not of two viscosities.

At the cube's scale, by the stake's arithmetic of section 3f and not by a run: the floor is `1.592e4` m squared a second against water's `1.0e-6`; the cube's first sloshing mode has damping parameter `2 nu k^2/omega = 1.87` and a viscous layer of `27.9` cells in a depth of 32, outside Lamb's weak-damping regime. With the forced reader the cube's water on WW-B does not slosh. The mapping printed beside the lines (cell `15.625` m, beat `0.013966` s, `g = 2^-13`, sound `1480 m/s`) decides nothing.

## 3. Every branch that fired, and those that did not

Fired: A-KEPT, B-KEPT, V-MET, C-ANISO, CH-ANISO, C2-MATTERS, D-MET, D2-COST, E-MET. These are the stake's `expected` list, branch for branch.

Did not fire: A-VOID, A-LEAK, B-VOID, B-LOST, V-VOID, V-MISS, C-VOID, C-ISO, C-OTHER, CH-VOID, CH-ISO, CH-OTHER, C2-VOID, C2-NEUTRAL, C2-OTHER, D-VOID, D-MISS, D2-VOID, D2-NOCOST, D2-OTHER-C, D2-OTHER-I, E-VOID, E-MISS. D2 is the one `first_match` row: the first branch that applies is D2-COST (IND ALIKE at both wavevectors, COH UNEVEN at both).

Section 7 of the stake: A-LEAK, B-LOST, V-MISS, D-MISS and E-MISS would have said the instrument does not reproduce its carrier; C-ISO, CH-ISO, C2-NEUTRAL and D2-NOCOST would have contradicted a derivation. None fired, so nothing goes to the research lead before another read. C-ANISO and CH-ANISO fired as expected: per section 7 they kill the claim that WW-B computes water's viscous stress, and they do not reopen the laws the other lines keep. Killed on paper before any run, unchanged by the runs: the frame-step reading (3d), fourth-order isotropy with the walk's own shares (3b, 3e), and a cube water with water's viscosity under the read's class (3f, ruled).

## 4. Gates and plants

All seven gates read GREEN with their planted faults convicted (`gates/gates.tsv`). G2 reads GREEN under amendment 1 (section 5 below); G2 as written read RED (`gates/g2.tsv`), and its row is kept in `gates.tsv`.

| gate | record | verdict | plant |
|---|---|---|---|
| G1 places | `g1.tsv` | GREEN: every frame's fourteen places and shares, the 343 and 336 places, their moments, exact rationals | convicted (frame 0's middle hop of one half-cell) |
| G2 derivation | `g2_amend1.tsv` | GREEN under amendment 1: 36 rows MET | convicted (face share `3/16`; 13 values off the stake) |
| G3 bit for bit | `g3_L64.tsv`, `g3_L128.tsv` | GREEN: 177 runs on `64^3` and 112 on `128^3` EQUAL across kernel, referee and WGSL layout | all convicted: (a) fused multiply-add and (b) reversed order on `64^3` and `128^3`, (c) index modulo 64 on `128^3` (`g3_plants.tsv`) |
| G3 device check | `g3_chrome.tsv` | GREEN: 7 starts EQUAL between Node and Chrome | plant (c) convicted in Chrome |
| G4 regime | `g4.tsv` | GREEN: every occupation at or above zero; least ratio `0.99538809453385801` over the staked runs; rounding chain depth at most `354` against `512` | convicted (`2^0` start, `-0.71428571428571419`) |
| G5 control | `g5.tsv` | GREEN: D3Q19 shear `0.16666663796984460` and `0.16666663797042147` against `0.16666663797020229`, differences `3.6e-13` and `2.2e-13` | convicted (landed `0.20003211727399212`) |
| G6 reduced boxes | `g6_L64.tsv`, `g6_L128.tsv` | GREEN: 153 reduced-box runs on `64^3` and 96 on `128^3` EQUAL at every beat 0 to 16, the plain reading of "bit for bit for 16 beats"; the rest are the same box | convicted (one site one unit in the last place; DIFFERENT from beat 0) |
| G7 counts | `g7.tsv` | GREEN: no gate or line has a zero count | convicted |

Each run of the lines was made twice, the second in reversed site order: all 300 runs in `reads/runs.tsv` read EQUAL. The kernel's pages read `2049` before and after.

The plants of the lines each landed in the region its row requires (`reads/plants.tsv`, all 13 LANDED; recomputed against the `prereview` regions by the reader):

| plant | line | landed | required |
|---|---|---|---|
| P-A | A | `9.3132257461547852e-10` | `[1e-11, 1e-8]` |
| P-B | B | `0.66666666666670737` | `[0.5, 0.9]` |
| P-V | V | `4.6623200739575381` | `[4, 5]` |
| P-C | C | `0.99919530233306109` | ISO |
| P-CH | CH | `0.99919530233306109` | ISO |
| P-C2 | C2 | `0.99999999999991718` | NEUTRAL |
| P-D | D | `1.1307080444109594` | `[1, 1.25]` |
| P-D2I1, P-D2I2 | D2 | `1.2942251545452317`, `1.2942183591247167` | UNEVEN at `2 pi/64`, `2 pi/128` |
| P-D2C1, P-D2C2 | D2 | `1.0000507801423977`, `1.0000030789042051` | ALIKE at `2 pi/64`, `2 pi/128` |
| P-E1 | E | `1.1428572752711481` | `[1, 1.3]` |
| P-E2 | E | `0.80000021646777608` | `[0.7, 0.9]` |

## 5. Amendment 1 and its ruling

Gate G2 read RED as the stake wrote its criterion (`gates/g2.tsv`, commit `7d8c8e1e8`). The independent derivation, written from section 4 alone, differed from the stake in these rows: line D2's law coefficients (IND `A` by `4.64e-6`, `B` by `5.02e-3`; COH `A'` by `4.45e-7`, `B'` by `5.33e-4`) and IND's law value at `2 pi/64` by `4.04e-9`; the column's slowest decay by `1.09e-9`; and two values the stake prints with too few digits for `1e-9` (the frame-step growth `1.026634`, `2.26e-7` off; CARRY's condition number `1.31`, `8.1e-4` off). Each of the four independent law values lies inside the stake's cell for line D2.

`WATER_WALK1_AMEND1.md` changes G2's criterion and nothing else: values printed to nine or more decimals compare within `1e-9`; values printed with fewer decimals compare to their printed digits; line D2's law is compared by its value at each staked wavevector lying in the staked cell, with the coefficients printed and not graded; the column's decay is compared on the force-free map. No line, rule, answer, region, cell, margin, plant or other gate changed. The independent read of the amendment (`WATER_WALK1_AMEND1_READ.md`, `0579bf1dc`) returned ACCEPT. The research lead accepted the amendment on 2026-12-21 (`cf84fa3da`). G2 was rerun with the same binary and outputs and read GREEN (`303695e0b`), before any staked read.

No other amendment exists: the directory holds `WATER_WALK1_AMEND1.md` and no other `WATER_WALK1_AMEND*` file. The stake file is byte-identical to the freeze.

## 6. What the campaign does not claim

From section 13 of the stake: that WW-B is the coherent walk (it is the walk's travel and read on occupations); that the walk takes its frames' places independently (IND is a reading; COH keeps the coherence, and D2 measures the difference); that WW-B computes water's viscous stress (C and CH read otherwise); anything a set holds beyond one walker (the convective term, the shared-against-private read, the three-occupant parity); the free surface, sloshing and its period; turbulence; ice, clouds, rain and the mW molecular level; that the weight of line E is the walk's (the force is the scene's, owed as the walk's); any physical unit beyond the printed mapping; that any number here is proved in Lean (each is computed); that WW-B is better or worse than the generic solver (no head-to-head); anything about the 256 by 256 shallow-water solver of `km_world.rs`; that the central-limit route gives isotropy at any finite `N` the cube can hold.

Also, from the records: line B audits binary64 and reads nothing about readers. Every line reads the linear response at small amplitude (`a = 2^-10`), in lattice units, on periodic boxes and on one walled column; the carrier holds no reader bit and no coherence at the beat's boundary.

## 7. Owed

Each is a run of WATER-WALK-2, named once.

- Reading every `N` beats for an isotropic viscosity: the central-limit route of section 3e, whose face-diagonal ratio the stake derives as `0.598` at `N = 1`, `0.795` at 2, `0.896` at 4, `0.948` at 8.
- What sets `N` and the viscosity.
- The force: the walk's own body force (section 3g).
- The free surface and the first sloshing mode, with the finite-depth law.
- Walls on all sides.
- The convective term, on the quadratic equilibrium.
- The shared-against-private read, on a carrier with a reader bit per site.
- The three-occupant parity.

## 8. Credits

Arriving at lattice Boltzmann from the walk is a convergent finding, credited by name as the stake gives them (section 12; each DOI checked on Crossref on 2026-12-20 by the stake's author):

- Frisch, Hasslacher and Pomeau, Phys. Rev. Lett. 56, 1505 (1986), doi:10.1103/PhysRevLett.56.1505, the lattice gas and its fourth-order isotropy; Wolfram, J. Stat. Phys. 45, 471 (1986), doi:10.1007/BF01021083, the tensor conditions; Hardy, Pomeau and de Pazzis, J. Math. Phys. 14, 1746 (1973), doi:10.1063/1.1666248, the square lattice's anisotropy, the position the walk's shares are in; d'Humières, Lallemand and Frisch, Europhys. Lett. 2, 291 (1986), doi:10.1209/0295-5075/2/4/006, three-dimensional isotropy from four.
- McNamara and Zanetti, Phys. Rev. Lett. 61, 2332 (1988), doi:10.1103/PhysRevLett.61.2332; Higuera and Jiménez, Europhys. Lett. 9, 663 (1989), doi:10.1209/0295-5075/9/7/009: lattice Boltzmann. Qian, d'Humières and Lallemand, Europhys. Lett. 17, 479 (1992), doi:10.1209/0295-5075/17/6/001: the relaxation on D3Q15 and D3Q19, the control of G5. Bhatnagar, Gross and Krook, Phys. Rev. 94, 511 (1954), doi:10.1103/PhysRev.94.511: the relaxation `Read.read_mixture` has the form of. Chapman and Cowling, The Mathematical Theory of Non-uniform Gases (Cambridge University Press, 1939; second edition 1952), chapter 7: the expansion of 3e. Latt and Chopard, Math. Comput. Simul. 72, 165 (2006), doi:10.1016/j.matcom.2006.05.017: the regularized carry of CARRY.
- He and Luo, Phys. Rev. E 56, 6811 (1997), doi:10.1103/PhysRevE.56.6811; Shan, Yuan and Chen, J. Fluid Mech. 550, 413 (2006), doi:10.1017/S0022112005008153: lattice weights as a quadrature of the Maxwellian, the central-limit route of 3e.
- Succi and Benzi, Physica D 69, 327 (1993), doi:10.1016/0167-2789(93)90096-J; Succi, Fillion-Gourdeau and Palpacelli, EPJ Quantum Technology 2, 12 (2015), doi:10.1140/epjqt/s40507-015-0025-1; Yepez, Phys. Rev. E 63, 046702 (2001), doi:10.1103/PhysRevE.63.046702; Meyer, J. Stat. Phys. 85, 551 (1996), doi:10.1007/BF02199356; Bialynicki-Birula, Phys. Rev. D 49, 6920 (1994), doi:10.1103/PhysRevD.49.6920; Cedzich, Joye, Werner and Werner (the walk itself, row C1 of `PRIOR_ART.md`); Dellar, Lapitski, Palpacelli and Succi, Phys. Rev. E 83, 046706 (2011), doi:10.1103/PhysRevE.83.046706 (its reading is owed by campaign 114).
- Madelung, Z. Phys. 40, 322 (1927), doi:10.1007/BF01400372: one walker's wave as a fluid, inviscid.
- Rau, Phys. Rev. 129, 1880 (1963), doi:10.1103/PhysRev.129.1880; Scarani, Ziman, Štelmachovič, Gisin and Bužek, Phys. Rev. Lett. 88, 097905 (2002), doi:10.1103/PhysRevLett.88.097905: the fresh reader as a collision model.
- Avron, Seiler and Zograf, Phys. Rev. Lett. 75, 697 (1995), doi:10.1103/PhysRevLett.75.697; Avron, J. Stat. Phys. 92, 543 (1998), doi:10.1023/A:1023084404080; Braginskii, in Reviews of Plasma Physics, vol. 1 (Consultants Bureau, 1965), p. 205: odd viscosity.
- Airy, "Tides and Waves", Encyclopaedia Metropolitana, Mixed Sciences vol. 3 (1845), pp. 241-396; Lamb, Hydrodynamics, sixth edition (1932), Art. 228 and Art. 348: waves at finite depth and their weak viscous damping (3f).
- Named for WATER-WALK-2, not used here: Guo, Zheng and Shi, Phys. Rev. E 65, 046308 (2002), doi:10.1103/PhysRevE.65.046308 (forcing); Körner, Thies, Hofmann, Thürey and Rüde, J. Stat. Phys. 121, 179 (2005), doi:10.1007/s10955-005-8879-8 (the free surface); Appert and Zaleski, Phys. Rev. Lett. 64, 1 (1990), doi:10.1103/PhysRevLett.64.1, and Rothman and Keller, J. Stat. Phys. 52, 1119 (1988), doi:10.1007/BF01019743 (as the mesh tier credits them); Salmon, J. Mar. Res. 57, 503 (1999), doi:10.1357/002224099764805174, and Zhou, Lattice Boltzmann Methods for Shallow Water Flows (Springer, 2004), doi:10.1007/978-3-662-08276-8 (shallow water on a lattice).
