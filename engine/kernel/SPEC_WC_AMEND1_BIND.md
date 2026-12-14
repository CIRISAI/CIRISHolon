# SPEC_WC amendment 1, the binding of `p_modes_scaled`

Frozen 2026-12-07, committed alone on `kernel/wc-build`. `SPEC_WC_AMEND1.md` (frozen at `60a42ad0`), section 5: the referee of the
moving mode's width scale "is a library function in `holon-closure`, merged to `kernel/wc-build` and bound by a further amendment
to this file, committed alone, which names its blob. Until then WA2 (iii) at `s != 1` reads 'not yet bound'." This is that
amendment. It binds one function by digest. It changes no gate, no bar, no script point and no outcome rule; every other line of amendment 1 stands.

## The binding

| what | value |
|---|---|
| function | `held_charge::p_modes_scaled(ks, places, t_n, d, n, s, threads)` |
| commit | `500be23e` on `omega/one-read1-run` |
| file | `engine/crates/holon-closure/src/held_charge.rs` |
| git blob | `b9c79533395c79523db74abf110086054e499365` |
| sha256 | `c8aa6075a5826ab09620a5339e51111d1e6f4af4d6713d3e110cc3a86509087e` |

Its text at that blob: `dial_sched(t_n, d)` with each row's width `h` replaced by `s * h`, `s` the left operand, then
`p_one_mode` per mode through `par_map`, as `p_modes` does. `dial_sched`'s width is `2.0 / tf * (1.5 - x)`, so the scaled width
is `s * (2.0 / tf * (1.5 - x))`, the order section 5 of amendment 1 states and section 1's `wc_wscale` follows.

The builder brings `held_charge.rs` to `kernel/wc-build` at exactly this blob (the referee refuses another digest, as
`pinwc.rs` refuses a `k` digest that differs). From that step on:
- WA2 (iii) at `s = 0.7` and `1.3` is read, bit for bit against `p_modes_scaled` (EXACT), as amendment 1 wrote it;
- section 9's outcome drops the words "without the width scale" when that row and step 4's scaled scripts are green.

## What was seen when this was written

The function's own test, on the referee, on the CPU (`500be23e`): at `s = 1.0` it equals `p_modes` bit for bit on HELD108, all 16
places, `T = 256`, at an axis of 22 degrees (off ONE-READ-1's grid); at `s = 1.3` every mode moves. No kernel value at `s != 1`
has been computed. The build stands inside step 1 of amendment 1's section 10.

misfits: M-PROVENANCE-OVERREACH (contacted: the digests name the bytes of a file at a named commit; they say nothing of which
build ran, which WA2 reads separately).

witness: none (a binding of referee source by digest for a kernel contract; it states no Lean claim)
