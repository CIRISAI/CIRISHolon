# kernel/pins3c.json: the shape (written by `crates/holon-kernel-ref/examples/pin3c.rs`)

One JSON object, a script's name to its list of records, in the order of the calls of `engine/kernel/briefs/NUCLEUS.md`,
B7: `words` (18 records), `sets` (4,099), `ten` (10), `more` (7) and `fence` (6). Every script begins at `c_init`, which
has no record. An f64 is the string `0x` and the 16 lowercase hex digits of its bits; a digest is the same form.

A record is an array of eleven, read after the call:

| place | field |
|---|---|
| 0 | the call's return |
| 1, 2, 3 | `c_charge6`, `c_words`, `c_leptons` |
| 4 | `c_row`, S3's row or −1 |
| 5, 6 | `c_refusals`, `c_why` |
| 7, 8, 9 | the bits of `c_mass`, `c_over`, `c_over_mev` |
| 10 | `c_digest`, the FNV-1a 64 of `$SET3`'s 64 bytes |
