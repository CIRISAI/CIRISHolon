# kernel/pinsrsn.json: the shape (written by `crates/holon-kernel-ref/examples/pinrsn.rs`)

One JSON object written by hand (no serde). An f64 and a digest are the string `"0x"` + 16 lowercase hex digits of
the IEEE bits or of the u64; `H` below means such a string. A call's return is decimal text, `D`: `r_step` returns
an i64. Other integers are JSON numbers. `pinrsn` runs under `--release`; `pinrsn --print` writes nothing. The
contract is `engine/kernel/briefs/REASON.md`, part 4.2 (R1 to R7); the scripts are
`holon_kernel_ref::reason::scripts`.

```
{
  "tier": "rsn", "brief": "engine/kernel/briefs/REASON.md",
  "call_fields": [ "op", "ret", "why", "refusals", "digest", "lg" ],
  "scripts": [ S x 12 ]
}
S = { "name": str, "seed": int, "k": int, "maps": int, "gain": number, "calls": [ C, ... ] }
C = [ op, D, int, int, H, H ]
op = ["law", mode, k, P, n] | ["reset"] | ["step", v] | ["set", i, H] | ["logits"]
```

- **The tables.** Before a script's first call the host writes the tables that `reason::fill(seed, k, maps, gain)`
  draws, in R1's order: `c0[0 .. k)`, `b[j][i]` for `j < maps`, `E[v][i]` for `v < 256`, `A[j][i][m]` for
  `j < maps`, `W[v][i]`, `w0[v]`; every other entry is zero. A draw is SplitMix64 from `seed`:
  `((next >> 11) as f64) * 2^-53 * 2.0 - 1.0`, and an entry of `A` is that times `gain / k`.
- **A call** holds, after it: its return, `why` (i32 at `$RSN + 12`), `refusals` (i32 at `$RSN + 40`),
  `r_digest()`, and `lg`, FNV-1a 64 over the 2,048 bytes of the logits' region.
- **The scripts.** `beat_n1`, `beat_n5`, `beat_n15`, `beat_k30`, `beat_k3`: mode 0. `free_p1`, `free_p5`,
  `free_p15`, `free_p7_n5`, `free_k32_p32`: mode 1. `frame_handover`: `r_set` of every coordinate after each
  frame, and a reset. `refusals`: every code of R2 to R6 but 4 and 5, at `gain` 100 so that a step overflows
  (code 6); its last six calls set three coordinates to 1.7e308 so that a logit overflows (code 9, `lg` as it was),
  reset, and read again. Codes 4 and 5 are the gate's own (`gatersn.mjs`, T5), on tables and a count it writes.
