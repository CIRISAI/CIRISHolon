# GPT-6.3 Astra — Item 3 Derivation: Induced Gauge Action & Relational Baryogenesis

- Model: `openai/gpt-6.3-astra`
- Prompt tokens: `10147` | Completion tokens: `18410`
- Cost: `$0.8379` (cumulative: `$10.5773` of `$30.00` budget)

# Item 3 — Exact derivation and obstruction

**Verdict: Item 3 does not follow from the current relational-closure theorems. There are two independent mathematical obstructions, one of which is an outright no-go theorem for the requested observable.**

| Requirement | Verdict | Exact reason |
|---|---|---|
| Gauge-covariant links | **PROVED** | `polar_link_covariant` |
| Gauge-invariant Wilson action | **PROVED as an admissible action** | `wilson_trace_invariant` |
| Dynamically induced Wilson coefficient | **UNDERDETERMINED** | No specified excitation determinant, quadratic kernel, or integration measure |
| \(1/\alpha_U=8\pi\) as a kinetic coupling | **NOT DERIVED** | Requires an independent normalization identity |
| Exact surviving gauge group | **UNDERDETERMINED** | Parity and charge assignments do not uniquely determine the dynamical Lie algebra |
| One consistent \(\tan\beta\) | **NOT DERIVED** | Requires the Higgs sector, Yukawa matching and threshold equations |
| Number-changing reversible encounter | **CONSTRUCTIBLE** | Requires an enlarged local state space |
| Nonzero **inclusive** single-beat CP rate difference | **IMPOSSIBLE** | Exact unitarity sum rule |
| Nonzero charge-weighted single-beat asymmetry | **CONSTRUCTIBLE** | Explicit minimal three-channel CPT-compatible gate below |
| Physical sign and magnitude of baryogenesis | **UNDERDETERMINED** | Missing charge-channel embedding and nonequilibrium dynamics |

The useful result is stronger than simply saying that another simulation is owed: we can identify exactly which mathematical objects are missing, construct explicit countermodels, and give the next falsifiable calculation.

---

# Part A — Dynamical gauge action and coupling

## A1. What the polar-link theorem actually forces

Let the retained closed subspace at site \(x\) be

\[
\mathcal H_x^{\mathrm{cl}}\simeq\mathbb C^r.
\]

Write its projected transport and polar link as

\[
A_{yx}=E_y^\dagger T E_x,
\qquad
L_{yx}=A_{yx}(A_{yx}^\dagger A_{yx})^{-1/2},
\]

in the nonsingular case.

Under a local change of retained basis,

\[
E_x\longmapsto E_xg_x,
\]

the polar factor satisfies

\[
L_{yx}\longmapsto g_y^\dagger L_{yx}g_x.
\]

For a plaquette,

\[
W_p=L_{12}L_{23}L_{34}L_{41},
\]

your Lean theorem proves

\[
W_p\longmapsto g_1^\dagger W_pg_1,
\]

and consequently

\[
\boxed{\operatorname{Tr}W_p'=\operatorname{Tr}W_p.}
\]

Therefore the following is an admissible action for **every** real \(\beta\):

\[
\boxed{
S_\beta[L]
=
\beta\sum_p
\left(1-\frac1r\operatorname{ReTr}W_p\right).
}
\]

This gives the first exact obstruction.

### Theorem A — Gauge covariance cannot determine the coupling

Suppose the hypotheses constrain only link covariance and gauge-invariant loop observables. Then, for arbitrary \(\beta_1,\beta_2\in\mathbb R\), both \(S_{\beta_1}\) and \(S_{\beta_2}\) satisfy every such invariance hypothesis.

Indeed,

\[
S_{\beta_i}[L^g]-S_{\beta_i}[L]
=
-\frac{\beta_i}{r}
\sum_p
\operatorname{Re}
\left(
\operatorname{Tr}W_p^g-\operatorname{Tr}W_p
\right)
=0.
\]

In particular,

\[
S_0,\qquad S_1,\qquad S_{16},\qquad S_{64}
\]

are indistinguishable by the current covariance theorems.

Moreover, gauge invariance also permits

\[
\operatorname{ReTr}W_p^2,\qquad
|\operatorname{Tr}W_p|^2,\qquad
\operatorname{ReTr}W_{\mathrm{rectangle}},
\]

with independent coefficients.

**Thus covariance does not even uniquely select the Wilson plaquette action, let alone its coefficient.**

An induced action requires dynamics, not another covariance identity.

---

## A2. Exact induced-action expansion

We can derive the required calculation conditionally, without pretending that the missing kernel has already been specified.

Suppose the Euclidean closed-excitation quadratic operator is

\[
K[L]=K_0(1-\kappa H[L]),
\]

where \(H[L]\) is a gauge-covariant hopping operator, including all word, copy, reader and frame factors.

For a complex bosonic Gaussian integral,

\[
Z[L]\propto\det K[L]^{-1},
\]

so

\[
S_{\mathrm{ind}}[L]
=
\operatorname{Tr}\log K[L].
\]

For a complex Grassmann Gaussian integral,

\[
Z[L]\propto\det K[L],
\]

so

\[
S_{\mathrm{ind}}[L]
=
-\operatorname{Tr}\log K[L].
\]

Introduce the statistics sign

\[
\sigma=
\begin{cases}
+1&\text{complex bosonic determinant},\\
-1&\text{complex fermionic determinant}.
\end{cases}
\]

Then, up to a link-independent constant,

\[
\boxed{
S_{\mathrm{ind}}[L]
=
-\sigma
\sum_{n=1}^{\infty}
\frac{\kappa^n}{n}
\operatorname{Tr}H[L]^n.
}
\]

This is a convergent expansion when

\[
|\kappa|\rho(H)<1,
\]

and otherwise must be treated as a formal expansion or supplied with an appropriate analytic continuation.

Every term in \(\operatorname{Tr}H^n\) is a closed \(n\)-hop path.

Write an elementary hopping matrix as

\[
H_{yx}=B_{yx}\otimes R(L_{yx}),
\]

where \(B_{yx}\) acts on the nongauge internal degrees of freedom.

For an elementary plaquette define

\[
B_p=B_{12}B_{23}B_{34}B_{41},
\qquad
b_p=\operatorname{tr}_{\rm int}B_p.
\]

Assume reverse transport is adjoint transport.

At fourth order a square contributes:

- four possible starting vertices;
- two orientations;
- the logarithmic expansion denominator \(1/4\).

Hence

\[
\left.\operatorname{Tr}H^4\right|_p
=
4b_p\operatorname{Tr}_R W_p
+
4\overline{b_p\operatorname{Tr}_R W_p}.
\]

Therefore

\[
\boxed{
\left.S_{\mathrm{ind}}^{(4)}\right|_p
=
-2\sigma\kappa^4
\operatorname{Re}
\left(b_p\operatorname{Tr}_R W_p\right).
}
\]

For a real, uniform internal trace \(b_p=b\),

\[
\boxed{
S_{\mathrm{ind}}^{(4)}
=
-2\sigma b\kappa^4
\sum_p\operatorname{ReTr}_R W_p
+\text{constant}.
}
\]

Using the normalized Wilson convention

\[
S_W
=
\beta_R\sum_p
\left(1-\frac1{d_R}\operatorname{ReTr}_R W_p\right),
\]

the induced fourth-order coefficient is

\[
\boxed{
\beta_R^{(4)}
=
2d_R\sigma b\kappa^4.
}
\tag{A.1}
\]

This is an exact fourth-order identity for the specified class of Gaussian hopping models.

It is **not** yet the exact coefficient of the relational beat. In particular:

- The actual fifteen-hop beat has not been supplied as a Euclidean hopping operator.
- The smallest gauge-sensitive closed path might not occur at fourth order in the beat expansion.
- A unitary Floquet propagator is not automatically a positive Euclidean Gaussian kernel.
- Higher closed paths also contribute to the continuum kinetic coefficient.
- Fermionic spin projectors can change both the magnitude and the sign of the elementary loop trace.

These distinctions matter.

---

## A3. Correct counting of the 16 words and three copies

There is a potential factor-of-16 error here.

If the sixteen words constitute a single gauge representation \(R=\mathbf{16}\), their contribution is already inside

\[
\operatorname{Tr}_{16}W_p.
\]

They are **not** sixteen independent copies of that same trace.

If the three copies transform identically under the gauge group and the internal hopping is copy-independent,

\[
H_{yx}=I_3\otimes R_{16}(L_{yx}),
\]

then

\[
b=\operatorname{Tr}_3 I_3=3.
\]

For the illustrative scalar-hopping model,

\[
S_{\mathrm{ind}}^{(4)}
=
-6\sigma\kappa^4
\sum_p\operatorname{ReTr}_{16}W_p,
\]

and

\[
\boxed{
\beta_{16}^{(4)}=96\sigma\kappa^4.
}
\tag{A.2}
\]

The factor \(96\) is not a prediction of your walk. It is the exact coefficient for this explicitly stated comparison model.

The actual copy-return algebra can replace \(3\) by a nontrivial internal trace,

\[
b_p=\operatorname{tr}
(B_{12}B_{23}B_{34}B_{41}).
\]

Neither `dim(A') = 1` nor the measured commutator norm determines that trace.

---

## A4. From Wilson coefficient to \(1/\alpha_U\)

This requires specifying the generator normalization.

Let

\[
\operatorname{Tr}_R(T^aT^b)=T(R)\delta^{ab}.
\]

Use the connection convention

\[
L_\mu(x)=\exp(i a A_\mu(x)),
\qquad
a=\ell_{\mathrm{cell}}.
\]

For a smooth field,

\[
W_{\mu\nu}
=
\exp\left(ia^2F_{\mu\nu}+O(a^3)\right).
\]

Thus

\[
d_R-\operatorname{ReTr}_R W_{\mu\nu}
=
\frac{a^4}{2}T(R)
F_{\mu\nu}^aF_{\mu\nu}^a+\cdots.
\]

Matching

\[
S_W
=
\frac{\beta_R}{d_R}
\sum_{x,\mu<\nu}
\left(d_R-\operatorname{ReTr}_R W_{\mu\nu}\right)
\]

to the four-dimensional continuum action

\[
S_{\rm YM}
=
\frac1{4g^2}
\int d^4x\,F_{\mu\nu}^aF_{\mu\nu}^a
\]

gives

\[
\boxed{
\frac1{g^2}
=
\frac{T(R)}{d_R}\beta_R.
}
\]

Consequently,

\[
\boxed{
\alpha_U^{-1}
=
4\pi\frac{T(R)}{d_R}\beta_R.
}
\tag{A.3}
\]

For the conventional fundamental representation of \(SU(N)\), \(T(F)=1/2\), recovering

\[
\beta_F=\frac{2N}{g^2}.
\]

For the chiral spinor of \(\mathrm{Spin}(10)\), with vector index normalized to one,

\[
d_R=16,\qquad T(\mathbf{16})=2.
\]

Therefore,

\[
\boxed{
\alpha_U^{-1}
=
\frac{\pi}{2}\beta_{16}.
}
\]

The requested value

\[
\alpha_U^{-1}=8\pi
\]

is equivalent to

\[
\boxed{
g_U^2=\frac12,
\qquad
\beta_{16}=16.
}
\]

Equivalently, using the unnormalized Wilson coefficient \(c_{16}\),

\[
S=c_{16}\sum_p
\left(16-\operatorname{ReTr}_{16}W_p\right),
\]

the required normalization is simply

\[
\boxed{c_{16}=1.}
\tag{A.4}
\]

**This is the cleanest exact target for your induced-action calculation.**

It assumes an isotropic four-dimensional continuum kinetic term. Spatial axis equality alone does not establish the relative normalization of temporal and spatial plaquettes.

### The cell length

At

\[
a=1.110\,\ell_P,
\]

the nominal inverse-cell scale is

\[
\mu_{\mathrm{cell}}\sim a^{-1}
=
0.9009009\,\ell_P^{-1}.
\]

The factor \(a^4\) from the plaquette expansion cancels the four-dimensional cell volume in the continuum matching.

Therefore,

\[
\boxed{
a=1.110\,\ell_P
\text{ fixes a scale, not a dimensionless gauge coupling.}
}
\]

A numerical coupling requires dimensionless microscopic matrix elements.

---

## A5. Exact comparison with \(8\pi\) and SPLIT-SPECTRUM-2

In the illustrative three-copy model,

\[
c_{16}^{(4)}=6\sigma\kappa^4,
\]

so

\[
\boxed{
\alpha_U^{-1,(4)}
=
48\pi\sigma\kappa^4.
}
\]

Taking the positive scalar determinant sign, matching \(8\pi\) would require

\[
48\pi\kappa^4=8\pi,
\]

or

\[
\boxed{
6\kappa^4=1,
\qquad
\kappa=6^{-1/4}\approx0.6389431.
}
\]

This is a required condition, not a derived hopping strength.

Indeed, for an ordinary unweighted four-dimensional nearest-neighbour adjacency operator,

\[
\rho(H)=8,
\]

so the elementary hopping expansion converges only for

\[
|\kappa|<\frac18.
\]

The proposed fourth-order saturation point lies far outside that convergence disk.

Thus even the simplest positive comparison model cannot justify the target by a controlled fourth-order truncation.

### The record's matching shift

Your supplied `SchemeRead.lean` distinguishes an act coupling from a subtraction-scheme coupling.

The record's shifted start is

\[
\alpha_{\mathrm{match}}^{-1}
=
8\pi-\frac8\pi
=
22.58626214\ldots
\]

Exactly,

\[
\boxed{
\frac{\alpha_{\mathrm{match}}^{-1}}
     {8\pi}
=
1-\frac1{\pi^2}.
}
\]

Under the same \(\mathrm{Spin}(10)\) normalization,

\[
\boxed{
c_{16,\mathrm{match}}
=
1-\frac1{\pi^2}
=
0.8986788164\ldots
}
\]

and

\[
\boxed{
\beta_{16,\mathrm{match}}
=
16-\frac{16}{\pi^2}
=
14.37886106\ldots
}
\]

| Quantity | Cell act target | Shifted matching target |
|---|---:|---:|
| \(\alpha_U^{-1}\) | \(8\pi=25.13274123\) | \(22.58626214\) |
| \(g_U^{-2}\) | \(2\) | \(2-2/\pi^2\) |
| \(c_{16}\) | \(1\) | \(1-1/\pi^2\) |
| \(\beta_{16}\) | \(16\) | \(16-16/\pi^2\) |

The difference is

\[
\Delta\alpha_U^{-1}
=
\frac8\pi
=
2.546479089\ldots
\]

The recorded residual

\[
-6.34\ \text{to}\ -9.22
\]

is not itself a Wilson coefficient. Its change under varying the unified boundary condition requires the actual matching equations or their Jacobian.

It would be incorrect to simply add \(8/\pi\) to those residuals and call the result a new spectrum calculation.

### What exact factor is missing?

The answer is the kinetic normalization

\[
\boxed{
Z_{\mathrm{kin}}
=
\frac{\alpha_{\mathrm{kin}}^{-1}}
     {\alpha_{\mathrm{act}}^{-1}}.
}
\]

With the representation conventions above,

\[
Z_{\mathrm{kin}}
=
c_{16,\mathrm{eff}},
\]

where \(c_{16,\mathrm{eff}}\) denotes the total projected continuum \(F^2\) coefficient in units of the spinor Wilson action, including all loop contributions.

The required theorem is either

\[
\boxed{Z_{\mathrm{kin}}=1}
\]

or a derived nontrivial matching relation.

The record's proposed shifted condition corresponds to

\[
\boxed{
Z_{\mathrm{kin}}=1-\frac1{\pi^2}.
}
\]

Neither follows from the supplied polar decomposition or Wilson trace identities.

---

## A6. The exact gauge group on the even-parity sixteen

There are three distinct groups that must not be conflated.

### 1. Frame redundancy

An unconstrained complex sixteen-dimensional retained space admits

\[
G_{\mathrm{frame}}=U(16).
\]

With three copies treated as a single retained space, the unrestricted frame group would instead be \(U(48)\).

This is a statement about basis freedom, not the physical gauge group.

### 2. Clifford-preserving transformations

There is a canonical representation-theoretic construction:

\[
\mathcal H_{\mathrm{even}}
=
\Lambda^{\mathrm{even}}\mathbb C^5.
\]

Its dimension is

\[
\binom50+\binom52+\binom54
=
1+10+5
=
16.
\]

Five complex fermionic modes generate ten Majorana operators,

\[
\{\gamma_a,\gamma_b\}=2\delta_{ab}.
\]

The quadratic generators

\[
\Sigma_{ab}=\frac14[\gamma_a,\gamma_b]
\]

preserve parity and generate

\[
\mathfrak{so}(10).
\]

Exponentiating gives the chiral spin representation

\[
\boxed{
\mathrm{Spin}(10)\subset U(16).
}
\]

Strictly, the spinor representation is a representation of \(\mathrm{Spin}(10)\), not an ordinary representation of \(SO(10)\).

Under the standard \(SU(5)\) embedding,

\[
\mathbf{16}
\longrightarrow
\mathbf1\oplus\mathbf{10}\oplus\overline{\mathbf5},
\]

and under the Standard Model subgroup,

\[
\begin{aligned}
\mathbf{16}\to{}&
(\mathbf3,\mathbf2)_{1/6}\\
&\oplus(\overline{\mathbf3},\mathbf1)_{-2/3}\\
&\oplus(\overline{\mathbf3},\mathbf1)_{1/3}\\
&\oplus(\mathbf1,\mathbf2)_{-1/2}\\
&\oplus(\mathbf1,\mathbf1)_{1}\\
&\oplus(\mathbf1,\mathbf1)_0.
\end{aligned}
\]

The final word is the sterile neutrino conjugate in left-handed Weyl notation.

This is consistent with the reported `Forced.reading_forced_sm`.

But the extra hypothesis is essential:

\[
\boxed{
\text{Preserving parity}
\not\Rightarrow
\text{preserving the quadratic Clifford structure}.
}
\]

All of \(U(16)\) acts within the even subspace.

### 3. Dynamical gauge group

The actual group preserving a specified set of microscopic tensors \(\mathcal T\) is their stabilizer:

\[
\boxed{
G_{\mathrm{dyn}}
=
\{g\in U(16):g\cdot T=T
\text{ for every }T\in\mathcal T\}.
}
\]

If the retained tensors include only the Standard Model gauge structure, the candidate faithful subgroup is

\[
G_{\rm SM}
\simeq
\frac{SU(3)\times SU(2)\times U(1)_Y}{\mathbb Z_6}.
\]

If the microscopic encounters preserve the full Clifford structure, a larger \(\mathrm{Spin}(10)\) symmetry is possible.

If they preserve only a charge operator, its unitary centralizer is generally larger than the Standard Model.

The measured

\[
\dim\mathcal A'=1
\]

is a result about the three-copy return algebra. It does not select a gauge Lie algebra on the sixteen words.

**The exact surviving physical gauge group is therefore not determined by the supplied data.**

---

## A7. Gauge running and one \(\tan\beta\)

Even an exact induced cell coefficient would only establish a boundary condition.

For an ordinary four-dimensional gauge theory, with

\[
\mu\frac{dg_a}{d\mu}
=
\frac{b_a}{16\pi^2}g_a^3,
\]

the one-loop inverse-coupling evolution is

\[
\boxed{
\alpha_a^{-1}(\mu)
=
\alpha_U^{-1}(M_U)
+
\frac{b_a}{2\pi}\log\frac{M_U}{\mu}
+
\Delta_a.
}
\]

The coefficients depend on the active spectrum:

\[
b_a
=
-\frac{11}{3}C_2(G_a)
+
\frac23\sum_{\rm Weyl}T_a(R_f)
+
\frac13\sum_{\rm complex\ scalars}T_a(R_s).
\]

Conditional on three ordinary chiral \(\mathbf{16}\)'s and no scalars, above an unbroken \(\mathrm{Spin}(10)\) scale,

\[
C_2(\mathrm{Spin}(10))=8,
\qquad
\sum_{\rm Weyl}T(R_f)=3\cdot2=6,
\]

giving

\[
b_{10}
=
-\frac{88}{3}+4
=
-\frac{76}{3}.
\]

This is not the full beta function of the walk; additional scalar, partner, gauge and regulator sectors change it.

Likewise, in a type-II two-Higgs-doublet realization,

\[
v_u=v\sin\beta,\qquad v_d=v\cos\beta,
\]

so

\[
m_t=\frac{y_t v\sin\beta}{\sqrt2},
\qquad
m_b=\frac{y_b v\cos\beta}{\sqrt2}.
\]

Ignoring thresholds momentarily,

\[
\boxed{
\tan\beta
=
\frac{m_t}{m_b}\frac{y_b}{y_t}.
}
\]

A shared \(\tan\beta\) requires the Yukawa sector and gauge-threshold matching to admit the same solution.

There is no supplied Higgs potential, Yukawa normalization, or split-spectrum threshold system from which that compatibility can be proved.

Thus a numerical \(\tan\beta\) would presently be an additional assumption.

---

# Part B — Number-changing nonequilibrium baryogenesis

## B1. Why the two-walker encounter conserves number

A fixed two-walker Hilbert space has the form

\[
\mathcal H^{(2)}
=
\mathcal H_1\otimes\mathcal H_1,
\]

or its appropriate symmetrized or antisymmetrized version.

The total number operator restricted to that sector is

\[
\widehat N_{\mathrm{tot}}=2I.
\]

Consequently, for every unitary contact \(U_{\mathrm{enc}}\),

\[
[U_{\mathrm{enc}},\widehat N_{\mathrm{tot}}]
=
[U_{\mathrm{enc}},2I]
=
0.
\]

This is independent of:

- encounter angle;
- family mixing;
- CP phase;
- return rank;
- density;
- lattice volume.

More generally, on a Fock space,

\[
\mathcal F=\bigoplus_{n\geq0}\mathcal H^{(n)},
\]

a sector-preserving gate

\[
U=\bigoplus_n U_n
\]

satisfies

\[
[U,\widehat N_{\mathrm{tot}}]=0.
\]

Therefore:

\[
\boxed{
\text{An encounter acting exclusively inside a fixed-number sector
cannot generate number-changing dynamics.}
}
\]

The precise implementation of `Read.count_kept` was not supplied, but this is the exact fixed-sector obstruction consistent with its reported result.

There is a separate distinction:

\[
[U,\widehat N_{\mathrm{tot}}]=0
\]

does not automatically imply

\[
[U,B]=[U,L]=0.
\]

A fixed-number gate can change particle species and therefore a species-weighted charge. Whether the existing contact does so depends on its actual allowed transitions.

---

## B2. Exact no-go theorem for the requested inclusive rate

The question asks for

\[
\Delta\Gamma
=
\sum_f
\left(
|\mathcal A(i\to f)|^2
-
|\mathcal A(\bar i\to\bar f)|^2
\right)
\ne0.
\]

If the sum is over a complete set of final states of a single-beat unitary, this is impossible.

Let

\[
\mathcal A(i\to f)=\langle f|U|i\rangle,
\qquad U^\dagger U=I.
\]

Completeness gives

\[
\begin{aligned}
\sum_f|\mathcal A(i\to f)|^2
&=
\sum_f
\langle i|U^\dagger|f\rangle
\langle f|U|i\rangle\\
&=
\langle i|U^\dagger U|i\rangle\\
&=1.
\end{aligned}
\]

For the conjugate input,

\[
\sum_f|\mathcal A(\bar i\to\bar f)|^2=1.
\]

Subtracting,

\[
\boxed{
\Delta\Gamma_{\mathrm{inclusive}}=0.
}
\tag{B.1}
\]

**Unitarity alone proves this. CPT is not even needed.**

This is the exact obstruction to the requested gate as written.

It does not prohibit baryogenesis. It says the observable must be charge-weighted or channel-restricted.

The correct charge source is

\[
\boxed{
\Delta Q_i
=
\sum_f
(Q_f-Q_i)|U_{fi}|^2.
}
\tag{B.2}
\]

For a density matrix,

\[
\boxed{
\Delta Q(\rho)
=
\operatorname{Tr}
\left[
\rho(U^\dagger Q U-Q)
\right].
}
\tag{B.3}
\]

This can be nonzero even though the inclusive asymmetry is exactly zero.

---

## B3. CPT allows directional probability currents

Let \(\Theta\) be the microscopic antiunitary CPT operator.

For a reversible beat, take

\[
\boxed{
\Theta U\Theta^{-1}=U^\dagger.
}
\]

Then the transition probabilities obey reciprocity,

\[
\boxed{
P(i\to f)=P(\bar f\to\bar i).
}
\]

This is not the same as demanding

\[
P(i\to f)=P(\bar i\to\bar f).
\]

A CP-odd effect can therefore be represented by a directional circulation of probabilities.

Define

\[
J_{fi}=|U_{fi}|^2-|U_{if}|^2.
\]

It satisfies

\[
J_{fi}=-J_{if},
\qquad
\sum_fJ_{fi}=0.
\]

For a two-channel unitary,

\[
|U_{12}|^2=|U_{21}|^2,
\]

so there is no nonzero directional current.

For three channels, a circulation is possible:

\[
1\longrightarrow2\longrightarrow3\longrightarrow1.
\]

Therefore,

\[
\boxed{
\text{Three channels are minimal for a nonzero unitary
directional probability current.}
}
\]

This is directly relevant to the three-copy witness, although the three copies must still be connected physically to the charge channels.

---

## B4. Minimal local reversible number-changing gate

A minimal illustrative effective channel space is

\[
\mathcal H_{\mathrm{ch}}
=
\operatorname{span}\{|N\rangle,|+\rangle,|-\rangle\}.
\]

Take:

\[
|N\rangle=\text{neutral Majorana excitation},
\]

\[
|+\rangle=\text{light channel with }L=+1,
\]

\[
|-\rangle=\text{CPT-conjugate light channel with }L=-1.
\]

For a concrete embedding using the generation's fermionic words, one possible Standard Model singlet channel is

\[
|+\rangle
\sim
\epsilon_{ab}|L^aL^b e^c\rangle,
\]

with the spin and mode labels chosen to give a nonvanishing fermionic state.

Its hypercharge is

\[
-\frac12-\frac12+1=0,
\]

and its lepton number is

\[
1+1-1=1.
\]

Its conjugate has \(L=-1\).

The sterile excitation is assumed Majorana, with no conserved lepton-number assignment.

This construction permits

\[
N\leftrightarrow LLe^c,
\]

so the total excitation count changes by two, preserving fermion parity.

The reduced operators are

\[
\mathsf N=
\begin{pmatrix}
1&0&0\\
0&3&0\\
0&0&3
\end{pmatrix},
\qquad
Q_L=
\begin{pmatrix}
0&0&0\\
0&1&0\\
0&0&-1
\end{pmatrix}.
\]

This is an additional interaction hypothesis, not something already established by the sixteen-word counting.

In particular, the original sixteen-dimensional one-particle space must be enlarged to include local many-particle states. A literal \(16\times16\) gate on the original one-particle space cannot implement \(1\leftrightarrow3\) excitation transitions.

---

## B5. Use the existing `Hu_witness` exactly

Here there is a useful new algebraic result.

Your existing Lean witness is

\[
H=
\begin{pmatrix}
0&1&1\\
1&0&i\\
1&-i&0
\end{pmatrix}.
\]

It is Hermitian.

Define the charge-conjugation permutation

\[
X=
\begin{pmatrix}
1&0&0\\
0&0&1\\
0&1&0
\end{pmatrix},
\]

and the antiunitary

\[
\Theta=XK,
\]

where \(K\) denotes complex conjugation.

Direct multiplication gives

\[
\boxed{
X\overline H X=H.
}
\tag{B.4}
\]

Thus the gate

\[
\boxed{
U(t)=e^{-itH}
}
\]

is exactly unitary and satisfies

\[
\boxed{
X\overline{U(t)}X=U(t)^\dagger.
}
\tag{B.5}
\]

This is a finite-channel microscopic CPT reciprocity condition. Establishing that it coincides with your full `WalkCPT` action on momentum, spin and encounter states would require the missing embedding.

### Exact exponential

Compute

\[
H^2=
\begin{pmatrix}
2&-i&i\\
i&2&1\\
-i&1&2
\end{pmatrix}.
\]

A further multiplication gives

\[
\boxed{H^3=3H.}
\]

Therefore

\[
e^{-itH}
=
I
-i\frac{\sin(\sqrt3t)}{\sqrt3}H
+
\frac{\cos(\sqrt3t)-1}{3}H^2.
\]

Define

\[
s=\frac{\sin(\sqrt3t)}{\sqrt3},
\qquad
d=\frac{1-\cos(\sqrt3t)}3.
\]

Then

\[
U(t)=I-isH-dH^2.
\]

Acting on the neutral input,

\[
U(t)|N\rangle
=
\begin{pmatrix}
1-2d\\
-i(s+d)\\
-i(s-d)
\end{pmatrix}.
\]

Hence

\[
\boxed{
P(N\to +)=(s+d)^2,
}
\]

\[
\boxed{
P(N\to -)=(s-d)^2,
}
\]

and

\[
\boxed{
P(N\to N)=(1-2d)^2.
}
\]

The inclusive sum is exactly

\[
(1-2d)^2+(s+d)^2+(s-d)^2=1.
\]

But the charge-weighted asymmetry is

\[
\begin{aligned}
\Delta L_N(t)
&=
P(N\to+)-P(N\to-)\\
&=(s+d)^2-(s-d)^2\\
&=4sd.
\end{aligned}
\]

Therefore,

\[
\boxed{
\Delta L_N(t)
=
\frac{4}{3\sqrt3}
\sin(\sqrt3t)
\left[1-\cos(\sqrt3t)\right].
}
\tag{B.6}
\]

This is an exact, nonperturbative, single-beat charge asymmetry.

At small \(t\),

\[
\boxed{
\Delta L_N(t)=2t^3+O(t^5).
}
\]

The first nonzero term is cubic, arising from interference between the direct amplitude and the two-step return amplitude.

The corresponding excitation-number change is

\[
\begin{aligned}
\Delta\mathsf N_N
&=
2\left[P(N\to+)+P(N\to-)\right]\\
&=
4(s^2+d^2).
\end{aligned}
\]

Thus

\[
\boxed{
[U,\mathsf N]\ne0,
\qquad
[U,Q_L]\ne0
}
\]

for generic \(t\).

This is the requested reversible, number-changing, charge-producing local gate, **with the necessary replacement of the impossible inclusive asymmetry by its physically meaningful charge-weighted counterpart**.

---

## B6. Exact maximal gate

Choose the algebraically distinguished point

\[
t_*=\frac{2\pi}{3\sqrt3}.
\]

Then

\[
s=d=\frac12.
\]

The unitary becomes

\[
\boxed{
U_*=
\begin{pmatrix}
0&0&-i\\
-i&0&0\\
0&-1&0
\end{pmatrix}.
}
\]

Its action is

\[
|N\rangle\longmapsto-i|+\rangle,
\]

\[
|+\rangle\longmapsto-|-\rangle,
\]

\[
|-\rangle\longmapsto-i|N\rangle.
\]

Directly,

\[
U_*^\dagger U_*=I,
\qquad
U_*^3=I,
\]

and

\[
X\overline{U_*}X=U_*^\dagger.
\]

For the neutral input,

\[
\boxed{
\Delta L_N=+1,
\qquad
\Delta\mathsf N_N=+2,
\qquad
\Delta\Gamma_{\rm inclusive}=0.
}
\]

This is an existence witness, not a prediction that the physical encounter strength equals \(t_*\).

It also shows explicitly that reversible microscopic evolution does not prohibit a charge-producing transition from a selected nonequilibrium initial state.

---

## B7. General phase dependence and the exact sign obstruction

Generalize your existing witness to

\[
H_\phi=
\begin{pmatrix}
0&1&1\\
1&0&e^{i\phi}\\
1&e^{-i\phi}&0
\end{pmatrix}.
\]

For every real \(\phi\),

\[
H_\phi^\dagger=H_\phi,
\]

and

\[
X\overline{H_\phi}X=H_\phi.
\]

The existing witness is

\[
H_{\pi/2}=H_u^{\mathrm{witness}}.
\]

Its phase-reversal counterpart is

\[
H_{-\pi/2}=\overline{H_{\pi/2}}.
\]

Both obey the same Hermiticity, unitarity and CPT conditions.

At small encounter strength,

\[
\boxed{
\Delta L_N(t,\phi)
=
2t^3\sin\phi+O(t^4).
}
\]

The rephasing-invariant loop responsible for the leading asymmetry is

\[
\mathcal J_{\mathrm{enc}}
=
\operatorname{Im}
\left[
(H_\phi)_{N+}
(H_\phi)_{+-}
(H_\phi)_{-N}
\right]
=
\sin\phi.
\]

For the supplied diagonal witness

\[
D=\operatorname{diag}(1,2,3),
\]

one obtains

\[
\boxed{
\operatorname{Im}\det[H_\phi,D]
=
-4\sin\phi.
}
\]

In particular,

\[
\operatorname{Im}\det[H_{\pi/2},D]=-4,
\]

exactly as in `FinalThree.cp_witness_nonzero`.

For this embedding and convention,

\[
\boxed{
\Delta L_N(t,\phi)
=
-\frac{t^3}{2}
\operatorname{Im}\det[H_\phi,D]
+O(t^4).
}
\]

That is a genuine algebraic bridge between the existing witness and a directional charge source **in the constructed channel model**.

It is not yet a bridge from the measured `PAIR_A` return matrices to cosmological baryogenesis.

Two important qualifications are unavoidable:

1. The original \(H_u,H_d\) act on three **family copies**. The constructed \(H_\phi\) acts on three **reaction channels**. An interaction tensor mapping the former into the latter has not been derived.

2. The sign attached to the \(+\) channel is a physical charge assignment. It cannot be established by relabelling the family basis.

### Exact sign countermodel

With physical charge assignments held fixed,

\[
H_{-\pi/2}=XH_{\pi/2}X,
\]

and therefore

\[
U_-(t)=XU_+(t)X.
\]

It follows that

\[
\boxed{
\Delta L_N^-(t)=-\Delta L_N^+(t).
}
\]

Both models have:

- exact unitarity;
- microscopic CPT reciprocity;
- identical spectra;
- identical absolute CP-witness magnitude;
- identical transition-count conservation laws;
- identical total excitation-number change.

Even holding the positive-phase Hamiltonian fixed, the exact source changes sign across intervals of \(t\) because of the sine in (B.6).

Therefore,

\[
\boxed{
\text{The structural hypotheses do not uniquely fix the sign
of the generated physical asymmetry.}
}
\]

No post-hoc sign change is justified.

---

## B8. Nonequilibrium is indispensable

Let the initial ensemble be diagonal in the three reaction channels:

\[
\rho=
\begin{pmatrix}
p_N&0&0\\
0&p_+&0\\
0&0&p_-
\end{pmatrix}.
\]

Consider a CP-symmetric light bath,

\[
p_+=p_-=p_\ell.
\]

Using the exact gate above and unitarity of its rows,

\[
\boxed{
\Delta\langle L\rangle
=
(p_N-p_\ell)\,4sd.
}
\tag{B.7}
\]

This factorization is exact.

In particular,

\[
p_N=p_\ell
\quad\Longrightarrow\quad
\Delta\langle L\rangle=0.
\]

More generally, for a maximally mixed ensemble,

\[
\rho_{\mathrm{eq}}=\frac Id,
\]

one has

\[
U\rho_{\mathrm{eq}}U^\dagger=\rho_{\mathrm{eq}},
\]

so

\[
\boxed{
\Delta\langle Q\rangle_{\mathrm{eq}}=0.
}
\]

A stationary thermal state commuting with \(U\) likewise cannot develop a net charge.

For the minimal example,

\[
\boxed{
\Delta\langle L\rangle
=
\underbrace{(p_N-p_\ell)}_{\text{departure from equilibrium}}
\underbrace{
\frac{4}{3\sqrt3}
\sin(\sqrt3t)(1-\cos(\sqrt3t))
}_{\text{CP-sensitive directional current}}.
}
\]

This gives a precise finite-dimensional version of the missing Sakharov mechanism.

The gate produces no permanent asymmetry by itself. Indeed, at the maximal point,

\[
U_*^3=I,
\]

so three isolated applications undo the entire cycle.

A lasting excess requires an additional physical mechanism such as transport away from encounters, expansion, depletion, freeze-out, or another specified departure from equilibrium.

---

## B9. Why TF3-WALK-1 is wrong-sign

The supplied numerical comparison is

\[
\eta_{\mathrm{TF3}}=-4.13\times10^{-11},
\]

against

\[
\eta_{\mathrm{obs}}=+6.1\times10^{-10}.
\]

Therefore,

\[
\boxed{
\frac{\eta_{\mathrm{TF3}}}{\eta_{\mathrm{obs}}}
=
-0.0677049\ldots
}
\]

The result has the wrong sign and a magnitude smaller by approximately

\[
\boxed{14.77.}
\]

The required additive change would be

\[
6.513\times10^{-10}.
\]

There is not enough information in the supplied material to diagnose the specific cause of that sign.

In particular, a positive lepton source need not give a positive baryon excess.

Under the usual Standard Model equilibrium sphaleron assumptions,

\[
B=\frac{28}{79}(B-L).
\]

If the initial baryon charge is zero, a generated positive lepton excess gives

\[
B=-\frac{28}{79}L.
\]

Under the conventional MSSM equilibrium assumptions, the corresponding factor is \(8/23\).

Thus a physically meaningful sign calculation requires all of the following conventions and dynamics to be fixed before reading the result:

\[
\boxed{
\begin{gathered}
\text{microscopic orientation}\\
\downarrow\\
\text{family invariant}\\
\downarrow\\
\text{charge-resolved reaction amplitude}\\
\downarrow\\
B-L\text{ source}\\
\downarrow\\
\text{washout and conversion}\\
\downarrow\\
\eta_B.
\end{gathered}
}
\]

The `PAIR_A` number

\[
\operatorname{Im}\det[H_u,H_d]
=
+6.594\times10^{-15}
\]

cannot currently substitute for that chain. It is below the frozen CP gate, and its normalization and charge-channel embedding are absent.

Likewise, `finite_density_scale` proves the cancellation of a particular \(1/V\) encounter dilution. It does not prove that the full nonlinear determinant, normalized CP invariant, or net baryon source becomes volume-independent.

---

# Part C — Lean 4 formalization

The following file contains explicit proofs of the new finite-dimensional identities:

- arbitrary Wilson coefficient invariance;
- fourth-order loop-counting coefficient;
- the \(\mathbf{16}\) normalization target;
- the exact shifted coefficient;
- inclusive-rate cancellation;
- two-channel directional-current obstruction;
- the cubic identity of your existing witness;
- the explicit CPT-compatible gate;
- exact number and charge nonconservation;
- the nonequilibrium source factorization;
- the sign-reflection obstruction.

It is written against the supplied `FinalThree.lean` definitions, with no `sorry` or added axioms. I do not have a Lean compiler or your repository available in this interface, so I cannot honestly report a successful `lake build` or certify the elaboration against your pinned Mathlib version. The file below is proof-complete source, not a claimed compiler result.

### `lean/CIRISHolon/ItemThreeObstruction.lean`

```lean
import CIRISHolon.FinalThree

namespace CIRISHolon.ItemThreeObstruction

open Matrix Complex
open CIRISHolon.FinalThree

noncomputable section

/-!
## A. Gauge invariance and induced-action normalization
-/

variable {k : Type} [Fintype k] [DecidableEq k]

/-- Gauge invariance is independent of the action coefficient. -/
theorem wilson_coefficient_free
    (W W' : Matrix k k ℂ) (β c : ℝ)
    (h : Matrix.trace W' = Matrix.trace W) :
    β * (c - (Matrix.trace W').re) =
      β * (c - (Matrix.trace W).re) := by
  rw [h]

/-- The same covariant link hypotheses admit every real coefficient. -/
theorem wilson_action_invariant
    (L12 L23 L34 L41 g1 g2 g3 g4 : Matrix k k ℂ)
    (hg1 : g1 * g1ᴴ = 1)
    (hg2 : g2 * g2ᴴ = 1)
    (hg3 : g3 * g3ᴴ = 1)
    (hg4 : g4 * g4ᴴ = 1)
    (β c : ℝ) :
    β * (c - (Matrix.trace
      ((g1ᴴ * L12 * g2) *
       (g2ᴴ * L23 * g3) *
       (g3ᴴ * L34 * g4) *
       (g4ᴴ * L41 * g1))).re) =
    β * (c - (Matrix.trace
      (L12 * L23 * L34 * L41)).re) := by
  rw [wilson_trace_invariant
    L12 L23 L34 L41 g1 g2 g3 g4 hg1 hg2 hg3 hg4]

/-- Four roots, two orientations and the log denominator 1/4.
    `b` is the real internal loop trace and `w` the real Wilson trace. -/
theorem hopping_fourth_order
    (σ κ b w : ℝ) :
    -(σ * κ ^ 4 / 4) * (4 * b * w + 4 * b * w) =
      -(2 * σ * b * κ ^ 4) * w := by
  ring

/-- Three independent copies and a normalized sixteen-word trace.
    This is conditional arithmetic, not a derivation of the kernel. -/
theorem three_copy_beta (σ κ : ℝ) :
    16 * (2 * σ * 3 * κ ^ 4) =
      96 * σ * κ ^ 4 := by
  ring

/-- Spinor dimension 16, Dynkin index 2. -/
theorem spinor_inverse_alpha (β : ℝ) :
    4 * Real.pi * (2 / 16) * β =
      Real.pi / 2 * β := by
  ring

/-- The spinor Wilson target equivalent to inverse alpha = 8 pi. -/
theorem spinor_target_iff (β : ℝ) :
    Real.pi / 2 * β = 8 * Real.pi ↔ β = 16 := by
  constructor
  · intro h
    have hp : Real.pi ≠ 0 := Real.pi_pos.ne'
    have hz : Real.pi * (β - 16) = 0 := by
      linarith
    have he : β - 16 = 0 :=
      (mul_eq_zero.mp hz).resolve_left hp
    linarith
  · intro h
    rw [h]
    ring

/-- The fourth-order scalar comparison model needs 6 κ⁴ = 1. -/
theorem three_copy_target_iff (κ : ℝ) :
    96 * κ ^ 4 = 16 ↔ 6 * κ ^ 4 = 1 := by
  constructor <;> intro h <;> linarith

/-- Exact ratio of the record's shifted coupling to 8 pi. -/
theorem matching_factor :
    8 * Real.pi - 8 / Real.pi =
      8 * Real.pi * (1 - 1 / Real.pi ^ 2) := by
  have hp : Real.pi ≠ 0 := Real.pi_pos.ne'
  field_simp
  <;> ring

/-!
## B. Inclusive probability and minimal directional currents
-/

/-- No two normalized inclusive distributions have unequal total rate. -/
theorem inclusive_rate_zero
    {ι : Type} [Fintype ι]
    (p q : ι → ℝ)
    (hp : ∑ i, p i = 1)
    (hq : ∑ i, q i = 1) :
    ∑ i, (p i - q i) = 0 := by
  rw [Finset.sum_sub_distrib, hp, hq]
  ring

/-- Equal input-column norms follow from a left-unitary identity. -/
theorem unitary_column_norm
    (U : Matrix k k ℂ)
    (hU : Uᴴ * U = 1)
    (i : k) :
    (∑ f, star (U f i) * U f i) = 1 := by
  have h := congrFun (congrFun hU i) i
  simpa [Matrix.mul_apply, Matrix.conjTranspose_apply]
    using h

/-- Inclusive unitarity obstruction at the amplitude level. -/
theorem unitary_inclusive_zero
    (U V : Matrix k k ℂ)
    (hU : Uᴴ * U = 1)
    (hV : Vᴴ * V = 1)
    (i j : k) :
    (∑ f, (star (U f i) * U f i -
      star (V f j) * V f j)) = 0 := by
  rw [Finset.sum_sub_distrib,
      unitary_column_norm U hU i,
      unitary_column_norm V hV j,
      sub_self]

/-- A two-channel doubly stochastic transition matrix has no
    directional probability current. -/
theorem two_channel_no_current
    (p00 p01 p10 : ℝ)
    (hrow : p00 + p01 = 1)
    (hcol : p00 + p10 = 1) :
    p01 = p10 := by
  linarith

/-!
## C. Exact three-channel gate
-/

/-- The existing CP witness satisfies a cubic polynomial. -/
theorem witness_cubic :
    Hu_witness * Hu_witness * Hu_witness =
      (3 : ℂ) • Hu_witness := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    norm_num [Hu_witness, Matrix.mul_apply,
      Fin.sum_univ_three, Matrix.smul_apply,
      Complex.I_mul_I] <;>
    ring_nf <;>
    norm_num [Complex.I_sq]

/-- Rephased form of the exact maximal encounter gate.
    Columns: neutral, positive-L, negative-L.
    N ↦ +, + ↦ -, - ↦ N. -/
def cycleGate : M3 :=
  !![0, 0, 1;
     1, 0, 0;
     0, 1, 0]

/-- Charge-conjugation permutation. -/
def conjugateChannels : M3 :=
  !![1, 0, 0;
     0, 0, 1;
     0, 1, 0]

/-- Total excitation number on the reaction channels. -/
def numberOp : M3 :=
  !![1, 0, 0;
     0, 3, 0;
     0, 0, 3]

/-- Lepton charge on the reaction channels. -/
def leptonOp : M3 :=
  !![0, 0, 0;
     0, 1, 0;
     0, 0, -1]

theorem cycle_unitary :
    cycleGateᴴ * cycleGate = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    norm_num [cycleGate, Matrix.mul_apply,
      Matrix.conjTranspose_apply, Matrix.one_apply,
      Fin.sum_univ_three]

theorem cycle_right_unitary :
    cycleGate * cycleGateᴴ = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    norm_num [cycleGate, Matrix.mul_apply,
      Matrix.conjTranspose_apply, Matrix.one_apply,
      Fin.sum_univ_three]

theorem cycle_reversible :
    cycleGate * cycleGate * cycleGate = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    norm_num [cycleGate, Matrix.mul_apply,
      Matrix.one_apply, Fin.sum_univ_three]

/-- The real cycle matrix is unchanged by entrywise conjugation. -/
theorem cycle_real :
    cycleGate.map (fun z => star z) = cycleGate := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    norm_num [cycleGate]

/-- CPT condition X conjugate(U) X = U† for the finite channel gate. -/
theorem cycle_cpt :
    conjugateChannels *
      (cycleGate.map (fun z => star z)) *
      conjugateChannels = cycleGateᴴ := by
  rw [cycle_real]
  ext i j
  fin_cases i <;> fin_cases j <;>
    norm_num [cycleGate, conjugateChannels,
      Matrix.mul_apply, Matrix.conjTranspose_apply,
      Fin.sum_univ_three]

/-- The neutral channel changes excitation count by two. -/
theorem cycle_number_source :
    (cycleGateᴴ * numberOp * cycleGate - numberOp) 0 0 = 2 := by
  norm_num [cycleGate, numberOp, Matrix.mul_apply,
    Matrix.sub_apply, Matrix.conjTranspose_apply,
    Fin.sum_univ_three]

/-- The neutral channel produces one unit of lepton charge. -/
theorem cycle_lepton_source :
    (cycleGateᴴ * leptonOp * cycleGate - leptonOp) 0 0 = 1 := by
  norm_num [cycleGate, leptonOp, Matrix.mul_apply,
    Matrix.sub_apply, Matrix.conjTranspose_apply,
    Fin.sum_univ_three]

/-- The reversed circulation has the opposite lepton source. -/
theorem reverse_cycle_lepton_source :
    (cycleGate * leptonOp * cycleGateᴴ - leptonOp) 0 0 = -1 := by
  norm_num [cycleGate, leptonOp, Matrix.mul_apply,
    Matrix.sub_apply, Matrix.conjTranspose_apply,
    Fin.sum_univ_three]

/-!
## D. Continuous encounter asymmetry and nonequilibrium factor
-/

/-- Exact directional interference. -/
theorem encounter_interference (s d : ℝ) :
    (s + d) ^ 2 - (s - d) ^ 2 = 4 * s * d := by
  ring

/-- Relation satisfied by s = sin(x)/sqrt(3)
    and d = (1-cos(x))/3. -/
theorem encounter_normalized
    (s d : ℝ)
    (h : s ^ 2 = 2 * d - 3 * d ^ 2) :
    (1 - 2 * d) ^ 2 +
      (s + d) ^ 2 + (s - d) ^ 2 = 1 := by
  nlinarith

/-- The neutral-to-light reaction changes the excitation count. -/
theorem encounter_number_change (s d : ℝ) :
    2 * ((s + d) ^ 2 + (s - d) ^ 2) =
      4 * (s ^ 2 + d ^ 2) := by
  ring

/-- Exact source for a charge-symmetric light bath.
    `pN` is neutral occupation and `pL` is occupation of each light
    channel.  The remaining row weights follow from unitarity. -/
theorem nonequilibrium_source
    (pN pL s d : ℝ) :
    (pN * (s + d) ^ 2 + pL * (1 - (s + d) ^ 2)) -
    (pN * (s - d) ^ 2 + pL * (1 - (s - d) ^ 2)) =
      (pN - pL) * (4 * s * d) := by
  ring

theorem equilibrium_source_zero
    (p s d : ℝ) :
    (p - p) * (4 * s * d) = 0 := by
  ring

/-- Reversing the CP-sensitive interference reverses the charge
    source without changing either inclusive normalization. -/
theorem source_sign_reflection
    (s d : ℝ) :
    (s - d) ^ 2 - (s + d) ^ 2 =
      -((s + d) ^ 2 - (s - d) ^ 2) := by
  ring

/-- Fixed particle count is central on a fixed-number sector. -/
theorem fixed_count_commutes
    (U : Matrix k k ℂ) (n : ℂ) :
    (n • (1 : Matrix k k ℂ)) * U =
      U * (n • (1 : Matrix k k ℂ)) := by
  rw [Matrix.smul_mul, Matrix.mul_smul,
      Matrix.one_mul, Matrix.mul_one]

end

#print axioms CIRISHolon.ItemThreeObstruction.wilson_action_invariant
#print axioms CIRISHolon.ItemThreeObstruction.hopping_fourth_order
#print axioms CIRISHolon.ItemThreeObstruction.spinor_target_iff
#print axioms CIRISHolon.ItemThreeObstruction.unitary_inclusive_zero
#print axioms CIRISHolon.ItemThreeObstruction.witness_cubic
#print axioms CIRISHolon.ItemThreeObstruction.cycle_unitary
#print axioms CIRISHolon.ItemThreeObstruction.cycle_cpt
#print axioms CIRISHolon.ItemThreeObstruction.cycle_number_source
#print axioms CIRISHolon.ItemThreeObstruction.cycle_lepton_source
#print axioms CIRISHolon.ItemThreeObstruction.nonequilibrium_source

end CIRISHolon.ItemThreeObstruction
```

The real permutation gate formalized above is the same maximal encounter gate up to diagonal rephasing.

Explicitly, setting

\[
D=\operatorname{diag}(1,-i,i),
\]

one has

\[
D^\dagger U_*D
=
\begin{pmatrix}
0&0&1\\
1&0&0\\
0&1&0
\end{pmatrix}.
\]

The rephasing leaves the number and charge operators unchanged.

These statements deliberately do not introduce an axiom claiming the toy determinant is the actual excitation determinant, or that the three reaction channels have already been derived from the relational kernel.

---

# Part D — One Python verification script

This uses only NumPy.

It independently checks:

1. The fourth-order plaquette coefficient through a finite, gauge-twisted hopping determinant.
2. Gauge invariance of that determinant.
3. Dependence of the induced coefficient on the hopping strength.
4. The spinor normalization targets.
5. Your exact existing CP witness.
6. Exact unitarity and CPT reciprocity of the encounter gate.
7. The number change.
8. The nonzero charge-weighted asymmetry.
9. Zero inclusive asymmetry.
10. The nonequilibrium factor.
11. Opposite-sign countermodels.
12. Reversal after three maximal beats.

The determinant experiment uses three identical copies and sixteen diagonal holonomy eigenchannels. It is a controlled comparison model, not a numerical run of the unavailable relational WASM kernel.

### `conformance/unify/item3_obstruction.py`

```python
#!/usr/bin/env python3

import numpy as np

np.set_printoptions(precision=12, suppress=True)

pi = np.pi
I3 = np.eye(3, dtype=complex)


def err(A):
    return float(np.max(np.abs(A)))


def check(name, condition):
    if not condition:
        raise AssertionError(name)
    print("PASS", name)


# ============================================================
# A. Induced plaquette action
#
# One four-site square, with a U(1) holonomy exp(i*phi).
# Sixteen eigenchannels and three copies.
#
# For scalar Gaussian integration:
#
# S = 3 Tr log(1 - k H)
#
# At fourth order:
#
# S(phi) - S(0)
#   = 6 k^4 sum_j(1 - cos(phi_j)) + O(k^6)
#
# Thus c16 = 6 k^4 + O(k^6).
# ============================================================

def square_hopping(phi):
    H = np.zeros((4, 4), dtype=complex)

    for a, b in [(0, 1), (1, 2), (2, 3)]:
        H[a, b] = 1
        H[b, a] = 1

    H[3, 0] = np.exp(1j * phi)
    H[0, 3] = np.exp(-1j * phi)

    return H


def logdet_action(H, k):
    eigenvalues = np.linalg.eigvalsh(H)
    q = 1 - k * eigenvalues

    if np.min(q) <= 0:
        raise ValueError("Gaussian kernel is not positive")

    return np.sum(np.log1p(-k * eigenvalues))


def determinant_difference_exact(phi, k):
    # det(1-kH_phi)
    # = 1 - 4k^2 + 2k^4(1-cos(phi)).
    #
    # The log1p representation avoids loss of precision.
    return np.log1p(
        2 * k**4 * (1 - np.cos(phi)) / (1 - 4 * k**2)
    )


print("\n=== A. GAUGE ACTION ===")

# Sixteen eigenphases in opposite pairs.
# This is a diagonal test holonomy, not a claim that the
# physical group is U(1)^16.
phases = np.r_[
    np.linspace(0.12, 1.11, 8),
    -np.linspace(0.12, 1.11, 8)
]

wilson_gap = np.sum(1 - np.cos(phases))

check("sixteen holonomy eigenchannels", len(phases) == 16)

rng = np.random.default_rng(781341)
local_phases = rng.uniform(-pi, pi, 4)
G = np.diag(np.exp(1j * local_phases))

H = square_hopping(0.73)
Hg = G.conj().T @ H @ G

check(
    "hopping gauge covariance preserves action",
    abs(logdet_action(Hg, 0.1) -
        logdet_action(H, 0.1)) < 1e-13
)

# Exact coefficient extracted directly from the fourth moment.
H0 = square_hopping(0.0)

fourth_difference = sum(
    np.trace(np.linalg.matrix_power(square_hopping(p), 4)).real
    - np.trace(np.linalg.matrix_power(H0, 4)).real
    for p in phases
)

c4_over_k4 = -3 * fourth_difference / (4 * wilson_gap)

print("c16^(4) / kappa^4 =", c4_over_k4)

check(
    "four roots, two orientations, three copies",
    abs(c4_over_k4 - 6) < 1e-12
)

for k in (0.10, 0.05, 0.025, 0.0125):
    dS = 3 * sum(
        determinant_difference_exact(p, k)
        for p in phases
    )

    c_eff = dS / wilson_gap
    beta16 = 16 * c_eff
    inv_alpha = 8 * pi * c_eff

    print(
        f"kappa={k:.6f} "
        f"c_eff={c_eff:.12e} "
        f"c_eff/kappa^4={c_eff/k**4:.9f} "
        f"beta16={beta16:.12e} "
        f"alpha_inv={inv_alpha:.12e}"
    )

check(
    "small-k determinant approaches c16/kappa^4 = 6",
    abs(c_eff / k**4 - 6) < 0.005
)

# Confirm the exact determinant formula against eigenspectrum.
p = 0.73
k = 0.10

direct = (
    logdet_action(square_hopping(p), k)
    - logdet_action(square_hopping(0), k)
)

analytic = determinant_difference_exact(p, k)

check(
    "exact four-site determinant identity",
    abs(direct - analytic) < 1e-13
)

print("\n--- Spin(10) normalization targets ---")

alpha_act = 8 * pi
alpha_shift = 8 * pi - 8 / pi
z_shift = 1 - 1 / pi**2

print("inverse alpha act       =", alpha_act)
print("inverse alpha shifted   =", alpha_shift)
print("beta16 act              =", 16.0)
print("beta16 shifted          =", 16 * z_shift)
print("kinetic ratio shifted   =", z_shift)
print("fourth-order k required =", 6**(-0.25))

check(
    "exact shifted normalization",
    abs(alpha_shift / alpha_act - z_shift) < 1e-15
)


# ============================================================
# B. CPT-compatible number-changing encounter
# ============================================================

print("\n=== B. ENCOUNTER ASYMMETRY ===")

X = np.array([
    [1, 0, 0],
    [0, 0, 1],
    [0, 1, 0]
], dtype=complex)

D = np.diag([1., 2., 3.]).astype(complex)

Q = np.diag([0., 1., -1.]).astype(complex)
N = np.diag([1., 3., 3.]).astype(complex)


def witness(phi):
    z = np.exp(1j * phi)

    return np.array([
        [0, 1, 1],
        [1, 0, z],
        [1, z.conjugate(), 0]
    ], dtype=complex)


def exp_hermitian(H, t):
    w, V = np.linalg.eigh(H)
    return (V * np.exp(-1j * t * w)) @ V.conj().T


def closed_form(t):
    H = witness(pi / 2)

    s = np.sin(np.sqrt(3) * t) / np.sqrt(3)
    d = (1 - np.cos(np.sqrt(3) * t)) / 3

    return I3 - 1j * s * H - d * (H @ H)


def source(U, rho, charge):
    after = U @ rho @ U.conj().T
    return float(np.trace(charge @ (after - rho)).real)


def predicted_source(t):
    x = np.sqrt(3) * t
    return 4 * np.sin(x) * (1 - np.cos(x)) / (3 * np.sqrt(3))


H = witness(pi / 2)

check("Hermitian witness", err(H - H.conj().T) < 1e-14)

check(
    "witness cubic H^3 = 3 H",
    err(H @ H @ H - 3 * H) < 1e-13
)

check(
    "antiunitary Hamiltonian condition",
    err(X @ H.conj() @ X - H) < 1e-14
)

comm = H @ D - D @ H
cp = np.linalg.det(comm).imag

print("Im det[Hu,Hd] =", cp)

check(
    "existing FinalThree CP witness equals -4",
    abs(cp + 4) < 1e-12
)

rhoN = np.diag([1., 0., 0.]).astype(complex)
rhoEq = I3 / 3

t_values = [
    pi / 60,
    pi / 24,
    pi / 12,
    2 * pi / (3 * np.sqrt(3))
]

for t in t_values:

    U = exp_hermitian(H, t)
    Uminus = exp_hermitian(witness(-pi / 2), t)

    P = np.abs(U)**2

    dL = source(U, rhoN, Q)
    dN = source(U, rhoN, N)

    inclusive = np.sum(P[:, 0] - P[[0, 2, 1], 0])

    print(
        f"\nt={t:.12f} "
        f"Pplus={P[1,0]:.12e} "
        f"Pminus={P[2,0]:.12e} "
        f"dL={dL:+.12e} "
        f"dN={dN:+.12e} "
        f"inclusive={inclusive:+.3e}"
    )

    check(
        "unitarity",
        err(U.conj().T @ U - I3) < 1e-13
    )

    check(
        "CPT reciprocity X conjugate(U) X = U†",
        err(X @ U.conj() @ X - U.conj().T) < 1e-13
    )

    check(
        "closed exponential",
        err(U - closed_form(t)) < 1e-13
    )

    check(
        "inclusive asymmetry is zero",
        abs(inclusive) < 1e-14
    )

    check(
        "charge-weighted source is nonzero",
        abs(dL) > 1e-8
    )

    check(
        "exact analytic source",
        abs(dL - predicted_source(t)) < 1e-13
    )

    check(
        "excitation number changes",
        dN > 0
    )

    check(
        "equilibrium produces no source",
        abs(source(U, rhoEq, Q)) < 1e-13
    )

    check(
        "phase-reversed countermodel reverses sign",
        abs(source(Uminus, rhoN, Q) + dL) < 1e-13
    )

    pN, pL = 0.8, 0.1
    rho = np.diag([pN, pL, pL]).astype(complex)

    check(
        "nonequilibrium factorization",
        abs(source(U, rho, Q) - (pN - pL) * dL) < 1e-13
    )


# Exact maximal gate.

tstar = 2 * pi / (3 * np.sqrt(3))
Ustar = exp_hermitian(H, tstar)

expected = np.array([
    [0, 0, -1j],
    [-1j, 0, 0],
    [0, -1, 0]
], dtype=complex)

print("\n--- Exact maximal encounter ---")
print(np.round(Ustar, 12))

check(
    "maximal gate matrix",
    err(Ustar - expected) < 1e-13
)

check(
    "three beats return exactly",
    err(Ustar @ Ustar @ Ustar - I3) < 1e-13
)

check(
    "maximal lepton source = +1",
    abs(source(Ustar, rhoN, Q) - 1) < 1e-13
)

check(
    "maximal excitation number source = +2",
    abs(source(Ustar, rhoN, N) - 2) < 1e-13
)

# Check the general phase invariant.

for phi in (-1.17, -0.73, 0.0, 0.73, 1.17):

    Hp = witness(phi)
    Cp = Hp @ D - D @ Hp
    J = np.linalg.det(Cp).imag

    check(
        f"phase invariant phi={phi:+.2f}",
        abs(J + 4 * np.sin(phi)) < 1e-12
    )

print("\n=== ALL ALGEBRAIC CHECKS PASSED ===")
print("These checks establish comparison-model identities.")
print("They do not derive the physical walk's kinetic coupling")
print("or the sign and magnitude of cosmological baryogenesis.")
```

Run with:

```bash
python3 conformance/unify/item3_obstruction.py
```

The exact target checks are:

| Test | Expected result |
|---|---:|
| Fourth-order \(c_{16}/\kappa^4\) | \(6\) |
| Fourth-order \(\beta_{16}/\kappa^4\) | \(96\) |
| Required normalized spinor Wilson coefficient | \(16\) |
| Shifted normalized coefficient | \(14.37886106\ldots\) |
| \(\operatorname{Im}\det[H,D]\) | \(-4\) |
| Inclusive CP difference | \(0\) |
| Maximal charge source | \(+1\) |
| Maximal excitation-number source | \(+2\) |
| Phase-reversed source | \(-1\) |
| Equilibrium source | \(0\) |
| Three maximal beats | Identity |

These are analytic expectations for the script, not reported execution results.

---

# Part E — The next decisive stakes

The mathematical results above suggest two substantially sharper experiments than another unconstrained parameter scan.

## `INDUCED-GAUGE-1`

### Required input

Construct the actual quadratic response of the closed-excitation ensemble on a background polar link field,

\[
K_{\mathrm{RCA}}[L].
\]

Specify:

- integration statistics;
- vacuum or occupation prescription;
- how the unitary three-frame propagator is converted into a determinant or influence functional;
- all internal copy, reader and word multiplicities;
- spatial and temporal link normalization;
- the physical representation and generator normalization;
- the induced measure if the links are derived rather than independent variables.

### Direct kinetic read

Introduce a weak background flux,

\[
W_p(\epsilon)=e^{i\epsilon T^a}.
\]

For a pure spinor Wilson action,

\[
S(\epsilon)-S(0)
=
\frac12 c_{16}T(\mathbf{16})\epsilon^2
+O(\epsilon^4).
\]

Consequently,

\[
\boxed{
c_{16}
=
\frac1{T(\mathbf{16})}
\left.\frac{d^2S}{d\epsilon^2}\right|_{\epsilon=0}
}
\]

for one independently varied plaquette in that action.

For a full lattice background, divide instead by the known total background-field normalization and extrapolate the response to the long-wavelength limit. This avoids mistaking rectangle and other loop contributions for a pure elementary plaquette coefficient.

The corresponding determinant Hessian is particularly useful. For

\[
S_{\rm ind}=\sigma\operatorname{Tr}\log K,
\]

one has

\[
\boxed{
S_{\mathrm{ind}}''
=
\sigma\operatorname{Tr}
\left[
K^{-1}K''
-
K^{-1}K'K^{-1}K'
\right].
}
\tag{E.1}
\]

This gives the actual computable quantity.

### Frozen hypotheses

\[
\begin{array}{ll}
H_{\mathrm{act}}:&Z_{\mathrm{kin}}=1,\\[2mm]
H_{\mathrm{shift}}:&Z_{\mathrm{kin}}=1-1/\pi^2,\\[2mm]
H_{\mathrm{other}}:&Z_{\mathrm{kin}}\text{ differs from both}.
\end{array}
\]

The test must not normalize the answer to either target after measuring it.

Essential controls:

- pure-gauge backgrounds give zero physical response;
- reversing the flux preserves the CP-even kinetic term;
- the response converges under amplitude reduction;
- the response converges under increasing volume;
- temporal and spatial kinetic normalizations are separately read;
- gauge-generator dependence matches the proposed Dynkin indices;
- varying the background wavelength isolates the \(F^2\) coefficient.

A positive result would establish a real link between the act normalization and dynamical gauge propagation.

It still would not by itself solve the split spectrum or determine \(\tan\beta\).

---

## `ENCOUNTER-ASYMMETRY-1`

### Required input

Derive a local reaction vertex

\[
V_{\rm reac}:
\mathcal H_N
\longleftrightarrow
\mathcal H_{\rm light}^{(3)}
\]

or another explicitly specified number-changing channel.

The vertex must carry the actual three-copy return amplitudes.

One possible effective reduction has the block form

\[
H_{\mathrm{eff}}
=
\begin{pmatrix}
E_N & A_+^\dagger & A_-^\dagger\\
A_+ & H_+ & B\\
A_- & B^\dagger & H_-
\end{pmatrix},
\]

with all blocks derived from the walk rather than fitted.

The minimal witness above corresponds to a one-dimensional reduction of each block.

### Frozen observable

Do **not** stake a nonzero complete inclusive probability difference.

Stake the charge source

\[
\boxed{
S_{B-L}
=
\operatorname{Tr}
\left[
\rho
\left(U^\dagger Q_{B-L}U-Q_{B-L}\right)
\right].
}
\]

For a finite-density ensemble, normalize per cell and beat:

\[
\boxed{
s_{B-L}
=
\frac1{V\Delta t}
\operatorname{Tr}
\left[
\rho
\left(U^\dagger Q_{B-L}U-Q_{B-L}\right)
\right].
}
\]

### Essential controls

| Gate | Required outcome |
|---|---|
| `G-EA0` | Unitarity and microscopic CPT reciprocity |
| `G-EA1` | Exact conservation of gauged charges |
| `G-EA2` | Nonzero number-sector transfer |
| `G-EA3` | Complete inclusive difference zero |
| `G-EA4` | CP-symmetric real-phase control gives zero CP source |
| `G-EA5` | Equilibrium control gives zero source |
| `G-EA6` | Physical complex encounter produces nonzero \(B-L\) source |
| `G-EA7` | CP-conjugated microscopic input reverses source |
| `G-EA8` | Density-normalized source converges with volume |
| `G-EA9` | Physical sign agrees with the predeclared baryon convention |

Finally, evolve the source and washout rather than identifying a single encounter probability with the cosmological baryon-to-photon ratio.

A schematic kinetic equation is

\[
\dot n_{B-L}+3H_{\rm exp}n_{B-L}
=
S_{B-L}-Wn_{B-L},
\]

where \(H_{\rm exp}\) is the expansion rate and \(W\) is the washout rate.

The observable is subsequently

\[
\eta_B=\frac{n_B}{n_\gamma},
\]

after the specified conversion and entropy evolution.

Neither the source normalization nor that evolution is present in the supplied kernel results.

---

# Final ledger

There is one particularly useful positive result and one decisive negative result.

## Positive result

The existing `Hu_witness` is not merely a static counterexample to a CP obstruction. It generates an explicit exactly solvable, reversible, CPT-compatible three-channel encounter with

\[
\boxed{
\Delta L_N(t)
=
\frac{4}{3\sqrt3}
\sin(\sqrt3t)
\left(1-\cos(\sqrt3t)\right).
}
\]

For a charge-symmetric light bath,

\[
\boxed{
\Delta\langle L\rangle
=
(p_N-p_\ell)\Delta L_N(t).
}
\]

This is a concrete algebraic existence proof for the missing local mechanism, conditional on an appropriate number-changing reaction-channel embedding.

## Negative result

The proposed complete inclusive rate asymmetry is forbidden identically:

\[
\boxed{
\sum_f\left(
|\mathcal A(i\to f)|^2-
|\mathcal A(\bar i\to\bar f)|^2
\right)=0.
}
\]

And the gauge coefficient is not determined by the current symmetry algebra:

\[
\boxed{
\operatorname{Tr}W_p\text{ invariant}
\not\Rightarrow
c_{16}=1.
}
\]

Under the conventional \(\mathrm{Spin}(10)\) normalization, the exact outstanding matching identity is

\[
\boxed{
\alpha_U^{-1}=8\pi
\iff
\beta_{16}=16
\iff
c_{16}=1.
}
\]

The current record provides no dynamical proof of that final equality.

**Fair table: 15/18 remains 15/18.** The frontier is now more sharply delineated: one induced kinetic Hessian, one physical reaction-channel embedding, and the associated running and nonequilibrium evolution. The new algebra removes an incorrect baryogenesis observable and supplies a viable replacement, but it does not manufacture an 18/18 result.
