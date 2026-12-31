# PRICE-FORM-3: the decisions on its one review

The review (`REVIEW.md`, verdict FREEZE AFTER FIXES) read the stake as committed alone at `5d5612d2`: three blockers,
eleven fixes, three notes. Each finding was checked against its source before it was applied, and the fixes went into
the stake in one pass. All seventeen are adopted, two with a change (2 and 8).

| # | finding | decision | checked against |
|---|---|---|---|
| 1 | G3's photon check resolves a radius to `1e-8`, and `I` moves by more than the gap under test at that size | Adopted. G3 gates on the half-trace, `abs(s) <= 1e-13`; the photon is printed and gates nothing. Q2 reads on `s` | The review's script made again by the drafter, off the staked cells: with every radius larger by one part in `1e8`, `I` moves by `-7.947e-6`, `-2.3997e-5`, `-3.2503e-5`, `-3.6089e-5` at 4, 6, 8, 10 nodes, and by `+7.947e-6`, `+2.3996e-5`, `+3.2502e-5`, `+3.6087e-5` with every radius smaller; `ds/dR = -1.5` on an axis. `beat2.rs`, `photon`: `1 - s s` is one in f64 below `abs(s)` of about `1e-8` |
| 2 | The quotation of `CAMPAIGNS.md` entry 128 was cut before its colon; the entry names another design and another order | Adopted, with a change. The entry is quoted whole at the head of the stake, which now says it takes the spike's design 2 and takes it before the split cells are read. The review asks for a sixth ruling. None is written here: a ruling is the research lead's. The stake records what the word of 2026-12-31 covers (this stake's cells run while PRICE-FORM-2's queue, whose last two cells are the split cells, is paused) and that the draft ruled on quoted the entry short. The entry's order is put to the research lead with the review's report | `CAMPAIGNS.md` entry 128; `SPIKE_PRICE_FORM2.md` section 4, design 2, and section 8, task 7 |
| 3 | Q12 turns M2 red, so it convicts nothing about `s_ax` | Adopted as proposed | Arithmetic: one axis of `S(32)` raised by `2e-6` moves the mean by `6.7e-7`, above `nu` |
| 4 | No gate ties a point's `l` to its weight | Adopted. G6 sums `T(l)` times the point's own weight over the list as written; plant Q18 added | The stake's G1, G4 and G6 as committed: none reads `l` and `W` together |
| 5 | The waivers of M1 and M2 let growing steps through | Adopted as proposed; plant Q19 added | The stake's words as committed |
| 6 | The synthetic plants are not sized or isolated | Adopted as proposed | The stake's words as committed |
| 7 | An output that is not a number passes the bit comparison and leaves no branch | Adopted in G2: every output finite; the header and the refusal count of every worker's kernel | Logic of the branches: no comparison with a NaN holds |
| 8 | `nu` is PRICE-FORM-2's, with no reason on this rule | Adopted, with a change. The sums are compensated (Neumaier, PRICE-FORM-2's host rule) and the plain sums are printed beside them; the review's worst case for a plain sum, `1.0e-8`, is in the `nu` row with the `2.8e-9` between the two integrands. M-REGIME is cited | `5.5e6 x 1.1e-16 x 17 = 1.0e-8` |
| 9 | The M-BAR-FROM-THE-READ line overstates | Adopted as proposed | The stake's words as committed |
| 10 | `0.0205143` is in the record only as cell B21's value, and the price is a function of `A` | Adopted as proposed | `(A ln 3 - 2/3) / (16 pi^2)` is `0.0205144` at `32/9` and `0.0205143` at `A = 3.5555361596` |
| 11 | The Gauss nodes have no named source, and the referee's table stops at 16 | Adopted | `beat2.rs`, `gl` and `table_gl`; `holon_unify::lorentz::gauss_legendre` |
| 12 | The list holds a radius for the first box's directions only | Adopted: every distinct direction with its `n` and `R`, and every point names its direction | The stake's words as committed |
| 13 | G1 (ii) can compare a file with itself | Adopted: the pins go to a directory of the run, and the digests are stated | `pinl2.rs`, `main`: `L2_PINS_DIR` |
| 14 | Q5's kernel needs its source named | Adopted | `676ec4e1` is on main's history, and 31 files of `engine/kernel/src` have changed on main since |
| 15 | Q13 on the unplanted list | Adopted | `beat2.rs`: the plant reaches `fold` through the same sine |
| 16 | Two attributions | Adopted: the `0.758` is cited to the spike's section 4, and the `point2` script (LJ1) is named for `fac` 1/2, 1/4, 1/8 | `SPIKE_PRICE_FORM2.md` line 135; `pinl2.rs`, the `point` script at level 1 and the `point2` segment at `fac_k` 1 to 3 on four worlds |
| 17 | `E_st` will sit below the agreement between pairs of `fac` | No change: `nu` covers it | The stake's "Seen before freezing" |

The review's own readings, and the drafter's run of its script, are now in the stake's "Seen before freezing". No bar on
`I` or `A` moved in this pass. G3's bar is new, and it is ten times the bisection's bracket.
