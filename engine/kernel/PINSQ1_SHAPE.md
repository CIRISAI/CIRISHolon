# kernel/pinsq1.json: the shape (written by `crates/holon-kernel-ref/examples/pinq1.rs`)

One JSON object: a script's name to its list of records, in the order of the calls of `engine/kernel/briefs/CHARGE.md`,
Q8, and the key `fq3`. The scripts and their records, 464 in all: `free` (10), `beat` (32), `gauge` (33), `odd` (26),
`twist.6.0`, `twist.6.2`, `twist.6.1`, `twist.30.0`, `twist.30.2`, `twist.32.0`, `twist.32.1` (11 each; the side, then
`k`), `round.0` to `round.3` (7 each; `k`), `plus` (8), `sixteen` (20), `minus` (30), `flux` (11), `demo` (13) and
`refuse` (176). Every script starts from a module no call has been made on, and every call has a record, its `q_reset`
included. A 64-bit whole number is a decimal string; a digest is the string `0x` and 16 lowercase hex digits.

A record is an array of nine, read after the call. "The laid fields" are those with `ON[s] = 1`, in rising order.

| place | field |
|---|---|
| 0 | the call's return |
| 1 | `W`, the halving sub-steps taken |
| 2 | `RES` as the call left it, read from the words before `q_gauss()` forms it again |
| 3 | `EMAX`, a decimal string |
| 4 | `q_norm(s)` of each laid field, decimal strings |
| 5 | `q_dig_x(s)` of each laid field, the FNV-1a 64 of its first `16 N` bytes |
| 6 | `q_dig_k()`, of the first `4 N` bytes of `K[0]`, `K[1]`, `K[2]` in turn |
| 7 | `q_dig_e()`, of the first `8 N` bytes of `E[0]`, `E[1]`, `E[2]` in turn |
| 8 | the return of `q_gauss()`, called after all the others |

`fq3` is `{"free": [m0, m1, m2], "flux": [m0, m1, m2]}`: field 0's second moment about coordinate 16 on axes 0, 1 and 2,
`Σ_x (c_a − 16)² |X[0](x)|²`, at the end of the script, decimal strings.
