# S3w results: the nucleus's weak side, one word turned

Built in build mode from its brief, `engine/kernel/briefs/WEAK.md`; no stake. The module
`engine/kernel/kernel_s3w.wasm` (`build_s3w.sh`; 7,009 bytes, 0 imports, 483 pages, sha256
`a24c38c59a75fcbc9e923a0bb12b2d8f09278abc1d923bbd043d51e0d7f5fd73`) is S3's two fragments and S3c's one, all three
unchanged, a memory fragment and one hand-written fragment, `src_s3w/95w_weak3.wat`.

## The misses

**The count's `λ` is 31% over the measured one.** It is −5/3. The measured value is −1.2754 ± 0.0013.

**The neutron's life is 38% short.** The kernel reads 545.4 s. The measured life is 878.4 ± 0.5 s. `λ` alone makes it
so: with the measured `λ` the same sum reads 866 s, 1.4% short.

**The electron's two numbers are near twice the measured ones.** `a` is 1.82 times the measured value and `A` is 1.99
times. Both move steeply with `λ`. `B` is 2.9% under.

**Boron-9's energy is 26% over**, 1.3431 MeV against 1.0680. Neon-19's is 4.2% over and carbon-11's 0.9%.
Beryllium-7's is 0.15% under. The cause is not read here.

The gap in `λ` is the tier's largest. The brief lays it to the words' motion in a nucleon, which its choice 2 leaves
out. No run of this tier shows that. The motion is the hadron's to derive.

## The finding

**The kernel turns one word of a neutron, and what stands is a proton.** The neutron is the words 14, 5 and 3. Its
word 5 turned is 13, and its word 3 turned is 11. Either set still holds one of each colour and closes, with two ups
and a down. A charge of −1 leaves. An electron and an antineutrino carry it.

**The hand of the turn is read and not declared.** The read beside a corner is 135 with no `π`, −45 with one, −1 with
two and 3 with three. Its sign is the corner's hand. By the hand rule, the brief's choice 1, the weak force acts where
that sign is the beat's: at the four corners with one `π` or none. The half of the quark that turns has the electron's
hand. So `λ` is −5/3, and `a`, `A` and `B` are −16, −20 and 80 over 84.

**By the hand rule `A + B` has the measured sign, and by the paper's rule it has the other one.** The kernel reads
60/84, which is 0.714. The measured sum is 0.861. The module with the paper's rule planted in it reads −60/84.

**`B − A` is `1 − a` for every `λ`.** Both are 100 over 84. The measured numbers put the one less the other at
−0.0046 ± 0.0033.

**The rate has no number fitted to it.** Fermi's constant, the electron's mass, light's coupling and S3's masses are
declared. From them and the count the kernel reads `f`, 1.691779, a rate of 1.833641·10⁻³ a second, and the life.

## The neutron and the four mirrors

The kernel's column is what `w_neutron` and `w_mirror` leave in the module. The measured column is the Particle Data
Group's listing of 2025. For the five energies it is the atomic mass table of 2020. It was known before the brief was
written. It chooses nothing in the module, and no test reads a number of it.

| the neutron | the kernel | measured | the kernel over the measured |
|---|---|---|---|
| `B − A` less `1 − a` | 0, in whole numbers, for every `λ` | −0.0046 ± 0.0033 | |
| `A + B` | 60/84 = 0.7143 | 0.861 | 0.83 |
| `λ` | −5/3 = −1.6667 | −1.2754 ± 0.0013 | 1.307 |
| `a`, the electron with the antineutrino | −16/84 = −0.1905 | −0.1049 ± 0.0013 | 1.82 |
| `A`, the electron with the neutron's spin | −20/84 = −0.2381 | −0.11958 ± 0.00021 | 1.99 |
| `B`, the antineutrino with the neutron's spin | 80/84 = 0.9524 | 0.9807 ± 0.0030 | 0.971 |
| the neutron's moment over the proton's | −36/54 = −0.6667 | −0.6850 | 0.973 |
| its energy, MeV | 0.782347, S3's declared masses and no reading of the count | 0.782347 | 1 |
| its life, s | 545.363 | 878.4 ± 0.5 | 0.621 |

| a mirror | its row in S3 | what leaves | energy, MeV | measured, MeV | the kernel less the measured | `f` |
|---|---|---|---|---|---|---|
| beryllium-7 | lithium-7 | capture alone | 0.8606 | 0.8619 | −0.0013, −0.15% | 0 |
| boron-9 | beryllium-9 | a positron | 1.3431 | 1.0680 | +0.2751, +25.8% | 0.0445478 |
| carbon-11 | boron-11 | a positron | 1.9992 | 1.9817 | +0.0175, +0.88% | 3.390680 |
| neon-19 | fluorine-19 | a positron | 3.3750 | 3.2395 | +0.1355, +4.2% | 124.5169 |

## The tests

`node gate3w.mjs`, 11 of 11. W0 is `cargo test --release -p holon-kernel-ref --test kernel3w_ref`, 7 of 7.

| test | reading |
|---|---|
| W0 the referee | the read is the true beat's within 0.01; the strengths are those of a state summed over the six orders of three words; `f` is the sum over the energy within 10⁻⁶ of itself |
| W1 bits | equal to the referee's pins at 90 records of seven scripts |
| W2 the read | 135, −45, −1 and 3 by the number of `π`s, within 0.0045 of the gate's second road, the true beat in f64 (bar 0.01); the hand is plus at two corners and minus at six; four corners are weak |
| W3 the act | `w_act` acts on eight words and refuses eight; `w_turn` moves the beat bit alone on all sixteen, and the charge by 6 sixths; a word turned twice is itself |
| W4 the sets | the six turned sets close by S3c's own reading: two are a proton with −1 gone, two a neutron with +1 gone, and two are no nucleon |
| W5 the strengths | 18, 18 and 30, and the moments 54 and −36, by the gate's second road too; the 512 bytes of scratch are 0 after the call |
| W6 the hands | the quark's hand is the electron's; the tops are −16, −20 and 80 over 84; `B − A` and `1 − a` are both 100 over 84 |
| W7 the energies | the neutron's and the four mirrors' within 4·10⁻¹⁶ of the gate's own arithmetic (bar 10⁻¹²); beryllium-7 alone has no positron |
| W8 the rate | `f` within 2.6·10⁻⁹ of the gate's own sum over the energy at the neutron and 3·10⁻¹³ at the three mirrors with a positron (bar 10⁻⁶); the rate is the gate's own within 5·10⁻¹⁶ (bar 10⁻¹²); the life times the rate is 1 |
| W9 the refusals | 34 refused calls: each returns what the brief says, counts one, keeps its code and moves no other byte of the memory |
| W10 nothing moved | S3's and S3c's fragments and pins are the committed bytes; S3c's own gate on this module is red at its list of exports alone |
| W11 regime | no imports; memory `483 483` and it does not grow; the exports are S3c's and the fourteen; the spare bytes are 0 |

Planted faults: `node plants3w.mjs`, 27 of 27 caught. Each is caught by the test that reads what it breaks. Three are
caught by one test alone. The weights of the sum exchanged move `f` by 1.4·10⁻⁸, under W8's bar, and W1 catches them.
W10 catches the byte of S3's table, and W11 the page of memory.

No cost is read. The brief sets no bar for one.

## What it says

Every sign in the neutron's table is the measured one. `B` and the ratio of the moments are within 3%. The misses of
`a`, `A` and the life are the miss of one number, `λ`: with the measured `λ` the same formulas read −0.1066, −0.1195
and 0.9871 for `a`, `A` and `B`, and 866 s for the life.

The tier hands the nucleus which of its words can turn and what is left. It hands the atom a change of `Z`.

## What the build changed after the first run

The referee and the module were written apart, each from the brief's part 4. W1 was green at the first run that joined
them. No bit, no bar and no test is changed since. The brief's part 4 gained the words that each side had to settle
for itself, and both had settled them alike:

- B7 names the order of the f64 steps. Some other orders of the same formulas move the last bits of `q_mev`, `f`,
  `rate`, `life` and `ft`.
- B8 names the corner that stands after a call. It says that a refused `w_turn` returns −1 and that `w_neutron` leaves
  `row`.
- B9 names the reader's turn as the vector `θ·(1, 1, 1)`. A turn by the angle `θ` reads the whole numbers over `√3`.
- B10 says that `i` runs within each `z` in the script of the sets.

## What is not claimed

The walk does not derive Fermi's constant, the neutron's mass over the proton's or a nucleus's radius here. The sign
of `A + B` is not foretold: it was measured long before. The four numbers of the read are counted and read a second
way, and not proved here. No mirror has a life here, for that wants its spin. That a mirror nucleus holds together is
not claimed: boron-9 does not. The quarks' mixing is campaign 135's and is owed. Light's own correction is left out,
and light's pull on the electron is the simple factor of the brief's choice 5. The charge of a mirror is spread evenly
in a ball of S3's radius, which is the declared member's.
