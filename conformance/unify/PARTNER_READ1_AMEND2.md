# PARTNER-READ-1, amendment 2 (committed alone, before any referee, kernel text or host)

Stake `PARTNER_READ1_STAKE.md` (`c1b25b6a`), amendment 1 (`24e3552b`). Known when written: the same as amendment 1;
no number of the tier computed.

1. **The quadrature's acceptance reads the loop part's real component.** A box is accepted when the eight children's
   Gauss-Legendre sum of `Re Pi_loop` differs from the parent's by at most `tol * h^3` (`h` the box's side; the zone's
   total then carries at most `tol` per `e^2` after `NORM`), or at the depth cap `12`. The total and the four parts are
   accumulated over the same accepted boxes. (The loop's imaginary part is odd in `l` and singular at the origin, where
   the root's split puts a corner; it is accumulated, not used for acceptance.)
2. **G-CONV restated in its own terms.** At the four tolerances the number of accepted boxes increases strictly, no box
   is accepted at the depth cap, and the last step of `Re` of the loop part's integral is under `1e-6`. P-CONV (the
   depth cap set to `4`) is nonzero in that observable: it accepts boxes at the cap at the finest tolerances.
