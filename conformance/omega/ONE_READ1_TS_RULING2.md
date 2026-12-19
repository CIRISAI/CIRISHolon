# ONE-READ-1, the TS tier: ruling 2 (the instrument's domain is m <= MAXF - 15; the host refuses above it)

Ruling of the research lead, 2026-12-08, on SPEC_TS (frozen at `8b8c76ff`). It is committed alone, before SPEC_TS amendment 1 and
before step 8. The certified kernel (`kernel.wasm` sha256 `06805289f41893112783271144a4a70871bec4987170d4c1d6a8219a36e95a24`,
at `d21e1c04`) is not changed.

**What was seen.** The blind review of amendment 1's draft (its note 15) read the kernel's text and found that `ts_frames` admits
`m = MAXF = 2^20`. At that size, two walks read past the end of `(memory 910)`, at `0x38E0000`, and the kernel traps instead of
refusing:
- a Sym walk with `read = 1` reads `H[m]`. This is the read-ahead inside a `select`, whose value is discarded at `k = m - 1`.
- a word walk reads `H[k + jj]` for every set bit `jj <= 15`, up to `H[m + 14]`.

The referee does not read there. No gate and no pin exercises `m` above 691,200. Nothing was run to find this; it was read from the
text.

**The ruling.**
1. The instrument's domain is `1 <= m <= MAXF - 15 = 1,048,561` frames. The 15 is the read-ahead `R`, from `ts_walkw`'s `jj <= 15`,
   and it covers `ts_walk_y`'s `+1`. Inside the domain, every read-ahead stays within the `H` region, which is `MAXF` entries long.
2. The largest table ONE-READ-1 stakes is `edges_tau(384)`, with `m = 691,200`. Every table of TS's own scripts is at most that
   size. Both lie inside the domain, at `0.66 (MAXF - 15)`.
3. **The host refuses any table above the bound before any launch** (the Node host `tsrun.mjs`, the device host of step 8, and
   ONE-READ-1's host). On a table file whose `m` exceeds `MAXF - 15`, it prints a refusal line naming the file and `m`. It then
   makes no kernel call and no launch on that table. This is a host line with a plant:
   - **The host line (TSGH):** the host is given a table file of `m = MAXF - 14`, in `tsframes`' format (`cap_tau384`'s arrays
     extended with their own last entries), and one of `m = MAXF - 15`. TSGH is green when the first is refused and the second
     admitted.
   - **TP29**: the host's bound moved to `MAXF`. TSGH must turn red.
4. `ts_frames`'s own admission (`1 <= m <= MAXF`) is part of the certified kernel and stays as it is. The refuse script's pins are
   unchanged. A trap above the domain is outside the instrument; it is not a result.
