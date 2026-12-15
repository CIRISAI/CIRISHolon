# N-walker shared memory: engineering checks

Witness: `StraightLine.beat_list`, `RelationalEndToEnd.six_pulse_geometry`,
`ContactDensity.collective_contact`. Use the same-charge simultaneous sum
of coincident pair generators (the local replay through five spins is known).
Use labeled walkers, periodic boundaries and zero sources. Retain the full
complex tensor; partition a single state across workers. Bound workers at
four. Check the two-walker restriction vs the existing full WASM and check
a triple collision against a Cartesian generator exponential. Check norm,
adjoint reversal and byte equality of serial and parallel output on the same
state. Use the existing `1e-13` component and `1e-11` norm gates. Plant:
omit contact on an overlapping input; require error above the component bar.
Reject oversized states before allocating. Measure wall time separately;
no physical speed or thermodynamic extrapolation follows from throughput.
