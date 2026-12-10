# HAND-2, not staked: why a cut on the electron's momentum does not hold it to the origin's cone

2026-12-09. A note on a stake that was drafted in the head and not written, with its reason. No response of light
was computed. The geometry is `hand2_runs/region.txt` (`engine/crates/holon-unify/examples/hand2_region.rs`).

## What was to be read

HAND-1's amendment 1 derives that light's own one-loop response on the beat carries a logarithm, `L = -1.845477`,
from the 35 of the beat's 36 cones that are slower than light; the origin's cone alone gives `+1` to the electric
and `+1` to the magnetic response, which cancel. The matching read for the electron's band price `X_F` was to be
light's response with the electron held to the origin's cone.

## The cell

`s(k) = (1/2) Re tr U_beat(k)`. The part of `s > 0` joined to the origin is the electron's first cell `E`.

- It is light's first band `F` at half scale: `LORENTZ3C_STAKE.md` defines `F` by `s(l / 2) > 0`. Volume `0.617`
  on a grid of 192 a side, against `F`'s `4.959683181 / 8 = 0.619960`.
- It reaches `pi / 6 = 0.523599` on each axis and `0.5324` to `0.5328` on the diagonals.
- It holds 1 of the 36 nodes, the origin. Nodes have `s = +-1`, so none lies on its edge.

## Why the cut does not give the read

Holding light to `F` removes virtual photons: light has no filled states, and the cut is a region of an integral.
The electron has a filled band. A cut on it has three readings, and each fails.

1. **Only the states in `E` are filled.** The lower band is then filled inside `E` and empty outside, and the
   cell's edge is a surface between filled and empty states of one band. A state at distance less than `q` inside
   the edge couples to an empty state of its own band at `k + q` with an energy gap of order `q`; there are of
   order `q` times the edge's area of them. Their sum does not vanish as `q` goes to zero, so `Z_E = -E2 / q^2` grows
   as `1 / q^2`. The vacuum is a metal with its surface at the cell's edge, and it screens: light has a mass.
2. **States outside `E` do not exist at all, as filled or as intermediate states.** The same layer of thickness `q`
   then loses its partners in the upper band. For the link the missing terms do not vanish at `q = 0`, so
   `E2` has a term in `|q|` and `Z_B` grows as `1 / |q|`; a uniform link is no longer pure gauge.
3. **The band is filled everywhere and only the integrand over `E` is kept.** The integrand of `E2` is not unique:
   its within-band terms are brought to one form by renaming `k` to `k + q`, which is exact over the whole zone
   and not over a cell. The share a cell holds depends on the form chosen.

So the origin's cone cannot be isolated by a region of momentum. What isolates it has to remove the 35 slow cones
from the vacuum itself.

## What this leaves for the hand: the record already names what removes the 35

The session first wrote here that the wall was "the record's one candidate" and a new question. It is neither. The
record holds the answer in two places and the owed campaign by name.

- **The read leaves one momentum alone** (NODES-READ-1, campaign 100, met; `STEELMAN.md`, the floor of the read;
  `Forced.origin_no_turn`, `Read.read_fixes_iff`). On the beat's 36 nodes the read's turn `G(k)` is zero at the
  origin and at no other; at each of the other 35 the flavour coherence decays at `1.25 h` a beat, half-lives
  `141.8` to `142.0` beats, the smallest rate `3705.7` times the origin's neighbourhood. A state at the origin
  costs nothing; a state at any of the 35 pays rent every beat. The turn has the form of Wilson's term for lattice
  fermions, a convergent finding the steelman already credits.
- **The wall counts one cone for each field** (CELL1). At `0.05429` nat a cone, 45 fields of one cone give a cell of
  `3.12` Planck lengths inside the measured `3.25` to `3.71` band's neighbourhood; every field carrying all its
  cones gives `8.84`, outside it.
- **The owed campaign is this question**: "which fields count on the wall" (`CLAUDE.md`, step 11; campaign 38).

Light's response is a third reading of the same count. With all 36 cones counted its logarithm is `-1.845477`
(HAND-1, amendment 1); with the origin's alone the electric and magnetic logarithms are `+1` and `+1` and cancel.
The 35 that make light's speed run are the 35 that pay rent.

## The count under the read, from the record's own rate

`hand2_runs/count_under_read.txt` (`engine/crates/holon-unify/examples/hand3_count.rs`). The read's rate at each
node is NODES-READ-1's routine, copied unchanged; the cones' weights are HAND-1 amendment 1's. A cone is counted by
the share of it left after the read's history, `exp(-Gamma T)`. That link is this note's. It is not on the record.

| the read | share left of each of the 35 cones | electric, magnetic (cones) | `L` |
|---|---|---|---|
| off | `1` | `-222.93`, `-4.36` | `-1.845477` |
| the record's standing read, `h T = 2` | `0.0818` to `0.0821` | `-17.33`, `+0.56` | `-0.151053` |
| `h T = 4` | `0.0067` | `-0.50`, `+0.96` | `-0.012364` |
| `h T = 8` | `0.000045` | `+0.9900`, `+0.9998` | `-0.000083` |
| `h T = 16` | `0` to 6 figures | `+1.0000`, `+1.0000` | `0` to 6 figures |

- The 35 all decay at `1.25 h` a beat, so one number carries it: `L = -1.8456 exp(-1.25 h T)`.
- At the record's standing read the logarithm is 12 times smaller and still `16,000` times HAND-1's edge.
- It falls under that edge at `h T = 9.8`.

## Why this is a note and not a stake

Two things stand between this and a staked read of light's response with the read on.

1. **A read that scales every mode by one factor a beat changes nothing in light's response.** The response is a
   second-order shift of the walk's eigenvalues, which depends on their ratios; a common factor cancels. The first
   model tried here, each mode's matrix times its surviving modulus, leaves the logarithm exactly where it was
   wherever the modulus is flat, which is at all 35 nodes.
2. **The record's read acts on a flavour vector of each mode. How it enters the walk's two-component loop, and how
   it meets a link, is not on the record.** Counting a cone by its surviving share is one reading; it gives the
   table above. A share that varies with momentum also has to move with the link, or a uniform field stops being
   pure gauge.

That missing statement is the hand as `STEELMAN.md` words it: the contact whose kick is proportional to the
thing's own mode (`ForcedThree.kick_proportional_is_turn`).

**The read owed, for the first row:** light's response on the beat with the read on, once the read's contact with
the loop is written from the walk. HAND-1's read on the kernel stays as staked: it is the same response with the
read off, the first line of the table above.

## The pair's weight, from the Lean: the loop is one line, and light reads the charge carrier

HAND-3's review found the pair's weight to be the stake's own choice (`hand3_prefreeze/REVIEW.md`, S2). The Lean
says more than the stake used.

- `Read.State` is a count and a flavour vector. `Read.readState` acts on the vector and leaves the count
  (`Read.count_kept`).
- `StraightLine.gturn` names the flavour vector: "the turn of the charge carrier at one sub-step".

So a thing has two parts, and the read touches one. **A vertex that read the count would lose nothing to the read,
at any mode, and the 35 cones would keep their logarithm. Light reads charge, the charge carrier is the vector, and
the vector is what the read takes.** That is why the logarithm goes, and it is forced by which part light couples to.

It also fixes the weight. A virtual pair is one line: the particle at `k +- q` is the line going forward and the
hole at `k` is the same line coming back. The read acts on the line's state once a beat, not on two things apart.
Write the line's flavour state as a count part `x_0` and a vector part `x`, turned by `phi_p` going forward and
`phi_h` coming back, `phi_bar` their mean and `Delta` half their difference. One beat is:

- the vector turned about `z` by `phi_bar`, call it `y`;
- then `x_0 -> x_0 cos Delta - i y_z sin Delta` and `y_z -> y_z cos Delta - i x_0 sin Delta`, with `y_x`, `y_y` kept;
- then the read: the count part kept, the vector part read about `n`.

The weight of the pair at beat `t` is the vector part along `n` that comes back from a start along `n`: a 4 by 4
map, where HAND-3 as frozen uses a 9 by 9 one for two things read apart. At `q = 0` the two turns are equal,
`Delta = 0`, and the weight is `c(t) = n . M^t n`, the first power, where the frozen stake has `c(t)^2`. The review's
cone arithmetic says lines A and B are the same for either weight and the constant of line C is not. HAND-3 stands
as frozen; this weight is the one the next stake uses.

**What the link's invariance then says.** The vertex carries the charge's axis `n`, and the turn about `z` does not
keep a vector along `n` unless the turn is whole. So charge is kept at the origin and not at a turned mode. The
review's `Pi_L = +1.2695` is that statement as a number: the 35 cones do not hold a lasting charge. The frame already
says so in its own words, as a test that separates it from a smooth theory: "charge off the thirds, only on things
in motion" (`STEELMAN.md`). A contact with the link that respects this is the one to write, and it is not the
smooth theory's.
