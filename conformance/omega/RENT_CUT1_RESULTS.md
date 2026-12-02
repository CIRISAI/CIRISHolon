# RENT-CUT-1 results: a maintained state on the walk, its upkeep, and its decay when the upkeep stops

Stake `RENT_CUT1_STAKE.md` (c0cfbb88), frozen after one adversarial review and committed before the
run. Code `engine/crates/holon-closure/examples/rent_cut1.rs`; output `RENT_CUT1_RUN.txt`. Run
2026-12-02. H1 to H4 hold and the three plants convict: branch B2.

## The result

**On the walk a state held by a pump settles at `rho = 0.113704892949` and costs `7.87 %` of itself
each beat. The decay after the pump stops was predicted, before the cut was run, from the held
state's response to a push; the prediction and the decay agree to `1.1e-12` over 500 beats. The
first beat's loss is the rent to `1.2e-17`. The state declines to nothing, and not at one rate: it
loses half in 41 beats, then slows eightfold to a last rate of `3.567e-3` per beat.**

| check | value | bar |
|---|---|---|
| H1 held: change over the last 100 held beats | `2.8e-17` | `1e-12` |
| H2 the books: first beat's loss against the rent | `1.2e-17` | `1e-12` |
| H3 the decay against its prediction, beats 1 to 500 | `1.1e-12` | `1e-10` |
| H4 the restore: back to the held value | `2.8e-17` | `1e-12` |

Plants: a pump that is not linear breaks H3 by `1.2e-2` (and H2 by `8.7e-4`); the prediction made
with the upkeep `10 %` off breaks it by `1.1e-2`; a history that moves breaks it by `2.7e-4`.

## The decay

| beats after the cut | 1 | 10 | 50 | 100 | 200 | 500 | 1,000 | 2,000 |
|---|---|---|---|---|---|---|---|---|
| share of the held value | 0.9213 | 0.7056 | 0.4296 | 0.2082 | 0.0507 | 0.00307 | 0.00044 | 0.000012 |

To a half at beat 41, a tenth at 153, a hundredth at 340. Rate per beat: `2.96e-2` over beats 1 to
10, `1.41e-2` over 100 to 200, `3.568e-3` over 1,000 to 2,000, `3.567e-3` over 4,000 to 5,000. The
slowest modes set the last rate; what is left by then is four parts in ten thousand.

## What it says

- The protocol of the materials bet's rent-cut holds on the engine's walk as algebra: held
  response in, decay out, the books closing on the first beat.
- A fragment of this model keeps nothing: every mode decays, and a state cut from its upkeep is
  below a thousandth within 700 beats. What outlasts the bulk is the slowest modes, at a rate
  an eighth of the first.
- The three ways the prediction breaks are a pump whose strength depends on the state, a wrong
  figure for the upkeep, and a history that moves.

This is a linear model without noise. It is not the bench experiment of bet 10 and says nothing
about any sample of material (`conformance/materials/README.md`).
