# GPT-6.3 Astra — Complete Solve Attempt (with Lean 4 & Screening Results)

- Model: `openai/gpt-6.3-astra`
- Prompt tokens: `38945`
- Completion tokens: `21837`
- Cost: `$1.2629` (cumulative with call 1: `$1.7381` of `$30.00` budget)

## Response

# CIRISHolon — Attempt at the complete geometric solve

## Executive verdict

**The six-pulse interior reader is a genuine geometric improvement, but it is not a complete solve.** There is an exact obstruction to turning this improvement alone into a unified solution of the outstanding problems.

In particular, the supplied definitions establish three distinct kinds of geometry:

1. **Spin geometry:** the noncommuting quaternion turns of `CubeWalk`.
2. **Copy geometry:** the three translation classes of `ForcedThree` and `OneClass`.
3. **Reader geometry:** the accumulated turn and placement of `ReadStack`, `KeptLeak` and `KeptMixing`.

The first two are not automatically identified. The walk has nontrivial complex spin holonomy, but that does not mean it has nontrivial transport on the three-dimensional family space.

This distinction is decisive.

I obtain four additional results from the supplied operators:

- **An exact algebraic explanation of the equality of the far-corner leaks of `PAIR_A` and `PAIR_B`, valid at every strength, not just at \(\lambda=1\).**
- **An exact closed form for their common quadratic stiffness along the soft colour direction**, despite their different transverse stiffnesses.
- **An exact joint rank-and-mixing obstruction:** rescheduling reads inside the original moving plane cannot produce two nonzero light-family rates, and repeating any fixed composite beat cannot produce the required up/down misalignment under the stated mass-state identification.
- **An exact obstruction to recovering the neutrino ratio merely by a three-frame Floquet lift:** lifting does not create new physical group velocities.

Here is the resulting ledger.

| Gap | Verdict from the supplied definitions |
|---|---|
| One top speed | **Open, but substantially narrowed.** Both pairs lift the soft direction equally at quadratic order. Neither is known to equalize the loop prices. |
| Rank-1 breaking | **Exact no-go** for placement changes on the existing one-class plane, assuming class-preserving travel. |
| Quark mixing | **Exact no-go** for a common stationary joint beat with the stated mass-state identification. |
| CP violation | Complex spin paths exist, but their conversion into a physical three-copy CP invariant is **not derived**. |
| Neutrino rows | The numerical rule survives as arithmetic; its identification with beat-carried speeds is **not established**, and a lift alone cannot repair it. |
| Gauge matching | Independent missing dynamics in the supplied record. |
| Matter excess | Potentially coupled to the missing flavour dynamics, but neither sign nor magnitude follows from the reader placement. |
| Early universe | The conditional arithmetic survives; the missing dynamical derivations are not supplied. |

The most promising common missing ingredient is a **derived, copy-sensitive, word-dependent transport operator**. I will specify exactly what it would have to accomplish, and why introducing such an operator by hand would not count as a solution.

---

# 1. Exact reduction of the six-pulse reader

## 1.1 The geometry distinguishes the two schedules intrinsically

Write the five quaternion hop operators of a frame in chronological order as

\[
A,\quad B,\quad C,\quad B,\quad A,
\]

where

\[
A=\operatorname{rot}(a,k_a/2),\qquad
B=\operatorname{rot}(b,k_b/2),\qquad
C=\operatorname{rot}(c,k_c).
\]

Here \(a,b,c\) are cyclic permutations of \(0,1,2\), exactly as in `StraightLine.frame`.

Let

\[
n=\frac{1}{\sqrt3}(1,1,1),
\qquad
\delta=\frac{\lambda\pi}{24},
\]

and let the branch read be

\[
D_\sigma
=
\cos\delta-\sigma n\sin\delta,
\qquad \sigma=\pm1.
\]

The exact frame operators, with the newest operation on the left, are

\[
\boxed{
F^A_{\sigma,r}
=
A D_\sigma B C B D_\sigma A
}
\]

and

\[
\boxed{
F^B_{\sigma,r}
=
A B D_\sigma C D_\sigma B A.
}
\]

The beat operators are

\[
W^p_{\sigma,r}
=
F^p_{\sigma,r+2}
F^p_{\sigma,r+1}
F^p_{\sigma,r},
\qquad p\in\{A,B\}.
\]

These are precisely specializations of `kept_nodes.mjs`, not modified walk equations.

The two placements have an intrinsic description in `CubeWalk.frame_in_cell`:

| Placement | Read after hops | `oddCount` | Geometric stratum |
|---|---|---|---|
| `PAIR_A` | 1, 4 | 1, 1 | Edge middles |
| `PAIR_B` | 2, 3 | 2, 2 | Face middles |

They are therefore the two nontrivial reflected pairs of interior hop boundaries.

This is stronger than saying they are convenient schedules. **They are the two reflected interior two-point schedules available without subdividing an existing hop.**

However, reflection symmetry alone does not select between them.

---

## 1.2 Exact bit accounting — with an important qualification

For either schedule,

\[
2\delta\big|_{\lambda=1}=\frac{\pi}{12}
\]

per frame, and

\[
6\delta\big|_{\lambda=1}=\frac{\pi}{4}
\]

per beat.

Consequently, the existing `ReadStack.kept_stack` gives

\[
\left\langle
\operatorname{record}(6\delta,+1),
\operatorname{record}(6\delta,-1)
\right\rangle
=
\cos(12\delta)
=
0
\]

at full strength.

But there is a distinction worth making explicit in the ledger:

> `ReadStack.kept_stack` proves stacking for a fixed read eigenvalue. It does not prove that six reads interleaved with arbitrary noncommuting travel write a perfectly distinguishable bit for every walker state.

At the operator level,

\[
D_\sigma D_\sigma
=
\operatorname{readQ}(\sigma,2\delta)
\]

when adjacent, whereas generally

\[
D_\sigma B D_\sigma
\ne
D_\sigma^2 B.
\]

Indeed, the failure of this commutation is precisely what generates the interior-reader leak.

Thus the six-pulse reader preserves the **quarter-turn budget exactly**. A stronger claim of exact information transfer for arbitrary travelling states requires a separate channel theorem.

That distinction does not invalidate Test 1.

---

# 2. Gap 1 — One top speed

## 2.1 Exact far-corner equivalence of `PAIR_A` and `PAIR_B`

This is the first new result.

At any corner,

\[
k_j=\pi\epsilon_j,\qquad \epsilon_j\in\{0,1\}.
\]

At such momenta the short hops satisfy

\[
A^2=(-1)^{\epsilon_a},
\qquad
B^2=(-1)^{\epsilon_b},
\]

and the long hop is central:

\[
C=(-1)^{\epsilon_c}.
\]

Define \(\mathcal R_a\) as the spatial half-turn about axis \(a\):

\[
\mathcal R_a v=2(e_a\cdot v)e_a-v.
\]

Conjugation by a short corner hop implements

\[
A v A^{-1}=\mathcal R_a^{\epsilon_a}v.
\]

Writing

\[
s_\epsilon=(-1)^{\epsilon_a+\epsilon_b+\epsilon_c},
\qquad
\phi=2\delta=\frac{\lambda\pi}{12},
\]

we can reduce both frames exactly.

### `PAIR_A`

Because \(BCB\) is central at a corner,

\[
\begin{aligned}
F^A_{\sigma,r}
&=A D_\sigma B C B D_\sigma A\\
&=s_\epsilon
\left(A D_\sigma^2 A^{-1}\right).
\end{aligned}
\]

Therefore

\[
\boxed{
F^A_{\sigma,r}
=
s_\epsilon
\left(
\cos\phi-\sigma\sin\phi\,
\mathcal R_a^{\epsilon_a}n
\right).
}
\]

### `PAIR_B`

Because \(C\) is central,

\[
\begin{aligned}
F^B_{\sigma,r}
&=A B D_\sigma C D_\sigma B A\\
&=s_\epsilon
\left(
AB D_\sigma^2 (AB)^{-1}
\right).
\end{aligned}
\]

Hence

\[
\boxed{
F^B_{\sigma,r}
=
s_\epsilon
\left(
\cos\phi-\sigma\sin\phi\,
\mathcal R_a^{\epsilon_a}
\mathcal R_b^{\epsilon_b}n
\right).
}
\]

This is the exact algebraic distinction between the schedules at all eight corners.

### Specialize to \((\pi,\pi,\pi)\)

All three \(\epsilon_j=1\). Since the coordinate half-turns satisfy

\[
\mathcal R_a\mathcal R_b=\mathcal R_c
\qquad(a,b,c\text{ distinct}),
\]

the effective frame axes are

\[
m_r^A=\mathcal R_a n,
\qquad
m_r^B=\mathcal R_c n.
\]

Explicitly,

\[
m_x=\frac{1}{\sqrt3}(1,-1,-1),
\]

\[
m_y=\frac{1}{\sqrt3}(-1,1,-1),
\]

\[
m_z=\frac{1}{\sqrt3}(-1,-1,1).
\]

`PAIR_A` sees the cyclic sequence

\[
(m_x,m_y,m_z),
\]

while `PAIR_B` sees

\[
(m_z,m_x,m_y).
\]

A cyclic coordinate rotation \(Q\) maps one sequence into the other and fixes \(n\).

Quaternion multiplication is equivariant under this rotation, so

\[
W^B_\sigma(\pi,\pi,\pi)
=
Q\cdot W^A_\sigma(\pi,\pi,\pi),
\]

where \(Q\) acts on the vector part.

Since \(Qn=n\),

\[
|n\times Qv|^2=|n\times v|^2.
\]

Therefore

\[
\boxed{
L_A(\pi,\pi,\pi;\lambda)
=
L_B(\pi,\pi,\pi;\lambda)
\qquad\text{for every }\lambda.
}
\]

This is an exact identity, not a numerical coincidence.

It predicts that a strength scan will show the two far-corner curves lying on top of one another to rounding error.

The identical \(5.0808\times10^{-3}\) entries are thus explained.

---

## 2.2 The far-corner lift is a noncommutative effect

The three effective axes obey

\[
m_x+m_y+m_z=-n
\]

and

\[
m_i\cdot m_j=-\frac13
\quad(i\ne j).
\]

Consequently, the first-order term of the far-corner beat is parallel to the colour axis and produces no leak.

The first transverse term arises from ordered quaternion cross products:

\[
\operatorname{vec}W
=
-\sigma\phi\sum_r m_r
+
\phi^2\sum_{j>i}m_j\times m_i
+
O(\phi^3),
\]

up to the irrelevant overall corner sign.

For the chronological sequence \(x,y,z\),

\[
\sum_{j>i}m_j\times m_i
=
\frac13(0,-4,0).
\]

Its transverse squared norm is

\[
\frac{32}{27}.
\]

The two-branch average removes odd powers in the leak, giving

\[
\boxed{
L_{111}^{A,B}
=
\frac{32}{27}
\left(\frac{\lambda\pi}{12}\right)^4
+
O(\lambda^6).
}
\]

Thus the leading far-corner leak is quartic in read strength.

This is an immediately testable prediction beyond the banked screen.

The physical content is that the first-order read remains colour-aligned, while the ordered sequence of differently reflected read axes produces a transverse commutator.

The mechanism is geometric and non-Abelian.

It does not require any new parameter.

---

## 2.3 Exact quadratic form at the origin

The soft colour direction can be treated analytically.

Starting from the actual `Mcos` implementation, define

\[
Z_a
=
\sum_{i:\,a_i=a}
w_i e^{2i\Theta_i},
\]

where \(w_i\) is the hop size in half-cells and \(\Theta_i\) is the accumulated reader turn before hop \(i\).

Here \(w_i\) is a hop size, not the normalized reader-placement weight.

Then the quadratic form is

\[
\boxed{
M_{ab}
=
\frac16
\cos\!\left(\frac{2\pi(a-b)}3\right)
\operatorname{Re}(Z_a\overline{Z_b}).
}
\]

In particular,

\[
M_{aa}=\frac16|Z_a|^2,
\]

and for \(a\ne b\),

\[
M_{ab}=-\frac1{12}\operatorname{Re}(Z_a\overline{Z_b}).
\]

For

\[
n=\frac1{\sqrt3}(1,1,1),
\]

this gives the exact identity

\[
\boxed{
n^\mathsf TMn
=
\frac1{36}
\left(
|Z_x-Z_y|^2+
|Z_y-Z_z|^2+
|Z_z-Z_x|^2
\right).
}
\]

This is a useful no-go criterion:

\[
\boxed{
n^\mathsf TMn=0
\iff
Z_x=Z_y=Z_z.
}
\]

It explains the `END` soft direction without appealing to numerical eigenvalues.

It also gives a simple design rule for any future placement: **the three axis phasor sums must differ to lift the quadratic colour zero.**

---

## 2.4 Closed form for both interior readers

Set

\[
\beta=\frac{\lambda\pi}{12},
\qquad
z=e^{i\beta},
\qquad
q=z^2,
\qquad
S=1+q+q^2,
\qquad
c=\cos\beta.
\]

For one frame, after removing the common phase associated with its start, the phasor contributions are:

| Placement | Axis \(a\) | Axis \(b\) | Axis \(c\) |
|---|---:|---:|---:|
| `PAIR_A` | \(2zc\) | \(2z\) | \(2z\) |
| `PAIR_B` | \(2zc\) | \(2zc\) | \(2z\) |

For example, in `PAIR_A` the outer axis has its two unit hops before both reads and after both reads:

\[
1+z^2=2z\cos\beta.
\]

The other two axes are entirely at the middle accumulated phase.

After the cyclic three-frame sum, up to a cyclic permutation of axes,

\[
\boxed{
Z_j^A=2z\left[S-(1-c)q^j\right],
}
\]

and

\[
\boxed{
Z_j^B=2z\left[cS+(1-c)q^j\right].
}
\]

For each pair \(j,\ell\),

\[
|Z_j^A-Z_\ell^A|^2
=
|Z_j^B-Z_\ell^B|^2
=
4(1-c)^2|q^j-q^\ell|^2.
\]

The identity

\[
\sum_{j<\ell}|q^j-q^\ell|^2
=
9-|1+q+q^2|^2
\]

therefore gives

\[
\boxed{
n^\mathsf TM_A n
=
n^\mathsf TM_B n
=
\frac{(1-\cos\beta)^2}{9}
\left[
9-(1+2\cos 2\beta)^2
\right].
}
\]

At full strength,

\[
\boxed{
n^\mathsf TM_A n
=
n^\mathsf TM_B n
=
\frac{5-2\sqrt3}{9}
\left(1-\cos\frac{\pi}{12}\right)^2
\approx 1.981\times10^{-4}.
}
\]

This is the second new all-strength equality.

### Consequences

1. Both schedules lift the `END` quadratic colour zero.
2. They lift it by **exactly the same amount** along \(n\).
3. Their different axis stiffnesses and node minima do not imply different quadratic colour stiffnesses.
4. The colour direction remains extremely soft compared with the transverse directions.

In fact, for weak reads,

\[
1-\cos\beta=\frac{\beta^2}{2}+O(\beta^4),
\]

and

\[
9-(1+2\cos2\beta)^2
=
24\beta^2+O(\beta^4).
\]

Thus

\[
\boxed{
n^\mathsf TM_{A,B}n
=
\frac23\beta^6+O(\beta^8).
}
\]

There are therefore two different weak-strength scaling laws:

\[
\begin{array}{ll}
\text{Far corner:}&L_{111}=O(\lambda^4),\\[2mm]
\text{Origin colour stiffness:}&M_{nn}=O(\lambda^6).
\end{array}
\]

This distinction matters for the loop calculation.

The corner lifting does not remove the near-origin soft channel nearly as efficiently.

---

## 2.5 Why their grid minima differ despite equal soft stiffness

The banked grid results were

\[
L_A(k_{\rm near})=5.05\times10^{-5},
\]

\[
L_B(k_{\rm near})=4.37\times10^{-5}.
\]

These do not contradict the equality just derived.

Along the colour line,

\[
k=t(1,1,1),
\]

the quadratic contribution is

\[
L_p(t,t,t)=3M_{nn}^{p}t^2+O(t^3).
\]

At the nearest \(48^3\) point,

\[
t=\frac{2\pi}{48},
\]

the common quadratic contribution is only approximately

\[
1.02\times10^{-5}.
\]

The reported grid values are consequently already substantially outside the region where the soft quadratic term dominates.

The difference between the schedules is encoded in higher-order terms, and potentially in the tilt of the soft eigenvector at an individual start.

**A \(48^3\) scan is therefore not an adequate estimator of the asymptotic colour stiffness.** It is still useful as a zero-set screen.

---

## 2.6 Exact three-start isotropy: what is and is not isotropic

The three starts are related by cyclic coordinate permutation. If \(Q\) is that permutation, then

\[
M_r=Q^rM_0Q^{-r}.
\]

Consequently,

\[
\overline M
=
\frac13\sum_{r=0}^2M_r
\]

has the form

\[
\boxed{
\overline M
=
\mu_\perp(I-nn^\mathsf T)
+
\mu_\parallel nn^\mathsf T.
}
\]

This follows because a real symmetric \(3\times3\) matrix commuting with the cyclic permutation has constant diagonal and constant off-diagonal entries.

The eigenvalues are

\[
\mu_\parallel=M_{nn},
\]

and

\[
\mu_\perp
=
\frac{3\overline M_{aa}-\mu_\parallel}{2}.
\]

Using the banked diagonal entries:

| Schedule | \(\mu_\parallel\) | \(\mu_\perp\), approximately |
|---|---:|---:|
| `PAIR_A` | \(1.981\times10^{-4}\) | \(7.29561\) |
| `PAIR_B` | \(1.981\times10^{-4}\) | \(7.12894\) |

The three-start mean has exact **coordinate-axis equality**, but it does not have full rotational isotropy.

That is,

\[
\overline M_{xx}
=
\overline M_{yy}
=
\overline M_{zz}
\]

does not imply

\[
\overline M=\mu I.
\]

The distinction is substantial here: the transverse and longitudinal stiffnesses differ by approximately four orders of magnitude.

This is not necessarily a contradiction with the separately measured electron-speed isotropy. The leak Hessian and the physical propagation-speed tensor have not been identified by any supplied theorem.

---

## 2.7 The loop question: is `LIGHT-FASTER` forced?

For `END`, the record proves

\[
W(c)=-4c+\frac4{9c},
\]

with

\[
W(1)=-\frac{32}{9},
\]

and

\[
W(c)=0\iff c=\frac13
\quad(c>0).
\]

The charge-weighted version is even stronger:

\[
W_Q(c)
=
-\frac{28}{9}c-\frac4{81c}<0
\qquad(c>0).
\]

Thus, for the specified massless-corner content and weights, the one-speed point is not a fixed point.

But that theorem cannot simply be transferred to `PAIR_A` or `PAIR_B`.

The reason is exact:

- `kept_sums` uses the specified eight-cone table.
- The interior reader changes which cones have nonzero leak.
- The coefficients of a massive or damped loop depend on the propagator, vertices, regulator and external-scale prescription.
- None of those full-strength replacements is present in `KeptLeak.lean`.

The supplied JS calculates

\[
L(k)
=
\frac12\sum_\sigma
|n\times\operatorname{vec}W_\sigma(k)|^2,
\]

not the photon vacuum polarization or the electron self-energy.

A leak is not, without a further derivation, a physical mass squared that can simply be substituted into a continuum propagator.

### Exact condition for one speed

Use a common price convention

\[
v_\gamma=1-g^2p_\gamma+O(g^4),
\]

\[
v_e=1-g^2p_e+O(g^4).
\]

Then

\[
v_\gamma-v_e
=
g^2(p_e-p_\gamma)+O(g^4).
\]

Define

\[
\boxed{
\Delta_p(\lambda)
=
p_e^p(\lambda)-p_\gamma^p(\lambda).
}
\]

One-loop equality requires

\[
\boxed{\Delta_p(1)=0.}
\]

Under this convention:

- \(\Delta_p>0\): `LIGHT-FASTER`.
- \(\Delta_p<0\): electron faster.
- \(\Delta_p=0\): one-loop equality.

For equality to be structurally protected rather than accidental, a stronger derivation would be needed:

\[
\left.
(\beta_{v_\gamma}-\beta_{v_e})
\right|_{v_\gamma=v_e}
=0.
\]

No supplied theorem establishes this for the interior reader.

### Which pair should be tested first?

**I would run `PAIR_B` first, but not declare it the winner.**

Its advantages are:

- larger minimum among the 35 non-origin beat nodes;
- identical far-corner lifting;
- identical asymptotic colour stiffness;
- slightly smaller reported start-0 axis anisotropy;
- reads at the two face-middle boundaries immediately surrounding the long central hop.

Its disadvantages are not yet known because the two physical prices have not been computed.

`PAIR_A` has larger transverse leak stiffness, which could matter more for an integrated loop than the worst node.

The current data do not mathematically order the two loop prices.

### Gap 1 verdict

\[
\boxed{
\text{`LIGHT-FASTER` is proved for the specified END flow, not for PAIR\_A/B.}
}
\]

The interior reader makes a one-speed result possible in the limited sense that the existing eight-cone no-go no longer decides the question.

It does not yet provide a mechanism forcing equality.

---

# 3. Gap 2 — Rank-1 breaking and two light families

## 3.1 The one-class obstruction survives both schedules exactly

`OneClass.plane_in_one_class_from_frame` proves that the doubled offsets of the five hop boundaries are

\[
0,\ 3,\ 6,\ 12,\ 15
\]

with advance \(18\) per frame.

The two interior schedules therefore use

\[
\boxed{
\begin{aligned}
\text{PAIR\_A}:&\quad 3,\ 15,\\
\text{PAIR\_B}:&\quad 6,\ 12.
\end{aligned}
}
\]

At frame \(f\),

\[
3+18f\equiv15+18f\equiv0\pmod3,
\]

and

\[
6+18f\equiv12+18f\equiv0\pmod3.
\]

Thus the reader never leaves the original class.

This is independent of its strength, internal axis and palindrome symmetry.

More generally, **every hop-boundary schedule in the supplied frame keeps the plane on one class**.

Therefore no redistribution of the existing fifteen hop reads can solve the rank problem on this plane.

---

## 3.2 The exact operator statement

Let the three-class Hilbert space decompose as

\[
\mathcal H
=
\mathcal H_0\oplus\mathcal H_1\oplus\mathcal H_2,
\]

with class projectors \(\Pi_j\).

Suppose travel preserves the classes:

\[
U_i\Pi_j=\Pi_j U_i.
\]

Suppose every read is supported on class 0, so that for \(j=1,2\),

\[
K_{0,i}\Pi_j=\Pi_j,
\qquad
K_{1,i}\Pi_j=0.
\]

These are precisely the off-class actions of `OneClass.one_class_read`.

Then for every zero-record history,

\[
K_{0,N}U_N\cdots K_{0,1}U_1\Pi_j
=
U_N\cdots U_1\Pi_j.
\]

Every history containing a nontrivial detection operator vanishes on \(\mathcal H_j\).

Hence the read-induced rate operator annihilates both untouched classes:

\[
\boxed{
H_{\rm rate}\Pi_1
=
H_{\rm rate}\Pi_2
=
0.
}
\]

In the three-family reduction,

\[
\boxed{
\operatorname{spec}H_{\rm rate}
=
(\Gamma,0,0)
}
\]

for a nonzero heavy rate \(\Gamma\).

The qualification about travel is essential. `OneClass.one_class_read` itself proves a local statement about a read; a multi-step statement additionally needs class-preserving travel, or at least preservation of the unread subspaces.

That is exactly where an escape could occur.

---

## 3.3 Can the fourteen-place kernel break the classes?

This is the most interesting geometric possibility suggested by `CubeWalk`, but it must be handled carefully.

The bare frame has the kernel

\[
U_r(k)
=
\frac18\sum_{x\in K_r}e^{ik\cdot x}G_r(x),
\]

where \(K_r\) contains the fourteen places.

The frame amplitudes have the exact shares

\[
\frac18,\quad\frac18,\quad\frac14,\quad\frac12.
\]

The tempting proposal is:

> Perhaps corners, edges and faces provide unequal couplings to the three copies.

That conclusion does not follow.

The geometric strata

\[
\text{corner},\quad\text{edge middle},\quad\text{face middle}
\]

are not the same objects as the translation classes

\[
0,\quad1,\quad2\pmod3.
\]

In particular, the one-class theorem already shows that the moving read plane samples the edge and face strata without changing its modulo-three class.

There is also a scale issue. `CubeWalk.kern` uses displacements in cells of the original walk. On the tripled lattice, the corresponding original-cell displacements can be multiples of three fine cells. Reducing the original-cell coordinates modulo three before establishing the embedding would silently change the walk.

That would manufacture family mixing by changing units.

### Required check

Construct the class projector on the actual tripled lattice used by `OneClass` and `ForcedThree`, and compute

\[
\boxed{
B_{ij}^{(r)}
=
\Pi_i\,U_r\,\Pi_j.
}
\]

If

\[
B_{ij}^{(r)}=0
\quad(i\ne j)
\]

for every frame and every relevant read prefix, the fourteen-place kernel does not provide the escape.

It is not enough to exhibit different spin matrices at different places.

---

## 3.4 A stronger obstruction: a moving rank-one direction is not automatically a hierarchy

Suppose a read genuinely samples different family-space vectors \(u_\ell\in\mathbb C^3\).

For an additive positive rate model, the most general associated Gram form is

\[
H
=
\sum_{\ell}g_\ell u_\ell u_\ell^\dagger,
\qquad
g_\ell>0.
\]

This is a diagnostic model, not an assertion that the kept-reader channel necessarily reduces to this expression.

It has the exact property

\[
\ker H
=
\bigcap_\ell u_\ell^\perp.
\]

Therefore

\[
\boxed{
\operatorname{rank}H
=
\dim\operatorname{span}\{u_\ell\}.
}
\]

The immediate consequences are:

- One common direction gives rank one.
- Two independent directions give rank at most two.
- Three independent directions can give rank three.
- Three orthonormal directions with equal total weight give exact degeneracy.

For precisely three contributions,

\[
U=[u_0\ u_1\ u_2],
\]

one has

\[
H=U\operatorname{diag}(g_0,g_1,g_2)U^\dagger,
\]

so

\[
\boxed{
\det H
=
g_0g_1g_2|\det U|^2.
}
\]

This is an excellent hierarchy diagnostic.

To obtain two light but nonzero families, the geometry must produce a full-rank matrix whose columns are nearly linearly dependent in a controlled, nondegenerate way.

A hierarchy is not implied merely by full rank.

---

## 3.5 Exact cyclic averaging can still leave degeneracy

Let \(T\) be the order-three cyclic permutation of the copies:

\[
T^3=I.
\]

Consider an equal-weight orbit of a rank-one read,

\[
H_{\rm cyc}
=
\frac{\Gamma}{3}
\sum_{j=0}^2
T^j uu^\dagger T^{-j}.
\]

Then

\[
[H_{\rm cyc},T]=0.
\]

In the Fourier basis of \(T\),

\[
T=\operatorname{diag}(1,\omega,\omega^2),
\qquad
\omega=e^{2\pi i/3},
\]

the spectrum is

\[
\boxed{
\operatorname{spec}H_{\rm cyc}
=
\Gamma\left(
|\widehat u_0|^2,
|\widehat u_1|^2,
|\widehat u_2|^2
\right).
}
\]

This corrects an important possible overstatement: equal cyclic sampling does not always force the completely degenerate spectrum.

It produces:

- \((\Gamma,0,0)\) if \(u\) is a cyclic eigenvector;
- \((\Gamma/3,\Gamma/3,\Gamma/3)\) for a localized class vector;
- potentially three unequal eigenvalues if \(u\) has unequal complex Fourier weights.

But if \(u\) is real,

\[
\widehat u_2=\overline{\widehat u_1},
\]

so

\[
\boxed{
\lambda_1=\lambda_2.
}
\]

Thus a real cyclic orbit can distinguish a singlet from a doublet, but it cannot split both members of the doublet.

A complex orbit can split them, but all such cyclically averaged forms remain diagonal in the common Fourier basis. They still cannot supply nontrivial mixing between two words subject to the same cyclic symmetry.

This is a particularly useful separation:

> A mechanism that solves the family eigenvalue problem might still leave the mixing matrix exactly diagonal.

---

## 3.6 Does `CubeWalk.odd_eighths` supply the missing complex geometry?

It establishes something real and valuable:

\[
\left(
\operatorname{tr}\operatorname{prodM}(\text{pathList }s)
\right)^4
=
-\left(\frac12\right)^{30},
\]

and for the forward and reverse paths,

\[
t_{\rm fwd}=\frac{1-i}{256},
\qquad
t_{\rm rev}=\frac{1+i}{256}.
\]

Thus the bare walk possesses exact orientation-sensitive complex amplitudes.

Their difference is

\[
t_{\rm fwd}-t_{\rm rev}
=
-\frac{i}{128}.
\]

This gives a natural candidate source of complex orientation.

However:

- the trace is over the two-dimensional spin space;
- the family matrix is three-dimensional;
- no supplied definition maps closed spin-path phases to copy-changing matrix elements;
- the reverse amplitude is the complex conjugate;
- summing orientation partners symmetrically can remove the imaginary contribution.

Likewise, `CubeWalk.home_cancels` means that the bare beat's total zero-displacement amplitude vanishes. It does **not** mean every individually oriented contribution vanishes, nor does it prove a nonzero copy-space Wilson loop.

The missing object is a derived map of the form

\[
\boxed{
\text{oriented spin paths}
\longrightarrow
\text{copy-space transition amplitudes}.
}
\]

Neither \(1/8,1/8,1/4,1/2\) nor the eighth-turn trace phases determine that map on their own.

### Gap 2 verdict

\[
\boxed{
\text{Neither PAIR\_A nor PAIR\_B breaks the existing one-class obstruction.}
}
\]

A valid rank-three extension needs at least one of:

1. travel that genuinely mixes the three class subspaces;
2. read support not confined to one class;
3. a derived coherent nonlocal read whose pullback reaches multiple class directions.

These are changes in the copy operator, not merely in the reader timing.

---

# 4. Gap 3 — Quark mixing and CP violation

This is where the exact Lean hypotheses matter most.

## 4.1 The precise hypothesis in `kept_no_difference`

The theorem assumes

```lean
(hread : ∀ t, readAt t = V P A r θ)
```

with a **single fixed** \(P,A,r,\theta\).

It concludes

```lean
readAt (t + 1) - readAt t = 0
```

and that the difference commutes with \(T\).

Crucially, `kept_no_difference` does **not** assume

```lean
P * T = T * P
```

or

```lean
A * T = T * A
```

Those are hypotheses of `branch_commutes`, not of `kept_no_difference`.

This means:

\[
\boxed{
[V,T]\ne0
\quad\text{does not escape `kept_no_difference`.}
}
\]

Even a strongly copy-breaking read, if it is repeated identically for the two words, gives

\[
V_u-V_d=0.
\]

Your Test 2b confirms exactly this distinction.

The necessary escape is not merely

\[
[A,T]\ne0.
\]

It is failure of the common-read representation for the compared words.

---

## 4.2 Interior placement can escape a fixed-generator factorization without escaping repetition

Let

\[
U_i
\]

be the \(i\)-th hop, and define the bare prefix

\[
Q_i=U_i\cdots U_1.
\]

For a pulse after hop \(i\), the interaction-picture read has the form

\[
\widetilde V_i
=
Q_i^{-1}V(P_i,A_i,r,\theta_i)Q_i.
\]

The complete beat is

\[
\boxed{
J_r
=
Q_{15}
\prod_{i=15}^{1}
\widetilde V_i.
}
\]

For an interior schedule, the different prefix-conjugated generators need not commute:

\[
[\widetilde A_i,\widetilde A_j]\ne0.
\]

This can invalidate the representation of every effective pulse in the same three-dimensional reader span.

That is an authentic escape from one overly restrictive treatment of the intra-beat algebra.

But it does not solve the inter-beat problem.

If the schedule repeats,

\[
J_r(t)=J_r
\]

for every beat, then

\[
J_r(t+1)=J_r(t)
\]

regardless of how complicated the product is internally.

There is no contradiction between

\[
[\widetilde A_i,\widetilde A_j]\ne0
\]

inside a beat and

\[
[J_r(t+1),J_r(t)]=0
\]

between beats.

The quaternion screening result demonstrates the former kind of noncommutativity. Quark mixing needs the latter obstruction to be overcome at the level of the effective family forms.

---

## 4.3 What `ReaderWalks` actually rules out

`ReaderWalks` defines

\[
S(P,A;\alpha,\beta,\gamma)
=
\alpha(1-P)+\beta P+\gamma A.
\]

Under

\[
P^2=P,\qquad A^2=P,\qquad PA=AP=A,
\]

the algebra is commutative:

\[
[S(P,A;\alpha,\beta,\gamma),
S(P,A;\alpha',\beta',\gamma')]
=0.
\]

Changing the reader's internal state, rotation or branch weights merely changes scalar coefficients.

That does not generate a new walker-algebra direction.

To escape `span_comm`, one needs effective operators that cannot be represented in the same fixed commutative algebra.

For example, a genuine escape could have

\[
\widetilde A_i
=
Q_i^\dagger A Q_i,
\]

with

\[
[\widetilde A_i,\widetilde A_j]\ne0
\]

on the relevant copy-spin space.

But this is only the first condition.

The two words must use these directions differently in a way that survives the physical reduction to the family matrices.

---

## 4.4 `NextOrderMixing.joint_one_step` is the strongest obstruction

The exact theorem is

```lean
theorem joint_one_step {Y : Type}
    (J : ℕ → Y) (J0 : Y)
    (h : ∀ t, J t = J0) (t : ℕ) :
    J (t + 1) = J t
```

This theorem is completely independent of the internal construction of `J`.

It holds for:

- a single branch operator;
- an arbitrary matrix;
- a fifteen-hop composite;
- a multi-reader unitary;
- a one-beat quantum channel;
- a walk extended by auxiliary spin and clock degrees of freedom.

No additional quaternion complexity can defeat it while preserving its hypothesis.

However, the physical conclusion that the two words have identical mass states also uses a separate identification:

\[
H_d=\mathcal F(J(t)),
\qquad
H_u=\mathcal F(J(t+1)),
\]

for the **same** extraction map \(\mathcal F\).

Under these two conditions,

\[
H_u=H_d,
\]

and thus

\[
\boxed{
[H_u,H_d]=0.
}
\]

There are exactly two logical ways to escape this implication:

### Escape A — genuinely distinct effective joint steps

\[
\boxed{
J(t+1)\ne J(t).
}
\]

The change must be physical, not just a change of basis or an arbitrary relabelling of the three frame starts.

### Escape B — distinct physical word reductions

Even with a common stationary \(J\),

\[
\boxed{
H_d=\mathcal F_d(J),
\qquad
H_u=\mathcal F_u(J),
\qquad
\mathcal F_d\ne\mathcal F_u.
}
\]

For example, the two words might occupy different physically distinguished sectors of the joint operator, with a fixed weak-current identification between their family spaces.

In that case `joint_one_step` remains true, but the inference from equal joint steps to equal reduced mass forms no longer applies.

This is a potentially important architectural alternative to a beat-dependent fundamental law.

It is not currently supplied by the nine files.

---

## 4.5 A new exact warning: alternating schedules alone do not establish mixing

The obvious parameter-free experiment is

\[
\text{PAIR\_A},\ \text{PAIR\_B},\
\text{PAIR\_A},\ \text{PAIR\_B},\ldots
\]

This yields distinct one-beat operators

\[
J_A,\qquad J_B.
\]

But the two-beat Floquet operators are

\[
F_0=J_BJ_A,
\qquad
F_1=J_AJ_B.
\]

If \(J_A\) is invertible,

\[
\boxed{
F_1=J_AF_0J_A^{-1}.
}
\]

Thus the two choices of the starting beat have identical spectra.

Their eigenvectors are related by ordinary micromotion.

If the weak-current identification transports the states by that same micromotion, the apparent mixing disappears.

Therefore an alternating schedule is a useful diagnostic, but it is not automatically a physical flavour mechanism.

One must specify the actual physical current that compares the two sectors.

This is especially relevant to Test 2b: an order-one commutator from a chosen transport matrix demonstrates algebraic possibility, not that the chosen transport is a physical observable of the walk.

---

## 4.6 Exact test for a genuine mass-state misalignment

Let the reduced family matrices be Hermitian,

\[
H_d=H_d^\dagger,\qquad H_u=H_u^\dagger,
\]

in a common basis fixed by the interaction that compares the two words.

Define

\[
C=[H_u,H_d].
\]

If

\[
C\ne0,
\]

the two forms cannot be simultaneously diagonalized.

Choose the down basis,

\[
H_d=\operatorname{diag}(d_1,d_2,d_3).
\]

Then

\[
C_{ij}=(d_j-d_i)(H_u)_{ij}.
\]

It follows that

\[
\boxed{
\|C\|_F^2
=
2\sum_{i<j}
(d_i-d_j)^2|(H_u)_{ij}|^2.
}
\]

This is the exact mixing diagnostic.

An off-diagonal entry in an arbitrarily chosen basis is insufficient. The weighted off-diagonal terms in the other sector's mass basis are what matter.

A dimensionless witness can be defined by removing the scalar parts,

\[
\widetilde H_s
=
H_s-\frac{\operatorname{tr}H_s}{3}I,
\]

and taking

\[
\mathcal I_{\rm norm}
=
\frac{\|[H_u,H_d]\|_F}
{\sqrt2\|\widetilde H_u\|_F\|\widetilde H_d\|_F},
\]

when both denominators are nonzero.

This is a proposed normalization for future checks, not necessarily the same normalization as the banked \(\mathcal I\).

An order-one value would show nonperturbative misalignment. It would not, by itself, constitute a prediction of the observed CKM hierarchy.

---

## 4.7 Exact CP invariant and its minimal ingredients

In the same down basis,

\[
\det[H_u,H_d]
=
2i(d_2-d_1)(d_3-d_2)(d_1-d_3)
\operatorname{Im}
\left(
(H_u)_{12}(H_u)_{23}(H_u)_{31}
\right).
\]

Therefore

\[
\boxed{
\operatorname{Im}\det[H_u,H_d]
=
2(d_2-d_1)(d_3-d_2)(d_1-d_3)
\operatorname{Im}
\left(
(H_u)_{12}(H_u)_{23}(H_u)_{31}
\right).
}
\]

Three necessary ingredients are immediately visible.

### 1. Three nondegenerate families

If two down eigenvalues coincide, the invariant vanishes.

By symmetry, the same applies to the up sector.

In particular,

\[
\operatorname{spec}H_d=(\Gamma,0,0)
\]

forces

\[
\operatorname{Im}\det[H_u,H_d]=0
\]

for every \(H_u\).

**Rank-1 breaking is therefore a prerequisite for physical three-family CP violation, not merely a separate phenomenological objective.**

### 2. A closed three-family transition cycle

The three entries

\[
(H_u)_{12},\quad(H_u)_{23},\quad(H_u)_{31}
\]

must all participate.

A two-family rotation cannot produce this invariant.

### 3. A nonremovable complex phase

The relevant phase is

\[
\Phi_{\rm fam}
=
\arg\left(
(H_u)_{12}(H_u)_{23}(H_u)_{31}
\right).
\]

It is invariant under independent rephasing of the three down eigenvectors.

An arbitrary complex matrix element is insufficient. A phase confined to a tree of family transitions can be removed by rephasing.

The closed-loop phase is what survives.

This suggests the correct role for `CubeWalk.odd_eighths`: it is a potential microscopic source for a **family-loop phase**, but a derivation relating the two is still required.

---

## 4.8 The strongest candidate for a shared rank-and-mixing mechanism

The appropriate object to derive from the actual walk is a family-space projected transition amplitude at each read.

Let \(E\) embed a common three-copy space into the full walker Hilbert space. Let \(Q_i\) be the actual travel prefix, and let \(P_i,A_i\) be the physical read support and axis at that pulse.

Define the pulled-back interactions

\[
\boxed{
B_i=E^\dagger Q_i^\dagger P_i Q_iE,
}
\]

\[
\boxed{
C_i=E^\dagger Q_i^\dagger A_i Q_iE.
}
\]

These definitions insert no adjustable coupling. They expose precisely which copy algebra the walk already contains, once the actual physical embedding \(E\) is fixed.

The complete branch operator before reduction is

\[
J_{\sigma}
=
Q_{15}
\prod_{i=15}^{1}
Q_i^\dagger
V(P_i,A_i,\sigma,\theta_i)
Q_i.
\]

The following tests decide whether a unified flavour mechanism is even available:

\[
\boxed{
\begin{aligned}
&\dim\operatorname{span}
\{\operatorname{im}B_i\}=3,\\
&\exists i,j:
[B_i,B_j]\ne0
\quad\text{or}\quad
[C_i,C_j]\ne0,\\
&\exists\text{ physically distinct word reductions }H_u,H_d,\\
&[H_u,H_d]\ne0,\\
&\operatorname{Im}\det[H_u,H_d]\ne0.
\end{aligned}
}
\]

For an exact kept-reader calculation, one must retain the full joint evolution before performing the final family reduction. Compressing the factors individually is not generally equivalent to compressing their product.

On the current one-class, class-preserving architecture,

\[
B_i\propto\Pi_0
\]

on the family factor, so the first test already fails.

### Gap 3 verdict

The exact missing ingredient is not simply “reader motion.”

It is:

\[
\boxed{
\text{A derived physical distinction between the two words' effective copy-space forms.}
}
\]

That distinction must survive:

- the full joint beat;
- the family-space projection;
- removal of common basis changes;
- and the weak-current comparison.

No supplied theorem or operator currently produces it.

---

# 5. Gap 4 — Neutrinos on the beat

## 5.1 What is already mathematically established

The existing chain proves the numerical mass triple

\[
m_1=1,\qquad
m_2=4,\qquad
m_3=12+6\sqrt3
\]

from the named rule rows.

Therefore

\[
\mathcal R
=
\frac{m_3^2-m_1^2}{m_2^2-m_1^2}
\]

is exactly

\[
\boxed{
\mathcal R
=
\frac{251+144\sqrt3}{15}
\approx33.361.
}
\]

This arithmetic does not depend on whether the frame reader is `STEP`, `PAIR_A` or `PAIR_B`.

The missing theorem is the identification of actual beat-carried rows with the arguments of `Locks.ruleMass`:

\[
v_1=-1,\qquad
v_2=0,\qquad
v_3=\frac1{\sqrt3}.
\]

The sign selection and the three speed magnitudes are different claims.

`ReadStack.stack_table` establishes the table under `NuThirdRead.Rows`; it does not derive those rows as group velocities of the three-frame operator.

---

## 5.2 The exact three-frame clock lift

Let

\[
F_0(k),\quad F_1(k),\quad F_2(k)
\]

denote the three physical frame operators. These may include the pair reads and, if necessary, the reader's Hilbert space.

Define the lifted one-frame clock operator

\[
\boxed{
\mathcal L(k)=
\begin{pmatrix}
0&0&F_2(k)\\
F_0(k)&0&0\\
0&F_1(k)&0
\end{pmatrix}.
}
\]

Then

\[
\boxed{
\mathcal L(k)^3=
\begin{pmatrix}
F_2F_1F_0&0&0\\
0&F_0F_2F_1&0\\
0&0&F_1F_0F_2
\end{pmatrix}.
}
\]

For invertible frames, the three diagonal blocks are conjugate.

Write

\[
W_0=F_2F_1F_0.
\]

Suppose

\[
W_0(k)u(k)=e^{-i\Omega(k)}u(k).
\]

The lifted eigenphases are then locally

\[
\omega_j(k)
=
\frac{\Omega(k)+2\pi j}{3},
\qquad j=0,1,2.
\]

Differentiating along any momentum coordinate,

\[
\boxed{
\frac{\partial\omega_j}{\partial k_a}
=
\frac13\frac{\partial\Omega}{\partial k_a}.
}
\]

The right-hand side is independent of \(j\).

But \(\Omega\) is the phase accumulated in **three** frames. Consequently the physical velocity per frame is precisely this same derivative divided by three.

Therefore:

\[
\boxed{
\text{A pure three-frame clock lift creates no new physical group velocities.}
}
\]

The extra Floquet zones differ in quasienergy offsets, not in their slopes.

This is an exact result for the coherent lifted operator, away from branch singularities and with the appropriate continuation through degeneracies.

It applies equally to `PAIR_A` and `PAIR_B`.

---

## 5.3 What happens at the origin for the supplied quaternion operator?

There is an additional exact result.

At \(k=0\),

\[
W_\sigma(0)
=
\exp(-\sigma n\Phi),
\qquad
\Phi=\frac{\lambda\pi}{4},
\]

because every hop is the identity there.

Consider the derivative of the scalar part of \(W_\sigma\) at the origin.

A differentiated hop along coordinate \(a\) contributes its half-cell size divided by two. The read factors before and after that insertion are all rotations about \(n\).

By cyclicity of the quaternion scalar part,

\[
\frac{\partial}{\partial k_a}
\operatorname{Re}W_\sigma(0)
=
\sigma \sin\Phi\,
n_a\sum_{i:a_i=a}\frac{w_i}{2}.
\]

The three frames contain total half-cell size six along each coordinate:

\[
\sum_{i:a_i=a}w_i=6.
\]

Hence

\[
\boxed{
\frac{\partial}{\partial k_a}
\operatorname{Re}W_\sigma(0)
=
3\sigma n_a\sin\Phi.
}
\]

If the quaternion eigenphase \(\Omega_\sigma\) is defined locally by

\[
\cos\Omega_\sigma=\operatorname{Re}W_\sigma,
\qquad
\Omega_\sigma(0)=\Phi,
\]

then for \(0<\Phi<\pi\),

\[
\boxed{
\partial_{k_a}\Omega_\sigma(0)
=
-3\sigma n_a.
}
\]

Dividing by three frames gives the per-frame slope

\[
\boxed{
\frac13\partial_{k_a}\Omega_\sigma(0)
=
-\frac{\sigma}{\sqrt3}.
}
\]

This is independent of reader placement.

In particular, both pair schedules preserve a natural origin eigenphase slope of magnitude \(1/\sqrt3\) along a coordinate axis.

That is potentially relevant to the fast-with row.

But this result does **not** establish the full neutrino rule:

- the bare branch eigenphase is not automatically the carried velocity of the reduced neutrino channel;
- the two opposite eigenphases do not supply the three physically selected rows;
- the zero and \(-1\) rows must still be identified;
- the physical direction used for the row velocity must match the velocity convention in `BEAT_ROWS.md`.

The last point is especially important because the gradient along \(n\) has a different projection from a coordinate-axis derivative.

---

## 5.4 Can a reader-weighted observable retain the original ratio?

Potentially, but that would be a different physical assertion from a beat-carried speed.

Suppose an orbital state \(\psi\) meets the six reads at prefixes \(Q_i\).

A natural read-event observable has the schematic form

\[
\mathcal O_{\rm read}(\psi)
=
\sum_{i\in\mathcal P}
\theta_i
\left\langle
Q_i\psi,
O_iQ_i\psi
\right\rangle,
\]

where

\[
\mathcal P=
\begin{cases}
\{1,4,6,9,11,14\}&\text{PAIR\_A},\\
\{2,3,7,8,12,13\}&\text{PAIR\_B}.
\end{cases}
\]

The normalization can be fixed by

\[
\sum_i\theta_i=\frac\pi4.
\]

However, the local observable \(O_i\) must be derived from the physical record or interaction. It cannot be chosen because its expectation reproduces \(33.361\).

For example, a derivative of the full beat with respect to a physical source coupled at the actual read events could define such an observable. That would distinguish read-event response from group velocity in a principled way.

No such source or measurement definition is included in the supplied files.

### Gap 4 verdict

\[
\boxed{
\begin{array}{l}
33.361\text{ is an exact property of the existing rule rows};\\
\text{it is not yet an established property of beat-carried rows};\\
\text{a clock lift alone cannot change the physical velocity spectrum}.
\end{array}
}
\]

It would be premature to assert that the ratio is *strictly* a single-frame property for every possible interior reader. Changing the reader changes the actual beat operator.

But if the newly computed pair-reader beat velocities still yield \(2.26\)–\(8.70\), relabelling the same dynamics as a three-frame lift cannot rescue the ratio.

One would then need an independently justified read-event observable or a change in the physical row identification.

---

# 6. Gap 5 — Couplings, matter excess and the early universe

These problems do not all sit at the same logical level.

## 6.1 Gauge coupling matching: `SPLIT-SPECTRUM-2`

The existing chain contains exact arithmetic such as

\[
4\pi/g_{\rm act}^2=8\pi
\]

in its supplied convention, together with the coefficient identity

\[
\frac{3}{2}\frac{32}{9}=\frac{16}{3}.
\]

The latter leads to

\[
\frac{2}{9\pi^2}\ln3-\frac1{24\pi^2}
=
\frac{16\ln3-3}{72\pi^2}.
\]

These are attractive numerical and algebraic relations, but none establishes the full gauge threshold matching.

The record reports

\[
\alpha_U^{-1}=22.586,
\qquad
\text{residual}=-6.34\ \text{to}\ -9.22,
\]

with no partner scale solving the specified matching problem.

The pair reader might alter:

- the physical spectrum of loop-active modes;
- threshold decoupling;
- the photon velocity renormalization;
- possibly a matching constant, if independently derived from the same regulated theory.

But changing the photon leak is not itself a derivation of altered gauge beta coefficients or threshold corrections.

A generic one-loop matching equation has the structure

\[
\alpha_i^{-1}(\mu)
=
\alpha_U^{-1}
+
\frac{b_i}{2\pi}\ln\frac{M_U}{\mu}
+
\Delta_i^{\rm threshold}
+
\Delta_i^{\rm match}.
\]

None of the supplied operators specifies the complete \(\Delta_i\) for the pair reader.

**Verdict:** potentially coupled through a future derivation of the physical spectrum, but independent at the present theorem level.

The `SPLIT-SPECTRUM-2` failure remains a failure of its stated matching prescription.

---

## 6.2 `JOIN-RATE-2` and one \(\tan\beta\)

This requires a common solution of gauge and Yukawa or mass-sector matching conditions.

The supplied quaternion operator has no parameter or operator identified as

\[
\tan\beta,
\]

nor a map from the two interior strata to the relevant physical vacuum expectation values or Yukawa couplings.

Assigning, for example,

\[
\tan\beta=\frac{\text{face share}}{\text{edge share}}
\]

would be numerology unless the physical join-rate equation independently produced that ratio.

`CubeWalk.frame_shares` proves the frame coefficients' squared amplitudes. It does not prove a Higgs-sector coupling relation.

**Verdict:** independent missing derivation.

---

## 6.3 Matter excess: `TF3-WALK-1`

This problem has the strongest potential connection to the missing family transport.

The existing geometry supplies:

- a distinction between travel-then-read and read-then-travel;
- exact forward/reverse complex-conjugate spin amplitudes;
- a candidate orientation-sensitive triple of family paths, if such paths can be derived.

A prospective physical source might depend on the flavour invariant

\[
\mathcal J_{\rm CP}
=
\operatorname{Im}\det[H_u,H_d].
\]

But the sign and magnitude of the final matter excess require much more than a nonzero invariant.

In particular, one needs an actual evolution equation identifying:

- the matter-number observable;
- which interactions change it;
- departure from equilibrium;
- the physical orientation of time and the initial condition;
- the transfer of the CP-sensitive contribution into net count.

The supplied `Read.count_kept` proves

\[
(\operatorname{readState}(n,e,s))_1=s_1.
\]

Thus the specified read by itself does not change the scalar count.

That is a useful exact constraint. Any matter-production mechanism must involve some additional population dynamics or a separately defined matter-minus-antimatter observable not identified with that conserved scalar count.

Also, the two possible oriented spin traces are

\[
\frac{1-i}{256},
\qquad
\frac{1+i}{256}.
\]

Selecting the one that gives the desired sign after seeing the answer would not derive the asymmetry.

The orientation has to be fixed by the physical construction before running the matter calculation.

**Verdict:** coupled in principle to the missing flavour and CP transport; the presently observed wrong sign is not repaired by Test 1 or Test 2.

---

## 6.4 Early universe

`EndToEndShort.short_chain` explicitly depends on

```lean
(rows : NuThirdRead.Rows)
(ruled : EndToEnd.Ruled)
```

and the chain includes conditional results such as

\[
\operatorname{fillDeficit}(0)=1,
\]

\[
\operatorname{fillDeficit}(1)=\frac23,
\]

\[
\operatorname{fillDeficit}(2)=\frac13.
\]

Those results are not invalidated merely by moving the reads from all fifteen hops to six interior boundaries, provided the hypotheses and definitions being used remain satisfied.

But the six-pulse calculation does not discharge the `Ruled` assumptions or establish the missing cosmological initial-value dynamics.

There is also no supplied equation relating the infrared colour stiffness

\[
M_{nn}
\]

to the expansion history, the frame count or the initial cosmological state.

**Verdict:** the conditional arithmetic remains as recorded. A dynamical cosmological completion is independent of the present placement screen.

---

# 7. The minimal unified construction to test

There is one worthwhile unification attempt left within the mathematical structures you supplied. It should be treated as a falsifiable extraction protocol, not as a solved mechanism.

## 7.1 Construction: the physical prefix-pulled read algebra

Use the actual walk, without introducing adjustable rotation angles or arbitrary family matrices.

For each read event \(i\), construct:

\[
Q_i=U_i\cdots U_1,
\]

\[
\widetilde P_i=Q_i^\dagger P_iQ_i,
\]

\[
\widetilde A_i=Q_i^\dagger A_iQ_i.
\]

Here \(P_i\) must be the real physical moving-plane projector and \(A_i=P_i s_n\) its actual read generator.

For the existing placement \(p\), define

\[
\theta_i^p
=
\begin{cases}
\pi/24,&i\in\mathcal P_p,\\
0,&\text{otherwise}.
\end{cases}
\]

Use the existing branch operator

\[
\widetilde V_i^p(\sigma)
=
1-\widetilde P_i
+
\cos\theta_i^p\,\widetilde P_i
-
i\sigma\sin\theta_i^p\,\widetilde A_i.
\]

The complete branch step is

\[
\boxed{
J_\sigma^p
=
Q_{15}
\widetilde V_{15}^p(\sigma)
\cdots
\widetilde V_1^p(\sigma).
}
\]

This combines the supplied `CubeWalk` and `KeptMixing.V` structures exactly.

The quaternion operator is recovered in the homogeneous spin-only specialization with \(P_i=I\), subject to branch-sign convention.

Now perform three separate extractions from this same physical operator:

1. **Momentum dependence:** propagation, zero sets and loop prices.
2. **Copy dependence:** class support, family rates and mass eigenvectors.
3. **Read-event dependence:** the actual neutrino response observable.

This is the cleanest possible unification attempt because it begins with one actual joint operator instead of independently invented effective matrices.

## 7.2 Where this construction fails as presently defined

If the actual bare prefixes preserve the three classes,

\[
[Q_i,\Pi_j]=0,
\]

and the moving plane stays on class zero,

\[
P_i=\Pi_0 P_i\Pi_0,
\]

then

\[
\begin{aligned}
\widetilde P_i
&=Q_i^\dagger\Pi_0P_i\Pi_0Q_i\\
&=\Pi_0\widetilde P_i\Pi_0.
\end{aligned}
\]

Likewise,

\[
\widetilde A_i=\Pi_0\widetilde A_i\Pi_0.
\]

Hence noncommutativity among the pulled-back spin axes cannot produce copy transitions outside class zero.

Furthermore, if the same schedule repeats and the words use the same mass extraction,

\[
H_d=\mathcal F(J^p),
\qquad
H_u=\mathcal F(J^p),
\]

their commutator is zero.

Therefore:

\[
\boxed{
\text{The present fixed-plane, stationary-beat architecture cannot solve all gaps.}
}
\]

This is an exact no-go under the stated class-preservation and common-extraction assumptions.

---

# 8. Lean 4 theorem package

The following is a proposed new file such as:

```text
lean/CIRISHolon/InteriorReadNoGo.lean
```

I have written these declarations against the supplied names and Mathlib conventions. They are intended as directly checkable theorem targets with proof scripts for the elementary parts. I have not run Lean on them here, so they should not yet be entered as checked results.

## 8.1 Geometry and exact turn accounting

```lean
import Mathlib
import CIRISHolon.CubeWalk
import CIRISHolon.OneClass
import CIRISHolon.ReadStack
import CIRISHolon.KeptMixing
import CIRISHolon.ReaderWalks
import CIRISHolon.NextOrderMixing

namespace CIRISHolon.InteriorReadNoGo

open Matrix Complex
open CIRISHolon

noncomputable section

/-- The two reflected pairs of interior hop boundaries. -/
def pairA : List ℕ := [1, 4]

def pairB : List ℕ := [2, 3]

/-- Both interior schedules spend exactly one frame-third. -/
theorem pair_frame_turn :
    (2 : ℝ) * (Real.pi / 24) = Real.pi / 12 := by
  ring

/-- Six fixed-eigenvalue reads spend the exact quarter-turn
    budget of a beat and give orthogonal records. -/
theorem kept_six_twelfths :
    (6 : ℝ) * (Real.pi / 24) = Real.pi / 4 ∧
    ReadWidth.overlap
      (ReadWidth.record
        (((6 : ℕ) : ℝ) * (Real.pi / 24)) 1)
      (ReadWidth.record
        (((6 : ℕ) : ℝ) * (Real.pi / 24)) (-1)) = 0 := by
  have e :
      ((6 : ℕ) : ℝ) * (Real.pi / 24) =
        Real.pi / 4 := by
    push_cast
    ring
  refine ⟨by ring, ?_⟩
  rw [e]
  exact ReadWidth.quarter_turn

set_option maxRecDepth 100000 in
/-- PAIR_A samples the two edge middles;
    PAIR_B samples the two face middles. -/
theorem pair_strata :
    ∀ r : Fin 3,
      CubeWalk.oddCount
        (CubeWalk.pos (5 * r.val + 1)) = 1 ∧
      CubeWalk.oddCount
        (CubeWalk.pos (5 * r.val + 4)) = 1 ∧
      CubeWalk.oddCount
        (CubeWalk.pos (5 * r.val + 2)) = 2 ∧
      CubeWalk.oddCount
        (CubeWalk.pos (5 * r.val + 3)) = 2 := by
  decide

/-- The reflected pairs select offsets (3,15) and (6,12)
    from the actual walk's plane offsets. -/
theorem pair_offsets :
    ∀ r : Fin 3,
      (pairA.map (fun i =>
        (OneClass.planeOffsets r).getD i 0)) = [3, 15] ∧
      (pairB.map (fun i =>
        (OneClass.planeOffsets r).getD i 0)) = [6, 12] := by
  intro r
  rw [OneClass.plane_in_one_class_from_frame.1 r]
  decide

/-- Neither reflected pair changes the plane's class. -/
theorem pair_offsets_one_class (n : ℕ) :
    (3 + 18 * n) % 3 = 0 ∧
    (15 + 18 * n) % 3 = 0 ∧
    (6 + 18 * n) % 3 = 0 ∧
    (12 + 18 * n) % 3 = 0 := by
  omega
```

The last result can be generalized immediately from the existing theorem:

```lean
/-- Any selection of existing frame-boundary offsets
    remains in the same class. -/
theorem any_boundary_schedule_one_class
    (r : Fin 3) (L : List ℕ)
    (hL : ∀ t ∈ L, t ∈ OneClass.planeOffsets r) :
    ∀ t ∈ L, ∀ n : ℕ, (t + 18 * n) % 3 = 0 := by
  intro t ht n
  exact
    OneClass.plane_in_one_class_from_frame.2.2
      r t (hL t ht) n
```

This is stronger than a statement about the two pairs specifically.

---

## 8.2 Far-corner reflection algebra

These are stated independently of trigonometric evaluation and should be inexpensive to check.

```lean
abbrev Vec := Fin 3 → ℝ

/-- Coordinate half-turn on a spatial vector. -/
def half (a : Fin 3) (v : Vec) : Vec :=
  fun j => if j = a then v j else -v j

/-- Cyclic rotation of spatial coordinates. -/
def cyc (v : Vec) : Vec :=
  ![v 2, v 0, v 1]

/-- The colour direction is fixed by cyclic rotation. -/
theorem cyc_colour (c : ℝ) :
    cyc (fun _ => c) = fun _ => c := by
  funext i
  fin_cases i <;> rfl

/-- Two different coordinate half-turns compose
    to the third half-turn. -/
theorem half_half_cycle (v : Vec) :
    half 0 (half 1 v) = half 2 v ∧
    half 1 (half 2 v) = half 0 v ∧
    half 2 (half 0 v) = half 1 v := by
  refine ⟨?_, ?_, ?_⟩ <;>
    funext i <;>
    fin_cases i <;>
    simp [half]

/-- The three reflected axes are cyclically related. -/
theorem cyc_half_colour (c : ℝ) :
    cyc (half 0 (fun _ => c)) =
      half 1 (fun _ => c) ∧
    cyc (half 1 (fun _ => c)) =
      half 2 (fun _ => c) ∧
    cyc (half 2 (fun _ => c)) =
      half 0 (fun _ => c) := by
  refine ⟨?_, ?_, ?_⟩ <;>
    funext i <;>
    fin_cases i <;>
    simp [cyc, half]
```

A useful subsequent formalization target is the equivariance of `StraightLine.tmul` under `cyc`, followed by the full all-strength far-corner identity.

The supplied Lean files do not yet contain a definition of `kept_nodes.mjs`'s schedule-dependent quaternion beat, so that definition must be added before claiming a formal theorem about its leak.

---

## 8.3 The exact soft-colour algebra

Separating real and imaginary components avoids dependence on complex norm simplification.

```lean
/-- Squared pairwise phasor differences, for one
    real component of the three axis phasors. -/
def spread (x y z : ℝ) : ℝ :=
  (x - y)^2 + (y - z)^2 + (z - x)^2

/-- Adding a common phasor component changes no spread. -/
theorem spread_shift (x y z a : ℝ) :
    spread (a + x) (a + y) (a + z) =
      spread x y z := by
  unfold spread
  ring

/-- Reflection about a common phasor centre changes
    no spread. This is the PAIR_A / PAIR_B identity. -/
theorem spread_reflect
    (x y z a b d : ℝ) :
    spread (a - d*x) (a - d*y) (a - d*z) =
      spread (b + d*x) (b + d*y) (b + d*z) := by
  unfold spread
  ring

/-- The colour-direction quadratic form,
    written as pairwise phasor spread. -/
theorem colour_form
    (x y z : ℝ) :
    ((x^2 + y^2 + z^2) / 6 -
      (x*y + y*z + z*x) / 6) / 3 =
      spread x y z / 36 := by
  unfold spread
  ring

/-- The quadratic colour stiffness vanishes
    precisely when all phasor components coincide. -/
theorem spread_zero_iff (x y z : ℝ) :
    spread x y z = 0 ↔ x = y ∧ y = z := by
  constructor
  · intro h
    unfold spread at h
    have hxy : (x - y)^2 = 0 := by
      nlinarith [sq_nonneg (x-y),
        sq_nonneg (y-z), sq_nonneg (z-x)]
    have hyz : (y - z)^2 = 0 := by
      nlinarith [sq_nonneg (x-y),
        sq_nonneg (y-z), sq_nonneg (z-x)]
    constructor <;> nlinarith
  · rintro ⟨rfl, rfl⟩
    simp [spread]

/-- Soft stiffness after using the three-point
    unit-circle phasor sum. -/
def pairColour (β : ℝ) : ℝ :=
  (1 - Real.cos β)^2 / 9 *
    (9 - (1 + 2 * Real.cos (2 * β))^2)

/-- Exact full-strength colour stiffness. -/
theorem pairColour_full :
    pairColour (Real.pi / 12) =
      (1 - Real.cos (Real.pi / 12))^2 / 9 *
        (5 - 2 * Real.sqrt 3) := by
  unfold pairColour
  rw [show 2 * (Real.pi / 12) =
      Real.pi / 6 by ring]
  rw [Real.cos_pi_div_six]
  have h3 : Real.sqrt 3 ^ 2 = 3 :=
    Real.sq_sqrt (by norm_num)
  congr 1
  nlinarith
```

The next layer would connect `colour_form` to the finite fifteen-hop sums and prove the closed phasor formulas for each schedule.

That would turn the analytical result into a formal theorem about the actual reader, rather than merely its reduced algebra.

---

## 8.4 A formal multi-step extension of the one-class no-go

A convenient abstraction is to compare two evolutions on an invariant unread set.

```lean
/-- A sequence of steps, applied in chronological order. -/
def evolve {Y : Type} (U : ℕ → Y → Y)
    (y : Y) : ℕ → Y
  | 0 => y
  | n + 1 => U n (evolve U y n)

/-- Travel with a read performed after each step. -/
def withRead {Y : Type} (U R : ℕ → Y → Y) :
    ℕ → Y → Y :=
  fun i y => R i (U i y)

/-- An unread invariant sector remains unread for
    any number of interleaved travel/read steps. -/
theorem unread_sector_evolution
    {Y : Type}
    (U R : ℕ → Y → Y)
    (S : Set Y)
    (hU : ∀ i y, y ∈ S → U i y ∈ S)
    (hR : ∀ i y, y ∈ S → R i y = y)
    (y : Y) (hy : y ∈ S) (n : ℕ) :
    evolve (withRead U R) y n = evolve U y n ∧
    evolve U y n ∈ S := by
  induction n with
  | zero =>
    exact ⟨rfl, hy⟩
  | succ n ih =>
    have hs : U n (evolve U y n) ∈ S :=
      hU n _ ih.2
    constructor
    · simp only [evolve, withRead, ih.1]
      exact hR n _ hs
    · exact hs
```

This theorem isolates exactly the extra hypothesis needed to upgrade `OneClass.one_class_the_read` to a no-go for an entire schedule.

It is intentionally not formulated as though the class-preservation property arose automatically from the local read theorem.

---

## 8.5 Stationary effective forms and the mixing obstruction

```lean
abbrev M3 := Matrix (Fin 3) (Fin 3) ℂ

def comm (A B : M3) : M3 :=
  A * B - B * A

/-- A common stationary joint operator with a common
    physical reduction gives identical word forms. -/
theorem stationary_common_reduction
    {Y : Type}
    (J : ℕ → Y) (J0 : Y)
    (hJ : ∀ t, J t = J0)
    (mass : Y → M3) (t : ℕ) :
    mass (J (t + 1)) = mass (J t) ∧
    comm (mass (J (t + 1))) (mass (J t)) = 0 := by
  have h :=
    NextOrderMixing.joint_one_step J J0 hJ t
  rw [h]
  simp [comm]

/-- Breaking the copies' symmetry inside a stationary
    form is not itself a mixing witness. -/
theorem repeated_form_no_mixing
    (H T : M3) (_h : H * T ≠ T * H) :
    comm H H = 0 := by
  simp [comm]

/-- A noncommuting pair requires distinct forms. -/
theorem mixing_requires_difference
    (Hu Hd : M3) (h : comm Hu Hd ≠ 0) :
    Hu ≠ Hd := by
  intro e
  subst Hu
  exact h (by simp [comm])

/-- With one common reduction, a nonzero commutator
    certifies an actual difference in joint steps. -/
theorem mixing_requires_step_difference
    {Y : Type}
    (J : ℕ → Y)
    (mass : Y → M3) (t : ℕ)
    (h :
      comm (mass (J (t + 1))) (mass (J t)) ≠ 0) :
    J (t + 1) ≠ J t := by
  intro e
  apply h
  rw [e]
  simp [comm]

/-- A common stationary step can only give mixing
    through physically distinct word reductions. -/
theorem stationary_mixing_requires_distinct_reductions
    {Y : Type}
    (J0 : Y)
    (up down : Y → M3)
    (h : comm (up J0) (down J0) ≠ 0) :
    up ≠ down := by
  intro e
  subst up
  exact h (by simp [comm])
```

The last theorem is the formal statement of the alternative architectural escape.

---

## 8.6 The alternating-beat similarity obstruction

```lean
/-- The two cyclic starting points of a two-beat
    product are related by conjugation. -/
theorem alternating_similarity
    (A B Ainv : M3)
    (h : A * Ainv = 1) :
    A * (B * A) * Ainv = A * B := by
  calc
    A * (B * A) * Ainv =
        A * B * (A * Ainv) := by
          simp only [Matrix.mul_assoc]
    _ = A * B := by
          rw [h, Matrix.mul_one]
```

This is not itself a no-go against every physical alternating process. It prevents interpreting a mere change of Floquet starting section as automatically establishing a new mass spectrum.

---

## 8.7 CP vanishes with a twofold family degeneracy

A sparse three-by-three determinant theorem is sufficient to formalize the important special case.

```lean
/-- Diagonal form with a heavy eigenvalue and
    two exactly degenerate light eigenvalues. -/
def heavyDoublet (a b : ℂ) : M3 :=
  !![a, 0, 0;
     0, b, 0;
     0, 0, b]

/-- The commutator with a heavy-plus-doublet form
    has zero determinant for any other form. -/
theorem heavyDoublet_comm_det
    (H : M3) (a b : ℂ) :
    (comm H (heavyDoublet a b)).det = 0 := by
  simp only [comm, heavyDoublet,
    Matrix.det_fin_three,
    Matrix.sub_apply, Matrix.mul_apply,
    Fin.sum_univ_three]
  simp
  <;> ring

/-- Rank-one breaking is necessary for a nonzero
    three-family determinant CP invariant. -/
theorem rank_one_no_CP
    (H : M3) (Γ : ℂ) :
    (comm H (heavyDoublet Γ 0)).det.im = 0 := by
  rw [heavyDoublet_comm_det]
  simp
```

This gives a direct formal bridge between Gaps 2 and 3.

It is stronger than testing a few randomly selected up-sector matrices against a rank-one down sector.

---

## 8.8 The clock-lift cube identity

The core identity can be proved without building a block-matrix API.

```lean
abbrev Clock (V : Type) := V × V × V

/-- One frame on a three-frame clock. -/
def clockStep {V : Type}
    (F0 F1 F2 : V → V) (x : Clock V) :
    Clock V :=
  (F2 x.2.2, F0 x.1, F1 x.2.1)

/-- Three clock steps are the three cyclic beat products. -/
theorem clock_cube {V : Type}
    (F0 F1 F2 : V → V) (x : Clock V) :
    clockStep F0 F1 F2
      (clockStep F0 F1 F2
        (clockStep F0 F1 F2 x)) =
      (F2 (F1 (F0 x.1)),
       F0 (F2 (F1 x.2.1)),
       F1 (F0 (F2 x.2.2))) := by
  rfl

/-- Floquet-zone offsets do not change phase derivatives. -/
theorem lift_velocity
    (Ω : ℝ → ℝ) (k v : ℝ)
    (h : HasDerivAt Ω v k) (j : ℤ) :
    HasDerivAt
      (fun x =>
        (Ω x + 2 * Real.pi * (j : ℝ)) / 3)
      (v / 3) k := by
  exact (h.add_const
    (2 * Real.pi * (j : ℝ))).div_const 3

end

end CIRISHolon.InteriorReadNoGo
```

This last theorem proves the derivative statement after the eigenphase relation has been established. A full spectral formalization would additionally prove the eigenvalue correspondence of the lifted operator.

---

# 9. Ordered verification checklist

I would run these in the following order, before performing expensive price calculations or introducing any new model assumptions.

## Stage 1 — One-minute quaternion checks

### 1. All-strength far-corner identity

Add:

```js
PLACE.PAIR_A = () => [
  0,
  ...Array.from({ length: 15 }, (_, i) =>
    [0, 3].includes(i % 5) ? Math.PI / 24 : 0)
];

PLACE.PAIR_B = () => [
  0,
  ...Array.from({ length: 15 }, (_, i) =>
    [1, 2].includes(i % 5) ? Math.PI / 24 : 0)
];
```

Check:

```js
for (const lam of [0.01, 0.03, 0.1, 0.3, 0.6, 1]) {
  for (const start of [0, 1, 2]) {
    const k = [Math.PI, Math.PI, Math.PI];
    const a = leak(k, start, "PAIR_A", lam);
    const b = leak(k, start, "PAIR_B", lam);

    const beta = lam * Math.PI / 12;

    console.log({
      lam,
      start,
      a,
      b,
      difference: a - b,
      quarticCoefficient: a / beta ** 4
    });
  }
}
```

**Prediction**

\[
L_A-L_B=0
\]

to floating-point precision at every strength and start.

At small \(\lambda\),

\[
\frac{L_A}{(\lambda\pi/12)^4}
\longrightarrow
\frac{32}{27}
=
1.185185185\ldots
\]

A systematic disagreement would falsify the far-corner reduction or expose an implementation mismatch.

---

### 2. Exact common colour stiffness

Use the following independent phasor implementation.

```js
function colourStiffness(start, place, lam = 1) {
  const subs = subsFrom(start);
  const th = PLACE[place](subs).map(t => lam * t);

  const Z = Array.from({ length: 3 }, () => [0, 0]);

  let T = th[0];

  for (let i = 0; i < subs.length; i++) {
    const [a, w] = subs[i];

    Z[a][0] += w * Math.cos(2 * T);
    Z[a][1] += w * Math.sin(2 * T);

    T += th[i + 1];
  }

  let spread = 0;

  for (let a = 0; a < 3; a++) {
    for (let b = a + 1; b < 3; b++) {
      const dx = Z[a][0] - Z[b][0];
      const dy = Z[a][1] - Z[b][1];

      spread += dx * dx + dy * dy;
    }
  }

  return spread / 36;
}

function pairColourClosed(lam) {
  const beta = lam * Math.PI / 12;
  const c = Math.cos(beta);

  return (1 - c) ** 2 / 9 *
    (9 - (1 + 2 * Math.cos(2 * beta)) ** 2);
}

for (const lam of [0.1, 0.3, 0.6, 1]) {
  for (const start of [0, 1, 2]) {
    console.log({
      lam,
      start,
      A: colourStiffness(start, "PAIR_A", lam),
      B: colourStiffness(start, "PAIR_B", lam),
      exact: pairColourClosed(lam)
    });
  }
}
```

**Prediction**

Both pairs agree with the closed form at all strengths and starts.

At full strength,

\[
M_{nn}\approx1.981\times10^{-4}.
\]

At weak strength,

\[
M_{nn}/\beta^6\to2/3.
\]

---

### 3. Direct finite-difference soft-channel check

For

\[
t=10^{-1},10^{-2},10^{-3},10^{-4},10^{-5},
\]

compute

\[
D_p(t)=
\frac{L_p(t,t,t)+L_p(-t,-t,-t)}
{6t^2}.
\]

```js
for (const place of ["STEP", "PAIR_A", "PAIR_B"]) {
  for (const h of [1e-1, 1e-2, 1e-3, 1e-4, 1e-5]) {
    const lp = leak([h, h, h], 0, place);
    const lm = leak([-h, -h, -h], 0, place);

    console.log(place, h, (lp + lm) / (6 * h * h));
  }
}
```

**Prediction**

The `PAIR_A` and `PAIR_B` columns converge to the same number despite their differing grid minima.

This also measures the momentum scale below which the colour quadratic approximation becomes reliable.

---

## Stage 2 — Cheapest decisive family no-go tests

### 4. Class-resolved prefix support

On the actual tripled lattice, for every prefix \(Q_i\) at a pulse, compute

\[
\epsilon_{ab}^{(i)}
=
\|\Pi_aQ_i\Pi_b\|_F.
\]

Then compute

\[
\eta_j^{(i)}
=
\|P_iQ_i\Pi_j\|_F.
\]

Do this for both pair schedules and the original `STEP`.

**Kill condition**

If

\[
\eta_1^{(i)}=\eta_2^{(i)}=0
\]

for every pulse, then these schedules cannot produce either light-family rate through this read.

Do not proceed to fit hierarchy parameters in that architecture.

This test is substantially more decisive than searching through additional symmetric pulse placements.

---

### 5. Compare the full physical joint steps, not reader expectation values

Construct the exact operator for the down word and next-beat up word, including the same reader Hilbert space.

Compute

\[
\epsilon_J
=
\frac{\|J_{t+1}-J_t\|_F}{\|J_t\|_F}.
\]

If the actual physical word reductions differ, compute them separately:

\[
H_d=\mathcal F_d(J_t),
\qquad
H_u=\mathcal F_u(J_{t+1}).
\]

**Kill condition**

If

\[
\epsilon_J=0
\]

and

\[
\mathcal F_d=\mathcal F_u,
\]

then the mixing problem is exactly closed in the negative for that construction.

No amount of increasing numerical precision or perturbative order will change the result.

---

### 6. Test any candidate copy transport for physical CP

Only if Steps 4 and 5 pass, compute:

\[
\operatorname{eig}H_u,\qquad
\operatorname{eig}H_d,
\]

\[
\|[H_u,H_d]\|_F,
\]

\[
\operatorname{Im}\det[H_u,H_d].
\]

Additionally, diagonalize \(H_d\) and print

\[
\operatorname{Im}
\left(
(H_u)_{12}(H_u)_{23}(H_u)_{31}
\right).
\]

Repeat after independent basis rephasings accompanied by the correct transformation of the physical current.

**Kill conditions**

- exact doublet degeneracy;
- a common diagonalizing basis;
- a purely real rephasable loop product;
- apparent mixing removed by the physical micromotion or current map.

A complex arbitrary \(T\) should remain only a positive-control test.

---

## Stage 3 — Physical reader calculations

### 7. Run `kept_prices.mjs` on both pairs

Use exactly the same:

- strength normalization;
- regulator;
- momentum grid sequence;
- external momentum prescription;
- starting-frame averaging;
- electron-price convention;
- photon-price convention.

First reproduce `STEP`.

Then run:

```text
PAIR_B, lambda = 1
PAIR_A, lambda = 1
```

Report at minimum:

| Schedule | \(p_e\) | \(p_\gamma\) | \(p_e-p_\gamma\) | Resolution error |
|---|---:|---:|---:|---:|
| STEP | — | — | — | — |
| PAIR_A | — | — | — | — |
| PAIR_B | — | — | — | — |

The existing prices script was not provided here, so I cannot reliably specify its command-line interface or calculate those values.

Particular attention should be given to convergence in the soft colour channel. A uniform grid may misestimate contributions from an anisotropic region whose longitudinal and transverse stiffnesses have such different scales.

**Kill condition**

A converged, nonzero price difference at full strength kills the claim that that placement solves HAND-9 at one loop.

A difference compatible with zero warrants a staked kernel calculation, not yet an exact identity claim.

---

### 8. Re-run beat neutrino rows with a clock-lift control

For each physical row, compute both:

1. the eigenphase derivative of the three-frame beat, divided by three;
2. the eigenphase derivative of the one-frame lifted operator.

Track eigenvectors through crossings rather than merely sorting quasienergies.

**Prediction**

For the coherent clock lift,

\[
v_{\rm lift}=v_{\rm beat}
\]

for corresponding branches.

Compute separately:

- the physical beat-carried speeds;
- the read-event or record-response observable, if one has been independently derived;
- the mass-rule ratio from each.

**Kill condition**

If only the externally imposed one-frame row values give \(33.361\), while actual pair-reader beat velocities do not, then the original beat-speed interpretation fails for those schedules.

The mass arithmetic should remain banked separately.

---

## Stage 4 — Formalization and expensive downstream work

### 9. Formalize the no-go theorems first

Priority order:

1. `pair_offsets_one_class`;
2. `unread_sector_evolution`;
3. `stationary_common_reduction`;
4. `heavyDoublet_comm_det`;
5. `clock_cube`;
6. `lift_velocity`;
7. full quaternion far-corner equality;
8. finite-hop phasor colour form.

These are independent of the expensive physical simulations.

They would prevent future searches from revisiting ruled-out mechanisms under different names.

### 10. Reopen gauge and matter calculations only after physical inputs change

Do not alter gauge matching merely because the leak looks better.

Do not alter matter-excess orientation merely because the spin holonomy has an available imaginary sign.

Require a derived change to the relevant physical operator or spectrum first.

---

# 10. Final assessment

The most important result of this analysis is that the outstanding problems divide into two substantially different classes.

## The reader-placement problem

This is genuinely geometric and tractable with the supplied quaternion operator.

The reflected interior reads give:

\[
\boxed{
L_{111}^{A}=L_{111}^{B}
}
\]

at every strength,

\[
\boxed{
M_{nn}^{A}=M_{nn}^{B}
}
\]

at every strength,

\[
\boxed{
L_{111}^{A,B}
\sim\frac{32}{27}
\left(\frac{\lambda\pi}{12}\right)^4,
}
\]

and

\[
\boxed{
M_{nn}^{A,B}
\sim\frac23
\left(\frac{\lambda\pi}{12}\right)^6.
}
\]

Their physical loop prices remain the decisive outstanding calculation.

## The family and mixing problem

This cannot be solved merely by improving the quaternion leak.

The exact obstructions are:

\[
\boxed{
\begin{aligned}
\text{One-class support}
+\text{class-preserving travel}
&\Rightarrow
\text{two untouched families},\\
\text{stationary joint beat}
+\text{common word reduction}
&\Rightarrow
[H_u,H_d]=0,\\
\text{twofold mass degeneracy}
&\Rightarrow
\operatorname{Im}\det[H_u,H_d]=0.
\end{aligned}
}
\]

These statements remain true however sophisticated the spin geometry inside the beat becomes.

The walk already has the microscopic ingredients of orientation-sensitive complex amplitudes. What it lacks in the supplied record is a theorem that transports those amplitudes into a **physical, noncommuting three-copy algebra with distinguishable word reductions**.

That is the precise point at which I would concentrate the next geometric investigation.

**My recommendation is to bank `PAIR_A` and `PAIR_B` as the two canonical reflected interior candidates, run the full-price comparison, and independently stake the class-resolved prefix-support test before attempting any further unified flavour construction.**

If the prefix-support test vanishes exactly, the correct conclusion is not that another placement must be found. It is that the existing one-class architecture needs a genuinely new, derived copy-space ingredient.

That is the smallest defensible boundary between what the supplied walk already explains and what it still owes.
