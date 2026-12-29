# The nuclei's motion at ice VII's melting

Fronts of ice VII beside its melt at 5.07 GPa under the kernel's final law, each walked by one of four ways: a ring of
copies (`ring7.mjs`, tier S5i's ring); the spread walk; the spread walk's own step and baths with every width zero
(`--mode bare`); and the classical walk with one bath (`press7.mjs`, tier S5g). `gap7.mjs` reads what the spread adds to
the energy of the crystal alone and of its melt alone (tier S5e's sums). `kernel/` holds the exact files of
`claude/water-bench-row` that the hosts read, and `kernel_ice.wasm`, which `law5e.mjs lay kernel_s5a.wasm` makes;
`kernel.sha256` has their digests.

- `go.sh LIST OUT [N]`: a list of walks, N at a time. A line: the host, then its arguments.
- `lists/`: a line a walk.
- A row of a front: the time, the walls' push, the density in the middle, the height, the potential energy a water, the
  temperature, the crystal's order in ten bins of the height, and for `press7.mjs` the heats of travel and turning by bin
  and how far each bath's own temperature stands from the walk's.

No outside water model is built or run and no measured value of water is read.
