# Rings of copies in pressed water

What the nuclei's own motion adds to the free energy of ice VII and of its melt at 5.07 GPa and 480 K, by a ring of
copies (`kernel_s5i.wasm`, tier S5i) under the kernel's final law (`kernel_s5a.wasm`). `kernel/` holds the exact files of
`claude/water-bench-row` that the host reads; `kernel.sha256` their digests.

- `ring7.mjs NAME KIND KELVIN GPA PS a na nz seed --u U --copies P`: one ring; every mass is over `U`.
- `go.sh LIST OUT [N]`: a list of rings, N at a time.
- `lists/`: a line a ring.
- A row of a ring's `.json`: ps; the kinetic energy a molecule in the slab's middle half and in all of it; the potential;
  the density in the middle; the two walls' push; the copies' heat; the hydrogens' spread; the height; the crystal's order.

No outside water model is built or run and no measured value of water is read.
