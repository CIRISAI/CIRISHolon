# LANDING-4: the proposed changes to the root documents, before and after

Prepared on `land/paid-debts-4`, 2026-12-15. Nothing here is applied. Each block quotes the text as it stands on the branch (before) and the text proposed (after), one block per place; each before occurs exactly once in its file. No block changes a cell's word or the score line.

## Applied, 2026-12-15

On `land/paid-debts-4`, on the research lead's standing ruling of 2026-12-14 as the lead session brought it:

- Applied: 1.1 (both places), 1.2, 1.3 (floors 1 and 2), 1.4 (both places), 1.5 (both places), 1.6 (both places); 2.1;
  2.2's two mixing blocks in `STEELMAN.md` and its `CLAUDE.md` block; 2.3; 2.4 (both places); 2.5; the chain's two
  count lines.
- Not applied: 2.2's Higgs block (`125.13 +- 2.19` GeV at the finite boundary with `B = -M` held, `M = 4811` GeV). It waits
  on the research lead's ruling on whether the soft-terms ruling reaches `B`.

The blocks below stand as written.

## Group 1: what the record now supports more strongly

### 1.1 Antiparticles: the walk's own CPT at every wave number

**`STEELMAN.md`**, the fair table, "antiparticles".

Before:
> derived (the frame read backward; the step order forced by CPT, proved in Lean and run to `1.6e-9`)

After:
> derived (the frame read backward; the step order forced by CPT, proved in Lean and run to `1.6e-9`; the walk's own CPT map at every wave number keeps the travel and every read, colour's included, so the premise is discharged by the walk itself (`WalkCPT.cpt_travel`, `WalkCPT.cpt_read`); conjugation alone keeps only the axes in the real plane (`WalkCPT.spin_only_obstruction`))

### 1.1 Antiparticles: the walk's own CPT at every wave number

**`CLAUDE.md`**, the maximal, "Derived, on the record".

Before:
> antiparticles, the step order forced by CPT;

After:
> antiparticles, the step order forced by CPT, the walk's own CPT map keeping the travel and every read at every wave number (`WalkCPT.lean`);

### 1.2 The gauge group linked in the chain

**`STEELMAN.md`**, the fair table, "gauge group".

Before:
> derived (selected: 4 of 132; proved in Lean, `GaugeGroup.lean`)

After:
> derived (selected: 4 of 132; proved in Lean, `GaugeGroup.lean`, and linked in the chain, `EndToEndGroup.link_gauge_group`)

### 1.3 The cube walk at floors 1 and 2

**`STEELMAN.md`**, the tower, floor 1.

Before:
> by hand, exact arithmetic and Lean (`StraightLine.lean` steps 1, 7, 8; `OffsetWalk.lean`) |

After:
> by hand, exact arithmetic and Lean (`StraightLine.lean` steps 1, 7, 8; `OffsetWalk.lean`; the frame on the cube and the step two ways onto the octahedron, forced by the walk's own steps and proved in Lean, `CubeWalk.lean`, a convergent finding with Foster and Jacobson's spin on a checkerboard, credited from its abstract, introduction and excerpts) |

### 1.3 The cube walk at floors 1 and 2

**`STEELMAN.md`**, the tower, floor 2.

Before:
> | 3, The beat and the thirds | exact arithmetic and Lean (steps 3, 9), read on the walk |

After:
> | 3, The beat and the thirds | exact arithmetic and Lean (steps 3, 9; the beat as three cells, the front's eighth and the odd count of eighths, `CubeWalk.lean`), read on the walk |

### 1.4 The second light scale in closed form

**`STEELMAN.md`**, the fair table, "other fermion masses, quark mixing, Higgs".

Before:
> owed: the turn that sets the families' scale, the second light scale (TURN-ONE-1, campaign 131),

After:
> the second light scale in closed form: a turn on one direction on the mirror modes gives three even light levels at fourth order in the ratios `0.064813 : 0.52621 : 1` (`TurnBreak.quadratic_ladder_var`); owed: the turn that sets the families' scale and the read of those ratios (TURN-ONE-2, campaign 131),

### 1.4 The second light scale in closed form

**`CLAUDE.md`**, the maximal, "In part".

Before:
> the second light scale is 131's, the read's change at the join 135's,

After:
> the second light scale in closed form, three even levels in the ratios `0.064813 : 0.52621 : 1`, `TurnBreak.lean`, its read TURN-ONE-2's, 131; the read's change at the join 135's,

### 1.5 The partner's placement forced by the symmetry itself

**`STEELMAN.md`**, the fair table, "one top speed".

Before:
> at the one placement of the partner's coupling the record forces (`PartnerYukawa.lean`; run on a host)

After:
> at the one placement of the partner's coupling the record forces, the one the walk's supercharge requires (`PartnerYukawa.lean`, `OneSpeed.exchange_forces_27`; run on a host)

### 1.5 The partner's placement forced by the symmetry itself

**`STEELMAN.md`**, "What the locks give", "The partners".

Before:
> factor `27`, forced by the record and derived (`PartnerYukawa.lean`, `forced`; `PARTNER_YUKAWA_FORMS.md`)

After:
> factor `27`, forced by the record and derived, and forced again by the walk's supercharge, which makes the partner loop the gauge loop with its two lines exchanged exactly at that factor (`PartnerYukawa.lean`; `OneSpeed.exchange_forces_27`; `PARTNER_YUKAWA_FORMS.md`)

### 1.6 The weak read that gives the table with one added term

**`STEELMAN.md`**, the fair table, "neutrino mass values".

Before:
> the three masses `2.24`, `8.96`, `50.17` meV follow from the rule and the lightest once the weak read is paid;

After:
> the weak read off the corners derived up to one term: any read blind to the read's direction gives both members of the third orbit one bit (`NuWeakRead.no_blind_read`), and the beat's parity read against moving with the read is the corners' bit at every corner and reads exactly the rows of `2.24`, `8.96`, `50.17` meV, the lightest fixing the term's sign (`NuWeakRead.weakRead_corner`, `weakRead_table`, `against_loses_lightest`);

### 1.6 The weak read that gives the table with one added term

**`CLAUDE.md`**, the maximal, "In part".

Before:
> the weak read of the rule's rows off the corners is 118's

After:
> the weak read off the corners derived up to one term, the beat's parity read against moving with the read, which gives exactly the table, `NuWeakRead.weakRead_table`; that term from the walk is 118's

## Group 2: results against, each with its number and regime, and its owed run

### 2.1 The gauge couplings: the matching from the act, and the run at that coupling

**`STEELMAN.md`**, the fair table, "gauge couplings".

Before:
> owed: the breaking of `Z_4^R`, its scale and the split spectrum (campaigns 87, 88, 136) |

After:
> the matching between the cell's coupling and the run's, derived from the act, is `Delta(1/alpha_U) = -8/pi` at `M*` (`CarrierResponse.lean`), and at `1/alpha_U = 22.586` the run finds no partner scale: `1/alpha_em(M_Z)` falls short by `6.34` to `9.22` (SPLIT-SPECTRUM-2, line E-D); owed: what the cell's `8 pi` is a coupling of, the breaking of `Z_4^R`, its scale and the split spectrum (campaigns 87, 88, 136) |

### 2.2 Other masses: the mixing derived zero on every read the record holds; the Higgs with SPLIT-SPECTRUM-2's line H

**`STEELMAN.md`**, the fair table, "other fermion masses, quark mixing, Higgs" (the mixing).

Before:
> the mixing zero at a steady read, the up and down words taking one form (`LightFamilies.word_blind_mixing_diagonal`);

After:
> the mixing derived exactly zero on every read the record holds and every change of its axis, strength and place (`MixingAxis.common_mass_states`, `LightFamilies.word_blind_mixing_diagonal`), a convergent finding with Low and Volkas and with Adler;

### 2.2 Other masses: the mixing derived zero on every read the record holds; the Higgs with SPLIT-SPECTRUM-2's line H

**`STEELMAN.md`**, the same cell (the mixing's owed clause).

Before:
> the read's change at the join with its three statements, its first-order rate, its identity with the change the words see, and its operator form (campaign 135) |

After:
> a change of the read from one beat to the next that breaks the copies' turn, whose size sets `V_us` (campaign 135) |

### 2.2 Other masses: the mixing derived zero on every read the record holds; the Higgs with SPLIT-SPECTRUM-2's line H

**`STEELMAN.md`**, the same cell (the Higgs).

Before:
> 772 of them within the calculation's error of the measured `125.25` (HIGGS-2);

After:
> 772 of them within the calculation's error of the measured `125.25` (HIGGS-2); `125.13 +- 2.19` GeV at the finite boundary with `B = -M` held, where electroweak breaking puts its scale at `M = 4811` GeV (SPLIT-SPECTRUM-2, line H);

### 2.2 Other masses: the mixing derived zero on every read the record holds; the Higgs with SPLIT-SPECTRUM-2's line H

**`CLAUDE.md`**, the maximal, "In part".

Before:
> the mixing zero at a steady read;

After:
> the mixing derived zero on every read the record holds, `MixingAxis.lean`, its owed a change of the read from one beat to the next that breaks the copies' turn, 135's;

### 2.3 The neutrino values' owed clause

**`STEELMAN.md`**, the fair table, "neutrino mass values".

Before:
> owed: the weak read of the rule's rows off the corners, and that the row at `12 - 6 sqrt 3` is not a light weak-read state; what sets the third pattern with the read (NU-PASS-2 does not select the member); and the link `m1 = rho_Lambda^(1/4)` (all 118)

After:
> owed: the direction term from the walk, the beat's turn about the read's axis; the rest row's edge convention; the link's form `m1^4 = 3/(8 pi N^2)` (all 118); and tan beta (136)

### 2.4 One top speed: one price at isolated strengths

**`STEELMAN.md`**, the fair table, "one top speed".

Before:
> owed: HAND-8's read of the difference on the compounded carrier (campaign 44) |

After:
> with all four loops light's price and the electron's are one only at isolated strengths of the read, not as an identity (`OneSpeed.log_not_identity`); owed: the sign of the difference at full strength, line D of PARTNER-SPEED-1, and HAND-8's read of the difference on the compounded carrier (campaign 44) |

### 2.4 One top speed: one price at isolated strengths

**`CLAUDE.md`**, the maximal, "In part".

Before:
> HAND-8 reads the difference on the compounded carrier, 44)

After:
> with the partners in, one price only at isolated strengths, `OneSpeed.log_not_identity`; PARTNER-SPEED-1's line D reads the sign at full strength and HAND-8 the difference on the compounded carrier, 44)

### 2.5 The early universe: the owed clause stands

**`STEELMAN.md`**, the fair table, "the early universe and its ripples".

Before:
> HAND-8 reads where that strength is on the compounded carrier (campaigns 117, 44, 133) |

After:
> a speed mismatch does not move the read's strength, since a read keeps `cos 2 theta` of every state whatever it carries (`Read.read_across`; `ONE_SPEED_NOTE.md`), and with the partners in one price belongs to one strength (`OneSpeed.log_not_identity`); HAND-8 reads where that strength is on the compounded carrier (campaigns 117, 44, 133) |

## Following the record: the chain's counts

These carry no word and no claim; they are the ledger's numbers as `END_TO_END.md` states them on `lean/end-to-end-4`
(`98d0bb9e`). Shown here because the batch applies no change to a root document's text without the research lead's word.

### The chain's ledger in "The owed edges"

**`STEELMAN.md`**, "The owed edges", the chain's paragraph (each quote below runs across a line break in the file).

Before:
> `EndToEnd.lean`, 124 theorems, zero errors. The theorems it uses carry 99 named hypotheses: 35 discharged by the chain

After:
> `EndToEnd.lean`, 125 theorems, zero errors. The theorems it uses carry 104 named hypotheses: 36 discharged by the chain

Before:
> 39 premises of theorems the chain states for every value; 1 decided over data a host wrote (run);

After:
> 42 premises of theorems the chain states for every value; 1 decided over data a host wrote (run); 1 a record;
