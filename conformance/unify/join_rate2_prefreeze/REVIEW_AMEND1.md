# JOIN-RATE-2 amendment 1, the one review of the draft `21006d27`

Reviewer: a fresh agent (Opus, standing approval), read-only. Its verdict was "freeze after fixes". It found no gate,
bar, plant or branch changed since the freeze. It found the LPM start's attraction and stability, the tanh-sinh nodes
and weights, and the fixed summation order right. Its findings, condensed, each with its answer in the frozen
amendment:

1. The start's error falls by `exp(-2 int b Re sqrt Q dt)`, and the fall is weak where `M_eff^2 < 0` and `Im Q` is
   small, which is the case at G-LPM's point. *Answered:* the decay factor is written in; G-LPM's quantity with the start
   at `b |sqrt Q| <= 40` is printed beside it.
2. The ceiling at `b = 300` was undisclosed. *Answered:* stated; the starts at the ceiling with `300 |sqrt Q| < 10` are
   counted and printed.
3. Budget hits passed silently. *Answered:* counted and printed on G-FE, G-PHI and the read.
4. The zeroed values were uncounted, so "measure zero" was unchecked. *Answered:* counted and printed; the sentence is
   dropped.
5. The 2 % gap at `G = 0.2` is untested against the inner rule and the zeroing. *Answered:* the off-point check (inner
   `1e-8`, budget `16000`) moves the value by `2.3e-9`; the counts are printed (`82764` budget hits, `740074` zeroed).
6. The disclosure was incomplete. *Answered:* both probes are stated red in plain words; "no other gate quantity was
   computed" is said; the motive and the commitment not to change the rule on a gate reading are said; `6afa3342` is
   named; the probe log `join_rate2_runs/PROBES.txt` is committed.
7. The timeout was not given. *Answered:* `25600` s for the gates and `4800` s for the plants, from the measured costs.
8. The frozen words were not quoted. *Answered:* both quoted.
9. "measure zero". *Answered:* removed.
