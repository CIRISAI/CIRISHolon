# LIGHT-LEVELS: how the five light copies wear, exactly

Campaign 131, task C3. Lean: `lean/CIRISHolon/LightLevels.lean`, 46 theorems, ten planted false forms refused; `SixSpin.lean` is now
imported at the root. Checks: `light_levels/levels.mjs`, `light_levels/RUN.txt`, seven planted faults convicted. No kernel run, and no
number at TURN-ONE-2's staked size of the turn.

## The finding

A word has six copies. The read sees one pattern made of all six and wears that one. The other five are light: they wear because a turn
sets the copies' phases apart.

**The levels obey one equation, at every turn and every strength.** With the copies at phases `x_J` and weights `h_J^2`, and a read that
takes the share `c` of the one pattern it sees, `zeta exp(i x)` is a level exactly when

`sum_J h_J^2 cot((x_J - x) / 2) = i (2 - c) / c`   (`level_law`).

With spin the same equation holds with a two by two matrix in place of the sum (`level_law_spin`). No order is dropped in either.

**Three things follow.**

- **A turn moves wear. It makes none.** The six rates add to the heavy copy's own, whatever the turn (`rates_add`).
- **A light level wears in two ways.** One goes through the heavy copy, the other through the copies' own spin (`branch_spin`). Each
  root of the copies' secular sum starts one level, and the level leaves it along
  `i / (2 |k|^2) ((2 / c) (A_00 - (A_01 + i c b) (A_10 + i c b') / A_11) - 1)`.
- **Two copies at one phase keep a level with no wear,** when the copies share one spin vector (`tie_unworn`).

**The record's closed level is the weak read of the exact one.** The heavy way's factor is `1 / tanh(Gamma / 4)`, with `Gamma` the heavy
copy's rate. The record's `4 / (Gamma |k|^2)` is under it by at most `Gamma^2 / 48` of itself (`record_level`).

## The numbers

On the record's own 27 cells (`six_spin/sixspin_axes.mjs`: boxes 15, 21 and 27, three turns alike on the axes, strengths `3/4`, `1/2`,
`1/4`), every mirror mode and all five levels:

| | over the form's own level, at the medians |
|---|---|
| both ways | `0.99995`, `0.99999` and `0.99971` at the smallest turn, strengths `1/2`, `3/4`, `1/4` |
| the heavy way alone | `0.9953` to `1.0021`; single levels reach 3 % at strength `3/4` |

Level by level, the miss falls in step with the turn. Taken to no turn it is `1.4e-6` to `4.3e-5`, under the expansion's own next size
in all nine rows. The record's printed medians come back in all 27 cells to `4.9e-6`. The exact equation, on 400 levels found without it at
turns from `1e-5` to `0.3`, leaves `0.023` of its rounding.

## What it pays and what it leaves

Task C3 asks for the second-order elimination that `LightFamilies.lean`'s header states: it is proved, with the exact form above it.
Both light scales are now closed expressions in the turn. What sets the size of the turn is C1's. That the walk holds the form, level by
level, is TURN-ONE-2's read. The second-order form where two copies tie is not in the file; the exact equation holds there. No row of the
fair table moves on this note.

## Credit

The secular equation of a diagonal matrix changed at rank one: Golub (1973), `PRIOR_ART.md` C79. For a unitary matrix: Gragg and Reichel,
[Numer. Math. 57 (1990)](https://link.springer.com/article/10.1007/BF01386438). The levels of a walk read again and again as points of
balance among charges on a circle, at the whole read: Yin, Ziegler, Thiel and Barkai, [1903.03394](https://arxiv.org/abs/1903.03394). The
`4 / Gamma` of a state watched through a fast-decaying one: Muga, Echanobe, del Campo and Lizuain,
[0805.1199](https://arxiv.org/abs/0805.1199). These were read in search extracts on 2027-01-02, and the extracts hold no cotangent sum at a
partial read.
