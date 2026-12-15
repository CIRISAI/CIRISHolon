# Connected response tier: engineering acceptance

Witness: `StraightLine.span_beat`, `ContactDensity.gather_offsets`,
`collective_contact`, `ContactEndToEnd.cone_iff_cross`. This tests an
algorithm on a specified state, not a new blind pole or speed measurement.
The two-body reduction, parity, local and full-state replays are known.

Use the simultaneous PAIR_B sum, equal-charge labelled walkers with uniform
position amplitudes and up spin. On even boxes partition by initial parity.
Trace the tagged spin after integer beats, with a uniform source A on the
tag's conditional shifts along one axis. Track its two-by-two density and
the first and second derivatives at zero. Compare translation reduction
and parity averaging against direct full states; compare analytic responses
against centered Richardson differences at h=0.001 and 0.002. Require
component error below 1e-13 on states, 1e-11 on normalized expectations,
1e-6 on the derivative checks (roundoff divided by h² plus 4th-order
truncation at six units of travel). Drop a product-rule term as control.
Check projection tracking under label exchange and reject degeneracy.

Compute tagged linked differences through available orders. Test exact
reconstruction at full order, free cancellation, and a held-out next order
against an explicit remainder bound. Reject oversized allocations and
withhold results outside the requested tolerance. Profile L=6,12,18,24 at
the illustrative density 1/72. No assumption of convergence from agreement
of two consecutive truncations. No interpretation as a physical gauge pole.
