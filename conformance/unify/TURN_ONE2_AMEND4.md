# TURN-ONE-2, amendment 4: the referee's answer tables are cleared before G-BITS

2026-12-15. Committed alone, before the rerun of stage bits on box 21.

## What was seen

Under amendment 3 the rerun made the 12 polished form cells of box 21, its new eigen-start requests, G-TURN (green, P-TURN
convicted), G-RAY and G-EMBED (green, P-RAY and P-EMBED convicted), and the four lane tables. Stage bits then printed `G-BITS
box 21: 349 of 384 referee series equal lane R's bit for bit; P-BITS: 384 of 384 differ` and stopped.

The referee's `br1ref answer` appends to its table. The driver removes a lane table before it is answered, but not the
referee's `B<car>.ref.tab` and `P<car>.ref.tab`. These still held the first run's 192 answers, made on the unpolished starts,
so each table had 192 rows of the old starts and 192 of the new. The gate counts 384 where it counts 192.

## The amendment

The driver removes `B<car>.ref.tab` and `P<car>.ref.tab` before the referee answers them. The gate, its bar of 192 of 192, and
its plant do not change. Stage bits is run again on 21, then on 15 and 27 in order.
