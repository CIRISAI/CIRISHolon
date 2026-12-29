# kernel/pins3w.json: the shape (written by `crates/holon-kernel-ref/examples/pin3w.rs`)

One JSON object, a script's name to its list of records, in the order of the calls of `engine/kernel/briefs/WEAK.md`,
B10. Every script begins at `w_init`, which has no record. An f64 is the string `0x` and the 16 lowercase hex digits
of its bits; a digest is the same form.

| script | its calls, in order | records |
|---|---|---|
| `corners` | `w_read(w)`, `w` from −1 to 16 | 18 |
| `act` | `w_act(w)`, `w` from −1 to 16 | 18 |
| `turn` | `w_turn(w)`, `w` from −1 to 16 | 18 |
| `sets` | `w_set(z, i)`, `z` from −1 to 2, and for each `z` the `i` from −1 to 3 | 20 |
| `count` | `w_strengths()`, `w_hands()` | 2 |
| `fall` | `w_neutron()` | 1 |
| `mirrors` | `w_mirror(row)`, `row` from −1 to 10, then `w_neutron()` | 13 |

A record is an array of 32, read after the call. Place `k` from 1 to 24 is `w_num(k − 1)`, the i32 at byte `4(k − 1)`
of `$WEAK`:

| place | field |
|---|---|
| 0 | the call's return |
| 1, 2, 3, 4 | `read`, `beat`, `hand`, `weak` |
| 5, 6, 7 | `w0`, `w1`, `w2` |
| 8, 9, 10 | `q6`, `gone6`, `kind` |
| 11, 12, 13 | `F`, `G`, `N` |
| 14, 15 | `mu_p`, `mu_n` |
| 16 | `same` |
| 17, 18, 19, 20 | `a`, `A`, `B`, `D` |
| 21, 22, 23, 24 | `row`, `way`, `refusals`, `why` |
| 25, 26, 27, 28, 29, 30 | the bits of `w_val(0)` to `w_val(5)`: `q_mev`, `end`, `f`, `rate`, `life`, `ft` |
| 31 | `w_digest`, the FNV-1a 64 of `$WEAK`'s 192 bytes |

Where the brief leaves an order of f64 operations open, or what a call writes, the head of
`crates/holon-kernel-ref/src/weak3.rs` says which one the pins hold.
