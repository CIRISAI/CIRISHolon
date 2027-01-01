# Brief 50: a star that burns

A draft for the research lead's word. Nothing of it is built. Build mode (the research lead's word of 2026-12-23). On
2026-12-30 the research lead wrote: "I want to ask the game session to build a real sun, so we need fusion working and the
resulting dynamics". The game is brief 47's, "Throw it in". This file says what a sun is on the kernel, what it stands on,
what has to be ruled before the build, what each number owes, and the tasks, for the game session and for the kernel's.

**Where a number comes from.** A number with a file beside it is copied from that file. **(m)** marks a number from memory:
nobody has read its source for this draft. **(c)** marks arithmetic made for this draft, and §8 shows it. A (c) that rests on
an (m) is as good as that (m). Task 2 reads each (m) off its source, with the page, before it is typed into any code.

## 1. What it does

In brief 47 the water keeps its volume, the planets of B13 are parcels that only their own pull holds together, and there "The
kernel carries no heat here". A star needs the three things that those worlds leave out, and one that no tier has:

- **A gas that squeezes.** A parcel's room comes from its pressure and its heat. Pressed, it is denser and hotter. Let go, it
  swells and cools.
- **Heat in a world that its own pull holds.** The gas's heat is what holds the star up against its own weight. The pull,
  the pressure and the heat are in one step of the kernel.
- **Fusion, with its books.** Where the gas is hot and dense enough, hydrogen becomes helium. Each reaction counts its words,
  its charge and its light particles in whole numbers, and the mass that is gone is heat and neutrinos.
- **Heat carried out and shone.** Heat leaks from cell to cell, hot parcels rise and cold ones sink, and what lies open to
  space glows in the colour of its heat.

**The demo.** One world more on the page, "A sun":

- **Light it.** A cold cloud as wide as the box falls together, heats, and lights at its middle.
- **A sun in balance.** Left alone it keeps its size. The page can cut it open and show heat, weight and burning inside.
- **Squeeze it.** A hand that presses it makes it hotter, it burns faster, and it pushes back and swells past where it was.
- **Take heat away.** The wand cools it, it shrinks, and it ends hotter than before.
- **Throw a planet in.** A giant like Jupiter goes in as gas and its fall is heat. The Earth weighs less than one parcel
  (§3, item 4), so it goes in as a point with its weight and its fall, and the page says how many years of sunshine it was.
- **A heavier star.** Two suns' weight in one ball shines far more than twice as bright and is used up sooner.
- **Too light to light.** A cloud of a twentieth of the sun's weight falls together, glows from its fall and never lights.
- **When the hydrogen at the middle is gone.** The middle shrinks and heats, a shell round it burns, and the star swells. When
  its skin comes to the wall of the box the page says that this tier ends there (§3, item 12).

**Not in it:** charge that pulls on charge, so no plasma waves, no magnetic field, no spots, no flares and no wind; the
hydrogen near the skin that takes back its electrons; how the light of each colour goes through the gas; white dwarfs,
supernovae, neutron stars and a hole that a star leaves; nuclei past oxygen; the pull of general relativity; a rate, a binding
or a leak that follows from the walk. The flow stays the declared model inside `TIERS.md`'s fence, and so does all that is
added here.

## 2. Basis

| it stands on | where | its number |
|---|---|---|
| a nucleus is built from words; its charge is the sum of theirs and its mass their count over three | `S3C_RESULTS.md`; `NUCLEUS.md`, B2 to B5 | charge `Z`, whole, for 2,144 nuclei; the count is the mass within 0.78% |
| what the declared mass leaves over the count, for S3's ten nuclei | `S3C_RESULTS.md`, "The ten nuclei" | hydrogen-1 +7.2890 MeV, helium-4 +2.4249, carbon-12 0, oxygen-16 −4.7370 |
| S3's declared table and the bindings that form from it | `S3_RESULTS.md` | helium-4 28.2957 MeV, carbon-12 92.1617, oxygen-16 127.6193 |
| an up and a down on the same places differ in one bit, the beat | `NUCLEUS.md`, B2; `Forced.lean`, `forced_charge` | ups 14, 13, 11; downs 6, 5, 3; the charge is `6b + 2·(places) − 6` in sixths |
| charge kept to the unit on the walk's own links | `Q1_RESULTS.md`, on the branch `claude/plasma-q1` and not on main | 0 open sites once a set is laid, after each of 288 calls of 20 scripts |
| a planet of parcels that only their own pull holds together | `SPLASH.md`, B13 | the pull inside within 94.4% to 106.2%, outside within 2.2%; 12 km longer after 100 s of play |
| motion lost in a blow is heat afterwards | `SPLASH.md`, B13 | 93.5% to 105.4% |
| every parcel and all heat counted after every call | `w_owed`; `S8A_RESULTS.md`, P5 | 0 at 432 records |
| the module equals its referee to the bit | `S8A_RESULTS.md` | 46 scripts, 80 worlds of rough play |
| a step of 45,632 parcels on one core | `S8A_RESULTS.md` | 2.67 ms at rest |

**What the count and the table give together (c).** Four hydrogens and one helium-4 hold twelve quark words each, so the count
releases nothing. The declared masses do:

| in | out | words | the energy, from S3C's column | from S3's masses |
|---|---|---|---|---|
| 4 hydrogen-1 | helium-4 | 12 and 12 | 4 · 7.2890 − 2.4249 = 26.7311 MeV | 26.7310 MeV, 0.7119% of the mass |
| 3 helium-4 | carbon-12 | 36 and 36 | 3 · 2.4249 = 7.2747 MeV | 7.2747 MeV |
| carbon-12, helium-4 | oxygen-16 | 48 and 48 | 2.4249 + 4.7370 = 7.1619 MeV | 7.1619 MeV |

The 26.7310 is not helium-4's binding. S3's 28.2957 is counted from two protons and two neutrons. A star has four protons, and
a neutron weighs 0.7823 MeV more than a hydrogen in S3's table, so 28.2957 − 2 · 0.7823 = 26.7310.

**The weak step as words (c).** In the first row two ups become downs: 14 becomes 6, and 4 sixths of charge become −2. The
masses of S3 are those of whole atoms, with their electrons. So the row takes in four electrons and gives out two electrons
and two neutrinos, and the two positrons that real chains make on the way have met two electrons. As words, an electron, word 0,
becomes a neutrino, word 8: −6 sixths become 0. One beat bit leaves a quark's word and enters a lepton's. The words, the
charge and the beat bits are the same before and after, in whole numbers. The kernel session holds this reading of words 8
and 15, the neutrino and the positron, to `Forced.lean`'s `forced_is_generation` before it writes the books (task 3).

**What it does not stand on.** No result of the walk gives a force between two nucleons, a rate of fusion, a weak rate, a force
between two charges, or how light goes through a gas. S3 "refuses in two ways", and helium-3, `(2, 3)`, is one of the nuclei
its own test sees refused (`engine/SCAFFOLD.md`, N4). No tier of the kernel holds a gas that squeezes at this size.

**What each number owes.** The charge and the count of words are the walk's tiers' own, and so is how many free pieces a
kilogram of hot gas has: a nucleus and its electrons, 2 for one hydrogen, 3 for a helium's four, 7 for a carbon's twelve.

- *The energy* is declared with S3's masses. `TIERS.md` says it of the nucleus's row: "no record gives the force between
  nucleons". It is the binding, which brief 10 says its tier "owes upward" (`NUCLEUS.md`, §3, item 3), and the nucleus
  path's to derive (`CAMPAIGNS.md`, campaign 28). The walk's
  own read of what closing costs is WORD-COST-4's, `5.2613` against `16/3` for the sixteen (`STEELMAN.md`). It is a read
  of the sixteen and of no nucleus, and its next order is campaign 139's.
- *The rate* has two parts. How seldom two charges come through their barrier follows from the charges and the counts, once
  the force between charges is an inverse square: the 3.37 of §3, item 7 is (c) from `Z = 1`, `A = 1` and the declared strength
  of the electric force. That force is the links' own step, B7b in `GANTT.md`, which is blocked on B7a and A13a. How often
  two protons that meet turn an up into a down is the weak step. Whether an encounter changes a charge at all is A10's
  to decide, and A10 is blocked on A9a and A9b. The number in front of the law is declared until then.
- *How fast heat leaks* is declared, from tables of how gas holds light back. The plasma tiers after Q1 owe it, and
  `CERTIFY.md` on Q1's branch lists what each is held to.
- *The gas's own law*, light's push and the push of pressed electrons are textbook laws with known constants, declared.

## 3. To be ruled before the build

1. **The tier's name, and what it forks.** S8c, a fork of S8a's fragments, with its own fork of the referee
   `holon-splash-ref`. Proposed: S8c and S8b (brief 49) are brothers. Neither waits for the other and neither holds the other's
   laws, since a star has no pieces and no kindling, and a pool has no fusion. S8a stays pinned byte for byte.
2. **A gas that squeezes.** Proposed: the pressure of a cell is `ρ k T n + a T⁴ / 3`, with `n` the free pieces a kilogram, taken
   from the counts of §2, and the second term light's push. The heat of a parcel is that of both. Light's push is 0.07% of the
   sun's at its middle (c), and near a tenth of a star of 20 suns (c), so a heavy star is wrong without it. S8a's solve for a
   pressure that keeps the volume (calls 6 and 7) goes. The new pressure is read from the state and pushes at once. That
   is open to a star and shut to a pool: sound crosses 0.20 of a cell in a step at the sun's middle (c), since the pull and
   the heat of a star in balance run at like speeds.
3. **Electrons pressed together.** Proposed: in, as one term for cold electrons, `10.0 (ρ/μ)^(5/3)` MPa·m⁵/kg^(5/3)
   with `μ` the count for each electron (c), joined to the hot electrons' push by the root of the sum of squares (m). Without
   it every cloud lights in the end, however light, and the dare "Too light to light" gives a wrong answer. With it a ball of
   0.05 suns never passes 1.7 million K at its middle, and one of 0.1 suns can reach 4.4 million (c). At the sun's middle the
   term alone is a tenth of the pressure (c). White dwarfs stay out: one is a hundredth of the sun's width (m), a seventh of
   a cell, and its electrons near light's speed need another law.
4. **The cell, the second and the parcels.** The sun does not fit B13's box: its radius of 696,000 km (m) is 1,038 of B13's
   cells of 670.6 km, and the box is 56 wide. Proposed: 14 cells to the star's radius, so a cell of 49,714 km, with as much
   room again on every side for a cloud and a star that swells. A second of play is 20 minutes: a fall through the star then
   lasts 1.33 s, where the Earth's lasts 1.34 s in B13 (c). Another star gets its cell and its second by the same two rules.
   - **Every parcel weighs the same**, as in B13. At the Earth's parcel of B13 a sun takes 5.7 billion parcels (c), and the
     tier holds 98,304 (`STUFF.md`, §3, item 6). Proposed: 45,000 a sun, so that two suns fit. A parcel is then 7.4 Earths, and
     Jupiter is 43 parcels (c).
   - **What that costs in sight.** The mean is 3.9 parcels a cell. The middle of the sun is 107 times as dense as its mean (c
     from m), so a cell there holds about 400. Outside seven tenths of the radius lie two thirds of the room and one
     hundredth of the weight (c, for Eddington's ball): 490 parcels in 7,550 cells. So the outer third is thin and rough.
     The remedy, if the look asks for it, is parcels that weigh less there. It gives up "every parcel weighs the same".
5. **Three clocks.** The pull's is 26.6 minutes, the leak's 31 million years and the burning's 7.5 billion, a tenth of the
   hydrogen for the sun (c from m). No play can show the three at one pace. Proposed:
   - The pull runs at 20 minutes a second of play, and is never sped up beside that.
   - The leak and the burning run faster by **one** factor, 2.75·10¹⁰, so that the leak's clock is 30 s of play (c). One factor
     for both leaves the balance as it is: what burns in a second is what leaks out in a second.
   - The burning's clock would then be 2 hours (c). So the page skips time: of twelve nuclei that burn, one heats the gas, and
     what the other eleven gave is booked as shone in the time that play skipped. The hydrogen is used up in 10 minutes (c) and
     the books stay whole. The factor 12 is a choice, and nobody's law.
   - The page shows all three: a clock in minutes for the fall, one in millions of years for the leak and one in billions
     for the hydrogen, and it says in one line that heat runs fast here, as B13's lava does.
   - What the speed costs: so much heat in so little time drives the gas about a third as fast as a free fall (c), where the
     real sun's rises and sinks far slower. A slower leak calms it, by the cube root. §4 reads it.
6. **Which reactions, in which order.** S3's ten are hydrogen-1, helium-4, lithium-7, beryllium-9, boron-11, carbon-12,
   nitrogen-14, oxygen-16, fluorine-19 and neon-20. Proposed order:
   - first, four hydrogens to a helium, as one step. **It needs no new row**;
   - second, the same step helped by carbon, which heavy stars burn by. Its books are the first one's, with carbon counted and
     given back. It needs no new row either;
   - third, three heliums to a carbon and a carbon and a helium to an oxygen, for what comes after the hydrogen. No new row.

   The steps between need rows that S3 lacks. The proton's chain: hydrogen-2, helium-3, beryllium-7, beryllium-8 and boron-8.
   The carbon's: carbon-13, nitrogen-13, nitrogen-15 and oxygen-15. Proposed: they wait. They give the neutrinos' shares and
   the helium-3 that gathers, and no picture on the page needs them. When they come, they come as a table beside S3's, each
   number read off its source with its page, and S3's bytes stay.
7. **The rate.** Proposed: the handbook's law, declared, for the power of a kilogram of gas:

   `0.00257 · ρ · X² · T₉^(−2/3) · exp(−3.381 / T₉^(1/3))` W/kg

   with `ρ` in kg/m³, `X` the share of hydrogen and `T₉` the temperature in billions of K (m). The barrier alone gives 3.372
   in place of 3.381, from the count's masses (c). At the sun's middle (150,000 kg/m³, 0.34 hydrogen, 15.7 million K, all m)
   the law gives 0.00097 W/kg (c), and the power goes as `T^3.8` there. The carbon's has 15.19 from the barrier and goes as
   `T^19.6` (c), so it takes over in a heavy star. The number in front of it is read with the rest. What it owes is in §2.
8. **The neutrinos.** Proposed: they leave the books at once, as steam that leaves at the top is counted now: their count, two
   for each helium made, and their energy, about 0.53 of the 26.73 MeV (m), 2.0%. The page draws them as a faint light that
   goes straight through, or does not draw them.
9. **How heat moves.** Proposed: by three ways. The leak from cell to cell, at light's pace through the gas, `16 σ T³ / (3 κ ρ)`
   times the slope of the heat (m), with `κ` declared as two terms, one the same for all gas and one that falls as the
   gas heats (m), and with a cell giving no more in a step than evens it out with its neighbours. The parcels' own rising and
   sinking, which the step does by itself. And the glow: a cell that is open to space sheds by Eddington's rule for a skin that
   light comes through (m). A cell is far thicker than the sun's skin, so the colour on the page is that of the power shone,
   without the factor of item 5, over the ball's surface: 5,771 K for the sun (c from m), and never a cell's own heat.
10. **Where the pull is worked out.** In B13 the page's JavaScript solves it and writes it into the kernel's memory. Proposed:
    in S8c it is a call of the module with its twin in the referee, on B13's grids. The balance of a star is the pull against
    the pressure, and a law that decides it belongs under the same bits.
11. **Who builds what.** Proposed:
    - *The kernel session:* the reactions' books, a module S3f on S3C's fragments unchanged. For each reaction it checks the
      words, the charge, the beat bits and the light particles in whole numbers, takes the energy from the declared masses,
      and refuses one that does not close or has no row. And the plasma tiers beneath, by their own briefs.
    - *The game session:* S8c, its referee, its scripts and its page. It takes the energies and the free pieces from S3f's pins
      and types none of them.
12. **Where the tier ends.** Proposed: a star whose skin comes within two cells of the wall, or whose middle is held in one
    cell, is past what the grid tells apart. The page says so and offers to start over. A sun swells to 2 of its radii at the
    wall (c), and a red giant is a hundred or more (m), so no red giant is shown whole.

What is the research lead's besides: the world's name, its dares, and whether the page shows it before the second reaction is
in.

## 4. Numbers nobody has read

| number | its bar | if it is missed |
|---|---|---|
| a step of S8c with one sun of 45,000 parcels, the pull and the heat in it, on one core | S8a's 6 ms | the pull on every second step; then half the parcels |
| the radius of a ball at rest over 100 s of play, 75 falls, with nothing burning and nothing leaking | within 0.5 cell, what the grid tells apart (`SPLASH.md`, P0) | the push and the pull are laid on the same faces; then more cells to the radius |
| in balance, twice the gas's heat plus the pull's energy over the pull's; with motion, light and pressed electrons, `3 ∫P dV + 2K + W` over `W` | 0, within 6.2%, the largest error of B13's pull inside a body | as above |
| the middle of a ball of gas of one even mixing (`P = K ρ^(5/3)`): how dense, how hot | Lane and Emden's: 5.99 times the mean; 7.54 million K for the sun's weight, radius and mix (c); within 6.2% | more cells to the radius |
| the middle of the sun when it burns in balance: how dense, how hot | what the same laws give when they are solved in shells, a second road (task 5). The bar's width is owed there. The real sun's 15.7 million K and 150,000 kg/m³ (m) stand beside it and are no bar | the shells and the grid are compared layer by layer |
| the power shone by a ball of two suns over that of one, with the first term of `κ` alone and no push of light | 8, since the power goes as the cube of the weight there (c); its width is owed by task 5 | the leak's step is mended |
| the power shone by the sun, without the factor of §3, item 5 | the shells' (task 5). The real 3.83·10²⁶ W (m) stands beside it | the numbers of `κ` are read again |
| the thermostat: a sun in balance, pressed to 0.95 of its radius and let go | the signs: hotter, more power, then wider than before, and back to within 0.5 cell | the clocks of §3, item 5 stand too near each other: a slower leak |
| the sun from which heat is taken slowly: what its gas holds afterwards | more, by as much as was taken, within 6.2% (the rule of the third row) | as the third row |
| the share of motion in the energy of a sun in balance | none known: 13% is the size worked out in §8 | a leak's clock of 120 s brings the size to 5% (c), and the page skips more time |
| the life of the hydrogen at the middle, on the page's clock | the energy of the hydrogen that is gone, over the power: a sum of the books, exact | the books are mended |
| the books after every call: parcels, heat, each kind of nucleus, words, charge, and what left as light and as neutrinos | 0 owed | the call that owes is mended |
| the lightest cloud that lights | it is over 0.05 suns, whose middle never passes 1.7 million K (c). The width between it and 0.1 is reported | the pressed electrons' term is read again |
| a step on a phone | 16.7 ms | half the parcels |

A bar whose width is owed is written into this table before the run that reads it (`BUILD_MODE.md`, rule 8).

## 5. Done when

S3f: its gate reads each reaction of §3, item 6 closed in whole numbers, its energy equal to the test's own sum over S3's bytes,
and every reaction that does not close refused; S3's and S3C's pins stand byte for byte.

S8c: the referee's laws hold, those of §4 among them that have a bar; the module equals the referee to the bit on its scripts
and on rough play; the books close at every record in the gate's own whole numbers; the cost is under its bar on a quiet
machine; S8a's pins stand byte for byte; every test has its planted fault; the page plays every dare of the demo and its own
test passes, and it says that heat runs fast, that time is skipped, and which numbers are declared.

## 6. Tasks

1. The rulings of §3.
2. Every number marked (m), read off its source with its page: the sun's weight, radius, power and mix; the rates; `κ`; the
   neutrinos' share; the constants. What is not read is not typed.
3. The kernel session: S3f's brief, its referee, its fragment by hand, its gate and its planted faults.
4. The referee of S8c: the gas's law, the pull as a call, the leak and the glow, the burning from S3f's pins, the two factors
   of the clocks, the books of nuclei.
5. The second road: the same laws solved in shells, from the middle out, in the referee's tests. It gives the bars of §4 that
   are owed and their widths, each written down before the grid is run.
6. The module's fragments by hand, call by call against the referee. Of S8a's, the memory, the splat, the carrying and the
   readings are forked; the pressure's two solves and the ice go; the pull, the gas, the leak and the burning are new.
7. Scripts, pins, gate, the step's timer, the planted faults: a charge that does not close, a positron booked twice, heat for
   eleven nuclei paid to the gas, a rate with its sign turned, light's push left out, a leak that passes even, among them.
8. The page's world: the cloud, the sun, the cut through it, the three clocks, the dares, the words.
9. Results, the register's statements, `CAMPAIGNS.md`, the rows of `PRIOR_ART.md`, the CI blocks.

## 7. Credit

Everything here that a star does is known, and none of it is called new. Each line is **from memory, not read**: no paper was
opened for this draft. A search is not proof of absence, and none was made.

- That a star is gas in balance between its weight and its heat, that light carries the heat out, and that its power goes with
  its weight: Eddington (1924, 1926). Balls of gas under their own weight: Lane (1870), Emden (1907).
- That a star shines from its own shrinking for a while: Kelvin and Helmholtz.
- How a charge comes through a barrier too high for it: Gamow (1928). That stars burn by it: Atkinson and Houtermans (1929).
- Two protons to a heavy hydrogen: Bethe and Critchfield (1938). The carbon's round: von Weizsäcker (1938), Bethe (1939). Three
  heliums to a carbon, and how the charges round a nucleus help: Salpeter (1952, 1954).
- When gas begins to rise and sink by itself: Schwarzschild (1906). Pressed electrons, and stars held by them: Chandrasekhar
  (1931). The sun's middle and its neutrinos, number by number: Bahcall.
- Stars made of particles: Lucy (1977), Gingold and Monaghan (1977). Theirs carry a width of their own; ours lie on a grid.
- The parcels, the grid, the pull and the blow are credited in `PRIOR_ART.md`, C117 to C131 and C134 to C139. The rows for this
  brief come after them, each with the state of its reading.

## 8. The arithmetic

From memory, and used below: `G = 6.674·10⁻¹¹`, `k = 1.3806·10⁻²³ J/K`, `u = 1.6605·10⁻²⁷ kg`, `c = 2.998·10⁸ m/s`; light's
constants `a = 7.566·10⁻¹⁶` and `σ = 5.670·10⁻⁸`; the electric strength 1/137.036; the electron's mass `9.109·10⁻³¹ kg`; the
sun's weight `1.989·10³⁰ kg`, radius 696,000 km and power `3.828·10²⁶ W`; its mix 0.71 hydrogen, 0.27 helium, 0.02 the rest;
its middle, `2.3·10¹⁶ Pa`, 15.7 million K, 150,000 kg/m³, 0.34 hydrogen; Jupiter's weight `1.898·10²⁷ kg`. From `SPLASH.md`,
B13: the Earth's `5.98·10²⁴ kg`, 6,371 km and 17,130 parcels.

| what | how | gives |
|---|---|---|
| fusion's energy | `(4 · 1.00782503207 − 4.00260325413) u` = 0.02869687 u (`holon-chem`'s `NUCLEI`), at S3's 931.49410242 MeV (`nucleus3.rs`, `U_MEV`) | 26.7310 MeV; 0.7119%; 6.40·10¹⁴ J a kilogram of hydrogen |
| why a star has to squeeze | a ball of the sun's mean, 1,408 kg/m³, that keeps its volume: `(2π/3) G ρ² R²`; its heat with 1/0.61 free pieces a `u` | 1.34·10¹⁴ Pa and 7.0 million K, 171 times and 2.2 times too low |
| Eddington's ball (Lane and Emden, 3), and the evenly mixed one (3/2), for the sun's weight and radius | the equation stepped out from the middle, 10⁻⁴ a step | 54.18 and 5.99 times the mean; 12.0 and 7.54 million K |
| the fall's clock | `sqrt(R³ / G M)`; the sun, the Earth | 1,594 s and 805 s: 1.33 s at 20 minutes a second, 1.34 s at 10 |
| the leak's clock | `G M² / (R L)` | 9.9·10¹⁴ s, 31 million years |
| the burning's clock | a tenth of the weight (m), 0.71 of it hydrogen, times 6.40·10¹⁴ J/kg, over `L` | 7.5 billion years, 238 times the leak's |
| the factor of the clocks | 9.9·10¹⁴ s over 30 · 1,200 s; then 238 · 30 s, and that over 12 | 2.75·10¹⁰; 7,145 s; 595 s |
| the unit of energy | a cell a second is 41.4 km/s | (41.4 km/s)² = 1.72·10⁹ J/kg; the pull at the sun's skin is 7.9 cells/s² |
| sound at the middle | `sqrt(5/3 · 2.3·10¹⁶ / 150,000)` = 506 km/s | 12.2 cells/s, 0.20 of a cell in 1/60 s |
| what comes from far, at the skin | `sqrt(2 G M / R)` = 618 km/s | 14.9 cells/s, 0.25 of a cell in 1/60 s |
| the room for heat | S8a's 32 bits, with 1,024 J/kg a unit in place of 1/256 | 2.2·10¹² J/kg, nine times the middle's 2.3·10¹¹ |
| the burning in one step at the middle | 0.00097 W/kg · 2.75·10¹⁰ · 20 s | 5.4·10⁸ J/kg, 0.23% of the heat there |
| the gas's speed under the sped leak | the cube root of 1.33 s over 30 s, in free falls; its square for the motion's share | 0.35; 0.13. With 120 s, 0.22 and 0.05 |
| the barrier's number | `3 (E / 4 k T)^(1/3)` at 10⁹ K, `E = 2 m c² (π Z₁ Z₂ / 137.036)²`, `m` the shared mass of the two counts | 3.372 for 1 and 1; 15.19 for hydrogen and nitrogen-14 |
| light's push | `a T⁴ / 3` over the middle's; Eddington's quartic with 0.003 (m) for 20 suns | 0.07%; 0.11 |
| the lightest star | the 3/2 ball, `P = 0.478 G M^(2/3) ρ^(4/3)`, with §3, item 3's electrons; the hottest middle over all `ρ` | 1.7 million K at 0.05 suns, 4.4 at 0.1 |
| what a planet brings | half its weight times (618 km/s)², over the sun's power | Jupiter 30,000 years of sunshine, the Earth 94 |

**What is not claimed.** That fusion, its energy or its rate follows from the walk: the words, the charge and the count do, and
the rest is declared, with the task that owes it. That this sun is the real one to a number not named in §4. That heat, light or
burning runs at its real pace. That the kernel has a plasma: Q1 holds charge on links that stand still.
