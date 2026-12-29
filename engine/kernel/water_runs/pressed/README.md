# The kernel's own water pressed to 6.2 GPa: walks for the next sheet, on trial

`press7.mjs` walks fronts (ice VII beside its melt) and pressed liquids, `ice.mjs` ices VI and VII, each a slab between
the walk's two walls under the page's law, digest `0xaa5b41eeeec36cc5`. The usage of each stands in its head.
`bash go.sh LIST OUT [N]` walks a list, N walks at a time: it first makes the ices' module from `kernel_s5a.wasm` by
`law5e.mjs lay` and reads its digest. A walk writes `OUT/NAME.txt` and `OUT/NAME.json`; one that stands is not walked
again. `lists/fronts56.txt`, `lists/ices57.txt`, `lists/fronts58.txt` and `lists/liquids59.txt` are the shares of four
machines. `bash go_tie.sh [N]` sets ice VI and ice VII beside each other by their free energies at 300 K: four walks at
2.3 GPa (`lists/ices60.txt`), the crystals at rest, every way that their waters can move (`count.mjs`, `count_sum.py`,
which reads its springs with numpy) and twenty walks between walls held in place. `bash go_on.sh FROM OUT [N]` takes the
liquids of FROM 6 ps further: `press7.mjs` steers a liquid's walls too hard where the slab is thick or the push is low,
the push swings from one look to the next and the rows read every second look, so the push that they print is not the
mean one (`go_on.mjs` says how). `r0/` holds the last places of the thin liquids that this list goes on from.

`front6.mjs` walks ice VI beside its own melt, 960 waters, and `bash go6.sh LIST OUT [N]` a list of them (`lists/vi57.txt`,
`lists/vi60.txt`). The count of go_tie.sh sets ice VI beside ice VII to ± 1.2 kJ/mol only; the fronts set each beside the
liquid.

`bash on6.sh IN OUT PS [N]` takes every finished walk of ice VI beside its own melt in the folder IN further by PS
picoseconds, from its last places (`front6.mjs PS --on FILE.json`), and lays it in the folder OUT. `lists/vi10.txt` and
`lists/vi10b.txt` are eight more places at 1.0 GPa, walked 30 or 36 ps at once.
