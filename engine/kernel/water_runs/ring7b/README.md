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

`thermo7.mjs` reads at what heat a walk draws its places: for each kind of motion the mean square of a water's push over kT
times its mean spring. `--mode plain` walks as the classical fronts do (the module's own step, one rescaling bath).

Lists `m57`, `m60`, `m61`: fronts of the plain walk at 2.5 fs (`c2_…`) and 1.25 fs (`c1_…`), and of the walk with every width
zero at 2.5 fs (`bh_…`), beside the plain ones at 5 fs, which melted at 506 K.

`core7.mjs`: ice VII or ice VI with its own melt on both sides. In the fronts above the crystal stands on a wall, and the wall
takes order from it at every heat, below its melting too, so the whole order falls where the front itself stands still.
Here no crystal touches a wall and both of its faces are fronts. Lists `n7a` to `n7c` (ice VII at 2.5, 3.5 and 5.07 GPa,
16 ps) and `n6a` to `n6f` (ice VI at 1, 1.5 and 2 GPa, 40 ps), all on the spread walk. `hyd.mjs` reads a front's last
places: which layers of the crystal it was laid from still stand, and how far their waters have turned.

`order7.mjs`: ice VI's hydrogens. Draws that share their two faces, rings turned at random in the inside alone, each cooled
to rest at fixed sides and walls. The square of their rest energies' spread, over the inside waters and 2RT, is how much a
crystal gains whose hydrogens stand balanced at T. Lists `h6a`, `h6b`: 96 draws of 640 waters from two first draws.

`on7.mjs`: a walk of `core7.mjs` taken further from its last places, which NAME.json holds in the same folder: fresh speeds, 0.6 ps
that wake and settle them, the spread begun anew, and rows as before. A core with no crystal left is not walked. The lists `o7a` to
`o7c` take the cores of ice VII 24 ps further and `o6a` to `o6f` those of ice VI 60 ps, every one of them, whatever its first stage
has shown. `bash go.sh lists/o6a.txt n23 4`, in the folder that holds the first stage's files.

`melt7.mjs`: how fast the pressed melt itself moves, by the very walk that the cores take, with no ice in it: 640 waters in ice VI's box and
588 in ice VII's, molten at 1,500 K, 2 ps at the heat asked for, then 14 ps in which the oxygens' ways along the two sides are followed.
Its spreading by heat says how much slower a front must go in the cold, beside the number that the cores' own law of growth finds. Lists
`m7a` to `m7c`: `bash go.sh lists/m7a.txt melt 4`.
