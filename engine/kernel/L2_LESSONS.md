# L2 lessons: what the build of the WASM kernel learned

`SPEC_L2_AMEND1.md` section 2 names this file as the place where the kernel's freedoms of operation order are written
down. Every freedom below keeps the bits: each is "a value formed once and reused where the referee forms the same
operation on the same operand bits", and L2G1 (every pin of `pinsl2.json`, 13,957 calls) holds it.

## The freedoms the kernel uses

The first assembly (`cac5db99`) was a literal port of the instrument's operation order: 305 us a point of P, single
thread, on L2G2(b)'s points. Four changes (`0cbbf396`) brought it to 190 us, with L2G1 green after each:

- **The step cache.** A walk's step matrices `step(t, v[axis t], ord)` depend only on the bits of one component of `v`
  and the order. Twelve slots, keyed by the bits of `v`; on a miss, each matrix whose argument has the bits of a held
  slot's same component is copied from that slot, and only the rest are formed. The stencil's sixteen `Sigma`
  evaluations share most of their components, so most steps are copies.
- **Shared chains.** The prefixes `PRE_t(k + q)` and suffixes `SUF_t(k)` of one `(q, k)` are formed once and read by
  both `sub_terms` and `w_chain`.
- **The Z stencil formed once.** The part of `loop_impl_w` that does not read `zb` (the band and the vertices) is the
  same for the four `Z` values of the stencil and is formed once.
- **The contact on walk(p)'s prefixes.** `contact_w`'s `prod_with` for the pair `(s, sp)` starts from walk(p)'s prefix at
  `s`: the same products in the same order.

**Not used: specialised step products.** AMEND1 section 2 allows an operation with a structural zero left out where
every bit, the sign of a zero included, is the same, with the literal product as fallback. The kernel as built
(`kernel.wasm` `1a79f322...`) carries no such specialisation: every matrix product is L1's `$l1_mmul` in full. It is a
freedom still open to a faster build; it would need L2G1 again.

## What the gates taught

- **A bar derived from a printed value must use that value's own digits.** L2G3's dropped-core bar was frozen at `1e-9`,
  half a unit of P's third digit; on d7 and d9 the third digit's half unit is `5e-9`, so no correct kernel could meet it.
  Amendment R7 replaced that one bar by the contract's own rule; the frozen read is kept beside it
  (`l2_runs/L2G3_kernel_read_as_frozen.txt`).
- **LP17 was expected to stay green and did not.** SPEC_L2 section 10 expected a `1e-12` relative move of the sine's
  `S1` to turn no gate red. It turned L2G2(b) red (Sigma `1.53e-12` against `1e-12`; worst `g` ratio `8.8` of the scaled
  bar). L2G2(b)'s bars are tight enough to see a smooth error of that size. LP17 is a reported plant; no outcome reads it.
- **The kernel's harmless reads must be served.** `$b2_xs` evaluates `keyeq(donor, v, ax)` with `donor = 0` when no
  donor slot exists (both operands of `i32.and` are evaluated; the value is unused), so the kernel reads addresses 0 to
  23. On the WASM side this is in bounds; the GPU translation trapped on it until its map served those bytes
  (`L2GPU_RESULTS.md`).
- **Speed.** Measured single thread on L2G2(b)'s points before L2G5 was read: instrument `172 us`, literal port `305 us`,
  the build `190 us`, the build with V8's wasm-into-wasm inlining `140 us` (AMEND1 section 10). The step cache and shared
  chains recovered the literal port's overhead but did not reach a quarter of the instrument's time; L2G5 reads the
  staked ratio (`L2_RESULTS.md`).
