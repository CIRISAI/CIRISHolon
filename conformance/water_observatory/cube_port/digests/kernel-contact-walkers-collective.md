# Digest: kernel-contact-walkers-collective

Scope: the many-body side of the new kernel in `/home/user/cirisai/cirisholon`. Prefixes: `K/`=`engine/kernel/`, `U/`=`conformance/unify/`, `G/`=`conformance/unify/rca_gauge_cone1/`. Kernel site = half cell. Beat = 15 hops = 3 frames x 5; `$hopcode` (`K/src_relational_simd/20_encounter_simd.wat:54`): `X1 Y1 Z2 Y1 X1`, `Y1 Z1 X2 Z1 Y1`, `Z1 X1 Y2 X1 Z1`; 6 sites per axis per beat. Runs: Node 22, this container, 2 cores; every numerical line equals the recorded `.out`. INFERENCE marks this reader's reading. Nothing in the repository was changed.

## 1. EXPORTS of kernel_contact_simd.wasm, kernel_walkers_simd.wasm, kernel_collective_simd.wasm

Built by `K/build_relational_simd.sh`: `--contact` = `src_relational_simd/{00_memory_simd,20_encounter_simd,50_marks_simd}.wat` + `src_contact_simd/contact.wat`; `--walkers` adds `walkers.wat` and the shared-memory import (prints `max_pages=49152 max_exact_walkers=6`); `--collective` = `src_collective_simd/collective.wat`.

| binary (`K/`) | bytes | sha256 | memory | exports |
|---|---|---|---|---|
| `kernel_contact_simd.wasm` | 13,807 | `a426bb25c184e72cb7ef8ba1d5461177dbea5c932bc476deb026c683f5ebb3f1` | own, 160 pages fixed, no imports | 52: `memory`, 26 `rs_*`, 15 `fd_*`, 8 `pair_*`, 2 `local_*` |
| `kernel_walkers_simd.wasm` | 15,279 | `474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583` (pinned `K/walkers.mjs:153`) | import `env.memory`, shared, 160..49152 pages (3 GiB) | 55: the 52 + `nw_shift`, `nw_jet`, `nw_collide` |
| `kernel_collective_simd.wasm` | 1,430 | `5c09dbb3b1619957961a4ea5439a5c115852f98f960de0141b0e3d492efb4bdd` (pinned `K/collective.mjs:9`) | import `env.memory`, shared, 1..16384 pages (1 GiB) | 4 |

Instantiation probe: walkers fails at initial 159 pages, unshared, or maximum 49153; succeeds at 160. Collective fails unshared and at maximum 16385.

Exports (i32 unless marked; line numbers: `pair_*`, `local_*` in `contact.wat`, `nw_*` in `walkers.wat`, the last four in `collective.wat`, where a state = 48 B = value, first, second derivative):

| export (line) | signature | semantics |
|---|---|---|
| `pair_init` (24) | (l,r,theta f64,q f64)->i32 | r=0 full state, L 2..6, count V^2; r=1 relative x0-x1, L 2..24, count V=L^3. Stores cis(-theta) at 0x910000, cis(-theta·q) at 0x910010. Returns 1 (size, mode), 2 (angle). theta=0 disables the contact. |
| `pair_ptr` (11), `pair_count` (12) | ()->i32 | Field 0x300000 (second buffer 0x600000). 64 B per tuple: complex f64 lanes 00,01,10,11, walker 0 the high bit. Full index x0+V·x1; site x+L·y+L^2·z. |
| `pair_link` (17) | (j,x,a,p f64)->i32 | Full mode only. U(1) link cis(p) of walker j leaving site x along a=0..2; a=3 temporal. Table 0x900000, entry a+4(x+V·j), 16 B; one table per walker. |
| `pair_momentum` (45) | (axis,k f64)->i32 | Relative mode only: total momentum K; each walker's hop carries cis(∓wK/2). |
| `pair_beat` (220) | (inv)->i32 | One beat; inv=1 the exact inverse; 1 when uninitialised. |
| `pair_ports` (222), `pair_ports_ptr` (179) | (inject)->i32; ()->0x910100 | Relative mode only. inject=0: interacting beat recording (C-I)psi(r=0) at the 6 pulses: 24 complex amplitudes. inject=1: free beat adding the stored records. |
| `local_contact` (231), `local_ptr` (230) | (n,j,m,theta f64,q f64,len)->i32; ()->0x920000 | Multiplies len<=32768 amplitudes by cis(-theta[(N-J)(N+J+2)/8+q(M^2-N)/2]); J, M doubled; N<=65535; equal parities. |
| `nw_shift` (4) | (src,dst,i,last,stride,L,axis,lo,hi,inv,bytes,spin,relative,angle f64) | Conditional shift of one walker over tuples [i,last), src to dst. stride=V^j·side^axis; lo, hi backward, forward offsets; bytes=16·2^N; spin=16<<(N-1-j); relative=N for the anchor walker, else 0; angle = link phase. |
| `nw_jet` (73) | (src,first,last,size,bytes,a,weight f64,d) | Fields S, T (+size), H (+2·size): H += 2w(i·sigma_a·T) - w^2·S, then T += w(i·sigma_a·S), sigma_a on spin bit d: product rule for a link exp(i·w·A·sigma_a). |
| `nw_collide` (108) | (src,i,last,bytes,groups,table,tmp) | Per tuple, for each of up to 3 packed 8-bit coincidence masks, multiplies the 2^N lanes by sparse `table[mask]` (32-byte entries: source offset, pad, complex coefficient). |
| `contract` (15) | (row,end,src,dst,base,scale f64) | Real sparse gather, 16-byte edges, three fields at once; base nonzero: y = base + i·scale·gather, one Horner step. |
| `travel` (45) | (row,end,src,dst,w2 f64) | Complex gather, 40-byte edges [offset,U,U']: a=ΣUx; b=Σ(Ux'+U'x); c=Σ(2U'x'+Ux'')-w2·a. |
| `travel_blocks` (76) | (row,end,src,dst,w2 f64,counts) | Replays each two-row tag block counts[k] times, 96-byte displacement. |
| `insert` (94) | (base,band,bytes,edges,end,weight f64) | 24-byte edges [u,v,G]: saves v_old; v += i·w·G·u; h(u) += i·w·conj(G)(v_old+v_new). |

Carried legacy exports: `rs_*` (trajectory, marks, scene) and `fd_*` (one-body six-component field, three copies x spin). Probe: `rs_hit(0,h)`, h=0..15, = `0100101001010010` (`$MASK_A`=0x4a52); `rs_hit(1,h)` = `0011000110001100` (`$MASK_B`=0x318c); `rs_kept_turn(6)`=0.7853981633974483.

## 2. THE PAIR CONTACT, AS MATHEMATICS

Beat on psi(x0,x1;s0,s1), two labelled spin-1/2 walkers on the L^3 torus (`$pair_run`, contact.wat:197): T2 = Theta·Prod_{h=14..0}[C^chi(h)·S_h(1)·S_h(0)]; chi(h)=1 for 0-based h in {2,3,7,8,12,13} (`$hit(1,h)`); Theta = temporal links.

Hop (`$pair_spin`:53, `$pair_shift`:73): S = T(+w·e_a)(1+sigma_a)/2 + T(-w·e_a)(1-sigma_a)/2 = exp(-i·w·k_a·sigma_a) in momentum space, times link phases. INFERENCE: on an a-hop the velocity operator is sigma_a.

Contact (`$contact`:127), on every tuple with x0=x1: C = exp[-i·theta(P_s + q·A⊗A)], P_s the singlet projector, A = n.sigma, n=(1,1,1)/sqrt3. Coded exactly: exp(-i·theta·P_s) on lanes 01,10 with (e^{-i·theta}-1)/2, then cos(theta·q) - i·sin(theta·q)·A⊗A via `$axis_n` (:120); (A⊗A)^2=I, [P_s,A⊗A]=0.

Strength: `$THETA`=0x1.0c152382d7365p-3=pi/24=0.1308996938995747 (`00_memory_simd.wat:27`); default q=Q=-1/3; the record tests Q in {0,-1/3,2/3}. Budget: 6 pulses x pi/24 = pi/4 per beat (Lean `RelationalEndToEnd.kept_six_twelfths`).

Eigenphases per pulse (theta=pi/24, q=-1/3; `local_contact` returns exactly these): singlet -theta(1-q)=-pi/18; triplet M=±1 along n: -theta·q=+pi/72; triplet M=0: +theta·q=-pi/72. Per beat at permanent coincidence (L=2, K=0): singlet angle 6·theta(1-Q)=pi/3, triplets ±6·theta·Q.

N coincident walkers (`local_contact`, pair-additive): generator eigenvalue (N-J)(N+J+2)/8+Q(M^2-N)/2. Paper IV Prop 3.1 (`triple_invisible`): pair tests do not fix a three-body term.

Mixed: spins of coincident walkers only; positions untouched. Copy index: ABSENT from `pair_*`, `nw_*` and the collective state (looked: contact.wat, walkers.wat, collective.mjs); three copies exist only in the one-body `fd_*` field (`$enc_layer`, `20_encounter_simd.wat:1084`). Charge or species label: ABSENT; one q for every pair; per-walker charge only through `pair_link`'s tables. The steelman's prototype is V_AB = exp[-i(pi/24)·P_c·P_s·(Y_A⊗Y_B)] on H_cube⊗H_spin⊗H_word per walker (coincidence, singlet, charge product; `U/STEELMAN_RCA_END_TO_END_2026-12-15.md:153`, Floor 7 at :598); the kernel has no word factor. `U/ASTRA_FINITE_DENSITY_END_TO_END_2026-12-15.md` Theorems 1 to 3: the earlier `rs_*` kernel is `U_walker ⊗ I_3`.

Conserved:
- walker number (labelled; no creation);
- positions at the pulse and total lattice momentum K (relative kernel = fixed-K sector; full against relative 1.44e-17); a pair takes every momentum transfer with weight 1/V (`contacts`, collective.mjs:57);
- S^2 and n.S of the coincident group under C; travel rotates each spin by 2·w·k_a about a, so neither survives a beat;
- relative parity: a hop changes x0-x1 by 0 or ±2w; different parity classes never meet;
- no energy; the beat's quasi-energy only;
- norm, with exact inverse: `pair_beat(1)` to 4.67e-17 (L=3 full), 1.13e-17 (L=24 relative); drift 9.77e-15.

Strata (Lean `RelationalEndToEnd.lean:24-66`): `pairA=[1,4]` edge middles (one odd coordinate), `pairB=[2,3]` face middles (two), indexed on `CubeWalk.pos(5r+i)` = position after i completed sub-steps; `six_pulse_geometry`: [1,4,6,9,11,14], [2,3,7,8,12,13]; `pair_reflection` i -> 5-i; paper IV Thm 2.1 the same.

INDEX MAP (verified here). The contact, walkers and collective tiers test mask bit h against the 0-based hop just shifted (contact.wat:205-215; walkers.mjs:186-198; collective.mjs:286 `r===2||r===3`). Their "PAIR_B" pulses fire after 3 and 4 completed sub-steps: frame 0 after `X1 Y1 Z2` (offset parity (1,1,0), face middle) and after `X1 Y1 Z2 Y1` ((1,0,0), edge middle). The record says so (`U/RCA_CAUSAL_RESULTS.md:23`, "first fires after X1 Y1 Z2"). Lean's `pairB` instants are 2 and 3 completed sub-steps. Referee test (`sched.mjs`, L=3 full, one beat): pulses after 0-based hops [2,3] equal `pair_beat` to 2.5e-17; [1,2] differ by 4.3e-3. The legacy `rs_*` code uses `hit(pair,j+1)`, Lean's map. Paper IV Def 1.1: "Specify the index map between these factors and the kernel's zero-based schedule."

24 ports (paper IV Thm 2.2; Lean `ContactEndToEnd.port_count`, `replay`, `pole_iff_ports`, `forced_solve`): at fixed K, U=F+J·B and (I-B·R·J)b = B·R·s, R=(zI-F)^{-1}. Run at L=24: reconstruction 4.42e-18, last port omitted 8.07e-4, resolvent 2.32e-16.

## 3. THE N-WALKER EXACT STATE

- Representation: labelled spin-1/2 walkers, first-quantised tensor psi(x_0..x_{N-1};s_0..s_{N-1}); complex index 2^N·Σ_j x_j·V^j + spin lane, walker 0 the high spin bit; 16·2^N bytes per position tuple. No symmetrisation ("not a change of statistics", collective.mjs:1-2).
- API: `walkers({N,L,workers=1,theta=pi/24,q=-1/3,evenSector=false,relative=false,jet=false,axis=0,source=0,memoryMiB=1024,transverse=null})` -> `{state,tangent,hessian,beat(inverse),collide(inverse),close}` (walkers.mjs:141). `state` is a writable Float64Array over shared memory: any initial state can be written, any observable read host-side.
- Limits (`layout`, :116): N 1..6; L 2..65535; workers 1..4; budget 1..3072 MiB (default 1024).
- Layout: side = evenSector ? L/2 : L (x=2u+p, one parity class); V=side^3; count=V^(N-relative); fields = jet ? 3 : 1; start = ceil((0xe00000+4·count)/64)·64; pages = ceil((start+2·16·2^N·count·fields)/65536). Addresses: control 0xa00000, scratch +4096, tables +16384, groups 0xe00000.
- Translation reduction: `relative:true` stores x_j - x_{N-1}; the anchor's hop moves every relative digit oppositely; total momentum zero, the tag's momentum entering as the uniform link `source` on walker 0 along `axis`. No K parameter.
- Stage order per hop (:177-199): N shifts (walker 0 first), then `collide` when `rs_hit(1,step)`; the inverse reverses both.
- Collision tables (`prepare`, :72): for every mask of >=2 coincident walkers a 2^n x 2^n matrix from `local_contact` eigenphases and coupled-spin projectors (`K/collective_spin.mjs` `basis`); one `groups` word per tuple packs up to 3 disjoint groups.
- Workers: worker id owns tuples [floor(id·count/workers), floor((id+1)·count/workers)); Atomics generation barrier after every stage. Byte-identical states on 1, 2, 4 workers (run here).
- "Through L=24": three labels, relative + even sector + jets at L=24 = 1728^2 = 2,985,984 tuples, 2,212.44 MiB, 6.978 s per beat (recorded, 4 workers); L=18 = 531,441 tuples, 408 MiB, 3.40 s per beat (run here, 2 workers).

## 4. THE COLLECTIVE RECURSION

| term | mathematics | functions |
|---|---|---|
| collective SIMD occupation recursion | Tag distinct; N-1 spectators in the symmetric subspace. Basis: (count of spin-down in k=0, sorted multiset of nonzero modes m=2k+spin); tag momentum = minus their sum; spins quantised along n. Travel: exp(-i·w·k_a·sigma_a) on every occupied mode, ladder factor sqrt((out+1)/in). Pulse: exp(-i·theta·B^T·D·B) by Horner, slices=ceil(abs(theta)·h), degree until remainder <=1e-18/slices. Generator, each x 1/V: tag-spectator q (equal spins), 1/2-q direct and -1/2 exchange (opposite); spectator pairs ±q/2. | `basis` (collective.mjs:34), `contacts` (57), `travelRows` (101), `evolve` (220); wasm `travel`, `contract` |
| dimension | through rank R: 2·Σ_{r<=min(n,R)} (n-r+1)·C(2(V-1)+r-1, r), V=(L/2)^3, n=N-1 | `dimensions` (165) |
| pair-return bounds | Rank form (Duhamel majorant): A_j = sqrt(m(j+1))[(1+absQ)sqrt(V-1)+j·absQ·sqrt(V-2)]/V, B_j = sqrt(m(m-1)(j+1)(j+2)(V-1))·absQ/(2V), m=n-j, T=6·beats·abs(theta), cap 2. Depth form: min(2, Prod_j (2T·h_j)^2/((2j+1)(2j+2))). Derivative order d multiplies by (12·beats)^d. | `crossingBound` (181); `returnBound` (`K/pair_depth.mjs:75`); Lean `PairReturn.return_length`, `weighted_rows` |
| pair-transfer depth | Layers of spectator momentum multisets reached by d transfers; tag edge (1+absQ)/V, spectator edge absQ/V; h_j = least of six Schur bounds | `pairBasis` (pair_depth.mjs:129), `nextLayer` (22), `pairSizes` (123); `pairReturn` (collective.mjs:214) |
| uniform-spin travel blocks | A free hop fixes both k=0 spin counts: one two-row tag block per nonzero multiset, replayed n-r+1 times | wasm `travel_blocks`; `repeats` (237) |
| transverse momentum blocks | Link A_axis = s·cos(2pi·x_t/L) sends total momentum 0 to ±2pi/L; two sideband blocks hold the tangent; K=i·w·G; v <- v+Ku; h <- h-K^dagger(v_old+v_new) | `linkInsertion` (332), `transverseReturn` (362); wasm `insert` |
| tagged causal boxes | A beat moves a walker <=6 sites per axis: after t beats the tag sees only labels in a box of side min(L,12t). Each other label is inside with p=(side/L)^3/8 (volume x parity class). Populations summed binomially to `limit`=20, with tail. | `boxes` (`K/collective_boxes.mjs:31`); `cluster`, `linked` (`K/clusters.mjs:112,79`) |
| uniform-mode depletion | First-pulse probability that the tag leaves k=0: (1-1/V)[1-(1+2p(cos(theta·Q)-1)/V)^(N-1)]; p=1 same class, 1/8 full population | `G/uniform.mjs`; `firstContact` (clusters.mjs:63) |
| analytic WASM response jets | First and second derivatives in a link angle A, carried exactly with the state: T += i·w·sigma_a·S; H += 2i·w·sigma_a·T - w^2·S; collective U''=-w^2·U | `nw_jet`; `travel`; `response` (clusters.mjs:22) |
| spectral projector checks | Riesz projector P = (1/n)·Σ_j (z_j-c)(z_j-T)^{-1} on circles of radius 0.08, one 24-port factorisation per node; known spectrum at L=2, K=0; trace, idempotence, Hermiticity, eigen-equation; 16 to 32 nodes below 1e-7 | `G/projectors.mjs`, `G/resolvent.mjs`, `G/projector_check.mjs`; `track` (clusters.mjs:31) |

Initial state of every collective and cluster run: all labels in the uniform spatial mode, spins aligned along z (collective.mjs:252).

## 5. OBSERVABLES AVAILABLE NOW

| output | source | definition | transport use |
|---|---|---|---|
| full amplitudes | `pair_ptr`; `walkers().state` | exact state, N<=6 | COULD SERVE: any correlator computed host-side; none of the needed ones is coded |
| `values[0..8]`, `estimate` | `response`; `collective`; `boxes` | tag Bloch vector r, dr/dA, d2r/dA2 for the uniform link A on the tag | INFERENCE: r(t) is the tag's mean velocity direction; its decay is a velocity-relaxation (self-diffusion) proxy. One beat, density 1/72, L=6, N=3: r=(-0.00149, 0.00166, 0.99963). Free spin: [0,0,1,0,12,0,0,0,-144]. |
| `mass[r]` | `collective` | probability that r spectators are outside k=0 | collision count. One beat, L=12, N=3: [0.999647, 2.350e-4, 1.176e-4] |
| tag uniform-mode loss | `G/uniform.mjs` | probability that the tag left k=0 | COLLISION RATE proxy, same parity class, aligned spins. N=2, L=12 (V=216): pulse 8.772e-6, one beat 1.175e-4, two beats 2.851e-4. N=3, L=12: 1.754e-5, 2.351e-4, 5.702e-4. N=4, L=6 (V=27): 2.037e-4, 3.456e-3, 1.003e-2. At L=12: linear in N-1, two beats = 2.43 x one beat (2.90 at L=6): no stationary rate yet. |
| `survival` | `current` (`K/channels.mjs:39`) | squared overlap with the initial aligned uniform state | total scattering-out: 0.99946747 (N=2, L=4 full, one beat) |
| `first`, `second`, `tangentNorm2`, `normHessian` | `current`; `transverseReturn` | s-derivatives of the evolution under A_axis = s·cos(2pi·x_t/L) on all labels: (psi,psi'), (psi,psi''), (psi',psi'), and 2(Re second + tangentNorm2) = 0 | CURRENT-CURRENT RESPONSE at q=2pi/L. INFERENCE: tangentNorm2 = <(Σ_tau J_q(tau))^2>, J_q = Σ_labels w·sigma_axis·cos(q·x_t), the time-summed transverse current correlator; free limit q->0 is 36 per beat for two labels. Run, two labels, one beat: 1.0008 (L=6), 13.928 (L=12), 23.808 (L=18), 28.580 (L=24); N=2, L=4: 3.9973, 4.0141, 4.0002 on the three axis pairs. It is the spin (velocity) current, cumulative, one q per box. |
| `addition`, `addedReturn` | channels.mjs:11; collective.mjs:369 | return amplitude of an added up-spin label of momentum k along `axis` against the separately evolved background | nearest existing decay of a momentum mode (one label). N=2, L=4, k=0: [0.99946, 0.00272], [0.99785, 0.00538] after 1, 2 beats: loss 1.07e-3, 4.27e-3, quadratic in time |
| 24 port amplitudes, (I-B·R·J) | `pair_ports`; `G/resolvent.mjs` | exact two-body scattering at fixed (K,z) | INFERENCE: the input a dilute-gas kinetic viscosity needs |
| `bound`, `tail`, `excitation`, `levels`, `norms`, `dim`, `MiB` | `collective`, `pairReturn`, `boxes`, `cluster` | truncation and population error | gate at 1e-6 |
| `fd_norm2`, `fd_copy_norm2`, `fd_charge_current(axis)` | legacy | one-body field; the last = sum over cells and copies of <sigma_axis> | not many-body; GANTT A7b: "do not compute the local current asked here" |

ABSENT (looked: the three WAT files, eight hosts, `G/` drivers): stress tensor or momentum flux T_ab = Σ_j k_a·sigma_b; decay of a transverse momentum-density mode; shear drive; time-resolved correlator C(t); thermal or stationary state; g2(0) and "encounters per walker per beat" (asked by RCA-CONE-FD-1, ASTRA_FINITE_DENSITY sections 2.5 to 2.8); mean free path; species labels. The words viscosity, mean free path, collision rate, transport coefficient occur nowhere in `U/ASTRA_*`, `U/RCA_*`, `U/STEELMAN_RCA_*`, `papers/IV.md`, `papers/V.md`; "diffusion" once (ASTRA_FINITE_DENSITY:1777). INFERENCE: lattice momentum k and velocity sigma are separate variables and the free hop already rotates sigma, so the spin-current response is not a momentum-density relaxation.

## 6. HOST RUN LOG

Drivers ran as `taskset -c 0-1 timeout 115 node ...`; all exit 0.

- `node K/{walkers,collective,clusters,channels,pair_depth,collective_boxes,collective_spin}.mjs`, default arguments: <=0.04 s each; no output (library modules without a command line).
- `node K/light_lines.mjs`: 0.03 s; exit 2, `usage: node light_lines.mjs <i0|gates|read|gw6b|pw7> [--rate0 r] [--rate1 r]`; HAND-5 line lists for `hand5_gdrive.mjs`, not many-body.
- `node G/run.mjs`: 3.68 s; 51 lines byte-identical to `G/contact.out`; omit contact 0.00501; omit links 0.0393; gauge covariance 4.73e-17; product minor 0 free, 0.0218 with contact; "contact checks passed".
- `node G/run.mjs --bench`: 6.82 s; ms per beat: full L=6 55.4; relative L=6 0.189, L=12 1.51, L=18 5.12, L=24 12.9.
- `node G/walkers.mjs --bench`: 93.7 s; triple_error 3.34e-16; missing_contact 0.145; reversal <=4.2e-17; ms per beat on 1/2/4 workers: N=3, L=3 58.3/31.7/33.4; N=5, L=2 741/375/458; "N-walker checks passed".
- `node G/run.mjs clusters`: 3.79 s; projector traces 2 and 1, idempotence <=4.4e-16; jets against Richardson 3.3e-8; dropped tangent product 72; "cluster checks passed".
- `node G/run.mjs channels`: 1.03 s; section 5; dropped link 0.00244.
- `node G/uniform.mjs`: 0.66 s; section 5.
- `node G/run.mjs collective --bench`: 34.6 s; complete sectors N=1..6 against the exact tensor <=3.4e-13, dims 2, 864, 2970, 1632, 7752, 31008; missingExchange 8.34; "collective gates passed"; L=12, N=3, rank 2: dim 187,056, 388.9 MiB.
- `node G/run.mjs pairs --bench`: 33.4 s; full depth N=1..6 <=1.1e-13; missingPair 0.0318; "pair-return gates passed"; N=3, L=12 depth 1: dim 2600, 3.25 MiB, delta 3.2e-6; levels [1,326,23109].
- `node causal_reduced.mjs` (this reader's, 2 workers): 5.85 s; L=18 direct against thinning from sides 12 and 14: 2.84e-14, N=2 and N=3; plants 0.039 to 0.164.

Not rerun (over 2 GiB or 2 minutes): the direct L=24, N=3 comparison and `clusters --bench` at L=24; `G/causal.out`, `G/clusters.out` hold them. Scratch: `/tmp/claude-0/s/139123152730/scratchpad/work/kernel-contact-walkers-collective/`.

## 7. LIMITS

- Pair kernel: full L<=6 (46,656 tuples), relative L<=24 (13,824 sites); time ~L^6 and ~L^3.
- Exact tensor: N<=6 and 3072 MiB. Bytes = 14 MiB + 4·count + 2·fields·16·2^N·V^(N-relative); time per beat ~15·N·2^N·V^(N-relative) plus 6 collides. From `layout`: N=3 full L=6: 2,513 MiB. N=3 relative even with jets: L=18 408 MiB, L=24 2,212 MiB. N=4 relative even L=10: 975 MiB. N=5 relative even L=6: 535 MiB. N=6 even L=4: 527 MiB (relative 78 MiB). N=6 relative even L=6: 27 GiB, out.
- Exact densities per class site: 6 in 8 (L=4), 5 in 27 (L=6), 3 in 1728 (L=24).
- Collective: N<=192, L even <=48, rank <=191, beats <=256, abs(theta)<=pi/4, abs(q)<=1, dim <=200,000, edges <=2,000,000, arena <=1 GiB (collective.mjs:142,171,222). Dim ~2(n-R+1)(2V)^R/R!. Transverse probe: complete sectors, full momenta, L>=4, dim <=60,000, hence two labels to L=24.
- Record density N/L^3=1/72: L=6 (N=3) is exact (bound 2.8e-17). L=12, 18, 24 (N=24, 81, 192), one beat, Hessian component against the 1e-6 gate: rank 0 bounds 6.86, 7.16, 7.24; rank 1 1.11, 1.24, 1.27 (dim 16,380, 28.4 MiB); depth 1 0.111, 0.121, 0.124 (dim 32,112, 32.7 MiB): `ok:false`, `estimate:null`. Forecast at L=24: rank 7 2.6e-6, rank 8 3.3e-7. Parity-thinned cluster profile, order 3: tail 0.56 to 0.58.
- Depth two at N=20, L=12: 60,971 orbits, 14,853,992 amplitudes, 260,045,312 travel edges (`pairSizes`): over the arena.
- Timings are this shared container on 2 cores.

## 8. WHAT THE DOCUMENTS SAY IS OWED

- Index map between the paper's factors and the kernel's zero-based schedule: paper IV Def 1.1 (section 2).
- Local state: statistics (labelled, fermionic or bosonic) and modes per cell (spin x copy x word): GANTT A9a; read on record `U/A9A_LOCAL_STATE_RESULTS.md`.
- Encounter at every occupancy, the occupancy-three term, the finite-density state and its evolution: A9b.
- Physical mixing: whether an encounter acts on the copy index or changes a charge: A10, undecided; DISC-11 "physical mixing belongs to V". The steelman's Floors 7 to 8 stake six hypotheses: singlet-only contact, charge-product coupling, strength pi/24, placement, statistics and many-body completion, CPT compatibility.
- One rule `U_RCA` by digest, every tier a restriction of it: A14.
- Finite density: stationary reference state and vacuum density: A11 ("every read so far is on the product state"); 1/72 is illustrative, the audit's 1/8 "an experimental choice"; rho, g2(0), encounters per walker per beat unmeasured.
- Truncation: a bound tighter than the cap 2: A5, A4. A5 read: 1e-6 at depths 15, 17, 17 on L=12, 18, 24, no decay of omitted history from depth 4 (`U/A5_OMITTED_BOUND_RESULTS.md`). Kernel work A1 (in-place rotations), A2 (streamed tiles), A3 (reused contact factors); nine-component certificate A6.
- Currents: local conserved current from differentiating every charged travel, with lattice continuity: B17a; transverse reduction A7b; Ward identities B11.
- Poles: charged B5, transverse B8, their Z_x, Z_t, Z_E, Z_B (B9, B10), cone B13 to B16. Paper V: "A finite-density correlator needs its own derivation from the joint dynamics of IV".
- Limits (long time, infinite volume, continuum): A13b.
- Freeze-out: departure from equilibrium and the thermal history shared with the sky: D7, E8, D10 to D12; RCA-BARYON-1 Stages A to D, Gamma_wash(T_f) ~ H(T_f), dY/dz = S - W·Y.
- C1: one microscopic rule behind every update used.
- C2: physical sector and observable map.
- C3: thermodynamic and continuum limits, with their interchange.
- C4: one c: E^2 = m^2c^4 + c^2p^2 + R across sectors.
- C5: excitations identified through poles or scattering (spin, statistics, charge, species).
- C6: local gauge dynamics, Ward identities, anomalies, couplings.
- C7: mass operators and flavour bases, no per-species fit.
- C8: physical CP and baryon number; U^dagger·B·U - B nonzero; CP-paired source.
- C9: dn_B/dt + 3H·n_B = S_B - W_B·n_B giving eta_B.
- C10: effective metric and stress-energy; `U/RCA_KERNEL_BRIDGES.md`: "The matter kernel alone supplies no metric evolution".
- C11: a(t), H(t), T(t), primordial spectra, on C9's thermal history.
- C12: transfer map to observed spectra with covariance.
- Transport (viscosity, diffusion, mean free path): no item in the many-body record; nearest are E2, E3 (stress-energy map) and section 5.
