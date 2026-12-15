# What turn the measured mixing asks, from the next order's closed forms

Campaign 135, with 131. 2026-12-15. The arithmetic on `NEXT_ORDER_MIXING_NOTE.md`'s closed forms (committed `6aa92157`),
by `light_families/lf_mixask.mjs` (committed alone at `c2d9a5ea` with its forecast; the overlaps' baseline fixed at
`aae73326` before any number was used), output `light_families/lf_mixask.txt`. Branch `unify/kept-mixing`.

## The finding

The mixing the read's change over a beat gives is first order in the families' turn `eps` and first order in that change
`d`: `|V - 1| = eps d K`, with `K` read from the walk at every mirror mode, the same to four figures at two turns and two
`d`. With the record's `d = 3 / n* = 9.23e-5` a beat, every measured entry asks a turn far above a whole turn, and far above
the turn charm over top asks:

| entry | measured | `K` (median over modes, boxes 15, 21, 27) | `eps` asked | over the charm-over-top ask `1.88e-4` |
|---|---|---|---|---|
| `V_us` | `0.22431` | `0.322`, `0.239`, `0.365` | `7.5e3`, `1.02e4`, `6.7e3` | `4.0e7`, `5.4e7`, `3.5e7` |
| `V_cb` | `0.0411` | `0.415`, `0.315`, `0.381` | `1.07e3`, `1.42e3`, `1.17e3` | `5.7e6`, `7.5e6`, `6.2e6` |
| `V_ub` | `0.00382` | `0.405`, `0.307`, `0.372` | `102`, `135`, `111` | `5.4e5`, `7.2e5`, `5.9e5` |
| `J` | `3.12e-5` | `0.075`, `0.044`, `0.135` (per `(eps d)^2`) | `222`, `288`, `165` | `1.2e6`, `1.5e6`, `8.8e5` |

The asks do not agree with one another or with charm over top's: they lie `5e5` to `5e7` times above it, and every one
asks more than a whole turn. **One turn for the families' scale and the mixing fails at the next order with the read's
change over a beat as the only beat-to-beat change:** at the charm-over-top ask the entries come out at
`eps d K = 1.88e-4 x 9.23e-5 x 0.3 = 5e-9`. The entries are the largest of their kind, so these asks are the least any
pairing of the light levels with the families asks (the pairing is open on the record).

## What was fixed before the run

Modes (every mirror mode of the boxes of 15, 21, 27), the turn (the rung alike on three axes, and twice it), the strength
(`1/2`), the words' widths `h` and `h (1 + d)`, the pairing bound, the targets and `n*`, all in the script's header at
`c2d9a5ea`. The forecast in that commit: the heavy-light asks above `1e2` and over the charm-over-top ask by more than
`1e5` (met); `V_us` zero order in `eps` inside the equal pairs (not met: `K_us` is the same at both turns, so `V_us` is
first order in `eps` as the other entries are).

The first run, before `aae73326`, read the closed form's own non-orthogonality (its right vectors overlap at `d = 0` by a
part first order in `eps`); it is kept in the commit message, not used.

## What it states, and what it owes

- The read's change over a beat is the record's one beat-to-beat change; at the record's size, `9.23e-5` a beat, it
  gives a mixing of order `eps x 1e-4` and cannot give the measured mixing at any turn below one.
- Owed (135): a beat-to-beat change of the read of order one in the light space, not `1 / n*`: the change must be a part
  of the read that differs between consecutive beats by a finite amount and breaks the copies' turn.

## Prior art

As in `MIXING_AXIS_NOTE.md` and `TURN_BREAK_NOTE.md`. The relation that a mixing angle is first order in the breaking
that separates two sectors' mass matrices is the general perturbative statement those notes credit (Low and Volkas;
Adler; Saldaña-Salazar for the mass-ratio form); no new credit.
