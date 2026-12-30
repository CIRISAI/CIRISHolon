# kernel/pins3f.json: the shape (written by `crates/holon-kernel-ref/examples/pin3f.rs`)

One JSON object, a script's name to its list of records, in the order of the calls of `engine/kernel/briefs/FUSE.md`, F4:
`sun` (21 records), `more` (40), `pairs` (2,750), `norow` (15) and `fence` (78). Every script begins at `c_init` and
`f_init`, which have no record. An f64 is the string `0x` and the 16 lowercase hex digits of its bits; a digest is the same
form.

A record is an array of twenty-four, read after the call:

| place | field |
|---|---|
| 0 | the call's return; `null` for `f_begin`, which returns nothing |
| 1 to 7 | of side 0, what goes in: `f_sets`, `f_words`, `f_beats`, `f_places`, `f_charge6`, `f_nuclei`, `f_electrons` |
| 8 to 14 | of side 1, what comes out, the same seven |
| 15, 16 | `f_books`, `f_closed` |
| 17, 18 | the bits of `f_energy_u` and `f_energy_mev` |
| 19 | `f_neutrinos` |
| 20, 21 | `f_refusals`, `f_why` |
| 22 | `f_digest`, the FNV-1a 64 of `$FUSE3`'s 128 bytes |
| 23 | `c_digest`, S3c's of `$SET3`'s 64 bytes |
