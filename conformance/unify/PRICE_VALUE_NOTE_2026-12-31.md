# The price's value: what it is, its 28 figures, and the search for its formula

*2026-12-31. Written for the research lead. Scratch work on this session's machine, off every stake. The staked read
is PRICE-FORM-3's, on the certified kernel; this note agrees with it and goes further in figures. Ruled on by the
research lead the same day (section 6).*

## The result

1. **The value, to 28 figures.** Two evaluations in quadruple precision agree to `4.8e-28`.

   | | Value |
   |---|---|
   | Band integral `I` | `-6.135774307794478597489455421` |
   | Coefficient `A = -2 I / (pi ln 3)` | `3.555535727588263668461998086` |
   | Price `(A ln 3 - 2/3) / (16 pi^2)` | `0.02051430106017439127983907540` |
   | `32/9 - A` | `1.98279672919e-5` |

2. **No formula was found.** Four pools of constants were searched for an exact relation with `I`: elementary
   constants, the walk's own constants, polylogarithms to weight three, and L-series values (Dirichlet, elliptic
   curves, modular forms). `33,760,577` bases. Nothing sits below chance. Every planted relation was found.

3. **The price is not a count for the cut worlds.** Seven sub-steps a frame give a whole range of prices, from
   `0.0183530` to `0.0205143`, as the place of the cut moves. Our walk is one end of that curve. A formula in the
   walk's counts cannot give the prices of the cuts, because cuts with the same counts pay different prices.

## 1. What the number is

The stake's words (`PRICE_FORM3_STAKE.md`): "On the frame's own cut P (five sub-steps per frame, offset 0) the band
integral `I = PV Int_F g d^3 l` gives the coefficient `A = -2 I / (pi ln 3)`", and "The price is
`(A ln 3 - 2/3) / (16 pi^2)`".

Smallest piece first.

- **One loop.** The electron sends out one photon and takes it back inside the beat. `g` is how that loop changes the
  electron's speed, for a photon of wave number `l`.
- **Two answers, added.** One part is how the loop answers a change of the beat's phase. The other is how it answers
  a change of the electron's momentum along an axis. The price is their sum, the mean over the three axes.
- **The band.** `F` is the photon's first band: the region around `l = 0` that ends where the photon's phase a frame
  reaches `pi/3`. Its volume is `4.959683180807099818` (33 figures on file).
- **`A` is a way of writing `I`.** `A` is `I` divided by `-(pi ln 3) / 2`. The `ln 3` is not found inside the band's
  integral; it was read off four matching digits on 3 December.

What kind of number this makes `I`, my reading from the integrand:

- The beat is three frames with the directions turned. `REGION.md` writes it `U_beat(k) = -W(k'') W(k') W(k)`. Off the
  diagonal the three factors are different matrices, so the photon's phase a frame is a true cube root of its phase a
  beat.
- So `g` is an algebraic function of the sines and cosines of `l/4`: one cube root (the photon's frame phase) and two
  square roots (the photon's and the electron's band energies).
- The band has an edge, the fold, and `g` does not vanish there.
- Inside the band there is no pole and no logarithm. At the origin each axis has a quadrupole, taken as a principal
  value; the mean over the axes has none.

So `I` is the integral of an algebraic function over a region with an edge. Numbers of this kind are called periods.
The lattice integrals with known formulas (Watson's three) are integrals over a whole zone, with no edge and no cube
root.

## 2. The value

- **Method.** The band is cut by its 24 symmetries to two quadrants and each to 8 boxes. The corner box at the origin
  uses a change of variable that removes the `1/l` behaviour. Gauss-Legendre nodes in every box.
- **Two passes**, with different node counts in every box: `1,233,640` and `1,899,408` points, quadruple precision.
- **Agreement.** Box by box the passes differ by `4e-34` to `3.7e-28`. The totals differ by `4.8e-28`.

  | Check | Difference |
  |---|---|
  | Second pass minus first | `+4.8e-28` |
  | Long-double evaluation (17 figures) minus this | `-2.5e-18` |
  | PRICE-FORM-3's read on the certified kernel minus this | `+7.4e-9`, inside the read's `4.0e-8` |

They are separate programs: the kernel takes its derivatives by a stencil, this one exactly. The kernel's read sits
`7.4e-9` above this value, inside its own error of `4.0e-8`.

**A third pass**, with more nodes again, on the eight boxes that carried the difference of the first two. Each box
moves by `1.6e-32` or less, and the eight together move the value by `+1.5e-32`, where the first two passes
differed there by up to `3.7e-28` a box. So the difference was the first pass's, and the second pass's value stands:
with the third pass's boxes it reads `-6.13577430779447859748945542141827`, the same to 31 figures.

## 3. The searches

Each search takes a form of `I`, adds a set of constants (a basis), and finds the shortest relation with whole numbers
that 27 figures allow. A true relation has small whole numbers and holds to the last figure. The score `Q` is the
larger of the biggest whole number and the scaled miss, against what a basis of that size gives by chance. `S` is the
count of bases in the pool times `Q` to the power of the relation's length: small `S` is a relation chance does not
give.

| Pool | Constants | Forms of `I` | Constants in a basis | Bases | Smallest `S` |
|---|---|---|---|---|---|
| The walk's constants | 18 | 1 | 1 to 7 | `63,003` | `0.047` |
| Elementary and lattice constants | 43 | 4 | 1 to 5 | `4,397,180` | `0.104` |
| Polylogarithms to weight three | 45 | 4 | 1 to 5 | `5,543,916` | `0.101` |
| L-series, all 123 values | 128 | 24 | 1 to 3 | `8,391,168` | `0.055` |
| L-series, levels built from 2 and 3 | 60 | 10 | 4 | `4,876,350` | `0.028` |
| L-series, the other levels' square roots | 128 | 30 | 1 to 3 | `10,488,960` | `0.110` |
| **All six** | | | | **`33,760,577`** | `0.028` |

**What chance gives.** Twenty numbers that are not the integral (the integral moved by `1.37e-9` times 1 to 20), each
searched on the walk's pool: their smallest `S` runs from `0.0023` to `0.156`, median `0.06`. The integral's `0.047` on
that pool is tenth of the twenty-one. One such number on the full L-series pool gives `0.106`, against the integral's
`0.055`.

**The lowest scorers are not relations.** Six of them, from five pools, were made again at 22, 24, 26 and 28 figures.

- Three keep their whole numbers, thousands to millions, and miss by 10 to 1,200 times what the value's error allows.
- Two change their whole numbers as figures are added.
- One, from the polylogarithm pool, asked the value to sit `4.3e-28` lower, which two passes `4.8e-28` apart could not
  refuse. The third pass refuses it: the boxes that carried the difference do not move (section 2).

A planted relation keeps small whole numbers, and its miss falls to the last figure kept.

**Planted relations, all found.** A made-up number with a known formula, cut where the integral's own error sits:

| Planted in | Whole numbers found | `S` |
|---|---|---|
| Elementary pool, 3 constants | `-693, -1232, 99, -63` | `1.1e-10` |
| Elementary pool, 5 constants | `28, -12, 35, -14, 8, -7` | `7.1e-12` |
| The walk's constants, 6 | `-72, -128, 24, -30, 14, -27, 3` | `1.1e-8` |
| Polylogarithms, 5 | `-216, -384, 90, -81, 252, 8` | `1.6e-5` |
| L-series, 3 | `140, -84, 40, -35` | `3.2e-12` |
| L-series, 4 | `-24, 40, 12, -96, 9` | `4.0e-11` |
| The hypothesis, `-(16/9) pi ln 3` | `9, 16` | `4.6e-24` |
| **The integral itself** against `pi ln 3` | `28364370338832, 50425266065131` | `67` |

The last row is the hypothesis tested on the real value: the only relation with `pi ln 3` has whole numbers fourteen
digits long, which is what any number gives.

**What would have been found.** With 27 figures a true relation is seen when its largest whole number is below about:

| Constants beside `I` | 1 | 2 | 3 | 4 | 5 | 7 |
|---|---|---|---|---|---|---|
| Largest whole number | `3e10` | `2e6` | `2e4` | `3,000` | `800` | `300` |

**The L-series pool**, built with PARI: 123 values.

- Dirichlet: `L(chi_d, 2)` for `d = -3, -4, -7, -8, -11, -15, -20, -24`; `L(chi_d, 4)` for `d = -3, -4, -8`;
  `L(chi_d, 3)` for `d = 5, 8, 12, 24`; `zeta(3)`, `zeta(5)`.
- Elliptic curves: `L(E, 2)` and `L(E, 3)` for 19 curves, conductors 11, 14, 15, 17, 19, 20, 21, 24, 27, 32, 36, 48,
  49, 64, 72, 108, 144, 576 and 1728.
- Modular forms of weight 3 with rational coefficients (complex multiplication), 19 forms at levels 7 to 48, at
  `s = 2, 3`. The level-16 form carries the body-centred lattice's Watson integral, the walk's own frame.
- Modular forms of weight 4 with rational coefficients, 16 forms at levels 5 to 36, at `s = 2, 3`.
- Forms of `I` tried: `I pi^k` for `k = 1` to `-4`, times `1`, `sqrt 2`, `sqrt 3`, `sqrt 6`.

**The gap from `32/9`.** `I` minus `-(16/9) pi ln 3` is `3.4217046770578e-5`. It is not a product of small powers of
2, 3, 5, 7, `pi`, `ln 2`, `ln 3` and `e` (246 bases), and not a sum of up to three of twenty constants, small
exponentials among them (1,350 bases). A planted product was found.

**The band's volume**, `4.959683180807099818038630347803206`, on the elementary pool at 30 figures: `546,788` bases,
smallest `S` `0.16`. It has no formula in that pool either.

**Earlier tests, under an older score** that weighed the whole numbers and not the miss. At 17 figures: 120 constants,
`278,181` bases, 19 small relations against a chance mean of 21.9. Algebraic numbers: `A`, `I`, `I / pi^k`, the price
and four more are not roots of a polynomial of degree up to 8 with small whole numbers.

## 4. The cuts

The same evaluator, given a cut's list of sub-steps. It reproduces the record's three cuts: the record's third
resolution (`BEAT_SURVEY2_PART1_RESULTS.md`) sits `2.6e-4` above these, the same offset on all four.

| Cut | Sub-steps a frame | Band integral | Price | Record, third resolution |
|---|---|---|---|---|
| P, ours | 5 | `-6.1357743` | `0.0205143` | `0.0205132` |
| d6 | 6 | `-5.6758943` | `0.0186603` | `0.0186593` |
| d7 | 7 | `-5.6222747` | `0.0184442` | `0.0184431` |
| d9 | 9 | `-5.5657224` | `0.0182162` | `0.0182152` |

**One curve joins them.** Cut the frame's middle hop into three pieces `beta, 1 - 2 beta, beta`. Every `beta` between 0
and 1/2 gives seven sub-steps a frame. At `beta = 1/4` it is d7. As `beta` goes to 1/2 the middle piece closes and it is
d6. As `beta` goes to 0 the outer pieces close and it is P.

| `beta` | Band integral | Price |
|---|---|---|
| 0, which is P | `-6.1357743` | `0.0205143` |
| 1/64 | `-6.0800049` | `0.0202895` |
| 1/32 | `-6.0278814` | `0.0200793` |
| 1/16 | `-5.9341216` | `0.0197013` |
| 1/8 | `-5.7855557` | `0.0191024` |
| 1/4, which is d7 | `-5.6222747` | `0.0184442` |
| 3/8 | `-5.5996668` | `0.0183530` |
| 7/16 | `-5.6279659` | `0.0184671` |
| 1/2, which is d6 | `-5.6758943` | `0.0186603` |

The curve leaves P's value smoothly. Our walk is its highest point.

**Why.** My derivation by hand, checked by hand for a hop cut in two; the evaluator does not use it. A hop cut in
pieces answers the photon as the uncut hop does, times one factor that depends on where the pieces sit: for d6
`cos(l_a / 4)`, for d7 `cos^2(3 l_a / 16)`, for `m` equal pieces `sin(l/2) / (m sin(l / 2m))`. The loop meets that
factor where the photon leaves and where it returns, and its contact term carries a factor of the same kind. So the
price follows the places of the cuts, not their number.

**Finer and finer.** Every hop cut in `m` equal pieces:

| Cut | Sub-steps a frame | Band integral | Price |
|---|---|---|---|
| P, uncut | 5 | `-6.1357743` | `0.0205143` |
| every hop in 2 | 10 | `-5.5407932` | `0.0181157` |
| every hop in 3 | 15 | `-5.4342389` | `0.0176861` |
| every hop in 4 | 20 | `-5.3972038` | `0.0175368` |
| middle hop in 4 | 8 | `-5.5658616` | `0.0182167` |
| middle hop in 16 | 20 | `-5.5318666` | `0.0180797` |

The equal cuts settle as one over `m` squared, to a price near `0.01734`. Two cuts with 20 sub-steps a frame pay
`0.0175368` and `0.0180797`.

**What this says of the record's test.** `LORENTZ3C_ROUTE_R.md` set the reading of `32/9` to stand or fall "on a walk
with a different count of sub-steps, whose price is to be written down from its counts before it is run". The survey's
count formulas missed d6, d7 and d9. The curve shows why no count formula can meet that test: the counts stay at seven
and the price moves.

It does not say that P's own value has no formula. P has no free `beta`. Section 3 is the evidence there.

## 5. How near `32/9` was

The reading was made when the third resolution read `3.55538`, which is `1.56e-4` under the value. `32/9` lies
`1.76e-4` above that reading, and the value lies `1.98e-5` under `32/9`. A value anywhere within `1.76e-4` of the
reading lands that near `32/9` about one time in nine.

`32/9` is the best fraction for `A` with a denominator under 5,600: the next better one is `19911/5600`.

## 6. The ruling: the edge "the price's closed form (128)"

**Ruled by the research lead, 2026-12-31: option 1.** Their words: "I read your note, 1 is fine". The options as they
were put:

The record words the edge as a closed form owed. This note finds no closed form and no candidate.

1. **Reword the edge as paid by the integral.** The walk gives the price with nothing taken in: it is this integral,
   read to `2e-8` on the certified kernel and to 28 figures here. A staked read at more figures would put the long
   value on the record.
2. **Keep the edge as worded**, with this search on file as what has been tried.
3. **Widen the search** in a named direction: weight four and above, more levels, values of hypergeometric functions.

My recommendation is 1, and it is yours to rule. Row 1 of the fair table waits on this edge and on the hand.

## 7. Not done

- No staked read: every number here is scratch.
- No proof that a formula does not exist. A search bounds the size of a formula in the constants tried.
- No certified enclosure by interval arithmetic.
- The cuts were priced at 20 to 28 nodes. P at 20 nodes sits `3.6e-8` from its 28-figure value and d7 at 24 nodes
  `1.5e-8` from its value at 28. The census of all 2,048 is campaign 113's.
- Chance was measured on the walk's pool, twenty numbers, and once on the L-series pool. The other pools are judged by
  their planted relations and their counts.

## Files

All in `conformance/unify/price_value/`: `m1r.cpp` and `hp.sh` (the value), `hpsum.gp`,
`g2.hpp` and `m1c.cpp` (the cuts), `lpool.gp` (the L-series values), `qs.gp` (the searches), `stab.gp` and
`pl_check.gp` (the lowest scorers), `hp3.sh` and `hp3cmp.gp` (the third pass), `ctrl.gp` (the finer cuts against
fractions), `gap.gp` (the gap), `cf.gp` (the fractions), and their logs.
