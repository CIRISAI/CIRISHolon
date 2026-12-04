# HELD-CHARGE-1: results

Staked in `HELD_CHARGE1_STAKE.md` and `HELD_CHARGE1_AMEND1.md`, both committed before the code. Run at lattice 32 with
lattice 16 as the cross-check. Outputs in `held_charge1/`. All 13 gates green at both lattices. All 21 plants convicted.

## The finding

**The charge a held pattern answers with is the fraction of its own turn it has completed when the read falls.**
`F_k(p) = cum_k(p) / Phi_k`. It is a theorem of the charge carrier (stake section 3), and the run confirms it on 175 modes
and 2,450 reads in each of two views, worst error 6.1e-6, which is 0.04 of the bar. The read axis drops out: the diagonal
view and the chi-axis view give the same charge.

Because every held pattern sits on the `2 pi / 8` grid, each charge is an exact number of the form `(a + b sqrt2)/c`.

## The exact table (Part B)

**One-place patterns (36).** Branch **M-GEOMETRIC**: no one-place charge is a third, and none equals the lattice-wide
share HELD-READS-1B quoted. That earlier number was the mean over the whole lattice at that place; each pattern has its own:

| held at place | lattice-wide share (1B) | the patterns' own charges |
|---|---|---|
| 2 | 0.132209 | `1/8`, `(4 - sqrt2)/32` = 0.080806, `(4 + sqrt2)/32` = 0.169194 |
| 3 | 0.201126 | `(6 - sqrt2)/32` = 0.143306, `(6 + sqrt2)/32` = 0.231694 |
| 4 | 0.267230 | `(8 - sqrt2)/32` = 0.205806, `(8 + sqrt2)/32` = 0.294194 |

The later frames repeat the pattern with their own exact values (full list: `held_charge1/exact_32.txt`, lines `M mode`).

**Thirds come from groups of three.** Branch **ORB-HOLDS**: the 108 patterns fall into 36 groups of three that the walk
cycles into one another. No single pattern has charge exactly `1/3` at a word (0 of 108). Every one of the 36 groups, read
together at a word, leaves exact thirds. The thirds of the words are a property of the group, not of a member.

**Patterns held at several places (72).** Branch **C-MEAN**: read with total weight one, a pattern held at two or three
places answers with the mean of its places' charges, with equal weights (`1/2` or `1/3` each, to 1e-9). For none of the 72
is that mean equal to the charge of one of its places or to a frame's share. Example: the pattern held at places 2, 4, 8
has charges `1/8`, `(15 + 2 sqrt2)/56`, `(29 + 2 sqrt2)/56` and answers with 0.337243.

## The measured reads (Part C)

| read | branch | numbers |
|---|---|---|
| MS-1, the drive response follows the charge profile | **AB-LINKED** | every read pattern and axis; 13 places each; 10 pattern-axis pairs unread (profile below `1e-3` at the fit place) |
| MS-2, the drive ratio depends on the pattern only through its total turn | **RHO-FAILS** | 4,251 pairs of equal total turn; 988 differ by more than the bar; the largest by 117 bars |
| MS-3, linear range of the drive | **LIN-SOME** | 1,922 reads outside the 1e-3 bound at strength 0.0125 (typical deviation 2.3e-3) |
| MS-4, the rerun of HELD-READS-1's check C5 | **C5-quadratic, MET** | 6.696e-4 at strengths (0.025, 0.0125) against the bar 1e-3; the stake expected 6.68e-4 |
| MS-5, the full-strength comb against the plain sum | **N1-TOTAL** | the ratio depends only on the number of places held and the total turn: 0.066283 for three places at total turn `16 - 4 sqrt2`, 0.393693 for two places at total turn 16, 0.344314 at 18; 8 groups, none depends on which places |

MS-4 closes the item HELD-READS-1 left open: the departure from linearity falls as the square of the drive strength, and
at the smaller strengths the check is met.

## What MS-2 opens

The drive ratio is not a function of the total turn alone. Patterns with the same total turn carry ratios that agree to
four or five figures and then part (for example 1.879169e-2 against 1.879171e-2 at total turn `16 - 4 sqrt2`, and wider
at total turn 16). The first-order argument in the stake says they should be equal. The next campaign reads what else the
ratio depends on: the stake for it names the candidates (the pattern's place set, its period class, its speed) and reads
the ratio against each.

## A fix made after the staked run

Plant (xix) was first reported NOT CONVICTED (`held_charge1/plants_32.txt`): it made every theorem mode unshareable, and
gate G-THM passed on zero reads. G-THM now fails when any theorem mode cannot be shared or a view has no read. The staked
run had 0 unshareable modes and 2,450 reads per view, so no gate result and no read moves (`gates_32b.txt` equals
`gates_32.txt` apart from timings); the plant is convicted (`plants_32b.txt`).

## Scope

A model computation on the engine's walk. It says nothing about any sample of material.
