# RCA-GAUGE-CONE-1: exact node check

Replay specification, after `cfee0519`. Already seen: the band census, the
two failed grid gates and the analytic equal-copy zero. This checks identities
on the shipped field, not a second blind speed measurement.

witness: `StraightLine.span_beat`, `beat_list`, `step1_one_cell_per_frame`;
`FinalThree.isotropic_cone_iff` concerns a quadratic cone once it exists.

Use the frozen PAIR_B operator, all four sides, both spin basis vectors
constant across copies. At `k=(0,pi/288,0)` with twist `L k`, one beat must
return the wave. At `(pi/2,pi/2,0)` it must also return it; at `(pi/2,0,0)`
it must negate it. Use twists modulo `2 pi` for non-grid points. Compare
every complex component at every site under the existing G-GC0 `<1e-13`
bar. Plant: at the shifted node omit the copy rotation. The residual must
exceed `1e-2` (the remaining extra angle has magnitude `pi/16`). Any failed
identity or unconvicted plant stops the check; otherwise `IDENTITIES-VERIFIED`.
No speed read follows from this diagnostic.
