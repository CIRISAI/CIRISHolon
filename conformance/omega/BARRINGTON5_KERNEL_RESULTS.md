# BARRINGTON-5 on kernel tier B5: results of amendment 1

Amendment: `BARRINGTON5_AMEND1.md` (`1219d529`). Stake: `BARRINGTON5_STAKE.md` (FROZEN `9d2e5a8b`). Referee results, not
rewritten: `BARRINGTON5_RESULTS.md` (`95871935`). Raw run: `BARRINGTON5_KERNEL_RUN.txt`.

## Finding

Tier B5 is hand-written WebAssembly text (27,206 bytes, 0 imports). It reproduces all 14 records of BARRINGTON-5 (four
gates, seven plants, three lines) bit for bit against its referee in kernel mode: 14 of 14 digests EXACT. The same 14 records
from the twin in platform mode equal the recorded referee's, 14 of 14. Kernel mode moves bits only in the return-trace sums
of the 32-grid (D1, P-D1a, P-D1b, N2). The largest move is `1.2e-14` on a trace of size `1e4`. Every staked bar sits
between `1e-12` and `1e-8`, and the tier's verdicts are the referee's: 4 of 4 gates GREEN and 7 of 7 plants CONVICTED.

Of the amendment's own plants, one fails as written. P-K3a flips bit 0 of byte 8 of the steady-state buffer, and N1's
record comes out bit for bit unchanged. So under the amendment as frozen, the K-GATE does not pass, and lines N1 to N3 are
**NOT READ** on the tier. This campaign does not resolve that; the question is at the end. The tier's own branch words for N1,
N2 and N3 are all the stake's top branch, as on the referee. That is shown in the run and is not a read.

N4, the barrier audit, is a reading of published theorems and computes nothing. It is not a line a tier carries.

## The three parties

- **R**, the referee: `holon_closure::barrington5_ref`, unchanged since `13bad2a8`.
- **T**, the twin: `engine/crates/holon-kernel-ref/src/barrington5k.rs`. It writes out again each R function that calls a
  transcendental, with the transcendental routed through `bk_trig::Trig`. For D2, D3, N3, the Bennett circuit, the
  Chebyshev trace and the phase oracle it calls R. Pins: `examples/pinb5.rs`.
- **K**, the tier: `engine/kernel/b5/` (`00_trig.wat` shared with B4 and unchanged, plus `10_b5_exact.wat`,
  `20_b5_float.wat` and `88_barrington5.wat`), built by `engine/kernel/build.sh`. Gate: `engine/kernel/gate_barrington5.mjs`.

## Gates and plants of the amendment

| gate | verdict | numbers | plant | plant verdict |
|---|---|---|---|---|
| K0 | GREEN | 0 imports; the regime validates (`-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types`) | P-K0: one `env.cos` import added | CONVICTED (1 import, K0 RED) |
| K1 | GREEN | T(platform) = R on 14 of 14 records | P-K1: bit 0 of N1's first `f64` word | CONVICTED |
| K2(a) | GREEN | 23,551 kernel-mode arguments listed (sin 10,013, cos 10,013, acos 3,521, exp 1, log2 3); worst sin/cos difference `1.11e-16` (bar `4e-16`); worst `1.0` ulp (bar `4`) | P-K2: one cosine in `[0.5, 1)` moved 8 ulp | CONVICTED (`8.88e-16 > 4e-16`) |
| K2(b) | GREEN | census periods, kernel against platform: 0 of 32,768 differ | (P-K2 above) | |
| K3 | GREEN | tier = T(kernel) on 14 of 14 records (0 differing digests) | P-K3a: bit 0 of byte 8 of the steady-state buffer, N1 re-formed | **FAILED**: N1's digest unchanged (`aa0336e74300f4c9`) |
| | | | P-K3b: checked `i64` add and multiply | CONVICTED (both trap) |

Why P-K3a cannot convict. Byte 8 of the steady-state buffer is the last bit of `f[1]` of mode 0, which is `0.2157`, so the
carrier is nonzero. The flip moves that one value by one ulp. Over the cut beat and the 1,000 held beats N1 forms from that
state, rounding absorbs the change: the final state is byte for byte the unflipped one, and no record word moves. The probe
in the run tried four flips. Byte 8 bit 0 and byte 0 bit 0 are erased, with 0 and 1 final-state bytes differing and 0 record
words moving. Byte 15 bit 0 and byte 14 bit 7 each move 13 final-state bytes and record words 0 and 4 to 10, the branch word
among them.

## The stake's gates and plants, from the tier's own records

| | verdict on the tier | numbers on the tier |
|---|---|---|
| D0 | GREEN | `rho_ss = 0.11370489294933955`, `r = 0.07873430594392519`, first-beat loss err `2.78e-17`, Bennett `U_err = 0`, `8/8`, `S_vN = 1.602e-16` bits |
| D1 | GREEN | counts match, `disagree = 0`, `Tr_sum(F_0^2) = -49152` (err `0`; platform `7.28e-12`) |
| D2 | GREEN | `|Q_8| = 8`, `|2O| = 48`, `NAND_2` length 91 and 16/16, `S_4 = 0` |
| D3 | GREEN | `U_err = 4.44e-16`, amplitudes `1.0` and `0.875` (err `2.22e-16`) |
| P-D0a | CONVICTED | `S_vN = 1.5` bits |
| P-D0b | CONVICTED | `rho_ss = 1.525e-9` |
| P-D1a | CONVICTED | counts wrong, `disagree = 96` |
| P-D1b | CONVICTED | `Tr_sum(F_0^1) = -1.44e-14` (err `49152`) |
| P-D2a | CONVICTED | `S_4 = +E_13` (`e13 = 1`) |
| P-D2b | CONVICTED | `NAND_2` 9/16 |
| P-D3 | CONVICTED | amplitudes `0.25`, `-0.25` (err `0.75`, `1.125`) |

The stake's own K-GATE holds on the tier: 4 of 4 GREEN and 7 of 7 CONVICTED.

## Lines N1 to N3

| line | tier digest | T(kernel) | R | branch from the amendment's table |
|---|---|---|---|---|
| N1 | `aa0336e74300f4c9` | `aa0336e74300f4c9` | `aa0336e74300f4c9` | NOT READ (K-GATE: P-K3a) |
| N2 | `5ccaeb5f9f3472e8` | `5ccaeb5f9f3472e8` | `31c92b59b511d6cf` | NOT READ (K-GATE: P-K3a) |
| N3 | `d9c134f41aeb3354` | `d9c134f41aeb3354` | `d9c134f41aeb3354` | NOT READ (K-GATE: P-K3a) |

N1 and N3 carry the same bits in all three parties: N1's record (RENT-CUT-1's 61,440 rotation angles, `exp(-0.02)`, three
`log2`s) comes out the same in kernel mode as on the platform, and it is R's own. N2's record
differs from R's only in the eleven fields of the return traces and `U^96`, listed in the run with their differences.
The same numbers appear in the tier's records:
- N1: `rho_ss = 0.113704892949`, `rent = 8.952475828795e-3`, `r = 7.873431 %`, `rho_cut1 = 0.104752417121`,
  `U(100)/U(10) = 10.000000000000004`, `U(1000)/U(100) = 10.000000000000002`, `S_vN = 1.602e-16` bits reversible and
  `1.5` bits without uncomputation.
- N2: 6,208 returning modes, `0` disagreements, `max ||U^P - I|| = 1.632e-14`, `min_{q<P} ||U^q - I|| = 0.195090`,
  `max ||U^96 - I|| = 6.528e-14` (platform `6.661e-14`), trace errors at most `1.82e-11` (bar `1e-8`;
  `T = 2` and `T = 4` exact in kernel mode), Born gap at `n = 8` `0.01556396484375`.
- N3: `24/64` and `40/64` depth-1 commutators, `4,096/4,096` depth-2, `0/8` of order 3, `[48, 24, 8, 2, 1]`, `4/4` in `G^(3)`,
  `NAND_3` length 379 and `256/256`, `S_4(a, y, x, c) = 0`.

Each line's branch word on the tier is `1`, the stake's top branch, as recorded on R.

## Timing

The tier's whole run takes 1.6 s in Node (each RENT-CUT-1 run of 5,001 held beats takes 0.3 s). The pin writer takes 12 s in
Rust for R, T(platform) and T(kernel) together.

## Question for the research lead

P-K3a as frozen cannot convict, because a one-ulp flip of one mode's state is erased by the held beats. The rules require a
ruling or an amendment, committed alone and saying what was already seen, before the K-GATE can pass. The probe found
flips that act: bit 0 of byte 15 of the same buffer, the lowest exponent bit of the same value, moves N1's digest and its
branch word. Does the lead replace P-K3a with that flip by amendment and rerun the gate, or rule otherwise?
