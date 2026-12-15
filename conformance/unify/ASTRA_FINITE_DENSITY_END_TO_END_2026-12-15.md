# Astra Audit: Kernel Optimization, Debts 1–4, and Complete End-to-End Proof Architecture (2026-12-15)

# CIRISHolon RCA — mathematical, computational and formalization audit

**Reference state: 2026-12-15, as supplied.**

## Executive verdict

The relational reformulation is a substantive architectural improvement. In particular, it replaces the externally imposed one-body reader with a framework in which retained physical degrees of freedom can arise from invariant correlation subspaces of joint evolution. The closure obstruction, cyclic-hull construction, transport covariance and CP non-obstruction are useful mathematical results.

The next step, however, is **not simply a larger finite-density run of the current WAT kernel**.

There are three discrepancies between the supplied implementation and the claimed physical instrument that must be resolved first:

1. **The supplied WAT implements rigid common translation, not relative walker propagation.** Its encounter graph is constant throughout the evolution.
2. **The supplied WAT does not implement the spin-dependent, charge-dependent two-body Floquet operator used by EFFECTIVE-CONE-1/2.** The two instruments implement different mathematical maps.
3. **The supplied WAT does not mix its three copy channels.** Its encounter operator acts identically and independently on each channel. Increasing the population cannot remove this obstruction.

There are also two numerical record discrepancies requiring correction:

- The charged \(L=6\) cone differs between EFFECTIVE-CONE-1 Amendment 2 and EFFECTIVE-CONE-2.
- The baryogenesis gate reports a charge difference twice that implied by its stated branching probabilities.

These are not objections to the relational research program. They are precise specifications of what the next implementation and experiments must establish.

| Question | Audit verdict |
|---|---|
| Can the existing kernel be optimized substantially? | **Yes.** Its existing dynamics admit an especially strong optimization using a static encounter partition and lazy translation. |
| Can that optimized kernel establish finite-density many-body physics as currently written? | **No.** A new physical evolution operator is necessary. |
| Does finite density fully pay Debt 1? | **No.** It addresses one possible dilution mechanism, not physical branch identification or universal limiting speed. |
| Does the existing CP witness establish dynamical CP violation? | **No.** It establishes algebraic non-obstruction. |
| Does the gauge-link theorem establish a propagating gauge field? | **No.** It establishes covariance of supplied transport data. |
| Does the three-channel gate derive \(\eta_B\)? | **No.** It demonstrates a possible charge-weighted source and contains a normalization discrepancy. |
| Do Debts 1–4 exhaust the scorecard? | **No.** There are six explicitly partial rows and further conditional claims inside rows marked derived. |
| Is 15/18 a verified end-to-end mathematical score? | **No.** It is the project's stated score under its own accounting convention. |

I distinguish below between **proved structural mathematics**, **reported numerical evidence**, **proposed theorems**, and **missing physical dynamics**. The code blueprints are source-level proposals, not benchmarked or compiled patches.

---

# 1. Optimizing the SIMD relational kernel

## 1.1 First correct the finite-density population sequence

Your proposed density is

\[
\rho=\frac{27}{6^3}=\frac18.
\]

Therefore the consistent sequence is

\[
\boxed{N(L)=\frac{L^3}{8}=\left(\frac L2\right)^3.}
\]

| \(L\) | \(V=L^3\) | \(N\) | \(\rho\) | Number of 27-walker blocks |
|---:|---:|---:|---:|---:|
| 6 | 216 | 27 | \(1/8\) | 1 |
| 12 | 1,728 | 216 | \(1/8\) | 8 |
| 18 | 5,832 | 729 | \(1/8\) | 27 |
| 24 | 13,824 | 1,728 | \(1/8\) | 64 |
| 30 | 27,000 | 3,375 | \(1/8\) | 125 |
| 36 | 46,656 | 5,832 | \(1/8\) | 216 |

The fourth requested population requires \(L=24\), not \(L=18\).

Using \(N=1728\) on \(L=18\) would give \(\rho=8/27\), changing the physical experiment.

The even-volume sequence \(L=6m\) is particularly convenient because it preserves:

- the \(\pi\)-corners of the periodic momentum grid;
- divisibility by three;
- an integral number of 27-walker blocks;
- the same nominal density.

It does not, by itself, establish that the 27-walker grouping represents spatial coarse-graining. That requires a separate construction.

---

## 1.2 The most important result of the kernel audit: an exact dynamical obstruction

### Theorem 1 — rigid-translation obstruction

Inspect `$travel`:

```wat
(f64x2.add
  (v128.load align=16 (local.get $p))
  (local.get $d))
```

The value `$d` is determined by the hop code. It does not depend on walker identity, amplitude, copy class, spin, momentum or encounter history.

Consequently, throughout the exact-integer operating range, every walker obeys

\[
x_i(h+1)=x_i(h)+d_h.
\]

Inductively,

\[
x_i(h)=x_i(0)+D_h,
\qquad
D_h=\sum_{j<h}d_j.
\]

Subtract two trajectories:

\[
\boxed{x_i(h)-x_j(h)=x_i(0)-x_j(0).}
\]

Thus

\[
x_i(h)=x_j(h)
\iff
x_i(0)=x_j(0).
\]

The same statement holds under periodic reduction modulo \(L\), if periodicity is added.

Define the encounter graph

\[
G_h=(\{1,\ldots,N\},E_h),
\qquad
E_h=\{\{i,j\}:x_i(h)=x_j(h)\}.
\]

Then

\[
\boxed{G_h=G_0\quad\text{for every hop and every beat}.}
\]

This is an exact mathematical property of the supplied dynamics.

### Consequences

For \(N>2\), `$init` places walkers at distinct coordinates according to their base-nine indices. Within the existing \(N\le729\) population limit, the coordinates are distinct.

Therefore, without external origin modification,

\[
\boxed{\texttt{rs\_events()}=0}
\]

after every beat for every default initialization with \(3\le N\le729\).

For externally supplied coincident origins:

- initially coincident walkers remain coincident forever;
- initially separated walkers never meet;
- the same pairs interact at all six scheduled pulses;
- there is no dynamically generated collision network.

This also explains why building buckets only in `$begin`, rather than at each encounter pulse, is valid for the current implementation. The partition into coincident origins never changes.

It would become incorrect immediately after introducing genuine relative propagation unless the encounter index were updated.

---

### Theorem 2 — copy-channel factorization obstruction

Let

\[
\psi_i^{(c)}=R_c(i)+iI_c(i),
\qquad c=0,1,2.
\]

The exchange implemented by `$rotate` is

\[
\begin{pmatrix}
\psi_a'\\
\psi_b'
\end{pmatrix}
=
\begin{pmatrix}
\cos\theta & -i\sin\theta\\
-i\sin\theta & \cos\theta
\end{pmatrix}
\begin{pmatrix}
\psi_a\\
\psi_b
\end{pmatrix}.
\]

Equivalently,

\[
U_{ab}(\theta)=e^{-i\theta X_{ab}},
\]

where

\[
X_{ab}=|a\rangle\langle b|+|b\rangle\langle a|
\]

on the affected walker subspace, extended by identity on the unaffected walkers.

The kernel calls the same rotation independently on:

```wat
$R0
$R1
$R2
$PR
```

Consequently, on the three physical copy channels,

\[
\boxed{U_{\text{WAT}}=U_{\text{walker}}\otimes I_3.}
\]

In particular,

\[
[U_{\text{WAT}},I_N\otimes A]=0
\qquad
\forall A\in M_3(\mathbb C).
\]

The full copy algebra lies in the commutant.

If the physical source and readout treat the three copy channels identically, their return matrices are proportional to \(I_3\). Distinct physical copy mixing cannot be generated by this operator.

This is stronger than saying the present kernel has not yet detected CP violation:

> **The currently supplied channel dynamics cannot dynamically break copy degeneracy or generate a nontrivial three-copy CP invariant from copy-blind preparations and reductions. This remains true at every density and every population.**

One must introduce a microscopically justified interaction or propagation structure that acts nontrivially on the copy representation.

---

### Theorem 3 — `PAIR_A` and `PAIR_B` have identical beat-end amplitude evolution in the supplied WAT

Let \(C\) denote the ordered product of encounter rotations for the static coincidence graph.

The travel operation changes coordinates but leaves amplitudes unchanged. The coincidence graph remains fixed, and the encounter traversal induces the same ordering of actual coincident pairs.

Both schedules contain six pulses.

Therefore,

\[
\boxed{
U^{\text{WAT}}_{\mathrm{PAIR\_A}}
=C^6
=
U^{\text{WAT}}_{\mathrm{PAIR\_B}}.
}
\]

This applies to beat-end channel and transport-probe amplitudes. Geometry records and intermediate pulse timing differ, but the completed amplitude evolution does not.

This fact is decisive when interpreting the reported cone experiments:

- EFFECTIVE-CONE-1 distinguishes `PAIR_A` from `PAIR_B`.
- The supplied WAT cannot distinguish them dynamically at beat end.

Hence the cone results cannot be measurements of the supplied WAT operator alone.

The reported bit-exact quarter-turn agreement is a **schedule and scalar-angle conformance test**, not a proof of operator equivalence.

---

## 1.3 The current WAT and the cone solver implement different Hilbert spaces

The supplied two-walker Floquet experiment uses a relative-coordinate state space of dimension

\[
\dim\mathcal H_2(K)=4L^3.
\]

At \(L=6\),

\[
\dim\mathcal H_2(K)=864.
\]

Its local interaction is reported as

\[
G_{\mathrm{loc}}
=
P_{\mathrm{singlet}}
+
Q_w(A_n\otimes A_n).
\]

The supplied WAT has, for two walkers:

- two classical position triples;
- three complex scalar amplitudes per walker;
- one additional complex transport-probe amplitude per walker.

Its physical amplitude space has dimension \(3N=6\) for \(N=2\), before the separate probe.

It does not contain:

- a relative-coordinate wavefunction on \(L^3\);
- the tensor-product two-spin space;
- a singlet projector;
- a triplet sector;
- the supplied charge-dependent encounter generator;
- momentum-dependent conditional propagation;
- a total momentum \(K\);
- a twisted boundary condition;
- a periodic volume parameter \(L\).

No data-layout optimization changes these mathematical facts.

The most important engineering separation is therefore:

```text
kernel_relational_simd.wasm
    Existing trajectory/exchange/visualization instrument.

kernel_floquet2_simd.wasm
    Exact two-body Floquet reference instrument.

kernel_relational_fd_simd.wasm
    Explicitly specified finite-density physical instrument.
```

The first should remain a conformance and visualization instrument. The second should establish exact agreement with the existing dense and secular solvers. The third must have a documented mathematical relation to the second.

---

# 1.4 Exact bottlenecks in `00_memory_simd.wat`

## A. The current memory layout cannot represent the requested fourth population

Current declaration:

```wat
(memory (export "memory") 4 4)
```

This fixes memory at

\[
4\cdot65536=262144\text{ bytes}.
\]

The amplitude and coordinate planes have stride

\[
\texttt{PLANE}=0x1800=6144\text{ bytes}.
\]

Each plane contains

\[
6144/8=768
\]

binary64 entries.

The advertised population limit is 729, leaving 39 padding entries.

Increasing only `$NMAX` to 1728 would corrupt adjacent arrays.

Other independent limits include:

| Region | Current capacity | Required at \(N=1728\) |
|---|---:|---:|
| Individual f64 plane | 768 | 1,728 |
| `$NEXT` | 1,024 indices | 1,728 |
| Hash heads | 1,024 buckets | Up to 13,824 direct cells |
| Existing cleared node region | 28 nodes | At least 64 first-tier nodes |
| Root reduction | Exactly 27 blocks | 64 blocks require different handling |

`$reduce` contains:

```wat
(if (i32.eq (local.get $count) (i32.const 27))
```

It supports exactly one specific second-tier population. It does not construct a general hierarchy for 64 first-tier blocks.

The minimum storage for the existing eleven f64 planes at \(N=1728\) is

\[
11\cdot1728\cdot8=152064\text{ bytes}.
\]

This excludes the cell index, geometry, nodes, observable accumulators and rendering records.

---

## B. Recommended minimally invasive memory expansion

For the existing trajectory kernel, preserve the externally exposed geometry and marks addresses and move the population-dependent arrays above the old memory range.

A conservative layout is:

```wat
(memory (export "memory") 8 8)

(global $NMAX  i32 (i32.const 1728))
(global $VMAX  i32 (i32.const 864))
(global $MAXM  i32 (i32.const 2048))

;; One plane = 1728 * 8 bytes.
(global $PLANE i32 (i32.const 0x3600))
(global $CHAN  i32 (i32.const 0x6C00))

(global $X     i32 (i32.const 0x40000))
(global $Y     i32 (i32.const 0x43600))
(global $Z     i32 (i32.const 0x46C00))

(global $R0    i32 (i32.const 0x4A200))
(global $I0    i32 (i32.const 0x4D800))
(global $R1    i32 (i32.const 0x50E00))
(global $I1    i32 (i32.const 0x54400))
(global $R2    i32 (i32.const 0x57A00))
(global $I2    i32 (i32.const 0x5B000))

(global $PR    i32 (i32.const 0x5E600))
(global $PI    i32 (i32.const 0x61C00))

(global $NEXT  i32 (i32.const 0x66000))
(global $NODE  i32 (i32.const 0x68000))

;; 64 first-tier nodes, plus room for auxiliary reductions.
(global $CELL  i32 (i32.const 0x70000))
```

For \(L_{\max}=24\), the last direct cell head ends at

\[
0x70000+4(24^3)=0x7D800,
\]

within the eight-page limit \(0x80000\).

This patch also requires replacing all hardcoded population-dependent clear lengths, especially:

```wat
0x14E00
0x3000
3584
```

with expressions derived from the new layout.

In particular, `$prepare_probe` must clear

```wat
(call $zero16
  (global.get $PR)
  (global.get $CHAN))
```

rather than the old `0x3000`.

The new initialization must explicitly clear the relocated amplitude and coordinate regions.

This layout is sufficient for the original scalar-amplitude instrument, not for a full many-body quantum state.

---

## C. The current coordinate representation is unnecessarily expensive

Coordinates originate as signed integers and move by integer increments.

Using three f64 planes:

- doubles the bandwidth relative to i32;
- permits two coordinates per SIMD register instead of four;
- requires bitwise hashing of floating-point encodings;
- does not provide periodicity.

For a physical lattice experiment, use canonical integer coordinates:

\[
x_i,y_i,z_i\in\{0,\ldots,L-1\}.
\]

If the hop displacements are integer half-cell units while \(L\) counts full cells, use a doubled coordinate lattice and a fully specified parity-aware indexing scheme. Do not identify the hop-unit lattice with the experimental \(L^3\) lattice without a derivation.

For the existing rigid-translation instrument, there is an even more efficient solution: do not update per-walker coordinates at all.

---

# 1.5 Optimize `20_encounter_simd.wat`

## A. What the current hash actually costs

The existing implementation is already a hash-bucket implementation. It is not an unconditional all-pairs algorithm.

Let \(b_r\) be the occupancy of hash bucket \(r\). Before checking geometric coincidence, it examines

\[
P_{\mathrm{hash}}=\sum_{r=0}^{1023}\binom{b_r}{2}
\]

candidate pairs per pulse.

Its work per beat is approximately

\[
O\left(
15N+1024+N+
6P_{\mathrm{hash}}+
6P_{\mathrm{true}}
\right),
\]

where \(P_{\mathrm{true}}\) counts actual coincident pairs and includes the exchange work.

Under approximately uniform independent hash assignment,

\[
\mathbb E P_{\mathrm{hash}}
=
\frac{\binom N2}{1024}.
\]

For comparison, independent uniform placement on \(V=8N\) cells gives

\[
\mathbb E P_{\mathrm{true}}
=
\frac{\binom N2}{V}
=
\frac{N-1}{16}.
\]

| \(N\) | Expected hash candidates/pulse | Expected true pairs/pulse at \(\rho=1/8\) |
|---:|---:|---:|
| 27 | 0.343 | 1.625 |
| 216 | 22.676 | 13.438 |
| 729 | 259.137 | 45.500 |
| 1,728 | 1,457.156 | 107.938 |

The hash estimate in this table is the independent-hash collision estimate, not a model including the guaranteed shared hash of coincident coordinates. In the actual coordinate hash, true pairs necessarily share a bucket; the full expected candidate count includes those true pairs plus accidental collisions among distinct cells.

With fixed bucket count and increasing \(N\), the accidental-collision cost scales as \(O(N^2/1024)\).

A direct-indexed lattice eliminates accidental collisions completely.

---

## B. Optimization for the existing operator: static encounter partition

For the current operator, the maximum-value optimization is not rebuilding buckets faster. It is **not rebuilding them at all**.

At initialization, partition walker identities into exact coincidence classes:

\[
\mathcal C_x=\{i:x_i(0)=x\}.
\]

Store members of every class in ascending original walker-ID order.

At each pulse, sweep:

```text
for each occupied cell x:
    for a in members[x] descending:
        for b in members[x] descending with b < a:
            rotate(a,b)
```

Since encounters in distinct cells act on disjoint walker identities, they commute.

Within a cell, the order must be preserved.

In particular, for three walkers,

\[
[X_{12},X_{23}]
=
|1\rangle\langle3|-|3\rangle\langle1|
\ne0.
\]

Therefore,

\[
U_{12}U_{23}\ne U_{23}U_{12}
\]

for generic nonzero encounter angles.

A simple spatial reordering that changes which same-cell pair is processed first changes the physics.

With canonical ordering preserved, the per-beat encounter cost is

\[
\boxed{
O\left(
6\sum_x\binom{n_x}{2}
\right),
}
\]

apart from scanning occupied cells.

The six scheduled rotations can also be evaluated without moving coordinates, because the coordinates provide no additional information after initialization.

---

## C. Lazy common translation

Replace fifteen population-wide coordinate sweeps with one shared offset:

\[
D\leftarrow D+d_h.
\]

The current physical coordinate of walker \(i\) is reconstructed only at an observation boundary:

\[
x_i^{\mathrm{physical}}=x_i^{\mathrm{origin}}+D.
\]

This reduces coordinate-update work from

\[
15N
\]

scalar coordinate updates per beat to fifteen updates independent of \(N\).

A representative WAT routine is:

```wat
;; Store three common i32 displacements at header offsets 64..75.
;; Valid for the integer-coordinate trajectory instrument.

(func $travel_lazy (param $code i32)
  (local $p i32)
  (local $d i32)

  (local.set $p
    (i32.add
      (i32.const 64)
      (i32.shl
        (i32.shr_u (local.get $code) (i32.const 2))
        (i32.const 2))))

  (local.set $d
    (i32.and (local.get $code) (i32.const 3)))

  (i32.store
    (local.get $p)
    (i32.add
      (i32.load (local.get $p))
      (local.get $d))))
```

For long unbounded runs use i64 offsets or canonical modular offsets. The original header occupies offsets below 64 in the supplied code.

This is exactly equivalent to the current common-translation trajectory semantics within the specified coordinate range, provided all coordinate-reading APIs reconstruct the offset.

It is not an implementation of relative quantum motion.

---

## D. Direct cell indexing for a genuine moving-particle instrument

For an instrument whose classical packet centers really do move relative to one another, use canonical cell identity

\[
\boxed{\operatorname{cell}(x,y,z)=x+L(y+Lz).}
\]

This is a bijection from the periodic lattice to \(\{0,\ldots,L^3-1\}\) for canonical coordinates.

```wat
(func $cell_id
      (param $x i32)
      (param $y i32)
      (param $z i32)
      (param $L i32)
      (result i32)

  (i32.add
    (local.get $x)
    (i32.mul
      (local.get $L)
      (i32.add
        (local.get $y)
        (i32.mul
          (local.get $L)
          (local.get $z))))))
```

A direct-indexed linked-list insertion replacing `$hash` is:

```wat
(func $insert_cell
      (param $i i32)
      (param $id i32)

  (local $p i32)

  (local.set $p
    (call $addr4
      (global.get $CELL)
      (local.get $id)))

  ;; Ascending insertions produce descending-ID chains.

  (i32.store
    (call $addr4
      (global.get $NEXT)
      (local.get $i))
    (i32.load (local.get $p)))

  (i32.store
    (local.get $p)
    (i32.add (local.get $i) (i32.const 1))))
```

When the cell mapping is injective, every candidate in a chain is an actual coincident walker. `$coincident` is unnecessary in the hot loop.

A deterministic sweep is:

```wat
(func $scatter_direct
  (local $a i32)
  (local $b i32)
  (local $link i32)

  (local.set $a (i32.load (i32.const 0)))

  (block $done
    (loop $outer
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

          (call $encounter_pair
            (local.get $a)
            (local.get $b))

          (local.set $link
            (i32.load
              (call $addr4
                (global.get $NEXT)
                (local.get $b))))

          (br $inner)))

      (br $outer))))
```

This retains the original descending-identity ordering.

### Avoid clearing the entire grid at every pulse

At density \(1/8\), clearing \(V=8N\) head entries remains linear. Nevertheless, one can replace it with a touched-cell list:

```text
for id in touched:
    head[id] = 0
touched_count = 0

for i = 0 .. N-1:
    id = cell(position[i])

    if head[id] == 0:
        touched[touched_count++] = id

    next[i] = head[id]
    head[id] = i + 1
```

The grid rebuild is then

\[
O(N+V_{\mathrm{occupied}}).
\]

For the population range considered, this scheme is preferable to a general-purpose radix sort unless benchmarks demonstrate that reorganizing large per-walker state blocks produces a larger locality benefit.

---

## E. General complexity at fixed density

For a genuinely changing set of positions, the expected cost of exact cell-local pair processing is

\[
O\left(N+\sum_x n_x^2\right).
\]

For independent uniform placement,

\[
\mathbb E\sum_x n_x(n_x-1)
=
\frac{N(N-1)}V
=
\rho(N-1).
\]

Thus

\[
\boxed{\mathbb E T_{\mathrm{pulse}}=O(N)}
\]

at fixed density.

This is an expectation under the specified occupancy distribution, not a worst-case bound.

A condensate concentrated into one cell gives

\[
\sum_x\binom{n_x}{2}=\binom N2,
\]

and the all-pairs encounter definition requires quadratic work.

For a correlated ensemble, the physical encounter rate is controlled by the contact correlation \(g^{(2)}(0)\), not by density alone:

\[
\frac{2\mathbb E P_{\mathrm{true}}}{N}
\simeq \rho g^{(2)}(0),
\]

up to the finite-population correction and the normalization of the contact cell.

This distinction matters directly for Debt 1 and Debt 2.

---

# 1.6 SIMD lane packing: replace arbitrary-identity gathers with packed complex arithmetic

The current `$rotate` uses the two f64 lanes for two walker identities:

\[
[r_a,r_b],\quad [i_a,i_b].
\]

This works efficiently when the identities are adjacent and aligned. Otherwise, the code executes scalar gathers and scatters.

WebAssembly SIMD128 does not provide a general native gather/scatter instruction.

There are two useful layouts.

## Strategy A — existing SoA, processing independent pairs in parallel

Use the lanes for two independent encounters:

\[
R_A=[r_{a_0},r_{a_1}],\quad
R_B=[r_{b_0},r_{b_1}],
\]

and similarly for the imaginary components.

Compute

\[
\begin{aligned}
R_A'&=cR_A+sI_B,\\
I_A'&=cI_A-sR_B,\\
R_B'&=cR_B+sI_A,\\
I_B'&=cI_B-sR_A.
\end{aligned}
\]

This avoids lane swaps in the arithmetic.

The two encounters must have disjoint supports:

\[
\{a_0,b_0\}\cap\{a_1,b_1\}=\varnothing.
\]

Only commuting operations can be batched without changing the specified evolution.

At low density, most occupied cells containing a collision have exactly two particles. Pairs from distinct cells can be batched freely.

This strategy works best with cell-packed state arrays and many independent pairs.

---

## Strategy B — one complex number per v128

For arbitrary-identity encounters, pack

\[
z=[\operatorname{Re}z,\operatorname{Im}z].
\]

Then

\[
-iz=[\operatorname{Im}z,-\operatorname{Re}z].
\]

The exchange is

\[
z_a'=cz_a+s(-iz_b),\qquad
z_b'=cz_b+s(-iz_a).
\]

Every walker/channel complex amplitude occupies one aligned 16-byte location.

A key WAT routine is:

```wat
(func $minus_i (param $z v128) (result v128)
  (v128.xor
    (i8x16.shuffle
      8 9 10 11 12 13 14 15
      0 1 2 3 4 5 6 7
      (local.get $z)
      (local.get $z))
    (v128.const i64x2
      0
      0x8000000000000000)))

(func $rotate_complex
      (param $pa i32)
      (param $pb i32)
      (param $c v128)
      (param $s v128)

  (local $a v128)
  (local $b v128)
  (local $na v128)
  (local $nb v128)

  (local.set $a
    (v128.load align=16 (local.get $pa)))

  (local.set $b
    (v128.load align=16 (local.get $pb)))

  (local.set $na
    (f64x2.add
      (f64x2.mul (local.get $c) (local.get $a))
      (f64x2.mul
        (local.get $s)
        (call $minus_i (local.get $b)))))

  (local.set $nb
    (f64x2.add
      (f64x2.mul (local.get $c) (local.get $b))
      (f64x2.mul
        (local.get $s)
        (call $minus_i (local.get $a)))))

  (v128.store align=16
    (local.get $pa)
    (local.get $na))

  (v128.store align=16
    (local.get $pb)
    (local.get $nb)))
```

This is a layout-changing replacement for `$rotate`. Its addresses must refer to packed complex values, not the existing separate R/I planes.

Compared with the current arbitrary-identity path, it eliminates:

- scalar gathers;
- scalar scatter/extract operations;
- the aligned-versus-unaligned conditional;
- separate real and imaginary address-plane arithmetic.

The throughput advantage is an empirical question for the target runtime. Its arithmetic and memory-access simplification is explicit.

### Recommended trajectory-state layout

```text
walker i: 64 bytes, aligned

+00  complex copy 0
+16  complex copy 1
+32  complex copy 2
+48  complex transport probe
```

Then

\[
\operatorname{addr}(i,c)
=
\mathrm{BASE}+64i+16c.
\]

A single walker occupies one conventional 64-byte cache line.

For a genuine spinful lattice field, use a different format, laid out by spatial site, internal component and independent source or replica.

---

# 1.7 Fused hop, encounter and observable accumulation

There are two mathematically distinct forms of fusion.

## A. Fusion valid for the current trajectory instrument

Because all travel is common translation:

```text
for beat:
    initialize pulse counters

    for scheduled pulse:
        update common displacement

        for coincidence group:
            apply canonical encounter product
            accumulate selected local observables

    update final displacement
    emit requested beat-boundary reductions
```

No position-plane sweeps are required.

The multiplicity of actual rotations remains explicit.

Do not replace all six encounter pulses with one rotation of angle \(\pi/4\) for groups of three or more walkers: products of overlapping pair generators do not commute.

For an isolated two-walker coincidence class only,

\[
\left(e^{-i(\pi/24)X_{ab}}\right)^6
=
e^{-i(\pi/4)X_{ab}}.
\]

The real-arithmetic identity is exact. The binary64 rounding trajectory differs from six sequential rotations.

---

## B. Fusion valid for a genuine conditional-shift Floquet field

For a lattice field with internal state \(\sigma\), define the free hop

\[
S_h|x,\sigma\rangle
=
|x+d_h(\sigma),\sigma\rangle,
\]

possibly preceded or followed by a local coin transformation.

A physical hop has the form

\[
U_h=C_hS_hR_h,
\]

where \(R_h\) is a local internal-state operation and \(C_h\) is the encounter gate on scheduled hops.

The implementation uses an immutable source buffer and a destination buffer:

```text
for destination cell x:
    gather predecessor components according to S_h
    apply the specified coin ordering
    complete destination-local state
    apply C_h when this hop is an encounter
    accumulate local observables at the specified insertion time
    write destination state once

swap(source, destination)
```

This is valid when the encounter is local on the complete destination state and the gather reproduces the exact declared operator ordering.

It eliminates separate whole-grid passes for propagation, local interaction and local measurement.

It does **not** imply that a general interacting many-body quantum state can be represented by one complex field vector per cell.

---

# 1.8 The many-body representation must be specified before further optimization

This is the principal architectural fork.

For distinguishable spin-\(\tfrac12\) walkers on \(V\) sites,

\[
\mathcal H_N
=
\left(\mathbb C^V\otimes\mathbb C^2\right)^{\otimes N},
\]

with dimension

\[
\dim\mathcal H_N=(2V)^N.
\]

For indistinguishable fermions with \(d\) internal modes per cell,

\[
\dim\mathcal H_N=\binom{dV}{N}.
\]

For bosons,

\[
\dim\mathcal H_N=\binom{dV+N-1}{N}.
\]

All are exponentially large at fixed nonzero density.

A representation using \(O(N)\) floating-point numbers per state does not generally encode these states or their entanglement.

There are four legitimate computational approaches:

| Representation | What it computes | Principal limitation |
|---|---|---|
| Exact two-body relative-coordinate solver | Full two-body Floquet spectrum | Does not establish finite-density dynamics |
| Classical packet/trajectory ensemble | Specified semiclassical or stochastic dynamics | Does not reproduce general quantum interference and entanglement |
| Gaussian or one-body covariance evolution | Exact quadratic dynamics | Generic encounter interactions generate higher correlations |
| Controlled cluster, tensor-network or diagrammatic expansion | Approximate interacting quantum dynamics | Requires convergence or quantitative truncation-error control |

For the RCA program, my recommended research path is:

1. Preserve an exact two-body Floquet instrument.
2. Construct the finite-density second-quantized local operator.
3. Derive its one-, two- and three-body connected correlation equations.
4. Implement a controlled low-order cluster or diagrammatic approximation.
5. Validate it against exact small-volume many-body calculations.
6. Bound its omitted connected correlations in the regime used for the claimed result.

This aligns directly with the relational closure philosophy:

> The same \(PTQ\neq0\) theorem that motivates correlation closure also prevents treating an uncontrolled one-body truncation as the exact many-body dynamics.

A cyclic hull can be mathematically minimal while remaining exponentially large.

---

# 1.9 `50_marks_simd.wat`: remove rendering from the physics path

The marks code is not currently called inside `$beat`. It should remain outside the physics timing path.

The present record contains thirteen 32-bit words:

\[
13\cdot4=52\text{ bytes}.
\]

The implementation:

1. demotes selected f64 data to f32;
2. stages each record;
3. writes four extracted words per vector;
4. reloads staged data;
5. flushes batches to the marks buffer.

This is unnecessary for scientific observables.

### Immediate rendering optimization

WebAssembly unaligned vector stores are legal. `align=4` communicates the correct guaranteed alignment for the 52-byte record stride.

Replace `$stage4` with:

```wat
(func $stage4
      (param $p i32)
      (param $v v128)

  (v128.store align=4
    (local.get $p)
    (local.get $v)))
```

An even simpler implementation writes the three packed vectors directly to:

\[
p=\texttt{MARKS}+52n,
\]

and then writes the metadata word:

```wat
(v128.store align=4
  (local.get $p)
  (local.get $v0))

(v128.store offset=16 align=4
  (local.get $p)
  (local.get $v1))

(v128.store offset=32 align=4
  (local.get $p)
  (local.get $v2))

(i32.store offset=48
  (local.get $p)
  (local.get $meta))
```

This eliminates the staging and flush passes, provided no external contract depends on delayed record visibility.

### Scientific measurement API

Do not encode scientific data as marks.

Add separate exports:

```text
rs_fd_init
rs_fd_step
rs_fd_advance
rs_fd_observe
rs_fd_corr_ptr
rs_fd_current_ptr
rs_fd_response_ptr
rs_fd_invariant_ptr
rs_fd_reverse
rs_fd_diagnostics
```

Retain f64 throughout the scientific path.

The existing `$same_point32` is explicitly a rendering predicate and must never determine physical coincidence.

---

# 1.10 Dynamical correlators and dispersion measurements

A physical finite-density cone experiment should measure dynamical correlation functions, not simply track positions or instantaneous channel norms.

For a stationary density operator \(\varrho\), define a connected correlator

\[
C_{AB}(k,t)
=
\operatorname{Tr}\left(
\varrho A_k(t)B_{-k}(0)
\right)
-
\operatorname{Tr}(\varrho A_k)
\operatorname{Tr}(\varrho B_{-k}).
\]

The corresponding retarded correlator is

\[
G^R_{AB}(k,t)
=
-i\Theta(t)
\operatorname{Tr}\left(
\varrho[A_k(t),B_{-k}(0)]
\right).
\]

For a fermionic Green function the appropriate retarded definition uses an anticommutator.

The simulator must specify which object it estimates and how the initial operator insertion is represented.

### Efficient online momentum reduction

For a small staked set of momenta \(\mathcal K\), precompute

\[
e^{-ik\cdot x}
\]

or separable phase tables for each coordinate.

Accumulate

\[
A_k(t)=\sum_x e^{-ik\cdot x}A_x(t)
\]

during the final local operation of the selected hop.

This costs

\[
O(|\mathcal K|V)
\]

per measurement frame rather than a full FFT.

For many momenta, use an FFT with complexity

\[
O(V\log V).
\]

For time correlations at many lags, use blocked time-origin accumulation or FFT-based convolution where the estimator admits it.

### Numerical requirements

- Accumulate complex quantities in binary64.
- Use pairwise or compensated reductions for cancellation-sensitive observables.
- Preserve a deterministic reduction tree for reproducibility.
- Separate source/probe evolution from physical-state evolution.
- Track statistical autocorrelation and independent ensemble count.
- Record time-window and frequency-resolution systematics.

The current `$begin` resets the transport probe on every beat:

```wat
(call $prepare_probe (local.get $source))
```

A multi-beat propagator cannot be measured by resetting its source at every time step.

Introduce distinct operations:

```text
prepare_probe(source)
advance_physical_state_and_probe(number_of_beats)
measure_probe()
```

---

# 1.11 Exact reversibility and unitarity

There are three different requirements.

## Mathematical unitarity

Each encounter satisfies

\[
U_{ab}^\dagger U_{ab}=I
\]

when

\[
c^2+s^2=1.
\]

A product of unitary operators is unitary.

A periodic conditional shift is unitary when it is a permutation of complete basis states.

## Algorithmic reversibility

If

\[
U=U_mU_{m-1}\cdots U_1,
\]

then

\[
U^{-1}=U_1^\dagger\cdots U_{m-1}^\dagger U_m^\dagger.
\]

The reverse implementation must:

1. reverse hop order;
2. reverse each ordered local encounter product;
3. negate encounter angles;
4. invert all conditional shifts;
5. invert the coin operations;
6. retain every ancillary degree of freedom that participates in the physical unitary.

Discarded correlations, source resets and overwritten bath data are not reversible merely because the individual encounter matrices are unitary.

## Floating-point reversibility

Binary64 evaluation is not exactly reversible in general:

\[
\operatorname{fl}\!\left(
U^\dagger\operatorname{fl}(U\psi)
\right)\ne\psi.
\]

The WAT can preserve the exact **unitary specification** while approximating it numerically with bounded errors.

For genuinely exact arithmetic, the isolated \(\pi/24\) encounter admits cyclotomic representations. For example,

\[
e^{i\pi/24}=\zeta_{48}
\]

belongs to the cyclotomic field \(\mathbb Q(\zeta_{48})\).

This supports an exact algebraic reference implementation for small tests. It does not imply that fixed-width SIMD floating-point execution is exact.

### Mandatory conformance gates

| Gate | Required result |
|---|---|
| SIMD/reference equivalence | Same mathematical operator, with specified arithmetic tolerance or bitwise agreement |
| Norm | Controlled drift in \(\|\psi\|^2\) over the full run |
| Forward/reverse | Bounded reconstruction error |
| Coincidence | Exact agreement with reference cell assignments |
| Collision ordering | Agreement on planted three- and four-walker overlap cases |
| Periodicity | Correct wrap on every boundary and hop |
| Probe persistence | Correct multi-beat source propagation |
| Charge continuity | Exact discrete identity in the mathematical model and bounded numerical residual |
| Operator conformance | Exact small-volume comparison against the declared Floquet operator |

The last gate is the most important missing gate in the current record.

---

# 2. Does finite density fully pay Debt 1 — One top speed?

## 2.1 No. It addresses a scaling problem, not the universal-cone theorem

The supplied theorem

```lean
FinalThree.finite_density_scale
```

establishes

\[
(\rho V)\frac cV=\rho c.
\]

This is correct.

Its physical application requires independent premises:

1. each relevant encounter matrix element has the specified \(c/V\) normalization;
2. the number of contributing encounters scales as \(\rho V\);
3. their contributions add in the asserted observable;
4. correlation factors do not suppress or change the result;
5. coherent cancellations do not eliminate the leading term;
6. the relevant spectral branch persists in the thermodynamic limit.

None of those premises follows from the arithmetic identity.

For example, at \(\rho=1/8\), walkers may be initialized on distinct sites with zero contact probability and moved by common translation forever. This is a counterexample implemented by the present trajectory dynamics.

Even for genuine quantum propagation, individual normalized scattering-state matrix elements can scale as \(1/V\) while a localized two-body bound state retains a nonzero binding energy in infinite volume.

Thus the claim

> A volume-independent cone requires finite density

is not established as a theorem by the supplied experiments.

Finite density is a well-motivated next experiment. It is neither logically necessary for every possible two-body bound-state cone nor sufficient for universal speed.

---

## 2.2 The current cone data measure two massive singlet curvatures

The Amendment 2 results are significant as a comparison of effective quadratic dispersion coefficients.

For an isolated branch with no linear drift, write

\[
\omega(k)
=
\omega_0+k^TAk+O(|k|^4).
\]

Then

\[
\omega(k)^2
=
\omega_0^2+
2\omega_0 k^TAk+
O(|k|^4).
\]

Define

\[
D_{ij}
=
\frac12
\left.
\frac{\partial^2\omega(k)^2}
{\partial k_i\partial k_j}
\right|_{k=0}.
\]

For a nonzero rest quasienergy,

\[
D=2\omega_0 A.
\]

More generally,

\[
D_{ij}
=
\partial_i\omega(0)\partial_j\omega(0)
+
\omega_0\partial_i\partial_j\omega(0).
\]

The second expression shows why eliminating or independently measuring the linear drift is essential.

For the reported negative-quasienergy singlet branches, \(\omega_0<0\) and \(a<0\), so

\[
c_{\mathrm{eff}}^2=2\omega_0a>0.
\]

The absolute value used in the reports is unnecessary for those specific branches and should not be used as a general positivity repair. A negative physical dispersion coefficient is a failed stability condition, not a positive speed.

### Reported result

From EFFECTIVE-CONE-1 Amendment 2:

\[
c_{\text{neutral}}=0.7545,
\qquad
c_{\text{charged}}=0.7605.
\]

The symmetric relative difference is

\[
\frac{2|0.7605-0.7545|}
{0.7605+0.7545}
=
0.00792.
\]

Thus the approximately \(0.79\%\) agreement is correctly calculated for that reported instrument and branch assignment.

Neither branch is gapless:

\[
|\omega_{0,\text{neutral}}|\simeq0.0558,
\]

\[
|\omega_{0,\text{charged}}|\simeq0.0744.
\]

A neutral massive singlet is not a photon merely because its charge is zero.

A charged \(Q=-1/3\) singlet is not an electron merely because it is charged.

These are physical identification obligations, not terminology.

---

## 2.3 An immediate cone-record inconsistency must be resolved

The charged \(L=6\) `PAIR_B` results differ between the two experiments.

| Quantity | EC1 Amendment 2 | EC2 |
|---|---:|---:|
| \(Q\) | \(-1/3\) | \(-1/3\) |
| \(L\) | 6 | 6 |
| \(\omega_0\) | \(-0.074403\) | \(-0.07401613\) |
| \(a\) | \(-3.8868\) | \(-3.4085\) |
| \(b\) | \(+0.0011\) | \(-0.0016\) |
| \(c_{\mathrm{eff}}\) | 0.7605 | 0.7103 |
| `diag_dev` | 0.059% | 0.096% |

The discrepancy in the charged speed is approximately \(6.8\%\) using the symmetric relative comparison.

Moreover, EC2's own \(L=6\) neutral and charged comparison gives

\[
\frac{2|0.7546-0.7103|}
{0.7546+0.7103}
\approx 6.05\%.
\]

This is not the EC1 \(0.79\%\) result.

The EC2 dense-versus-secular comparison reported in the supplied text establishes agreement for the neutral root. It does not establish agreement for the charged root shown in the table.

Before using the \(0.79\%\) figure as a foundation for an infinite-volume campaign, add:

### `EFFECTIVE-CONE-2C — charged branch identity`

Require exact agreement on:

- the local charged generator;
- the Bloch/twist convention;
- the placement of encounter and propagation operators;
- the selected eigenphase branch;
- the charged source and residue;
- the dense-versus-secular root at \(K=0\);
- the continuation of its spectral projector at every derivative point;
- the first and second momentum derivatives.

A nearby root with a different residue or projector does not constitute the same quasiparticle.

This is a higher-priority gate than simply increasing \(L\).

---

## 2.4 What `FinalThree.isotropic_cone_iff` actually proves

For a real symmetric dispersion tensor invariant under cyclic permutation,

\[
D=
\begin{pmatrix}
a&b&b\\
b&a&b\\
b&b&a
\end{pmatrix}.
\]

Its eigenvalues are

\[
\lambda_\parallel=a+2b,
\qquad
\lambda_\perp=a-b
\]

with multiplicity two for the second eigenvalue.

Cyclic symmetry guarantees equal axis values. It does not guarantee a spherical cone.

The supplied Lean theorem establishes

\[
\boxed{
D\text{ is isotropic}
\iff b=0
}
\]

under the stated tensor parameterization.

The shortest additional symmetry theorem is:

### Proposed Lean theorem: `cyclic_reflection_forces_isotropy`

If the actual dispersion tensor is invariant under the cyclic permutation and one independent coordinate reflection, for example

\[
R_x=\operatorname{diag}(-1,1,1),
\]

then

\[
R_x^TDR_x=D
\]

implies

\[
D_{xy}=-D_{xy},
\qquad
D_{xz}=-D_{xz}.
\]

Therefore,

\[
b=0,
\]

and

\[
\boxed{D=aI_3.}
\]

This is an inexpensive exact mathematical result to formalize.

The dynamical obligation is to establish that the **actual interacting phase and branch**, not merely the unperturbed geometric path, preserve that reflection symmetry.

The nonzero reported values of \(b\) demand a test of whether the symmetry is absent, broken by the chosen sector or source, violated by finite-derivative errors, or recovered only in a limit.

---

## 2.5 The physical universal-speed theorem that is actually required

Define the physical infinite-volume branches in one fixed system of spatial and temporal units.

For a transverse gauge mode,

\[
E_\gamma(k)^2
=
c_\gamma^2|k|^2+o(|k|^2).
\]

For a massive charged excitation,

\[
E_e(k)^2
=
m_e^2+c_e^2|k|^2+o(|k|^2).
\]

The target is

\[
\boxed{
m_e>0,\qquad
c_\gamma=c_e=c_*>0.
}
\]

For the full one-cone claim, extend the equality to every physical relativistic species included in the claim.

At the effective-action level, let physical inverse propagator eigenvalues have Minkowski-signature expansions

\[
\Gamma_s(E,k)=
Z_{t,s}(E^2-m_s^2)
-
Z_{x,s}|k|^2
+
o(E^2-m_s^2,|k|^2),
\]

with positive temporal and spatial coefficients.

Then

\[
c_s^2=\frac{Z_{x,s}}{Z_{t,s}}.
\]

The exact equality required is

\[
\boxed{
Z_{x,\gamma}Z_{t,e}
=
Z_{x,e}Z_{t,\gamma}.
}
\]

This is the precise self-energy identity corresponding to \(c_\gamma=c_e\).

Gauge covariance alone does not enforce that identity. It permits distinct electric and magnetic kinetic coefficients and distinct temporal and spatial matter coefficients.

A microscopic causal bound also does not enforce it.

---

## 2.6 Finite density can introduce additional physical obstacles

A finite-density medium generally selects a preferred rest frame.

It can generate:

- screening;
- collective sound modes;
- diffusion;
- damping;
- particle-hole continua;
- plasma frequencies;
- distinct longitudinal and transverse responses.

A transverse gauge excitation in a medium can have a nonzero zero-momentum frequency even when the vacuum gauge mode is gapless.

Therefore, distinguish explicitly between

\[
c_s(\rho,T,\text{phase})
\]

and a vacuum relativistic limiting speed.

A derivation must establish one of the following:

1. the RCA physical vacuum is itself the specified finite-density state and has the required gapless gauge response; or
2. a controlled limit connects the finite-density state to the claimed physical vacuum; or
3. a symmetry or renormalization-group theorem enforces the same cone across the relevant states.

The density \(1/8\) is currently an experimental choice. It is not yet a derived physical vacuum density in the supplied material.

---

## 2.7 The most efficient next cone experiment

### `RCA-CONE-FD-1`

**Prerequisites:** operator conformance and charged-branch reconciliation.

Use

\[
(L,N)=(6,27),(12,216),(18,729),(24,1728).
\]

Fix:

- one microscopic interaction;
- one encounter schedule;
- one thermodynamic state prescription;
- one temporal unit;
- one spatial unit;
- one charge definition;
- one branch-tracking rule;
- one measurement operator for each physical channel.

Do not choose `PAIR_B` for the cone and `PAIR_A` for flavor unless the physical operator contains a derived reason for both.

### Required measurements

1. **Contact statistics**

   \[
   \rho,\qquad g^{(2)}(0),\qquad
   \langle\text{encounters per walker per beat}\rangle.
   \]

2. **Transverse gauge response**

   Extract transverse spectral weight, dispersion, attenuation and the \(k\to0\) gap.

3. **Charged matter response**

   Use the physically appropriate charged or dressed two-point function. In a gauge theory, a gauge-invariant charged excitation requires a specified dressing or an equivalent physical construction.

4. **Branch identity**

   Track the spectral projectors and residues, not just nearest eigenvalues.

5. **Full tensor**

   Measure the axes, body diagonals and mixed-direction momenta sufficient to reconstruct the six independent components of a general symmetric \(3\times3\) tensor.

6. **Finite-size convergence**

   Independently report

   \[
   m_\gamma(L),\quad
   m_e(L),\quad
   b_\gamma(L),\quad
   b_e(L),\quad
   c_\gamma(L)-c_e(L).
   \]

7. **Conservation and Ward tests**

   Test the actual discrete continuity equation and corresponding contact terms.

### Momentum resolution

The unstwisted periodic momenta are

\[
k_i=\frac{2\pi n_i}{L}.
\]

At \(L=24\), the smallest nonzero momentum is approximately \(0.2618\), not \(0.0005\).

The very small momenta used in the existing cone calculations therefore require a defined continuous Bloch or twist construction.

For a boundary twist \(\phi\),

\[
k_i=\frac{2\pi n_i+\phi_i}{L}.
\]

The finite-density campaign must prove that changing this twist probes the desired quasiparticle momentum rather than an unrelated whole-system flux response.

### Prefer analytic derivatives over finite differences

For an isolated, simple secular root

\[
F(\omega,k)=0,
\qquad
F_\omega\ne0,
\]

implicit differentiation gives

\[
\omega_i=-\frac{F_i}{F_\omega},
\]

and

\[
\omega_{ij}
=
-\frac{
F_{ij}+F_{\omega i}\omega_j+
F_{\omega j}\omega_i+
F_{\omega\omega}\omega_i\omega_j
}{F_\omega}.
\]

This directly attacks the existing step-size instability.

At degenerate crossings, use a spectral-projector or degenerate perturbation calculation, not the simple-root formula.

---

## 2.8 Exact answer to Debt 1

Debt 1 is fully discharged only after establishing:

\[
\boxed{
\begin{array}{l}
\text{Physical gauge branch exists and is gapless;}\\
\text{physical charged branch exists with its required mass and charge;}\\
\text{both have well-defined long-wavelength dispersion;}\\
\text{their dispersion tensors are isotropic;}\\
\text{their limiting kinetic-coefficient ratios are equal;}\\
\text{the equality holds at the microscopically selected strength;}\\
\text{the common speed is related to the claimed causal scale.}
\end{array}}
\]

If Row 1 literally means the universal **maximum signal speed**, rather than the universal low-energy effective cone, additionally prove the appropriate causal propagation bound and its saturation in the same units.

The effective quadratic pole coefficient, group velocity, wavefront velocity and lattice causal bound are distinct quantities.

**Finite density alone does not pay this debt.**

---

# 3. Efficient paths for Debts 2–4 and every remaining partial row

## 3.1 Correct mapping of the scorecard

The six partial rows in the supplied eighteen-row table are:

| Actual row | Subject | Research debt |
|---:|---|---|
| 1 | One top speed | Debt 1 |
| 8 | Gauge couplings | Debt 3 |
| 10 | Other fermion masses, quark mixing, Higgs | Debt 2 plus partner/Higgs sector |
| 13 | Neutrino mass values | Additional neutrino debt |
| 14 | Matter over antimatter | Debt 4 |
| 18 | Early universe and its ripples | Additional cosmological debt |

The three-families row, Row 7, is marked derived in the supplied scorecard. The missing flavor hierarchy and CP magnitude belong primarily to Row 10.

The baryogenesis report's reference to Row 18 as matter over antimatter does not agree with the supplied scorecard ordering. It is Row 14 in that table.

The partner spectrum and Higgs scale are not an additional seventh partial row. They are shared obligations of Rows 8 and 10.

---

# 3.2 Debt 2 — flavor, light-family hierarchy and CP magnitude

## What is already established

The supplied Lean source proves the following important obstructions:

\[
\operatorname{rank}(H_u)=1
\Longrightarrow
\det[H_u,H_d]=0,
\]

for the outer-product representation of \(H_u\), and

\[
H_u=\operatorname{diag}(a,b,b)
\Longrightarrow
\det[H_u,H_d]=0.
\]

It also exhibits an explicit Hermitian pair with

\[
\det[H_u,H_d]=-4i.
\]

This proves that the general three-dimensional Hermitian algebra permits a CP-odd commutator determinant.

It does not prove that the RCA walk generates those matrices.

The EC/RRA distinction is also important:

- `PAIR_A` passes the stated mixing test.
- `PAIR_A` does not pass the stated CP determinant threshold.
- `PAIR_B` fails the stated eigenvalue-splitting bar in the return-algebra experiment as supplied.

These are useful constraints on the actual microscopic dynamics.

---

## The main improvement: normalize the CP invariant correctly

For physical Hermitian three-family mass-squared matrices,

\[
H_u=M_uM_u^\dagger,
\qquad
H_d=M_dM_d^\dagger,
\]

let their eigenvalues be \(u_i,d_i\).

Define

\[
\Delta_u=\prod_{i<j}(u_i-u_j),
\qquad
\Delta_d=\prod_{i<j}(d_i-d_j).
\]

The Jarlskog identity gives, up to the fixed orientation convention,

\[
\det[H_u,H_d]
=
2iJ\Delta_u\Delta_d.
\]

Therefore,

\[
\boxed{
J=
\frac{\operatorname{Im}\det[H_u,H_d]}
{2\Delta_u\Delta_d}.
}
\]

A small unnormalized determinant need not mean a small physical CP phase.

It may result from small eigenvalue splittings.

Under a common rescaling

\[
H_u\mapsto aH_u,\qquad
H_d\mapsto bH_d,
\]

the determinant scales as

\[
\det[H_u,H_d]\mapsto a^3b^3\det[H_u,H_d],
\]

while \(J\) is invariant.

### Reanalysis of RELATIONAL-RETURN-ALGEBRA-1

If the reported \(D_u,D_d\) are the usual discriminants,

\[
D_u=\Delta_u^2,\qquad D_d=\Delta_d^2,
\]

then the normalized estimator is

\[
|J|=
\frac{|\operatorname{Im}\det[H_u,H_d]|}
{2\sqrt{D_uD_d}}.
\]

Under that explicit definition, the first `PAIR_A` row would give approximately

\[
|J|
=
\frac{6.594\times10^{-15}}
{2\sqrt{1.105\times10^{-8}}}
\approx3.14\times10^{-11}.
\]

This calculation is conditional on the discriminant convention and on the determinant being numerically resolved.

It does not promote the reported value to a CP detection.

More fundamentally, the reported return-response eigenvalues include negative values. A Hermitian Cayley response is not automatically a physical mass-squared matrix.

The identification

\[
H_{\mathrm{Cayley}}\equiv MM^\dagger
\]

must not be inserted without a physical derivation.

---

## The single most efficient analytic path

Derive a pair of physical effective flavor operators from the actual joint beat, including their shared weak-current basis.

A mathematically sharp starting point is the exact projected resolvent.

For \(P+Q=I\), block elimination gives, wherever the inverses exist,

\[
P(z-U)^{-1}P
=
\left[
z-PUP-
PUQ(z-QUQ)^{-1}QUP
\right]^{-1}_{P\mathcal H}.
\]

Define the self-energy

\[
\boxed{
\Sigma_P(z)=PUQ(z-QUQ)^{-1}QUP.
}
\]

This is the exact dynamical version of the supplied closure obstruction.

The terms responsible for hidden-to-retained return are the same terms responsible for the projected flavor dynamics.

For up and down word sectors:

\[
\Sigma_u(z),\qquad \Sigma_d(z).
\]

Then establish:

1. the two sectors inherit a common three-copy weak-current space;
2. their physical pole or mass operators differ;
3. both operators have nondegenerate spectra;
4. no common real basis or physical CP symmetry removes their relative phase;
5. the resulting normalized invariant has the claimed magnitude.

The physical flavor observables are then obtained from

\[
H_u=V_u\operatorname{diag}(u_i)V_u^\dagger,
\]

\[
H_d=V_d\operatorname{diag}(d_i)V_d^\dagger,
\]

and, with canonical kinetic and weak-current normalizations,

\[
V_{\mathrm{CKM}}=V_u^\dagger V_d.
\]

The shared current normalization is essential. Independently chosen bases in two unrelated return spaces do not define a CKM matrix.

---

## Proposed Lean theorems

The following are theorem specifications, not claims of existing compilation.

```text
projected_resolvent_schur
```

Prove the block-resolvent identity with explicit invertibility hypotheses.

```text
copy_blind_no_mixing
```

Prove that a factorized microscopic evolution

\[
U=U_{\mathrm{env}}\otimes I_3
\]

and copy-equivariant source/readout induce a scalar flavor return.

This theorem formally captures the present WAT obstruction.

```text
jarlskog_commutator_factorization
```

Prove the three-dimensional identity relating the commutator determinant, ordered eigenvalue differences and the rephasing-invariant mixing quartet.

```text
shared_antiunitary_implies_zero_cp
```

If a single physical antiunitary symmetry preserves both physical flavor forms, then

\[
\operatorname{Im}\det[H_u,H_d]=0.
\]

A direct proof uses the invariance of the determinant under simultaneous unitary conjugation together with complex conjugation.

```text
rca_physical_flavor_extraction
```

Prove that the specific microscopic projected correlators yield the physical pole-mass operators and charged-current overlap.

The last theorem is the genuine physical bridge.

---

## Minimal kernel gate: `RCA-FLAVOR-FD-1`

At each fixed-density volume:

1. Construct a complete three-source return matrix in each word sector.
2. Propagate all source columns through the same specified physical state.
3. Compute the physical pole operators or the justified low-energy effective matrices.
4. Verify Hermiticity, kinetic normalization and the physical source Gram matrix.
5. Measure

   \[
   \Delta_u,\quad\Delta_d,\quad
   \|[H_u,H_d]\|_F,\quad J.
   \]

6. Independently compute \(J\) from the eigenvector mixing quartet.
7. Compare the two invariant calculations.
8. Repeat with higher-precision arithmetic and report conditioning.
9. Measure all three mixing angles and light-family eigenvalue ratios.
10. Apply the conjugate, equal-charge, zero-encounter and copy-blind null controls.

Retain \(\varphi=0.73,1.17\) as diagnostic points only unless the physical model derives their role.

The unresolved problem is the dynamical generation of a quantitatively correct complex flavor structure from the allowed microscopic interaction—not the existence of a complex \(3\times3\) Hermitian witness.

---

# 3.3 Debt 3 — dynamical gauge field, kinetic coefficient and running

## What is already established

The supplied theorems establish covariance of projected transport,

\[
M_{yx}=X_y^\dagger U X_x,
\]

under a change of local basis

\[
X_x\mapsto X_xg_x.
\]

Therefore,

\[
M_{yx}\mapsto g_y^\dagger M_{yx}g_x.
\]

Given the required factorization and unitary conditions, its polar factor transforms covariantly.

The plaquette obeys

\[
W_\square\mapsto g_1^\dagger W_\square g_1,
\]

and

\[
\operatorname{Tr}W_\square
\]

is invariant.

All of these are important structural statements.

None establishes a nonzero gauge kinetic coefficient.

### Explicit counterexample

Take

\[
L_{xy}=g_x^\dagger g_y.
\]

Then every plaquette is

\[
W_\square=I.
\]

The links are fully gauge covariant. The Wilson trace is invariant. There is no nontrivial plaquette curvature in this configuration.

More generally, identifying local frame redundancy does not prove that the associated connection is an independent propagating degree of freedom.

---

## The exact missing calculation

Construct the effective action of the physical connection.

For a specified background \(A\), define a properly normalized generating functional and corresponding effective action \(\Gamma[A]\). For real-time Floquet evolution, specify the state and real-time contour or justify a Euclidean effective description.

The quadratic response is

\[
K_{\mu\nu}^{ab}(q)
=
\left.
\frac{\delta^2\Gamma}
{\delta A_\mu^a(-q)\delta A_\nu^b(q)}
\right|_{A=0}.
\]

The first necessary identity is the appropriate lattice Ward identity,

\[
\widehat q_\mu K_{\mu\nu}^{ab}(q)=0,
\]

including the required contact terms.

In a Lorentz-invariant low-energy phase, the transverse part has the form

\[
K_{\mu\nu}^{ab}(q)
=
\delta^{ab}Z_{\mathrm{kin}}(\mu)
\left(
q^2\eta_{\mu\nu}-q_\mu q_\nu
\right)
+O(q^4).
\]

Before universal speed is established, temporal and spatial pieces must be retained separately:

\[
\Gamma_{\mathrm{gauge}}
=
\frac12\int
\left[
Z_E\,\mathbf E^2
-
Z_B\,\mathbf B^2
\right]d^4x+\cdots.
\]

The collective gauge speed is

\[
\boxed{c_\gamma^2=\frac{Z_B}{Z_E}.}
\]

This creates a direct computational connection between Debts 1 and 3.

With the convention

\[
S_{\mathrm{gauge}}
=
-\frac1{4g_R^2}
\int F_{\mu\nu}^aF^{a\mu\nu}\,d^4x,
\]

where \(F\) is constructed from a connection with the chosen fixed generator normalization,

\[
Z_{\mathrm{kin}}=\frac1{g_R^2}.
\]

Then

\[
\alpha_R=\frac{g_R^2}{4\pi},
\qquad
\alpha_R^{-1}=4\pi Z_{\mathrm{kin}}.
\]

In that convention,

\[
\alpha_U^{-1}=8\pi
\]

requires

\[
\boxed{Z_{\mathrm{kin}}(M_*)=2.}
\]

This is only meaningful after establishing the microscopic normalization of the connection and generator traces. A rescaling of \(A_\mu\) otherwise changes the numerical kinetic coefficient.

---

## The most efficient joint gate: `RCA-GAUGE-CONE-1`

Use the same finite-density ensemble and dynamical response instrument as Debt 1.

Apply a weak source at controlled lattice momenta and frequencies.

Measure

\[
\langle J_\mu^a(q)\rangle_A
-
\langle J_\mu^a(q)\rangle_0
=
K_{\mu\nu}^{ab}(q)A_\nu^b(q)
+
O(A^2).
\]

Use paired positive and negative source amplitudes to isolate linear response:

\[
K_{\mu\nu}A_\nu
\simeq
\frac{
\langle J_\mu\rangle_{+A}-
\langle J_\mu\rangle_{-A}}
{2}.
\]

The calculation must include the derivative of the current operator itself when it depends on the source.

Measure separately:

- pure gauge response;
- longitudinal response;
- transverse electric stiffness;
- transverse magnetic stiffness;
- non-Abelian generator normalization;
- pole residue and damping;
- static susceptibility;
- frequency and momentum dependence.

A response to an externally supplied source does not yet establish an emergent dynamical gauge field. Also establish the self-consistent propagator and the physical gauge constraints.

---

## Running and matching

After the physical kinetic term is established, compute a step-scaling function in a specified renormalization scheme.

With

\[
\beta(g)=\mu\frac{dg}{d\mu}
=
-\frac{b_0}{16\pi^2}g^3+\cdots,
\]

one has

\[
\frac{d}{d\ln\mu}\frac1{g^2}
=
\frac{b_0}{8\pi^2}+\cdots.
\]

Thus

\[
Z_{\mathrm{kin}}(s\mu)-Z_{\mathrm{kin}}(\mu)
=
\frac{b_0}{8\pi^2}\ln s+\cdots.
\]

The sign and coefficient depend on the convention and actual active field content.

The supplied steelman already records a concrete failed matching:

\[
\Delta(1/\alpha_U)=-8/\pi,
\]

giving

\[
1/\alpha_U=22.586
\]

and no partner scale in the tested matching prescription.

That result must remain recorded as a failed quantitative prediction until a different matching prescription is derived from the microscopic dynamics. Changing the matching prescription merely because the original one fails is not a derivation.

In particular, threshold corrections must be computed from the actual spectrum and couplings:

\[
\alpha_i^{-1}(\mu)
=
\alpha_U^{-1}
+
\frac{b_i}{2\pi}\ln\frac{\mu}{M_*}
+
\Delta_i^{\mathrm{threshold}}
+
\Delta_i^{\mathrm{matching}}
+\cdots,
\]

with the beta-function convention above.

Every additional threshold introduces a physical obligation:

- identify the excitation;
- derive its mass;
- identify its representation;
- derive its coupling;
- compute its contribution;
- establish its decoupling regime.

An adjustable threshold spectrum can fit a unification relation without explaining it.

The target is therefore not merely a crossing of three extrapolated curves. It is a **microscopically normalized, spectrum-consistent prediction of the three running couplings**.

---

## Proposed Lean theorem family

The efficient formalization separates five logically distinct layers.

### `GAUGE-KIN-1` — Gauge invariance implies the quadratic Ward identity

Let \(\mathcal A\) be the finite-dimensional space of lattice background connections near the reference configuration, and let

\[
D:\mathcal G\longrightarrow\mathcal A
\]

be the linearized gauge-orbit map.

Let

\[
K=\operatorname{Hess}\Gamma(0).
\]

Under the hypotheses that:

1. \(\Gamma\) is twice differentiable;
2. the relevant gauge transformations preserve \(\Gamma\);
3. the reference configuration is stationary;
4. the specified gauge-orbit tangent vectors exist;

prove

\[
\boxed{KD=0.}
\]

For a self-adjoint Hessian,

\[
D^\dagger K=0
\]

follows as well.

The stationarity hypothesis matters for nonlinear gauge actions. Differentiating the invariance identity away from a stationary configuration produces an additional term involving the first derivative of the action and the derivative of the gauge-orbit map.

In momentum space, the appropriate translation-invariant specialization yields the lattice Ward identity.

The first implementation need not formalize a functional integral. Work entirely with finite-dimensional real vector spaces and a supplied differentiable effective action.

**What this proves:** the quadratic response annihilates infinitesimal gauge directions under explicit hypotheses.

**What this does not prove:** that the physical CIRISHolon ensemble possesses such an effective action, that its transverse Hessian is nonzero, or that the Hessian describes a dynamical field.

### `GAUGE-KIN-2` — Ward identity does not imply positive kinetic stiffness

Prove a negative theorem explicitly.

For any linearized gauge map \(D\), take

\[
K=0.
\]

Then

\[
KD=0,
\]

but for every nonzero transverse vector \(v\),

\[
\langle v,Kv\rangle=0.
\]

A stronger version allows nonzero higher-derivative response:

\[
K(q)
=
\lambda q^2
\left(q^2I-qq^\dagger\right).
\]

This response is transverse but has vanishing ordinary two-derivative kinetic coefficient.

Thus even

\[
K\neq0
\]

together with transversality is insufficient.

The required conclusion is a statement about the **leading infrared order** of the transverse response.

This theorem is particularly valuable because it prevents the structural covariance results from being promoted accidentally into a gauge-dynamics result later in the proof chain.

### `GAUGE-KIN-3` — Positive transverse stiffness implies a nondegenerate quadratic gauge sector

Let \(P_T(q)\) be the physical transverse projector.

In Euclidean signature, suppose that for sufficiently small nonzero \(q\),

\[
P_TK(q)P_T
=
Z_{\mathrm{kin}}\widehat q^{\,2}P_T+R(q),
\]

with

\[
\|R(q)\|
\leq C\widehat q^{\,4},
\]

and

\[
Z_{\mathrm{kin}}>0.
\]

Then for

\[
C\widehat q^{\,2}
\leq \frac12Z_{\mathrm{kin}},
\]

prove

\[
\boxed{
\langle v,K(q)v\rangle
\geq
\frac12Z_{\mathrm{kin}}\widehat q^{\,2}\|v\|^2
}
\]

for every transverse \(v\).

Consequently, the restriction of the quadratic kernel to the transverse subspace is invertible at nonzero sufficiently small momentum, with

\[
\left\|K_T(q)^{-1}\right\|
\leq
\frac{2}{Z_{\mathrm{kin}}\widehat q^{\,2}}.
\]

This is an efficient finite-dimensional operator inequality for Lean.

It establishes the mathematical consequence of a positive leading coefficient. It does not establish that coefficient from the RCA.

There is a further important distinction here:

- invertibility of the transverse Euclidean kernel;
- existence of a physical real-time massless excitation;
- positivity of its physical spectral weight;
- absence of an instability;
- survival of that excitation in the interacting limit.

These are separate obligations. Euclidean coercivity alone does not discharge all of them.

### `GAUGE-KIN-4` — Electric and magnetic stiffness determine the quadratic cone

Suppose that the physical transverse inverse propagator has the expansion

\[
D_T^{-1}(\omega,\mathbf k)
=
Z_E\omega^2
-
Z_B|\mathbf k|^2
+
R(\omega,\mathbf k),
\]

where

\[
Z_E>0,\qquad Z_B>0,
\]

and the remainder is of strictly higher order along the relevant low-energy branch.

Given a gapless pole branch satisfying the stated remainder bound, prove

\[
\boxed{
\lim_{|\mathbf k|\to0}
\frac{\omega(\mathbf k)^2}{|\mathbf k|^2}
=
\frac{Z_B}{Z_E}.
}
\]

A quantitative version is even more useful.

For a measured or certified branch satisfying

\[
\left|
Z_E\omega^2-Z_B|\mathbf k|^2
\right|
\leq
\varepsilon|\mathbf k|^2,
\]

prove

\[
\left|
\frac{\omega^2}{|\mathbf k|^2}
-
\frac{Z_B}{Z_E}
\right|
\leq
\frac{\varepsilon}{Z_E}.
\]

For example, the scalar arithmetic core can be formalized directly:

```lean
import Mathlib

theorem gaugeCone_error
    (ZE ZB omega2 k2 ε : ℝ)
    (hZE : 0 < ZE)
    (hk : 0 < k2)
    (hres : |ZE * omega2 - ZB * k2| ≤ ε * k2) :
    |omega2 / k2 - ZB / ZE| ≤ ε / ZE := by
  have hZEne : ZE ≠ 0 := ne_of_gt hZE
  have hkne : k2 ≠ 0 := ne_of_gt hk
  have heq :
      omega2 / k2 - ZB / ZE =
        (ZE * omega2 - ZB * k2) / (ZE * k2) := by
    field_simp
    <;> ring
  rw [heq, abs_div, abs_of_pos (mul_pos hZE hk)]
  apply (div_le_iff₀ (mul_pos hZE hk)).2
  calc
    |ZE * omega2 - ZB * k2| ≤ ε * k2 := hres
    _ = ε / ZE * (ZE * k2) := by
      field_simp
```

This is proposed Lean source, not a claim of a repository-checked compilation.

Its mathematical purpose is to turn an independently established response estimate into a certified cone estimate without performing the simulation inside Lean.

The higher-level theorem must retain the physical assumptions concerning the existence and identification of the branch.

In particular, a finite-density medium can have screening, Landau damping, nonanalytic response or a plasma gap. In such a phase, the displayed analytic expansion need not hold.

That is a physical test, not a Lean inconvenience.

### `GAUGE-KIN-5` — Fixed normalization determines the coupling

With a fixed connection normalization, define

\[
g_R^2=\frac1{Z_{\mathrm{kin}}},
\qquad
\alpha_R=\frac{g_R^2}{4\pi}.
\]

Then prove

\[
\boxed{
\alpha_R^{-1}=4\pi Z_{\mathrm{kin}}.
}
\]

In particular,

\[
Z_{\mathrm{kin}}=2
\iff
\alpha_R^{-1}=8\pi.
\]

The arithmetic is trivial:

```lean
import Mathlib

noncomputable def alphaOfZ (Z : ℝ) : ℝ :=
  (1 / Z) / (4 * Real.pi)

theorem alphaOfZ_inv (Z : ℝ) (hZ : 0 < Z) :
    (alphaOfZ Z)⁻¹ = 4 * Real.pi * Z := by
  unfold alphaOfZ
  have hπ : Real.pi ≠ 0 := Real.pi_ne_zero
  have hZne : Z ≠ 0 := ne_of_gt hZ
  field_simp

theorem alphaOfZ_two :
    (alphaOfZ 2)⁻¹ = 8 * Real.pi := by
  rw [alphaOfZ_inv 2 (by norm_num)]
  ring
```

The theorem must be attached to a normalization structure carrying at least:

- the Lie-algebra generators;
- their trace pairing;
- the connection convention;
- the microscopic charge assignment;
- the renormalization prescription;
- the scale at which the coefficient is evaluated.

Otherwise the value \(2\) can be manufactured by redefining the field.

**The hard theorem is not the arithmetic theorem.**

The hard theorem is

\[
\boxed{
Z_{\mathrm{kin}}^{\mathrm{RCA}}
(M_*;\text{fixed normalization})=2.
}
\]

There is no derivation of that equality in the supplied structural results.

### `GAUGE-RG-1` — Certified step scaling and accumulated error

For a scale sequence

\[
\mu_0<\mu_1<\cdots<\mu_n,
\]

let

\[
Z_j=Z_{\mathrm{kin}}(\mu_j).
\]

Suppose that individual step estimates satisfy

\[
\left|
Z_{j+1}-Z_j-\delta_j
\right|
\leq\varepsilon_j.
\]

Then prove

\[
\boxed{
\left|
Z_n-Z_0-\sum_{j=0}^{n-1}\delta_j
\right|
\leq
\sum_{j=0}^{n-1}\varepsilon_j.
}
\]

This is a telescoping sum and triangle inequality.

The useful specialization is

\[
\delta_j
=
\frac{b_j}{8\pi^2}
\ln\frac{\mu_{j+1}}{\mu_j}
+
\Delta_j^{\mathrm{threshold}}
+
\Delta_j^{\mathrm{higher}},
\]

where all contributions are expressed in the \(Z\) convention.

The theorem provides a clean interface between:

1. a finite-density response calculation;
2. renormalization-group matching;
3. a certified interval for the physical coupling.

It does not establish the beta coefficients, the threshold spectrum or the validity of perturbation theory.

Those have to come from the dynamical theory.

### `GAUGE-RG-2` — Normalization-preserving unification test

Introduce three physically normalized sectors, with the appropriate embedding normalization for the Abelian factor.

At a common matching scale, define

\[
Z_i^*=Z_i(M_*)-\Delta_i^{\mathrm{match}}.
\]

Given certified intervals

\[
Z_i^*\in[\ell_i,u_i],
\]

prove that a common coefficient \(Z_U\) exists within all three intervals exactly when

\[
\boxed{
\max_i\ell_i\leq\min_i u_i.
}
\]

For the specific RCA prediction,

\[
Z_U=2,
\]

the stronger test is

\[
\boxed{
\forall i,\quad \ell_i\leq2\leq u_i.
}
\]

The second condition is not equivalent to the first.

A theory can exhibit unification at the wrong coupling.

The corresponding formalization should therefore distinguish:

```text
CommonCouplingExists
CommonCouplingAtPredictedScale
CommonCouplingEqualsPredictedValue
ObservedLowEnergyCouplingsRecovered
```

None should be an alias for another.

---

## Minimal kernel gate

### `RCA-GAUGE-KIN-1`

Do not begin with a full cosmological population.

Begin with the smallest physically faithful periodic ensemble capable of carrying:

- relative propagation;
- the actual encounter dynamics;
- spatially varying transported subspaces;
- independent local frame choices;
- nontrivial holonomy;
- a specified background-source insertion;
- a physical transverse response.

The source must enter the microscopic evolution law, not merely the diagnostic used to read its output.

### Stage A — Exact implementation controls

Before measuring a kinetic coefficient, require:

| Control | Required result |
|---|---|
| Evolution norm or probability | Preserved to the declared numerical tolerance |
| Local frame change | Covariance of the implemented microscopic map |
| Pure-gauge background | Gauge-invariant observables unchanged, subject to boundary conditions |
| Source reversal | Correct odd/even response decomposition |
| Zero-interaction limit | Agreement with the analytically specified control |
| Fixed common translation | No spurious relative dynamics |
| Static encounter partition | Agreement with the static-partition reference implementation where applicable |
| Small-volume reference | Agreement with an independent exact implementation |

A failure here invalidates the physical response calculation.

### Stage B — Minimal response measurement

Use several nonzero momenta, both frequency and spatial probes, and multiple source amplitudes.

At minimum measure:

\[
K_T(\omega,0),
\qquad
K_T(0,\mathbf k),
\qquad
K_T(\omega,\mathbf k).
\]

Estimate \(Z_E\) and \(Z_B\) independently.

The ratio

\[
\frac{Z_B}{Z_E}
\]

must agree with the independently measured transverse pole cone within the complete uncertainty budget.

A successful fit at one lattice size and one momentum does not establish a derivative expansion. Vary:

\[
L,\quad \rho,\quad \delta A,\quad T_{\mathrm{obs}},
\quad \mathbf k,\quad\omega,
\]

and, where a microscopic refinement exists, the effective lattice spacing.

Separate physical density dependence from finite-volume dependence.

### Stage C — Dynamical gauge-field test

The response measured so far may be the susceptibility of matter to a nondynamical source.

The next gate must establish a physical collective gauge sector.

Require:

1. a self-consistent equation for the connection or its equivalent collective variable;
2. the physical constraint structure;
3. a transverse propagator;
4. positive physical spectral weight;
5. controlled gap and damping behavior;
6. consistency of the response-derived and pole-derived propagation laws.

A nondynamical background with a nonzero polarization tensor passes Stage B but fails Stage C.

### Stage D — Coupling normalization and running

Only after Stages A–C:

1. specify a finite-volume renormalized coupling;
2. calculate its relation to the physically normalized connection;
3. compute at least two successive scale transformations;
4. establish the relevant thermodynamic and scaling limits;
5. compare the resulting step scaling with the claimed active spectrum;
6. perform threshold matching;
7. test the predicted matching value without refitting it.

Use a nonperturbative step-scaling observable when perturbation theory is not justified.

For non-Abelian sectors, a two-point function alone is not sufficient to establish the full interacting gauge theory. The appropriate higher-point identities, self-interactions, charge universality and physical constraints must also be checked.

### Acceptance matrix

| Result | Interpretation |
|---|---|
| Covariance only | Structural gauge redundancy |
| Nontrivial Wilson loops | Nonflat projected transport |
| Nonzero transverse response | Physical polarizability |
| Positive \(Z_E,Z_B\) | Candidate quadratic kinetic sector |
| Physical transverse pole | Candidate propagating gauge excitation |
| Correct normalized \(Z_{\mathrm{kin}}\) | Coupling prediction at one scale |
| Correct step scaling | Running-coupling evidence |
| Correct thresholds and all low-energy couplings | Quantitative gauge-sector closure, subject to controlled limits |

The progression is strict. No earlier row implies all later rows.

---

## Debt 3 verdict

**The relational reformulation supplies a plausible mathematical location for a gauge connection. It does not yet supply the physical gauge action.**

The most efficient route is to combine Debts 1 and 3 into one carefully normalized dynamical response experiment.

The principal new numerical observable is not another plaquette trace.

It is

\[
\boxed{
K_{\mu\nu}^{ab}(\omega,\mathbf k)
}
\]

together with the physical collective propagator and the microscopic normalization of its connection.

The principal new formalization is not another covariance theorem.

It is the conditional chain

\[
\begin{aligned}
&\text{Gauge invariance and stationarity}\\
&\Longrightarrow \text{Ward identity}\\[2mm]
&+\ \text{positive infrared transverse stiffness}\\
&\Longrightarrow \text{nondegenerate quadratic sector}\\[2mm]
&+\ \text{physical pole and controlled remainder}\\
&\Longrightarrow \text{gauge propagation cone}\\[2mm]
&+\ \text{fixed normalization}\\
&\Longrightarrow \text{renormalized coupling}\\[2mm]
&+\ \text{certified step scaling and matching}\\
&\Longrightarrow \text{low-energy coupling predictions}.
\end{aligned}
\]

Every added hypothesis in this chain is a physical obligation.

In particular,

\[
\text{transport covariance}
\not\Longrightarrow
Z_{\mathrm{kin}}=2.
\]

---

# 3.4 Debt 4 — Row 14 Matter over antimatter, Row 13 Neutrino mass values, and Row 18 Early universe and its ripples

These three rows should not be treated as independent numerical projects.

They share several upstream dependencies:

- the physical excitation spectrum;
- the physical mass operator;
- the interaction vertices;
- the CP-odd invariants;
- finite-density evolution;
- the thermodynamic state;
- the expansion or dilution law;
- the conversion between microscopic and physical units.

Nevertheless, their final observables are mathematically distinct.

A successful CP calculation cannot close neutrino masses.

A successful baryogenesis calculation cannot establish the primordial perturbation spectrum.

A successful homogeneous cosmology cannot establish the observed ripples.

The most efficient architecture is therefore a **shared dynamical core with three separate observable closures**.

---

# 3.4.1 Debt 4 — Row 14: Matter over antimatter

## The precise target

The late-time baryon-to-photon ratio is approximately

\[
\boxed{
\eta_B
=
\frac{n_B-n_{\bar B}}{n_\gamma}
\simeq6.1\times10^{-10}.
}
\]

The target value and uncertainty in the final gate should be frozen to a specified observational likelihood and cosmological model.

It is frequently more convenient to calculate the comoving baryon yield,

\[
Y_{\Delta B}
=
\frac{n_B-n_{\bar B}}{s},
\]

where \(s\) is the entropy density.

For the standard late thermal history,

\[
\frac{s_0}{n_{\gamma,0}}\simeq7.04,
\]

so

\[
\boxed{
Y_{\Delta B}^{\mathrm{obs}}
\simeq8.7\times10^{-11}.
}
\]

The factor \(7.04\) is not a universal arithmetic identity. It depends on the thermal history and relativistic species.

If the RCA predicts a different thermal history, this conversion must be recomputed.

---

## What the existing CP result establishes

A CP-odd invariant or a proof that the relevant representation admits nontrivial CP phases establishes a necessary structural possibility.

For example, if an appropriate mixing invariant satisfies

\[
J\neq0,
\]

then the relevant mixing structure cannot be made entirely CP-real by the allowed field rephasings, subject to the usual nondegeneracy and physical-identification hypotheses.

This is important.

It removes a symmetry obstruction.

It does not establish that:

\[
\Gamma(X\to f)
\neq
\Gamma(\bar X\to\bar f),
\]

for a physically available reaction.

Even less does it establish

\[
n_B-n_{\bar B}\neq0.
\]

There are multiple intervening steps.

A CP-odd phase can exist while:

- all baryon-number-changing processes are absent;
- the relevant interference term vanishes;
- the required on-shell or dynamical phase is absent;
- the CP asymmetry cancels after summing channels;
- washout erases the asymmetry;
- the initial state is exactly stationary;
- the produced charge is not baryon number;
- subsequent entropy production dilutes the asymmetry below observation.

The existing CP non-obstruction theorem should remain classified as a structural theorem.

---

## First correction: the branching-probability arithmetic

The quantitative discrepancy already identified in the supplied baryogenesis gate must be corrected before any further interpretation.

For normalized channel probabilities \(p_i\) and assigned charges \(b_i\), the expected charge is

\[
Q=\sum_i b_i p_i.
\]

For two channels,

\[
Q=b_1p+b_2(1-p).
\]

Thus, comparing two distributions with first-channel probabilities \(p\) and \(\bar p\),

\[
\boxed{
Q(p)-Q(\bar p)
=
(b_1-b_2)(p-\bar p).
}
\]

For example:

- If the charges are \(1,0\), the difference is \(p-\bar p\).
- If the charges are \(1,-1\), the difference is \(2(p-\bar p)\).

These are different physical charge assignments.

A further factor of two can arise from changing the normalization from charge per parent to charge per parent–antiparent pair.

Those conventions must not be mixed.

Let a parent \(X\) have channel charges \(b_i\), with its conjugate decays carrying charges \(-b_i\). For one \(X\bar X\) pair,

\[
\Delta B_{\mathrm{pair}}
=
\sum_i b_i(p_i-\bar p_i).
\]

For the mean asymmetry per parent in an initially symmetric parent ensemble,

\[
\epsilon_B
=
\frac12\sum_i b_i(p_i-\bar p_i).
\]

Therefore,

\[
\boxed{
\Delta B_{\mathrm{pair}}=2\epsilon_B.
}
\]

The numerical record must state which quantity it reports.

Under the branching and charge conventions referred to in the cutoff audit, the reported charge difference was twice that obtained from the stated probabilities. The original channel table is not reproduced in the cutoff, so no replacement numerical value should be invented here.

The correct repair is to recompute the entire ledger from the elementary channel probabilities, charge assignments, parent multiplicities and normalization.

Do not repair only the final displayed number.

---

## The correct physical obstruction theorem

Let \(B\) be the physical baryon-number operator and let \(U\) be the microscopic one-step unitary.

If

\[
[U,B]=0,
\]

then

\[
U^\dagger BU=B.
\]

Consequently,

\[
\langle B\rangle_t=\langle B\rangle_0
\]

for every initial state and every time step.

In particular,

\[
\langle B\rangle_0=0
\Longrightarrow
\langle B\rangle_t=0.
\]

A nonzero CP invariant cannot evade this theorem.

That is the first question to settle about the physical encounter operator.

**Does it actually violate the charge claimed to become baryon number?**

If the answer is no, ordinary baryogenesis is impossible in the closed physical sector.

A sequestering mechanism can permit a visible-sector asymmetry while total baryon number remains conserved, but then the theory must explicitly identify the compensating hidden-sector charge and demonstrate the required decoupling.

The audit must not count visible charge separation as total charge creation.

---

## Proposed Lean theorem family

### `BARYON-1` — Exact conserved-charge obstruction

The finite-dimensional operator statement can be proved without any cosmology.

```lean
import Mathlib

theorem conservedCharge
    {R : Type*} [Monoid R]
    (U Udag B : R)
    (hunit : Udag * U = 1)
    (hcomm : B * U = U * B) :
    Udag * B * U = B := by
  calc
    Udag * B * U = Udag * (B * U) := by
      rw [mul_assoc]
    _ = Udag * (U * B) := by rw [hcomm]
    _ = Udag * U * B := by rw [← mul_assoc]
    _ = B := by rw [hunit, one_mul]
```

The use of an abstract monoid is deliberate. The algebraic content does not require a specific matrix library or dimension.

Specialize subsequently to the physical one-step operator and its adjoint.

Then prove by induction that

\[
(U^\dagger)^nBU^n=B.
\]

For density matrices,

\[
\rho_{t+1}=U\rho_tU^\dagger,
\]

the trace-cyclicity specialization gives

\[
\operatorname{Tr}(B\rho_{t+1})
=
\operatorname{Tr}(B\rho_t).
\]

For a quantum channel \(\Phi\), the corresponding criterion is

\[
\Phi^\dagger(B)=B.
\]

That version is required if the effective dynamics involve coarse-graining, a bath or tracing out hidden degrees of freedom.

### `BARYON-2` — CP-symmetric state and CP-equivariant dynamics obstruction

Let \(\mathcal C\) denote the specified CP operation on states.

Suppose

\[
\mathcal C(\rho_0)=\rho_0
\]

and

\[
\mathcal C\circ\Phi
=
\Phi\circ\mathcal C.
\]

Suppose also that the baryon expectation is CP odd:

\[
\mathcal B(\mathcal C\rho)
=
-\mathcal B(\rho).
\]

Then prove

\[
\boxed{
\mathcal B(\Phi^n\rho_0)=0
}
\]

for every \(n\).

This theorem is especially useful because it applies to a general state-update map. It does not require that the effective dynamics be unitary.

The theorem also identifies exactly which hypotheses a successful asymmetry calculation must violate.

### `BARYON-3` — Stationary-state obstruction

If

\[
\Phi(\rho_{\mathrm{eq}})=\rho_{\mathrm{eq}},
\]

then

\[
\mathcal B(\Phi^n\rho_{\mathrm{eq}})
=
\mathcal B(\rho_{\mathrm{eq}}).
\]

If the initial equilibrium state is baryon symmetric, no baryon asymmetry is generated.

This is a rigorous finite-state version of the relevant departure-from-equilibrium obstruction.

It is not, by itself, a proof of every formulation of the Sakharov conditions. In particular, equilibrium mechanisms with modified symmetry assumptions require their own analysis.

### `BARYON-4` — Channel ledger and normalization

Formalize finite channel sums and prove the exact identity

\[
\Delta B_{\mathrm{pair}}
=
\sum_i b_i(p_i-\bar p_i).
\]

The two-channel specialization has a minimal arithmetic implementation:

```lean
import Mathlib

theorem twoChannel_charge_difference
    (b₁ b₂ p pbar : ℝ) :
    (b₁ * p + b₂ * (1 - p)) -
    (b₁ * pbar + b₂ * (1 - pbar)) =
    (b₁ - b₂) * (p - pbar) := by
  ring
```

A complete channel structure should additionally require

\[
p_i\geq0,\qquad
\bar p_i\geq0,
\]

and

\[
\sum_i p_i=\sum_i\bar p_i=1.
\]

An immediate theorem is

\[
\sum_i(p_i-\bar p_i)=0.
\]

Therefore, a change in one branching fraction requires compensation elsewhere.

If every accessible channel carries the same charge,

\[
b_i=b,
\]

then

\[
\Delta B_{\mathrm{pair}}=0.
\]

This is another inexpensive and highly useful obstruction theorem.

### `BARYON-5` — Exact source and washout recursion

Suppose a justified kinetic reduction yields

\[
Y_{n+1}
=
(1-W_n)Y_n+S_n,
\]

where \(Y_n\) is a baryon or appropriate precursor yield,

\[
0\leq W_n\leq1,
\]

and \(S_n\) is the source increment.

Then prove

\[
\boxed{
Y_N=
Y_0\prod_{j=0}^{N-1}(1-W_j)
+
\sum_{i=0}^{N-1}
S_i
\prod_{j=i+1}^{N-1}(1-W_j).
}
\]

This is an exact discrete identity.

It immediately gives the bound

\[
|Y_N|
\leq
|Y_0|+\sum_{i=0}^{N-1}|S_i|.
\]

It also proves that a nonzero source need not leave a nonzero final asymmetry.

For example, complete washout after source extinction erases the result.

A quantitative error theorem is equally straightforward.

For two source/washout trajectories with the same washout factors,

\[
|Y_N-\widetilde Y_N|
\leq
|Y_0-\widetilde Y_0|
+
\sum_i|S_i-\widetilde S_i|.
\]

For different washout trajectories, include the additional errors

\[
\sum_i|W_i-\widetilde W_i|\,|\widetilde Y_i|.
\]

The multi-species extension replaces scalar survival factors by ordered products of transfer matrices. That is the appropriate version when flavor-dependent washout, spectators or multiple conserved charges matter.

### `BARYON-6` — Entropy conversion and observational interval

Suppose

\[
Y_{\Delta B}\in[Y_-,Y_+],
\qquad
r_\gamma=\frac{s}{n_\gamma}\in[r_-,r_+],
\]

with all endpoints nonnegative.

Then

\[
\boxed{
\eta_B\in[r_-Y_-,r_+Y_+].
}
\]

The final gate must compare this interval with the specified observational interval.

Distinguish:

- exclusion;
- compatibility;
- a sufficiently precise quantitative prediction.

An interval of the form

\[
0\leq\eta_B\leq10^{-3}
\]

contains the observed result but is not a successful explanation of its magnitude.

---

## Minimal kernel gate

### `RCA-BARYON-1`

There is no reason to begin by trying to resolve a \(10^{-10}\) statistical imbalance directly in a giant population.

That is computationally inefficient and can be misleading.

For an order-one charge observable, ordinary independent sampling resolves a mean of order \(10^{-10}\) only after roughly

\[
N_{\mathrm{eff}}\sim10^{20}
\]

samples at signal-to-noise ratio of order one.

Correlations generally reduce the effective sample size.

The efficient route is to calculate the microscopic asymmetry and the macroscopic efficiency separately.

### Stage A — Exact charge audit

Construct the physical charge operator \(B\).

For every elementary gate \(U_j\), calculate

\[
\Delta B_j=U_j^\dagger BU_j-B.
\]

If all elementary gates conserve \(B\), the complete circuit conserves \(B\).

Stop the baryogenesis run.

No increase in population or duration can generate the missing violation.

If some gates violate \(B\), calculate the complete step as well. Individual violations can cancel in a composite evolution.

Record the exact conserved charges, including any \(B-L\)-type combination claimed by the model.

### Stage B — Minimal CP-paired reaction calculation

Construct the smallest physical scattering or reaction sector supporting interference between distinct amplitudes.

For a reaction channel \(f\), calculate

\[
\Delta P_f
=
P(X\to f)-P(\bar X\to\bar f).
\]

For an amplitude decomposition

\[
\mathcal A_f=\sum_j a_j e^{i(\delta_j+\phi_j)},
\]

and the corresponding conjugate process with

\[
\phi_j\mapsto-\phi_j,
\]

one obtains, under that decomposition,

\[
|\mathcal A_f|^2-|\overline{\mathcal A}_f|^2
=
-4\sum_{i<j}
a_i a_j
\sin(\delta_i-\delta_j)
\sin(\phi_i-\phi_j).
\]

A complex mixing phase alone is insufficient in this conventional direct rate-asymmetry mechanism.

One needs the relevant additional dynamical phase and interference.

Oscillation-based mechanisms can realize the required dynamics differently; they should be treated using their actual coherent evolution rather than forced into a decay-rate formula.

Use:

- paired CP-conjugate initial states;
- identical numerical schedules;
- common random numbers where valid;
- exact amplitude evaluation for the smallest sectors;
- charge-weighted complete final-state sums;
- higher precision or interval arithmetic where cancellations dominate.

A nonzero asymmetry must survive summation over all relevant channels.

### Stage C — Finite-density source and washout

Measure or derive the reaction rates governing the relevant yields.

A schematic kinetic equation is

\[
\frac{dY_{\Delta B}}{dz}
=
S(z)-W(z)Y_{\Delta B},
\]

with

\[
z=\frac{M}{T}
\]

when a meaningful mass and temperature have been established.

The source \(S\) must actually be calculated from microscopic reactions and the departure of the distribution from equilibrium.

It must not be inserted as the desired baryon yield.

Likewise, calculate the washout terms from the reverse and competing processes, with the appropriate equilibrium and unitarity consistency conditions.

The effective kinetic description must be validated against the finite-density dynamics in a regime where both are computationally accessible.

### Stage D — Freeze-out and dilution

Determine the competition between reaction rates and expansion:

\[
\Gamma_{\mathrm{wash}}(T)
\quad\text{versus}\quad
H(T).
\]

The often-used condition

\[
\Gamma_{\mathrm{wash}}(T_f)\sim H(T_f)
\]

is an approximate freeze-out diagnostic, not a replacement for solving the kinetic evolution when freeze-out is broad or several processes compete.

Calculate:

\[
Y_{\Delta B}^{\mathrm{final}},
\qquad
\frac{s_0}{n_{\gamma,0}},
\qquad
\eta_B^{\mathrm{pred}}.
\]

If a lepton asymmetry is converted into a baryon asymmetry, derive the conversion mechanism and coefficient from the physical active spectrum and equilibrium constraints.

Do not import a Standard Model sphaleron conversion coefficient into an RCA sector that has not been shown to reproduce the required anomaly and thermal dynamics.

---

## Honest physical obstruction

The present structural CP result does not yet demonstrate:

\[
[U,B]\neq0.
\]

It does not establish a charge-weighted reaction asymmetry.

It does not establish departure from equilibrium, washout survival or the observed final yield.

The strongest efficient next calculation is therefore the **exact physical charge-commutator audit**, followed by a complete CP-paired few-body reaction calculation.

These are substantially cheaper and more discriminating than a large-population asymmetry count.

### Debt 4 closure criterion

\[
\boxed{
\begin{gathered}
\text{Physical baryon identification}\\
+\ \text{charge-generation mechanism}\\
+\ \text{physical CP-odd source}\\
+\ \text{nonequilibrium dynamics}\\
+\ \text{controlled washout}\\
+\ \text{thermal and entropy history}\\
\Longrightarrow
\eta_B^{\mathrm{pred}}\simeq6.1\times10^{-10}.
\end{gathered}
}
\]

Every term above must be supplied by the theory, a separately declared physical input, or a validated bridge calculation.

Only the first route constitutes a fully endogenous derivation.

---

# 3.4.2 Row 13 — Neutrino mass values

## The exact distinction

There are at least six different claims that can be made about neutrinos:

1. a neutral sector exists;
2. three physical neutrino species exist;
3. their mass operator is allowed by the symmetry structure 4. a nonzero neutrino mass operator is dynamically generated;
5. its three physical eigenvalues and their ordering are determined;
6. their absolute values in eV, squared-mass splittings and mixing observables agree with experiment.

These are successive claims of increasing strength.

In particular,

\[
\boxed{
\text{Three neutral channels}
\not\Longrightarrow
\text{three nonzero physical neutrino masses}.
}
\]

Nor does the existence of an admissible mass term determine its coefficient.

The latter is precisely the quantitative problem posed by Row 13.

---

## The correct mathematical target

Let

\[
U_{\nu,\mathrm{eff}}(\mathbf k)
\]

denote the effective evolution on the **physically identified, retained neutral fermion sector**, after the required relational reduction.

Suppose its relevant positive-frequency branches satisfy

\[
U_{\nu,\mathrm{eff}}(\mathbf k)v_i(\mathbf k)
=
e^{-i\theta_i(\mathbf k)}v_i(\mathbf k),
\qquad i=1,2,3.
\]

The required low-energy dispersion is

\[
E_i(\mathbf p)^2
=
c^2|\mathbf p|^2+m_i^2c^4
+
R_i(\mathbf p),
\]

with a controlled remainder that vanishes in the relevant continuum limit.

Writing \(\tau\) for the physical duration of one effective step, the candidate rest masses are

\[
m_i
=
\frac{\hbar}{c^2}
\lim_{\mathrm{continuum}}
\frac{|\widetilde\theta_i(\mathbf0)|}{\tau},
\]

where \(\widetilde\theta_i\) is the physically selected, consistently unwrapped quasienergy branch relative to the appropriate vacuum.

The branch qualification is essential.

A Floquet eigenphase determines energy only modulo

\[
\frac{2\pi\hbar}{\tau}.
\]

A finite-dimensional eigenphase is not, without further identification, a physical particle mass.

For a genuinely massless branch, the same definition should return zero. The theorem must not assume positivity of all three masses merely to manufacture the desired conclusion.

---

## What must be predicted

At minimum:

\[
\boxed{
(m_1,m_2,m_3)
}
\]

and consequently

\[
\begin{aligned}
\Delta m_{21}^2&=m_2^2-m_1^2,\\
\Delta m_{31}^2&=m_3^2-m_1^2,\\
\Sigma m_\nu&=m_1+m_2+m_3.
\end{aligned}
\]

Representative experimental scales are

\[
\Delta m_{21}^2
\sim 7.4\times10^{-5}\ \mathrm{eV}^2,
\]

\[
|\Delta m_{3\ell}^2|
\sim 2.5\times10^{-3}\ \mathrm{eV}^2,
\]

in the conventional \(c=1\) notation.

These are validation targets, not permissible hidden inputs to a claimed prediction.

Even perfect reproduction of both splittings leaves the absolute mass scale undetermined.

For example, under normal ordering,

\[
\begin{aligned}
m_1&=m_0,\\
m_2&=\sqrt{m_0^2+\Delta m_{21}^2},\\
m_3&=\sqrt{m_0^2+\Delta m_{31}^2}.
\end{aligned}
\]

The free quantity \(m_0\) is exactly what a complete mass-value derivation must eliminate.

---

## Exact minimal Lean theorem

The first useful formal target is the uniqueness of physical mass extraction from a convergent, physically normalized quasienergy sequence.

The following is a minimal Lean 4/mathlib theorem specification with proof, rather than a claim that the corresponding RCA bridge has already been formalized.

```lean
import Mathlib

open Filter Topology

namespace CIRISHolon

noncomputable def gapMass
    (ℏ c : ℝ)
    (τ θ : ℕ → ℝ) (n : ℕ) : ℝ :=
  ℏ * |θ n| / (τ n * c ^ 2)

theorem neutrino_mass_identification
    (ℏ c : ℝ)
    (τ : ℕ → ℝ)
    (θ : Fin 3 → ℕ → ℝ)
    (m predicted : Fin 3 → ℝ)
    (hPhysical : ∀ i,
      Tendsto (gapMass ℏ c τ (θ i))
        atTop (𝓝 (m i)))
    (hRCA : ∀ i,
      Tendsto (gapMass ℏ c τ (θ i))
        atTop (𝓝 (predicted i))) :
    m = predicted := by
  funext i
  exact tendsto_nhds_unique (hPhysical i) (hRCA i)

end CIRISHolon
```

This isolates the exact interface between:

- the physical interpretation theorem;
- the RCA spectral calculation;
- the continuum-limit theorem;
- the mass-vector identification theorem.

The proof is short because uniqueness of limits is standard mathematics.

**The hard result is constructing `hPhysical` and `hRCA` from the RCA rather than postulating them.**

In particular, a completed implementation must separately establish:

\[
\begin{gathered}
\tau_n>0,\qquad c>0,\qquad\hbar>0,\\
\text{physical neutral-sector identification},\\
\text{consistent branch selection},\\
\text{rest-frame and vacuum identification},\\
\text{controlled infinite-volume/continuum limit},\\
\text{shared physical scale calibration}.
\end{gathered}
\]

The theorem deliberately does not conceal those obligations inside a definition of mass.

---

## Minimal numerical gate: `NEUTRINO-GAP-1`

The smallest discriminating experiment is a **neutral-sector spectral calculation**, not a full cosmological simulation.

### Inputs

1. The actual interacting, spin- and charge-resolved RCA evolution.
2. The physically justified retained neutral subspace.
3. The correct vacuum or many-body reference state.
4. A nontrivial mechanism capable of distinguishing the three physical neutral species.
5. The same physical scale conversion used for the other particle sectors.

### Measurements

For increasing lattice sizes and controlled momentum resolution, calculate

\[
\theta_i(\mathbf0;L),
\]

\[
\theta_i(\mathbf k;L),
\]

and, where appropriate, the corresponding poles or spectral peaks of the neutral two-point function.

Extract independently:

\[
m_i(L),\qquad c_i(L),\qquad
\Delta m_{ij}^2(L).
\]

Fit the low-momentum relation

\[
E_i^2(\mathbf p)
=
m_i^2c^4+c_i^2|\mathbf p|^2
+O(|\mathbf p|^4),
\]

with explicit finite-size, truncation and branch-selection uncertainties.

### Mandatory null test

If the physical three-channel operator really has the form

\[
U_{\mathrm{eff}}
=
I_3\otimes V,
\]

and the physical reduction preserves that factorization, then every eigenvalue of \(V\) is repeated three times.

Consequently, corresponding copy branches satisfy

\[
m_1=m_2=m_3,
\]

and hence

\[
\Delta m_{21}^2
=
\Delta m_{31}^2
=
0.
\]

This is an exact obstruction, not a sampling problem.

Nontrivial copy mixing is one possible escape. Dynamically inequivalent sectors or a justified symmetry-breaking mechanism are others.

Merely increasing the number of independently propagated copies is not an escape.

### Pass criterion

`NEUTRINO-GAP-1` passes its structural stage only if:

- three physical neutral branches are identified;
- at least two independent nonzero squared-mass splittings survive controlled extrapolation;
- the branches have the required low-energy dispersion;
- the result is not attributable to finite-size artifacts, arbitrary basis choices or independently fitted channel parameters.

The quantitative stage additionally requires absolute masses in physical units, an ordering, and agreement with independently specified experimental constraints.

A mixing-matrix claim additionally requires the charged-current interaction basis. It does not follow from the mass eigenvalues.

---

## Honest physical obstruction

The supplied copy structure does not presently constitute a neutrino mass-generation mechanism.

In particular:

- neutral does not imply neutrino;
- three copies do not imply three distinct masses;
- a permitted mass operator does not imply a generated coefficient;
- an eigenphase gap does not establish a relativistic rest mass;
- a dimensionless gap does not establish an eV value.

The Dirac-versus-Majorana question is also not resolved by observing a neutral gap. That requires the appropriate field content, charge structure and effective mass operator.

### Row 13 closure criterion

\[
\boxed{
\begin{gathered}
\text{Physical neutrino-sector identification}\\
+\ \text{dynamical mass generation}\\
+\ \text{physical species differentiation}\\
+\ \text{controlled relativistic dispersion}\\
+\ \text{absolute scale calibration}\\
+\ \text{convergent spectral extraction}\\
\Longrightarrow
(m_1,m_2,m_3)_{\mathrm{pred}}.
\end{gathered}
}
\]

The presently supplied structural results do not close this chain.

**Status: open.**

---

# 3.4.3 Row 18 — Early universe and its ripples

## The exact distinction

There are at least seven different claims here:

1. the RCA admits large homogeneous statistical states;
2. such states admit an emergent spatial geometry;
3. their evolution produces a physical expansion history;
4. fluctuations about that history admit gauge-invariant cosmological observables;
5. the microscopic state and dynamics produce a primordial perturbation spectrum;
6. the perturbations propagate through the appropriate thermal and gravitational history;
7. the resulting observable sky agrees with cosmological measurements.

These are not interchangeable.

In particular,

\[
\boxed{
\text{Finite propagation cone}
\not\Longrightarrow
\text{expanding FLRW universe}
\not\Longrightarrow
\text{observed primordial spectrum}.
}
\]

Likewise, a distribution of microscopic cell fluctuations is not automatically a distribution of primordial curvature perturbations.

---

## The correct mathematical target

The background-level target is an emergent effective metric of the form

\[
ds^2=-c^2dt^2+a(t)^2\gamma_{ij}dx^idx^j,
\]

with physically identified scale factor \(a(t)\), curvature and clock.

The theory must then derive, or explicitly adopt as a bridge, an effective background equation such as

\[
H^2
=
\frac{8\pi G}{3}\rho
-\frac{Kc^2}{a^2}
+\frac{\Lambda c^2}{3}
+\mathcal E_{\mathrm{RCA}},
\]

where

\[
H=\frac{\dot a}{a},
\]

\(\rho\) is mass-equivalent density, and \(\mathcal E_{\mathrm{RCA}}\) is a derived correction with controlled magnitude.

A merely time-dependent lattice size is insufficient.

Expansion must be shown to correspond to physical distance, clock and redshift measurements.

---

## The perturbation-level target

Let \(\mathcal R(\mathbf x)\) be the physically identified comoving curvature perturbation.

For statistically homogeneous and isotropic perturbations, define

\[
\left\langle
\mathcal R_{\mathbf k}
\mathcal R_{\mathbf k'}^*
\right\rangle
=
(2\pi)^3
\delta^{(3)}(\mathbf k-\mathbf k')
\frac{2\pi^2}{k^3}
\mathcal P_{\mathcal R}(k).
\]

The theory must derive

\[
\boxed{
\mathcal P_{\mathcal R}(k)
}
\]

from a specified microscopic state and its evolution.

Near a pivot scale \(k_*\), the conventional observational parametrization is

\[
\mathcal P_{\mathcal R}(k)
=
A_s
\left(\frac{k}{k_*}\right)^{
n_s-1+\frac12\alpha_s\ln(k/k_*)+\cdots}.
\]

Representative validation targets are

\[
A_s\sim2.1\times10^{-9},
\qquad
n_s\sim0.965,
\]

at a conventional pivot such as

\[
k_*=0.05\ \mathrm{Mpc}^{-1}.
\]

The tensor spectrum and tensor-to-scalar ratio,

\[
r(k_*)=
\frac{\mathcal P_T(k_*)}
{\mathcal P_{\mathcal R}(k_*)},
\]

must also be calculated or bounded if the theory claims a complete account of primordial perturbations.

Neither scale invariance nor an approximately Gaussian random field is sufficient to establish the observed spectrum.

---

## From primordial perturbations to the sky

For statistically isotropic scalar perturbations in the standard linear transfer framework,

\[
C_\ell^{XY}
=
4\pi\int_0^\infty
\frac{dk}{k}\,
\mathcal P_{\mathcal R}(k)
\Delta_\ell^X(k)
\Delta_\ell^Y(k),
\]

where, for example,

\[
X,Y\in\{T,E\}.
\]

Here the transfer functions encode the effective gravitational, matter, radiation and recombination dynamics.

A derivation of \(\mathcal P_{\mathcal R}\) is therefore not yet a derivation of the observed CMB sky.

Conversely, inserting the measured primordial amplitude and tilt into a standard external transfer solver is not an endogenous derivation of those quantities.

The distinction is:

\[
\boxed{
\text{RCA initial state}
\longrightarrow
\mathcal P_{\mathcal R}
\longrightarrow
C_\ell^{TT},C_\ell^{TE},C_\ell^{EE}
\longrightarrow
\text{observational likelihood}.
}
\]

Each arrow has independent mathematical content.

---

## Exact minimal Lean theorem

The smallest useful formal interface is a certified finite-mode transfer theorem.

Let \(P_i\) and \(Q_i\) be two scalar power estimates on a common mode grid, \(w_i\) quadrature weights, and \(X_i,Y_i\) transfer values with the normalization absorbed into the weights.

Define

\[
C(P)=\sum_i w_iP_iX_iY_i.
\]

Then

\[
|C(P)-C(Q)|
\leq
\sum_i
|w_i(P_i-Q_i)X_iY_i|.
\]

This gives a rigorous propagation of primordial-spectrum error into a finite sky observable.

```lean
import Mathlib

namespace CIRISHolon

noncomputable def skyMode
    {ι : Type*} [Fintype ι]
    (w P X Y : ι → ℝ) : ℝ :=
  ∑ i, w i * P i * X i * Y i

theorem sky_transfer_error
    {ι : Type*} [Fintype ι]
    (w P Q X Y : ι → ℝ) :
    |skyMode w P X Y - skyMode w Q X Y| ≤
      ∑ i, |w i * (P i - Q i) * X i * Y i| := by
  classical
  unfold skyMode
  rw [← Finset.sum_sub_distrib]
  have h :
      (∑ i, (w i * P i * X i * Y i -
             w i * Q i * X i * Y i)) =
      ∑ i, w i * (P i - Q i) * X i * Y i := by
    apply Finset.sum_congr rfl
    intro i _
    ring
  rw [h]
  exact Finset.abs_sum_le_sum_abs _ _

end CIRISHolon
```

This is a genuine mathematical bridge, albeit a small one.

It intentionally does not assume nonnegative transfer cross-products; in particular it accommodates signed \(TE\) contributions.

It does **not** prove:

- the existence of an RCA cosmological background;
- the identification of \(\mathcal R\);
- the primordial spectrum;
- the transfer functions;
- the continuum integral;
- agreement with cosmological data.

Those are separate obligations.

For the continuum theorem, one must additionally control the mode-grid limit, infrared and ultraviolet tails, transfer-function uncertainties and any nonlinear corrections relevant to the claimed accuracy.

---

## Minimal numerical gate: `COSMO-RIPPLE-1`

The efficient first experiment is not a full-resolution CMB rendering.

It is a controlled test of whether the RCA possesses the background and perturbation variables required for cosmology.

### Stage A — Background

For a sequence of increasingly large statistically homogeneous states, extract

\[
a(t),\qquad H(t),\qquad\rho(t),\qquad p(t)
\]

from independently justified physical observables.

Test the effective continuity residual

\[
\mathcal C(t)
=
\dot\rho
+
3H\left(\rho+\frac{p}{c^2}\right),
\]

and a candidate Friedmann residual

\[
\mathcal F(t)
=
H^2-\frac{8\pi G}{3}\rho
+\frac{Kc^2}{a^2}
-\frac{\Lambda c^2}{3}.
\]

A nonzero residual is not automatically fatal if the RCA predicts a specific alternative effective equation. It must, however, be predicted rather than fitted away.

### Stage B — Physical perturbations

Introduce controlled small perturbations of multiple wavelengths and directions.

Measure:

\[
\omega(k),\qquad
\Gamma(k),\qquad
T(k,t),
\]

representing propagation, damping or growth, and mode transfer.

Establish:

- a justified gauge-invariant perturbation variable;
- a linear-response regime;
- controlled directional anisotropy;
- stability against lattice-scale contamination;
- consistent large-volume behavior.

A microscopic occupation-number Fourier transform alone does not pass this stage.

### Stage C — Primordial prediction

Specify the initial state or ensemble independently of the target cosmological spectrum.

Extract

\[
\widehat{\mathcal P}_{\mathcal R}(k)
\]

and test its convergence, amplitude, scale dependence, statistical isotropy and appropriate higher-order statistics.

The calculation must identify the mechanism producing correlations across the relevant physical scales.

An approximate power law over a handful of lattice modes is not sufficient.

### Stage D — Observable sky

Propagate the predicted spectrum through either:

1. an RCA-derived transfer theory; or
2. a separately declared, independently validated effective cosmology bridge.

Calculate at least

\[
C_\ell^{TT},\qquad
C_\ell^{TE},\qquad
C_\ell^{EE},
\]

with uncertainty propagation and comparison against a specified observational likelihood.

The second route is scientifically useful, but remains conditional on the external effective theory.

---

## Honest physical obstruction

No general theorem states that a reversible local automaton dynamically produces the observed expanding universe.

In particular, microscopic reversibility does not select:

- the cosmological initial state;
- the thermodynamic arrow;
- an expanding rather than contracting branch;
- the observed large-scale homogeneity;
- the primordial amplitude;
- the red spectral tilt;
- adiabatic rather than isocurvature perturbations;
- the observed acoustic structure.

There is also a direct interface with Debt 4.

Without a common thermal and expansion history, the baryogenesis calculation and early-universe calculation cannot consistently be regarded as independently completed predictions of the same RCA.

### Row 18 closure criterion

\[
\boxed{
\begin{gathered}
\text{Physical emergent geometry}\\
+\ \text{specified cosmological state}\\
+\ \text{controlled background dynamics}\\
+\ \text{gauge-invariant perturbation theory}\\
+\ \text{primordial fluctuation generation}\\
+\ \text{thermal and gravitational transfer}\\
+\ \text{continuum and statistical control}\\
\Longrightarrow
\mathcal P_{\mathcal R}(k),\,
\mathcal P_T(k),\,
C_\ell^{XY}.
\end{gathered}
}
\]

**Status: open.**

---

# 4. Complete End-to-End Proof Architecture (Question 4)

## 4.1 Do Debts 1–4 plus Rows 13 and 18 exhaust the remainder to 18/18?

**No — not as an unconditional physical derivation.**

They may exhaust the explicitly registered open work packages in the supplied accounting scheme.

That is different from exhausting the mathematical and physical obligations required for an end-to-end theorem.

There are three distinct notions of completion:

| Completion standard | Meaning |
|---|---|
| Registry completion | Every named debt and open row has been administratively closed. |
| Conditional theorem completion | Every row follows from its declared mathematical and physical hypotheses. |
| Endogenous physical completion | The physical hypotheses themselves follow from the common RCA, apart from explicitly declared fundamental inputs. |

Only the third establishes the strongest interpretation of **18/18 derived from the cell rule**.

Closing six named work packages establishes that interpretation only if their closure theorems also discharge every downstream dependency currently being treated conditionally.

The supplied cutoff does not contain the complete 18-row ledger or the exact statements of Debts 1–3. Accordingly, an exact row-number-by-row-number dependency certification, or an assertion that no other dependencies exist, would be unjustified. The following is the required dependency audit of the identifiable claims, preserving the existing debt numbering rather than inventing replacement definitions.

---

## 4.2 Conditional claims inside rows currently marked `derived`

A mathematical theorem may be fully proved while its physical interpretation remains conditional.

That distinction must be represented explicitly in the ledger.

| Claim family | What the structural result can establish | Remaining physical condition |
|---|---|---|
| Microscopic reversibility | Invertibility or unitarity of the specified update | Correct physical state space and implementation correspondence |
| Relational retention | Existence and invariance of a cyclic correlation hull | Identification of that hull with the experimentally accessible sector |
| Closure obstruction | Failure of a proposed autonomous reduction under specified conditions | Selection and physical realization of a valid replacement reduction |
| Transport covariance | Covariance under the specified mathematical transport | Physical equivalence of transported observers, frames and measurements |
| Causal cone | Finite support propagation or an effective numerically measured cone | Universal physical limiting speed and controlled continuum Lorentz behavior |
| Charged propagation | Dispersion of a specified charged-sector operator | Identification with an actual physical charged excitation |
| Spin | A representation carrying the required algebraic structure | Physical rotation behavior, effective field identification and statistics |
| Charge | Conserved labels or symmetry generators | Physical normalization, interaction and measured charge assignment |
| Multiple generations | Multiplicity or repeated representation structure | Dynamical species differentiation, mass splitting and interaction-basis mixing |
| Particle masses | Spectral gaps or dimensionless ratios | Physical pole identification, renormalization, common scale and continuum convergence |
| Gauge structure | Group, algebra or local covariance identities | Dynamical gauge fields, physical couplings, effective interactions and anomaly consistency |
| CP | CP violation is not algebraically prohibited | A nonzero physical CP-odd observable and its magnitude |
| Gravity | Geometric, transport or curvature-compatible structure, where established | Effective gravitational field equations, source coupling and measured gravitational normalization |
| Baryogenesis | Availability of relevant structural ingredients | Physical baryon production, nonequilibrium evolution, survival and final abundance |
| Cosmological observables | Admissible large-scale or statistical constructions | Common cosmological dynamics, state selection, perturbation generation and observational transfer |

This is a dependency classification, not a claim that every listed structural theorem appears in the supplied Lean repository.

The important point is that none of the right-hand-column statements follows merely from the corresponding left-hand-column statement.

### Required ledger correction

Every `derived` row should have at least three machine-readable fields:

```text
mathematical_status
physical_bridge_status
quantitative_validation_status
```

For example:

```text
mathematical_status             = proved
physical_bridge_status          = conditional
quantitative_validation_status  = open
```

This is substantially more informative than a single Boolean `derived`.

---

## 4.3 The exact master theorem chain

The correct architecture is:

\[
\boxed{
\begin{array}{c}
\text{Axioms / Inputs}\\
\downarrow\\
\text{Layer A: exact microscopic and structural mathematics}\\
\downarrow\\
\text{Layer B: implementation and numerical validation}\\
\downarrow\\
\text{Layer C: dynamical and analytic bridge theorems}\\
\downarrow\\
\text{Master physical predictions}\\
\downarrow\\
\text{Joint observational validation}
\end{array}
}
\]

There is one crucial qualification.

**Layer B is not generally a deductive premise of Layer C.**

Ordinary numerical experiments supply evidence, reject incorrect models and guide conjectures. They become proof premises only through certified computation, rigorous enclosures, exhaustive finite verification or a proved convergence theorem connecting them to the desired limit.

The architecture is therefore a dependency graph, not an instruction to convert passing simulations into Lean axioms.

---

# 4.4 Axioms / Inputs

Let the complete microscopic specification be

\[
\mathfrak M
=
(\Lambda,\mathcal H,\mathcal N,U,\mathcal G,
\mathcal O,\rho_{\mathrm{init}},\mathcal S).
\]

Its components must be fixed explicitly.

## I1. Microscopic substrate

\[
\Lambda
\]

is the lattice or interaction graph, including its geometry, boundary conditions and allowed refinement sequence.

## I2. Local state space

\[
\mathcal H_x
\]

is the exact local state space, with the global finite-volume state space constructed from the local degrees of freedom.

Where a quantum interpretation is intended,

\[
\mathcal H_\Lambda
=
\bigotimes_{x\in\Lambda}\mathcal H_x
\]

or the explicitly specified constrained alternative.

## I3. Local update

\[
U_\Lambda
\]

is the complete microscopic update, including:

- propagation;
- spin dependence;
- charge dependence;
- encounter conditions;
- interaction phases;
- copy or generation structure;
- the ordering of noncommuting substeps.

For a reversible classical RCA, the underlying map must be bijective. Its linearized permutation representation must not be confused with a more general quantum evolution unless the latter is actually specified.

## I4. Symmetry and observable structure

\[
\mathcal G,\qquad\mathcal O
\]

specify the microscopic symmetries and admissible observables.

Physical charge, baryon number, flavor and gravitational observables must subsequently be constructed or explicitly declared as additional inputs.

## I5. Initial state or ensemble

\[
\rho_{\mathrm{init}}.
\]

This is indispensable for thermodynamics, baryogenesis and cosmology.

A deterministic cell rule does not by itself select an initial state.

## I6. Physical scale and limiting prescription

\[
\mathcal S
=
\{a_n,\tau_n,L_n,\text{calibration map}\}_{n\in\mathbb N}.
\]

At minimum this specifies:

\[
a_n\to0,\qquad
\tau_n\to0,\qquad
L_na_n\to\infty
\]

when a joint continuum and infinite-volume limit is claimed, or the corresponding fixed-cutoff effective-theory prescription if the RCA is fundamentally discrete.

The dependency of bare couplings and effective observables on this sequence must be stated.

## I7. Declared external physics

Any use of externally established:

- quantum measurement rules;
- effective field theory;
- gravitational field equations;
- thermal reaction rates;
- recombination physics;
- cosmological transfer functions;

must appear in a separate hypothesis set

\[
\mathcal H_{\mathrm{ext}}.
\]

This allows the final theorem to distinguish

\[
\mathfrak M\vdash\mathcal P
\]

from

\[
\mathfrak M,\mathcal H_{\mathrm{ext}}
\vdash\mathcal P.
\]

Both can be valuable results. They are not the same result.

---

# 4.5 Layer A: Already Proved in Lean 4

The supplied reference identifies the following established structural results. Their precise repository identifiers, hypotheses and transitive axiom dependencies require the actual Lean declarations; the names below identify mathematical roles rather than fabricated declaration names.

## A1. Closure obstruction

For a proposed retained projection \(P\), an autonomous linear retained update \(V\) satisfying

\[
PU=VP
\]

requires that discarded differences remain invisible after evolution:

\[
PU(I-P)=0.
\]

For an idempotent projection this is also sufficient, with the appropriate restricted retained evolution.

Thus

\[
PU(I-P)\neq0
\]

is an exact obstruction to that autonomous reduction.

**Established role:** exclusion of an unjustified reader.

**Not established:** physical identification of a replacement reader.

---

## A2. Cyclic-hull construction

For a seed correlation subspace \(S\), define the forward cyclic hull

\[
\mathcal R_+(U,S)
=
\operatorname{span}
\{U^ns:n\in\mathbb N,\ s\in S\}.
\]

Then

\[
S\subseteq\mathcal R_+(U,S),
\]

\[
U\mathcal R_+(U,S)
\subseteq
\mathcal R_+(U,S),
\]

and it is minimal among forward-invariant subspaces containing \(S\).

For reversible two-sided retention, use

\[
\mathcal R_{\mathbb Z}(U,S)
=
\operatorname{span}
\{U^ns:n\in\mathbb Z,\ s\in S\},
\]

giving

\[
U\mathcal R_{\mathbb Z}(U,S)
=
\mathcal R_{\mathbb Z}(U,S).
\]

In infinite-dimensional settings, the appropriate topological closure must be included.

**Established role:** a principled relational retained-space construction.

**Not established:** that the physically correct seed, quotient, sector and experimental observable algebra have been uniquely selected.

---

## A3. Transport covariance

For an invertible transport \(T\),

\[
U'=TUT^{-1},
\qquad
S'=TS,
\]

the corresponding hull transforms as

\[
\mathcal R(U',S')
=
T\mathcal R(U,S).
\]

**Established role:** independence from the chosen transported representation.

**Not established:** physical Lorentz covariance or relativistic observer equivalence.

---

## A4. CP non-obstruction

The structural result permits a CP-asymmetric dynamical possibility within the relevant mathematical construction.

Its logical content must remain distinct from

\[
[U,CP]\neq0
\]

for the physically instantiated evolution, and further distinct from

\[
\Delta\Gamma_{\mathrm{physical}}\neq0.
\]

**Established role:** removal of a structural no-go.

**Not established:** physical CP violation, its magnitude or baryogenesis.

---

## A5. Structural composition

The strongest conclusion justified by these identified results is schematically

\[
\boxed{
\begin{gathered}
\text{Specified joint evolution}\\
+\ \text{specified correlation seed}\\
\Longrightarrow
\text{canonical invariant relational hull}\\
+\ \text{transport covariance}\\
+\ \text{identified reduction obstructions}\\
+\ \text{absence of the stated CP no-go}.
\end{gathered}
}
\]

That is a worthwhile exact mathematical foundation.

It is not yet a Standard Model, gravitational or cosmological reconstruction theorem.

---

# 4.6 Layer B: Numerically Gated — current status

The following statuses are restricted to evidence identifiable in the supplied reference state. Proposed gates are not reported as completed runs.

| Gate | Required result | Current audit status |
|---|---|---|
| `KERNEL-EQUIV-1` | WAT implements the declared physical microscopic update | **Fails for the supplied instruments** |
| `RELATIVE-PROP-1` | Nontrivial relative trajectories and dynamic encounters | **Fails in supplied common-translation WAT** |
| `COPY-DYNAMICS-1` | Physical differentiation or mixing of required channels | **Absent in supplied WAT** |
| `EFFECTIVE-CONE-1` | Effective propagation for its specified two-body operator | **Numerical evidence only; charged \(L=6\) record unresolved** |
| `EFFECTIVE-CONE-2` | Extended effective-cone measurements | **Numerical evidence only; cross-record reconciliation required** |
| `CONE-UNIVERSALITY-1` | Common physical cone across relevant sectors and scales | **Not established** |
| `FINITE-DENSITY-1` | Valid interacting many-body extrapolation | **Blocked on kernel correction and operator equivalence** |
| `MASS-SPECTRUM-1` | Physical spectral identification and convergent mass values | **Not established by supplied structural evidence** |
| `CP-REACTION-1` | Nonzero physical CP-paired reaction difference | **Not established** |
| `BARYON-COMMUTATOR-1` | Physical baryon-number generation is dynamically possible | **Open** |
| `BARYOGENESIS-1` | Correct charge-weighted source and final abundance | **Reported arithmetic discrepancy; physical closure open** |
| `NEUTRINO-GAP-1` | Convergent physical neutrino masses and splittings | **Open; proposed above** |
| `COSMO-RIPPLE-1` | Background, primordial perturbations and sky observables | **Open; proposed above** |

## B1. The implementation equivalence theorem

Before scaling the simulations, establish a commuting diagram

\[
\begin{array}{ccc}
\mathcal X_{\mathrm{spec}}
&\xrightarrow{F_{\mathrm{spec}}}&
\mathcal X_{\mathrm{spec}}\\
\downarrow E&&\downarrow E\\
\mathcal X_{\mathrm{impl}}
&\xrightarrow{F_{\mathrm{impl}}}&
\mathcal X_{\mathrm{impl}}.
\end{array}
\]

That is,

\[
F_{\mathrm{impl}}\circ E
=
E\circ F_{\mathrm{spec}}.
\]

For floating-point evolution, replace exact equality by an error theorem with controlled accumulation over the simulated time interval.

This requirement precedes optimization.

A faster implementation of a different evolution map does not accelerate the target calculation.

## B2. The numerical certification theorem

Each reported observable should have an explicit enclosure

\[
Q_{\mathrm{physical}}
\in
[\widehat Q-\varepsilon_{\mathrm{tot}},
 \widehat Q+\varepsilon_{\mathrm{tot}}],
\]

where, using valid error decompositions,

\[
\varepsilon_{\mathrm{tot}}
\leq
\varepsilon_{\mathrm{implementation}}
+
\varepsilon_{\mathrm{roundoff}}
+
\varepsilon_{\mathrm{finite\ volume}}
+
\varepsilon_{\mathrm{discretization}}
+
\varepsilon_{\mathrm{truncation}}
+
\varepsilon_{\mathrm{statistical}}
+
\varepsilon_{\mathrm{bridge}}.
\]

Statistical terms require a declared confidence procedure rather than being silently treated as deterministic bounds.

An unknown systematic error is not zero.

---

# 4.7 Layer C: Missing Dynamical / Analytic Bridge Lemmas

This is the critical layer.

The numbered obligations below are theorem interfaces. They should be cross-indexed to the existing Debts 1–4 rather than counted automatically as twelve additional independent research debts.

## C1. Microscopic realization theorem

Prove that the physical update used in every calculation is induced by one common microscopic rule:

\[
U_{\mathrm{cone}},
U_{\mathrm{mass}},
U_{\mathrm{CP}},
U_{\mathrm{cosmo}}
\prec U_{\mathrm{RCA}},
\]

where \(\prec\) denotes an explicitly proved restriction, reduction, sector realization or controlled effective approximation.

Without C1, the program risks combining predictions from different models.

---

## C2. Physical relational-sector theorem

Construct the retained physical sector

\[
\mathcal H_{\mathrm{phys}}
\]

and observable map

\[
\mathcal O_{\mathrm{phys}}
\longrightarrow
\mathcal O_{\mathrm{RCA}}.
\]

Prove the relevant matrix elements or expectation values agree:

\[
\langle O\rangle_{\mathrm{phys}}
=
\langle\iota(O)\rangle_{\mathrm{RCA}},
\]

exactly or within a controlled error.

This is the missing physical sufficiency theorem for the relational construction.

---

## C3. Thermodynamic and continuum-limit theorem

Prove existence, consistency and sufficient uniqueness of the limiting physical correlation functions:

\[
G^{(r)}_{\mathrm{phys}}
=
\lim_{n\to\infty}
G^{(r)}_{\Lambda_n,a_n,\tau_n}.
\]

Where different orders of long-time, large-volume and continuum limits are used, prove the required interchange or supply one physically justified joint sequence.

A sequence of finite runs does not establish this theorem.

---

## C4. Universal effective-cone and relativistic dynamics theorem

Establish, across the physically relevant sectors,

\[
E_s(\mathbf p)^2
=
m_s^2c^4
+
c^2|\mathbf p|^2
+
R_s(\mathbf p,a),
\]

with a common physical \(c\) and controlled remainders.

Show the required rotational and boost behavior of the effective observables or bound departures from it.

A finite causal cone alone does not imply this statement.

---

## C5. Particle and interaction identification theorem

Construct physical excitation sectors and their operational measurement channels.

Prove that the identified excitations have the claimed:

\[
\text{spin},\quad
\text{statistics},\quad
\text{charge},\quad
\text{species},\quad
\text{interaction structure}.
\]

Where particle language is used, justify it through stable spectral states, appropriate resonance poles or a controlled scattering framework.

Counting microscopic labels is insufficient.

---

## C6. Gauge and coupling theorem

For every claimed effective gauge interaction, establish:

\[
\text{microscopic symmetry}
\longrightarrow
\text{effective local gauge dynamics}
\longrightarrow
\text{physical interaction observables}.
\]

This includes, as appropriate:

- connection and field-strength dynamics;
- matter coupling;
- effective Ward identities;
- anomaly consistency;
- charge normalization;
- scale dependence and renormalized couplings.

A group isomorphism or representation decomposition does not determine an interaction strength.

---

## C7. Mass-generation and flavor theorem

Construct the effective mass operators from the common dynamics:

\[
M_{\mathrm{eff}}^{(s)}
=
\mathcal F_s(U_{\mathrm{RCA}},
\rho_{\mathrm{vac}},\mathcal S).
\]

Prove that the physically relevant spectral masses are determined by those operators.

For neutrinos this includes Row 13:

\[
(m_1,m_2,m_3).
\]

For flavor observables it additionally requires the relative weak-interaction and mass bases, for example

\[
U_{\mathrm{PMNS}}=U_e^\dagger U_\nu
\]

in the applicable effective framework.

No independent per-species fitting may be hidden in \(\mathcal F_s\).

---

## C8. Physical CP and charge-generation theorem

Construct the physical CP operation and physical baryon observable \(B\).

Determine whether

\[
U^\dagger B U-B\neq0.
\]

For the relevant processes, calculate the CP-paired, charge-weighted source, including all required channels:

\[
S_B=
\sum_f
\Delta B_f
\left[
\Gamma(i\to f)
-
\Gamma(\bar i\to\bar f)
\right]
\]

with the appropriate ensemble weights, inverse processes and normalization.

The structurally permitted asymmetry must survive the actual symmetry and unitarity constraints of the physical model.

---

## C9. Nonequilibrium and baryon-survival theorem

Derive the effective kinetic evolution, schematically

\[
\dot n_B+3Hn_B
=
S_B-W_Bn_B,
\]

or a justified more complete alternative.

Prove the source, washout, expansion and entropy evolution produce

\[
\eta_B
=
\frac{n_B}{n_\gamma}
\]

at the specified comparison epoch.

The observed target is approximately

\[
\eta_B\simeq6.1\times10^{-10}.
\]

C8 and C9 constitute the central physical completion of Debt 4.

---

## C10. Emergent gravitational dynamics theorem

Construct a physical effective metric and stress-energy correspondence.

Establish a controlled effective equation of the form

\[
G_{\mu\nu}
+
\Lambda g_{\mu\nu}
=
\frac{8\pi G}{c^4}T_{\mu\nu}
+
\mathcal E_{\mu\nu},
\]

or derive and validate a specified alternative gravitational theory.

The magnitude and physical consequences of

\[
\mathcal E_{\mu\nu}
\]

must be controlled.

Transport covariance, a causal graph or a curvature-compatible construction does not independently imply C10.

---

## C11. Cosmological background and primordial-generation theorem

Using the same microscopic state specification and gravitational dynamics, derive

\[
a(t),\qquad H(t),\qquad T(t),
\]

and the physical primordial perturbation observables

\[
\mathcal P_{\mathcal R}(k),
\qquad
\mathcal P_T(k).
\]

Establish the relevant gauge invariance, scale calibration, correlation-generation mechanism and statistical interpretation.

This theorem must share its thermal history with C9.

---

## C12. Observable-transfer and validation theorem

Derive or explicitly import the effective transfer map

\[
\mathcal T:
\left(
\mathcal P_{\mathcal R},
\mathcal P_T,
a,
\rho_s,
\text{interaction rates}
\right)
\longmapsto
\{C_\ell^{XY}\}.
\]

Control its approximation error and establish the comparison procedure for the complete prediction vector.

The comparison must account for covariance, nuisance parameters, measurement uncertainty and, where relevant, cosmic variance.

This completes the physical content of Row 18.

---

# 4.8 The exact dependency graph from cell to sky

The theorem graph should be organized as follows:

```text
I1–I7: Microscopic specification and declared inputs
│
├── A1: Closure obstruction
├── A2: Relational cyclic hull
├── A3: Transport covariance
└── A4: CP non-obstruction
    │
    ▼
C1: Common microscopic realization
    │
    ├── B: Kernel equivalence and certified finite calculations
    │
    ▼
C2: Physical relational-sector identification
    │
    ▼
C3: Thermodynamic / continuum control
    │
    ├── C4: Universal effective cone
    │   │
    │   └── C5: Physical particle identification
    │       │
    │       ├── C6: Gauge dynamics and couplings
    │       │   │
    │       │   ├── C7: Mass and flavor generation
    │       │   │   └── Row 13: Neutrino mass values
    │       │   │
    │       │   └── C8: Physical CP and baryon source
    │       │       └── C9: Nonequilibrium survival
    │       │           └── Debt 4: Final baryon abundance
    │       │
    │       └── Physical matter / radiation content
    │
    └── C10: Emergent gravitational dynamics
        │
        └── C11: Cosmological background and perturbations
            │
            ├── Shared expansion and thermal history → C9
            ├── Matter and interaction inputs ← C5–C7
            │
            └── C12: Observable cosmological transfer
                └── Row 18: Early universe and its ripples
                    │
                    ▼
            JOINT 18-ROW VALIDATION
                    │
                    ▼
            MASTER END-TO-END THEOREM
```

This graph indicates logical dependencies rather than a mandatory chronological research order.

In particular, the mutually coupled matter, gravity, thermal and cosmological equations may require a joint existence and consistency theorem rather than a strictly sequential derivation.

---

# 4.9 Exact master end-to-end theorem statement

## Mathematical statement

Let

\[
\mathfrak M
\]

be one fully specified RCA model, with declared input set \(\mathcal I\), and let

\[
\mathcal H_{\mathrm{ext}}
\]

be its explicitly registered external physical hypotheses.

For each audited row

\[
r\in\{1,\ldots,18\},
\]

let:

- \(\mathcal Y_r\) be its physical prediction space;
- \(Q_{r,n}(\mathfrak M)\) be its finite-scale calculated observable;
- \(Q_r(\mathfrak M)\) be its physical limiting prediction;
- \(\mathcal V_r\subseteq\mathcal Y_r\) be its independently specified acceptance region.

For structural rows, the acceptance condition may instead be the appropriate exact mathematical proposition.

Let

\[
\mathcal V_{\mathrm{joint}}
\subseteq
\prod_{r=1}^{18}\mathcal Y_r
\]

be the joint observational consistency region, including correlations between rows.

Then the required theorem is of