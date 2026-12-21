# DIGEST kernel-relational: `engine/kernel/kernel_relational_simd.wasm`

10,870 B, sha256 `9bbe340a49d157726bc330b8048853184c7800e49d3f0d778b4538d0f39d6cdd` (same bytes in `docs/ladder/`); a hand rebuild in scratch from the three fragments (`wasm-tools parse` 1.264.0) gives the identical digest. Git holds two versions: `3713ad8c`, 6,685 B, `8407e6a7…` (rs_* only; the digest the RRA-1 and EFFECTIVE-CONE-1 stakes name) and `0fd14532` (current; adds fd_*). `papers/IV.md:187` cites `94f45b61b602`, which matches neither. FLAG: `build_relational_simd.sh` writes `engine/kernel/build/<name>.wat` and `.printed.wat` (lines 72-73, 107, 115) whatever output path it is given, so it was not run. Checks: `/tmp/claude-0/s/139123152730/scratchpad/work/kernel-relational/t*.mjs`.

## 1. EXPORTS

42 exports (`memory` and 41 functions; Node v22.23.5), 0 imports; no data, table, element or start section.

| export | signature | semantics |
|---|---|---|
| `memory` | 48 pages, min = max | 3,145,728 B; `grow(1)` throws |
| **getters** | | |
| `rs_marks_ptr` `rs_cube_ptr` `rs_contacts_ptr` `rs_nodes_ptr` `rs_style_ptr` `rs_points_ptr` | `()→i32` | `0x20000`, `0x100`, `0x1c0`, `0x14000`, `0x15100`, `0x15200` |
| `rs_mark_count` `rs_events` `rs_pulses` | `()→i32` | header i32 at 16, 24, 12 |
| `rs_turn` | `()→f64` | header f64 at 32: pulses·θ |
| **rs_\*: legacy trajectories** | | |
| `rs_hit` | `(pair,h i32)→i32` | bit h of the mask (pair 0 `0x4a52`, else `0x318c`); 0 for h > 15 |
| `rs_completed` | `(hop f64)→i32` | truncate, clamp to 0..15; NaN gives 0 |
| `rs_prefix_pulses` | `(phase,pair i32, hop f64)→i32` | phase 0: 0; phase ≥ 2: 6; phase 1: mask bits set in 0..completed(hop) |
| `rs_kept_turn` | `(n i32)→f64` | n·π/24 |
| `rs_init` | `(n,pair i32)→i32` | zero `[0,0x14e00)`, place n walkers, build CUBE and HITS, channels := 1. Codes: 1 n = 0 or n > 729; 2 pair > 1 |
| `rs_origin` | `(i,x,y,z i32)→i32` | set walker i's position. 1 bad i; 2 hop counter not 0 |
| `rs_amplitude` | `(i,c i32, r,im f64)→i32` | set channel c ∈ 0..2. 1 bad index; 2 NaN or above 1e100 |
| `rs_coincident` | `(a,b i32)→i32` | 1 iff both < n and the three coordinates are equal |
| `rs_begin` | `(source i32)→i32` | reset hop counter, pulses, events, turn, nodes; probe := 1/√27 on block `source`; hash buckets if n > 2. 1 n = 0; 2 source ≥ n/27 (n ≥ 27) |
| `rs_step` | `()→i32` | one hop and its pair pulses; returns completed hops (15 when done; -1 if n = 0) |
| `rs_beat` | `(source i32)→i32` | `rs_begin`, 15 × `rs_step`, `rs_reduce`; returns `rs_begin`'s code |
| `rs_reduce` | `()→i32` | 27-to-1 reductions into NODE; returns node count (n/27; 28 at n = 729) |
| **fd_\*: field operator** | | |
| `fd_field_ptr` | `()→i32` | current buffer `$SRC`: `0x40000` or `0x190000` |
| `fd_side` `fd_volume` `fd_field_bytes` | `()→i32` | L, L³, 96·L³ |
| `fd_set_twist` | `(px,py,pz f64)→i32` | store (cos, sin) per axis. 1 if an angle exceeds 2^20 |
| `fd_init` | `(side,schedule i32, theta,q,mix f64)→i32` | set L, schedule, rotation coefficients; zero both fields; twist := 0. 1 side < 2, > 24 or odd; 2 schedule > 2; 3 a value NaN or above 1e100, or θq, θ·mix above 2^20 |
| `fd_set_cell` | `(x,y,z,spin,copy i32, re,im f64)→i32` | write one component. 1 out of range; 2 unbounded |
| `fd_get_re` `fd_get_im` | `(x,y,z,spin,copy i32)→f64` | read one component; NaN out of range |
| `fd_beat` `fd_beat_inv` | `(steps i32)→()` | whole beats forward, or the adjoint; no-op for steps ≤ 0 or before `fd_init` |
| `fd_norm2` | `()→f64` | sum of re² + im² over all components |
| `fd_copy_norm2` | `(copy i32)→f64` | sum over sites of ↑c² + ↓c²; 0 for copy > 2 |
| `fd_charge_current` | `(axis i32)→f64` | sum over sites and copies of ⟨σ_axis⟩: global, no factor q; 0 for axis > 2 |
| **marks** | | |
| `rs_marks_begin` | `(cap i32)→()` | count := 0; cap := min(cap, 2048), unsigned |
| `rs_marks_end` | `()→i32` | flush the partial batch; returns count |
| `rs_put52` | `(kind i32, px,py,pz,sx,sy,sz,ax,ay,az,angle f64, rgba,tag,detail,flags,variant i32)→i32` | stage one record; 1 admitted, 0 over cap |
| `rs_scene_marks` | `(cap,mode i32)→i32` | diagram. Bit 0: two 15-rod loops from POINTS; bit 1: contact spheres; bit 2: 27 boxes, parent, preview. -1 unless `STYLE+44` = 1 |
| `fd_scene_marks` | `(cap i32, scale f64)→i32` | a sphere per cell with ρ > 1e-8, raster order, until cap; returns count |

## 2. MEMORY MAP

48 fixed pages = `0x300000` B.

| region | range | element, stride | content |
|---|---|---|---|
| header | `0x0-0x100` | i32, f64 | 0 n; 4 pair; 8 completed hops; 12 pulses; 16 mark count; 20 mark cap ("Acuity cap"); 24 pair events; 28 mask; 32 f64 kept turn; 40 n/27; 44 beats done; 48 contact count; 52 node count; 56 probe source |
| `$CUBE` | `0x100-0x1c0` | 3 × i32, 12 | 16 backbone points |
| `$HITS` | `0x1c0-0x220` | (h,x,y,z) i32, 16 | 6 contacts |
| `$X` `$Y` `$Z` | `0x1000`, `0x2800`, `0x4000` | f64, 8 | 768 slots each; nmax 729 |
| `$R0` `$R1` `$R2` `$PR` | `0x5800`, `0x8800`, `0xb800`, `0xe800` | f64, 8 | `$CHAN` = `0x3000` each: real plane, then imaginary plane at +`0x1800` (`$PLANE`). Three copy channels, one probe |
| `$BUCKET`, `$NEXT` | `0x12000`, `0x13000` | i32 | 1024 hash heads; a chain link per walker |
| `$NODE` | `0x14000-0x14e00` | 128 B | 28 nodes. Channel c at 32c: a_re, a_im, fine norm W, discarded W - a². Probe M at 96, its unit phase at 112 |
| `$STAGE` | `0x15000-0x150d0` | 52 B | batch of four records (208 B = 13 × 16) |
| `$STYLE` | `0x15100` | i32 | 0 rod kind; 12 sphere kind; 16 box kind; 20, 24, 28 frame colours; 32 parent, 36 contact, 40 centre-child colour; 44 ready flag |
| `$POINTS` | `0x15200-0x15500` | 3 × f64, 24 | 2 sides (stride 384) × 16 points, host-written |
| `$MARKS` | `0x20000-0x3a000` | 52 B | 2048 records |
| `$FA`, `$FB` | `0x40000-0x184000`, `0x190000-0x2d4000` | 96 B a site | 24³ = 13,824 sites each |
| `$HEAP` | `0x2e0000-0x2e8000` | 16 B | "Selection heap"; `$heap_addr` is never called |
| `$TW` | `0x2e8000-0x2e8030` | 2 × f64, 16 | (cos φ, sin φ) for x, y, z |
| `$ROT` | `0x2e8040-0x2e8080` | 4 × f64, 32 | [tan(α/2), sin α, sign, 0] for α = θq (spin layer), then θ·mix (copy layer) |

Mark record, 52 B (`DRAW_ABI.md` R1; checked byte for byte through `rs_put52`): f32 pos @0, 4, 8; f32 size @12, 16, 20; f32 aux @24, 28, 32; f32 angle @36; u8 R, G, B, A @40..43 (the `rgba` argument is stored as a little-endian u32, so it reads `0xAABBGGRR`); u32 tag @44; u8 kind @48, detail @49, flags @50, variant @51.

`rs_init` zeroes `[0,0x14e00)` only: STYLE, POINTS, MARKS and the fd fields survive it. STYLE is zero until a host writes it. The mark routines write header 16 and 20, STAGE and MARKS, nothing else.

## 3. THE STATE

**fd_\*.** One complex field ψ(s,c; x,y,z): spin s ∈ {↑,↓} in the σ_z basis, copy c ∈ {0,1,2}; 12 f64, 96 B a site. Site index `x + L(y + L z)`; component offset `16(3s + c)`, re at +0, im at +8: ↑c0, ↑c1, ↑c2, ↓c0, ↓c1, ↓c2. L is even, 2 ≤ L ≤ 24. The lattice unit is half a cell ("six half-cell steps per axis in three frames", RCA_GAUGE_CONE1_AMENDMENT2), so L = 24 is 12 cells. Two buffers ping-pong: each shift swaps `$SRC` and `$DST`, 15 swaps a beat, so `fd_field_ptr()` alternates between `0x40000` and `0x190000` every beat (measured). There are no walker objects: one linear amplitude field, "a spinor with three copies" (RCA_KERNEL_BRIDGES). The norm is whatever the host writes.

**rs_\*.** n ≤ 729 labelled walkers, default layout `(i mod 9, i/9 mod 9, i/81)`; n = 2 puts both at the origin. Each has a classical position (three f64), three complex copy-class amplitudes and one complex probe amplitude ("instrumentation, not a fourth physical copy"). `build_relational_simd.sh:153` prints `nmax=729` with the comment "legacy rs_* trajectories, not the exact state".

## 4. THE UPDATE, AS MATHEMATICS

Constants (the floats equal the JS doubles exactly): `$THETA` = `0x1.0c152382d7365p-3` = π/24; `$CENC`, `$SENC` = 0.9914448613738104, 0.13052619222005157 = cos(π/24), sin(π/24); `$INVROOT27` = 0.19245008972987526; `$MASK_A` = `0x4a52` (bits 1, 4, 6, 9, 11, 14); `$MASK_B` = `0x318c` (bits 2, 3, 7, 8, 12, 13).

**Hops.** `$hopcode(j)` = axis·4 + weight, a palindrome in each frame. Frame 0 (`0x0a0501`): X1 Y1 Z2 Y1 X1; frame 1 (`0x020905`): Y1 Z1 X2 Z1 Y1; frame 2 (`0x060109`): Z1 X1 Y2 X1 Z1. A beat is 15 hops; the weights on each axis sum to 2 a frame and 6 a beat.

**fd_beat(n).** ψ ← Uⁿψ, U = step₁₄ ⋯ step₀, step_h = E^(m_h) · S_h.
- **Shift** S(a,w): (Sψ)(r) = P₊ψ(r - w·ê_a) + P₋ψ(r + w·ê_a), P± = (1 ± σ_a)/2 ⊗ I₃: the +σ_a part moves +w sites, the other -w, nothing stays. On a plane wave S = exp(-i w k_a σ_a) ⊗ I₃.
- **Boundary.** ψ(r + L·ê_a) = e^(iφ_a) ψ(r): the low-edge gather takes e^(-iφ_a), the high-edge gather e^(+iφ_a).
- **Encounter** E = L₁(θ·mix) · L₀(θ·q), the same at every site whatever is there. L₀(α) acts on each pair (↑c, ↓c): ↑' = cos α·↑ - sin α·↓, ↓' = sin α·↑ + cos α·↓, which is exp(-iα σ_y) ⊗ I₃. L₁(β) is that rotation on (↑c, ↓(c+1 mod 3)): the copy-mixing layer. On equal copies E = exp(-iθ(q + mix) σ_y), the form of a Y shift.
- **Schedule** m_h = `$fd_hit(h)`: schedule 0 is bit h of `0x4a52`, 1 is bit h of `0x318c`, 2 is every hop (15 pulses).
- **Inverse** `fd_beat_inv`: for h = 14..0, L₁⁻¹ then L₀⁻¹ (t, s negated) when m_h, then S_h⁻¹ (gathers swapped, phases conjugated).
- The smallest fd step is one beat: no frame or hop export exists.

**FLAG, schedule indexing.** fd_* reads bit h for the 0-based hop h and pulses after it: schedule 1 pulses at backbone positions 3 and 4 of each frame, (1,1,2) a face middle and (1,2,2) an edge middle; schedule 0 at positions 2 and 5, a face middle and the frame's end corner. rs_* reads bit j+1 after hop j: positions 2, 3 (`PAIR_B`, two face middles) and 1, 4 (`PAIR_A`, two edge middles), as in `src_ladder/00_memory.wat:110-112`, Rust `PAIR_B.map(cube_pos)` and STEELMAN_RCA Link 3. The RCA tiers follow fd_*: RCA_GAUGE_CONE1_AMENDMENT1 §A1 ("hops 2, 3, 7, 8, 12, 13"), `contact.wat` `$pair_run` (`$hit(1,h)`), `walkers.mjs:186` (`w.rs_hit(1,step)`). Verified: a 0-based JS reference matches the kernel to 5.6e-16; a 1-based one differs by 3.8e-3 to 3.7e-1.

**rs_step.** Hop j adds its weight to one coordinate of every walker (f64, unbounded): p_i(h) = o_i + d(h), so the coincidence partition never changes. If bit j+1 of the mask is set, each coincident pair, in a fixed order, on each of the four channels, takes (z_a, z_b) ← (C·z_a - iS·z_b, C·z_b - iS·z_a) = exp(-iθG), G = [[0,1],[1,0]], θ = π/24 compiled in. Events count pair pulses; pulses count scheduled hops, met or not; turn = pulses·θ; six pulses make π/4.

**rs_reduce.** Per block of 27 and channel c < 3: a_c = (1/√27) Σψ; W_c = Σ|ψ|²; discarded = W_c - |a_c|². Probe: M = (1/√27) Σ probe, and M over its modulus (0 if M = 0). At n = 729 a 28th node reduces the 27 nodes.

**The read.** Neither family has a read call. The pulse stands where the read stood ("RCA replaces the external reader with a local collision", STEELMAN_RCA Link 3): six pulses of π/24 a beat spend "the exact quarter-turn budget" (`6 x pi/24 = pi/4`).

## 5. PARAMETERS

| parameter | call | range | hosts use | meaning, in the programme's words |
|---|---|---|---|---|
| `side` | `fd_init` | even, 2..24 | 6, 12 (page default), 18, 24 | lattice side in half-cells |
| `schedule` | `fd_init` | 0, 1, 2 | page: 1 "PAIR_B (face middles)", 0 "PAIR_A (edge middles)", 2 "STEP (all 15 hops)"; `.mjs` hosts: 1 | which hops carry an encounter (FLAG, §4) |
| `theta` | `fd_init` | finite | π/24 everywhere | one encounter's strength; "a benchmark inherited from the solved record algebra, not a derived coupling constant" |
| `q` | `fd_init` | θq within 2^20 | -1/3 everywhere | `q_word`, the word's charge ("16-word charges $Q_u = +2/3$, $Q_d = -1/3$"); enters only as the angle θq. "`q_word = -1/3` alone does not identify an electron" |
| `mix` | `fd_init` | θ·mix within 2^20 | 0.28 (page); 0.25 (stake, `.mjs` hosts); 0 (`nodes.mjs` plant) | `copy_mix`: the angle θ·mix coupling copy c to c+1 |
| twist | `fd_set_twist` | within 2^20 rad | page 0.015 each; `nodes.mjs` `(L * k) % (2 * pi)`; `legacy.mjs` (0,0,0), (0.3,-0.7,1.1), (1.9,0.4,-2.2) | boundary phase; momenta become (2πn + φ)/L. "a uniform `A` is a twist, not a gauge" |
| `cap`, `scale` | `fd_scene_marks` | cap ≤ 2048 | 2048, 0.055 | mark budget; radius = √ρ·scale |

No host sets the rs_* parameters (`n`, `pair`, `source`, `mode`), STYLE or POINTS. Not settable: θ of rs_*, the masks, the hop table, the ρ threshold 1e-8, the fd mark colours (`0xFF38BDF8`, `0xFFF59E0B`, `0xFF34D399` for dominant copy 0, 1, 2), rod width 0.012, contact radius 0.026. `$CHARGE`, `$FDTHETA`, `$MIX` are stored and never read. `fd_set_twist` between beats leaves the field untouched.

## 6. HOW A HOST DRIVES IT

Three files load this binary: `docs/ladder/live_simd.html`, `conformance/unify/rca_gauge_cone1/legacy.mjs` (`gateKernel`) and `nodes.mjs` beside it. None runs the rs_* trajectories; the page takes only `rs_marks_ptr` from that family. No file links to the page.

`live_simd.html`, condensed from lines 73-76, 91-96, 132-141, 159-164, 182-183:

```js
const { instance } = await WebAssembly.instantiate(await resp.arrayBuffer(), {});
const e = instance.exports; const mem = e.memory;
e.fd_init(L, sched, Math.PI / 24, -1/3, 0.28);
e.fd_set_twist(0.015, 0.015, 0.015);
e.fd_set_cell(mid, mid, mid, 0, 0, Math.SQRT1_2, 0);
e.fd_set_cell((mid + 1) % L, mid, mid, 1, 0, 0, Math.SQRT1_2);
if (playing && (++frameTick % 45 === 0)) { e.fd_beat(1); beatCount++; }  // button: e.fd_beat_inv(1)
const count = e.fd_scene_marks(2048, 0.055);            // every animation frame
const ptr = e.rs_marks_ptr(); const dv = new DataView(mem.buffer);
const base = ptr + i * 52; const x = dv.getFloat32(base + 0, true);   // y +4, z +8, r +12
const rgba = dv.getUint32(base + 44, true);
```

FLAG: `base + 44` is the tag, 0 in every fd mark (measured), so the page's spheres are black; rgba is at +40. Copy 0's bytes there are `f8 bd 38 ff`: R and B swapped against the page's legend `#38bdf8`. The kind byte is 0 because the page never writes `STYLE+12` (`DRAW_ABI.md` R9 skips kinds outside 1..10).

`nodes.mjs` writes a plane wave straight into memory: `fd_init(L, 1, pi / 24, -1 / 3, mix)`, `fd_set_twist(twist(kx), twist(ky), 0)`, then `new Float64Array(field.memory.buffer, field.fd_field_ptr(), 12 * L ** 3)` at index `12 * site + 6 * spin + 2 * copy`; after `fd_beat(1)` it builds the view again, because the pointer moved.

`legacy.mjs` G-GC0: `fd_init(L, 1, THETA, QW, MIX)`, `fd_set_twist`, `fd_set_cell` for every site and component, `fd_beat(1)`, then `fd_get_re`, `fd_get_im` against the 6 × 6 `U(k)`.

`index.html` and `tier.js` do not load this kernel. `index.html:106-109` fetches `kernel_collective_simd.wasm` for `encounter.mjs` `contactSequence(bytes)`: digest check `5c09dbb3…4bdd`; `env.memory` = `new WebAssembly.Memory({ initial: 1, maximum: 16384, shared: true })`; six pulses of twelve `contract(0, 8, src, dst, base, -theta / k)` calls ("Horner expansion of exp(-i theta D)", "D = P_singlet - q I", q = -1/3, θ = π/24); the exchange probabilities go to `w.hl_contact_sequence(...samples)`. `tier.js` relays only `kernel_ladder`, `kernel`, `kernel_copies`, `kernel_landscape`, `kernel_line`.

rs_* sequence, run here: `rs_init(n,pair)`; optional `rs_origin`, `rs_amplitude`; `rs_beat(source)`, or `rs_begin` + 15 × `rs_step` + `rs_reduce`; read the header, planes and NODE. Direct marks: `rs_marks_begin(cap)`, `rs_put52(...)`, `rs_marks_end()`.

## 7. MEASURED FACTS

Node v22.23.5, one thread, Xeon 2.30 GHz, shared machine; medians of 40 to 200 calls.

| measurement and regime | value |
|---|---|
| `fd_beat(1)` or `fd_beat_inv(1)`, L = 24, schedule 0 or 1 | 7.6-8.1 ms: 0.51-0.54 ms a hop, 2.5-2.7 ms a frame's share, 37 ns a site a hop |
| `fd_beat(1)`, L = 24, schedule 2 | 9.0-9.6 ms |
| `fd_beat(1)`, schedule 1, L = 18, 12, 6 | 3.1, 0.92, 0.12 ms |
| L = 24: `fd_scene_marks(2048, 0.055)`, `fd_norm2`, `fd_copy_norm2`, `fd_charge_current`, `fd_init` | 0.25, 0.043, 0.008, 0.22, 0.07 ms |
| `rs_beat`, n = 729: no contacts; all coincident (1,592,136 pair pulses) | 0.18 ms; 177 ms |
| kernel against an independent JS reference: L ∈ {2,4,6,8,12}, schedules 0-2, twists, random unit states, 1 and 3 beats and back | worst component difference 5.6e-16 |
| G-GC0 on the record: kernel against `U(k)`, 16 plane waves, L = 6, 12, 18, 24 | worst 1.414e-14, bar 1e-13 |
| `nodes.mjs` replayed, L = 6, 12, 18, 24, schedule 1, mix 0.25: after one beat an equal-copy plane wave returns to itself at k = (0, π/288, 0) and (π/2, π/2, 0), to minus itself at (π/2, 0, 0) | `IDENTITIES-VERIFIED`; worst 9.51e-15; plant (mix 0) 0.112635 |
| RCA_GAUGE_CONE1_RESULTS, same parameters | `NOT-READ`; "The rotation shifts the zero to `k_y = pi/288`"; "`sigma_y` is singled out and the beat's turn of the three directions is not a symmetry of this operator" |
| N beats forward then N back, largest component error; L = 24, page state, schedule 1; N = 1, 10, 100, 1000 | 1.1e-16, 1.1e-16, 7.8e-16, 8.4e-15; not bit-identical. Norm² drift over 1000 beats: 8.0e-15 (schedule 2: 1.4e-14) |
| `fd_beat(3)` against 3 × `fd_beat(1)`; a second instance; L = 12 | 0 differing bytes |
| superposition U(A+B) - U(A) - U(B); L = 6, overlapping packets, 5 beats | 2.2e-16 |
| momentum occupation n(k), before against after; L = 6, 216 modes, 58 beats | change ≤ 6.3e-17 |
| occupied cells at beat ends, single-site start | exactly the start's parity class, L³/8 |
| page state, L = 24, schedule 1: cells with ρ > 1e-8 at beats 0, 1, 2, 3 | 2, 686, 3450, 3456 = L³/4; marks stop at 2048 from beat 2 and cover z ≤ +0.104 of ±0.479 |

The commit subject of `0fd14532` says "exact reversibility (2.26e-16)" and names no regime; no document records it.

## 8. WHAT IT CAN AND CANNOT SIMULATE

- **Walkers and interactions.** fd_*: one one-body field; wave packets superpose and never meet: `enc_layer` "makes the same linear rotation at every site", and "Adding a second wave leaves the first wave's evolution unchanged by superposition" (RCA_KERNEL_BRIDGES). rs_*: up to 729 labelled walkers in lockstep, with an exchange rotation between the amplitudes of walkers on one site; positions are untouched, and "walkers following identical translations cannot spontaneously approach from distinct initial sites" (ASTRA_RELATIONAL_SIMD_WAT). "The separate `rs_*` trajectory contacts do not enter that loop."
- **Species, mass, force, temperature, gravity.** ABSENT in the three fragments (read whole): no species table, mass, potential, bath, random source or field; `q` is an angle.
- **Boundaries.** fd_*: a periodic 3-torus with one phase per axis, fixed within a beat; no wall, obstacle or site-dependent link. rs_*: unbounded coordinates, +6 an axis a beat.
- **Per-cell reads.** Density: the field memory or `fd_get_re`, `fd_get_im`; `fd_scene_marks` gives √ρ·scale for at most 2048 cells in raster order, not ranked. Occupation by copy and spin: global sums only. Momentum: no export; the host transforms the field. No local current: `fd_charge_current` "sums on-site Pauli expectations".
- **Momentum transport.** n(k) is conserved mode by mode (§7): fd_* passes no momentum from one wave to another and damps nothing; rs_* moves nothing relative to anything. No stress or momentum-flux observable exists; "Coarse-grained stress and its response" is what bridge C10-C12 says the shared kernel "must expose".
- **Reader acuity and phase.** Acuity is the mark cap alone (header 20, at most 2048): "The physics continues to process all walkers. The acuity budget limits only the drawing." Coarse-graining is `rs_reduce` alone: retained a, fine norm W, discarded W - |a|², at 27 and 729 walkers. No export takes a reader's phase, position or scale: ABSENT.
- **For a fluid of many walkers the record asks for:** "the finite-density state and its evolution; a lattice full of single-particle amplitudes does not define it"; a reversible collision in which "a lone walker travels as specified and a coincident pair reproduces the two-body contact" and "an off-site pair must not scatter"; a local current and contact response. Later tiers, built on fragments 00, 20, 50: `kernel_contact_simd.wasm` (two walkers, `pair_*`, contact `exp[-i theta (P_singlet + Q A_n tensor A_n)]`, 160 pages, state from `0x300000`), `kernel_walkers_simd.wasm` ("1–6 walkers", "`(2 L³)^N` amplitudes", one shared memory), `kernel_collective_simd.wasm`.
- **Referee and spec.** ABSENT: no Rust referee and no `SPEC_*.md` for this kernel. fd_* is checked in JS (G-GC0, `nodes.mjs`). G-EC0 and G-RRA0 report rs_* "bit-exact" against `kernel_ladder.wasm` on the 6,685 B version; their host is not in the tree, and A9A_LOCAL_STATE_STAKE calls that use "unchecked (no digest in the reports)". ASTRA_FINAL_RELATIONAL_SIMD_WAT embeds the shipped fragments up to `$fd_hit`; its "Field rendering selects the highest-density cells" and "charge current is the integrated \(q\langle\sigma_a\rangle\)" are not in the binary. STEELMAN_RCA_END_TO_END, ASTRA_LADDER_WAT_UPDATE, ASTRA_LADDER_ENCOUNTER_DESIGN: no `simd`, `rs_` or `fd_`.

## 9. STYLE CONVENTIONS

- Fragments `NN_name_simd.wat` (00 memory, 20 encounter, 50 marks) hold module fields only; the script wraps them, in order, in `(module … )`. Line 1 of fragment 00 stays `(memory (export "memory") 48 48)`: the script rewrites that exact line (160 pages for `--contact`, `(import "env" "memory" (memory 160 49152 shared))` for `--walkers`).
- A fork keeps the first 48 pages and puts its state on pages of its own ("The first 48 pages belong to the original ABI", `contact.wat:1`), calling `$hopcode`, `$hit`, `$cis`, `$angle_ok`, `$zero16`, `$addr16`, `$cmul`, `$conj`, `$times_i`, `$half`.
- Script gates: validate with `--features=-relaxed-simd,-bulk-memory,-threads,-reference-types` (threads allowed for `--walkers`); import count 0 (1 for `--walkers`); `f64x2.mul` present ("vector physics"); `f32x4.demote_f64x2_zero` present ("vector mark conversion"); none of `memory.copy`, `memory.fill`, `memory.init`, `data.drop`, `relaxed_`, `atomic.`.
- Zeroing and copying are v128 loops (`$zero16`, `$flush`). Trigonometry is in the kernel (`$cis`: 2/π reduction, a two-part π/2, 12 series terms; 1.11e-16 against `Math.cos`, `Math.sin` up to 2^20).
- Names: constants and state as `$UPPER` globals, addresses in hex; functions `$lower_snake`; exports inline, prefixed `rs_` or `fd_`; pointer getters `*_ptr`. Folded s-expressions, named locals, `(block $done (loop $again … (br_if $done …)))`; `;;` comments with `;; ====` banners and the mathematics above each routine.
- A complex number is one v128 `[re, im]`; helpers `$complex`, `$swap`, `$times_i`, `$conj`, `$cmul`, `$half`, `$dot`, `$sqnorm`, `$sum2`. Rotations are three shears, a -= t·b; b += s·a; a -= t·b with t = tan(α/2), s = sin α, and a hemisphere sign ("avoid systematic c^2+s^2 drift"). `align=16` only where guaranteed; 52-byte records pass through the 208-byte STAGE.
- Pinned floats are hex or 17-digit literals. Setters return 0 or a small code; getters return NaN on a bad index.
- `SPEC.md` is S0's contract (scalar). Kept here: "No fragment declares an import, a start function, a table, or a second memory"; "No relaxed SIMD ever"; "Sums run in the stated order". Not kept: "No `v128` in S0"; "No routine may return or store a NaN".
