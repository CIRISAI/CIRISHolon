# GPT-6.3 Astra — Optimized Relational SIMD WAT Kernel (`v128` / `f64x2` / `f32x4`)

- Model: `openai/gpt-6.3-astra`
- Prompt tokens: `46980` | Completion tokens: `27420`
- Cost: `$1.5666` (cumulative: `$8.3714` of `$30.00` budget)

# CIRISHolon — Relational SIMD kernel

**Yes. The relational encounter architecture scales beyond two walkers to 27-child blocks and 729-walker tier-2 configurations without widening the SIMD instruction set.** The principal scaling limit is encounter multiplicity, not the width of `v128`.

There is, however, an important mathematical boundary: a batched walker kernel, a collection of pairwise scattering operators, and a general entangled many-body wavefunction are three different objects. The supplied scene establishes the geometry and contact schedule, but does not specify a unique many-body Hamiltonian.

The implementation below makes that distinction explicit.

| Component | Implementation status |
|---|---|
| 15-hop forward geometry | Supplied scalar contract |
| PAIR_A / PAIR_B scheduler | Supplied scalar contract |
| Kept-turn arithmetic | Supplied scalar contract |
| Two-walker SIMD scattering | Proposed exchange-generator realization |
| \(N\)-walker encounters | Deterministic ordered local pair product |
| Three copy classes | Three independent complex channels per walker |
| 27-to-1 reduction | Normalized uniform projection with retained residual norm |
| Polar transport | Rank-one complex projection and polar normalization |
| 52-byte marks | Exact supplied binary layout |
| Complete Rust scene byte equality | Requires missing renderer dependencies |
| Physical return algebra | **STAKED** |

The code is designed for the requested fixed-width SIMD validation regime. I have not executed `wasm-tools` in this environment, so assembly, validation, benchmarks, and gates remain to be run. No validation result or digest is fabricated below.

---

# 1. Scaling analysis

## 1.1 State representation

Use walker parallelism rather than the thing/mirror parallelism of COPIES.

For each pair of walker indices \(2p,2p+1\):

\[
\begin{aligned}
X_p&=[x_{2p},x_{2p+1}],\\
Y_p&=[y_{2p},y_{2p+1}],\\
Z_p&=[z_{2p},z_{2p+1}],\\
R_{p,c}&=[\Re\psi_{2p,c},\Re\psi_{2p+1,c}],\\
I_{p,c}&=[\Im\psi_{2p,c},\Im\psi_{2p+1,c}],
\end{aligned}
\]

where \(c=0,1,2\) is the copy class.

Each of these is one `v128` interpreted as `f64x2`.

The three classes are retained independently. They are not collapsed into a single amplitude before scattering.

An additional complex probe channel carries an explicitly specified input basis vector for projected transport.

```text
Walker pair p

             lane 0            lane 1
           ┌───────────┬───────────┐
X          │ walker 2p │walker 2p+1│
Y          │ walker 2p │walker 2p+1│
Z          │ walker 2p │walker 2p+1│
           ├───────────┼───────────┤
COPY 0 RE  │    Re A   │    Re B   │
COPY 0 IM  │    Im A   │    Im B   │
COPY 1 RE  │    Re A   │    Re B   │
COPY 1 IM  │    Im A   │    Im B   │
COPY 2 RE  │    Re A   │    Re B   │
COPY 2 IM  │    Im A   │    Im B   │
           ├───────────┼───────────┤
PROBE RE   │    Re A   │    Re B   │
PROBE IM   │    Im A   │    Im B   │
           └───────────┴───────────┘
```

The fourth complex channel is instrumentation, not a fourth physical copy.

### Exact SIMD utilization

Define

\[
V(N)=\left\lceil\frac N2\right\rceil,\qquad
N_p=2V(N).
\]

| Walkers \(N\) | `f64x2` vectors per field | Allocated lanes | Active lanes | Utilization |
|---:|---:|---:|---:|---:|
| 2 | 1 | 2 | 2 | 100% |
| 27 | 14 | 28 | 27 | 96.428571% |
| 54 | 27 | 54 | 54 | 100% |
| 729 | 365 | 730 | 729 | 99.863014% |
| 1,458 | 729 | 1,458 | 1,458 | 100% |
| 19,683 | 9,842 | 19,684 | 19,683 | 99.994920% |

The unused lane for odd \(N\) is excluded from bucket insertion, encounters, reductions, and mark emission.

**Do not pad each 27-child block independently when stepping the whole tier.**

Twenty-seven independently padded blocks would use

\[
27\cdot14=378
\]

vectors per field. Global SOA packing uses only 365.

That saves 13 vector slots per field, or 2,288 bytes over eleven `f64` fields.

---

## 1.2 Spatial tiers

\[
N_j=27^j=3^{3j}.
\]

| Tier | Edge in cells | Children represented | Reduction nodes, including root |
|---:|---:|---:|---:|
| 0 | 1 | 1 | 0 |
| 1 | 3 | 27 | 1 |
| 2 | 9 | 729 | 28 |
| 3 | 27 | 19,683 | 757 |
| 4 | 81 | 531,441 | 20,440 |

For complete 27-ary trees:

\[
B_j=\frac{27^j-1}{26}.
\]

The tier-2 reduction is therefore:

```text
729 fine walkers
        │
        │ 27 independent 27-child reductions
        ▼
27 retained objects
        │
        │ 1 further 27-child reduction
        ▼
1 retained tier-2 object
```

The supplied fixed allocation targets tier 2. Higher tiers require larger buffers or streaming batches, not a new SIMD instruction set.

---

## 1.3 Exact encounter operator

The supplied material gives

\[
U_{\rm enc}=\exp(-i\theta G_{AB})
\]

but does not define the matrix \(G_{AB}\).

For this executable realization, choose the Hermitian exchange generator:

\[
G_{AB}=
\begin{bmatrix}
0&1\\
1&0
\end{bmatrix},
\qquad G_{AB}^{2}=I.
\]

Consequently,

\[
U_{\rm enc}
=
\begin{bmatrix}
c&-is\\
-is&c
\end{bmatrix},
\quad
c=\cos(\pi/24),\quad s=\sin(\pi/24).
\]

Use pinned binary64 literals:

```wat
(f64.const 0.9914448613738104)
(f64.const 0.13052619222005157)
```

These are fixed WAT literals, not runtime trigonometric operations.

Writing \(S\) for the lane swap:

\[
R'=cR+sS(I),
\]

\[
I'=cI-sS(R).
\]

This is precisely the arithmetic pattern already used by `$cp_read`, applied across walker identities rather than thing/mirror identities.

Both results must use the **old** real and imaginary values.

For six consecutive contacts of an isolated pair:

\[
U_{\rm enc}^{6}
=
\exp(-i\pi G_{AB}/4).
\]

That identity holds in exact arithmetic. Six binary64 applications need not equal a separately evaluated binary64 \(\pi/4\) rotation bit-for-bit.

The kept-turn display remains the scalar contract:

```wat
(f64.mul
  (f64.convert_i32_u (local.get $pulses))
  (f64.const 0x1.0c152382d7365p-3))
```

It is not obtained by measuring the numerical phase of the scattered amplitudes.

---

## 1.4 Many-body encounter ordering

For a bucket containing \(b\) coincident walkers, the number of unordered pairs is

\[
E_b=\binom b2.
\]

At a scheduled hop, define the deterministic update as an ordered product of these pair operators.

\[
T_h=U_{e_m}\cdots U_{e_2}U_{e_1}.
\]

The implementation visits walkers in descending insertion order within each bucket.

For walkers numbered 0, 1 and 2, the update order is:

```text
(2,1)
(2,0)
(1,0)
```

This ordering is part of the numerical contract.

In general,

\[
[G_{01},G_{12}]\ne0.
\]

Therefore the ordered product is not interchangeable with

\[
\exp\left(-i\theta\sum_{a<b}G_{ab}\right).
\]

Nor is it legitimate to execute overlapping encounters independently and add their outputs.

For disjoint pairs, the operators commute and can be batched freely.

### Locality

The kernel below uses the supplied forward-component trajectory, shared by all walkers:

\[
p_i(h)=o_i+d(h).
\]

Therefore

\[
p_i(h)=p_j(h)\iff o_i=o_j.
\]

For this specific trajectory, the coincidence partition is invariant throughout a beat. Build the spatial buckets once, not six times.

The schedule selects the admissible interior stratum:

\[
\text{encounter}(i,j,h)
=
\text{scheduled}(h)
\land
[p_i(h)=p_j(h)].
\]

The spatial check is independent of the schedule.

**Important:** walkers following identical translations cannot spontaneously approach from distinct initial sites. Dynamic trajectories, mirror branches, independent directions or a full S1P wavefield require rebuilding the buckets after movement. That is a different travel law from the supplied scalar forward-component evaluator.

---

## 1.5 Exact per-beat SIMD arithmetic counts

The following counts are source-level dynamic arithmetic instructions, not CPU cycles, µops or measured throughput.

### Travel

Only one axis changes at each hop.

Each active walker vector therefore needs:

```text
1 × v128.load
1 × f64x2.add
1 × v128.store
```

There are 15 hops.

\[
A_{\rm travel}=15V(N).
\]

| N | Vector hop additions | Vector loads | Vector stores | Arithmetic lane additions executed |
|---:|---:|---:|---:|---:|
| 2 | 15 | 15 | 15 | 30 |
| 27 | 210 | 210 | 210 | 420 |
| 729 | 5,475 | 5,475 | 5,475 | 10,950 |

The useful scalar travel additions are \(15N\): 30, 405 and 10,935 respectively.

### Scattering

Per complex channel per accepted pair:

| Instruction | Count |
|---|---:|
| `f64x2.mul` | 4 |
| `f64x2.add` | 1 |
| `f64x2.sub` | 1 |
| `i8x16.shuffle` | 2 |

For all three classes:

\[
12\text{ mul}+3\text{ add}+3\text{ sub}+6\text{ shuffle}.
\]

Including the transport probe:

\[
16\text{ mul}+4\text{ add}+4\text{ sub}+8\text{ shuffle}.
\]

Thus, for \(E\) accepted pair events per beat:

\[
A_{\rm scatter}=24E
\]

vector floating-point arithmetic instructions, plus \(8E\) lane shuffles.

### Encounter multiplicity

For fixed bucket populations \(b_k\):

\[
E=6\sum_k\binom{b_k}{2}.
\]

| Configuration | Pairs per scheduled hop | Events per beat | Vector scatter arithmetic, including probe |
|---|---:|---:|---:|
| 2, coincident | 1 | 6 | 144 |
| 27, distinct sites | 0 | 0 | 0 |
| 27, 13 disjoint pairs + singleton | 13 | 78 | 1,872 |
| 27, nine triples | 27 | 162 | 3,888 |
| 27, all coincident | 351 | 2,106 | 50,544 |
| 729, distinct sites | 0 | 0 | 0 |
| 729, 364 pairs + singleton | 364 | 2,184 | 52,416 |
| 729, 27 buckets of 27 | 9,477 | 56,862 | 1,364,688 |
| 729, all coincident | 265,356 | 1,592,136 | 38,211,264 |

The last row is the critical result.

A tier-2 population with bounded local occupancy is practical in architecture terms; a fully coincident population is quadratic even with SIMD.

For a maximum bucket occupancy \(b_{\max}\):

\[
E\le3N(b_{\max}-1).
\]

With fixed \(b_{\max}\), encounter processing is linear in \(N\).

---

## 1.6 Coarse closure

For a block of 27 complex amplitudes, use the normalized uniform embedding

\[
X=\frac1{\sqrt{27}}
\begin{bmatrix}
1\\\vdots\\1
\end{bmatrix}.
\]

Define

\[
P=XX^\dagger,\qquad Q=I-P.
\]

The retained amplitude of class \(c\) is

\[
a_c=X^\dagger\psi_c
=\frac1{\sqrt{27}}\sum_{i=0}^{26}\psi_{i,c}.
\]

Retain the fine norm and discarded norm:

\[
W_c=\sum_{i=0}^{26}|\psi_{i,c}|^2,
\]

\[
W_{P,c}=|a_c|^2,
\qquad
W_{Q,c}=W_c-W_{P,c}.
\]

Hence, in exact arithmetic:

\[
W_c=W_{P,c}+W_{Q,c}.
\]

This is a conservative accounting identity, not proof that the retained amplitude alone is predictively closed.

### Two levels

At tier 2, reducing the 27 retained child amplitudes gives

\[
a_{\rm root}=\frac1{27}\sum_{i=0}^{728}\psi_i.
\]

All child residuals must be included in the root's discarded norm.

Simply summing the norms of the 27 retained amplitudes would lose the first-tier residual.

---

# 2. Kernel memory contract

Directory:

```text
engine/kernel/
├── build_relational_simd.sh
└── src_relational_simd/
    ├── 00_memory_simd.wat
    ├── 20_encounter_simd.wat
    └── 50_marks_simd.wat
```

This is a standalone module following the existing fragment build convention. It is not an additive patch into the legacy four-page LADDER image.

## 2.1 Exact memory map

Four fixed WebAssembly pages:

\[
4\cdot65536=262144\text{ bytes}.
\]

Each SOA plane reserves `0x1800 = 6144` bytes, sufficient for 768 binary64 values.

| Region | Start | End exclusive | Bytes |
|---|---:|---:|---:|
| Header and scalar outputs | `0x00000` | `0x00100` | 256 |
| Integer cube endpoints | `0x00100` | `0x001C0` | 192 |
| Six contact records | `0x001C0` | `0x00220` | 96 |
| Reserved | `0x00220` | `0x01000` | 3,552 |
| X | `0x01000` | `0x02800` | 6,144 |
| Y | `0x02800` | `0x04000` | 6,144 |
| Z | `0x04000` | `0x05800` | 6,144 |
| Copy 0 real | `0x05800` | `0x07000` | 6,144 |
| Copy 0 imaginary | `0x07000` | `0x08800` | 6,144 |
| Copy 1 real | `0x08800` | `0x0A000` | 6,144 |
| Copy 1 imaginary | `0x0A000` | `0x0B800` | 6,144 |
| Copy 2 real | `0x0B800` | `0x0D000` | 6,144 |
| Copy 2 imaginary | `0x0D000` | `0x0E800` | 6,144 |
| Probe real | `0x0E800` | `0x10000` | 6,144 |
| Probe imaginary | `0x10000` | `0x11800` | 6,144 |
| Spare | `0x11800` | `0x12000` | 2,048 |
| Bucket heads | `0x12000` | `0x13000` | 4,096 |
| Next walker | `0x13000` | `0x14000` | 4,096 |
| 28 reduction nodes | `0x14000` | `0x14E00` | 3,584 |
| Mark staging / style / spare | `0x14E00` | `0x20000` | 45,568 |
| 2,048 × 52-byte marks | `0x20000` | `0x3A000` | 106,496 |
| Spare | `0x3A000` | `0x40000` | 24,576 |

### Active walker storage

Eleven `f64` planes:

\[
M_{\rm walker}=88N_p.
\]

| N | Active padded SOA bytes |
|---:|---:|
| 2 | 176 |
| 27 | 2,464 |
| 729 | 64,240 |

Without the probe, the three-copy physics state occupies \(72N_p\) bytes.

### Header

| Offset | Type | Meaning |
|---:|---|---|
| 0 | `i32` | Active walker count |
| 4 | `i32` | Pair schedule |
| 8 | `i32` | Completed hops |
| 12 | `i32` | Scheduled pulse count |
| 16 | `i32` | Mark count |
| 20 | `i32` | Acuity cap |
| 24 | `i32` | Accepted pair events |
| 28 | `i32` | Schedule mask |
| 32 | `f64` | Kept turn |
| 40 | `i32` | Complete 27-child blocks |
| 44 | `i32` | Current beat index |
| 48 | `i32` | Contact record count |
| 52 | `i32` | Actual reduction node count |
| 56 | `i32` | Probe source block |
| 60 | `i32` | Reserved |

### Reduction node: 128 bytes

For class \(c\), offset \(32c\):

| Relative offset | Type | Field |
|---:|---|---|
| 0 | `f64` | Retained real |
| 8 | `f64` | Retained imaginary |
| 16 | `f64` | Fine norm |
| 24 | `f64` | Discarded norm |

Additional transport fields:

| Offset | Type | Field |
|---:|---|---|
| 96 | `f64` | \(\Re M_{yx}\) |
| 104 | `f64` | \(\Im M_{yx}\) |
| 112 | `f64` | \(\Re L_{yx}\) |
| 120 | `f64` | \(\Im L_{yx}\) |

A zero complex link marks a singular projection; it must not be silently interpreted as a unitary identity link.

---

# 3. `00_memory_simd.wat`

```wat
;; =====================================================================
;; 00_memory_simd.wat
;; Standalone relational SIMD kernel.
;; Fixed four-page memory. Zero imports.
;; =====================================================================

(memory (export "memory") 4 4)

(global $NMAX  i32 (i32.const 729))
(global $VMAX  i32 (i32.const 365))
(global $MAXM  i32 (i32.const 2048))

(global $HEAD  i32 (i32.const 0))
(global $CUBE  i32 (i32.const 0x0100))
(global $HITS  i32 (i32.const 0x01C0))

(global $X     i32 (i32.const 0x01000))
(global $Y     i32 (i32.const 0x02800))
(global $Z     i32 (i32.const 0x04000))

(global $R0    i32 (i32.const 0x05800))
(global $I0    i32 (i32.const 0x07000))
(global $R1    i32 (i32.const 0x08800))
(global $I1    i32 (i32.const 0x0A000))
(global $R2    i32 (i32.const 0x0B800))
(global $I2    i32 (i32.const 0x0D000))

(global $PR    i32 (i32.const 0x0E800))
(global $PI    i32 (i32.const 0x10000))

(global $PLANE i32 (i32.const 0x1800))
(global $CHAN  i32 (i32.const 0x3000))

(global $BUCKET i32 (i32.const 0x12000))
(global $NEXT   i32 (i32.const 0x13000))
(global $NODE   i32 (i32.const 0x14000))

(global $STAGE  i32 (i32.const 0x15000))
(global $STYLE  i32 (i32.const 0x15100))
(global $POINTS i32 (i32.const 0x15200))

(global $MARKS  i32 (i32.const 0x20000))

(global $MASK_A i32 (i32.const 0x4A52))
(global $MASK_B i32 (i32.const 0x318C))

(global $THETA f64
  (f64.const 0x1.0c152382d7365p-3))

(global $CENC f64
  (f64.const 0.9914448613738104))

(global $SENC f64
  (f64.const 0.13052619222005157))

(global $INVROOT27 f64
  (f64.const 0.19245008972987526))

(func (export "rs_marks_ptr") (result i32)
  (global.get $MARKS))

(func (export "rs_cube_ptr") (result i32)
  (global.get $CUBE))

(func (export "rs_contacts_ptr") (result i32)
  (global.get $HITS))

(func (export "rs_nodes_ptr") (result i32)
  (global.get $NODE))

(func (export "rs_style_ptr") (result i32)
  (global.get $STYLE))

(func (export "rs_points_ptr") (result i32)
  (global.get $POINTS))

(func (export "rs_mark_count") (result i32)
  (i32.load (i32.const 16)))

(func (export "rs_events") (result i32)
  (i32.load (i32.const 24)))

(func (export "rs_turn") (result f64)
  (f64.load (i32.const 32)))

(func (export "rs_pulses") (result i32)
  (i32.load (i32.const 12)))

;; Both arguments must be multiples of 16.

(func $zero16 (param $p i32) (param $bytes i32)
  (local $end i32)

  (local.set $end
    (i32.add (local.get $p) (local.get $bytes)))

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $p) (local.get $end)))

      (v128.store align=16
        (local.get $p)
        (v128.const i64x2 0 0))

      (local.set $p
        (i32.add (local.get $p) (i32.const 16)))

      (br $again))))

(func $addr8
      (param $base i32)
      (param $i i32)
      (result i32)

  (i32.add
    (local.get $base)
    (i32.shl (local.get $i) (i32.const 3))))

(func $addr4
      (param $base i32)
      (param $i i32)
      (result i32)

  (i32.add
    (local.get $base)
    (i32.shl (local.get $i) (i32.const 2))))

(func $node_addr
      (param $i i32)
      (result i32)

  (i32.add
    (global.get $NODE)
    (i32.shl (local.get $i) (i32.const 7))))

(func $channel
      (param $c i32)
      (result i32)

  (i32.add
    (global.get $R0)
    (i32.mul
      (local.get $c)
      (global.get $CHAN))))

;; Gather arbitrary walker identities.
;; This is not an unaligned full-width vector load.

(func $gather2
      (param $base i32)
      (param $a i32)
      (param $b i32)
      (result v128)

  (f64x2.replace_lane 1
    (f64x2.splat
      (f64.load
        (call $addr8 (local.get $base) (local.get $a))))
    (f64.load
      (call $addr8 (local.get $base) (local.get $b)))))

(func $scatter2
      (param $base i32)
      (param $a i32)
      (param $b i32)
      (param $v v128)

  (f64.store
    (call $addr8 (local.get $base) (local.get $a))
    (f64x2.extract_lane 0 (local.get $v)))

  (f64.store
    (call $addr8 (local.get $base) (local.get $b))
    (f64x2.extract_lane 1 (local.get $v))))

(func $swap
      (param $v v128)
      (result v128)

  (i8x16.shuffle
    8 9 10 11 12 13 14 15
    0 1 2 3 4 5 6 7
    (local.get $v)
    (local.get $v)))

(func $sum2
      (param $v v128)
      (result f64)

  (f64.add
    (f64x2.extract_lane 0 (local.get $v))
    (f64x2.extract_lane 1 (local.get $v))))
```

---

# 4. `20_encounter_simd.wat`

## 4.1 Initialization, scheduling and integer geometry

```wat
;; =====================================================================
;; 20_encounter_simd.wat
;; =====================================================================

(func $mask (param $pair i32) (result i32)
  (select
    (global.get $MASK_A)
    (global.get $MASK_B)
    (i32.eqz (local.get $pair))))

(func $hit (export "rs_hit")
      (param $pair i32)
      (param $h i32)
      (result i32)

  (if (i32.gt_u (local.get $h) (i32.const 15))
    (then (return (i32.const 0))))

  (i32.and
    (i32.shr_u
      (call $mask (local.get $pair))
      (local.get $h))
    (i32.const 1)))

(func $completed (export "rs_completed")
      (param $hop f64)
      (result i32)

  (if (i32.eqz
        (f64.gt (local.get $hop) (f64.const 0)))
    (then (return (i32.const 0))))

  (if (f64.ge (local.get $hop) (f64.const 15))
    (then (return (i32.const 15))))

  (i32.trunc_f64_u (f64.floor (local.get $hop))))

(func $prefix_pulses (export "rs_prefix_pulses")
      (param $phase i32)
      (param $pair i32)
      (param $hop f64)
      (result i32)

  (local $h i32)
  (local $prefix i32)

  (if (i32.eqz (local.get $phase))
    (then (return (i32.const 0))))

  (if (i32.ge_u (local.get $phase) (i32.const 2))
    (then (return (i32.const 6))))

  (local.set $h
    (call $completed (local.get $hop)))

  (local.set $prefix
    (i32.sub
      (i32.shl
        (i32.const 1)
        (i32.add (local.get $h) (i32.const 1)))
      (i32.const 1)))

  (i32.popcnt
    (i32.and
      (call $mask (local.get $pair))
      (local.get $prefix))))

(func $kept (export "rs_kept_turn")
      (param $n i32)
      (result f64)

  (f64.mul
    (f64.convert_i32_u (local.get $n))
    (global.get $THETA)))

;; Return axis*4 + hop length.
;; Axis is zero based here.
;;
;; frame 0: X1 Y1 Z2 Y1 X1
;; frame 1: Y1 Z1 X2 Z1 Y1
;; frame 2: Z1 X1 Y2 X1 Z1

(func $hopcode
      (param $j i32)
      (result i32)

  (local $f i32)
  (local $k i32)
  (local $w i32)

  (local.set $f
    (i32.div_u (local.get $j) (i32.const 5)))

  (local.set $k
    (i32.rem_u (local.get $j) (i32.const 5)))

  (if (i32.gt_u (local.get $k) (i32.const 2))
    (then
      (local.set $k
        (i32.sub (i32.const 4) (local.get $k)))))

  (local.set $w
    (if (result i32) (i32.eqz (local.get $f))
      (then (i32.const 0x0A0501))
      (else
        (select
          (i32.const 0x020905)
          (i32.const 0x060109)
          (i32.eq (local.get $f) (i32.const 1))))))

  (i32.and
    (i32.shr_u
      (local.get $w)
      (i32.shl (local.get $k) (i32.const 3)))
    (i32.const 255)))

(func $cube_addr
      (param $h i32)
      (result i32)

  (i32.add
    (global.get $CUBE)
    (i32.mul (local.get $h) (i32.const 12))))

(func $build_geometry
      (param $pair i32)

  (local $j i32)
  (local $h i32)
  (local $code i32)
  (local $axis i32)
  (local $len i32)
  (local $x i32)
  (local $y i32)
  (local $z i32)
  (local $p i32)
  (local $q i32)
  (local $n i32)

  (call $zero16 (global.get $CUBE) (i32.const 192))
  (call $zero16 (global.get $HITS) (i32.const 96))

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $j) (i32.const 15)))

      (local.set $code
        (call $hopcode (local.get $j)))

      (local.set $axis
        (i32.shr_u (local.get $code) (i32.const 2)))

      (local.set $len
        (i32.and (local.get $code) (i32.const 3)))

      (if (i32.eqz (local.get $axis))
        (then
          (local.set $x
            (i32.add (local.get $x) (local.get $len)))))

      (if (i32.eq (local.get $axis) (i32.const 1))
        (then
          (local.set $y
            (i32.add (local.get $y) (local.get $len)))))

      (if (i32.eq (local.get $axis) (i32.const 2))
        (then
          (local.set $z
            (i32.add (local.get $z) (local.get $len)))))

      (local.set $h
        (i32.add (local.get $j) (i32.const 1)))

      (local.set $p
        (call $cube_addr (local.get $h)))

      (i32.store (local.get $p) (local.get $x))
      (i32.store offset=4 (local.get $p) (local.get $y))
      (i32.store offset=8 (local.get $p) (local.get $z))

      (if (call $hit (local.get $pair) (local.get $h))
        (then
          (local.set $q
            (i32.add
              (global.get $HITS)
              (i32.shl (local.get $n) (i32.const 4))))

          (i32.store (local.get $q) (local.get $h))
          (i32.store offset=4 (local.get $q) (local.get $x))
          (i32.store offset=8 (local.get $q) (local.get $y))
          (i32.store offset=12 (local.get $q) (local.get $z))

          (local.set $n
            (i32.add (local.get $n) (i32.const 1)))))

      (local.set $j (local.get $h))
      (br $again)))

  (i32.store (i32.const 48) (local.get $n)))

;; Default state:
;; - N=2: coincident pair at origin.
;; - N>2: distinct integer origins in a 9x9x9 domain.
;; - Three independent unit-amplitude copy classes.
;; - Copy amplitudes may subsequently be changed using rs_amplitude.
;;
;; Returns:
;; 0 successful
;; 1 invalid N
;; 2 invalid pair

(func $init (export "rs_init")
      (param $n i32)
      (param $pair i32)
      (result i32)

  (local $i i32)
  (local $k i32)
  (local $c i32)

  (if (i32.or
        (i32.eqz (local.get $n))
        (i32.gt_u (local.get $n) (global.get $NMAX)))
    (then (return (i32.const 1))))

  (if (i32.gt_u (local.get $pair) (i32.const 1))
    (then (return (i32.const 2))))

  (call $zero16 (i32.const 0) (i32.const 0x14E00))

  (i32.store (i32.const 0) (local.get $n))
  (i32.store (i32.const 4) (local.get $pair))
  (i32.store (i32.const 20) (global.get $MAXM))
  (i32.store (i32.const 28) (call $mask (local.get $pair)))

  (i32.store (i32.const 40)
    (i32.div_u (local.get $n) (i32.const 27)))

  (call $build_geometry (local.get $pair))

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $i) (local.get $n)))

      (local.set $k
        (select
          (i32.const 0)
          (local.get $i)
          (i32.eq (local.get $n) (i32.const 2))))

      (f64.store
        (call $addr8 (global.get $X) (local.get $i))
        (f64.convert_i32_u
          (i32.rem_u (local.get $k) (i32.const 9))))

      (f64.store
        (call $addr8 (global.get $Y) (local.get $i))
        (f64.convert_i32_u
          (i32.rem_u
            (i32.div_u (local.get $k) (i32.const 9))
            (i32.const 9))))

      (f64.store
        (call $addr8 (global.get $Z) (local.get $i))
        (f64.convert_i32_u
          (i32.div_u (local.get $k) (i32.const 81))))

      (local.set $c (i32.const 0))

      (block $cd
        (loop $ca
          (br_if $cd
            (i32.ge_u (local.get $c) (i32.const 3)))

          (f64.store
            (call $addr8
              (call $channel (local.get $c))
              (local.get $i))
            (f64.const 1))

          (local.set $c
            (i32.add (local.get $c) (i32.const 1)))

          (br $ca)))

      (local.set $i
        (i32.add (local.get $i) (i32.const 1)))

      (br $again)))

  (i32.const 0))

;; Before the first beat, set a walker's integer origin.
;; Signed coordinates restricted to keep exact integer f64 travel.

(func (export "rs_origin")
      (param $i i32)
      (param $x i32)
      (param $y i32)
      (param $z i32)
      (result i32)

  (if (i32.ge_u
        (local.get $i)
        (i32.load (i32.const 0)))
    (then (return (i32.const 1))))

  (if (i32.ne (i32.load (i32.const 8)) (i32.const 0))
    (then (return (i32.const 2))))

  (f64.store
    (call $addr8 (global.get $X) (local.get $i))
    (f64.convert_i32_s (local.get $x)))

  (f64.store
    (call $addr8 (global.get $Y) (local.get $i))
    (f64.convert_i32_s (local.get $y)))

  (f64.store
    (call $addr8 (global.get $Z) (local.get $i))
    (f64.convert_i32_s (local.get $z)))

  (i32.const 0))

(func (export "rs_amplitude")
      (param $i i32)
      (param $c i32)
      (param $r f64)
      (param $im f64)
      (result i32)

  (local $base i32)

  (if (i32.or
        (i32.ge_u
          (local.get $i)
          (i32.load (i32.const 0)))
        (i32.ge_u (local.get $c) (i32.const 3)))
    (then (return (i32.const 1))))

  ;; Finite, bounded input contract.
  (if (i32.eqz
        (i32.and
          (f64.le (f64.abs (local.get $r)) (f64.const 1e100))
          (f64.le (f64.abs (local.get $im)) (f64.const 1e100))))
    (then (return (i32.const 2))))

  (local.set $base (call $channel (local.get $c)))

  (f64.store
    (call $addr8 (local.get $base) (local.get $i))
    (local.get $r))

  (f64.store
    (call $addr8
      (i32.add (local.get $base) (global.get $PLANE))
      (local.get $i))
    (local.get $im))

  (i32.const 0))
```

## 4.2 Vectorized 15-hop travel

The hop axis is uniform across a walker batch. There is no reason to calculate three vector additions per hop and select one.

```wat
;; Advance the selected coordinate plane by one hop.
;; The inactive odd tail may move, but is never admitted as a walker.

(func $travel
      (param $code i32)

  (local $p i32)
  (local $end i32)
  (local $n i32)
  (local $axis i32)
  (local $d v128)

  (local.set $n (i32.load (i32.const 0)))

  (local.set $axis
    (i32.shr_u (local.get $code) (i32.const 2)))

  (local.set $p
    (i32.add
      (global.get $X)
      (i32.mul (local.get $axis) (global.get $PLANE))))

  (local.set $end
    (i32.add
      (local.get $p)
      (i32.shl
        (i32.shr_u
          (i32.add (local.get $n) (i32.const 1))
          (i32.const 1))
        (i32.const 4))))

  (local.set $d
    (f64x2.splat
      (f64.convert_i32_u
        (i32.and (local.get $code) (i32.const 3)))))

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $p) (local.get $end)))

      (v128.store align=16
        (local.get $p)
        (f64x2.add
          (v128.load align=16 (local.get $p))
          (local.get $d)))

      (local.set $p
        (i32.add (local.get $p) (i32.const 16)))

      (br $again))))
```

This produces the required physical displacement:

```text
hop  0  (0,0,0)
hop  5  (2,2,2)
hop 10  (4,4,4)
hop 15  (6,6,6)
```

No diagrammatic wrapping occurs in physical coordinates.

---

## 4.3 Spatial buckets and vector coincidence

Use 1,024 hash buckets. Walkers are inserted in increasing index order and each bucket is a descending linked list.

A bucket match is never sufficient to establish coincidence. The vector-coordinate comparison below eliminates hash collisions.

```wat
;; Hash exact binary64 coordinate bits.
;; The integer-origin API ensures canonical +0 coordinates.
;; No float-to-integer truncation is needed.

(func $coord_hash
      (param $base i32)
      (param $i i32)
      (result i32)

  (local $u i64)

  (local.set $u
    (i64.load
      (call $addr8 (local.get $base) (local.get $i))))

  (i32.xor
    (i32.wrap_i64 (local.get $u))
    (i32.wrap_i64
      (i64.shr_u (local.get $u) (i64.const 32)))))

(func $hash
      (param $i i32)
      (result i32)

  (local $h i32)

  (local.set $h
    (i32.xor
      (i32.mul
        (call $coord_hash (global.get $X) (local.get $i))
        (i32.const 73856093))
      (i32.xor
        (i32.mul
          (call $coord_hash (global.get $Y) (local.get $i))
          (i32.const 19349663))
        (i32.mul
          (call $coord_hash (global.get $Z) (local.get $i))
          (i32.const 83492791)))))

  ;; Fold the exponent and high mantissa into low bucket bits.

  (local.set $h
    (i32.xor
      (local.get $h)
      (i32.shr_u (local.get $h) (i32.const 16))))

  (local.set $h
    (i32.xor
      (local.get $h)
      (i32.shr_u (local.get $h) (i32.const 10))))

  (i32.and (local.get $h) (i32.const 1023)))

(func $build_buckets
  (local $i i32)
  (local $p i32)
  (local $n i32)

  (local.set $n (i32.load (i32.const 0)))

  ;; Linked-list values use index+1. Zero is the sentinel.

  (call $zero16
    (global.get $BUCKET)
    (i32.const 4096))

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $i) (local.get $n)))

      (local.set $p
        (call $addr4
          (global.get $BUCKET)
          (call $hash (local.get $i))))

      (i32.store
        (call $addr4 (global.get $NEXT) (local.get $i))
        (i32.load (local.get $p)))

      (i32.store
        (local.get $p)
        (i32.add (local.get $i) (i32.const 1)))

      (local.set $i
        (i32.add (local.get $i) (i32.const 1)))

      (br $again))))

;; Compare x,y,z in the two walker lanes.
;; Numerical equality, not subtraction-squared with an epsilon.

(func $coincident
      (param $a i32)
      (param $b i32)
      (result i32)

  (local $x v128)
  (local $y v128)
  (local $z v128)
  (local $m v128)

  (local.set $x
    (call $gather2
      (global.get $X) (local.get $a) (local.get $b)))

  (local.set $y
    (call $gather2
      (global.get $Y) (local.get $a) (local.get $b)))

  (local.set $z
    (call $gather2
      (global.get $Z) (local.get $a) (local.get $b)))

  (local.set $m
    (v128.and
      (f64x2.eq (local.get $x) (call $swap (local.get $x)))
      (v128.and
        (f64x2.eq (local.get $y) (call $swap (local.get $y)))
        (f64x2.eq (local.get $z) (call $swap (local.get $z))))))

  (i64x2.all_true (local.get $m)))

(func (export "rs_coincident")
      (param $a i32)
      (param $b i32)
      (result i32)

  (local $n i32)

  (local.set $n (i32.load (i32.const 0)))

  (if (i32.or
        (i32.ge_u (local.get $a) (local.get $n))
        (i32.ge_u (local.get $b) (local.get $n)))
    (then (return (i32.const 0))))

  (call $coincident (local.get $a) (local.get $b)))
```

For \(C\) hash candidate comparisons per beat, this adds exactly:

```text
3C × f64x2.eq
3C × i8x16.shuffle
2C × v128.and
 C × i64x2.all_true
6C × scalar f64 loads
```

Here

\[
C=6\sum_{k=0}^{1023}\binom{h_k}{2},
\]

where \(h_k\) is the hash-bucket population, including collisions.

Always \(E\le C\).

---

## 4.4 Exchange scattering: aligned fast path and general gather path

```wat
;; Apply one complex exchange rotation to two walker identities.
;; Both outputs use the OLD input vectors.

(func $rotate
      (param $base i32)
      (param $a i32)
      (param $b i32)
      (param $aligned i32)
      (param $c v128)
      (param $s v128)

  (local $ib i32)
  (local $p i32)
  (local $q i32)

  (local $r v128)
  (local $im v128)
  (local $nr v128)
  (local $ni v128)

  (local.set $ib
    (i32.add (local.get $base) (global.get $PLANE)))

  (if (local.get $aligned)
    (then
      ;; a is even; b == a+1.
      (local.set $p
        (call $addr8 (local.get $base) (local.get $a)))

      (local.set $q
        (call $addr8 (local.get $ib) (local.get $a)))

      (local.set $r
        (v128.load align=16 (local.get $p)))

      (local.set $im
        (v128.load align=16 (local.get $q))))

    (else
      (local.set $r
        (call $gather2
          (local.get $base) (local.get $a) (local.get $b)))

      (local.set $im
        (call $gather2
          (local.get $ib) (local.get $a) (local.get $b)))))

  (local.set $nr
    (f64x2.add
      (f64x2.mul (local.get $c) (local.get $r))
      (f64x2.mul
        (local.get $s)
        (call $swap (local.get $im)))))

  (local.set $ni
    (f64x2.sub
      (f64x2.mul (local.get $c) (local.get $im))
      (f64x2.mul
        (local.get $s)
        (call $swap (local.get $r)))))

  (if (local.get $aligned)
    (then
      (v128.store align=16 (local.get $p) (local.get $nr))
      (v128.store align=16 (local.get $q) (local.get $ni)))

    (else
      (call $scatter2
        (local.get $base)
        (local.get $a) (local.get $b)
        (local.get $nr))

      (call $scatter2
        (local.get $ib)
        (local.get $a) (local.get $b)
        (local.get $ni)))))

(func $encounter_pair
      (param $a i32)
      (param $b i32)

  (local $lo i32)
  (local $hi i32)
  (local $aligned i32)
  (local $c v128)
  (local $s v128)

  ;; Put lower walker identity in lane zero for the exchange.
  ;; The particular exchange generator is symmetric under this relabeling.

  (local.set $lo
    (select
      (local.get $a) (local.get $b)
      (i32.lt_u (local.get $a) (local.get $b))))

  (local.set $hi
    (select
      (local.get $b) (local.get $a)
      (i32.lt_u (local.get $a) (local.get $b))))

  (local.set $aligned
    (i32.and
      (i32.eqz (i32.and (local.get $lo) (i32.const 1)))
      (i32.eq
        (local.get $hi)
        (i32.add (local.get $lo) (i32.const 1)))))

  (local.set $c (f64x2.splat (global.get $CENC)))
  (local.set $s (f64x2.splat (global.get $SENC)))

  ;; Three classes, plus the transport probe.

  (call $rotate
    (global.get $R0)
    (local.get $lo) (local.get $hi)
    (local.get $aligned)
    (local.get $c) (local.get $s))

  (call $rotate
    (global.get $R1)
    (local.get $lo) (local.get $hi)
    (local.get $aligned)
    (local.get $c) (local.get $s))

  (call $rotate
    (global.get $R2)
    (local.get $lo) (local.get $hi)
    (local.get $aligned)
    (local.get $c) (local.get $s))

  (call $rotate
    (global.get $PR)
    (local.get $lo) (local.get $hi)
    (local.get $aligned)
    (local.get $c) (local.get $s))

  (i32.store (i32.const 24)
    (i32.add
      (i32.load (i32.const 24))
      (i32.const 1))))

;; Deterministic traversal.
;; Descending outer walker identity; descending prior identities
;; through the corresponding insertion chain.

(func $scatter_contacts
  (local $n i32)
  (local $a i32)
  (local $b i32)
  (local $link i32)

  (local.set $n (i32.load (i32.const 0)))

  ;; Dedicated two-walker path avoids hashing and list traversal.

  (if (i32.eq (local.get $n) (i32.const 2))
    (then
      (if (call $coincident (i32.const 0) (i32.const 1))
        (then
          (call $encounter_pair (i32.const 0) (i32.const 1))))
      (return)))

  (local.set $a (local.get $n))

  (block $done
    (loop $again
      (br_if $done (i32.eqz (local.get $a)))

      (local.set $a
        (i32.sub (local.get $a) (i32.const 1)))

      (local.set $link
        (i32.load
          (call $addr4
            (global.get $NEXT)
            (local.get $a))))

      (block $inner_done
        (loop $inner
          (br_if $inner_done (i32.eqz (local.get $link)))

          (local.set $b
            (i32.sub (local.get $link) (i32.const 1)))

          (if (call $coincident (local.get $a) (local.get $b))
            (then
              (call $encounter_pair
                (local.get $a)
                (local.get $b))))

          (local.set $link
            (i32.load
              (call $addr4
                (global.get $NEXT)
                (local.get $b))))

          (br $inner)))

      (br $again))))
```

The two-walker path performs eight aligned full-width loads and eight aligned full-width stores per encounter across the four complex channels.

The general non-adjacent path uses sixteen scalar loads and sixteen scalar stores per encounter. Core WASM SIMD has no general hardware-style `f64x2.gather` instruction.

---

## 4.5 Transport probe and beat execution

For source block \(x\), initialize the probe as

\[
\chi_i=
\begin{cases}
1/\sqrt{27},&i\in x,\\
0,&\text{otherwise}.
\end{cases}
\]

Propagate the probe with the same pair operators as the physical amplitudes.

Projection into block \(y\) then gives:

\[
M_{yx}=\frac1{\sqrt{27}}
\sum_{i\in y}(U\chi)_i.
\]

This computes one column of a rank-one-per-block projected operator.

```wat
(func $prepare_probe
      (param $source i32)

  (local $i i32)
  (local $end i32)

  (call $zero16
    (global.get $PR)
    (i32.const 0x3000))

  (if (i32.ge_u
        (local.get $source)
        (i32.load (i32.const 40)))
    (then (return)))

  (local.set $i
    (i32.mul (local.get $source) (i32.const 27)))

  (local.set $end
    (i32.add (local.get $i) (i32.const 27)))

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $i) (local.get $end)))

      (f64.store
        (call $addr8 (global.get $PR) (local.get $i))
        (global.get $INVROOT27))

      (local.set $i
        (i32.add (local.get $i) (i32.const 1)))

      (br $again))))

;; Begin an independently inspectable beat.
;; For fewer than 27 walkers the probe remains zero.

(func $begin (export "rs_begin")
      (param $source i32)
      (result i32)

  (local $n i32)
  (local $blocks i32)

  (local.set $n (i32.load (i32.const 0)))
  (local.set $blocks (i32.load (i32.const 40)))

  (if (i32.eqz (local.get $n))
    (then (return (i32.const 1))))

  (if (i32.and
        (i32.ne (local.get $blocks) (i32.const 0))
        (i32.ge_u (local.get $source) (local.get $blocks)))
    (then (return (i32.const 2))))

  (i32.store (i32.const 8) (i32.const 0))
  (i32.store (i32.const 12) (i32.const 0))
  (i32.store (i32.const 24) (i32.const 0))
  (i32.store (i32.const 52) (i32.const 0))
  (i32.store (i32.const 56) (local.get $source))

  (f64.store (i32.const 32) (f64.const 0))

  (call $zero16 (global.get $NODE) (i32.const 3584))
  (call $prepare_probe (local.get $source))

  (if (i32.gt_u (local.get $n) (i32.const 2))
    (then (call $build_buckets)))

  (i32.const 0))

(func $step (export "rs_step")
      (result i32)

  (local $j i32)
  (local $h i32)
  (local $n i32)

  (if (i32.eqz (i32.load (i32.const 0)))
    (then (return (i32.const -1))))

  (local.set $j (i32.load (i32.const 8)))

  (if (i32.ge_u (local.get $j) (i32.const 15))
    (then (return (i32.const 15))))

  (call $travel (call $hopcode (local.get $j)))

  (local.set $h
    (i32.add (local.get $j) (i32.const 1)))

  (i32.store (i32.const 8) (local.get $h))

  (if (call $hit
        (i32.load (i32.const 4))
        (local.get $h))
    (then
      (call $scatter_contacts)

      (local.set $n
        (i32.add
          (i32.load (i32.const 12))
          (i32.const 1)))

      (i32.store (i32.const 12) (local.get $n))

      (f64.store (i32.const 32)
        (call $kept (local.get $n)))))

  (if (i32.eq (local.get $h) (i32.const 15))
    (then
      (i32.store (i32.const 44)
        (i32.add
          (i32.load (i32.const 44))
          (i32.const 1)))))

  (local.get $h))

(func $beat (export "rs_beat")
      (param $source i32)
      (result i32)

  (local $status i32)

  (local.set $status
    (call $begin (local.get $source)))

  (if (local.get $status)
    (then (return (local.get $status))))

  (loop $again
    (br_if $again
      (i32.lt_u
        (call $step)
        (i32.const 15))))

  (drop (call $reduce))

  (i32.const 0))
```

The call protocol is:

```text
rs_init
rs_origin / rs_amplitude, as required
rs_begin
15 × rs_step
rs_reduce
```

or:

```text
rs_init
rs_origin / rs_amplitude, as required
rs_beat
```

Do not change origins midway through a beat. `rs_begin` constructs the coincidence partition.

---

## 4.6 Vectorized 27-to-1 reducer

For reduction, change the SIMD interpretation:

```text
lane 0 = real component
lane 1 = imaginary component
```

This preserves the scalar left-to-right accumulation order for both components while avoiding the reassociation introduced by separate even/odd partial sums.

There are exactly 27 iterations per class per block.

```wat
;; Read one complex amplitude into [real, imaginary].
;; mode 0: fine SOA.
;; mode 1: already reduced node.

(func $child_complex
      (param $mode i32)
      (param $i i32)
      (param $c i32)
      (result v128)

  (local $base i32)
  (local $p i32)

  (if (local.get $mode)
    (then
      (local.set $p
        (i32.add
          (call $node_addr (local.get $i))
          (i32.shl (local.get $c) (i32.const 5))))

      (return
        (v128.load align=16 (local.get $p)))))

  (local.set $base (call $channel (local.get $c)))

  (f64x2.replace_lane 1
    (f64x2.splat
      (f64.load
        (call $addr8 (local.get $base) (local.get $i))))
    (f64.load
      (call $addr8
        (i32.add (local.get $base) (global.get $PLANE))
        (local.get $i)))))

;; Store rank-one complex M and its polar factor.
;; Scale before computing the norm to avoid spurious overflow/underflow.

(func $polar
      (param $p i32)
      (param $m v128)

  (local $scale f64)
  (local $norm f64)
  (local $w v128)
  (local $l v128)

  (v128.store offset=96 align=16
    (local.get $p)
    (local.get $m))

  (local.set $scale
    (f64.max
      (f64.abs (f64x2.extract_lane 0 (local.get $m)))
      (f64.abs (f64x2.extract_lane 1 (local.get $m)))))

  (if (f64.gt (local.get $scale) (f64.const 0))
    (then
      (local.set $w
        (f64x2.div
          (local.get $m)
          (f64x2.splat (local.get $scale))))

      (local.set $norm
        (f64.sqrt
          (call $sum2
            (f64x2.mul (local.get $w) (local.get $w)))))

      (local.set $l
        (f64x2.div
          (local.get $w)
          (f64x2.splat (local.get $norm)))))

    (else
      ;; Singular M: no unique unitary polar phase.
      (local.set $l (v128.const i64x2 0 0))))

  (v128.store offset=112 align=16
    (local.get $p)
    (local.get $l)))

(func $reduce27
      (param $first i32)
      (param $dst i32)
      (param $mode i32)

  (local $c i32)
  (local $j i32)
  (local $i i32)
  (local $p i32)
  (local $q i32)

  (local $v v128)
  (local $sum v128)
  (local $a v128)
  (local $sq v128)

  (local $total f64)
  (local $kept f64)

  (local.set $p (call $node_addr (local.get $dst)))

  ;; Channels 0..2: retained physics.
  ;; Channel 3: the propagated transport probe.

  (block $cd
    (loop $ca
      (br_if $cd
        (i32.ge_u (local.get $c) (i32.const 4)))

      (local.set $sum (v128.const i64x2 0 0))
      (local.set $total (f64.const 0))
      (local.set $j (i32.const 0))

      (block $jd
        (loop $ja
          (br_if $jd
            (i32.ge_u (local.get $j) (i32.const 27)))

          (local.set $i
            (i32.add (local.get $first) (local.get $j)))

          (local.set $v
            (call $child_complex
              (local.get $mode)
              (local.get $i)
              (local.get $c)))

          (local.set $sum
            (f64x2.add (local.get $sum) (local.get $v)))

          (if (i32.lt_u (local.get $c) (i32.const 3))
            (then
              (if (local.get $mode)
                (then
                  ;; Preserve the full child fine norm, including
                  ;; residual weight discarded at the previous level.

                  (local.set $q
                    (i32.add
                      (call $node_addr (local.get $i))
                      (i32.shl (local.get $c) (i32.const 5))))

                  (local.set $total
                    (f64.add
                      (local.get $total)
                      (f64.load offset=16 (local.get $q)))))

                (else
                  (local.set $sq
                    (f64x2.mul (local.get $v) (local.get $v)))

                  (local.set $total
                    (f64.add
                      (local.get $total)
                      (call $sum2 (local.get $sq))))))))

          (local.set $j
            (i32.add (local.get $j) (i32.const 1)))

          (br $ja)))

      (local.set $a
        (f64x2.mul
          (local.get $sum)
          (f64x2.splat (global.get $INVROOT27))))

      (if (i32.lt_u (local.get $c) (i32.const 3))
        (then
          (local.set $q
            (i32.add
              (local.get $p)
              (i32.shl (local.get $c) (i32.const 5))))

          (v128.store align=16
            (local.get $q)
            (local.get $a))

          (local.set $kept
            (call $sum2
              (f64x2.mul (local.get $a) (local.get $a))))

          (f64.store offset=16
            (local.get $q)
            (local.get $total))

          ;; Preserve the raw residual. Do not clamp away roundoff.

          (f64.store offset=24
            (local.get $q)
            (f64.sub (local.get $total) (local.get $kept))))

        (else
          (call $polar (local.get $p) (local.get $a))))

      (local.set $c
        (i32.add (local.get $c) (i32.const 1)))

      (br $ca))))

(func $reduce (export "rs_reduce")
      (result i32)

  (local $b i32)
  (local $count i32)

  (local.set $count (i32.load (i32.const 40)))

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $b) (local.get $count)))

      (call $reduce27
        (i32.mul (local.get $b) (i32.const 27))
        (local.get $b)
        (i32.const 0))

      (local.set $b
        (i32.add (local.get $b) (i32.const 1)))

      (br $again)))

  ;; Only a complete tier-2 population has a root reduction.

  (if (i32.eq (local.get $count) (i32.const 27))
    (then
      (call $reduce27
        (i32.const 0)
        (i32.const 27)
        (i32.const 1))

      (local.set $count (i32.const 28))))

  (i32.store (i32.const 52) (local.get $count))

  (local.get $count))
```

### Exact reduction arithmetic counts

For one fine 27-child block, excluding polar normalization:

| Operation | Count |
|---|---:|
| Complex-vector sum `f64x2.add` | 108 |
| Fine squared components `f64x2.mul` | 81 |
| Normalizing vector multiply | 4 |
| Retained norm vector multiply | 3 |
| **Total SIMD floating arithmetic** | **196** |
| Scalar fine component additions | 81 |
| Scalar fine norm accumulation additions | 81 |
| Scalar retained norm additions | 3 |
| Scalar residual subtractions | 3 |
| **Total scalar floating arithmetic** | **168** |

A nonsingular polar normalization adds:

```text
2 × f64x2.div
1 × f64x2.mul
1 × f64.add
1 × f64.sqrt
2 × f64.abs
1 × f64.max
1 × f64.gt
```

For the tier-2 root, the fine squared-component calculation is replaced by summing the child fine norms.

The root therefore needs 115 vector floating arithmetic instructions before polar normalization.

| N | Fine blocks | Root blocks | Reduction vector arithmetic before polar |
|---:|---:|---:|---:|
| 2 | 0 | 0 | 0 |
| 27 | 1 | 0 | 196 |
| 729 | 27 | 1 | 5,407 |

For \(K\) nonsingular links, add \(3K\) vector floating arithmetic instructions.

### Total principal vector arithmetic

For \(N=729\) and 27 buckets of 27 coincident walkers:

\[
5475+1,364,688+5407+3K
=
1,375,570+3K.
\]

This counts travel, exchange, probe transport, reduction and polar floating arithmetic. Integer scheduling, address calculation, comparisons, permutations and memory operations are separate.

---

# 5. `50_marks_simd.wat`

## 5.1 The 52-byte alignment problem

A 52-byte record stride is not a multiple of 16:

\[
52\bmod16=4.
\]

Consequently the record starting alignments cycle:

```text
record 0 →  0 mod 16
record 1 →  4 mod 16
record 2 →  8 mod 16
record 3 → 12 mod 16
record 4 →  0 mod 16
```

It is impossible to issue three naturally aligned full-width stores directly into every record at offsets 0, 16 and 32.

There are two legitimate solutions:

1. Permit unaligned SIMD stores with `align=4`.
2. Stage four records into an aligned 208-byte batch.

The implementation uses the second solution.

\[
4\cdot52=208=13\cdot16.
\]

An aligned four-record flush is therefore exactly thirteen `v128.load` and thirteen `v128.store` instructions.

The staging writer uses scalar stores for unaligned field placement and `f32x4` SIMD conversion/packing. It never declares a potentially misaligned full-width access to have 16-byte alignment.

## 5.2 Style ABI

The supplied material establishes `Sphere=7` and `Box=5`, but does not establish all remaining discriminants.

Use an explicit initialization ABI rather than inventing them:

| `$STYLE` offset | Type | Purpose |
|---:|---|---|
| 0 | `i32` | Rod kind |
| 4 | `i32` | Disc kind |
| 8 | `i32` | Arc kind |
| 12 | `i32` | Sphere kind, normally 7 |
| 16 | `i32` | Box kind, normally 5 |
| 20 | `i32` | Phase colour 0, RGBA |
| 24 | `i32` | Phase colour 1, RGBA |
| 28 | `i32` | Phase colour 2, RGBA |
| 32 | `i32` | BONE, RGBA |
| 36 | `i32` | AMBER, RGBA |
| 40 | `i32` | SAGE, RGBA |
| 44 | `i32` | Style readiness, 1 when initialized |

The palette can be populated using an active data segment from the actual repo constants, or through exported memory during scene initialization. Neither method requires a host import.

## 5.3 Packed emitter

```wat
;; =====================================================================
;; 50_marks_simd.wat
;; Aligned four-record staging.
;;
;; STAGE has 208 usable bytes at 0x15000.
;; STYLE begins at 0x15100.
;; =====================================================================

;; Convert four f64 inputs to the ordered four f32 fields.

(func $pack4
      (param $a f64)
      (param $b f64)
      (param $c f64)
      (param $d f64)
      (result v128)

  (local $ab v128)
  (local $cd v128)

  (local.set $ab
    (f32x4.demote_f64x2_zero
      (f64x2.replace_lane 1
        (f64x2.splat (local.get $a))
        (local.get $b))))

  (local.set $cd
    (f32x4.demote_f64x2_zero
      (f64x2.replace_lane 1
        (f64x2.splat (local.get $c))
        (local.get $d))))

  (i8x16.shuffle
    0 1 2 3 4 5 6 7
    16 17 18 19 20 21 22 23
    (local.get $ab)
    (local.get $cd)))

;; The record staging address may be 0,4,8,12 modulo 16.
;; Store extracted words without misdeclaring vector alignment.

(func $stage4
      (param $p i32)
      (param $v v128)

  (i32.store
    (local.get $p)
    (i32x4.extract_lane 0 (local.get $v)))

  (i32.store offset=4
    (local.get $p)
    (i32x4.extract_lane 1 (local.get $v)))

  (i32.store offset=8
    (local.get $p)
    (i32x4.extract_lane 2 (local.get $v)))

  (i32.store offset=12
    (local.get $p)
    (i32x4.extract_lane 3 (local.get $v))))

;; Flush one complete batch or a final partial batch.
;;
;; first must be a multiple of four.
;; count must be in 1..4.

(func $flush
      (param $first i32)
      (param $count i32)

  (local $dst i32)
  (local $bytes i32)
  (local $full i32)
  (local $k i32)

  (local.set $dst
    (i32.add
      (global.get $MARKS)
      (i32.mul (local.get $first) (i32.const 52))))

  (local.set $bytes
    (i32.mul (local.get $count) (i32.const 52)))

  (local.set $full
    (i32.and (local.get $bytes) (i32.const -16)))

  (block $vd
    (loop $va
      (br_if $vd
        (i32.ge_u (local.get $k) (local.get $full)))

      (v128.store align=16
        (i32.add (local.get $dst) (local.get $k))
        (v128.load align=16
          (i32.add (global.get $STAGE) (local.get $k))))

      (local.set $k
        (i32.add (local.get $k) (i32.const 16)))

      (br $va)))

  ;; Copy remaining words only; never touch the next output record.

  (block $sd
    (loop $sa
      (br_if $sd
        (i32.ge_u (local.get $k) (local.get $bytes)))

      (i32.store
        (i32.add (local.get $dst) (local.get $k))
        (i32.load
          (i32.add (global.get $STAGE) (local.get $k))))

      (local.set $k
        (i32.add (local.get $k) (i32.const 4)))

      (br $sa))))

(func $marks_begin (export "rs_marks_begin")
      (param $cap i32)

  (local.set $cap
    (select
      (local.get $cap)
      (global.get $MAXM)
      (i32.le_u (local.get $cap) (global.get $MAXM))))

  (i32.store (i32.const 16) (i32.const 0))
  (i32.store (i32.const 20) (local.get $cap)))

(func $marks_end (export "rs_marks_end")
      (result i32)

  (local $n i32)
  (local $tail i32)

  (local.set $n (i32.load (i32.const 16)))

  (local.set $tail
    (i32.and (local.get $n) (i32.const 3)))

  (if (local.get $tail)
    (then
      (call $flush
        (i32.sub (local.get $n) (local.get $tail))
        (local.get $tail))))

  (local.get $n))

;; Exact 52-byte Instance admission primitive.
;; Returns 1 when admitted, 0 on budget exhaustion.

(func $put52 (export "rs_put52")
      (param $kind i32)

      (param $px f64)
      (param $py f64)
      (param $pz f64)

      (param $sx f64)
      (param $sy f64)
      (param $sz f64)

      (param $ax f64)
      (param $ay f64)
      (param $az f64)

      (param $angle f64)
      (param $rgba i32)
      (param $tag i32)
      (param $detail i32)
      (param $flags i32)
      (param $variant i32)
      (result i32)

  (local $n i32)
  (local $lane i32)
  (local $p i32)
  (local $meta i32)
  (local $v v128)

  (local.set $n (i32.load (i32.const 16)))

  (if (i32.ge_u
        (local.get $n)
        (i32.load (i32.const 20)))
    (then (return (i32.const 0))))

  (local.set $lane
    (i32.and (local.get $n) (i32.const 3)))

  (local.set $p
    (i32.add
      (global.get $STAGE)
      (i32.mul (local.get $lane) (i32.const 52))))

  ;; Words 0..3: pos.xyz, size.x.

  (call $stage4
    (local.get $p)
    (call $pack4
      (local.get $px)
      (local.get $py)
      (local.get $pz)
      (local.get $sx)))

  ;; Words 4..7: size.yz, aux.xy.

  (call $stage4
    (i32.add (local.get $p) (i32.const 16))
    (call $pack4
      (local.get $sy)
      (local.get $sz)
      (local.get $ax)
      (local.get $ay)))

  ;; Words 8..11: aux.z, angle, packed RGBA, tag.

  (local.set $v
    (f32x4.demote_f64x2_zero
      (f64x2.replace_lane 1
        (f64x2.splat (local.get $az))
        (local.get $angle))))

  (local.set $v
    (i32x4.replace_lane 2
      (local.get $v)
      (local.get $rgba)))

  (local.set $v
    (i32x4.replace_lane 3
      (local.get $v)
      (local.get $tag)))

  (call $stage4
    (i32.add (local.get $p) (i32.const 32))
    (local.get $v))

  ;; Word 12: kind, detail, flags, variant.

  (local.set $meta
    (i32.or
      (i32.or
        (i32.and (local.get $kind) (i32.const 255))
        (i32.shl
          (i32.and (local.get $detail) (i32.const 255))
          (i32.const 8)))
      (i32.or
        (i32.shl
          (i32.and (local.get $flags) (i32.const 255))
          (i32.const 16))
        (i32.shl (local.get $variant) (i32.const 24)))))

  (i32.store offset=48
    (local.get $p)
    (local.get $meta))

  (if (i32.eq (local.get $lane) (i32.const 3))
    (then
      (call $flush
        (i32.sub (local.get $n) (i32.const 3))
        (i32.const 4))))

  (i32.store (i32.const 16)
    (i32.add (local.get $n) (i32.const 1)))

  (i32.const 1))
```

### Exact packing counts

For every admitted record:

```text
5 × f32x4.demote_f64x2_zero
2 × i8x16.shuffle
2 × i32x4.replace_lane
3 × four-word staging writes
1 × packed metadata word
```

Ten actual `f64 → f32` conversions are performed, with two useful inputs per demotion instruction.

For \(M\) admitted records, output transfer uses exactly:

\[
\left\lfloor\frac{52M}{16}\right\rfloor
\]

full-width load/store pairs and

\[
(13M)\bmod4
\]

scalar word copies.

| Records | Output bytes | Aligned vector copies | Tail words |
|---:|---:|---:|---:|
| 30 | 1,560 | 97 | 2 |
| 36 | 1,872 | 117 | 0 |
| 405 | 21,060 | 1,316 | 1 |
| 729 | 37,908 | 2,369 | 1 |
| 950 | 49,400 | 3,087 | 2 |
| 1,375 | 71,500 | 4,468 | 3 |
| 2,048 | 106,496 | 6,656 | 0 |

This staging implementation prioritizes the user's strict full-width alignment requirement. A direct unaligned-output version would be worth benchmarking separately if the alignment requirement were relaxed.

---

## 5.4 Sphere, Rod, Disc, Arc and Box

The generic `$put52` already supports all five kinds. These helpers cover the geometry conventions established by the supplied source.

```wat
(func $sphere
      (param $x f64)
      (param $y f64)
      (param $z f64)
      (param $radius f64)
      (param $rgba i32)
      (result i32)

  (call $put52
    (i32.load offset=12 (global.get $STYLE))

    (local.get $x)
    (local.get $y)
    (local.get $z)

    (local.get $radius)
    (f64.const 0)
    (f64.const 0)

    (f64.const 0)
    (f64.const 0)
    (f64.const 0)

    (f64.const 0)
    (local.get $rgba)
    (i32.const 0)
    (i32.const 0)
    (i32.const 0)
    (i32.const 0)))

(func $box
      (param $x f64)
      (param $y f64)
      (param $z f64)
      (param $side f64)
      (param $rgba i32)
      (result i32)

  (call $put52
    (i32.load offset=16 (global.get $STYLE))

    (local.get $x)
    (local.get $y)
    (local.get $z)

    (local.get $side)
    (local.get $side)
    (local.get $side)

    (f64.const 0)
    (f64.const 0)
    (f64.const 0)

    (f64.const 0)
    (local.get $rgba)
    (i32.const 0)
    (i32.const 0)
    (i32.const 0)
    (i32.const 0)))

(func $same_point32
      (param $a i32)
      (param $b i32)
      (result i32)

  (local $va v128)
  (local $vb v128)

  (local.set $va
    (call $pack4
      (f64.load (local.get $a))
      (f64.load offset=8 (local.get $a))
      (f64.load offset=16 (local.get $a))
      (f64.const 0)))

  (local.set $vb
    (call $pack4
      (f64.load (local.get $b))
      (f64.load offset=8 (local.get $b))
      (f64.load offset=16 (local.get $b))
      (f64.const 0)))

  (i32x4.all_true
    (f32x4.eq (local.get $va) (local.get $vb))))

(func $rod
      (param $a i32)
      (param $b i32)
      (param $width f64)
      (param $rgba i32)
      (result i32)

  (if (call $same_point32 (local.get $a) (local.get $b))
    (then (return (i32.const 0))))

  (call $put52
    (i32.load (global.get $STYLE))

    (f64.load (local.get $a))
    (f64.load offset=8 (local.get $a))
    (f64.load offset=16 (local.get $a))

    (local.get $width)
    (f64.const 0)
    (f64.const 0)

    (f64.load (local.get $b))
    (f64.load offset=8 (local.get $b))
    (f64.load offset=16 (local.get $b))

    (f64.const 0)
    (local.get $rgba)
    (i32.const 0)
    (i32.const 0)
    (i32.const 0)
    (i32.const 0)))
```

Disc and Arc must use `$put52` with the actual `holon-draw` size, aux, angle, detail and flags conventions. The binary writer fully supports them; their missing semantic conventions should not be guessed.

---

## 5.5 Acuity-budgeted scene emission

The following is a reduced-detail scene path using externally pinned backbone points, not a replacement claiming byte equality with `encounter_marks()`.

The points ABI is two arrays of 16 `f64` triples:

```text
POINTS + side*384 + hop*24
```

It matches the two backbone arrays from the supplied LADDER endpoint implementation. Populate it from that implementation's pinned coefficients or a canonical precomputed scene asset.

Hop 15 must equal hop 0 for the **diagram**. The physical cube remains unwrapped.

```wat
(func $point
      (param $side i32)
      (param $h i32)
      (result i32)

  (i32.add
    (global.get $POINTS)
    (i32.add
      (i32.mul (local.get $side) (i32.const 384))
      (i32.mul (local.get $h) (i32.const 24)))))

(func $loop_marks
      (param $side i32)

  (local $h i32)
  (local $a i32)
  (local $b i32)
  (local $colour i32)

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $h) (i32.const 15)))

      (br_if $done
        (i32.ge_u
          (i32.load (i32.const 16))
          (i32.load (i32.const 20))))

      (local.set $a
        (call $point (local.get $side) (local.get $h)))

      (local.set $b
        (call $point
          (local.get $side)
          (i32.add (local.get $h) (i32.const 1))))

      (local.set $colour
        (i32.load offset=20
          (i32.add
            (global.get $STYLE)
            (i32.shl
              (i32.div_u (local.get $h) (i32.const 5))
              (i32.const 2)))))

      (drop
        (call $rod
          (local.get $a)
          (local.get $b)
          (f64.const 0.012)
          (local.get $colour)))

      (local.set $h
        (i32.add (local.get $h) (i32.const 1)))

      (br $again))))

;; Emit the 27 equal children plus parent and preview.
;; This is the diagram, not physical walker coordinates.

(func $tier_marks
  (local $i i32)
  (local $x f64)
  (local $y f64)
  (local $z f64)
  (local $colour i32)

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $i) (i32.const 27)))

      (br_if $done
        (i32.ge_u
          (i32.load (i32.const 16))
          (i32.load (i32.const 20))))

      (local.set $x
        (f64.convert_i32_s
          (i32.sub
            (i32.rem_u (local.get $i) (i32.const 3))
            (i32.const 1))))

      (local.set $y
        (f64.convert_i32_s
          (i32.sub
            (i32.rem_u
              (i32.div_u (local.get $i) (i32.const 3))
              (i32.const 3))
            (i32.const 1))))

      (local.set $z
        (f64.convert_i32_s
          (i32.sub
            (i32.div_u (local.get $i) (i32.const 9))
            (i32.const 1))))

      (local.set $colour
        (select
          (i32.load offset=40 (global.get $STYLE))
          (i32.or
            (i32.and
              (i32.load offset=32 (global.get $STYLE))
              (i32.const 0x00FFFFFF))
            (i32.const 0x30000000))
          (i32.eq (local.get $i) (i32.const 13))))

      (drop
        (call $box
          (local.get $x)
          (local.get $y)
          (local.get $z)
          (f64.const 1)
          (local.get $colour)))

      (local.set $i
        (i32.add (local.get $i) (i32.const 1)))

      (br $again)))

  (drop
    (call $box
      (f64.const 0)
      (f64.const 0)
      (f64.const 0)
      (f64.const 3)
      (i32.load offset=32 (global.get $STYLE))))

  (drop
    (call $box
      (f64.const 0)
      (f64.const 0)
      (f64.const 0)
      (f64.const 9)
      (i32.or
        (i32.and
          (i32.load offset=32 (global.get $STYLE))
          (i32.const 0x00FFFFFF))
        (i32.const 0x18000000)))))

;; mode bit 0: two backbone loops
;; mode bit 1: scheduled contact spheres
;; mode bit 2: nested child boxes
;;
;; Caller must supply canonical backbone points if modes 1 or 2 are used.
;; Each contact is emitted only when the actual demoted backbone points
;; coincide. This is a rendering predicate, not a physics predicate.

(func (export "rs_scene_marks")
      (param $cap i32)
      (param $mode i32)
      (result i32)

  (local $i i32)
  (local $h i32)
  (local $a i32)
  (local $b i32)

  (call $marks_begin (local.get $cap))

  (if (i32.ne
        (i32.load offset=44 (global.get $STYLE))
        (i32.const 1))
    (then (return (i32.const -1))))

  (if (i32.and (local.get $mode) (i32.const 1))
    (then
      (call $loop_marks (i32.const 0))
      (call $loop_marks (i32.const 1))))

  (if (i32.and (local.get $mode) (i32.const 2))
    (then
      (block $done
        (loop $again
          (br_if $done
            (i32.ge_u (local.get $i) (i32.const 6)))

          (local.set $h
            (i32.load
              (i32.add
                (global.get $HITS)
                (i32.shl (local.get $i) (i32.const 4)))))

          (local.set $a
            (call $point (i32.const 0) (local.get $h)))

          (local.set $b
            (call $point (i32.const 1) (local.get $h)))

          (if (call $same_point32 (local.get $a) (local.get $b))
            (then
              (drop
                (call $sphere
                  (f64.load (local.get $a))
                  (f64.load offset=8 (local.get $a))
                  (f64.load offset=16 (local.get $a))
                  (f64.const 0.026)
                  (i32.load offset=36 (global.get $STYLE))))))

          (local.set $i
            (i32.add (local.get $i) (i32.const 1)))

          (br $again)))))

  (if (i32.and (local.get $mode) (i32.const 4))
    (then (call $tier_marks)))

  (call $marks_end))
```

### Acuity policy

For ordinary nondegenerate backbone inputs, the reduced-detail path has the following exact upper counts:

| Representation | Records |
|---|---:|
| Two 15-segment backbone loops | 30 |
| Six shared contact spheres | 6 |
| 27 child boxes | 27 |
| Parent boundary | 1 |
| Tier preview | 1 |
| **Combined** | **65** |

This leaves 1,983 records for finer detail under the 2,048-record cap.

A production hierarchical renderer should use semantic admission priorities:

```text
priority 0: selected active object
priority 1: actual scheduled contacts
priority 2: parent and retained child boundaries
priority 3: remaining visible child representatives
priority 4: RGB strand subdivisions
priority 5: labels, auxiliary guides and decorative detail
```

The provided reduced scene emitter uses its explicit emission order and a hard cap. It is not yet an importance-sorted renderer.

### Why visual scaling must be independent of physics

At the supplied full-detail joined count:

\[
27\cdot950=25,650
\]

records, requiring

\[
25,650\cdot52=1,333,800\text{ bytes}.
\]

For 729 such objects:

\[
729\cdot950=692,550
\]

records, requiring

\[
36,012,600\text{ bytes}.
\]

That is not a viable 2,048-mark rendering policy.

By contrast, one selected full-detail joined encounter and one simplified representative for each of the other 728 walkers requires only:

\[
950+728=1678
\]

records, leaving 370 for block boundaries, transport links and selection indicators.

**The physics continues to process all walkers. The acuity budget limits only the drawing.**

---

# 6. `build_relational_simd.sh`

```bash
#!/usr/bin/env bash
#
# Build the standalone CIRISHolon relational SIMD kernel.
#
# Usage:
#   ./build_relational_simd.sh
#   ./build_relational_simd.sh src_relational_simd out.wasm
#
# No relaxed SIMD.
# No bulk memory.
# No threads.
# No reference types.
# No host imports.
#
set -euo pipefail

export LC_ALL=C

abs() {
    realpath -m -- "$1"
}

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

SRC="$(abs "${1:-$HERE/src_relational_simd}")"
OUT="$(abs "${2:-$HERE/kernel_relational_simd.wasm}")"

cd "$HERE"

if [[ ! -d "$SRC" ]]; then
    echo "build_relational_simd.sh: no fragment directory: $SRC" >&2
    exit 2
fi

command -v wasm-tools >/dev/null || {
    echo "build_relational_simd.sh: wasm-tools not found" >&2
    exit 2
}

mkdir -p build "$(dirname "$OUT")"

WAT="build/$(basename "$OUT" .wasm).wat"
PRINT="build/$(basename "$OUT" .wasm).printed.wat"

frags=(
    "$SRC/00_memory_simd.wat"
    "$SRC/20_encounter_simd.wat"
    "$SRC/50_marks_simd.wat"
)

for f in "${frags[@]}"; do
    if [[ ! -f "$f" ]]; then
        echo "build_relational_simd.sh: missing fragment: $f" >&2
        exit 2
    fi
done

{
    printf '(module\n'

    for f in "${frags[@]}"; do
        cat "$f"
        printf '\n'
    done

    printf ')\n'
} > "$WAT"

wasm-tools parse "$WAT" -o "$OUT"

wasm-tools validate \
    --features=-relaxed-simd,-bulk-memory,-threads,-reference-types \
    "$OUT"

wasm-tools print "$OUT" > "$PRINT"

imports="$(grep -c '(import' "$PRINT" || true)"

if [[ "$imports" != 0 ]]; then
    echo "FAIL: nonzero import count: $imports" >&2
    exit 1
fi

if ! grep -q 'f64x2\.mul' "$PRINT"; then
    echo "FAIL: vector physics missing" >&2
    exit 1
fi

if ! grep -q 'f32x4\.demote_f64x2_zero' "$PRINT"; then
    echo "FAIL: vector mark conversion missing" >&2
    exit 1
fi

if grep -Eq \
    'memory\.copy|memory\.fill|memory\.init|data\.drop|relaxed_|atomic\.' \
    "$PRINT"
then
    echo "FAIL: forbidden instruction" >&2
    exit 1
fi

size="$(wc -c < "$OUT")"
digest="$(sha256sum "$OUT" | cut -d' ' -f1)"

printf 'kernel=relational_simd\n'
printf 'size_bytes=%s\n' "$size"
printf 'imports=%s\n' "$imports"
printf 'pages=4\n'
printf 'nmax=729\n'
printf 'mark_stride=52\n'
printf 'max_marks=2048\n'
printf 'sha256=%s\n' "$digest"

wasm-tools --version
```

Build invocation:

```bash
cd engine/kernel

chmod +x build_relational_simd.sh

./build_relational_simd.sh
```

There is no `memory.grow`, no `memory.copy`, no `memory.fill`, no SIMD relaxation, no host trigonometry and no imported memory.

For reproducible binary digests, pin the `wasm-tools` version in the repository as well as the source fragments.

---

# 7. Gate and plant specification

## G-RS1 — Scalar equivalence and local exchange

### G-RS1a: integer geometry

For both schedules, compare all 192 cube bytes and all 96 contact bytes against scalar `35_encounter.wat`.

Use:

```text
N             = 2
origins       = (0,0,0), (0,0,0)
pair          = A, B
phase         = Encounter
join          = 1
completed hop = 0..15
```

Require:

```text
cube[0]  = (0,0,0)
cube[5]  = (2,2,2)
cube[10] = (4,4,4)
cube[15] = (6,6,6)
```

After each physical SIMD hop:

```text
X[0] == f64(cube[h].x)
X[1] == f64(cube[h].x)

Y[0] == f64(cube[h].y)
Y[1] == f64(cube[h].y)

Z[0] == f64(cube[h].z)
Z[1] == f64(cube[h].z)
```

For forward geometry, this is exact integer-valued binary64 equality.

### G-RS1b: scheduler and kept turn

Evaluate both schedules for all four scalar phases.

Test:

```text
-0.0
0.0
next_down(h)
h
next_up(h)
15.0
16.0
```

For all integer \(h=1,\ldots,15\).

Require the `rs_prefix_pulses` result to equal the scalar pure-state result.

Require:

```text
CONTACT_TURN bits = 0x3FC0C152382D7365
six-turn bits     = 0x3FE921FB54442D18
```

The scalar phase rule remains independent of the `join` parameter.

The physical event counter is separate. A scheduled pulse may exist without a spatial encounter.

### G-RS1c: exchange arithmetic

The scalar `35_encounter.wat` supplied in the question has no complex exchange implementation. Therefore it cannot certify exchange amplitudes.

Use an independent scalar referee:

```rust
fn exchange(
    ar: f64, ai: f64,
    br: f64, bi: f64,
) -> (f64, f64, f64, f64) {
    let c = 0.9914448613738104_f64;
    let s = 0.13052619222005157_f64;

    let nar = (c * ar) + (s * bi);
    let nai = (c * ai) - (s * br);

    let nbr = (c * br) + (s * ai);
    let nbi = (c * bi) - (s * ar);

    (nar, nai, nbr, nbi)
}
```

Compile without contraction or fast-math.

Compare every component using `to_bits()` after each accepted event, not merely at the final beat.

Fixtures:

```text
A = (1,0), B = (0,0)
A = (0,1), B = (0,0)
A = (1,0), B = (0,1)
A = (-0,1), B = (+0,-1)
A = (0.125,-0.375), B = (0.625,0.875)
```

Run each fixture in all three classes.

Expected event count:

```text
joined and coincident: 6
one half-cell apart:   0
```

### Plants

| ID | Mutation | Required failure |
|---|---|---|
| P-RS1a | Middle hop length `2 → 1` | Cube mismatch |
| P-RS1b | Swap schedule masks | Contact mismatch |
| P-RS1c | Wrap final physical coordinate | Final displacement mismatch |
| P-RS1d | Use updated real when calculating imaginary | First differing exchange component |
| P-RS1e | Remove lane swap | Cross-walker amplitude mismatch |
| P-RS1f | Reverse imaginary sign | Exchange mismatch |
| P-RS1g | Count events without coincidence | Separated fixture |
| P-RS1h | Replace the kept-turn multiplication by recurrent addition | Turn-bit fixture where the arithmetic differs |
| P-RS1i | Suppress copy 2 update | Copy-specific mismatch |

---

## G-RS2 — Many-body locality, deterministic ordering and tail safety

### Population fixtures

Run:

```text
N = 1, 2, 3, 26, 27, 28, 54, 728, 729
```

For every population, construct:

1. All distinct origins.
2. Adjacent indexed coincident pairs.
3. Non-adjacent indexed coincident pairs.
4. Triple occupancy.
5. One fully coincident bucket.
6. Distinct positions deliberately chosen to collide in the hash.

For each fixture, construct the scalar candidate set by exhaustive pair comparison:

```text
for a = N-1 down to 0:
    for b = a-1 down to 0:
        if xyz[a] == xyz[b]:
            scalar_exchange(a,b)
```

Because linked-list insertion is in increasing identity order, the SIMD implementation must produce the same accepted ordered pair sequence.

Require:

\[
E=6\sum_k\binom{b_k}{2}.
\]

### Mandatory exact event fixtures

| N | Occupancy | Accepted events |
|---:|---|---:|
| 1 | Singleton | 0 |
| 2 | One pair | 6 |
| 3 | One triple | 18 |
| 27 | 13 pairs + singleton | 78 |
| 27 | Nine triples | 162 |
| 27 | All together | 2,106 |
| 729 | 364 pairs + singleton | 2,184 |
| 729 | 27 groups of 27 | 56,862 |
| 729 | All together | 1,592,136 |

### Odd-tail poison test

For \(N=27\) and \(N=729\):

1. Overwrite the spare amplitude lane with a large finite distinctive value.
2. Run `rs_begin`, the 15 steps, and `rs_reduce`.
3. Repeat with a different spare-lane value.
4. Compare all active amplitudes, event counts and reduction nodes.

The active results must be bit-identical.

The unused position lane is allowed to advance because travel works on complete vectors. It must never enter the bucket list.

### Plants

| ID | Mutation | Required failure |
|---|---|---|
| P-RS2a | Insert padded walker into bucket chain | Tail contamination |
| P-RS2b | Accept hash equality as spatial equality | Hash-collision fixture |
| P-RS2c | Visit `(a,b)` and `(b,a)` | Double event count |
| P-RS2d | Reverse triple update ordering | Triple amplitude mismatch |
| P-RS2e | Skip non-adjacent pair gather | Arbitrary identity fixture |
| P-RS2f | Reuse previous beat's bucket partition after origin change | Locality failure |
| P-RS2g | Test X and Y but omit Z | Z-separated fixture |
| P-RS2h | Apply scattering at all 15 hops | Event-count mismatch |

---

## G-RS3 — Conservation, closure witness and polar transport

This gate must distinguish three different statements.

### G-RS3a: conservation

For each class independently:

\[
W_{\rm before}=\sum_i|\psi_i|^2,
\qquad
W_{\rm after}=\sum_i|\psi'_i|^2.
\]

Require:

1. Exact byte agreement against an independent scalar implementation using the same arithmetic ordering.
2. A separate floating-point conservation check.

A suitable initial acceptance policy is

\[
|W_{\rm after}-W_{\rm before}|
\le
64u(E+N+1)\max(1,W_{\rm before}),
\]

where

\[
u=2^{-53}.
\]

This is a proposed test tolerance, not a proved tight forward-error theorem. Tighten it using the scalar referee and measured worst-case fixtures.

For every complete block require:

\[
W_{\rm fine}\approx |a|^2+W_Q.
\]

Do not require discarded norm to be exactly positive in binary64. A mathematically zero residual can round slightly negative.

### G-RS3b: 27-to-1 reduction fixtures

**Uniform fixture**

\[
\psi_i=1.
\]

Expected in real arithmetic:

\[
a=\sqrt{27},\quad
W=27,\quad
W_Q=0.
\]

**Single-site fixture**

\[
\psi=e_0.
\]

Expected:

\[
a=\frac1{\sqrt{27}},
\quad W=1,
\quad W_Q=\frac{26}{27}.
\]

**Pure hidden fixture**

\[
q=\frac{e_0-e_1}{\sqrt2}.
\]

Expected:

\[
Pq=0,\quad
W=1,\quad
W_Q=1.
\]

Repeat the corresponding tests at tier 2 and require all 28 reduction records.

### G-RS3c: explicit nonzero closure witness

The conditional theorem in the supplied scene is:

\[
PQ=0,\qquad PTQ\ne0
\implies
P\text{ is not predictively closed}.
\]

The proposed exchange realization admits an especially simple test.

Use 27 walkers with only walkers 0 and 2 coincident. All other walkers occupy distinct origins.

Initialize the hidden vector

\[
q=\frac{e_0-e_1}{\sqrt2}.
\]

Then \(Pq=0\).

Apply six contacts to pair \((0,2)\):

\[
T=U_{02}^6.
\]

In exact arithmetic:

\[
Tq=
\frac1{\sqrt2}
\left(
\cos(\pi/4)e_0-e_1
-i\sin(\pi/4)e_2
\right).
\]

Therefore:

\[
X^\dagger Tq
=
\frac{e^{-i\pi/4}-1}{\sqrt{54}}.
\]

Its squared magnitude is

\[
\boxed{
\|PTQq\|^2=\frac{2-\sqrt2}{54}>0
}
\]

or approximately \(0.010848\).

This is a concrete nonzero witness for the proposed exchange model.

It is particularly useful because it does not depend on a tiny numerical threshold. A gate can require, conservatively:

\[
0.0108<\|PTQq\|^2<0.0109.
\]

Then compare the actual binary64 output to the scalar implementation.

**This proves nonclosure for this specified model and fixture—not for an unspecified physical CIRISHolon two-walker transfer operator.**

Also note the counterexample: if all walkers are distinct, \(T=I\), and consequently \(PTQ=0\) for this amplitude-space projection.

The witness depends on the dynamics.

### G-RS3d: polar link

Inject a normalized uniform source block and propagate the probe.

For each target block:

\[
M_{yx}=X_y^\dagger U X_x.
\]

For nonsingular scalar \(M\):

\[
L_{yx}=\frac{M_{yx}}{|M_{yx}|}.
\]

Require:

\[
|L_{yx}|^2\approx1.
\]

For singular \(M=0\), require the explicit zero sentinel.

Independently test the covariance equation under scalar phase changes:

\[
X_x\mapsto X_xg_x,
\qquad
X_y\mapsto X_yg_y.
\]

Then:

\[
M'_{yx}=\overline{g_y}M_{yx}g_x,
\]

\[
L'_{yx}=\overline{g_y}L_{yx}g_x.
\]

A complete projected block operator for 27 source blocks requires 27 independent probe columns, using identical initial physical conditions for each propagation.

The supplied implementation computes one selected source column per `rs_beat`, not a full \(27\times27\) matrix simultaneously.

### Plants

| ID | Mutation | Required failure |
|---|---|---|
| P-RS3a | Divide retained amplitude by 27 instead of \(\sqrt{27}\) | Uniform fixture |
| P-RS3b | Omit child 26 | Single-site child-26 fixture |
| P-RS3c | Drop first-tier residual in root norm | Tier-2 conservation |
| P-RS3d | Reset residual to zero | Hidden-vector fixture |
| P-RS3e | Scatter walkers 0 and 1 rather than 0 and 2 | Nonclosure witness |
| P-RS3f | Remove transport probe propagation | Cross-block projected matrix |
| P-RS3g | Normalize \(M\) by \(|M|^2\) | Link-unitarity failure |
| P-RS3h | Replace singular link with identity | Singular-link fixture |
| P-RS3i | Conjugate source instead of target gauge | Covariance failure |
| P-RS3j | Suppress one copy class | Class conservation mismatch |

### Physical gate still staked

The following cannot be promoted to proved by passing the exchange demonstration:

```text
Physical G_AB identification
Physical joint wavefunction evolution
Physical nonzero PTQ witness
Physical transfer between the three classes
Scalar commutant
Noncommuting physical reductions
Nonzero CP determinant
Full non-Abelian polar transport
```

In particular, the proposed scattering operator is class-diagonal. It cannot establish nontrivial transfer between copy classes.

---

## G-RS4 — Packed marks, acuity and deterministic execution

### G-RS4a: exact record layout

Use a Rust packing referee or the supplied scalar `$ld_eput52` primitive.

For each admitted mark compare:

```text
bytes  0..11   pos
bytes 12..23   size
bytes 24..35   aux
bytes 36..39   angle
bytes 40..43   RGBA
bytes 44..47   tag
byte  48       kind
byte  49       detail
byte  50       flags
byte  51       variant
```

Test all five kinds using their actual repository discriminants.

Fixtures must deliberately include:

```text
nonzero angle
nonzero detail
nonzero tag
nonzero flags
nonzero variant
negative zero
distinct RGBA bytes
f64 values rounding to identical f32 endpoints
```

### G-RS4b: staged boundaries

Test record counts:

```text
0
1
2
3
4
5
7
8
15
16
17
27
30
36
65
729
2045
2046
2047
2048
2049
```

Before every test dirty the destination buffer.

After `rs_marks_end`:

\[
\text{mark\_count}=\min(M,\text{cap},2048)
\]

for the generic admission sequence.

Compare all admitted bytes and verify that bytes immediately following the final record have not changed.

### G-RS4c: acuity independence

Run the same physical state with rendering caps:

```text
0, 1, 27, 65, 512, 1024, 2048
```

Require byte-identical:

```text
X, Y, Z active coordinates
all six physical amplitude planes
probe planes
event count
kept turn
all reduction nodes
```

Only drawing state may change.

### G-RS4d: deterministic execution

Run identical finite input images on multiple fixed-width SIMD runtimes.

Compare:

```text
active SOA bytes
integer cube bytes
contact bytes
node bytes
admitted mark bytes
```

Strict SIMD excludes relaxed fused arithmetic, but the WebAssembly specification still permits nondeterministic NaN payload choices in some floating-point operations. The finite-input contract, bounded amplitudes, controlled singular polar branch and finite renderer coefficients are therefore essential to bit determinism.

Do not describe unrestricted arbitrary-NaN execution as universally bit-identical merely because relaxed SIMD is disabled.

### Plants

| ID | Mutation | Required failure |
|---|---|---|
| P-RS4a | Write 64-byte record stride | Second record mismatch |
| P-RS4b | Omit metadata word | Dirty-buffer failure |
| P-RS4c | Swap `detail` and `flags` | Metadata mismatch |
| P-RS4d | Use three-record rather than four-record flush alignment | Batch boundary mismatch |
| P-RS4e | Flush 208 bytes for a partial batch | Post-buffer sentinel corruption |
| P-RS4f | Compare original `f64` rod endpoints | Demoted-degeneracy fixture |
| P-RS4g | Ignore acuity cap | Over-admission |
| P-RS4h | Reduce walker count according to visual cap | Physics-state mismatch |
| P-RS4i | Reverse RGBA byte order | Colour mismatch |
| P-RS4j | Permit a NaN-valued style coefficient | Input-domain rejection gate |

---

# 8. What the scaling result establishes

## 8.1 Batched walker scaling

The implementation represents 729 walkers, each with three complex physical class amplitudes, plus an instrumented transport probe.

Its principal numerical cost is

\[
\boxed{
15\left\lceil N/2\right\rceil
+
24E
+
196\left\lfloor N/27\right\rfloor
+
115\,\mathbf1_{N=729}
+
3K
}
\]

vector floating-point arithmetic instructions per full beat, where:

- \(E\) is the accepted encounter-event count;
- \(K\) is the number of nonsingular polar normalizations;
- hash comparisons, scalar reductions, memory operations, shuffles and drawing are counted separately.

With bounded local occupancy, the architecture scales linearly.

## 8.2 Full many-body quantum scaling

A general entangled state cannot be represented by three independent complex amplitudes per walker.

Even if each walker had only two internal states and no spatial wavefunction, a completely general pure state requires

\[
2^N
\]

complex amplitudes.

At sixteen bytes per complex binary64 amplitude:

| Walkers | General state dimension | Storage |
|---:|---:|---:|
| 2 | 4 | 64 bytes |
| 10 | 1,024 | 16 KiB |
| 20 | 1,048,576 | 16 MiB |
| 27 | 134,217,728 | 2 GiB |
| 30 | 1,073,741,824 | 16 GiB |
| 729 | \(2^{729}\) | \(2^{733}\) bytes |

Fixed-width SIMD does not remove exponential state-space growth.

For actual entangled many-body encounters, the next architecture would require a specified compressed representation, such as block-local correlation tensors, bounded-rank tensor networks, or a retained invariant correlation hull with controlled truncation error.

That representation must preserve the information responsible for the \(PTQ\ne0\) witness.

---

# 9. Recommendation to the research lead

Use the following progression:

```text
RS-1     Two coincident walkers
         Exact scalar schedule and SIMD exchange referee

RS-2     Twenty-seven walkers
         Three copy channels
         Deterministic local buckets
         One 27-to-1 projection
         Explicit hidden-sector witness

RS-3     Seven hundred twenty-nine walkers
         Twenty-seven child projections
         One root projection
         Projected rank-one transport columns

RS-4     Retained correlation-hull dynamics
         Physical generator and class-transfer specification
         Controlled coarse closure
         Non-Abelian gauge transport
```

The central engineering result is that **729 walkers are not a SIMD-width problem**. Their padded eleven-plane state occupies 64,240 active bytes. A full tier-2 projection requires only 28 reduction nodes. The 15-hop travel requires 5,475 vector additions.

The real computational and mathematical questions are:

1. How many walkers occupy each local encounter bucket?
2. Which joint generator acts when more than two walkers coincide?
3. Which correlations must survive the 27-to-1 projection?
4. Which basis matrices define the physical transport link?

Those four decisions determine whether the next tier is merely a larger batched simulation or a genuinely predictive relational closure kernel.
