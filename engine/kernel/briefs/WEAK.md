# Brief 50: the nucleus's weak side, one word turned

Build mode. The research lead's words of 2026-12-29 open it: "lets us fill out that tier". The tier is the one under
the atom. `NUCLEUS.md` builds a nucleus from closed sets of words and leaves its weak side out. This brief adds it:
which words the weak force turns, with which hand, what a turned nucleon is, and how fast it turns. This file is
edited in place as the build learns.

## 1. What it does

The kernel turns one word of a nucleon. A down of the neutron becomes an up, the set still closes, and it is a proton.
A whole charge leaves, and an electron and an antineutrino carry it. The hand of the turn is read on the walk beside a
corner. It is not declared.

- **The demo.** The neutron turned: its words before and after, the charge that leaves, the hand, the three numbers of
  how the electron and the antineutrino leave, the energy, and the life. Then the four mirror nuclei of S3's table.
- **Exports.** `w_init`; `w_read`, `w_act`, `w_turn`, `w_set`, `w_strengths`, `w_hands`, `w_neutron`, `w_mirror`; the
  readings `w_num`, `w_val`, `w_refusals`, `w_why`, `w_digest`.
- **What it hands up.** To the nucleus: which of its words can turn and what is left. To the atom: a change of `Z`.

Not in this capability: the strong binding, which nuclei hold together, a nucleus's spin, light's own correction, and
the motion of the words in a nucleon.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| a word's charge is the walk's | `6b + 2·(its colour places) − 6` in sixths, so the beat bit alone moves it by one whole unit | `Forced.lean`, `forced_charge` |
| each corner has a hand, and it is the beat's | plus with no or three `π`s, minus with one or two | `CornerHands.lean`, `hand`, `hand_is_the_beats` |
| the hand rule gives a family | with the beat's hands one setting of 65,536 gives the sixteen of one generation; its five sums are 0 | `hand_reading`, `hand_rule_sums` |
| the paper's rule with the same hands does not | its sums read 2592 and −24 | `paper_rule_sums`, `paper_rule_no_family` |
| who feels the weak force, by the hand rule | the states at the corners with one `π` or none | `hand_weak`, `hand_rule_is_the_turning` |
| a state of hand minus is written as its antiparticle | the sixteen states are the sixteen words, each once | `written`, `written_once` |
| three words of three colours close | the proton (14, 13, 3), the neutron (14, 5, 3) | `S3C_RESULTS.md` |
| masses and radii of ten nuclei, declared | the neutron 1.00866491595 u, hydrogen-1 1.00782503207 u | `S3_RESULTS.md` |

**The read beside a corner.** A beat is fifteen hops. Hop `s` turns the walker's two-part state about one axis by its
weight times the momentum along that axis. At a corner each momentum is 0 or `π`, so every hop is a whole number of
quarter turns and the arithmetic is whole. A reader that is kept, and turned a little about colour's axis (1, 1, 1)
after every hop, reads a whole number beside the corner: 135 with no `π`, −45 with one, −1 with two, 3 with three. Its
sign is the corner's hand. Laid against the beat's own sign it is over 0 exactly where the weak force acts. A proof of
these four numbers is on its way in pull request 563 and is not cited: B2 counts them and W0 reads them by a second
road.

**The chain, by hand.** An up quark's word is 14. It has two places, so its corner has two `π`s and is not weak. Its
antiparticle, word 1, has one place, so that corner is weak and its hand is minus. A state of hand minus is written as
its antiparticle: word 1 of hand minus is word 14 of hand plus. So the quark's half that turns has the same hand as
the electron's, whose word 0 stands at the corner with no `π`, hand plus. The weak force turns the beat bit there: 6
to 14, 5 to 13, 3 to 11. A quark keeps its colour, and the set still closes.

**The strengths, by hand.** The three words of a nucleon share one place state, as the mass count has it at first
order in the contact. Their colours are the odd state of three, so kind and spin together are even. That leaves one
state for a nucleon of spin up: nine terms, their squares' sum 18. The turn without a spin read gives 1, and with the
spin read 5/3. So `λ = −5/3`, minus because the two hands are the same, and

| | by the count | whole numbers |
|---|---|---|
| `a`, the electron with the antineutrino | `(1 − λ²)/(1 + 3λ²)` | −16/84 |
| `A`, the electron with the neutron's spin | `−2λ(λ + 1)/(1 + 3λ²)` | −20/84 |
| `B`, the antineutrino with the neutron's spin | `2λ(λ − 1)/(1 + 3λ²)` | 80/84 |

By the paper's rule the quark's hand is the other one, `λ = +5/3`, and `A` and `B` read −80/84 and 20/84. So
`A + B = −4λ/(1 + 3λ²)` is over 0 by the hand rule and under 0 by the paper's, for every size of `λ`.

**The energies, by hand.** The neutron less hydrogen-1 is 0.78235 MeV. Two mirror nuclei differ in one word's kind
alone, so at first order they differ in that and in their charge's own energy, `(6/5)(Z − 1)e²/R` with
`R = √(5/3)` times S3's radius: 0.8606 MeV at beryllium-7, 1.3431 at boron-9, 1.9992 at carbon-11, 3.3750 at neon-19.

**Declared, not derived.** Fermi's constant, 1.1663788·10⁻⁵ GeV⁻²; the electron's mass, 1/1822.888486 u; light's
coupling, 7.2973525693·10⁻³; Planck's constant and light's speed, exact by the units; S3's masses and radii.

## 3. Choices made here

1. **The hand rule is laid, and the paper's is a planted fault.** The two part at the six coloured corners. The paper
   as printed gives the other one.
2. **One place state.** The words' motion in a nucleon is left out, as `NUCLEUS.md` leaves it out of the mass. It
   moves `λ` and nothing else here. It is the hadron's to derive.
3. **No mixing.** The quarks' mixing is campaign 135's and is owed. The strength of a turn is taken whole.
4. **Charge spread evenly in a ball** of S3's radius, for the mirrors' energies. The radius is the declared member's.
5. **Light's pull on the electron** is the simple factor `x/(1 − e^(−x))`, `x = 2παZE/p`. The full one for a nucleus
   of a proton's size adds 0.04% at the neutron and is left out.
6. **The measured numbers were known when this brief was written.** They stand in part 6 and choose nothing here. No
   test of the gate reads one of them.

## 4. Build, precisely

**B1. Module.** `kernel_s3w.wasm` is `src_s3w/00_memory.wat`, S3's `src/95_nucleus3.wat` and `src/96_table3n.wat`,
S3c's `src_s3c/95c_closed3.wat`, all three unchanged, and `src_s3w/95w_weak3.wat`, by `build_s3w.sh [out.wasm] [dir]`,
`dir` a planted copy of `src_s3w/`. Memory `483 483`, no imports. One new region: `$WEAK` at 0x1E21040, 192 bytes, all
0 at the boot.

| bytes | what |
|---|---|
| i32 @0, 4, 8, 12 | `read`, `beat`, `hand`, `weak`: the last corner read |
| i32 @16, 20, 24 | `w0`, `w1`, `w2`: the set that stands |
| i32 @28, 32, 36 | `q6` its charge in sixths; `gone6` the charge that left; `kind` 1 proton, 0 neutron, −1 neither |
| i32 @40, 44, 48 | `F`, `G`, `N`: the two strengths' tops and the state's norm |
| i32 @52, 56 | `mu_p`, `mu_n`: the tops of the two moments, over `3N`, in `e/2m` of a word |
| i32 @60 | `same`: 1 where the quark's hand is the electron's, −1 where it is the other |
| i32 @64, 68, 72, 76 | `a`, `A`, `B`, `D`: the three tops and their one bottom |
| i32 @80, 84, 88, 92 | `row`, `way` (−1 an electron leaves, 1 a positron, 0 capture alone), `refusals`, `why` |
| f64 @96, 104, 112 | `q_mev`, `end` (the electron's or positron's most energy with its mass, in its mass), `f` |
| f64 @120, 128, 136 | `rate` (a second), `life` (s), `ft` (s, `ln 2` times the life times `f`) |
| the rest | 0 |

**B2. The read** `$w_corner(w)`, whole numbers throughout, `n_a` the bit `a` of `w & 7`. A turn is four whole numbers
`(r, i, j, k)` with the product of quaternions. The beat's hops, each an axis and a weight, are in this order:
`(0,1)(1,1)(2,2)(1,1)(0,1) (1,1)(2,1)(0,2)(2,1)(1,1) (2,1)(0,1)(1,2)(0,1)(2,1)`.

- Hop `(x, m)` is `H = (c, s on axis x)`, `(c, s) = (1,0), (0,1), (−1,0), (0,−1)` at `m·n_x mod 4` = 0, 1, 2, 3. Its
  rate is `H' = m·(−s, c on axis x)`.
- `W` starts at 1. After hop `s` it is `H_s·W`, and `r += vec(W*·(0,1,1,1)·W)`, `W*` the conjugate.
- `J_x` is the sum, over the hops `s` of axis `x`, of the beat with `H_s` replaced by `H'_s`, its vector part.
- `beat = W` at the end, its first number, 1 or −1. `read = (Σ_x J_x·r)/2`, a whole number.
- `hand = 1` where `read > 0`, else −1. `weak = 1` where `read·beat > 0`, else 0.

**B3. The act.** `$w_act(w)` is `w ^ 8` where `w`'s corner is weak, else −1. `$w_turn(w)` is `$w_act(w)` where it
acts, else `$w_act(w ^ 15) ^ 15`: the half of the word that stands at the complementary corner, turned, and written
back.

**B4. The set.** `$w_set(z, i)`: the proton's three words where `z = 1`, the neutron's where `z = 0`; word `i` ←
`$w_turn`; `$c_shut` must hold; `q6` the three charges' sum by `$c_q6`; `gone6` the sum before less the sum after;
`kind` 1 where two of the three beat bits are set, 0 where one is, else −1.

**B5. The strengths.** A one-word state is `2·kind + spin`, kind 0 an up and 1 a down, spin 0 up and 1 down. The state
of a nucleon whose odd word is of kind `x`: for each place `t` of the odd word, with `(a, b)` the other two in order,
for `(ka, kb, c)` in (0,1,1), (1,0,−1) and `(sa, sb, d)` in (0,1,1), (1,0,−1), the term
`a: 2ka + sa, b: 2kb + sb, t: 2x` gains `c·d`. A term is six bits, so a state is 64 whole numbers, on 512 bytes of
scratch at 0x1E21200, which is 0 again after the call. `N` is the proton's norm. `F` is the proton with the neutron
after each down in turn is made an up. `G` is the same with +1 for a word of spin up and −1 for one of spin down.
`mu_p` and `mu_n` sum `(2 for an up, −1 for a down)·(±1 by spin)` over the words. So 18, 18, 30, 54, −36.

**B6. The hands.** `same = h(14)·h(0)`. `h(w)` is `hand` where `w`'s own corner is weak, and `−hand` of `w ^ 15`'s
where that one is. With `f = F/6`, `g = −same·G/6`, whole: `a = f² − g²`, `A = −2g(g + f)`, `B = 2g(g − f)`,
`D = f² + 3g²`. So −16, −20, 80, 84.

**B7. The neutron** `w_neutron()`: `q_mev = (m_n − m_H)·u_mev` from S3's table; `$w_rate(1, −1)`; the rate times
`(F² + 3G²)/N²`. **A mirror** `w_mirror(row)`: S3's row with `A = 2Z + 1` and `Z > 1`; `Z' = Z + 1`;
`q_mev = 1.2·(Z' − 1)·e²/R − (m_n − m_H)·u_mev`, `R = √(5/3)·radius_fm`, `e² = α·ħc`, `ħc` = 197.3269804 MeV fm. Where
`q_mev <= 2·m_e` it is `way = 0`, and `end`, `f`, `rate`, `life`, `ft` are 0. Else `way = 1`, `end = q_mev/m_e − 1`,
and `f` by `$w_f(Z' − 1, 1)`. A mirror's `rate`, `life` and `ft` are 0: they want its spin.

- `$w_f(Z, way)`: `P = √(end² − 1)`, `h = P/2000`, the sum over `i` = 1 to 1,999 of
  `(4 at odd i, 2 at even)·p²·(end − E)²·x/(1 − e^(−x))`, `p = i·h`, `E = √(1 + p²)`, `x = −way·2παZE/p`, times `h/3`.
  The two ends are 0. For the neutron `end = q_mev/m_e + 1`, `Z` = 1.
- `$w_exp(y)` for `y <= 0`: 0 under −700; else `t = y/1024`, the series to `t^12/12!` nested from the last term, and
  ten squarings. For a positron `x < 0`, so the factor is `−x·e^(x)/(1 − e^(x))` with `e^(x)` by `$w_exp`.
- `$w_rate`: `g = G_F·(m_e/1000)²`, `rate = g²·m_e/(2π³ħ)·f`, `ħ` = 6.582119569·10⁻²² MeV s; `life = 1/rate`;
  `ft = ln 2·life·f`. In these formulas `m_e` is in MeV, `u_mev/1822.888486`.
- The order in f64: brackets, squares, cubes, `e²`, `h/3` and `(F² + 3G²)/N²` first, then products and quotients from
  left to right, light's factor number by number in its term's product; the series is `s ← 1 + (t·s)/k` for `k` from
  12 to 1, from `s = 1`; `life` and `ft` take the neutron's rate with its last factor in it.

**B8. The calls and the refusals.** `w_read(w)` returns `read`; 0 to 15, else code 1 and −999. `w_act(w)` returns the
word, or refuses: code 1 outside, code 2 where the corner is not weak, both −1. `w_turn(w)` code 1 alone, and −1.
`w_set(z, i)` returns 1 where `kind` is not −1, 0 where the set is no nucleon; code 3 for `z` outside 0 and 1 or `i`
outside 0 to 2, returning −1. `w_strengths()`, `w_hands()` and `w_neutron()` return 1; `w_hands` calls `w_strengths`,
and `w_neutron` both. `w_mirror(row)` returns 1, or code 4 and 0 for a row that has no mirror here. `w_num(i)`, `i` 0
to 23, is the i32 at `4i`; `w_val(i)`, `i` 0 to 5, the f64 at `96 + 8i`; outside them 0 and no refusal. `w_digest` is
the FNV-1a 64 of the 192 bytes. A refused call adds 1 to `refusals`, stores its code in `why` and changes nothing
else. The corner that stands is the last one that a taken call read: a turn reads the word's own, and after it the
complementary one where the first is not weak; `w_hands` reads word 14's and then word 0's. `w_neutron` leaves `row`.

**B9. The referee.** `holon-kernel-ref/src/weak3.rs`, on `closed3.rs` and S3's table: B2 to B8 in its own words.
`examples/pin3w.rs` writes `pins3w.json`, `tests/kernel3w_ref.rs` is W0. Its second roads:

- the read, from the true beat in f64: `c(δ, θ)` is the first number of the beat at the corner plus `δ` on all three
  momenta, with a turn by the vector `θ·(1, 1, 1)` after every hop;
  `−2·(c(δ,θ) − c(δ,−θ) − c(−δ,θ) + c(−δ,−θ))/4δθ` at `δ = θ = 10⁻³` is the whole number within 0.01;
- the strengths, from the even state of three words formed by summing over the six orders of three words;
- `f`, by a rule of 20,000 steps in the energy and not in the momentum, within 10⁻⁶ of itself.

**B10. The scripts**, each from `w_init`: `corners`, `w_read(w)` for `w` = −1 to 16; `act`, `w_act(w)` and `turn`,
`w_turn(w)`, for the same; `sets`, `w_set(z, i)` for `z` −1 to 2 and within each `i` −1 to 3; `count`,
`w_strengths`, `w_hands`; `fall`, `w_neutron`; `mirrors`, `w_mirror(row)` for `row` −1 to 10, then `w_neutron`. A
record after every call: its return, the 24 whole numbers, the six f64 as bits, the digest.

## 5. Done when

| test | green iff |
|---|---|
| W0 the referee | the three second roads agree within the bars of B9; `cargo test -p holon-kernel-ref --test kernel3w_ref` passes |
| W1 bits | the module equals the pins at every record of every script |
| W2 the read | the eight corners read 135, −45, −1, 3 by their number of `π`s; the hand is plus at two corners and minus at six; four corners are weak, those with one `π` or none |
| W3 the act | `w_act` acts on the eight words with one place or none and refuses the other eight; `w_turn(w)` is `w ^ 8` for all sixteen; the charge moves by 6 sixths and the three places stand; turned twice, a word is itself |
| W4 the sets | a turned down of the neutron gives a proton's set, `gone6` −6, at two of its three words; a turned up of the proton gives a neutron's, `gone6` 6, at two; the other two turns close and are no nucleon |
| W5 the strengths | 18, 18, 30; the moments 54 and −36, so the neutron's over the proton's is −2/3; every scratch byte is 0 after the call |
| W6 the hands | `same` is 1; the tops are −16, −20, 80 over 84; `B − A` is `1 − a` in whole numbers |
| W7 the energies | the gate's own arithmetic from the table's bytes gives `q_mev` within 10⁻¹² of itself; beryllium-7 alone of the four has no positron |
| W8 the rate | the gate's own sum over the energy, 20,000 steps, gives `f` within 10⁻⁶ of itself at the neutron and the three mirrors with a positron; `life·rate` is 1 within 4 ulp |
| W9 the refusals | every refused call returns what B8 says, counts 1, stores its code and changes no other byte |
| W10 nothing moved | S3's two fragments, S3c's and both tiers' pins are the committed bytes; `gate3c.mjs` on this module reads every test green but C8, whose exports are this module's |
| W11 regime | no imports; the validator's flags pass; memory `483 483`; the exports are S3c's and the fourteen above; the spare bytes of `$WEAK` are 0 after every script |

**Planted faults** (`plants3w.mjs`; a plant that nothing catches is a missing test): the reader turned once a frame;
the reader about one axis; one hop's weight changed; two hops exchanged; the hand from the beat's sign; the paper's
rule, `weak` where the beat is 1; the act on the places and not the beat; the act on every corner; the half at the
complementary corner not written back; `gone6` with its sign turned; `kind` 1 at every charge over 0; a state with the
two kinds even; `G` without its spins; the moments with one charge for both kinds; `same` as −1; `A` and `B`
exchanged; `1 + 3λ²` as `1 + λ²`; the neutron's mass from the count; the radius without its `√(5/3)`; `Z'` for `Z' −
1`; a positron taken under twice the electron's mass; the light's factor with its sign turned; the sum's weights
exchanged; the rate without its spin part; a refusal not counted; one byte of S3's table changed; memory `484 484`.
That is 27.

## 6. First measurements

On trial, by hand and outside the tree. The right column is measured. It was known before the brief was written.

| the neutron | the count | measured |
|---|---|---|
| `B − A` less `1 − a` | 0 for every `λ` | −0.0046 ± 0.0033 |
| the sign of `A + B` | over 0 | 0.861, over 0 |
| `λ` | −1.667 | −1.2754 ± 0.0013 |
| `a`, `A`, `B` | −0.1905, −0.2381, 0.9524 | −0.1049 ± 0.0013, −0.11958 ± 0.00021, 0.9807 ± 0.0030 |
| the neutron's moment over the proton's | −0.6667 | −0.6850 |
| its energy, MeV | 0.78235, from the declared masses | 0.782347 |
| its life, s | 545 | 878.4 ± 0.5 |

| a mirror | energy by the count, MeV | measured, MeV |
|---|---|---|
| beryllium-7 | 0.8606 | 0.8619 |
| boron-9 | 1.3431 | 1.0680 |
| carbon-11 | 1.9992 | 1.9817 |
| neon-19 | 3.3750 | 3.2395 |

**What this says.** The hand rule gives the sign that nature has, and the paper's rule the other one. The life is 38%
short, and `λ` alone makes it so: with the measured `λ` the same sum reads 866 s. The count's `λ` is 31% over the
measured one. That is the words' motion in the nucleon, the tier's largest gap, and it is the hadron's to close.

**What is not claimed.** That the walk derives Fermi's constant, the neutron's mass over the proton's, or a nucleus's
radius. That the sign of `A + B` was foretold: it was measured long before. That a mirror nucleus holds together:
boron-9 does not. The measured numbers are the Particle Data Group's of 2025 and the atomic mass table of 2020.

## 7. Tasks

1. The referee, its pins and W0. 2. The fragment by hand, the module, by another author than the referee's. 3. The
   gate and the planted faults. 4. `S3W_RESULTS.md`, the register's statement `kernel.weak_turn`, the CI block, the
   campaign's line. 5. The statements for the study.
