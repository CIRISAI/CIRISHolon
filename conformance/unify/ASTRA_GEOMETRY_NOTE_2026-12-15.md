# GPT-6.3 Astra Response

- Model: `openai/gpt-6.3-astra`
- Prompt tokens: `1602`
- Completion tokens: `11479`
- Estimated/Reported cost: `$0.4752`

## Answer

## Bottom line

**A scanline is a useful change to the architecture, but a scanline by itself is not the missing solution.** There are two mathematically different things one might mean by a scanline:

1. **A change of update order:** the same physical walk and read, evaluated on successive tilted spatial slices. This cannot change the physical spectrum.
2. **A physically propagating read:** a spatially and temporally modulated interaction between the reader and the walk. This can change the spectrum, break copy symmetry, and potentially generate mixing.

The second is worth investigating. But even then, there are separate obstructions involving the **spatial distribution of the read**, **its position inside the frame**, and **the transport of its internal state between beats**.

The most promising economical candidate is a **coherent, spatially staggered reader coupled inside the frame, with nontrivial internal transport across the beat**. The reader must retain more than just its accumulated turn angle.

There is a particularly simple geometric calculation at the seven corners which suggests where inside the frame to couple it. I would do that calculation before another HAND run.

I will distinguish below between conclusions that follow exactly from the stated architecture and proposed mechanisms that still need testing.

---

# 1. What a scanline actually does in momentum space

Let \(r=(x,y,z)\in\mathbb Z^3\), let \(t\) count frames, and write the unobserved frame update as

\[
\psi_{t+1}(r)
=
\sum_\delta W_{j,\delta}\psi_t(r-\delta),
\qquad j=t\bmod 3.
\]

Its Fourier representation is

\[
W_j(k)=\sum_\delta W_{j,\delta}e^{-ik\cdot\delta}.
\]

The unobserved beat operator is

\[
B(k)=W_2(k)W_1(k)W_0(k).
\]

There are three fundamentally different scanline constructions.

## 1.1 A scanline as a change of foliation

Suppose the read direction is specified by an integer covector \(m\), and define a new time coordinate

\[
\tau=t-m\cdot r.
\]

All peers at the same signed distance from the front now share an update time.

A plane wave transforms as

\[
e^{i(k\cdot r-\omega t)}
=
e^{i[(k-\omega m)\cdot r-\omega\tau]}.
\]

Thus the new momentum label is

\[
\boxed{k'=k-\omega m.}
\]

The dispersion relation is sheared in spacetime momentum:

\[
D(\omega,k)=0
\quad\longrightarrow\quad
D(\omega,k'+\omega m)=0.
\]

This is not a new interaction.

It can make an existing node appear at a different momentum, change which modes appear simultaneous, and change coordinate velocities. It cannot remove a physical massless species or generate a physical mass hierarchy.

In particular, at zero quasienergy,

\[
\omega=0\implies k'=k.
\]

Zero-quasienergy corners do not even move under this relabelling.

There is also a causality qualification. A walk dependency with displacement \(\delta\) has tilted-time separation

\[
\Delta\tau=1-m\cdot\delta.
\]

For a straightforward explicit update on the tilted slices, one needs positive separation for every dependency. At a characteristic or light-speed tilt, some dependencies can have \(\Delta\tau=0\).

That means a light-speed scanline need not be a valid independent initial-data surface. One may need within-row transport or additional boundary data.

**Conclusion:** If the proposal is merely to process the same dependencies in scanline order, it solves none of the four jams.

---

## 1.2 A scanline as a physical traveling interaction

Now suppose the interaction itself depends on the front coordinate:

\[
C_t(r)=
\exp\left[
-i\theta f(m\cdot r-vt)\,G
\right],
\]

where \(G\) is the walk-reader coupling generator.

For a periodic profile of period \(L\), write

\[
C_t(r)=\sum_{\ell=0}^{L-1}
C_\ell
e^{i\ell(Q\cdot r-\Omega t)},
\]

with

\[
Q=\frac{2\pi}{L}m,
\qquad
\Omega=\frac{2\pi v}{L}.
\]

Then the momentum-space update is

\[
\boxed{
\widehat{C_t\psi}(k)
=
\sum_{\ell=0}^{L-1}
e^{-i\ell\Omega t}C_\ell
\widehat\psi(k-\ell Q).
}
\]

This is genuinely new physics within the walk architecture.

Instead of preserving each momentum independently, the reader exchanges spacetime momentum in multiples of

\[
(\Omega,Q).
\]

A spatially periodic scanline therefore produces a **Floquet–Bloch problem with folded momentum sectors**.

For a fixed-direction period-three scanline, the minimal momentum block contains

\[
k,\quad k+Q,\quad k+2Q.
\]

A single moving front, rather than a periodic train of fronts, generally produces a continuum of longitudinal momentum transfers instead.

### Why this matters

The existing homogeneous-reader calculations evaluate independent operators at each \(k\). A genuine scanline invalidates that decomposition.

It can:

- hybridize previously independent momentum sectors;
- open avoided crossings;
- change the spectrum near the corners;
- distinguish the three spatial copies;
- produce coherent off-diagonal couplings in an appropriate copy basis.

It does **not** automatically do any of these in the required way.

There is an important distinction:

> A physical scanline permits momentum mixing. A choice of coordinates does not.

---

## 1.3 A rotating scanline

For the proposed cycle

\[
x\longrightarrow y\longrightarrow z,
\]

one might use

\[
C_0(r)=C_x(x),\qquad
C_1(r)=C_y(y),\qquad
C_2(r)=C_z(z).
\]

For period-three profiles, the momentum transfers are

\[
Q_x=\frac{2\pi}{3}(1,0,0),
\]

\[
Q_y=\frac{2\pi}{3}(0,1,0),
\]

\[
Q_z=\frac{2\pi}{3}(0,0,1).
\]

The momentum orbit is now generally

\[
k+aQ_x+bQ_y+cQ_z,
\qquad a,b,c\in\mathbb Z_3.
\]

That gives **27 coupled momentum sectors**, rather than three.

This remains a small finite-dimensional problem for testing special momenta. There is no need for a large spacetime simulation to determine whether the proposal gaps the original corners.

However, a rotating scanline introduces a potential new problem: it may replace the undesired degeneracy with a larger band-folding structure. The original 36 beat nodes must eventually be tracked in the folded zone, not just the seven frame corners.

---

# 2. Does the scanline solve the seven corners?

There is an exact obstruction for frame-end coupling which is stronger than the general statement that homogeneous reads leave the corners massless.

## 2.1 Why the placement inside the frame matters

I will use the standard Pauli realization of the palindromic walk, consistent with the stated frame geometry:

\[
W_{xyz}(k)
=
X(k_x/2)Y(k_y/2)Z(k_z)
Y(k_y/2)X(k_x/2),
\]

where

\[
X(a)=e^{-ia\sigma_x}
\]

and similarly for \(Y,Z\).

At a corner,

\[
k=\pi(a,b,c),\qquad a,b,c\in\{0,1\},
\]

we have

\[
X(\pi a/2)=
\begin{cases}
I&a=0,\\
-i\sigma_x&a=1,
\end{cases}
\]

and

\[
Z(\pi c)=(-1)^cI.
\]

Consequently,

\[
\boxed{
W_j(\pi a,\pi b,\pi c)
=
(-1)^{a+b+c}I
}
\]

for every cyclic choice of frame \(j\).

The entire nontrivial spin trajectory inside the frame has disappeared at the frame boundary.

A homogeneous reader placed only at the frame boundary sees the same spin operator at all eight corners, up to a scalar phase.

This explains the corner obstruction geometrically.

**The reader is sampling the walk precisely when the information distinguishing those trajectories has been erased by the palindrome.**

A spatially nonuniform reader can evade this argument only if it transports amplitude out of that closed corner sector.

---

## 2.2 A fixed axial scanline still has an exact doubler

Consider an arbitrary frame-end reader depending only on \(x\):

\[
C_t(r)=C_t(x).
\]

It can be moving, nonperiodic, strong, weak, coherent, or time dependent.

It preserves \(k_y,k_z\). On the subspace

\[
k_y=k_z=0,
\]

each cyclic frame reduces to

\[
W_j(k_x,0,0)=e^{-ik_x\sigma_x}.
\]

Define the lattice staggering operator

\[
(S_x\psi)(x,y,z)=(-1)^x\psi(x,y,z).
\]

Then

\[
S_xW_jS_x=-W_j
\]

on that subspace.

Every position-diagonal reader interaction commutes with \(S_x\):

\[
S_xC_tS_x=C_t.
\]

Therefore, for a frame-end coupled update \(U_t=C_tW_j\),

\[
\boxed{S_xU_tS_x=-U_t.}
\]

For a three-frame beat,

\[
S_xU_{\mathrm{beat}}S_x=-U_{\mathrm{beat}}.
\]

This gives an exact spectral pairing separated by quasienergy \(\pi\) per beat.

In the conventions of the question, where the scalar-sign-related corners are counted as massless species, the axial scanline cannot eliminate the corresponding partner of the origin.

This is independent of the scanline strength and profile.

The same result holds for fixed \(y\)- and \(z\)-directed scanlines.

This statement assumes the spatial coupling is position-diagonal and the reader's independent transport does not itself violate the staggering relation. A walking reader with additional spatial dynamics needs its own symmetry check.

### Verdict

**A fixed axial frame-end scanline fails the all-seven-corners requirement exactly.**

For a fixed diagonal or more general rational direction, this particular proof does not automatically apply. Such a scanline requires a separate momentum-orbit calculation.

---

## 2.3 A period-two frame-end scanline has another exact obstruction

A seemingly natural proposal is to alternate even and odd rows, because the unwanted momenta are at \(\pi\).

But if the reader is period two in the lattice coordinates, its Fourier shifts belong to

\[
\{0,\pi\}^3.
\]

It therefore maps the eight-corner momentum subspace into itself.

Within that subspace, every frame operator is

\[
W_j(k)=(-1)^{a+b+c}I.
\]

In position space on the corresponding \(2\times2\times2\) supercell, this is just simultaneous translation by \((1,1,1)\), with no nontrivial spin action.

Moreover, each coordinate staggering \(S_i\) anticommutes with that translation and commutes with an arbitrary position-diagonal read.

Thus the scalar-sign spectral pairing survives even for a rotating period-two frame-end profile.

**Simply putting a checkerboard on the frame-end reader does not solve the problem.**

The reader has to access either:

- intermediate hop states;
- momentum sectors outside the corner cube;
- or additional internal dynamics which break the relevant symmetry.

Period-three modulation does access momentum sectors outside the corner cube, but that fact alone does not establish a gap.

---

# 3. The far corner: there is a particularly revealing calculation

The reported combination

- all seven corners gapped by the 15-hop read;
- far corner gap only \(3.6\times10^{-5}\);

suggests checking for cancellation in the interaction-picture reader coupling.

That calculation is very cheap.

## 3.1 Toggle the reader into the walk's interaction picture

Let the read axis be

\[
n=\frac{(1,1,1)}{\sqrt3},
\qquad
A=n\cdot\sigma.
\]

For the elementary controlled-reader coupling, take

\[
G=A\otimes\sigma_x^{(R)}.
\]

Let \(P_s(k)\) be the walk prefix through hop \(s\). The interaction-picture generator at that hop is

\[
G_s(k)=
P_s(k)^\dagger A P_s(k)
\otimes\sigma_x^{(R)}.
\]

Thus the leading effective generator is

\[
G_{\rm eff}^{(1)}(k)=
\sum_s\theta_sG_s(k).
\]

This is an exact first-order statement in the hop angles.

At the origin,

\[
P_s(0)=I,
\]

so all turns reinforce:

\[
G_{\rm eff}^{(1)}(0)
=
\left(\sum_s\theta_s\right)G.
\]

At the far corner, the intermediate prefixes are nontrivial Pauli rotations.

---

## 3.2 The five-hop toggling pattern

At

\[
k=(\pi,\pi,\pi),
\]

the frame \(xyzyx\) has prefixes, modulo irrelevant scalar phases,

\[
X,\quad Z,\quad Z,\quad X,\quad I.
\]

Here \(X,Y,Z\) denote Pauli conjugations.

The corresponding vectors are

\[
n_X=\frac{(1,-1,-1)}{\sqrt3},
\]

\[
n_Y=\frac{(-1,1,-1)}{\sqrt3},
\]

\[
n_Z=\frac{(-1,-1,1)}{\sqrt3}.
\]

Notice the identity

\[
\boxed{n_X+n_Y+n_Z=-n.}
\]

Across the three cyclic frames the complete pattern is

| Frame | After hop 1 | After hop 2 | After hop 3 | After hop 4 | After hop 5 |
|---|---|---|---|---|---|
| \(xyzyx\) | \(n_X\) | \(n_Z\) | \(n_Z\) | \(n_X\) | \(n\) |
| \(yzxzy\) | \(n_Y\) | \(n_X\) | \(n_X\) | \(n_Y\) | \(n\) |
| \(zxyxz\) | \(n_Z\) | \(n_Y\) | \(n_Y\) | \(n_Z\) | \(n\) |

For equal hop weights, the summed vector is therefore

\[
3n+4(n_X+n_Y+n_Z)
=
-n.
\]

At the origin it is \(15n\).

Hence the normalized first-order coupling at the far corner is

\[
\boxed{
\frac{G_{\rm eff}^{(1)}(\pi,\pi,\pi)}
{G_{\rm eff}^{(1)}(0)}
=-\frac1{15}.
}
\]

That is a substantial cancellation generated solely by the palindrome and the cyclic beat.

It does **not** derive the numerical gap \(3.6\times10^{-5}\). The gap may depend on higher-order terms, reduced-channel singular values, or other features of the exact instrument.

But it exposes an exact mechanism by which the uniform 15-hop prescription suppresses its own interaction at the far corner.

This is the first thing I would investigate.

---

## 3.3 The obvious alternative: read at a particular hop phase, not every hop

Suppose the same five nonnegative weights

\[
w_1,w_2,w_3,w_4,w_5
\]

are repeated in every cyclic frame, with

\[
\sum_{s=1}^5w_s=1.
\]

The actual reader angle at hop \(s\) is

\[
\theta_s=\frac{\pi}{12}w_s.
\]

The origin still receives exactly

\[
3\frac{\pi}{12}=\frac{\pi}{4}.
\]

At the far corner, the normalized first-order generator becomes

\[
\boxed{
\eta_{111}
=
\frac{4w_5-1}{3}.
}
\]

This follows because each of the four interior hop positions contributes \(-n\) when summed over cyclic frames, whereas the final position contributes \(3n\).

Consequently:

| Read prescription | \(w\) | \(\eta_{111}\) |
|---|---|---:|
| Frame end | \((0,0,0,0,1)\) | \(1\) |
| Uniform every hop | \((1,1,1,1,1)/5\) | \(-1/15\) |
| First hop only | \((1,0,0,0,0)\) | \(-1/3\) |
| Central pair | \((0,1,1,0,0)/2\) | \(-1/3\) |
| Symmetric outer interior pair | \((1,0,0,1,0)/2\) | \(-1/3\) |
| Cancellation surface | \(w_5=1/4\) | \(0\) |

The uniform prescription lies surprisingly close to the exact first-order cancellation surface.

A particularly natural candidate is

\[
\boxed{
w=\left(\frac12,0,0,\frac12,0\right).
}
\]

That is:

> Let the walker enter the frame through its first half-hop, interact with the kept reader, traverse the interior, interact again immediately before the final half-hop, then leave the frame.

Each interaction turns the reader by

\[
\frac{\pi}{24}.
\]

There are six interactions per beat:

\[
6\frac{\pi}{24}=\frac{\pi}{4}.
\]

This preserves:

- one kept reader;
- the exact written bit on the aligned reference trajectory;
- cyclic axis treatment;
- reflection symmetry about the middle of each frame's hop sequence;
- no additional continuous strength parameter.

It avoids:

- sampling only the completed palindrome;
- uniform averaging over all five hop positions;
- the \(-1/15\) first-order suppression.

At the far corner, the two interaction-picture axes within each frame coincide exactly. Consequently the two turns combine into one turn there, simplifying the exact finite-angle calculation.

**This does not prove a larger mass gap.** It gives a fivefold increase in the magnitude of the first-order interaction-picture generator relative to the uniform-hop prescription, not a fivefold increase in the physical mass.

The distinction matters: the frame-end prescription itself has \(\eta=1\) while leaving all corners massless. A nonzero or large \(\eta\) is not sufficient for gapping.

Nevertheless, this is a clean, parameter-free candidate for an immediate test using the existing corner-gap machinery.

---

# 4. Can a scanline break the rank-one family obstruction?

Yes, but only under more specific conditions than “every row gets updated.”

## 4.1 Spatial coverage alone

Let the three copy projectors be

\[
P_0,P_1,P_2,
\]

and let \(T\) cycle them:

\[
TP_aT^{-1}=P_{a+1}.
\]

A plane confined to a single class produces

\[
M=\Gamma P_0,
\]

with spectrum

\[
(\Gamma,0,0).
\]

A complete incoherent sweep with equal exposure gives

\[
M=\frac{\Gamma}{3}
(P_0+P_1+P_2)
=
\frac{\Gamma}{3}I.
\]

That is your existing obstruction.

More generally, suppose a scanline visits the three classes with total weights \(p_a\). Then

\[
M=\Gamma\sum_a p_aP_a,
\]

with

\[
p_a\geq0,\qquad \sum_ap_a=1.
\]

The masses are

\[
\Gamma(p_0,p_1,p_2).
\]

A scanline can trivially break rank one by introducing unequal exposures, but unless those exposures are derived from the geometry, it has merely encoded three masses into a profile.

For a uniform periodic sweep visiting all classes equally, the equal-mass result remains exact.

---

## 4.2 The important distinction: exposure versus coherent transport

A kept reader need not generate an incoherent sum of exposure projectors.

Suppose the three row interactions are transported into a common internal frame and represented by coupling vectors

\[
v_0,v_1,v_2\in\mathbb C^3.
\]

A possible effective positive mass-squared or response operator is

\[
M=\Gamma\sum_{a=0}^2v_av_a^\dagger.
\]

Writing

\[
V=[v_0\;v_1\;v_2],
\]

we have

\[
M=\Gamma VV^\dagger.
\]

Therefore

\[
\boxed{
\det M=\Gamma^3|\det V|^2.
}
\]

This gives immediate geometric criteria:

- parallel transported coupling vectors give rank one;
- three orthonormal vectors of equal weight give three equal eigenvalues;
- three independent, nonorthogonal vectors generically give three distinct nonzero eigenvalues.

For example, the equal-norm condition alone does not enforce equality of the three eigenvalues. The relative angles matter.

A hierarchy can emerge if the vectors are nearly, but not exactly, linearly dependent.

A simple illustration is

\[
v_0=(1,0,0)^T,
\]

\[
v_1=\frac{(1,\epsilon,0)^T}{\sqrt{1+\epsilon^2}},
\]

\[
v_2=\frac{(1,0,\epsilon^2)^T}{\sqrt{1+\epsilon^4}}.
\]

Then the eigenvalue scales of \(VV^\dagger\) are

\[
O(1),\qquad O(\epsilon^2),\qquad O(\epsilon^4).
\]

This is an illustration of a mechanism, not a proposed fit.

The missing ingredient is the geometric production of those nonorthogonal transported vectors.

A moving scanline can supply the three interaction events. It does not necessarily supply the three distinct coupling vectors.

### A caution about the kept bit

Keeping the same reader is actually capable of preserving rank one.

If three coupling amplitudes feed the same final reader channel coherently, the effective amplitude may instead be

\[
v=v_0+v_1+v_2,
\]

giving

\[
M=vv^\dagger,
\]

which still has rank one.

One must derive the effective operator from the actual joint evolution and contraction. One cannot assume the Gram-sum form merely because there were three interactions.

That distinction should be checked against the exact definition used in `OneClass.lean`.

---

# 5. Can rotating scanlines break the zero-mixing theorem?

This is the sharpest obstruction. The answer is **not if the rotating scanline restores the same copy symmetry at the beat level**.

## 5.1 The exact commuting-family no-go

Let \(T\) be the cyclic turn on the three-dimensional copy space,

\[
T=
\begin{pmatrix}
0&0&1\\
1&0&0\\
0&1&0
\end{pmatrix},
\qquad T^3=I.
\]

If the effective Hermitian family operators satisfy

\[
[H_u,T]=0,\qquad [H_d,T]=0,
\]

then both are circulant:

\[
H_s=a_sI+b_sT+\overline{b_s}T^2,
\qquad s=u,d.
\]

They are simultaneously diagonalized by the three-point discrete Fourier transform

\[
F_{ab}=\frac1{\sqrt3}e^{2\pi iab/3}.
\]

Hence

\[
[H_u,H_d]=0.
\]

For nondegenerate masses,

\[
\boxed{
V_{\mathrm{mix}}=I
}
\]

up to phases and permutations.

This is exact, independent of the interaction strength, and not perturbative.

An important nuance is that the circulant operators can have three distinct eigenvalues. Thus one can solve the rank-one problem **without** solving mixing.

The criterion for mixing is stricter.

---

## 5.2 Rotating the axes can conceal rather than break the symmetry

Suppose the three frame interactions satisfy

\[
J_1=TJ_0T^{-1},
\]

\[
J_2=T^2J_0T^{-2}.
\]

The beat is

\[
B=J_2J_1J_0.
\]

Conjugation gives

\[
TBT^{-1}=J_0J_2J_1.
\]

For invertible \(J_0\),

\[
TBT^{-1}=J_0BJ_0^{-1}.
\]

Thus cyclic covariance does **not** imply

\[
[T,B]=0.
\]

This is a potential opening for the rotating scanline.

But it also exposes a subtlety: cyclic changes of the starting frame can amount to Floquet micromotion conjugacies, rather than physically different up/down operators.

For unitary frame updates, changing the stroboscopic origin produces a unitarily equivalent beat.

If the up and down sectors differ only because they have been evaluated at different starting phases, one must transport them to the same physical comparison frame before interpreting their eigenvector mismatch as mixing.

Otherwise one can obtain an apparent mixing matrix from a basis mismatch.

This is the quantum-walk analogue of confusing Floquet micromotion with a change in the quasienergy spectrum.

---

## 5.3 Repeating the same three-row read every beat

Suppose the reader operates as

\[
x,y,z\;|\;x,y,z\;|\;x,y,z\;|\cdots
\]

with exactly the same joint operator on every beat and exactly the same identification of the up and down sectors.

Then, under the hypotheses of your `KeptMixing` result,

\[
H_u=H_d
\]

or both remain functions of the same commuting family.

There is no mixing.

Making the within-beat schedule complicated does not change that conclusion.

If the beat maps are genuinely different, the relevant test is

\[
\boxed{[H_u,H_d]\neq0.}
\]

For example, a strictly period-three traveling front having integer row displacement \(v\) per frame satisfies

\[
f(m\cdot r-v(t+3))
=
f(m\cdot r-vt)
\]

whenever \(f\) is period three.

That reader is locked to the beat.

The very choice of a three-row spatial period, which is attractive because of the three families, can therefore restore the same beat-to-beat operator that causes the zero-mixing theorem.

### What would actually break it?

At least one of the following must happen:

1. The retained reader state changes nontrivially between the two physical sector interactions.
2. The reader encounters a beat-to-beat profile that is not physically equivalent after one beat.
3. The two sectors couple to genuinely different noncommuting internal generators.
4. The evolution produces distinct effective contractions of a larger joint state, escaping the hypotheses of the existing theorem.

Merely changing the scanline's direction inside a repeating beat is not sufficient.

---

# 6. What happens to the neutrino rows?

The reported collapse

\[
33.361\longrightarrow 2.26\text{--}8.70
\]

raises a different issue.

There is a distinction between:

- the frame-resolved transition structure;
- the eigenvalues of the three-frame beat;
- the spectrum of an averaged or reduced reader channel.

These are not generally interchangeable.

## 6.1 Keep the frame index as an explicit internal coordinate

Let the three joint frame operators be \(J_0,J_1,J_2\).

Instead of forming only

\[
B=J_2J_1J_0,
\]

introduce the lifted operator

\[
\boxed{
\mathcal U=
\begin{pmatrix}
0&0&J_2\\
J_0&0&0\\
0&J_1&0
\end{pmatrix}.
}
\]

Then

\[
\mathcal U^3=
\begin{pmatrix}
J_2J_1J_0&0&0\\
0&J_0J_2J_1&0\\
0&0&J_1J_0J_2
\end{pmatrix}.
\]

This is the natural frame-clock or row-resolved description.

It allows the reader to couple differently to different positions within the beat without prematurely identifying their internal states.

For example, a row-sensitive interaction can be written

\[
\mathcal C
=
\sum_{j=0}^2
|j\rangle\langle j|\otimes C_j.
\]

But there is a necessary warning.

### Merely adding the clock cannot recover a lost physical mass ratio

If

\[
Bv=\lambda v,
\]

then the lifted quasienergies are determined by

\[
\mu^3=\lambda.
\]

The lift reorganizes the spectrum; it does not introduce new physical poles by itself.

A frame-resolved observable can have different transition weights and selection rules. It cannot turn a missing spectral gap ratio into a genuine mass ratio without changing the physical coupling or the definition of the measured quantity.

Therefore the decisive question for the neutrino result is:

> Is \(33.361\) a pole or eigenvalue-gap ratio of a genuine dynamical operator, or is it a ratio extracted from frame-resolved transition weights or carried speeds?

If it is the latter, a row-sensitive reader might preserve it as a response feature.

If it is supposed to be a physical mass-squared splitting ratio, it must survive the spectral analysis of the complete interacting architecture.

A scanline is a plausible way to preserve frame resolution, but it is not itself a proof that the one-frame ratio survives physically.

---

# 7. The structural answer: the reader needs an internal orientation, not only an accumulated angle

Here is the strongest common diagnosis I can justify.

The existing constructions principally exploit

\[
\theta_{\rm total}=\sum_s\theta_s.
\]

When all reader turns are about the same generator,

\[
e^{-i\theta_3G}
e^{-i\theta_2G}
e^{-i\theta_1G}
=
e^{-i(\theta_1+\theta_2+\theta_3)G}.
\]

That is precisely why keeping the reader solves the one-bit stacking issue.

But it is also what makes the read insensitive to the order of the turns whenever the effective generators commute.

A scalar accumulated angle remembers **how much interaction occurred**, not necessarily **where in the geometric trajectory it occurred**.

The natural alternative is an ordered product

\[
\boxed{
U_R=
e^{-i\theta_3 G_3}
e^{-i\theta_2 G_2}
e^{-i\theta_1 G_1}
}
\]

with genuinely transported, noncommuting generators.

The Baker–Campbell–Hausdorff expansion begins

\[
\log U_R
=
-i\sum_j\theta_jG_j
-
\frac12\sum_{j>i}\theta_j\theta_i[G_j,G_i]
+
O(\theta^3).
\]

The commutators are where information about ordering first appears beyond the additive approximation.

The hop-resolved reader already generates some such noncommutativity through walk transport. That is consistent with its ability to distinguish corners which the frame-end reader cannot distinguish.

What may still be missing is comparable noncommutativity in the **copy and beat dynamics**, rather than only in the spin trajectory.

---

## 7.1 The smallest candidate architecture I would try

I would combine three specific changes:

### A. Intra-frame, reflection-symmetric read

Use

\[
w=\left(\frac12,0,0,\frac12,0\right)
\]

as the first baseline.

This targets the corner cancellation while preserving the exact total angle.

### B. Coherent row-dependent coupling

Let the reader interact with the three copy classes through position-dependent projectors, while remaining a single coherent reader.

For illustration, introduce the copy clock

\[
Z_3=\operatorname{diag}(1,\omega,\omega^2),
\qquad
\omega=e^{2\pi i/3}.
\]

The copy translation \(T\) and clock obey

\[
\boxed{Z_3T=\omega TZ_3.}
\]

This is the minimal noncommuting algebra naturally available on three copies.

A row-dependent Hermitian coupling can be written as

\[
D_\phi
=
\frac12\left(
e^{i\phi}Z_3+
e^{-i\phi}Z_3^\dagger
\right).
\]

Explicitly,

\[
D_\phi=
\operatorname{diag}
\left(
\cos\phi,
\cos(\phi+2\pi/3),
\cos(\phi+4\pi/3)
\right).
\]

Unlike a homogeneous page read,

\[
[D_\phi,T]\neq0.
\]

Notice that one need not introduce a fundamentally new spatial lattice. The copy translation and the row phase are Fourier-dual operations already associated with a three-class decomposition.

### C. Nontrivial transport between the physical up and down interactions

The retained reader must not simply return to the same effective state and same coupling after every beat if the two sectors are defined by consecutive beats.

The transport must produce distinct physical operators in a common comparison basis.

A schematic effective family operator might have the structure

\[
H_s=
a_sI+
b_s(T+T^\dagger)+
c_sD_\phi.
\]

Then

\[
[H_u,H_d]
=
(b_uc_d-b_dc_u)
[T+T^\dagger,D_\phi].
\]

Therefore

\[
\boxed{
[H_u,H_d]\neq0
}
\]

whenever the row interaction fails to commute with translation and the two sectors experience different relative combinations of these two generators.

This is not a fit or a derivation of the physical masses. It is an explicit algebraic demonstration of what the architecture must be capable of producing.

The important point is that **two noncommuting operations are needed, not necessarily two independent reader bits or two arbitrary new read strengths**.

The spatial translation and the row-sensitive interaction might already provide them.

Whether the actual CIRISHolon joint dynamics generates the required distinct combinations is the substantive question.

---

## 7.2 Do we have to abandon exact one-bit stacking?

Not necessarily.

The one-bit condition is fundamentally an overlap condition.

For conditional reader evolutions \(U_+\) and \(U_-\), with initial reader state \(|r_0\rangle\), the exact record condition is

\[
\boxed{
\langle r_0|U_-^\dagger U_+|r_0\rangle=0.
}
\]

The familiar condition

\[
\sum_s\theta_s=\frac{\pi}{4}
\]

is a sufficient implementation when the conditional turns commute and the initialization is appropriate.

It is not the most general condition for writing one bit.

There is, however, an important geometric restriction: if each conditional interaction has bounded rotation cost and the total angle budget is exactly \(\pi/4\), then the corresponding conditional reader states must traverse a maximum relative distance of \(\pi/2\) in projective Hilbert space to become orthogonal.

That saturates the triangle inequality.

Under the usual unit-norm generator assumptions, there is no spare angular distance for arbitrary detours of the record states.

Thus it would be risky to put arbitrary noncommuting twists directly on the reference reader trajectory while retaining the same exact angle budget.

A better design principle is:

> Preserve the commuting, geodesic one-bit trajectory on the reference mode. Generate noncommuting interaction-picture trajectories on the other momentum, row, and internal sectors.

The intra-frame construction naturally has this property at \(k=0\): the unobserved walk prefixes are identity there, so the read turns align.

Any proposed row-dependent extension must recheck that property, because a spatially modulated interaction can scatter the \(k=0\) reference mode.

---

# 8. Three inexpensive, falsifiable tests

These are the tests I would run before any further heavy speed or loop calculation.

## Test 1 — Corner cancellation and six-pulse read

**Question:** Is the far-corner suppression an artifact of equal weighting over all fifteen hops?

The following script computes the normalized first-order interaction-picture coupling at all eight corners for several schedules.

```python
import numpy as np
from itertools import product

n = np.ones(3) / np.sqrt(3)
F = 2*np.eye(3) - 1  # row i = signs for Pauli-i conjugation

def response(k, w):
    out = np.zeros(3)
    for a in range(3):
        b = (a + 1) % 3
        s = np.ones(3)
        for j, axis in enumerate([a, b, None, b, a]):
            if axis is not None and k[axis]:
                s *= F[axis]
            out += w[j] * s * n / 3
    return out

for k in product([0, 1], repeat=3):
    print(k, *[np.round(response(k, w), 5) for w in
        ([0,0,0,0,1], [.2]*5, [.5,0,0,.5,0])])
```

The expected far-corner results are

\[
n,\qquad -n/15,\qquad -n/3.
\]

Then feed those same three schedules into the **existing exact finite-angle corner-gap diagnostic**, not the loop integral.

Evaluate at

\[
k\in\{0,\pi\}^3.
\]

A reasonable immediate screening table is:

| Quantity | Required outcome |
|---|---|
| Origin gap | Exactly zero |
| Seven other corner gaps | All strictly positive |
| Minimum corner gap | Larger than \(3.6\times10^{-5}\) |
| Reference record overlap | Zero |
| Three-start isotropy | Preserved |
| Single-start anisotropy | Quantify against the existing 0.22% |

Also test the central-pair schedule

\[
(0,\tfrac12,\tfrac12,0,0).
\]

It has the same far-corner first-order response but different non-corner dynamics.

**Falsifier:** If both interior-pair schedules leave the far gap comparably tiny or restore exact corner masslessness, the simple uniform-hop cancellation is not the controlling gap mechanism.

That is useful information obtained at negligible cost.

---

## Test 2 — Copy algebra and mixing obstruction

**Question:** Does the proposed row read escape the exact Abelian family algebra?

Extract the effective \(3\times3\) Hermitian operators from the proposed joint dynamics, using the same physical basis for both sectors.

Compute:

\[
d_s=\det H_s,
\]

\[
\Delta_s=\prod_{i<j}(\lambda_{s,i}-\lambda_{s,j})^2,
\]

\[
\chi_s=\|[H_s,T]\|_F,
\]

and

\[
\mathcal I=
\frac{
\|[H_u,H_d]\|_F
}{
\|\widetilde H_u\|_F
\|\widetilde H_d\|_F
},
\]

where

\[
\widetilde H_s=H_s-\frac{\operatorname{tr}H_s}{3}I.
\]

Here is a minimal algebraic test harness:

```python
import numpy as np

T = np.roll(np.eye(3), 1, axis=0)
A = T + T.T
D = np.diag(np.cos(.31 + 2*np.pi*np.arange(3)/3))

comm = lambda X,Y: X@Y - Y@X
norm = np.linalg.norm
tr0 = lambda X: X - np.trace(X)*np.eye(3)/3

# Algebraic example only; replace by actual derived operators.
Hu = 4*np.eye(3) + A + .3*D
Hd = 4*np.eye(3) + .4*A + D

for H in (Hu, Hd):
    print(np.linalg.eigvalsh(H), np.linalg.det(H))
    print("copy breaking:", norm(comm(H,T)))

print("mixing witness:",
      norm(comm(Hu,Hd))/(norm(tr0(Hu))*norm(tr0(Hd))))
U = np.linalg.eigh(Hu)[1]
V = np.linalg.eigh(Hd)[1]
print("mixing moduli:", abs(U.conj().T @ V))
```

The numerical coefficients here are just a demonstration of the algebraic test, not model parameters to adopt.

### Exact rejection criteria

- \(d_s=0\): a massless family remains, if \(H_s\) represents the positive mass-squared operator.
- \(\Delta_s=0\): an exact family degeneracy remains.
- Both \(\chi_s=0\): the copy-symmetry no-go still applies.
- \(\mathcal I=0\): no physical mixing for nondegenerate spectra.
- \(\mathcal I\neq0\): the zero-mixing theorem has been escaped, but the actual mixing angles still need evaluation.

A further useful check, if physical CP violation is ultimately required, is

\[
\operatorname{Im}\det[H_u,H_d].
\]

A real symmetric construction can produce mixing angles but cannot produce a nonzero three-family CP invariant.

Do not run a speed calculation for a candidate that already fails this algebraic test.

---

## Test 3 — Folded scanline operator and row-resolved spectrum

**Question:** Does a real scanline change the physical spectrum, or only the bookkeeping?

For a period-three fixed-direction scanline, define the three-sector folded walk

\[
\mathcal W_j(k)=
\operatorname{diag}
\left(
W_j(k),W_j(k+Q),W_j(k+2Q)
\right).
\]

Let \(C_{j,a}\) be the local reader operator on row \(a\). Then the folded reader is

\[
\mathcal C_j=
(F\otimes I)
\operatorname{diag}(C_{j,0},C_{j,1},C_{j,2})
(F^\dagger\otimes I).
\]

The exact finite-dimensional frame-end beat is

\[
\boxed{
\mathcal B(k)=
\mathcal C_2\mathcal W_2(k)
\mathcal C_1\mathcal W_1(k)
\mathcal C_0\mathcal W_0(k).
}
\]

For an intra-frame read, replace the corresponding frame factors by the ordered products of folded hop and coupling matrices.

With a two-component walker and one reader qubit, the fixed-direction joint block is only

\[
3\times2\times2=12
\]

dimensional.

The rotating three-axis variant is generically

\[
27\times2\times2=108
\]

dimensional.

Both are trivial sizes for special-momentum diagonalization.

Check the following:

1. Track the zero-strength corner eigenstates continuously as the read strength increases.
2. Determine whether the origin reference mode remains protected and whether the unwanted partners acquire genuine gaps.
3. Compare the spectra of the direct beat and its three-frame lift.
4. Apply the existing neutrino-row definition separately to frame-conditioned and full-beat quantities.
5. Check whether the proposed scan completes exactly the same joint beat on consecutive beats.

Use the actual reduced-channel gap definition if `KeptLeak.lean` defines mass through a contraction rather than through joint-unitary quasienergy. Joint eigenphases and reduced-channel decay rates are not interchangeable.

**Falsifier:** If the original row ratio reappears only in frame-conditioned weights but not in the relevant physical spectral gaps, the scanline has restored a readout pattern, not a dynamical neutrino mass hierarchy.

---

# 9. What this does and does not establish about the speed problem

The supplied results establish a serious empirical obstruction for the reader prescriptions tested so far.

They do not establish a universal theorem that every local reversible reader gives `LIGHT-FASTER`.

Conversely, opening all seven corner gaps is not enough to guarantee a common limiting speed.

The low-energy speed correction depends on more than the presence of gaps. Depending on the loop definition, relevant ingredients can include:

- the full momentum-dependent propagator;
- residues and interaction vertices;
- the sizes of the near-gaps;
- the remaining beat nodes;
- the relative velocities of the folded species.

In particular, if a contribution behaves schematically like

\[
c\log\frac{\Lambda}{m_{\rm corner}},
\]

then even a strictly positive but tiny corner gap can leave a large correction.

For

\[
m_{\rm corner}=3.6\times10^{-5}
\]

in lattice units and \(\Lambda=1\),

\[
\log\frac1{m_{\rm corner}}\simeq10.23.
\]

It is reasonable to target that near-gap before repeating the loop calculation.

But neither its enlargement nor an improvement in isotropy determines the sign of the final light-versus-electron correction.

There is insufficient information in the supplied geometry to predict that sign for a new reader schedule.

---

# 10. Final assessment

| Proposal | Seven corners | Far near-gap | Family hierarchy | Quark mixing | Neutrino rows |
|---|---|---|---|---|---|
| Pure scanline reordering | No | No | No | No | Relabelling only |
| Fixed axial frame-end scanline | Exact surviving pairing | Not resolved generally | Unequal exposure possible | Not by default | Possible readout changes |
| Uniform sweeping plane | Not guaranteed | Not guaranteed | Equal-exposure obstruction | Not by default | Not guaranteed |
| Rotating period-three physical scanline | Possible | Unknown | Possible with coherent transport | Only if effective symmetry is broken | Possible frame resolution |
| Reflection-symmetric interior read | Must test | Avoids identified first-order cancellation | No new copy mechanism | No new copy mechanism | May change beat rows |
| Interior read plus noncommuting row transport | Possible | Testable | Algebraically possible | Algebraically possible | Testable in lifted operator |

The strongest structural conclusion is conditional but exact:

\[
\boxed{
\begin{gathered}
\text{A reader whose effective family dynamics remain}\\
\text{in the commutant of the three-copy turn cannot}\\
\text{produce physical quark mixing, regardless of scan order.}
\end{gathered}
}
\]

Likewise, a scan which merely averages exposure over all three equivalent classes cannot produce a family hierarchy.

There is no demonstrated universal no-go against a single coherent reader. There **is** a no-go against relying exclusively on the same additive, copy-symmetric effective dynamics.

My recommendation, in order, is:

1. **Test the six-pulse interior read immediately.** The exact \(-1/15\) far-corner cancellation gives a concrete mathematical reason to do so.
2. **Implement a three-sector folded row reader and calculate the effective copy commutators.** Determine whether the spatial row phase and copy translation actually generate a noncommuting algebra in the physical effective operators.
3. **Retain the frame clock through the reader interaction.** Determine whether the neutrino ratio is a spectral quantity or a frame-conditioned response.
4. Only after those checks, evaluate the expensive speed correction.

The answer to the research lead's question is therefore:

**Yes, read by rows if the rows represent physically distinct coherent interaction events. But the essential missing object is not the scanline. It is the transport of the reader's coupling orientation between those events.**

The walk already has substantial internal geometry that is invisible at frame boundaries. The cheapest next experiment is to let the reader see that geometry before adding another independent field, bath, or fitted strength.
