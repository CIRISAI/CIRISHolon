# FRAME-WORDS-1 stake: the read schedule as a word of bits

Written 2026-12-02 before any number below is computed. Committed alone. Instrument: the walk of
FRAME-JOIN-1 (`K` from 2.24 meV, `p = 0.5`, `kappa = 0.0358`, fixed-duration ladder 32, 64, 128,
Richardson on the last two rungs, one decay per sector).

## The word

A sector's read between travel `k` and travel `k+1` uses a frame width. A word `w_0 w_1 ... w_{m-1}`
of bits says which: the read uses the mean of `h_{k+j}` over the set bits `j` (a width past the last
frame is 0, as the engine's symmetric order has it). `10` is the engine's ER (this frame), `01` its RE
(the next), `11` its Sym. The all-zero word is no read.

## A. Two bits, two sectors (the sixteen four-bit words `lepton | antilepton`)

For each of the 16 words: `n x (Tr_lepton - Tr_antilepton) / decays / 2` on each rung and its
Richardson value, and its ratio to the word `10|01`.
Staked: (i) the nine words with both sectors read fall on one line, `X (b_anti - b_lep)` with `b` the
mean offset of the set bits (0, 1 or 1/2), each within 1 % of `X`; (ii) a word with exactly one sector
unread (`00|01`, `00|10`, `00|11` and their mirrors) has a net per decay that does NOT fall as `1/n`:
`n x net` grows in proportion to `n` across the rungs (ratio of rung 128 to rung 64 between 1.8 and
2.2), and its net per decay exceeds that of `10|01` by more than a factor 100 at rung 128;
(iii) `00|00` is exactly 0.
Plant: `10|01` reproduces `A_phys = 1.152116e-3` within `1e-4` relative.

## B. Four bits, one sector, against the antilepton at `1000`

Lepton words `1000`, `0100`, `0010`, `0001`, `1100`, `1001`, `0110`, `1111`.
Staked: the excess is `X' x (mean offset)`, mean offsets `0, 1, 2, 3, 1/2, 3/2, 3/2, 3/2`, with one
constant `X'` fixed by `0100`; each other word within 3 % of the line. `1001` and `0110` and `1111`
agree with each other within 3 % (the excess sees only the mean offset at first order).
Outcome B1: the line holds for all eight / fails, with the values (a failure says the excess sees more
of the word than its mean offset).

## What this run does not show

That any particle is any word. It measures what the walk's excess does under each read schedule.
