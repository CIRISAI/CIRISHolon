# Brief 3: the phases

Build mode (the research lead's word of 2026-12-23: "We can stop pre-registering stakes etc... since we know it
works, we are in build mode"). This file is the capability's basis, its exact build and its tests. It is edited in
place as the build learns. Nothing of it is built when it is first written. It is item 1 of `BUILD_MODE.md` §10;
the hand-down that `CLOCK.md` calls brief 3 is that queue's item 4 and no part of this file.

## 1. What it does

A composite's volume and energy, each for a kilogram, give its temperature, its pressure, the phases in it and the
share of each. Water's phase diagram is one mesh over the plane of volume and energy, *the sheet*: 31,098 elements
holding steam, the liquid, ice Ih and the dense ices II, III, V, VI and VII, from 200 K to 800 K and from a
thousandth of a pascal to 6.5 GPa. An element of one phase holds that phase. An element of two phases is the band
between two phase lines, and a state in it is a mixture of the two by the lever rule. An element of three phases is
a triangle whose corners are the three phases at their triple point, and a state in it holds all three. A read
finds the element that holds the state and interpolates inside it; nothing is iterated and no function of a library
is called.

- **The demo.** `heat`: a kilogram at one atmosphere, its enthalpy raised in 4,096 equal steps from ice at 205 K to
  steam at 690 K. The temperature climbs, stands at 273.152 K while 333.4 kJ melt the ice, climbs, stands at
  373.125 K while 2,256.5 kJ boil the water, and climbs. `press`: water at 300 K pressed in steps of 40 MPa is the
  liquid, then ice VI from 1.0 GPa, then ice VII from 2.16 GPa. `triple`: a state inside the triangle of ice, water
  and steam reads 273.16 K, 611.655 Pa and three shares.
- **Exports.** `p_boot`, `p_vu`, `p_ph`, `p_tp`, `p_lens`, `p_c2`; the readings `p_out`, `p_tph`, `p_kind`,
  `p_phase`, `p_last`, `p_nn`, `p_ne`, `p_bound`, `p_count`, `p_digest`, `p_refusals`, `p_why`, `p_base`, `p_cap`.
  The flow reads a state's fourteen numbers from memory at `$PH5`.
- **The sheet is a file.** `engine/kernel/sheet5.bin`, 2,118,808 bytes, sha256
  `1a7edd5460cf21d9ff57e40ef3990810b6be1f8758502719f5936c89016d630d`. The host writes it into the module's memory
  and `p_boot` checks it. The module holds no number of water's.

Not in this capability: anything that moves (mass, momentum and heat between composites are the flow's, queue item
2); time (a read is the state at rest, so there is no supercooling, no superheating and no nucleation: ice is where
the totals say it is); surface tension; ice VIII, the other ordered ices and ice X; any state under 200 K, over 800
K or over the sheet's top pressure; a read by pressure and energy; the hand-down of a composite's state to the
window's molecules (queue item 4); the model's own constants (queue item 6). The surface is real water's as
published, declared, and no result of the walk.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| A composite carries totals, and its phase, temperature and pressure are read from its energy and its volume | queue item 1 | `BUILD_MODE.md` §10 |
| Volume and energy both add over the parts of a mixture. So the states in which two phases stand together fill the straight lines between the two phases' points, the states of three fill a flat triangle, and the shares are the lever's. In the plane of pressure and temperature the same states are a line and a point | exact | Gibbs 1873 (`PRIOR_ART.md` C114) |
| The clock reads ice from the energy through one caloric curve. This is that read with the volume beside the energy: a surface for a curve, eight phases for two | ice fraction `1 − u/ℓ` | `CLOCK.md` §2; `PRIOR_ART.md` C113 |
| A flow code reads its equation of state from a table over volume and energy with no iteration | none | IAPWS G13-15 and the tabulated equations of state of flow codes (`PRIOR_ART.md` C115) |
| The prototype of the page's engine runs on this reader's arithmetic and this sheet: the page's nine buttons at 15 composites a side, 150 s of the cube each | 232,079,648 reads; 0 off the sheet; the energy books closed within 6.0e-14 of the most held | `conformance/water_observatory/cube_port/README.md`, "The phases' reference" |
| `TIERS.md` fences the cube's dynamics until the rungs beneath certify. The reader stands inside that fence as a declared model, as the clock does | none | `TIERS.md`; `BUILD_MODE.md` §10 |

No theorem of the spine is used: a read moves nothing, so there is no sum to close and no error to carry over
steps. The spine enters with the flow, which moves integers between composites and reads each one's state here.

**The sources.** Steam and the liquid are IAPWS-95 (Wagner and Pruß 2002). Ice Ih is Feistel and Wagner 2006, ices
II, III, V and VI are Journaux and others 2020, and ice VII is French and Redmer 2015; the five ices are read
through SeaFreeze 1.1.3 and the fluid through the Python package `iapws` 1.5.5 (`PRIOR_ART.md`, "The sheet's
sources"). A phase line of the sheet is where the two phases' Gibbs energies are equal on these sources, found by
root-finding to 1e-13 of the pressure; the one exception is §3 item 2. The eight triple points that follow from
them, against the reference points of IAPWS R14-08 as the package `iapws` codes them:

| three phases | the sheet | IAPWS R14-08 |
|---|---|---|
| ice Ih, liquid, steam | 273.16 K, 611.655 Pa | 273.16 K, 611.657 Pa |
| ice Ih, ice III, liquid | 251.301 K, 207.562 MPa | 251.165 K, 208.566 MPa |
| ice III, ice V, liquid | 256.437 K, 349.896 MPa | 256.164 K, 350.1 MPa |
| ice V, ice VI, liquid | 273.606 K, 634.060 MPa | 273.31 K, 632.4 MPa |
| ice VI, ice VII, liquid | 354.473 K, 2,205.61 MPa | 355 K, 2,216 MPa |
| ice Ih, ice II, ice III | 238.238 K, 209.888 MPa | not given |
| ice II, ice III, ice V | 249.420 K, 355.504 MPa | not given |
| ice II, ice V, ice VI | 201.933 K, 670.841 MPa | not given |

**How the sheet is laid.** 180 rows of one temperature each, from 200 K to 800 K: the eight triple temperatures,
373.15 K, 646.85 K and the critical 647.096 K among them; 2 K to 5 K apart under 640 K, 1 K down to 0.25 K under
the critical point, 1.4 K to 10 K above it. On a row the phases stand in the order of rising pressure. Steam stands
on 186 fixed densities, by equal ratios under 0.05 kg/m³ and by steps of the density's square root above, with
three-corner elements along its line; the liquid stands on 78 columns of its row's own range of density up to 600 K
and on 139 fixed densities above; each ice stands on 4 to 12 columns of pressure. Two rows give a four-corner
element a column, one two-phase element a line, and a triple point's row gives a triangle. The dome is closed by
one triangle from the row at 646.85 K to the critical point. The builder is a Python program that calls the two
packages; the repository's rule keeps it out, and its digest is in the reference's README.

**What was read before this brief**, in scratch on the sheet's final bytes, with this file's arithmetic run in
JavaScript (the programs and their logs are the reference):

| reading | read |
|---|---|
| a phase line at the middle of a band between two rows, against its sources | the boiling line within 0.099 K, sublimation 0.082 K, the liquid's lines with ices Ih, III, V, VI and VII within 0.087 K, the lines between ices within 0.015 K. The line of ice V with ice VI is nearly level in pressure, and reads 0.51 K as a temperature and 4.4e-5 as a share of its pressure |
| steam and the liquid, the temperature at one volume and energy against IAPWS-95, 27,708 elements' middles | within 0.095 K; 0.119 K in the band from 646.85 K to the critical point |
| steam and the liquid, the density at one temperature and pressure, 249,120 places | within 5.4e-5 of itself in the liquid from 273 K to 400 K and 4.7e-4 anywhere under 600 K; 0.5% to 640 K; up to 8% from there to the critical point, where an isotherm is level, and 1% just over it |
| steam and the liquid, the pressure at one volume and energy, 27,708 elements' middles | the liquid's within 1.44 MPa and 0.33 MPa on average, which is 1.7e-3 of the pressure on average; at one place of 0.056 MPa the gap of 0.02 MPa is 36% of the pressure. The liquid is stiff: this is the row above read the other way. Steam's within 0.028 MPa and 1.3e-3 of the pressure |
| the ices at one temperature and pressure against SeaFreeze | energy within 0.045 kJ/kg and 0.154 kJ/kg for ice VI; volume within 8.4e-5 of itself; ice VII inside its declared step 99.4 kJ/kg |
| the sound speed from an element's own slopes against IAPWS-95, 249,372 places | mean gap 0.33%; within 4.0% under 600 K; more than 20% off at 80 places, all within 0.3 K of the critical temperature; above zero at every one of 279,810 places in every phase |
| every steam and liquid node against IAPWS-95 written again in Node | pressure within 4.9e-14 of the size of its terms and energy within 2.9e-13; a node on a line within 1.9e-8 of its pressure; at 242 ends of boiling tie-lines the two phases' Gibbs energies equal within 1.7e-13 of `R·T` |
| Clapeyron's relation from the nodes of every two-phase element | the line's slope between its rows lies between the two rows' own `Δh/(T·Δv)` in 372 of 434 elements; the 61 of ice VI with ice VII agree within 9.8e-14; the one liquid and ice VII element of the declared step is 6.4e-4 outside |
| 301 isobars of 20,001 enthalpies | no hole inside the sheet's outline; the temperature never falls |
| a read by volume and energy at 398,024 places | the shares give the volume back within 4.1e-13 of the element's width and the energy within 1.1e-12 of its height |
| the search by buckets against the search over every element, 70,160 reads on and around elements' edges | the same answer, bit for bit |
| the engine's reads | 95.9% to 99.8% answered by the composite's own last element, 0.2% to 3.9% by a neighbour of it, 0.02% to 0.18% searched; a searched read tries 57 elements |

**The arithmetic that sizes it.** An element's test is the inverse of its bilinear map: one square root and four
divisions when the first root answers, six when the second does; the state is fourteen sums, with one division more
in steam. A composite's read starts from the element that answered its last read, so a read is one test in 96 to
99.8 cases of a hundred (the table above). A read that must search looks in one bucket of a 64 × 64 grid; the
longest list is 450 elements. The prototype's ticks on 27 composites a side give what a composite has each tick
when the cube runs at real time:

| scene | ticks in 150 s of the cube | ns a composite a tick |
|---|---|---|
| ice VII | 52,620 | 144.8 |
| ice VI | 34,316 | 222.0 |
| freeze | 32,059 | 237.7 |
| thaw | 27,841 | 273.7 |
| slosh | 18,688 | 407.7 |
| liquid | 16,269 | 468.3 |
| triple point | 16,111 | 473.0 |
| boil | 15,691 | 485.7 |
| supercritical | 8,722 | 874.5 |

A tick reads each composite once. The read's bar is a third of the tightest scene's: 48 ns. The estimate before any
run is 45 ns; the arithmetic above, run in JavaScript on objects, takes 314 ns.

**Where a scene's reads fall.** The prototype's reads by volume and energy, counted by the element that answers:
the page's nine buttons at 15 composites a side for 150 s of the cube, and slosh, boil and the supercritical scene
at 27 a side for 40 s.

| run | elements one tick reads, at most | elements the whole run reads, at most |
|---|---|---|
| 15 a side, nine scenes | 20 (slosh) | 770 (supercritical) |
| 27 a side, three scenes | 22 (slosh) | 564 (supercritical) |

A scene reads a few elements over and over, so the numbers a read takes from an element stand in the processor's
nearest memory. The cost's program (B15) draws its records from a pool of 1,024 elements, more than any run reads.
A read of an element drawn from the whole sheet is timed beside it and gates nothing: nearly every such read is of
another element, its numbers come from far memory, and the time is the memory's.

Memory `1041 1041`: the sheet's region holds 65,536 nodes and as many elements, twice this sheet's, each grid's
list 1,048,576 entries, and the table a row for each of 65,536 elements.

## 3. Choices made here

1. **The water is real water's, declared.** The sources are the published formulations of §2, and the sheet is
   their numbers. What is the walk's own is where a phase sits: it is read from the two totals a composite already
   carries, as the clock reads ice from its energy, and it adds no state. What the record does not hold is a phase
   line read from the walk's own water: freezing has not been measured on a validated carrier (`TIERS.md`), no
   melting temperature is claimed for the engine's mW water (campaign 16), the model's own triple point is staked
   and was not run (`conformance/water_observatory/TRIPLE_POINT_PREREG.md`), and the milestone's water is "a
   declared model with no checked relation from the walk" (`CAMPAIGNS.md`). The water observatory's brief admits no
   published model as a backend; the cube's kernel line stands on declared models inside `TIERS.md`'s fence, as
   S5a's rigid TIP3P and the clock's row WATER do. The model's own surface is queue item 6 and enters as another
   sheet with no change to this reader.
2. **The line of ice VI with ice VII is declared.** The source's ice VII carries more entropy than its line with
   ice VI allows: on the two sources' own numbers that line leaves the point where VI, VII and the liquid meet
   falling 20 MPa a kelvin, where the measured line rises. The sheet's line is straight from its own point of VI,
   VII and the liquid (354.473 K, 2,205.61 MPa) through 278 K and 2,100 MPa, the published point of ices VI, VII
   and VIII, and on at that slope, 1.381 MPa a kelvin, to 200 K. At and under 354.473 K ice VII's Gibbs energy is
   shifted by an amount that depends on the temperature alone and makes that line an equality of Gibbs energies:
   its entropy is lower than its source's by 562 J/kg/K at 354.473 K, 408 at 278 K and 204 at 200 K. Above 354.473
   K the source stands as it is, so ice VII's melting line is the source's, and the step between the two, 199 kJ/kg
   of enthalpy, is spread over the band from 354.473 K to 354.973 K. Under 278 K real water has ice VIII where the
   sheet has ice VII.
3. **The lines between the ices are SeaFreeze's as they stand.** They put the liquid's four triple points with the
   dense ices 0.14 K to 0.53 K and 0.06% to 0.5% in pressure from IAPWS R14-08's (§2).
4. **The sheet's edges.** 200 K and 800 K; steam's thin edge is one density, 1.08e-8 kg/m³, which is 1e-3 Pa at 200
   K; the dense edge is 6.5 GPa up to 600 K and that row's density from there to 800 K, where it is 7.55 GPa. The
   page's sliders reach 160 K and 1e5 atm, outside it: the page stops at the sheet's edge, or the sheet is laid
   wider, as the research lead rules.
5. **A read is the state at rest.** Water under its melting temperature is ice at once and water over its boiling
   temperature is steam at once. A page's seed of ice and a kettle's first bubble are not in it.
6. **Steam's elements carry `p·v`, the others `p`.** Along a row steam's `p·v` is nearly level and its pressure is
   not. A two-phase element with steam takes its pressure from steam's side. So across the dense side of such an
   element the pressure of the two neighbours differs by a step: 2.3% at 203 K, 1.0% at 277 K, 0.5% at 400 K and
   under 0.1% from 573 K up. A read by pressure and enthalpy that falls in the step is given to the two-phase
   element at its dense side (B7). The plateaus stay level: a two-phase state's pressure is its temperature's.
7. **The search.** The element that answered the composite's last read is tried first, then its four neighbours,
   then one bucket of a 64 × 64 grid. A point is accepted inside an element grown by 1e-14 of its size, and if no
   element of the bucket accepts it, by 1e-9. An element is listed in every bucket that its box, grown by 1e-8,
   touches. The first width keeps two neighbours from both claiming a point by more than rounding; the second
   closes the cracks that rounding leaves between them; the third makes a bucket's list hold every element that can
   accept a point of the bucket, so the search by buckets and the search over every element give one answer.
8. **The sound speed is 0 where an element's slopes give less**, and in a triangle of three phases, where the
   pressure does not move with the volume. The flow guards the 0.
9. **A triangle of three phases is not found by pressure and enthalpy.** At its one pressure the enthalpy does not
   say how much of each phase there is. Such a read is answered on the triangle's outline or not at all.
10. **The sheet is loaded, not built in.** One sheet serves every tier that reads water, and a tier's module does
    not repeat 2.1 MB. The digest covers the sheet's bytes, so another sheet turns the bits test red.
11. **The sheet's builder stays out of the repository.** It is Python and calls two Python packages. The tests of
    §5 check the bytes it wrote against water's own equations in Node; whether the builder is committed is the
    research lead's.
12. **The read's bar is a third of the tightest scene's tick** on 27 composites a side (§2). The flow takes the
    rest.
13. **The dome's cap is one triangle**, 0.246 K tall. A state under it reads as one phase within that of its
    temperature, where real water is two phases with nearly one density.

## 4. Build, precisely

**Arithmetic.** Every number of a read is a binary64 double, and every operation is IEEE 754's, rounded to nearest
with ties to even, one operation at a time: no fused multiply-add. An expression is evaluated as it is written,
products and quotients before sums, operations of one rank from left to right, so `a − b + c − d` is `((a − b) + c)
− d` and `a·b·c` is `(a·b)·c`. `x ← e` stores. `c ? a : b` chooses. A comparison with a NaN is false, so `!(x > 0)`
holds for a NaN. The least of several numbers starts from the first and takes each next one that is `<` it, in the
order written; the greatest the same with `>`. `clamp(x)` is `x < 0 ? 0 : (x > 1 ? 1 : x)`. `fin(x)` is `x − x =
0`. The only operations are `+ − × ÷`, the square root, `floor`, `abs` and the bits of a double.

**B1. The module.** `kernel_s5p.wasm` is `src_s5p/00_memory.wat`, `src_s5/99_water5.wat`, `src_s5/9a_table5.wat`,
`src_s5/9b_table5b.wat`, `src_s5w/9c_walk5.wat`, `src_s5t/9d_clock5.wat` and `src_s5p/9e_phase5.wat`, built by
`build_s5p.sh` as `build_s5t.sh` builds the clock module. The six shared fragments are not changed. The memory
fragment is the clock's with memory `1041 1041` and, above the clock's end:

| base | region | bytes |
|---|---|---|
| `$PH5` 0x23B0000 | the reader's words (B2) | 4,096 |
| `$PSH5` 0x23B1000 | the sheet's bytes (B3), 4,456,464 at most | 4,460,544 |
| `$PSHP5` 0x27F2000 | an element's shape, a byte each | 65,536 |
| `$PHLO5` 0x2802000 | `HLO`, an f64 an element | 524,288 |
| `$PHHI5` 0x2882000 | `HHI`, an f64 an element | 524,288 |
| `$PGS5` 0x2902000 | the two grids' starts: 4,097 i32 each, grid `g` at `16,388·g` | 36,864 |
| `$PGL5` 0x290B000 | the two grids' lists: 1,048,576 i32 at most each, grid `g` at `4,194,304·g` | 8,388,608 |
| `$PGC5` 0x310B000 | the boot's counts, 4,096 i32 | 16,384 |
| `$PTB5` 0x3110000 | the table (B4), a row of 256 bytes an element | 16,777,216 |

The first eight end at 0x310F000 and the table at 0x4110000, the memory's end; no byte between 0x310F000 and
0x3110000 is written. With no sheet booted every other export does on this module what it does on the clock's, to
the bit. No `p_*` function reads or writes a byte below 0x23B0000, and nothing else of the module touches a byte
from there up. A read's scratch (an element's `S`, `T`, `W1`, `W2` and the width in force) is held in locals or in
the module's own globals; no test reads it.

**B2. The reader's words**, at `$PH5`:

| offset | word |
|---|---|
| 0, 4 | `ph5` i32, 1 once a sheet is booted; `plast` i32, the element that answered last, −1 for none |
| 8, 12 | `prefusals`, `pwhy` i32, which nothing sets back |
| 16, 20 | `nn`, `ne` i32 |
| 24 | `tph` f64 |
| 32 to 88 | the bounds `vmin`, `vmax`, `umin`, `umax`, `pmin`, `pmax`, `hmin`, `hmax` f64 |
| 96 to 144 | `lv0`, `lvd`, `lp0`, `lpd`, `ud`, `vd`, `hd` f64 |
| 152 + 8·i, i = 0 to 13 | `OUT[i]` f64 |
| 264 to 296 | `nhint`, `nnb`, `nsearch`, `npass2`, `nmiss` i64 |

Every byte not named is 0, and before a boot every word is 0. `OUT`: 0 the temperature, K; 1 the pressure, Pa; 2
the volume, m³/kg; 3 and 4 the place `s`, `t` in the element; 5 to 7 the shares by mass of the element's phases
`A`, `B`, `C`; 8 to 10 those phases' volumes, m³/kg; 11 to 13 their energies, J/kg. A slot with no phase holds 0.

**B3. The sheet's bytes**, little-endian. Sixteen bytes: the eight characters `HSHEET05`, `nn` u32, `ne` u32. Then
`nn` nodes of 32 bytes: `v` m³/kg, `u` J/kg, `T` K, `p` Pa, f64 each. Then `ne` elements of 36 bytes: the nodes
`n0`, `n1`, `n2`, `n3` i32, called corners `a`, `b`, `c`, `d`; `kind` u8; the phases `A`, `B`, `C` i8; four
neighbours i32. Phases: 0 steam, 1 liquid, 2 ice Ih, 3 ice V, 4 ice VI, 5 ice VII, 6 ice II, 7 ice III; −1 for
none. Kind 0 holds phase `A` alone. Kind 1 holds `A` and `B`: corners `a` and `b` are `A` at the element's two
temperatures, `d` and `c` are `B` at the same two, so `a`–`d` and `b`–`c` are tie-lines. Kind 2 holds three phases
at their triple point: three nodes, `n3 = −1`, node `a` phase `A`, `b` phase `B`, `c` phase `C`. In a four-node
element `s` runs from the side `a`–`d` (0) to `b`–`c` (1) and `t` from `a`–`b` (0) to `d`–`c` (1); two of its
corners can be one place, which makes it a three-corner element. Its sides, in order: `a`–`b`, `b`–`c`, `c`–`d`,
`d`–`a`; a three-node element's: `a`–`b`, `b`–`c`, `c`–`a`, and a fourth that is none. A neighbour is the other
element that has a side's two nodes, −1 where there is none or the side's two nodes are one place. *Steam's class*:
an element of kind 0 or 1 with `A = 0`. Below, `v_a`, `u_a`, `T_a`, `p_a` are corner `a`'s numbers.

**B4. `p_boot(len i32) → i32`.** The host has written `len` bytes at `$PSH5`. Refused, by the first that applies,
with code:
- 9 if `ph5 = 1`;
- 3 unless `len ≥ 16`, the first eight bytes are `HSHEET05`, `3 ≤ nn ≤ 65,536`, `1 ≤ ne ≤ 65,536` and `len = 16 +
  32·nn + 36·ne`;
- 4, nodes in the order of their index, unless `v`, `u`, `T` and `p` are each `fin` and `v > 0`, `T > 0`, `p > 0`;
- for each element in the order of its index: 5 unless `kind ≤ 2`; `n0`, `n1`, `n2` are in `[0, nn)`; `n3` is −1
  for kind 2 and in `[0, nn)` otherwise; `A` is in `[0, 7]`; for kind 0, `B = C = −1`; for kind 1, `B` is in `[0,
  7]`, `B ≠ A` and `C = −1`; for kind 2, `B` and `C` are in `[0, 7]` and `A`, `B`, `C` differ; and each neighbour
  is in `[−1, ne)`. Then 6 if two corners that must differ are one place (the same `v` and the same `u`): for kind
  2 any two of its three; otherwise `a` with `b`, `c` with `d`, `a` with `c`, `b` with `d`, or both of `a` with `d`
  and `b` with `c`. The element's *shape* is stored: 3 for kind 2; otherwise 1 if `a` and `d` are one place, 2 if
  `b` and `c` are, 0 if neither;
- 7 unless `vmin < V0`, `V0 < vmax`, `umin < umax` and `pmin < pmax`, where the six bounds are the least and the
  greatest `v`, `u` and `p` over the nodes in the order of their index and `V0 = 2.0e-3`;
- 7 unless `hmin < hmax` (below);
- 8 if a grid's list is longer than 1,048,576 (below), grid 0 first.

*An element's enthalpies.* `pl` and `ph` are the least and the greatest `p` of its nodes (three for kind 2, four
otherwise, in the order `n0` on). For each node in that order `h1 = u + pl·v`, `h2 = u + ph·v`, and the lesser and
the greater of the two are taken (`h1 < h2 ? h1 : h2` and `h1 < h2 ? h2 : h1`). `HLO` is the least of the lessers
and `HHI` the greatest of the greaters. `hmin` is the least `HLO` and `hmax` the greatest `HHI` over the elements
in the order of their index.

*The words.* `lv0 = lg(V0)`, `lvd = lg(vmax) − lv0`, `lp0 = lg(pmin)`, `lpd = lg(pmax) − lp0`, `ud = umax − umin`,
`vd = V0 − vmin`, `hd = hmax − hmin`. `lg(x)`, for a double above 0 with `E` the eleven bits of its exponent and
`M` the fifty-two of its mantissa: `f64(E − 1023) + f64(M)·2^−52`.

*The maps.* `xv(v) = v < V0 ? 0.5·(v − vmin)/vd : 0.5 + 0.5·(lg(v) − lv0)/lvd`. `xp(p) = p > 0 ? (lg(p) − lp0)/lpd
: 0`. `yu(u) = (u − umin)/ud`. `yh(h) = (h − hmin)/hd`. `cl(x)`: `y = floor(x·64·0.999999)`; `!(y > 0) ? 0 : (y >
63 ? 63 : y)`, an integer from 0 to 63.

*The two grids.* Grid 0 is over volume and energy, grid 1 over pressure and enthalpy; each has 64 × 64 buckets,
bucket `b = 64·j + i`. An element's box: in grid 0, `ax` and `bx` the least and the greatest `v` of its nodes and
`ay`, `by` of `u`; in grid 1, `ax`, `bx` of `p`, `ay = HLO`, `by = HHI`. `mx = 1.0e-8·(bx − ax)`, `my = 1.0e-8·(by
− ay)`. In grid 0 `i` runs from `cl(xv(ax − mx))` to `cl(xv(bx + mx))` and `j` from `cl(yu(ay − my))` to `cl(yu(by
+ my))`; in grid 1 with `xp` and `yh`. The element is listed in each of those buckets. A bucket's list is in the
order of the elements' index. Elements of kind 2 are not in grid 1. `start[b]` is the number of entries of the
buckets before `b`, and `start[4096]` the number in all. For each grid in turn the entries are counted, the count
is tested (code 8), and the list is written.

*The table.* Element `e`'s row is the 256 bytes at `$PTB5 + 256·e`. A boot that is not refused sets the row of
every element of the sheet to 0. Then, for each element of shape 0 whose `dx > 0` and `dy > 0` in B5's `inv` with
`x` a corner's volume and `y` its energy, the row is filled: byte 0 is 1; byte 1 is the element's kind; byte 2 is 1
in steam's class and 0 otherwise; from byte 8, f64 each, `xlo`, `xhi`, `ylo`, `yhi`, `rx`, `ry`, `ex`, `ey`, `fx`,
`fy`, `gx`, `gy`, `k2` and `c1 ← ex·fy − ey·fx`, each formed by B5's operations in B5's order; from byte 128 the
32 bytes of corner `a` as the sheet holds them, then `b`'s, `c`'s and `d`'s. Such an element is *held*. No row past
`ne` is written.

Otherwise: the table is laid, the words of offsets 16 to 144 are stored, `plast ← −1`, `ph5 ← 1`, and `ne` is
returned. A refused boot leaves every word as it was but `prefusals` and `pwhy` and writes no byte of the table;
the regions from `$PSHP5` to `$PGC5` are its scratch.

**B5. Four corners: `inv`.** The inverse of `(s, t) → (x, y)` with corner `a` at (0, 0), `b` at (1, 0), `c` at (1,
1) and `d` at (0, 1), at the width `eps`:

```
xlo, xhi ← the least and the greatest of xa, xb, xc, xd;  ylo, yhi ← of ya, yb, yc, yd
dx ← xhi − xlo;  dy ← yhi − ylo
reject unless x ≥ xlo − eps·dx and x ≤ xhi + eps·dx and y ≥ ylo − eps·dy and y ≤ yhi + eps·dy
reject unless dx > 0 and dy > 0
rx ← 1/dx;  ry ← 1/dy
ex ← (xb − xa)·rx;  ey ← (yb − ya)·ry;  fx ← (xd − xa)·rx;  fy ← (yd − ya)·ry
gx ← (xa − xb + xc − xd)·rx;  gy ← (ya − yb + yc − yd)·ry;  hx ← (x − xa)·rx;  hy ← (y − ya)·ry
k2 ← gx·fy − gy·fx;  k1 ← ex·fy − ey·fx + hx·gy − hy·gx;  k0 ← hx·ey − hy·ex
w ← k1·k1 − 4·k0·k2;  reject unless w ≥ 0;  w ← sqrt(w)
q ← −0.5·(k1 + (k1 < 0 ? −w : w))
for t ← k0/q, then t ← q/k2:
    qx ← ex + gx·t;  qy ← ey + gy·t
    s ← abs(qx) > abs(qy) ? (hx − fx·t)/qx : (hy − fy·t)/qy
    if s ≥ −eps and s ≤ 1 + eps and t ≥ −eps and t ≤ 1 + eps:  S ← clamp(s);  T ← clamp(t);  accept
reject
```

**Three corners: `tri`**, corners 0, 1, 2, at the width `eps`:

```
bx ← x1 − x0;  by ← y1 − y0;  cx ← x2 − x0;  cy ← y2 − y0;  px ← x − x0;  py ← y − y0
det ← bx·cy − by·cx;  reject if det = 0
rd ← 1/det;  w1 ← (px·cy − py·cx)·rd;  w2 ← (bx·py − by·px)·rd;  w0 ← 1 − w1 − w2
reject unless w0 ≥ −eps and w1 ≥ −eps and w2 ≥ −eps
W1 ← clamp(w1);  W2 ← clamp(w2);  accept
```

`st(1)`, for a shape 1 element tested on corners `a`, `b`, `c`: `r ← W1 + W2`; `S ← r > 1 ? 1 : r`; `T ← r > 0 ?
W2/r : 0`. `st(2)`, for shape 2 on `a`, `b`, `d`: `S ← W1`; `r ← 1 − W1`; `t ← r > 0 ? W2/r : 0`; `T ← t > 1 ? 1 :
t`.

**The state: `fill(e, s, t)`**, for a four-node element:

```
w0 ← (1 − s)·(1 − t);  w1 ← s·(1 − t);  w2 ← s·t;  w3 ← (1 − s)·t
v ← w0·v_a + w1·v_b + w2·v_c + w3·v_d
OUT[0] ← w0·T_a + w1·T_b + w2·T_c + w3·T_d;  OUT[2] ← v;  OUT[3] ← s;  OUT[4] ← t
kind 0:
    OUT[1] ← A = 0 ? (w0·p_a·v_a + w1·p_b·v_b + w2·p_c·v_c + w3·p_d·v_d)/v : w0·p_a + w1·p_b + w2·p_c + w3·p_d
    OUT[5] ← 1;  OUT[8] ← v;  OUT[11] ← w0·u_a + w1·u_b + w2·u_c + w3·u_d;  OUT[6], [7], [9], [10], [12], [13] ← 0
kind 1:
    OUT[5] ← 1 − t;  OUT[6] ← t;  OUT[8] ← (1 − s)·v_a + s·v_b;  OUT[9] ← (1 − s)·v_d + s·v_c
    OUT[1] ← A = 0 ? ((1 − s)·p_a·v_a + s·p_b·v_b)/OUT[8] : (1 − s)·p_a + s·p_b
    OUT[11] ← (1 − s)·u_a + s·u_b;  OUT[12] ← (1 − s)·u_d + s·u_c;  OUT[7], [10], [13] ← 0
```

**B6. An element's test by volume and energy**, `inVU(e, v, u)`:
- shape 3: `tri` on `(v_a, u_a)`, `(v_b, u_b)`, `(v_c, u_c)` at `(v, u)`, or reject. `w0 ← 1 − W1 − W2`, and 0 if
  that is under 0. `OUT ←` `T_a`, `p_a`, `v`, 0, 0, `w0`, `W1`, `W2`, `v_a`, `v_b`, `v_c`, `u_a`, `u_b`, `u_c`.
- shape 0: `inv(v_a, v_b, v_c, v_d, u_a, u_b, u_c, u_d, v, u)`, or reject; `fill(e, S, T)`.
- shape 1: `tri` on corners `a`, `b`, `c`, or reject; `st(1)`; `fill(e, S, T)`.
- shape 2: `tri` on corners `a`, `b`, `d`, or reject; `st(2)`; `fill(e, S, T)`. A test that rejects writes no word.

**B7. An element's test by pressure and enthalpy**, `inPH(e, p, h)`. Shape 3 rejects. `ha ← u_a + p·v_a`, and `hb`,
`hc`, `hd` the same at the other corners.

Kind 1:

```
reject if p_a = p_b
steam's class:  x ← v_a·(p − p_a);  y ← v_b·(p_b − p);  reject if x + y = 0;  s ← x/(x + y)
otherwise:      s ← (p − p_a)/(p_b − p_a)
reject unless s ≥ −eps and s ≤ 1 + eps;  sc ← clamp(s)
hA ← (1 − sc)·ha + sc·hb;  hB ← (1 − sc)·hd + sc·hc;  reject if hA = hB
t ← (h − hA)/(hB − hA);  reject unless t ≥ −eps
if t > 1 + eps:                                   (the step at the dense side, §3 item 6)
    reject unless steam's class and hc ≠ hd
    q ← (h − hd)/(hc − hd);  reject unless q ≥ −eps and q ≤ 1 + eps;  qc ← clamp(q)
    pl ← ((1 − qc)·p_a·v_a + qc·p_b·v_b)/((1 − qc)·v_a + qc·v_b);  pu ← (1 − qc)·p_d + qc·p_c
    reject unless p ≥ pl·(1 − 1.0e-12) and p ≤ pu·(1 + 1.0e-12)
    fill(e, qc, 1);  OUT[1] ← p;  accept
fill(e, sc, clamp(t));  accept
```

Kind 0: for steam's class `xa ← v_a·(p − p_a)` and `xb`, `xc`, `xd` the same at their corners, and `x ← 0`;
otherwise `xa ← p_a`, `xb ← p_b`, `xc ← p_c`, `xd ← p_d` and `x ← p`. Shape 0: `inv(xa, xb, xc, xd, ha, hb, hc, hd,
x, h)`, or reject. Shape 1: `tri` on `(xa, ha)`, `(xb, hb)`, `(xc, hc)` at `(x, h)`, or reject; `st(1)`. Shape 2:
`tri` on `(xa, ha)`, `(xb, hb)`, `(xd, hd)`, or reject; `st(2)`. Then `fill(e, S, T)`. A test that rejects writes
no word.

**B8. The reads.** *Off the sheet*: every `OUT[i] ← 0`, `plast ← −1`, `nmiss + 1`, and −1 is returned. It is an
answer and no refusal.

`p_vu(v, u: f64, hint: i32) → i32`. Refused with code 1 unless `ph5 = 1`, and with code 2 unless `fin(v)` and
`fin(u)`. Then, with `EPS1 = 1.0e-14` and `EPS2 = 1.0e-9`:
(a) if `0 ≤ hint < ne`: `inVU(hint, v, u)` at `EPS1`; accepted: `nhint + 1`, `plast ← hint`, return `hint`. Then
the hint's four neighbours in the order of its sides, each `n ≥ 0` tested at `EPS1`; the first accepted: `nnb + 1`,
`plast ← n`, return `n`. Any other `hint` is no hint.
(b) unless `v ≥ vmin`, `v ≤ vmax`, `u ≥ umin` and `u ≤ umax`: off the sheet.
(c) `b ← 64·cl(yu(u)) + cl(xv(v))`; `nsearch + 1`. The elements of grid 0's bucket `b` in the list's order, each
tested at `EPS1`; the first accepted `e`: `plast ← e`, return `e`.
(d) the same list again at `EPS2`; the first accepted `e`: `npass2 + 1`, `plast ← e`, return `e`.
(e) off the sheet.

`p_ph(p, h: f64, hint: i32) → i32`: the same with `inPH`, the range `p ≥ pmin`, `p ≤ pmax`, `h ≥ hmin`, `h ≤ hmax`,
grid 1 and `b ← 64·cl(yh(h)) + cl(xp(p))`.

*The hint from the table.* In the module, `p_vu`'s test of a hint the table holds takes `xlo`, `xhi`, `ylo`,
`yhi`, `rx`, `ry`, `ex`, `ey`, `fx`, `fy`, `gx`, `gy` and `k2` from the element's row in place of forming them,
`k1 ← c1 + hx·gy − hy·gx` with the row's `c1`, and the corners' numbers of `inv` and of `fill` from the row's four
corners. These are B5's operations on B5's numbers in B5's order, so the test accepts what B6's accepts and every
reading keeps its bits. Two of B5's choices are taken with both sides formed: the quotient that gives `s`, and
steam's pressure beside the others'. The referee holds no table and forms the numbers at each read; P1 holds the
module to it. Every other test, `p_ph`'s of its hint among them, forms them as B5 writes.

**B9. `p_c2() → f64`**, the square of the sound speed of the state last read, m²/s². Refused with code 1 unless
`ph5 = 1`. With `e = plast`: 0.0 if `e < 0` or the element's shape is 3. Otherwise, with `s = OUT[3]`, `t =
OUT[4]`, `v = OUT[2]`, `p = OUT[1]`:

```
kind 0 with shape 1 or 2  (z is corner c for shape 1 and d for shape 2):
    bv ← v_b − v_a;  bu ← u_b − u_a;  cv ← v_z − v_a;  cu ← u_z − u_a
    det ← bv·cu − bu·cv;  return 0.0 if det = 0
    steam:      fa ← p_a·v_a;  fb ← p_b·v_b − fa;  fc ← p_z·v_z − fa
    otherwise:  fa ← p_a;      fb ← p_b − fa;      fc ← p_z − fa
    rd ← 1/det;  fv ← (fb·cu − fc·bu)·rd;  fu ← (bv·fc − cv·fb)·rd
    steam:      pv ← (fv − p)/v;  pu ← fu/v
    otherwise:  pv ← fv;  pu ← fu
every other element:
    vs ← (1 − t)·(v_b − v_a) + t·(v_c − v_d);  vt ← (1 − s)·(v_d − v_a) + s·(v_c − v_b)
    us ← (1 − t)·(u_b − u_a) + t·(u_c − u_d);  ut ← (1 − s)·(u_d − u_a) + s·(u_c − u_b)
    kind 1:          pt ← 0;  ps ← A = 0 ? ((p_b·v_b − p_a·v_a) − p·(v_b − v_a))/OUT[8] : p_b − p_a
    kind 0, steam:   na ← p_a·v_a;  nb ← p_b·v_b;  nc ← p_c·v_c;  nd ← p_d·v_d
                     ps ← ((1 − t)·(nb − na) + t·(nc − nd) − p·vs)/v
                     pt ← ((1 − s)·(nd − na) + s·(nc − nb) − p·vt)/v
    kind 0, other:   ps ← (1 − t)·(p_b − p_a) + t·(p_c − p_d);  pt ← (1 − s)·(p_d − p_a) + s·(p_c − p_b)
    det ← vs·ut − vt·us;  return 0.0 if det = 0
    rd ← 1/det;  pv ← (ps·ut − pt·us)·rd;  pu ← (pt·vs − ps·vt)·rd
r ← v·v·(p·pu − pv);  return r > 0 ? r : 0.0
```

`pv` and `pu` are the pressure's slopes with the volume and with the energy inside the element, and `c² = v²·(p·pu
− pv)` is the slope at one entropy.

**B10. `p_tp(T, p: f64) → i32`**, the state at a temperature and a pressure: the coldest state of the isobar that
is as warm as `T`. Refused with code 1 unless `ph5 = 1`, and with code 2 unless `fin(T)` and `fin(p)`. Every read
below is B8's read by pressure and enthalpy from its step (a), and counts as one.

```
for i ← 0 to 256:  h ← hmin + hd·f64(i)/256;  q ← read(p, h, no hint)
    q < 0:  if no state colder than T is held, m0 ← h.  next i
    OUT[0] < T:  lo ← h   (a state colder than T is held)
    otherwise:   hi ← h;  stop the loop
with no hi: off the sheet
with no lo:                                       (the first state met is already as warm)
    with no m0: off the sheet
    a ← m0;  b ← hi;  60 times:  m ← 0.5·(a + b);  read(p, m, no hint) < 0 ? a ← m : b ← m
    off the sheet if read(p, b, no hint) < 0 or OUT[0] > T;  lo ← b
e ← −1;  80 times:  m ← 0.5·(lo + hi);  q ← read(p, m, e);  off the sheet if q < 0;  e ← q;  OUT[0] < T ? lo ← m : hi ← m
h ← 0.5·(lo + hi);  q ← read(p, h, e);  off the sheet if q < 0
tph ← h;  return q
```

`OUT` is the last read's. *Off the sheet* here is B8's, once more.

`p_lens(p: f64, mode: i32) → i32`, the two-phase element that the pressure `p` crosses. Refused with code 1 unless
`ph5 = 1`, and with code 2 unless `fin(p)` and `mode` is 0 or 1. The elements of kind 1 in the order of their
index; mode 0 takes those with `A = 0` (steam with a dense phase), mode 1 those with `A = 1` and `B ≥ 2` or `B = 1`
and `A ≥ 2` (the liquid with an ice). An element is passed over if `p_a = p_b`; then, as in B7, `s ← x/(x + y)` for
steam's class (passed over if `x + y = 0`) and `(p − p_a)/(p_b − p_a)` otherwise; passed over unless `s ≥ −EPS1`
and `s ≤ 1 + EPS1`. The first that is not passed over: `fill(e, clamp(s), 0)`, `plast ← e`, return `e`. With none:
off the sheet. After it `OUT[0]` is the temperature at which the two phases stand together at `p`, and slots 8, 11
and 9, 12 are phase `A`'s and phase `B`'s volume and energy there.

**B11. The readings and the refusals.** `p_out(i) → f64`: `OUT[i]`, 0.0 outside 0 to 13. `p_tph → f64`. `p_bound(i)
→ f64`: the bounds in B2's order, 0.0 outside 0 to 7. `p_count(i) → i64`: `nhint`, `nnb`, `nsearch`, `npass2`,
`nmiss`, 0 outside 0 to 4. `p_nn`, `p_ne`, `p_refusals`, `p_why → i32`. `p_last → i32`: `plast`, and −1 with no
sheet booted. `p_kind → i32`: the kind of element `plast`; `p_phase(i) → i32`: its phase `A`, `B` or `C` for `i` =
0, 1, 2; both −1 with no sheet, with `plast < 0` and for any other `i`. `p_base → i32`: 0x23B1000. `p_cap → i32`:
4,456,464. No reading refuses. `p_digest → i64`, refused with code 1 unless `ph5 = 1`: FNV-1a 64 (`h ←
0xcbf29ce484222325`; for each byte `h ← (h xor byte)·0x100000001b3` mod 2^64) over, in turn, the sheet's `16 +
32·nn + 36·ne` bytes, the `ne` shapes of a byte each, every element's `HLO` and then every element's `HHI`, `nn`
and `ne` of four bytes each, the eight bounds and `lv0`, `lvd`, `lp0`, `lpd`, `ud`, `vd`, `hd`, each number in its
little-endian bytes.

A refusal adds 1 to `prefusals`, stores the code in `pwhy` and changes nothing else. A refused `p_boot`, `p_vu`,
`p_ph`, `p_tp` or `p_lens` returns −2; a refused `p_c2` returns 0.0 and a refused `p_digest` 0. Codes: 1 no sheet
booted; 2 an argument that is not a finite number, or a mode that is neither 0 nor 1; 3 the sheet's length, name or
counts; 4 a node's number; 5 an element's fields; 6 corners at one place; 7 bounds not in order; 8 a list over its
region; 9 a sheet booted already.

**B12. The scripts.** Each runs on a module instantiated for it; but for `refuse` and `bent` the host first writes
`sheet5.bin` at `p_base()` and calls `p_boot(2,118,808)`, which returns 31,098. The script reads the nodes and the
elements from the file. Its numbers are formed with `+ − × ÷` on the literals written here, in the written order.
*The generator*, the repository's (`src/97_atom4.wat`): `x` starts at the seed; a step is `x ←
x·6364136223846793005 + 1442695040888963407` mod 2^64; `frac()` steps it and gives `f64(x >> 11)·2^−53`; `below(n)`
steps it and gives `(x >> 33) mod n`. *A place* `(s, t)` of a four-node element is the point `v = w0·v_a + w1·v_b +
w2·v_c + w3·v_d` with `fill`'s four weights, and `u` and `p` the same; a place `(w0, w1, w2)` of a three-node
element is `w0·v_a + w1·v_b + w2·v_c`.
- `heat`: `p = 101325.0`, `e = −1`; for `i` = 0 to 4,096: `e ← p_ph(p, −459000.0 + f64(i)·921.0, e)`, then
  `p_c2()`.
- `press`: `p_tp(300.0, 1.0e5 + f64(k)·4.0e7)` for `k` = 0 to 150.
- `scenes`: `p_tp(T, a·101325.0)` and then `p_c2()` for `(T, a)` = (300.0, 1.0), (213.0, 1.0), (466.0, 1.0),
  (273.16, 0.006), (305.0, 12000.0), (440.0, 50000.0), (665.0, 260.0), which are the page's seven buttons, then
  (205.0, 0.001), (690.0, 0.001), (205.0, 60000.0), (690.0, 60000.0), then four states off the sheet: (150.0, 1.0),
  (900.0, 1.0), (300.0, 100000.0), (300.0, 1.0e-9); then `p_lens(101325.0, 0)` and `p_lens(101325.0, 1)`. 32 calls.
- `lines`: `p = 0.5`; 64 times: `e ← p_lens(p, 0)`; if `e ≥ 0`, `pp = p·1.001` and `p_ph(pp, OUT[12] + pp·OUT[9],
  −1)`, the lens's dense side at a pressure a thousandth higher, where B7's step lies; `p_lens(p, 1)`; `p ←
  p·1.4375`. 177 calls: steam's lens is found at 49 of the pressures.
- `each`: every element in the order of its index. A four-node element, at the nine places `s`, `t` in 0.125, 0.5,
  0.875 (`s` outer): `q ← p_vu(v, u, e)`; if `q ≥ 0`, `p_ph(OUT[1], u + OUT[1]·v, q)`; at the place (0.5, 0.5) also
  `p_vu(v, u, −1)` and `p_c2()`. A two-phase element then at the place (1.0, 0.5), the middle of its side from `b`
  to `c`: `p_vu(v, u, e)` and `p_c2()`; in one element of two ices the sound speed's term is under 0 there and is
  held. A three-node element, at the places (0.5, 0.25, 0.25), (0.25, 0.5, 0.25), (0.25, 0.25, 0.5): `p_vu(v, u,
  e)`; at the first also `p_vu(v, u, −1)` and `p_c2()`. 622,708 calls.
- `search`: seed 5; 20,000 times: `e = below(ne)`, `s = −0.125 + 1.25·frac()`, `t = −0.125 + 1.25·frac()`; the
  place `(s, t)` of a four-node element, or `(1 − s − t·(1 − s), s, t·(1 − s))` of a three-node one; `p_vu(v, u,
  −1)`; for a four-node element also `p_ph(p, u + p·v, −1)` with the place's `p`. 39,993 calls.
- `corners`: `p_vu(v, u, −1)` at every node in the order of its index. 31,227 calls.
- `edge`: the first 64 elements, in the order of their index, of shape 0 with a side that has no neighbour; `k` the
  first such side. The side's middle pushed out of the element by `d` = 1.0e-11 and then by 1.0e-7: the place (0.5,
  −d), (1 + d, 0.5), (0.5, 1 + d) or (−d, 0.5) for `k` = 0, 1, 2, 3; `p_vu(v, u, −1)`, then `p_vu(v, u, e)`: the
  place is outside the hint's first width, so no read of the script is the hint's. 256 calls.
- `chain`: seed 7; `e = below(ne)`, again until it has four nodes; 200,000 times: `k = below(4)`; `prev = e`; if
  the neighbour across side `k` is an element of four nodes, `e` becomes it; the place `(0.25 + 0.5·frac(), 0.25 +
  0.5·frac())` of `e`; `q ← p_vu(v, u, prev)`; if `q ≥ 0`, `p_ph(OUT[1], u + OUT[1]·v, prev)`. 400,000 calls.
- `triple`: every three-node element, at `each`'s three places: `p_vu(v, u, −1)`, `p_c2()`, `p_ph(OUT[1], u +
  OUT[1]·v, −1)` with the first call's `OUT[1]`; then at the three places `(−4.0e-15, w, (1 − w) + 4.0e-15)` for `w`
  = 0.25, 0.5, 0.75, which lie on its side from `b` to `c` from outside it: `p_vu(v, u, e)`. 96 calls.
- `refuse`, on a module with no sheet: `p_vu(1.0e-3, 0.0, −1)` (−2, why 1); `p_ph(101325.0, 0.0, −1)` (−2, 1);
  `p_tp(300.0, 101325.0)` (−2, 1); `p_lens(101325.0, 0)` (−2, 1); `p_c2()` (0.0, 1); `p_digest()` (0, 1);
  `p_boot(15)` (−2, 3). Then the sheet is written, and before each of the next boots one thing is changed and after
  it set back: `p_boot(2,118,807)` (−2, 3); the first byte `X` (−2, 3); `nn` 65,537 (−2, 3); node 7's `v` the NaN
  of bits 0x7ff8000000000000 (−2, 4); node 7's `v` −1.0 (−2, 4); node 7's `p` 0.0 (−2, 4); element 0's kind 3 (−2,
  5); its `n1` equal to `nn` (−2, 5); its `A` 8 (−2, 5); its first neighbour equal to `ne` (−2, 5); its `n1` equal
  to its `n0` (−2, 6). A sheet of three nodes `(v, u)` = (1.0e-3, 0.0), (1.5e-3, 0.0), (1.0e-3, 1.0e3), each at
  300.0 K and 1.0e5 Pa, and one element of kind 2 on nodes 0, 1, 2 with phases 0, 1, 2 and no neighbour:
  `p_boot(148)` (−2, 7). A sheet of four nodes `(v, u, T, p)` = (1.0e-3, 0.0, 300.0, 1.0e5), (1.0e-3, 1.0e6, 310.0,
  2.0e5), (1.0, 1.0e6, 310.0, 2.0e5), (1.0, 0.0, 300.0, 1.0e5) and 300 elements of kind 0 and phase 1 on nodes 0,
  1, 2, 3, with no neighbour: `p_boot(10,944)` (−2, 8). The sheet again: `p_boot(2,118,808)` (31,098);
  `p_boot(2,118,808)` (−2, 9). A state is read, for the refused reads after it to leave as it is: `p_vu(1.0e-3,
  0.0, −1)` (an element: the liquid). `p_vu(NaN, 0.0, −1)` (−2, 2); `p_vu(1.0e-3, +∞, −1)` (−2, 2); `p_ph(NaN, 0.0,
  −1)` (−2, 2); `p_tp(NaN, 101325.0)` (−2, 2); `p_tp(300.0, −∞)` (−2, 2); `p_lens(NaN, 0)` (−2, 2);
  `p_lens(101325.0, 2)` (−2, 2). Then answers that are no refusal: `p_vu(1.0e-3, 0.0, 99999)` and `p_vu(1.0e-3,
  0.0, −7)` (the first read's element); `p_vu(1.0e9, 0.0, −1)` (−1); `p_c2()` (0.0); `p_ph(1.0e11, 0.0, −1)` (−1).
  35 calls; `p_refusals` reads 28.
- `bent`, on a module with no sheet. Every element of the sheet is convex (P3), so on the sheet the two roots of
  B5's `inv` never both pass and no read of it shows their order. A sheet of four nodes `(v, u, T, p)` = (1.0e-3,
  0.0, 300.0, 1.0e5), (3.0e-3, 0.0, 310.0, 2.0e5), (1.6e-3, 3.0e5, 320.0, 3.0e5), (1.0e-3, 1.0e6, 330.0, 4.0e5) and
  one element of kind 0 and phase 1 on nodes 0, 1, 2, 3, with no neighbour: its corner `c` lies inside the triangle
  of the other three, and the places near `c` are covered twice. `p_boot(180)` (1). The place (1.66e-3, 3.3e5) is
  0.33 of the box along each axis: `k2 = −0.7`, `k1 = 1`, `k0 = −0.33`, and the two roots are `t = 0.66/(1 +
  √0.076)` = 0.5173707 and `(1 + √0.076)/1.4` = 0.9112007, with `s = t` at each. `p_vu(1.66e-3, 3.3e5, 0)` (0, at
  the first root, by the hint's test); `p_c2()`; `p_ph(OUT[1], 3.3e5 + OUT[1]·1.66e-3, 0)` (0); `p_vu(1.66e-3,
  3.3e5, −1)` (0, at the first root, by the search's test); `p_vu(2.2e-3, 6.0e5, −1)` (−1: past the fold no root
  is real); `p_digest()`. 7 calls.

The twelve scripts make 1,102,876 calls.

**B13. The records** (`PINS5P_SHAPE.md`). The sheet's length, sha256, `nn`, `ne` and `p_digest`. *In full*, after
each call of `heat`, `press`, `scenes`, `lines`, `edge`, `triple`, `refuse` and `bent`: its return and the readings
`p_last`, `p_refusals`, `p_why`, `p_tph`, the fourteen `p_out`, the five `p_count`, `p_kind` and the three
`p_phase`. *Hashed*, for `each`, `search`, `corners` and `chain`: one FNV-1a 64 (B11's) that takes, after each
call, its return (four bytes, or `p_c2`'s eight), `p_last` (four bytes), `p_tph` and the fourteen `p_out`, each
number in its little-endian bytes; the hash is recorded after every 4,096th call and after the last, with the five
counts and `p_refusals` at the end. A record holds readings and no word of memory: before a boot `p_last` is −1 and
the word `plast` is 0.

**B14. The referee.** `Mirror` gains the reader in `src/water5/phase.rs`, held the other way: the sheet parsed into
records of its own, and no buckets. After the hint and its neighbours a read tests every element in the order of
its index at the first width, then every element at the second. It forms the shapes, the enthalpies, the bounds and
the digest from its records. `examples/pin5p.rs` writes `kernel/pins5p.json`; `tests/kernel5p_ref.rs` is P0.

**B15. The cost's programs.** `bench5p.wat` is a module of its own that imports `p_vu` and nothing else; its
`run(n)` calls `p_vu` on `n` records of its own memory, each a `v`, a `u` and a hint, so a read is timed with a
call between two modules and no step into the host. `step_time5p.mjs`: seed 11. *The pool*: 1,024 elements, each
`e = below(ne)`, again until it has four nodes. 65,536 records: `e` the pool's element at `below(1024)`, the place
`(0.25 + 0.5·frac(), 0.25 + 0.5·frac())`, the hint `e`; 32 passes not timed, then 32 timed in one call: 2,097,152
reads. It reports beside it, and these gate nothing: 65,536 records of the whole sheet, the generator running on
(`e = below(ne)`, again until it has four nodes, the same place and hint), 32 passes timed after 32 not timed; the
pool's records with the hint −1; `p_tp(300.0, 101325.0)` 200 times; `p_boot`; `p_digest`.
`examples/step_time5p.rs`: the pool's hinted reads on the referee, under release. Five runs each in turn, each in
a process of its own, with nothing else of the session's running; the medians are read. The pool is §2's: a run of
the engine reads from 770 elements at most.

## 5. Done when

`gate5p.mjs`; P0 is `cargo test --release -p holon-kernel-ref --test kernel5p_ref`. The gate holds water's equation
for itself: `iapws95.mjs`, IAPWS-95 written from the release's table of coefficients, green first on the release's
own check rows (at 300 K and 996.556 kg/m³, and at 500 K and 0.435 kg/m³: the pressure and the entropy to nine
digits).

| test | green iff |
|---|---|
| P0 the referee | (a) every pin file from `pins5.json` to `pins5t.json`, written again by the changed referee, is byte-unchanged (`kernel5t_ref`'s C0 on this referee), and `pins5p.json` is what this reader computes; (b) *the two inverses agree*: for every answered read of `each`, the state read by volume and energy and the state read again by its own pressure and enthalpy have temperatures within `4.0e-9·ΔT` and volumes within `4.0e-9·Δv`, `ΔT` and `Δv` the element's own ranges; (c) *the forward map*: at the nine places of every four-node element the read gives back the place: `OUT[3]` and `OUT[4]` within 1.0e-9 of `s` and `t`, in elements of shape 0; (d) no `OUT` is a NaN in any script; (e) on `bent`'s sheet the place covered twice is read within 1e-12 of B5's first root, by the hint and by the search |
| P1 bits | the module equals the referee's pins after every call of every script of B12: each record in full, each hash, the counts, the digest |
| P2 nothing moved | the four older modules and their fragments are the committed bytes; `gate5t.mjs --no-cost` on `kernel_s5p.wasm` reads C1 to C6 green with no sheet booted; in every script the memory below 0x23B0000 is the same before the boot and after the last call, the sheet's bytes in memory are the ones written (the file's, and in `bent` its own), the regions from `$PSHP5` up are after the last call what they were after the boot, and every byte of `$PH5`'s region that B2 does not name is 0 |
| P3 the sheet | from the file's bytes and from memory after the boot, in the gate's own arithmetic: (a) the file's sha256 is §1's; (b) every index and field as B4 demands; a neighbour is what B3 says; no two nodes are the side of more than two elements; in every element of shape 0 the four corner triangles `abd`, `bca`, `cdb`, `dac` have areas of one sign in the plane of volume and energy, none 0, and every three-corner element and triangle has an area that is not 0; (c) by bits: in a two-phase element `T` and `p` are equal at `a` and `d` and at `b` and `c`; in a triangle at all three nodes; and at any two nodes that are one place; (d) the shapes, `HLO`, `HHI`, the bounds and the seven words in memory are the gate's own by bits, and so are both grids' starts and lists and every row of the table, with every byte of the table's region past the last element's row 0, after the boot and after the last call of every script, `refuse`'s boot, which follows fourteen refused ones, and `bent`'s boot of its own sheet among them; (e) at every steam and liquid node the gate's IAPWS-95 at the node's density and temperature gives its `u` within 1e-11 of `abs(u) + R·T` and its `p` within 1e-11 of the sum of the sizes of the terms it is summed from, or within 1e-6 of `p` at a node on a phase line; at the two ends of every boiling tie-line the two phases' Gibbs energies are equal within 1e-9 of `R·T`; (f) *Clapeyron*: in every two-phase element the line's slope between its rows, `(p_b − p_a)/(T_b − T_a)`, is not under the lesser nor over the greater of the two rows' own `Δh/(T·Δv)` by more than 1e-5 of the greater's size; at the dome's top, the one row whose two corners are one place, `Δv` is 0 and the row's own slope is the gate's IAPWS-95 slope of the pressure with the temperature at that volume, a central difference over 2e-4 K; the one element of the liquid with ice VII between 354.473 K and 354.973 K, which holds the declared step, by 1e-3; (g) at the middle of every steam and liquid element of one phase the sheet's temperature is within 0.1 K of the gate's IAPWS-95 solved for the temperature at the same volume and energy; 0.246 K where the element lies between the rows at 646.85 K and 647.096 K |
| P4 the reads | in the gate's own arithmetic, at every answered call of `each`, `search`, `corners`, `chain` and `edge`: (a) the answer gives the question back: for a read by volume and energy `abs(Σ OUT[5+k]·OUT[8+k] − v) ≤ 4.0e-9·Δv` and the same with the energies and `u`, `Δv` and `Δu` the element's box; for a read by pressure and enthalpy `abs(Σ OUT[5+k]·(OUT[11+k] + p·OUT[8+k]) − h) ≤ 4.0e-9·(HHI − HLO)`, and `OUT[1]` is `p` within 4.0e-9 of the element's range of pressure; (b) each share is from 0 to 1 and the three sum to 1 within 2^−50, or within `1.0e-9 + 2^−50` in a triangle whose first share was held at 0; (c) `OUT[0]` is not under the least nor over the greatest `T` of the element's nodes by more than 1e-12 of it; (d) in `each`, every read with a hint inside its element returns the hint, every read with none at a middle returns its element, every read by pressure and enthalpy returns the element the volume and energy gave, and `p_c2` is above 0 in every element of one phase; in steam and the liquid under 600 K its root is within 10% of the gate's IAPWS-95 sound speed; at the middle of the side from `b` to `c` of each of the 434 two-phase elements the read is no one-phase element's, and `p_c2` is 0.0 at one of them at least; no `p_c2` of any script is under 0; (e) in `edge`, `npass2` ends above 0 and `nhint` at 0, and each read with the hint is the read with none before it by bits; in `chain`, `nnb` ends above 300,000 and `nsearch` at 0; (f) in `lines`, of the 49 reads a thousandth over a lens's pressure 41 are answered by the lens's element, with `OUT[1]` the pressure asked by bits, `OUT[4]` 1, the shares 0 and 1 and the lens's temperature within 1e-9 of itself, and the other 8 by an element of one phase; (g) in `bent`, the read with the hint and the read with none are one state by bits, at a place within 1e-12 of B5's first root on each axis; the read by its pressure and enthalpy is that place within 1e-9; the place past the fold returns −1. The bar 4.0e-9 is the second width twice over: a point is accepted at most 1e-9 of the box outside, in each of `s` and `t`, and is then brought to the element's edge |
| P5 the demo | `heat`: every read answers; from one read to the next the temperature never falls by more than 1e-8 K (the second width times the tallest element, 10 K); the reads inside ice Ih with the liquid stand within 1e-9 K of one temperature, which is within 0.1 K of 273.152519 K, and `scenes`' `p_lens(101325.0, 1)` gives a heat of melting, the difference of its two phases' `OUT[11+k] + p·OUT[8+k]`, within 0.5% of 333.43 kJ/kg; the reads inside steam with the liquid stand within 1e-9 K of one temperature, at which the gate's IAPWS-95 gives, at steam's volume, a pressure within 0.5% of 101,325 Pa, gives, solved for the liquid's density at 101,325 Pa, a volume within 1e-4 of the read's, and gives the two phases Gibbs energies equal within `(Δh/T)·0.1 K`. `press`: the liquid for `k` up to 24, ice VI from 25 to 53, ice VII from 54, and the density rises at every step. `scenes`: the first eleven answer within 1e-6 K of the temperature asked, the next four return −1, and the two lenses are steam with the liquid and ice Ih with the liquid. `triple`: each place reads its own element, the three shares within 1e-12 of the place's weights, `T` and `p` the triangle's by bits, `p_c2` 0.0; each of the 24 places on a side from outside it reads its hint, with the first share 0.0 by bits and `T` and `p` the triangle's by bits; the eight triangles' `T` and `p` are §2's table to its digits. `lines`: steam's line is found at 49 of the 64 pressures and its temperature rises at every step; the melting line is found at 44, and its temperature falls at the first 35 steps and rises at the last 8 |
| P6 the refusals | `refuse`: every return, `pwhy` and `prefusals` as B12 counts them; no refused call changes another word, and seven of them are made while a state is held; after the boot refused with code 8 every word but those two is 0; after each of the fourteen refused boots no byte of the table is set |
| P7 regime | no imports; the validator's flags pass; memory `1041 1041`; every base B1's; every region pairwise disjoint and inside the memory; the exports are the clock's and B1's |
| P8 cost | the median time a read of B15's 2,097,152 of the pool is at most 48 ns |

**Planted faults** (`plants5p.mjs`; caught when any test is red; a plant nothing catches is a missing test): the
discriminant read as `k1·k1 − 2·k0·k2`; the second root tried first; the first width read as 1e-9; the second width
read as 1e-14; an element's box grown by 0; a bucket's list read one entry short; the hint's fourth neighbour not
tried; a hint above `ne` not turned away; steam's pressure interpolated as the others'; a two-phase element's
shares swapped; slot 12 written with side `a`'s energy; a triangle's first share not held at 0 from below; the step
at the dense side answered with the element's own pressure; `p_c2` with `p·pu + pv`; `p_c2` not held at 0 from
below; `p_tp` with 79 halvings; `p_tp` returning the warm end; `p_lens` mode 1 taking steam's elements; a node with
`p = 0` booted; an element with `n1 = n0` booted; a sheet one byte short booted; a second boot not refused; the
boot's counts not set to 0 before a grid is counted; a NaN read and not refused; a refused read clearing `OUT`; a
read writing the clock's first word; the digest without `HHI`. Eleven of the table and the hint, whose test and
state B8 writes a second time from the table's row: the hint's discriminant read with a 2; the hint's second root
tried first; the hint's own width read as 1e-9; the hint's state with steam's pressure interpolated as the others',
with a two-phase element's shares swapped, with slot 12 written with side `a`'s energy, and with `T_b` taken from
the row's `u_b`; the hint's test taking `gy` for `gx` in `k1`; a row's `c1` laid as `ex·fy + ey·fx`; the first
element's row not laid; the table laid before a grid's list is counted. Three more, so that each part of P2 and P8
has a fault that turns it red: an older module with one byte changed; the clock's tick writing `$PH5`, read with
`gate5t.mjs`; an idle loop in every read, read with the cost. 41 in all.

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| time of a read with its hint, on the module | 45 ns, an estimate; 314 ns in JavaScript | 48 ns (P8) | each element's numbers of `inv` are laid in a table at the boot and the hint's test reads them. The build's first text formed them at each read and missed the bar, so the table is in B4 and B8 now; no reading moved, and the pins stand as written |
| time of a read with no hint | 1.5 µs, an estimate: 57 elements tried | none: one read in 550 to 4,500 | reported |
| time of `p_tp` | 40 µs, an estimate | none: it is asked when a control moves, not in a tick | reported |
| time of `p_boot` and of `p_digest` | 20 ms and 5 ms, estimates | none | reported |
| the referee's P0, wall time | 2 minutes, an estimate: 117,000 reads over every element | none | `each`'s reads with no hint are taken at every fourth element |
| the module's bytes over the clock's | 7,000 to 11,000 | none | reported |

The sheet's distance from its sources, the plateaus and the counts of B12 are not here: they were read in scratch
before this brief (§2), on the arithmetic the referee and the kernel are built to, and P3 to P5 hold their bars.

## 7. Tasks

1. Referee: `src/water5/phase.rs` (the sheet's records, the boot's checks, the two element tests, the reads, the
   sound speed, the state at a temperature and a pressure, the lens, the digest); the scripts;
   `tests/kernel5p_ref.rs` (P0 a to d); P0 green.
2. Pins: `examples/pin5p.rs`; `pins5p.json`; `PINS5P_SHAPE.md`.
3. Kernel text, by hand: `src_s5p/00_memory.wat`; `src_s5p/9e_phase5.wat`; `build_s5p.sh`.
4. Tests: `iapws95.mjs`; `gate5p.mjs` (P1 to P7 in its own arithmetic); `bench5p.wat`, `step_time5p.mjs` and
   `examples/step_time5p.rs`; P8 on a quiet machine.
5. Planted faults: `plants5p.mjs`, run until every fault is caught: each one that nothing catches is given its
   test, and B12's scripts and the pins are written again once for all of them.
6. Ship: `S5P_RESULTS.md`; the CI block; the register's statement; `CAMPAIGNS.md`; the sources read and credited.
