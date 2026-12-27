# S5i results: the ring of copies, the exact referee of the nuclei's motion

Built in build mode from its brief, `engine/kernel/briefs/RING.md`; no stake. The module
`engine/kernel/kernel_s5i.wasm` (`build_s5i.sh`; 12,068 bytes, 0 imports, 72 pages, 25 exports `i_`, sha256
`0c81e634359d37790e02655beadc710de71d739a48a8d684003a723a67ae4abe`) is two hand-written fragments,
`src_s5i/00_memory.wat` and `src_s5i/9i_ring5.wat`. It holds the ring's own arithmetic and no law. No law's
module, source or pins file is changed. The host `ring5i.mjs` lays each copy in an instance of a law's module,
`kernel_s5s.wasm` for law 7 and for the published water, and takes the pass's forces. `pins5i.sha256` lists the
module, its two fragments and `pins5i.json`.

## What it does

`P` copies of a column of rigid molecules walk as one ring, `P` from 3 to 16. Each nucleus is tied to itself in
the next copy by a spring `m·(P·kT/ħ)²`, and each copy walks at `P` times its mass under the law's whole force.
The springs have a step of their own, an eighth of the pass's 5 fs. The bath strokes once a step, in the middle
of mirrored inner steps. The mean over the copies is the quantum mean for `P` copies.

- **A ring has at least three copies.** `i_open` refuses fewer with code 1, and nothing walks or reads after a
  refusal. `i_part` gives 0 for fewer. One copy (`i_one`) is the classical mover, for the test of bits alone.
- **The bath's draw has a Gaussian's fourth moment**, 3, by two widths and a coin, from whole numbers alone.
- **The energy and the push are read by the middle of the ring**, with the rigid molecule's constant. The
  reading by the springs between nuclei stands beside it in each row.
- **A ring is read whole beside its classical walk.** The count (S5n) hears the classical walk at the same
  place. The ratio of the count's energy for `P` copies to the count's whole energy, each frequency put right
  for the step, is the copies' share. The ring's move from the classical walk, over the share, is the whole move.
