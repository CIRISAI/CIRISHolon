# The plan by tier

The earlier text of this file is kept unchanged in `archive/2026-12-02/GANTT2.md`. Citations of
it by line number refer to that copy.

`GANTT.md` is the build graph, `GANTT3.md` is where the programme stands, and this file is the
plan by tier: what each tier of the zoom ladder has, what production of the closure grammar it
carries, and what is owed next. Every tier is asked the same four questions (what is closed,
what the ledger carries between closures, what production rewrites a closure, what runs the
tier's dynamics), and a tier's row is complete when all four have a record or a named fence. A
node with no receipt-gate is a wish; there are no timelines; size is compute × scope. Record
names without a directory are files under `conformance/`.

## The vocabulary this plan is written in

| | plain name | physics name | kind | rate | what it does between two closed wholes |
|---|---|---|---|---|---|
| 1 | presence | field | Circumstances | R⁻¹ | what a whole simply is to others at a distance |
| 2 | accommodation | induction | Structure | R⁻⁴ | how each reshapes to make room for the other |
| 3 | attunement | pair dispersion | Process | R⁻⁶ | two flickering in step |
| 4 | concert | three-body dispersion | Rules | R⁻⁹ | what three do that no pair does |
| 5 | refusal | exchange | Identity (hard edge) | e^{−br} | this space is taken |
| 6 | sharing | charge transfer | Identity (soft edge) | e^{−cr} | electrons lent while both stay whole |

The closure grammar (Backpass V; the compiler-for-matter): terminals are atoms; a
**production** rewrites closures when their ledger satisfies a condition, and the merged form
is real when the dynamics never splits it (`Core/Closure.lean`) and its binding pays its rent
(`Core/Maintenance.lean`). Three productions are in play: **unit** (atoms → a molecule; the
closure reading), **bond** (two units → a pair; the seam ledger's condition), **rewrite** (a
unit changes composition; the identity boundary crossed). A tier's phase is the grammar's
fixed point: a spanning bond graph is a liquid.
## The ladder, bottom to top

### The fold below the atom (hadron; the tier below the neutron)

Closed on the colour-singlet closure: Gauss's law is the seam, the tier closes on an exact
conservation fibre (colour), and the far field is free by the mass gap (`OBJECT.md`, "The fold
below the atom"). The crystal is banked in 1+1D: `M_V/g = 0.553116` against `1/√π` to 2 %
(`crystal/SCHWINGER3_RESULTS.md`); the residual between screened pairs decays at the banked
meson mass, the rate at the gap to 0.6 % (`SCHWINGER4_RESULTS.md`); the magic density is
extensive at every coupling (`GF1_RESULTS.md`); the chain's "massless" gap excess is its hidden
mass (`VACUUM_GAP1_RESULTS.md`, four hits); SU(2) and SU(3) links confine with Casimir scaling
on the same chain (`unify/LINKS1_RESULTS.md`). The hadron box is GATED: its 1+1D rehearsal met
the exact colour-lane referee on all six `N = 8` sectors (`crystal/GF2A_QCD2_RESULTS.md`), the
dynamics run on the k-lane determinant solver and the labelled MPS arm, and no hadron is
computed. Owed: the meson masses past `x = 16` (campaigns 29 and 37), then GF2 proper (general
local dimension and the 3D finite-group box, staggered quarks; the referees p, n, π and the
deuteron).

### Leptons (beside the fold, not below it)

The electron enters at the atom tier as a given constituent, elementary the way a quark is:
`OBJECT.md` and `TIERS.md` say "the lepton is an input to QED, not an emergent object". No
ledger, production or dynamics is measured for it; the one named obstacle is the chiral wall
(Nielsen–Ninomiya), and the walk's node finder reads `2³` doublers with zero net chirality
(`unify/GENERATIONS1_RESULTS.md`). The pricing note is `LEPTON_LADDER.md`: two questions priced
apart (the atom tier's vector-like electron needs no chiral route; the weak interaction's does)
and six routes with their orbitals-per-site cost and kill. Owed: R6's prereg (the axial
anomaly's coefficient on SCHWINGER-3's ladder) and the electron's place in the closure grammar.

### Nucleus

DECLARED: `Z`, `N`, mass, spin and charge radius are inputs. The nuclear binding readout is a
semi-empirical formula with an ad hoc shell term (`nuclear/nuc0.py`,
`engine/crates/holon-render/src/nucleus.rs`), a proxy; no shell structure is derived. In the
scaffold kernel the nucleus runs on a DECLARED table of ten measured rows: carbon-12 binds at
`92.1617` MeV, a frame asking for the inside is refused, gates 7 of 7
(`engine/kernel/S3_RESULTS.md`). Owed: the declared-to-derived swap, the hadron, the
two-nucleon law and the shells, on the machinery of GF2's tables.

### Atom

Closed on exact full-configuration-interaction cores with a derived force law (charges, walls,
contacts, charge transfer as a table); the higher many-body terms are priced at the seam. The
bare many-body expansion does not terminate (24 of 24 over bound) and the seam is the answer:
three-body dispersion is harvested to `10⁻¹²` (`water_observatory/EMBED2_RESULTS.md`), and
charge transfer is the sixth channel (`CT1_RESULTS.md` to `CT3_RESULTS.md`). The law reads
`2.10` mHa RMS against the exact answer of its own minimal-basis Hamiltonian, in sample; MB-pol
stands `7.06` mHa from that answer (`COMPARE0_RESULTS.md`). The vacuum-to-chemistry tower is
measured (`atomworld/SATURATION1_RESULTS.md` to `SATURATION3_RESULTS.md`,
`ELEMENTS3_RESULTS.md`). In the scaffold, S4 holds ACUITY-B's scene to the bit against its
referee (974,848 pairs fine, 3,153,920 skipped, 56 transitions, `work.acuity +8.048375e-3` Ha;
gates 8 of 8, plants 15 of 15; `engine/kernel/S4_RESULTS.md`). Owed: the first declared-to-derived
swap, the couplings table.

### Molecular

CERTIFIED: the water unit is a closed view, an oxygen and the two hydrogens its O–H curve holds
lowest, closing for `893.8` fs against a window of `834` fs with 0 of 111 controls
(`water_observatory/CENSUS_RESULTS.md`), and held in the liquid at 128 units over 100,000
frames. The ledger between units is read on the dimer: presence, refusal, sharing (88 % of the
remainder, following the acceptor's plane normal), with accommodation and attunement folded or
reading zero at this basis and concert priced and refused. The dimer holds its bond 55 % of
frames at 293 K and 100 % at 150 K. The rewrite production meets the identity boundary: OH⁻ is
unbound at this basis. The molecule is two decoupled closed sectors, and the object is the
rigid unit (`MOLSEARCH1_RESULTS.md`; the vibrations cost `0.325 ± 0.099 kT` per water at the
handoff, `replace0/README.md`). Owed: ION-1, the cation half of the rewrite (H₃O⁺ as a unit,
the seam H₃O⁺·H₂O, the hop production under the rent clause; kills: the shared-proton geometry
against Zundel and Eigen, the excess proton's diffusion against experiment); a basis lane with
virtual p on hydrogen and a diffuse function on oxygen, so that attunement reads and OH⁻
binds; orientation on a walk for the dipole sector.

### H-bond network

A closed sector of the molecular tier that the fluid does not carry (increment to the momentum
law exactly `0` on three walks; memory `~350` fs), not a level (`TIERS.md` §1). The liquid of
derived constants lands in its bands on three seeds: first O–O peak `2.778` Å, `3.375` bonds
per molecule against `3.5`, the network spanning in every sampled frame
(`water_observatory/LIQUID2_RESULTS.md`). It is a liquid: `D = 6.5 × 10⁻¹⁰` m²/s at 312–317 K,
Arrhenius with `19` kJ/mol to 526 K (`TSCAN1_RESULTS.md`). Owed: a freezing target, an
equilibrated freezing or crystallisation gate on a validated carrier (`FREEZE1_RESULTS.md` is an
instantaneous quench of 300 ps).

### Fluid element

The conserved densities with fluxes on the faces: density in cells, momentum read within
`0.25 Å`, in the engine as `holon-lens::staggered` with the removability gate reproducing every
banked number (`replace1/REPLACE1_RESULTS.md`); window `(0.0033, 0.039)`. Driven, the cell
chart leaks and the staggered chart carries the leak, defect `0.735` to `0.164`
(`water_observatory/RESPONSE1_RESULTS.md`, `RESPONSE1_AMENDMENT_5.md`); the driven shear rent
`η = 4.4 × 10⁻⁴` Pa s equals the equilibrium read. A coarse rigid operator is 14.6× cheaper per
picosecond (`replace0/README.md`). The lattice-gas carrier reads no single-species law that
carries the liquid's two coefficients (`FLUID1_RESULTS.md`: Sc `0.108 → 0.20` against water's
435), and the route that carries the tier is molecular. Owed: the fine-model seeds, a fine
number inside the rigid three-seed range; where the hydrodynamic view opens (SEAM-NS-0).

### The edge

A holon is an object with a defined edge in space at a time, a resolution, a frame and a
relation; holons of one type merge as readily as they part; and the price of a scene is its
interaction count, not its molecule count. EDGE-0 reads coexistence of two densities on the
lattice-gas carrier and no edge: the scenes evaporate in 100 steps (`EDGE0_RESULTS.md`), and
the next cohesion is an attraction, Appert–Zaleski's non-local momentum exchange, priced before
EDGE-0 is repeated. The molecular water of the cube (`engine/crates/holon-render/src/mw_water.rs`)
gives density `0.9985` g/cm³ against `0.997` and a cohesive energy of `10.05` kcal/mol, with a
surface-tension sphere at zero gravity. Owed: EDGE-1 (coalescence at contact, breakup at a
critical Weber number against Hinze's, detailed balance of the size distribution), EDGE-2 (the
edge at a resolution and a frame), ACUITY-0 (the price independent of the molecule count at
fixed holon count), a direct-coexistence melting record, and the 24-velocity three-dimensional
lattice carrier.

### The cube (1 km)

FENCED by name; it goes live as the rungs beneath it certify. The fine shallow-water solver
passes three outside referees (standing-wave period to `0.0014 %`, the Stoker dam-break plateau
and shock, a lake at rest; `engine/crates/holon-render/tests/km_referees.rs`), and the coarse
path with mean-plus-slope blocks holds a 1 m standing wave within `0.026` m of the fine solver
against a `0.25` m budget (`km_world.rs`). The 64³ water cube (`docs/water-cube/`) is drawn by
`holon-draw`. The continuum's dynamics are FENCED (`TIERS.md` §1). Owed: CUBE-0 on REPLACE-0's
result.

## The page

The workbench and the ladder pages (`docs/workbench/`, `docs/ladder/`, `docs/unified/`) draw
only through `holon-draw`, and every ladder scene is a live engine simulation. Each band cites a
record or wears its fence with owner and exit, and a fence is re-read whenever the campaign it
names reports; `docs/workbench/smoke.mjs` gates the page. Owed: the cosmos scenes on
`sim/cosmos` and a native draw backend (issue #9).
