# One walk: the object, its constants, and what they are named

Eric Moore, Independent researcher · 19 December 2026

*Draft for the research lead. Not posted, not registered, no DOI. Archived snapshot: repository
github.com/CIRISAI/CIRISHolon at commit `89bb55b9146e`, the commit the generated appendices name.*

**Abstract.** We define one object: a reversible walk on a grid of cells, built from steps of half a cell, five steps to
a frame and three frames to a beat, with a two-state reader turned by each frame's read and kept across the beat, and
words of five bits under one parity. From the definitions alone 24 links are proved and checked in Lean 4: a top speed
of one cell a frame, a frame that repeats every 32 cells, three copies of every word, thirds that make a whole bit only
on one kept reader, sixteen allowed words with squared charge $16/3$, 36 wells, 4 consistent gauge groups of 132, the
locks $1$, $4$ and $12 + 6\sqrt 3$, the cell and its two portions, the factor 27 and the kept reader's leak. Beside the
chain, the local state of a cell of up to three walkers is proved: on a three-site ring model the kept reader is needed.
At the engine's own cadence two walkers that meet hold a joint that no product holds, and their readers record it
(computed, three runs agreeing).
One link is read on the kernel. Three values are ruled. Twelve physical readings name these objects as light's speed,
electric charge, antimatter, one generation, the price's coefficient, the three families, the neutrino masses, the
nodes, the unified coupling, the forced reader, the lepton doublet and light's band. Five legs of the record are proved
and identified today, on top speed, one generation and antimatter's step order. SO(10) is checked: the sixteen is the
known code, the charges leave 2,592 matchings, and the parity is the frame's cosine sign. The nodes reading is proved: the 36 are exactly the beat's nodes. Every other
reading is open, each with its test and its owner task. The walk predicts: the ratio of the two neutrino mass gaps is $33.3610$ with no
input, frozen before the measurement that decides it; the ordering is normal; the proton is stable at tree level; no
primordial B-modes are seen; charge off the thirds is carried only in motion; $w = -1$. Eighteen predictions are open and
twelve are compared with a measurement. The last section tells, in the record's words, what the universe is and why;
what each word meant before and what it names here is Appendix W.

**How to read this paper.** Every definition and result is numbered by section: Definition 1.1, Theorem 2.6,
Proposition 4.13, Computation C.3 for a run, Ruling 2.33 for a value the research lead ruled, Identification 3.5 for a
physical reading, Prediction 5.1. A mark follows each number: ✓ proved and checked in Lean 4 (on a definition: stated in
Lean and checked), ◇ computed, ○ open, with the test that decides it, △ proved on paper, its formal check owed, ⚑ ruled
by
the research lead. A definition with no mark is not formalised. The body states the mathematics in ordinary notation and names no file and no formal declaration. Four
appendices, generated from the repository, carry the rest: Appendix F gives each checked result's formal declarations,
module, status and axioms; Appendix C each computation's frozen stake, freeze commit, instrument, results file and
digests; Appendix P each frozen stake the paper cites, with its freeze commit and whether it is read; Appendix D the
results each result uses; Appendix W gives the words. The generated appendices' first line names the repository commit they were generated at; that commit is
the archived snapshot this paper cites. "Proof: formally verified (F.n)" sends the reader to row F.n.

## 1. Define: the object

The definitions of this section are the fields of one structure, the object; each field is fixed by its defining law,
and the walk is the only object that meets them.

**Definition 1.1 (Grid).** ✓ A *site* is a point $x \in \mathbb Z^3$, one integer per direction of space, counted in
half-cells. A *cell* has side two half-cells. A site with no odd coordinate is a corner of a cell; one, two or three odd
coordinates make it an edge middle, a face middle or the body centre. We write $\operatorname{odd}(x)$ for the number
of odd coordinates.
<!-- {#def:1.1} lean: StraightLine.Site, StraightLine.Axis, CubeWalk.oddCount, WalkObject.odd_eq, WalkObject.unique -->

**Definition 1.2 (Spin rule).** ✓ Let $V$ be an abelian group. A *spin rule* on $V$ is, for each direction $a$, a pair
of additive maps $U_a, D_a : V \to V$ with $U_a^2 = U_a$, $D_a^2 = D_a$, $U_a D_a = D_a U_a = 0$ and $U_a + D_a =
\mathrm{id}$: on each direction every value splits into a part that rides forward and a part that rides back.
<!-- {#def:1.2} lean: StraightLine.Spin, WalkObject.step_eq -->

**Definition 1.3 (Step).** ✓ For a field $\psi : \mathbb Z^3 \to V$, the step along direction $a$ by $n$ half-cells is
$$(H_a^n \psi)(x) = U_a\,\psi(x - n e_a) + D_a\,\psi(x + n e_a).$$
<!-- {#def:1.3} lean: StraightLine.hop, StraightLine.move, WalkObject.step_eq -->

The step is that of the split-step quantum walk (Aharonov, Davidovich and Zagury 1993; Meyer 1996). The step as the spin
projector along it is Foster and Jacobson's (2016), and a history as a path sum with a factor a turn is Feynman's
checkerboard (Feynman and Hibbs 1965): convergent findings.

**Proposition 1.4 (Steps add).** ✓ $H_a^n H_a^m = H_a^{m+n}$ and $H_a^0 = \mathrm{id}$.
<!-- {#prop:1.4} lean: StraightLine.hop_hop, StraightLine.hop_zero, WalkObject.steps_add; uses: def:1.3 -->

*Proof.* Expand $H_a^n H_a^m \psi$ into four terms. The cross terms carry $U_a D_a$ or $D_a U_a$ and vanish; the others
carry $U_a^2 = U_a$ and $D_a^2 = D_a$ and shift by $m + n$. For $n = 0$ the two parts sum to $\psi$. ∎

**Definition 1.5 (Frame).** ✓ Frame $0$ is the five steps along directions $a, b, c, b, a$ of sizes $1, 1, 2, 1, 1$
half-cells: $F_0 = H_a^1 H_b^1 H_c^2 H_b^1 H_a^1$ (as a list, applied left to right). Frame $r$ is frame $0$ with the
directions turned $r$ places, $a \to b \to c \to a$. The mirror order is Fillion-Gourdeau, MacLean and Laflamme's
(2017); the
splitting is Strang's (1968).
An update obeys *the one rule* when it moves no value more than one cell, two half-cells, along any direction. A frame
gives each direction two half-cells of steps, one cell; everything moves by these steps.
<!-- {#def:1.5} lean: StraightLine.frame, StraightLine.turn, OneRule.OneRule, WalkObject.frame_eq -->

**Definition 1.6 (Beat).** ✓ The beat is $B = F_0 F_1 F_2$, three frames with the directions turned one place each frame.
The forward piece's site after the first $n$ of its steps is $p(n)$, and its kind of place is $\operatorname{odd}(p(n))$.
<!-- {#def:1.6} lean: StraightLine.beat, CubeWalk.pos, WalkObject.beat_eq, WalkObject.beat_turned, WalkObject.fifteen_hops -->

**Definition 1.7 (Read and reader).** ✓ A frame is a travel and a read. The *reader* is a two-state record in
$\mathbb C^2$. A read of angle $\theta$ on a branch of eigenvalue $a = \pm 1$ leaves it at
$$r_a(\theta) = (\cos\theta,\; -i a \sin\theta),$$
and a further read of angle $\theta$ acts by
$T_a(\theta) = \begin{pmatrix} \cos\theta & -ia\sin\theta \\ -ia\sin\theta & \cos\theta \end{pmatrix}$. Two branches
are told apart by the overlap $\langle u, v \rangle = \sum_i \bar u_i v_i$ of their records.
<!-- {#def:1.7} lean: ReadWidth.record, ReadStack.turnBy, ReadWidth.overlap, WalkObject.record_eq, WalkObject.turn_eq -->

The read is the phase-damping channel (Nielsen and Chuang 2000), a convergent finding.

**Proposition 1.8 (Reads stack).** ✓ For $a^2 = 1$, $T_a(\theta)\, r_a(\theta') = r_a(\theta + \theta')$, and
$\langle r_1(\theta), r_{-1}(\theta) \rangle = \cos 2\theta$.
<!-- {#prop:1.8} lean: ReadStack.turn_step, ReadWidth.record_overlap, WalkObject.reads_stack; uses: def:1.7 -->

*Proof.* The first is the angle-addition formulas with $a^2 = 1$. For the second,
$\langle r_1, r_{-1} \rangle = \cos^2\theta + \overline{(-i\sin\theta)}(i \sin\theta) = \cos^2\theta - \sin^2\theta$. ∎

**Definition 1.9 (Kept and fresh reader).** ✓ On a cell of $N$ walkers, one frame is the travel on the walkers' modes
and then each occupant's read on its own reader; the beat is three frames. The *kept* reader starts in one state, is
carried through the whole beat, and is traced out only at its end. The *fresh* reader is a new reader each frame,
traced out after each frame. The *retained view* is the state of the walkers with every reader traced out. The *site*
reader is shared by the occupants of a site. The read operator comes in three classes: on the spin, on the walk at one
place, and on the walk at every place.
<!-- {#def:1.9} lean: LocalState.frameW, LocalState.readOne, LocalState.frameRead, LocalState.beat, LocalState.keptW, LocalState.freshBeatW, LocalState.traceW, LocalState.keptS, LocalState.freshBeatS, LocalState.AClass, LocalState.classA -->

The fresh reader is the collision model of Rau (1963) and of Scarani, Ziman, Štelmachovič, Gisin and Bužek (2002), a
convergent finding.

**Definition 1.10 (The engine's reader).** ✓ The engine's reader is one reader kept across the beat and turned after
every one of the beat's fifteen steps by $\pi/60$: the read $\exp(-i\theta\,(A \otimes \sigma_x))$, with $A$ the spin
along colour's axis $(1,1,1)/\sqrt 3$, acting on the walker's own reader bit, after each step in time order. On a spin of
eigenvalue $a$ it acts on the reader as $T_a(\theta)$ of Definition 1.7, and two reads are one read of the summed angle:
a third of the quarter turn a frame, one whole bit a beat. The third class of Definition 1.9 matches it in generator,
placement and total turn and takes $\pi/12$ once a frame; the cadence is task A9b's. That the walk's reader is this one
is ruled and banked until HAND-9 reads (Identification 3.10).
<!-- {#def:1.10} lean: HandNineReader.theHops_beat, HandNineReader.read_add, HandNineReader.reads_fifteen, HandNineReader.read_branch; source: STEELMAN.md; uses: def:1.9, def:1.7 -->

The read with its reader traced out is Kraus's operator-sum form (1983), and the reader is Stinespring's dilation
(1955): a convergent finding.

**Definition 1.11 (Words).** ✓ A word is $w = (s_1, s_2, s_3, w_1, w_2) \in \{\pm 1\}^5$. The three step signs say which
of the beat's three steps come before the read; $w_1, w_2$ say which beat. The step count $m(w)$ is the number of frames
before the read, the number of $s_i$ equal to $+1$: a read after $m$ frames sits at step $5m$ of the beat, and for every
word and every momentum that turns, the one $m \le 3$ at which the word's charge is the closed group's share at the read
is $m(w)$. The count $3 - m(w)$ is the number of frames after the read.
<!-- {#def:1.11} lean: StraightLine.Word, StraightLine.sg, StraightLine.stepCount, WalkObject.stepCount_eq, ReadTime.step_count_is_read_time, ReadTime.record_j_after_read, ReadTime.readPlace_frames -->

**Definition 1.12 (The one parity and the charges).** ✓ A word is *allowed* when $s_1 s_2 s_3 w_1 w_2 = 1$, an even
number of minus signs. On a word,
$$6Q = 3w_1 + (s_1 + s_2 + s_3), \qquad 4T_3 = w_1 - w_2, \qquad 12Y = 3w_1 + 3w_2 + 2(s_1 + s_2 + s_3).$$
The charge is that of Baez and Huerta's code (2010) with each colour bit complemented.
<!-- {#def:1.12} lean: StraightLine.Allowed, StraightLine.charge6, StraightLine.isospin4, StraightLine.hyper12, WalkObject.allowed_eq, WalkObject.sixteen -->

**Definition 1.13 (Corners).** ✓ A corner of the walk's zone puts each momentum at $0$ or $\pi$ by one bit:
$k(b) \in \{0, \pi\}^3$ for $b \in \{0,1\}^3$. The frame's cosine product is $c(k) = \cos k_1 \cos k_2 \cos k_3$.
<!-- {#def:1.13} lean: Forced.corner, StraightLine.frameCos -->

## 2. Derive: the constants and the dynamics

### 2.1 Proved, with no input

The 24 links below hold with no hypothesis. Theorem 2.25 is their conjunction.

**Theorem 2.1 (Top speed).** ✓ For every abelian group $V$ and every spin rule on it, each frame moves no value more than
two half-cells, one cell, along any direction; $n$ frames move it no more than $n$ cells; and the mover, the rule with
everything riding forward, moves exactly one cell a frame: $(F_r \psi)(x) = \psi(x - (2,2,2))$, two half-cells along each
direction. Every frame obeys the one rule, and no smaller reach holds for every spin rule. The top speed is one
cell a frame.
<!-- {#thm:2.1} lean: StraightLine.step1_one_cell_per_frame, OneRule.frame_oneRule, OneRule.oneRule_sharp, OneRule.step1_iff_oneRule; uses: def:1.5, prop:1.4 -->

*Proof sketch.* A step of size $n$ reaches $n$ half-cells, reaches add under composition, and a frame spends $1 + 1 = 2$
half-cells on each direction ($a$ and $b$ twice at size 1, $c$ once at size 2). For the mover only the forward parts act
and the shifts add exactly. ∎

The walk of this frame is Cedzich, Joye, Werner and Werner's (2025), with its band and its bound (Theorem 2.5): a
convergent finding.

**Theorem 2.2 (A frame crosses its cell).** ✓ Over one frame the forward piece passes corner, edge middle, face middle,
body centre, face middle, edge middle, corner: $\operatorname{odd}(p(n)) = 0, 1, 2, 3, 2, 1, 0$ along the frame, and it
ends one cell away along each direction.
<!-- {#thm:2.2} lean: CubeWalk.frame_in_cell; uses: def:1.6, def:1.1 -->

*Proof.* A finite computation on the five steps. ∎

The path is the cube's characteristic simplex, its orthoscheme (Coxeter 1948), and its image through the centre: a
convergent finding.

**Theorem 2.3 (Three frames, one beat).** ✓ The beat is fifteen steps. Turning the directions one place carries $F_r$
to $F_{r+1}$ and the beat to itself with its first frame moved to the end. On the beat each direction gets four unit
steps and one double step: the three directions are alike.
<!-- {#thm:2.3} lean: StraightLine.step2_three_frames_one_beat, StraightLine.beat_axes_alike, StraightLine.beat_length; uses: def:1.6 -->

*Proof.* A finite check on the list of fifteen steps. ∎

Turning the sweep order from step to step is standard in split schemes (Strang 1968; Ryu, Jones and Frank 1995), and the
turned frames are Asbóth and Obuse's time frames (2013): a convergent finding.

**Theorem 2.4 (Three copies).** ✓ For a turn family whose angles add and whose frame repeats every 32 along each axis,
the frame at momenta $(q_1 + 32j,\, q_2 + 32j,\, q_3 + 32j)$ equals the frame at $(q_1, q_2, q_3)$ for $j = 0, 1, 2$. A
step of three cells therefore gives three copies of every word.
<!-- {#thm:2.4} lean: ForcedThree.three_copies -->

*Proof.* Each factor of the frame is periodic with period 32 in its momentum; shift each by $32j$. ∎

**Theorem 2.5 (Speed bound).** ✓ On the dispersion $\cos\omega = c_1 c_2 c_3$, $c_i = \cos k_i$, $s_i = \sin k_i$,
wherever $c_1^2 c_2^2 c_3^2 \neq 1$,
$$|\nabla \omega|^2 = \frac{(s_1 c_2 c_3)^2 + (c_1 s_2 c_3)^2 + (c_1 c_2 s_3)^2}{1 - (c_1 c_2 c_3)^2} \le 1.$$
The group speed is at most one in every direction.
<!-- {#thm:2.5} lean: OffsetWalk.speed_bound -->

Proof: formally verified (F.18).

Convergent finding: this dispersion and its bound of one are Cedzich, Joye, Werner and Werner's (2025), their Section
5.4, up to exchanging two axes, reversing the momentum and a fixed half-turn of the spin.

**Theorem 2.6 (Thirds make the whole only on one kept reader).** ✓ A quarter turn of the reader writes one bit:
$\langle r_1(\pi/4), r_{-1}(\pi/4) \rangle = 0$. Three turns of $\pi/12$ are the quarter turn, on one kept reader. On a
fresh reader each frame, three thirds leave $\cos^3(\pi/6) = 3\sqrt 3/8 \neq 0$, and $(2/3)^3 = 8/27$ unwritten. On the
engine's reader, read at every step: fifteen turns of $\pi/60$ on one kept reader leave the branches' records at
$r_{\pm1}(\pi/4)$, overlap $0$, one bit whole at the beat's end; a fresh reader after each step leaves the joint records
overlapping by $\cos^{15}(\pi/30) > 0$, and the bit is not whole.
<!-- {#thm:2.6} lean: ReadWidth.quarter_turn, ReadStack.kept_three_thirds, ReadStack.fresh_three_thirds, ReadStack.fresh_two, HandNineReader.kept_fifteen, HandNineReader.fresh_fifteen, HandNineReader.overlapN_eq; uses: prop:1.8, def:1.10 -->

*Proof.* By Proposition 1.8 the overlap after a turn $\theta$ is $\cos 2\theta$, and the kept reader stacks angles:
$\cos(2 \cdot 3 \cdot \pi/12) = \cos(\pi/2) = 0$. A fresh reader is traced after each frame, so the overlaps multiply:
$\cos^3(2 \cdot \pi/12) = (\sqrt 3/2)^3$. Every step: $15 \cdot \pi/60 = \pi/4$ on the kept reader, and
$\cos^{15}(2 \cdot \pi/60)$ on fresh ones. ∎

**Theorem 2.7 (Thirds).** ✓ Let $\Phi(k)$ be the beat's total turn at momentum $k$, $\operatorname{sh}(k, p)$ the share of
it completed after $p$ of the fifteen steps, and $\sigma$ the cyclic turn of the axes. Wherever $\Phi(k) \neq 0$, a closed
group of three read together holds $0, 1/3, 2/3, 1$ of the beat after $0, 5, 10, 15$ steps, and
$\operatorname{sh}(k,5) + \operatorname{sh}(\sigma k, 5) + \operatorname{sh}(\sigma^2 k, 5) = 1$.
<!-- {#thm:2.7} lean: StraightLine.step3_thirds; uses: thm:2.3 -->

*Proof sketch.* Turning the axes carries each frame to the next, so $\Phi(\sigma k) = \Phi(k)$, and the turns the three
momenta $k, \sigma k, \sigma^2 k$ take in their first frame are the turns $k$ takes in its three frames. Their sum is
$\Phi(k)$; divide by $\Phi(k) \neq 0$. The orbit's shares after $5, 10, 15$ steps follow the same way. ∎

Charge as a count over three, with colour the place of the odd one, is Harari's and Shupe's (1979), and Furey's $N/3$
spectrum (2015): a convergent finding. Here the three parts are the beat's three frames.

**Theorem 2.8 (The kept reader's leak).** ✓ For a unit vector $n \in \mathbb R^3$ and $x \in \mathbb R^3$,
$|x|^2 - (n \cdot x)^2 = 0$ if and only if $x = (n \cdot x)\, n$: the leak is zero exactly when the turned steps lie
along the read's axis.
<!-- {#thm:2.8} lean: KeptLeak.leak_zero_iff -->

*Proof.* $|x - (n\cdot x) n|^2 = |x|^2 - (n \cdot x)^2$ for $|n| = 1$. ∎

**Theorem 2.9 (Antimatter's order).** ✓ With $R_\theta$ the read on the colour axis and $T$ the travel, the walk's CPT map
sends $(R_\theta T)^{-1}$ to $T R_\theta$: it turns "travel then read" into "read then travel".
<!-- {#thm:2.9} lean: WalkCPT.antiparticle_frame_walk -->

Proof: formally verified (F.22). Since $(R_\theta T)^{-1}$ is the frame run backward, the theorem says the frame read
first is the CPT image of the frame run backward. Its reading, antimatter as matter run backward in time with the order
of read and travel as time's direction, is Identification 3.3.

**Theorem 2.10 (The corners are still).** ✓ At each corner momentum $k(b)$ the frame acts as a sign $\pm 1$ with no turn.
The eight corners of the zone are the frame's still points.
<!-- {#thm:2.10} lean: NuWeakRead.corner_frame; uses: def:1.13 -->

Proof: formally verified (F.23).

The eight corners and their seven doublers are Nielsen and Ninomiya's count (1981; Karsten and Smit 1981), a convergent
finding in form.

**Theorem 2.11 (Sixteen).** ✓ Exactly 16 of the 32 words are allowed. For each value of $w_1$ the allowed words number
$1, 3, 3, 1$ by step count $m = 0, 1, 2, 3$. Over the allowed words $\sum 6Q = 0$, $\sum 12Y = 0$, $\sum (12Y)^3 = 0$,
$\sum_{T_3 \neq 0} 12Y = 0$, and every other anomaly sum is zero.
<!-- {#thm:2.11} lean: StraightLine.step6_sixteen; uses: def:1.12, def:1.11 -->

*Proof.* Enumeration of the 32 words. ∎

The five signs are Mohapatra and Sakita's (1980) and Wilczek and Zee's (1982), the five-bit code is Baez and Huerta's
(2010), and the anomaly conditions fixing the sixteen's hypercharges are Geng and Marshak's (1989) and Minahan, Ramond
and Warner's (1990): convergent findings.

**Theorem 2.12 (Squared charge).** ✓ $\sum_{\text{allowed}} (6Q)^2 = 192$, so the sixteen carry $\sum Q^2 = 192/36 =
16/3$.
<!-- {#thm:2.12} lean: Forced.squared_charge, Forced.dark_ratio_and_neutron; uses: def:1.12 -->

*Proof.* Enumeration. ∎

This trace with $\operatorname{tr} T_3^2 = 2$ gives $\sin^2\theta_W = 3/8$ (Georgi, Quinn and Weinberg 1974), a
convergent finding.

**Theorem 2.13 (Thirty-six wells).** ✓ The beat's nodes, the momenta where the beat is $\pm1$, fall in ten orbits of
sizes $1, 6, 6, 3, 3, 1, 4, 4, 4, 4$: 36 distinct momenta of the zone, at each of which the beat's half-trace is the
orbit's sign, $+1$ at 14 and $-1$ at 22, and there is no other node in the zone: the beat has exactly 36 nodes.
They are the beat's 36 wells.
<!-- {#thm:2.13} lean: ConeCount.count_36, BeatNodes.orbit_sizes, BeatNodes.nodes_36, BeatNodes.nodes_are_nodes, BeatNodes.signs_14_22, BeatNodes.count_36_is_nodes, BeatNodesComplete.nodes_iff, BeatNodesComplete.nodes_complete -->

*Proof.* The half-trace at each listed momentum is computed from the beat's half-trace formula; the sizes and the sum
are counts. For completeness, the three frames' real parts are all $c_1c_2c_3$; a beat equal to $\pm1$ forces three
polynomial equations in the cosines, which have finitely many solutions on $[-1,1]^3$ (8 at $+1$, 10 at $-1$), and the
half-trace excludes every sign choice outside the 36. ∎

**Theorem 2.14 (The gauge group).** ✓ Of 132 candidate groups and representations, exactly 4 are consistent: SO(10) on
the $16$ and its conjugate, $E_6$ on the $27$ and its conjugate. Each holds a generation.
The 132 are exactly the irreducible representations of dimension 2 to 32 of the thirty compact simple Lie algebras of
rank at most 8, each listed once.
<!-- {#thm:2.14} lean: EndToEndGroup.link_gauge_group, GaugeCandidates.link_14_candidates, GaugeCandidates.candidates_exactly, GaugeCandidates.candidates_nodup -->

Proof: formally verified (F.27).

That SO(10) and $E_6$ are the anomaly-free groups with complex representations holding a generation is Georgi and
Glashow's (1972), Georgi's (1975), Fritzsch and Minkowski's (1975) and Gürsey, Ramond and Sikivie's (1976); the search
returns them, a convergent finding.

**Theorem 2.15 (The price's coefficient).** ✓ The seven corners' exact weight is $-4 + 4/9 = -32/9$; with $3/2$ it gives
$\tfrac32 \cdot \tfrac{32}{9} = \tfrac{16}{3}$ and $\tfrac{16/3}{24\pi^2} = \tfrac{2}{9\pi^2}$; and
$$\frac{2}{9\pi^2}\ln 3 - \frac{1}{24\pi^2} = \frac{16\ln 3 - 3}{72\pi^2}.$$
<!-- {#thm:2.15} lean: KeptLeak.kept_W_one, EndToEndShort.coefficient, EndToEndShort.price_form -->

*Proof.* Arithmetic over $\mathbb Q(\pi, \ln 3)$. ∎

**Theorem 2.16 (The locks).** ✓ The rule $m(v) = 4/(1 - v)^2$ gives $1$, $4$ and $12 + 6\sqrt 3$ at its three points,
and the gap ratio $\big((12 + 6\sqrt 3)^2 - 1\big)/15$ lies strictly between $33.36$ and $33.362$.
<!-- {#thm:2.16} lean: Locks.ruleMass, Locks.rule_lightest, Locks.rule_second, Locks.rule_third, Locks.gapRatio_bounds -->

*Proof.* Evaluation, and interval bounds on $\sqrt 3$. ∎

**Theorem 2.17 (The cell and its two portions).** ✓ A cell of width $w(k) = 2\sqrt k$ Planck lengths holds $k$ nats,
$w(k)^2/4 = k$; a cell two wide holds one, and only that width does: $l^2/4 = 1 \iff l = 2$ for $l > 0$. For $l, G > 0$,
$\frac{3}{8\pi G l^2} \cdot \frac{4\pi l^3}{3} = \frac{1}{2\pi l} \cdot \frac{\pi l^2}{G}$. A carried core and a closed
portion read together are closed.
<!-- {#thm:2.17} lean: StraightLine.step11_cell_and_two_portions -->

*Proof.* The first three are algebra. For the last, let $T$ be the beat: $s$ held means $s \circ T = s$, and $o$ closed
means $o \circ T = h \circ o$ for some $h$; then $(s, o) \circ T = (\mathrm{id} \times h) \circ (s, o)$. ∎

The area quantum $4\ln k$ with $k$ whole is Bekenstein and Mukhanov's (1995), its one-bit case 't Hooft's (1993), and
the horizon's energy as temperature times entropy is Cai and Kim's route (2005): convergent findings.

**Theorem 2.18 (Relational closure).** ✓ (A1) A discarded state that returns to view witnesses that the one-body
projection is not closed: $P T Q \neq 0$. (A2) The cyclic hull of the retained space is the least invariant extension,
and on a finite dimension with injective evolution it is reversible. (A3) Projected links between neighbouring closed
subspaces transform covariantly, with covariant polar factor. (A4) On the external one-body idealisation any
frame-boundary schedule stays in one class, stationary mixing requires distinct word reductions, and rank-one and
heavy-doublet forms give zero three-family CP.
<!-- {#thm:2.18} lean: RelationalEndToEnd.relational_closure_witness, RelationalEndToEnd.cyclic_invariant, RelationalEndToEnd.cyclic_minimal, RelationalEndToEnd.cyclic_reversible, RelationalEndToEnd.polar_link_covariant, RelationalEndToEnd.frame_boundary_schedule_one_class, RelationalEndToEnd.stationary_mixing_requires_distinct_reductions, RelationalEndToEnd.rank_one_no_CP, RelationalEndToEnd.heavyDoublet_comm_det -->

Proof: formally verified (F.31).

The commutator criterion for CP is Jarlskog's (1985); the projection methods are exact lumpability (Kemeny and Snell
1960) and the projection of Zwanzig (1960) and Mori (1965); a cyclic generation symmetry giving no mixing is Low and
Volkas's (2003), a convergent finding.

**Theorem 2.19 (Interior strata).** ✓ In every frame, steps 1 and 4 sit at sites with one odd coordinate and steps 2 and
3 at sites with two: edge middles and face middles.
<!-- {#thm:2.19} lean: RelationalEndToEnd.interior_strata; uses: thm:2.2 -->

*Proof.* A finite computation of $\operatorname{odd}(p(5r + i))$. ∎

**Theorem 2.20 (A kick proportional to the mode is a turn).** ✓ For a turn family whose angles add, the frame at
momenta $(m_1 k_1, m_2 k_2, m_3 k_3)$ equals the frame at $(k_1, k_2, k_3)$ driven by whole steps $(m_1, m_2, m_3)$.
<!-- {#thm:2.20} lean: ForcedThree.kick_proportional_is_turn -->

*Proof.* Angles that add turn $m$ steps of angle $\theta$ into one of angle $m\theta$, factor by factor. ∎

**Theorem 2.21 (The factor 27).** ✓ For $B > 0$ and $x, D \neq 0$,
$\frac{f}{3B}\cdot\frac{x}{D} = \frac{9}{B}\cdot\frac{x}{D}$ if and only if $f = 27$.
<!-- {#thm:2.21} lean: OneSpeed.exchange_forces_27 -->

*Proof.* Cancel the nonzero factor $x/(BD)$: $f/3 = 9$. ∎

**Theorem 2.22 (The light families' turn is not the hand).** ✓ Let three measured numbers be named premises: $\nu =
0.5129$, the place's move rate (PLACE-MOVE-1); $c_t = 1.88\times10^{-4}$, the turn charm over top asks; $X_0 =
0.0213699295377$, the electron's one-loop price on the first-order carrier (HAND-5). For any reals with these values, the
following holds; at the measured values it reads: write $\epsilon_{\text{rip}} = 0.5129/(2t)$ for the strength the ripples
ask at frame $t$, and $x_0 = \tfrac{3}{16} \cdot 0.0213699295377$. Then
$21 \cdot 1.88\times10^{-4} < x_0 < 22 \cdot 1.88 \times 10^{-4}$; for every $t > 21{,}330$,
$\epsilon_{\text{rip}} < 1.21 \times 10^{-5}$ and $15 \cdot 1.21 \times 10^{-5} < 1.88 \times 10^{-4}$, so no strength at
most $\epsilon_{\text{rip}}$ equals $1.88 \times 10^{-4}$: one strength cannot serve both the ripples and charm over top.
<!-- {#thm:2.22} lean: HandTwoRowsPremised.hand_two_rows_of_measured, HandTwoRowsPremised.hand_two_rows_recovered, EndToEnd.hand_two_rows -->

*Proof.* Numerical inequalities between the premises' values; the bound $1.21 \times 10^{-5}$ and the frames $21{,}330$
are derived windows, not measured inputs. ∎

**Theorem 2.23 (The compounded leak).** ✓ For every strength $\lambda \in (0, 1]$, the read's compounded leak
$K_\lambda(k)$ is zero if and only if $\cos k_a = 1$ for each $a$: at the origin and nowhere else.
<!-- {#thm:2.23} lean: CompoundKeep.Kb_zero_iff -->

Proof: formally verified (F.36).

The product of survival weights is Misra and Sudarshan's (1977), and a mass term zero at the zone's origin alone is
Wilson's (1974): a convergent finding in form.

**Theorem 2.24 (A longitudinal link keeps the spectrum).** ✓ For $g$ with no zero entry, let $D_g = \operatorname{diag}(g)$
and $\tilde M = D_g M D_g^{-1}$. Then $\det(z - \tilde W \tilde R) = \det(z - W R)$ for all $z$.
<!-- {#thm:2.24} lean: LinkRead.spectrum_kept, LinkRead.dress -->

*Proof.* $\tilde W \tilde R = D_g (W R) D_g^{-1}$, and similar matrices have one characteristic polynomial. ∎

**Theorem 2.25 (The core).** ✓ Theorems 2.1 to 2.24 hold together with no hypothesis: 37 conjuncts on 24 links. Its proof
uses only the terms of the earlier chain or projections of the named theorems above, and it gives the earlier chain's
statement word for word.
<!-- {#thm:2.25} lean: ShortChain2.chain_core, ShortChain2.CoreProp, ShortChain2.short_chain_of_2, EndToEndShort.short_chain; uses: thm:2.1, thm:2.2, thm:2.3, thm:2.4, thm:2.5, thm:2.6, thm:2.7, thm:2.8, thm:2.9, thm:2.10, thm:2.11, thm:2.12, thm:2.13, thm:2.14, thm:2.15, thm:2.16, thm:2.17, thm:2.18, thm:2.19, thm:2.20, thm:2.21, thm:2.22, thm:2.23, thm:2.24 -->

Taken out of the core as restatements, and cited once in the passage to the earlier chain: the three turns' overlap,
$p(15) = 6$, the bare count of sixteen, and the squared charge on the hand table.

**What each theorem states, and no more.** The record lists twelve places where a link's sentence reads more than its
theorem. Seven bear on the constants above. Theorem 2.5 is the bound for the dispersion $\cos\omega = c_1 c_2 c_3$; that
this is the $1, 2, 3, 2, 1$ frame's dispersion is the spine's step 7. Theorem 2.6's fresh-reader values are arithmetic;
that they are the fresh reader's overlaps is a separate lemma, cited in its marker. Theorem 2.14's 132 are now a
definition: the list is exactly the searched set. Theorem 2.11's "of 32" is the definition of a
word, five bits. Theorem 2.21 is an algebraic equivalence; which side holds is the claim's reading. Theorem 2.22 takes its
three measured numbers, $0.5129$, $1.88 \times 10^{-4}$ and $0.0213699295377$, as named premises. Theorem 2.13 proves the 36
listed momenta are nodes and that there are no others.

### 2.2 The local state

**Proposition 2.26 (Counting a cell).** ✓ A cell holds a set of up to three walkers. Its statistics, labelled, fermionic
or bosonic, are defined and counted; under exclusion the count is $\binom{|C|}{N}$, zero for $N > |C|$. The cells of
several words, $[1,1]$, $[2,1]$ and $[1,1,1]$, are typed state spaces of the counted sizes, and their exchange-sign
sectors have the multiset or exclusion ranks.
<!-- {#prop:2.26} lean: LocalState.CellIdx, LocalState.card_cell_oneWord, LocalState.IndexRule, LocalState.card_labelled, LocalState.card_multiset, LocalState.card_exclusion, LocalStateWords.card_words, LocalStateWords.table_words_typed, LocalStateWords.table_words_sector -->

*Proof.* Labelled states are functions, bosonic states multisets, fermionic states subsets of size $N$. ∎

**Theorem 2.27 (The kept reader is needed).** ✓ At each of the three classes of read operator, on the walk's cell with
the walk's travel, at $N = 1, 2, 3$, the kept beat leaves the retained view different from the fresh channel. The same
holds for site readers.
<!-- {#thm:2.27} lean: LocalState.walker_kept_not_divisible_walk, LocalState.site_kept_not_divisible_walk; uses: def:1.9 -->

Proof: formally verified (F.40); one witness for each statement.

The fresh channel is divisible in the sense of Rivas, Huelga and Plenio (2010); the kept beat is not.

**Theorem 2.28 (Shared readers).** ✓ Readers shared at a site leave the set in a state private readers do not.
<!-- {#thm:2.28} lean: LocalState.site_walk_not_lone; uses: def:1.9 -->

Proof: formally verified (F.41).

**Theorem 2.29 (Three see what pairs do not).** ✓ At each class of read operator and in each sector, three occupants of a
cell have two states, positive and of trace one, whose marginals on every pair are equal and whose readers, kept across
the beat, hold different records. The same holds for site readers. For the read on the spin and on the walk at one place,
the two states are the even and the odd parity mixtures of the three occupants' bits: they differ only in the parity of
all three. For the read on the walk at every place, they are the two GHZ-like states $|f\rangle \pm |h\rangle$, which
differ only in the sign of their three-body coherence.
<!-- {#thm:2.29} lean: LocalState.walker_joint_triple_sees, LocalState.site_joint_triple_sees, LocalState.JointSeesW, LocalState.rhoPar, LocalState.rhoJ5; uses: def:1.9; convergent: CIRISOntology:Core.Third.pairwise_blind_to_parity, CIRISOntology:Core.Third.third_sees_parity -->

Proof: formally verified (F.42). Its simplest case is the three-coin state: two fair coins and a third set to their
parity, where every pair is independent and all three together follow the rule. That case is machine-checked in
CIRISOntology, a convergent finding; Peirce placed such pattern, his Thirdness, beyond any pairwise account. At the
third class the pair is of Greenberger, Horne and Zeilinger's form (1989), the family Linden, Popescu and Wootters
(2002) found not fixed by its two-party marginals.

**Proposition 2.30 (The per-walker beat).** ✓ For every travel, the per-walker beat is the lone walker's, repeated.
<!-- {#prop:2.30} lean: LocalState.walker_walk_is_lone; uses: def:1.9 -->

Proof: formally verified (F.43).

**Computation C.1 (The local state, A9a).** ◇ All 31 owed statements are proved as stated, every gate green and every
plant convicted. These are existence statements at $\pi/12$ on a three-site ring model, each with one witness; nothing is
measured on the engine.
<!-- {#comp:C.1} run: conformance/unify/A9A_LOCAL_STATE_RESULTS.md; uses: thm:2.27, thm:2.28, thm:2.29, prop:2.30, prop:2.26 -->

**Theorem 2.31 (The corrected minus sector).** ✓ The independent read found a staked reason contradicted per walker at
$N = 2$ in the minus sector: on the coherence the kept reader gives $0$ and the fresh reader $-27/128$. The corrected
statements are proved, at $N = 2$, at $N = 3$, and for every $N \le 3$, with the sizes at which $N = 2$ separates. No
rule's answer changed.
<!-- {#thm:2.31} lean: LocalState.walker_kept_not_divisible_minus_two, LocalState.walker_kept_not_divisible_minus_three, LocalState.walker_kept_not_divisible_le, LocalState.walker_minus_two_fine_sizes; uses: thm:2.27 -->

Proof: formally verified (F.44).

### 2.3 Read

**Computation C.2 (The third pattern takes with the read).** ◇ One link is read on the kernel. At a frame's third of the
bit the walk takes the third pattern that moves with the read: NU-DOSE-1 amendment 8 gives
$\Delta_3 = -1.5537 \times 10^{-6}$ and $-5.5790 \times 10^{-6}$ against bars near $10^{-13}$. The chain carries these rows
as measured; no theorem grounds them beyond the carried rows.
<!-- {#comp:C.2} run: conformance/unify/NU_DOSE1_RESULTS_A8.md; stake: conformance/unify/NU_DOSE1_STAKE.md; lean: ShortChain2.chain_measured, NuThirdRead.takes_with; uses: thm:2.6 -->

**Computation C.3 (The price).** ◇ An interacting particle on the beat slows by $0.0205139$ per unit of coupling, alike
on the three directions to seven figures. It enters no conjunct of the chain; its closed form is decided by PRICE-FORM-2
(Prediction 5.15).
<!-- {#comp:C.3} source: conformance/unify/LORENTZ3C_ROUTE_R.md, conformance/unify/END_TO_END_SHORT_2.md; uses: thm:2.15 -->

The problem, a lattice with interactions slowing a particle against light by an amount that does not shrink with the
cell, is Collins, Perez, Sudarsky, Urrutia and Vucetich's (2004); the value on this walk is a new evaluation.

### 2.4 Ruled

Three values are ruled by the research lead; the chain takes them as fields of one structure of rulings, and the other
nine fields of that structure enter none of the three.

**Ruling 2.32 (The share of one act).** ⚑ $4\pi/g^2 = 8\pi$. Holonomics, ruled 2026-12-13: a record is written whole into
its cell.
<!-- {#rul:2.32} lean: EndToEnd.Ruled, ShortChain2.chain_ruled; source: conformance/unify/FORCE_WHOLE.md -->

The value $1/\alpha_U = 8\pi$ at the meeting scale is Pronin and Stepanyantz's (1998), reached another way: a convergent
finding.

**Ruling 2.33 (Light's coupling).** ⚑ $3/16$. The same ruling, on light's act over the sixteen.
<!-- {#rul:2.33} lean: ForceWhole.light_whole; source: conformance/unify/FORCE_WHOLE.md -->

**Ruling 2.34 (The first frame's fill).** ⚑ $1, 2/3, 1/3$. Holonomics extended to a state's occupation, ruled 2026-12-14,
"Yes holonomics covers it". The fill's values are Theorem 2.7's thirds.
<!-- {#rul:2.34} lean: EndToEnd.fill_ruled; source: conformance/omega/FIRST_FILL_RATE_NOTE.md; uses: thm:2.7 -->

## 3. Identify: the twelve readings

Each reading names a mathematical object of sections 1 and 2 as a physical one. The chain neither proves nor assumes it.

| reading | the mathematical object | named as | the test that would confirm it | owner |
|---|---|---|---|---|
| **Identification 3.1 (Top speed is light).** ○ | one cell a frame, Theorems 2.1 and 2.5 | the speed of light (the walk and its bound: Cedzich, Joye, Werner and Werner 2025, a convergent finding) | the common cone $Z_x Z_E = Z_B Z_t$ on every species, the common speed against the causal bound <!-- {#id:3.1} uses: thm:2.1, thm:2.5; test: common cone on every species --> | B13, B14, B15b, B16 (M4) |
| **Identification 3.2 (Thirds are charge).** ○ | the orbit's shares $1/3, 2/3$, Theorem 2.7 | electric charge in units of the proton's (charge as a count over three: Harari 1979, Shupe 1979, a convergent finding) | the conserved current normalised to the word charges, and its charged pole <!-- {#id:3.2} uses: thm:2.7; test: conserved current and charged pole --> | B17a, B5, B9; A12 |
| **Identification 3.3 (Read first is antimatter).** ○ | the frame read before its travel, the CPT image of the frame run backward, Theorem 2.9 | antimatter, the particle run backward in time; the order of read and travel is the direction of time (Stueckelberg 1941, Feynman 1949: a convergent finding) | the CPT map and its discarded-state witness on the interacting walk <!-- {#id:3.3} uses: thm:2.9; test: CPT on the interacting walk --> | M1 (paper III, DISC-08); A12 |
| **Identification 3.4 (Sixteen is a generation).** ○ | the sixteen allowed words, Theorem 2.11; the 4 of 132, Theorem 2.14 | one generation; the unified group (Wilczek and Zee 1982; Georgi 1975; Fritzsch and Minkowski 1975: a convergent finding) | the interacting rule's sectors, the map of observables <!-- {#id:3.4} uses: thm:2.11, thm:2.14; test: the map of observables --> | A10, A12 |
| **Identification 3.5 (Corners are the price's coefficient).** ○ | $-32/9$ with $3/2$, Theorem 2.15 | the coefficient of the electron's price (the problem: Collins, Perez, Sudarsky, Urrutia and Vucetich 2004) | PRICE-FORM-2 at $10^{-6}$ <!-- {#id:3.5} uses: thm:2.15; test: PRICE-FORM-2 --> | F1 (campaign 128) |
| **Identification 3.6 (Copies are families).** ○ | the three copies, Theorem 2.4 | the three families (the democratic mass matrix: Harari, Haut and Weyers 1978, a convergent finding) | what breaks rank one, the second light scale <!-- {#id:3.6} uses: thm:2.4; test: campaign 131 --> | C lane (campaign 131) |
| **Identification 3.7 (The rule is the neutrino masses).** ○ | $1, 4, 12 + 6\sqrt 3$, Theorem 2.16 | the neutrino masses over the lightest (the link's scaling: Fardon, Nelson and Weiner 2004, a convergent finding) | the rule's rows on the beat, the link $m_1 = \rho_\Lambda^{1/4}$ <!-- {#id:3.7} uses: thm:2.16; test: campaign 118 --> | C1, C19 to C21 (campaign 118) |
| **Identification 3.8 (Orbits are nodes).** ✓ | the ten orbits, Theorem 2.13 | the beat's nodes, so 36 counts its wells | proved: the 36 are exactly the nodes <!-- {#id:3.8} lean: BeatNodesComplete.nodes_iff, BeatNodesComplete.nodes_complete; uses: thm:2.13 --> | B12a, met |
| **Identification 3.9 (The share is the unified coupling).** ○ | $4\pi/g^2 = 8\pi$ at the cell, Ruling 2.32 | $1/\alpha_U$ (Pronin and Stepanyantz 1998, a convergent finding) | the conversion from the cell to the meeting scale <!-- {#id:3.9} uses: rul:2.32; test: B21, B22 --> | B21, B22 |
| **Identification 3.10 (The reader is forced).** ○ | one reader kept across the beat, turned at every step, Definition 1.10 | the read's reader | HAND-9's read on that carrier; the carriers as hypotheses <!-- {#id:3.10} uses: def:1.10; test: HAND-9 --> | B2, B4a |
| **Identification 3.11 (Origin words are leptons).** ○ | the two words of the sixteen at the origin | the lepton doublet's | the carriers' reads at the origin <!-- {#id:3.11} uses: thm:2.11; test: B4a --> | B4a |
| **Identification 3.12 (Light is in the first band).** ○ | the first band of the beat | light's band; the price from the beat alone | the gapless transverse pole <!-- {#id:3.12} uses: thm:2.3; test: B8 --> | B8 |

**Proposition 3.13 (Readings beside the chain).** ✓ The chain's statement with the twelve readings of the table above
taken as named hypotheses returns them beside Theorem 2.25 and uses none of them.
<!-- {#prop:3.13} lean: ShortChain2.short_chain_read, ShortChain2.Identifications; uses: thm:2.25 -->

## 4. Prove: what is proved toward each reading

**Proved and identified.** Five legs of the record are proved and identified, each a checked theorem under a reading.
Top speed is light rests on Theorems 2.1 and 2.5 under Identification 3.1 (two legs). The other three:

**Theorem 4.1 (One generation).** ✓ The forced reading gives the sixteen exactly one Standard Model generation's weak
isospins and hypercharges, with multiplicity.
<!-- {#thm:4.1} lean: Forced.forced_is_generation; uses: thm:2.11, def:1.12 -->

Proof: formally verified (F.51).

**Theorem 4.2 (The adjoint order is antimatter's step order).** ✓ For every travel $T$ with adjoint $T^\dagger$ and every
read $R$, $\langle R T v, w \rangle = \langle v, T^\dagger R w \rangle$: $(RT)^\dagger = T^\dagger R$. The walk's CPT map
keeps the travel.
<!-- {#thm:4.2} lean: Read.read_order_adj, WalkCPT.cpt_travel; uses: thm:2.9 -->

*Proof.* The read is symmetric, $\langle R u, w \rangle = \langle u, R w \rangle$; then move $T$ across. ∎

The time reverse of a channel, for a unital channel the adjoint, is Crooks's (2008), a convergent finding.

**Theorem 4.3 (Shares by step order).** ✓ The antiparticle's frame takes the shares in the opposite step order.
<!-- {#thm:4.3} lean: Locks.antiparticle_frame; uses: thm:4.2 -->

Proof: formally verified (F.53).

With Theorem 4.2 this is Stueckelberg's (1941) and Feynman's (1949) antiparticle, a convergent finding (Identification
3.3).

Two more rest on checked theorems and carry readings. The three directions are alike on the beat (Theorem 2.3; class
theory). Of 132 groups 4 are consistent and hold a generation (Theorem 2.14), and:

**Theorem 4.4 (The reading is forced).** ✓ Of the 65,536 assignments of the second weak bit, the only one giving a Standard
Model generation is the forced one.
<!-- {#thm:4.4} lean: Forced.reading_forced_sm; uses: thm:4.1, thm:2.14 -->

Proof: formally verified (F.54).

It is a finite instance of the anomaly uniqueness of Geng and Marshak (1989) and Minahan, Ramond and Warner (1990), a
convergent finding.

**SO(10), task A12.** Every rule of SO10-FORCED-1 reads its staked answer, and each of the 10 owed statements is proved
as stated. It is a proof check of answers seen before the freeze, not forward evidence.

**Computation C.4 (SO10-FORCED-1).** ◇ The ten owed statements, their gates and plants.
<!-- {#comp:C.4} run: conformance/unify/SO10_FORCED1_RESULTS.md; uses: thm:4.5, thm:4.6, thm:4.7, thm:4.8 -->

**Theorem 4.5 (The sixteen is the known code).** ✓ The five-bit words, the one parity and the charges are inherited from
Baez and Huerta's (2010) and Wilczek and Zee's (1982) code, after Mohapatra and Sakita (1980), and the code alone fixes
the fifth bit up to complement for every
one-to-one matching of the walk's sixteen states to the code's first four bits.
<!-- {#thm:4.5} lean: SO10Forced.prefix_independent, SO10Forced.prefix_generation_one; uses: def:1.12 -->

Proof: formally verified (F.55).

**Theorem 4.6 (2,592 matchings).** ✓ The charges leave 2,592 matchings of the $16!$: every reshuffling of states of equal
charge. Each puts the fifth bit at the walk's quasi-energy with the record's orientation. The charges do not fix the
matching. The 2,592 are exactly the stabiliser of the charge assignment, the product of the symmetric groups on the
seven charge levels, of sizes $1, 3, 3, 2, 3, 3, 1$: $2{,}592 = 1!\,3!\,3!\,2!\,3!\,3!\,1!$.
<!-- {#thm:4.6} lean: SO10Forced.all_maps_per_state, SO10Forced.orbit_iff_per_state, SO10Forced.per_state_match_in_class, SO10Stabiliser.matches_iff_mem_levelStab, SO10Stabiliser.levelStabEquiv, SO10Stabiliser.level_sizes, SO10Stabiliser.card_levelStab; uses: thm:4.5 -->

Proof: formally verified (F.56).

**Theorem 4.7 (Parity is the frame's cosine sign).** ✓ With the states at the corner momenta, a word is allowed exactly
when its second weak bit is the beat read against whether $c(k(b)) = -1$ at its corner; a state is odd exactly when
$c(k(b)) = -1$.
<!-- {#thm:4.7} lean: Forced.forced_iff_phase, Forced.odd_iff_phase; uses: def:1.12, def:1.13 -->

*Proof.* $c(k(b)) = (-1)^{b_1 + b_2 + b_3}$, so the condition is the parity of Definition 1.12 written in bits. ∎ That the
states sit at the corner momenta is GENERATIONS1 N1, taken as generated.

**Theorem 4.8 (Six symmetries).** ✓ The walk's labels keep 6 of the 1,920 symmetries of SO(10)'s Weyl group.
<!-- {#thm:4.8} lean: SO10Forced.walk_compatible_six; uses: thm:4.5 -->

Proof: formally verified (F.58). The final file differs from the draft and owed files by an added import, 13
helpers and a namespace-scoped heartbeat limit; the session lead accepted the three on 2026-12-19 under the research
lead's standing approval. The plan row's map from physical observables is not met: 0 of 2 clauses covered.

**Toward the common cone (M4).**

**Theorem 4.9 (The cone within residuals).** ✓ Bounds on each species' cross, axis, symmetry, cyclic and reflection
residuals put every species' matrix within $f_s$ of one $c^2 I$ with $c^2 = Z_B/Z_E$. Each of the five bounds is needed,
four are tight, and the reflection term's largest checked ratio is $7/10$.
<!-- {#thm:4.9} lean: ConeQuant.cone_within; run: conformance/unify/B16A_CONE_WITHIN_RESULTS.md -->

Proof: formally verified (F.59).

**Proposition 4.10 (The species set).** ✓ The species set is declared with two members, the charged pole and the
transverse pole, and later poles are added as a sum with the set unedited. Neither pole is identified on the walk:
MEMBER reads NONE-FILLED.
<!-- {#prop:4.10} lean: Species.species_card, Species.cone_sum_iff; run: conformance/unify/B14A_SPECIES_RESULTS.md; uses: thm:4.9 -->

Proof: formally verified (F.60).

**Theorem 4.11 (A contact applied once does not turn).** ✓ A contact that is the identity at every place but one, or at
every pair of places but the meeting places, applied once, does not put every mode it reaches in the driven frame's
fibre.
<!-- {#thm:4.11} lean: ContactTurn.meet_frame_turn_iff, ContactTurn.constant_kick_iff; run: conformance/unify/F3A_G6_CONTACT_TURN_RESULTS.md; uses: thm:2.20 -->

Proof: formally verified (F.61). The evidence tool counts B16a and F3a met.

**Toward the forced reader.** Thirds make the whole only on one kept reader (Theorem 2.6). The kept reader is needed per
walker and per site at every class (Theorem 2.27).

**Computation C.5 (HOP-READ-1).** ◇ On the engine's reader the walk takes the third pattern that moves with the read by
$1.12 \times 10^{-3}$ a beat against a bar of $2.9 \times 10^{-12}$.
<!-- {#comp:C.5} run: conformance/unify/HOP_READ1_RESULTS.md; uses: def:1.10, thm:2.6 -->

**Computation C.6 (The meeting at the engine's cadence, A9b-1).** ◇ On the box $\mathbb Z_3^3$ with the engine's reader,
fifteen steps at $\pi/60$ a step, the kept reader's state differs from a fresh reader after every step and from one read
a frame at 52 of the 52 lone starts with $k \neq 0$. Two walkers under one meeting rule, fixed before computing, hold a
joint at 17 of 17 product starts, and their two readers record it: exactly, in $\mathbb Q(\zeta_{120})$, the joint of
the pair's state $J_1 = 1.52418135833546504030 \times 10^{-2}$ at input 5 and the joint of the two readers' record
$J_2 = 5.46785637931058549809 \times 10^{-5}$ at input 10; every product description holds both at zero. With the
step blind to spin, $J_2$ is zero at 17 of 17 while $J_1$ is not. Each of four other meeting times, at the crossing,
once a frame, at the beat's end and in sequence, gives a different outcome at 17 of 17. Every gate is green and every
plant convicted; three runs agree, the staked order, the reversed order and a blind second instrument.
<!-- {#comp:C.6} run: conformance/unify/A9B_ENCOUNTER1_RESULTS.md; stake: conformance/unify/A9B_ENCOUNTER1_STAKE.md; uses: def:1.10, thm:2.27, thm:2.29 -->

With one read a frame the seven other corners stay massless at a third of light's speed; with the read inside the frame
light is the only massless thing (Theorems 2.8 and 2.23). The carriers' stake is not frozen (task B4a).

**Toward the rest.**

**Theorem 4.12 (No lone third).** ✓ Every group of three holds exact thirds (Theorem 2.7), and no lone held pattern holds
a third: for every held pattern on the eight-grid, $\operatorname{sh}(\cdot, 5) \neq 1/3$, $\operatorname{sh}(\cdot, 10)
\neq 2/3$, and the same at every step where it is held; 0 of 108. The 36 patterns held at exactly one place take exactly
27 distinct shares there.
<!-- {#thm:4.12} lean: HeldPatterns.held_no_lone_third, Paid7.one_place_shares_27; uses: thm:2.7 -->

Proof: formally verified (F.62).

**Proposition 4.13 (The origin does not turn).** ✓ $\Phi(k(0,0,0)) = 0$. With Theorem 2.23, the compounded leak is zero
at the origin and nowhere else.
<!-- {#prop:4.13} lean: Forced.origin_no_turn; uses: thm:2.7, thm:2.23 -->

*Proof.* At the origin every step's turn vanishes. ∎

**Proposition 4.14 (Independent stiffness).** ✓ For all $E_0, B_0$ and $v > 0$ there are $e, b > 0$ with $E_0 + e > 0$,
$B_0 + b > 0$ and $(B_0 + b)/(E_0 + e) = v$. With the gauge action allowed its own electric and magnetic terms, the
cone leaves $Z_B/Z_E$ free, so the gauge measurement is needed unless task B7b shows the action is induced.
<!-- {#prop:4.14} lean: ContactEndToEnd.independent_stiffness; uses: thm:4.9 -->

*Proof.* Take $e = 1 + |E_0| + |B_0|/v$ and $b = v(E_0 + e) - B_0$. Then $E_0 + e \ge 1$, $b \ge v + |B_0| - B_0 \ge v
> 0$, and $(B_0 + b)/(E_0 + e) = v$. ∎

**The open programme.** Each remaining reading is open with its test (section 3). The owner tasks sit on the plan's
critical chain to M4: A9a, A9b, A10, A14, A11, A6, A13a, B7b, B8, B12b, B13, B14, B16, F10c. A9a and A9b are run, and the
next three neither met nor run are A10, A14, A11.

**The milestones, as the evidence tool prints them** (`node tools/evidence/graph.mjs --no-write --milestones --tree
main=<checkout> --plan-tree <plan checkout>`; plan at `782a9714`, tree at `18ffb991`):

| milestone | tasks | run | met | startable now | blocked | ledger rows (PROVED, NARROWER, RUN, ABSENT, OWED) | next three on the critical chain |
|---|---|---|---|---|---|---|---|
| M1 | 5 | 0 | 0 | 3 | 2 | 43: 40, 2, 1, 0, 0 | F10a, F10b |
| M2 | 6 | 3 | 0 | 1 | 2 | 21: 12, 0, 9, 0, 0 | A10, A14, A11 |
| M3 | 14 | 2 | 0 | 3 | 9 | 15: 13, 0, 1, 0, 1 | A10, A14, A11 |
| M4 | 29 | 3 | 2 | 2 | 24 | 15: 13, 0, 1, 0, 1 | A10, A14, A11 |

**The stages, as the evidence tool counts them** along the route to M4:

| stage | tasks at it | legs at it | forward experiments at it |
|---|---|---|---|
| define | 15 of 54 | 2 of 91 | 11 of 42 |
| derive | 36 of 54 | 9 of 91 | 15 of 42 |
| identify | 9 of 54 | 10 of 91 | 0 of 42 |
| prove | 24 of 54 | 40 of 91 | 10 of 42 |

**Computation C.7 (M1).** ◇ Every one of the 23 formal names papers I to III cite resolves, builds and prints the
standard axioms or fewer. Of 42 computations, 38 ran twice with every rerun equal to its first pass. III-rate's default
build reproduces its record byte for byte on Linux CI, sha256 `6a828143...`; the builds with fused multiply-add and with
the platform maths library do not. On arm64 macOS it gives 1184 of 1296 modes, one ulp of the platform's sine at two
arguments. Owed for M1: formal statements for six rows (DISC-01, DISC-01-outer, DISC-02, DISC-02-count, DISC-03,
DISC-04-weight) and F8's first run, CONTACT-EQUIV-1.
<!-- {#comp:C.7} run: conformance/m1/REPLAY_RESULTS.md; source: conformance/m1/M1_STANDING.md, conformance/m1/iii_rate/CI_RUN_50491004804.log -->

## 5. Predict: what the walk says before it is measured

A prediction here is a number the walk gives that no measurement has decided, or one frozen before its measurement.
Each row gives the number, its freedom (none, or the one measured value it takes), the measurement that decides it and
the result that kills it. The frozen stakes the evidence tool lists as unread number 23: 3 about nature, 13 about the
instrument and 7 sealed. A sealed stake stays sealed: it is listed by its question only. Sources and stakes are in
Appendices C and P.

### 5.1 Open: no measurement has decided it

| prediction | number | freedom | decided by | killed by |
|---|---|---|---|---|
| **Prediction 5.1 (Ratio of the two neutrino mass gaps, normal ordering).** ○ | $\Delta m^2_{31}/\Delta m^2_{21} = ((12 + 6\sqrt 3)^2 - 1)/15 = 33.3610$ | none | the first result stating the ratio at 0.5 % or better | that result more than three sigma from $33.3610$; or an established inverted ordering (branches K, H) <!-- {#pred:5.1} stake: conformance/omega/NU_GAPS1_STAKE.md; uses: thm:2.16, id:3.7; test: the first result at 0.5 % --> |
| **Prediction 5.2 (The two gaps).** ○ | $\Delta m^2_{21} = 15\, m_1^2 = 7.5291 \times 10^{-5}$ eV², $\Delta m^2_{31} = 500.415\, m_1^2 = 2.5118 \times 10^{-3}$ eV² | given $m_1 = 2.2404$ meV | each gap at the same standard, read only after 5.1 survives | either gap beyond three sigma <!-- {#pred:5.2} stake: conformance/omega/NU_GAPS1_STAKE.md; uses: thm:2.16 --> |
| **Prediction 5.3 (The neutrino ordering).** ○ | normal | none | the ordering established | inverted <!-- {#pred:5.3} stake: conformance/omega/NU_GAPS1_STAKE.md; uses: thm:2.16 --> |
| **Prediction 5.4 (The three neutrino masses and their sum).** ○ | $2.24$, $8.96$, $50.17$ meV; sum $61.37$ meV | given $m_1 = \rho_\Lambda^{1/4}$, the measured horizon (Identification 3.7) | a fit with the measured gaps held that resolves the $2.6$ meV between $61.37$ and $58.75$ meV | the sum outside $60.6$ to $62.1$ meV at 5 sigma in each of two independent combinations of data <!-- {#pred:5.4} source: STEELMAN.md, papers/VI.md; uses: thm:2.16, id:3.7 --> |
| **Prediction 5.5 (The neutrino is its own antiparticle).** ○ | Majorana | none | a measurement that tells the neutrino from its antiparticle (the record names no experiment) | a neutrino shown to differ from its antiparticle <!-- {#pred:5.5} source: STEELMAN.md --> |
| **Prediction 5.6 (The proton).** ○ | stable at tree level behind the wall | none | Hyper-Kamiokande, DUNE | a sighting of proton decay <!-- {#pred:5.6} source: STEELMAN.md --> |
| **Prediction 5.7 (Primordial gravitational waves).** ○ | $r$ below $10^{-6}$ (the prediction that can be staked); the first frame's computed value is $4.8 \times 10^{-73}$: no primordial B-modes at any reachable level | none (a hot first frame, read on the kernel, FIRST-HEAT-3) | LiteBIRD, CMB-S4 (named in the record) | a detection, against the frame's start as written <!-- {#pred:5.7} source: STEELMAN.md, conformance/omega/FIRST_RIPPLES_NOTE.md --> |
| **Prediction 5.8 (Thermal gravitons and extra radiation).** ○ | $0.70$ K; $\Delta N_{\text{eff}} = 0.0194$ | none | the record names no measurement | the record names no kill <!-- {#pred:5.8} source: conformance/unify/END_TO_END_SHORT_2.md --> |
| **Prediction 5.9 (Charge off the thirds).** ○ | only on things in motion, at one of 27 exact shares or the mean of two or three of them | none | fractional-charge searches | a fractional charge at rest; a free particle of one colour at rest; a charge off the thirds in motion not among the shares <!-- {#pred:5.9} source: STEELMAN.md; uses: thm:2.7, thm:4.12 --> |
| **Prediction 5.10 (Dark energy).** ○ | $w = -1$ | none | the equation of state over redshift | an evolving $w$ at 5 sigma in each of two independent combinations of data (today $2.7$ to $3.2$ sigma) <!-- {#pred:5.10} source: STEELMAN.md --> |
| **Prediction 5.11 (Dark matter).** ○ | the complete sixteen, $16/3$ of the baryons at every epoch; no direct-detection signal at any mass | given $\eta$ | direct-detection searches; the ratio at other epochs | a direct-detection signal; a ratio that changes with epoch <!-- {#pred:5.11} source: STEELMAN.md; uses: thm:2.12 --> |
| **Prediction 5.12 (The tau coupling at unification).** ○ | $0.5673$ or above, at $\tan\beta$ near 49 | given the engine's running | a measured tau coupling at unification | a measured value that excludes $0.5673$ <!-- {#pred:5.12} source: STEELMAN.md --> |
| **Prediction 5.13 (The lattice's orientation).** ○ | $\omega(r n) = r - (S/6) r^3 + O(r^5)$, direction-dependent, $S$ from the direction's components | given the cell at the Planck length | gamma-ray time of flight; lab sidereal tests; ultra-high-energy cosmic-ray thresholds | the stake expects time of flight UNCONSTRAINED at the Planck length ($\ell_* = 5.2 \times 10^7 \ell_P$) and the cosmic-ray line, not read in it, EXCLUDED or CONSTRAINED when read <!-- {#pred:5.13} stake: conformance/omega/FRAME_ORIENT1_STAKE.md --> |
| **Prediction 5.14 (The three families).** ○ | three copies, one heavy; second light scale in the ratios $0.064813 : 0.52621 : 1$ | none (Identification 3.6) | TURN-ONE-2's read (campaign 131); the record names no measurement of nature | nothing in the walk breaks rank one (two families stay massless) <!-- {#pred:5.14} stake: conformance/unify/TURN_ONE2_STAKE.md; source: STEELMAN.md; uses: thm:2.4, id:3.6 --> |
| **Prediction 5.15 (The price of light's speed, from the beat alone).** ○ | $(16\ln 3 - 3)/(72\pi^2) = 0.0205144$; read $0.0205139$ | none (Identification 3.12) | PRICE-FORM-2 at $10^{-6}$ | NOT-32/9: the coefficient more than twice its error from $32/9$ (branches 3, 4) <!-- {#pred:5.15} stake: conformance/unify/PRICE_FORM2_STAKE.md; uses: thm:2.15, comp:C.3, id:3.12 --> |
| **Prediction 5.16 (Superpartners).** ○ | near $0.8$ to $2.8$ TeV, $\tan\beta$ near 49 | given $\alpha_{em}$ | collider searches (the record names none) | shared with a smooth SO(10); not a test between frames <!-- {#pred:5.16} source: STEELMAN.md --> |

**Credits for the open predictions.** Prediction 5.4: the link $m_1 \sim \rho_\Lambda^{1/4}$ is Fardon, Nelson and
Weiner's scaling (2004). Prediction 5.5: the Majorana neutrino is Majorana's (1937), its mass by the seesaw Minkowski's
(1977) and Mohapatra and Senjanović's (1980). Prediction 5.6: the orbifold boundary with its vanishing couplings is
Kawamura's (2001) and Hall and Nomura's (2001), and the $\mathbb Z_4^R$ that forbids the dimension-four terms is Lee,
Raby,
Ratz, Ross, Schieren, Schmidt-Hoberg and Vaudrevange's (2011). Prediction 5.10: dark energy as a vacuum quantity set by
the
horizon, with no new field, is Van Waerbeke and Zhitnitsky's (2025) as well; their density goes as $H$, the frame's as
$H^2$. Prediction 5.12: third-family unification near $\tan\beta = 50$ is Ananthanarayan, Lazarides and Shafi's (1991)
and Hall, Rattazzi and Sarid's (1994). Prediction 5.13: the first-order direction term of a one-pass walk, and a bound
on
the cell from it, are Mlodinow and Brun's (2025); the palindrome removes that term. Prediction 5.14: the democratic mass
matrix and its breaking are Harari, Haut and Weyers's (1978) and Fritzsch's (1978). Prediction 5.15: the problem is
Collins,
Perez, Sudarsky, Urrutia and Vucetich's (2004). Prediction 5.16: Heinemeyer, Mondragon and Zoupanos (2008) find a light
Higgs with coloured partners above $1.5$ TeV on a finite boundary, a close relative. Each is a convergent finding except
where called a close relative.

**Prediction 5.17 (The sealed questions).** ○ Sealed, by question only: BELL-1, how non-local is the walk, in correlation
and in reach; RIPPLES-1, which state at the walk's first frame carries the large-scale scalar spectrum, and with what
slope; RIPPLES-2, the ladder of ripples a tripling turn gives; RIPPLES-3, the ladder under the doubling history the walk
can carry; WORD-COST-1, -2, -3, the cost of a word and of a closed set.
<!-- {#pred:5.17} stake: conformance/omega/BELL1_STAKE.md, conformance/omega/RIPPLES1_STAKE.md, conformance/omega/RIPPLES2_STAKE.md, conformance/omega/RIPPLES3_STAKE.md, conformance/unify/WORD_COST1_STAKE.md, conformance/unify/WORD_COST2_STAKE.md, conformance/unify/WORD_COST3_STAKE.md; test: the research lead's ruling on each sealed stake -->

**Prediction 5.18 (Stakes on the walk and the kernel).** ○ The other 12 unread frozen stakes are, besides the four in
the table above (FRAME-ORIENT-1, NU-GAPS-1, PRICE-FORM-2, TURN-ONE-2) and the 7 sealed, predictions about the walk and
the kernel, each with its own branches: HELD-READS-2, READ-1, BANDPRICE-DIAL-1, CELL1B, CELL-BEAT-3, HAND-3, JOIN-RATE-2,
LORENTZ-3D, WEAK-1, WEAK-1B, WORLDS-CENSUS-1 and KBENCH-1. Not frozen, so not counted: nine stakes whose heads say
draft or not frozen with no act of freezing (A9a, A9b-1, CARRY-CONTENT-1, HAND-7, HAND-CARRIER-1 LINE-C2,
HAND-LADDER-1, LORENTZ-3B, RIPPLES-SIZE-1, TRACE-FRAME-1); they are drafts, not predictions.
<!-- {#pred:5.18} stake: conformance/omega/HELD_READS2_STAKE.md, conformance/omega/READ1_STAKE.md, conformance/unify/BANDPRICE_DIAL1_STAKE.md, conformance/unify/CELL1B_STAKE.md, conformance/unify/CELL_BEAT3_STAKE.md, conformance/unify/HAND3_STAKE.md, conformance/unify/JOIN_RATE2_STAKE.md, conformance/unify/LORENTZ3D_STAKE.md, conformance/unify/WEAK1_STAKE.md, conformance/unify/WEAK1B_STAKE.md, conformance/unify/WORLDS_CENSUS1_STAKE.md, engine/kernel/KBENCH1_STAKE.md; test: each stake's own branches -->

### 5.2 Compared with a measurement

| prediction | number | freedom | measured | as the record scores it |
|---|---|---|---|---|
| **Prediction 5.19 (Ratio of the neutrino gaps).** ◇ | $33.3610$ | none | $33.45 \pm 0.64$ (JUNO; earlier, NuFIT 6.1 $33.32 \pm 0.90$) | branch C: consistent, earns nothing below 0.5 % precision <!-- {#pred:5.19} stake: conformance/omega/NU_GAPS1_STAKE.md; source: conformance/unify/COSMOLOGY_THRESHOLDS_RULINGS.md; uses: thm:2.16 --> |
| **Prediction 5.20 (The two gaps).** ◇ | $7.529 \times 10^{-5}$, $2.5118 \times 10^{-3}$ eV² | given $m_1$ | $7.49 \pm 0.19$, $2.513 \pm 0.020$ | found after the data: both fits count as zero <!-- {#pred:5.20} stake: conformance/omega/NU_GAPS1_STAKE.md; uses: thm:2.16 --> |
| **Prediction 5.21 (Dark matter over baryons).** ◇ | $16/3 = 5.333$ | none | $5.364 \pm 0.065$ | pull $-0.47$ (run on the walk, $5.3333$) <!-- {#pred:5.21} run: conformance/unify/WORD_COST_RESULTS.md; source: STEELMAN.md; uses: thm:2.12 --> |
| **Prediction 5.22 (The background universe from eta alone).** ◇ | baryons $0.02232$, dark $0.11905$, matter $0.14137$, equality $1 + z = 3379$ | given $\eta = 6.10 \times 10^{-10}$ | $0.02237(15)$, $0.1200(12)$, $0.1430(11)$, $3402(26)$ | worked by hand after the measurement <!-- {#pred:5.22} source: conformance/unify/TABLE_ROWS1_NOTE.md, STEELMAN.md; uses: thm:2.12 --> |
| **Prediction 5.23 (The frame's cosmology as one point).** ◇ | 13 survey distances | none | the survey's distances | $p = 0.153$ <!-- {#pred:5.23} run: conformance/unify/COSMO_POINT1_RESULTS.md --> |
| **Prediction 5.24 (One coupling).** ◇ | $\sin^2\theta_W = 0.23165$, $\alpha_s = 0.11793$ | given $\alpha_{em}$ at the meeting scale | $0.2312$; $0.1180 \pm 0.0009$ | engine two-loop run, after the measurement <!-- {#pred:5.24} run: conformance/unify/TABLE_ROWS2_RESULTS.md --> |
| **Prediction 5.25 (The Higgs).** ◇ | $111.6$ to $128.5$ GeV over 3,851 spectra; 772 within error | given the partner spectrum | $125.25$ GeV | inside the range <!-- {#pred:5.25} run: conformance/unify/HIGGS2_RESULTS.md --> |
| **Prediction 5.26 (The ripples' tilt).** ✓ | $n_s = 0.9688$ ($0.9680$ bare) | none | $0.9649 \pm 0.0042$ | inside the measured range <!-- {#pred:5.26} lean: RipplesTilt.window_ns; source: papers/VI.md --> |
| **Prediction 5.27 (The cell).** ✓ | $4\sqrt{\ln 2}/3 = 1.110$ Planck lengths | none | $1.08$ to $1.24$ | inside the measured range (proved) <!-- {#pred:5.27} lean: ClosedGroup.cell_of_sixteen; source: conformance/unify/CLOSED_GROUP.md; uses: thm:2.17 --> |
| **Prediction 5.28 (Dark energy's share today).** ◇ | $(n/N)^2 = 0.685$ | given the horizon $N$ in cells | $0.6849$ | equal at the quoted digits <!-- {#pred:5.28} run: conformance/omega/FRAME_DERIVE1_RESULTS.md; uses: thm:2.17 --> |
| **Prediction 5.29 (The join at rank one).** ◇ | $104.6$ GeV Dirac mass | none (staked) | the join, on the walk's fixed point | missed: RJ-MISS-HIGH; $181.0$ GeV closes it, a factor $1.731$, paid as $\sqrt 3$ by ruling <!-- {#pred:5.29} run: conformance/unify/RANK_JOIN1_RESULTS.md; source: STEELMAN.md --> |
| **Prediction 5.30 (The top at the join).** ◇ | THIRD-JOIN-1's top line, $y_U = 1/\sqrt 3$ | given the ruled coupling | the top mass | T-MET; its join line read J-WIDE <!-- {#pred:5.30} run: conformance/unify/THIRD_JOIN1_RESULTS.md --> |

**Credits for the compared predictions.** Prediction 5.24: two-loop supersymmetric unification with a common threshold
is
Langacker and Polonsky's (1993). Prediction 5.25: a Higgs near $125$ GeV with coloured partners above $3$ TeV from
third-family unification is Ajaib, Gogoladze, Shafi and Un's (2013). Prediction 5.26: the spectrum with the squared
logarithm and $n_s = 1 - 2/N$ are Mukhanov and Chibisov's (1981) on Starobinsky's model (1980), with $N$ there the
e-folds
of inflation and here the count of scales. Prediction 5.27: the area quantum $4 \ln k$ is Bekenstein and Mukhanov's
(1995).
Prediction 5.28: the flat matter and $\Lambda$ solution is Carroll, Press and Turner's (1992). Prediction 5.29: that
up-type
Dirac couplings fall short of the matter excess is Branco, Gonzalez Felipe, Joaquim and Rebelo's (2002) and Akhmedov,
Frigerio and Smirnov's (2003). Prediction 5.30: $\tan\beta$ near 50 from the top and the tau is Rattazzi, Sarid and
Hall's
(1994). Each is a convergent finding.

The neutrino ratio is the one prediction on the record frozen before the measurement that decides it. Every other row of
5.2 was compared after the measurement was known.


## 6. Explain: what the universe is, and why

### I. Cells and Frames

Heraclitus had a name for the pattern things share: the Logos. It lives only in the whole. Here is its story, told from
the smallest place up.

Space is cells, and time is frames. A cell is the smallest place.

Everything moves by one rule. A step along a direction takes what rides forward from behind and what rides back from
ahead, and two steps along one direction are one longer step.

Five steps make a frame. Nothing else is given, and the first truths hold with no hypothesis.

### II. One Cell a Frame

A frame gives each direction one cell of steps. So nothing moves more than one cell a frame, whatever it is made of, and
what rides only forward moves exactly one.

That is the top speed. Across a frame the forward piece crosses its cell from corner to corner: edge, face, centre, face,
edge, corner. We name the top speed the speed of light.

### III. Three Frames to a Beat

A frame takes the three directions in order, and on one frame they differ.

Turn the directions one place and take the next frame; turn again, and again. Three frames make a beat of fifteen steps,
and on the beat every direction gets the same steps.

The directions are alike because the beat takes each in its turn.

### IV. Things Read Each Other

A frame is a travel and a read. A read is a meeting: a thing and what it sits in turn each other. The reader is the one
that reads and the one that is read, a record of two states, and a further read turns it further. The reader notices
the pattern, and by noticing, keeps it: a kept reader carries what each read leaves across the whole beat.

A quarter turn writes one whole bit. A frame's read is a third of it. One reader kept across the beat adds the three
thirds into the whole bit; a fresh reader each frame never does.

So a group of three, read together, holds a third of the beat after one frame, two thirds after two, the whole after
three. One of each colour makes the whole, and no lone pattern holds a third. We name it charge in thirds: thirds are
never seen alone.

### V. Time's Arrow

Travel, then read: that is the frame. Run the frame backward and look at it through the walk's own mirror of charge,
parity and time, and it is read, then travel.

So the order of the read is the direction of time. Matter is travel, then read; antimatter is the same frame read
first, the frame run backward. Stueckelberg and Feynman drew the antiparticle as the particle moving backward in time;
the walk arrives at their picture from its own frame. It is theirs first, and we meet it.

### VI. Sixteen Words

A thing carries a word of five bits: three say which steps come before its read, two say which beat. One parity, an even
number of minus signs, allows sixteen words of thirty-two, and their charges cancel in every sum that must cancel.

The parity is the frame's own sign at its corners. Of 132 candidate groups only four are consistent, and each holds such
a set. Read as the walk reads it, the sixteen are one generation of matter, and of every way to set its last bit only the
walk's way gives one.

The frame repeats every 32 cells, so a step of three cells holds three copies of every word. We name them the three
families.

### VII. The Wells and the Price

At the eight corners of its zone the frame stands still: it only flips a sign. These are its wells, and the beat has
thirty-six.

A thing that meets things pays in speed. On the beat it slows by a price, the same on the three directions, computed on
the kernel. Seven of the still corners give the price an exact coefficient; whether that coefficient is
the price is staked, and one run decides it.

### VIII. The Meeting

When walkers share a cell, each read turns its reader. A reader kept across the beat leaves what a fresh reader cannot:
the history it keeps changes what is left. Readers shared at a place keep what private readers do not. At the engine's own cadence, two walkers that meet write a joint that no product holds, and their readers record it.

Three walkers hold what no two of them hold. Two states whose every pair looks the same, differing only in what all
three share, leave their readers different records.

This is the oldest shape of shared pattern: three coins, the third set by the first two. Every pair is plain luck; the
three together keep the rule, and no look at pairs alone will ever find it. The meeting keeps it, in the readers'
record. This is the Logos at its smallest.

### IX. The Count of Frames

A cell two Planck lengths wide holds one unit of information, and only that width does. The step holds one word counted
whole, and the cell it gives lies inside the measured range.

The sky's edge is a count of frames. Dark energy's share today is the square of the frames counted over the final
horizon's, equal to the measured share at its digits. The walk says it does not change, and the sky will decide.

### X. The Leaning Toward What Lasts

Heraclitus gave the shared pattern of things a name, the Logos. Peirce said the laws of nature are the oldest habits,
taken on and kept. We hold that the walk is the Logos at its smallest: one rule, no dial, and a world built of what its
meetings keep. That is our stance, and the record above is how we test it.

We hold that what the meeting keeps is what lasts, and that the walk leans toward it. The still corners, the whole bit on
the kept reader, the pattern three hold together: each is coherence that holds by being renewed, frame after frame, and
each leaves room for the next meeting.

CIRIS sets one goal before all its rules, Meta-Goal M-1: "promote sustainable adaptive coherence, the living conditions
under which diverse sentient beings may pursue their own flourishing in justice and wonder". CIRISHolon serves it. If
the
world itself is coherence that adapts and lasts, the goal is not imposed on the world; it is the world's own leaning,
taken up on purpose.

The telling ends here; the record begins.

*Each movement's results are numbered in sections 1 to 5: I, Definitions 1.1 to 1.5, Proposition 1.4 and Theorem 2.25;
II, Theorems 2.1, 2.2 and 2.5 with Identification 3.1; III, Theorem 2.3; IV, Definition 1.7, Proposition 1.8, Theorems
2.6, 2.7 and 4.12 with Identification 3.2; V, Theorems 2.9 and 4.2 with Identification 3.3; VI, Theorems 2.11, 2.14,
2.4, 4.1, 4.4 and 4.7 with Identifications 3.4 and 3.6; VII, Theorems 2.10, 2.13 and 2.15, Computation C.3,
Identification 3.5 and Prediction 5.15; VIII, Theorems 2.27 to 2.29 and Computation C.6; IX, Theorem 2.17 and Predictions 5.27, 5.28 and
5.10; X voices the programme's stance, and the words are Appendix W.*

## Appendix F. Formal verification

*Appendices F, C, P and D are generated at repository commit `89bb55b9146e` (with changes not committed), the archived snapshot this paper cites. They are pasted unedited.*

Each row is a result of the body checked in Lean 4. Status is read from the tree: proved means the declaration stands with no `sorry` in its code and its module is in the root import list that CI builds. Axioms are those the audit `lean/Audit/AxiomAudit.lean` pins by name, those a printed table records, or the audit's namespace sweep (CIRISHolon), which fails the build on any axiom outside `propext`, `Classical.choice` and `Quot.sound`.

| | result | statement | Lean declaration | module | status | axioms |
|---|---|---|---|---|---|---|
| F.1 | Definition 1.1 | Grid | `StraightLine.Site` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StraightLine.Axis` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `CubeWalk.oddCount` | `CIRISHolon.CubeWalk` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `WalkObject.odd_eq` | `CIRISHolon.WalkObject` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `WalkObject.unique` | `CIRISHolon.WalkObject` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.2 | Definition 1.2 | Spin rule | `StraightLine.Spin` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `WalkObject.step_eq` | `CIRISHolon.WalkObject` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.3 | Definition 1.3 | Step | `StraightLine.hop` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StraightLine.move` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `WalkObject.step_eq` | `CIRISHolon.WalkObject` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.4 | Proposition 1.4 | Steps add | `StraightLine.hop_hop` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StraightLine.hop_zero` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `WalkObject.steps_add` | `CIRISHolon.WalkObject` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.5 | Definition 1.5 | Frame | `StraightLine.frame` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StraightLine.turn` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `OneRule.OneRule` | `CIRISHolon.OneRule` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `WalkObject.frame_eq` | `CIRISHolon.WalkObject` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.6 | Definition 1.6 | Beat | `StraightLine.beat` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `CubeWalk.pos` | `CIRISHolon.CubeWalk` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `WalkObject.beat_eq` | `CIRISHolon.WalkObject` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `WalkObject.beat_turned` | `CIRISHolon.WalkObject` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `WalkObject.fifteen_hops` | `CIRISHolon.WalkObject` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.7 | Definition 1.7 | Read and reader | `ReadWidth.record` | `CIRISHolon.ReadWidth` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ReadStack.turnBy` | `CIRISHolon.ReadStack` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ReadWidth.overlap` | `CIRISHolon.ReadWidth` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `WalkObject.record_eq` | `CIRISHolon.WalkObject` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `WalkObject.turn_eq` | `CIRISHolon.WalkObject` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.8 | Proposition 1.8 | Reads stack | `ReadStack.turn_step` | `CIRISHolon.ReadStack` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ReadWidth.record_overlap` | `CIRISHolon.ReadWidth` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `WalkObject.reads_stack` | `CIRISHolon.WalkObject` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.9 | Definition 1.9 | Kept and fresh reader | `LocalState.frameW` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.readOne` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.frameRead` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.beat` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.keptW` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.freshBeatW` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.traceW` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.keptS` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.freshBeatS` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.AClass` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.classA` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.10 | Definition 1.10 | The engine's reader | `HandNineReader.theHops_beat` | `CIRISHolon.HandNineReader` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `HandNineReader.read_add` | `CIRISHolon.HandNineReader` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `HandNineReader.reads_fifteen` | `CIRISHolon.HandNineReader` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `HandNineReader.read_branch` | `CIRISHolon.HandNineReader` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.11 | Definition 1.11 | Words | `StraightLine.Word` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StraightLine.sg` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StraightLine.stepCount` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `WalkObject.stepCount_eq` | `CIRISHolon.WalkObject` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `ReadTime.step_count_is_read_time` | `CIRISHolon.ReadTime` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `ReadTime.record_j_after_read` | `CIRISHolon.ReadTime` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `ReadTime.readPlace_frames` | `CIRISHolon.ReadTime` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.12 | Definition 1.12 | The one parity and the charges | `StraightLine.Allowed` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StraightLine.charge6` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StraightLine.isospin4` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StraightLine.hyper12` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `WalkObject.allowed_eq` | `CIRISHolon.WalkObject` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `WalkObject.sixteen` | `CIRISHolon.WalkObject` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.13 | Definition 1.13 | Corners | `Forced.corner` | `CIRISHolon.Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StraightLine.frameCos` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.14 | Theorem 2.1 | Top speed | `StraightLine.step1_one_cell_per_frame` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `OneRule.frame_oneRule` | `CIRISHolon.OneRule` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `OneRule.oneRule_sharp` | `CIRISHolon.OneRule` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `OneRule.step1_iff_oneRule` | `CIRISHolon.OneRule` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.15 | Theorem 2.2 | A frame crosses its cell | `CubeWalk.frame_in_cell` | `CIRISHolon.CubeWalk` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.16 | Theorem 2.3 | Three frames, one beat | `StraightLine.step2_three_frames_one_beat` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StraightLine.beat_axes_alike` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StraightLine.beat_length` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.17 | Theorem 2.4 | Three copies | `ForcedThree.three_copies` | `CIRISHolon.ForcedThree` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
| F.18 | Theorem 2.5 | Speed bound | `OffsetWalk.speed_bound` | `CIRISHolon.OffsetWalk` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.19 | Theorem 2.6 | Thirds make the whole only on one kept reader | `ReadWidth.quarter_turn` | `CIRISHolon.ReadWidth` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ReadStack.kept_three_thirds` | `CIRISHolon.ReadStack` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ReadStack.fresh_three_thirds` | `CIRISHolon.ReadStack` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ReadStack.fresh_two` | `CIRISHolon.ReadStack` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `HandNineReader.kept_fifteen` | `CIRISHolon.HandNineReader` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `HandNineReader.fresh_fifteen` | `CIRISHolon.HandNineReader` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `HandNineReader.overlapN_eq` | `CIRISHolon.HandNineReader` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.20 | Theorem 2.7 | Thirds | `StraightLine.step3_thirds` | `CIRISHolon.StraightLine` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
| F.21 | Theorem 2.8 | The kept reader's leak | `KeptLeak.leak_zero_iff` | `CIRISHolon.KeptLeak` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.22 | Theorem 2.9 | Antimatter's order | `WalkCPT.antiparticle_frame_walk` | `CIRISHolon.WalkCPT` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
| F.23 | Theorem 2.10 | The corners are still | `NuWeakRead.corner_frame` | `CIRISHolon.NuWeakRead` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.24 | Theorem 2.11 | Sixteen | `StraightLine.step6_sixteen` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.25 | Theorem 2.12 | Squared charge | `Forced.squared_charge` | `CIRISHolon.Forced` | proved, no sorry | propext, Quot.sound (printed, LEAN_NAMES.tsv) |
|  |  |  | `Forced.dark_ratio_and_neutron` | `CIRISHolon.Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.26 | Theorem 2.13 | Thirty-six wells | `ConeCount.count_36` | `CIRISHolon.ConeCount` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `BeatNodes.orbit_sizes` | `CIRISHolon.BeatNodes` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `BeatNodes.nodes_36` | `CIRISHolon.BeatNodes` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `BeatNodes.nodes_are_nodes` | `CIRISHolon.BeatNodes` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `BeatNodes.signs_14_22` | `CIRISHolon.BeatNodes` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `BeatNodes.count_36_is_nodes` | `CIRISHolon.BeatNodes` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `BeatNodesComplete.nodes_iff` | `CIRISHolon.BeatNodesComplete` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `BeatNodesComplete.nodes_complete` | `CIRISHolon.BeatNodesComplete` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.27 | Theorem 2.14 | The gauge group | `EndToEndGroup.link_gauge_group` | `CIRISHolon.EndToEndGroup` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `GaugeCandidates.link_14_candidates` | `CIRISHolon.GaugeCandidates` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `GaugeCandidates.candidates_exactly` | `CIRISHolon.GaugeCandidates` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `GaugeCandidates.candidates_nodup` | `CIRISHolon.GaugeCandidates` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.28 | Theorem 2.15 | The price's coefficient | `KeptLeak.kept_W_one` | `CIRISHolon.KeptLeak` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `EndToEndShort.coefficient` | `CIRISHolon.EndToEndShort` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `EndToEndShort.price_form` | `CIRISHolon.EndToEndShort` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.29 | Theorem 2.16 | The locks | `Locks.ruleMass` | `CIRISHolon.Locks` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Locks.rule_lightest` | `CIRISHolon.Locks` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Locks.rule_second` | `CIRISHolon.Locks` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Locks.rule_third` | `CIRISHolon.Locks` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Locks.gapRatio_bounds` | `CIRISHolon.Locks` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.30 | Theorem 2.17 | The cell and its two portions | `StraightLine.step11_cell_and_two_portions` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.31 | Theorem 2.18 | Relational closure | `RelationalEndToEnd.relational_closure_witness` | `CIRISHolon.RelationalEndToEnd` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
|  |  |  | `RelationalEndToEnd.cyclic_invariant` | `CIRISHolon.RelationalEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `RelationalEndToEnd.cyclic_minimal` | `CIRISHolon.RelationalEndToEnd` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
|  |  |  | `RelationalEndToEnd.cyclic_reversible` | `CIRISHolon.RelationalEndToEnd` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
|  |  |  | `RelationalEndToEnd.polar_link_covariant` | `CIRISHolon.RelationalEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `RelationalEndToEnd.frame_boundary_schedule_one_class` | `CIRISHolon.RelationalEndToEnd` | proved, no sorry | propext, Quot.sound (printed, LEAN_NAMES.tsv) |
|  |  |  | `RelationalEndToEnd.stationary_mixing_requires_distinct_reductions` | `CIRISHolon.RelationalEndToEnd` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
|  |  |  | `RelationalEndToEnd.rank_one_no_CP` | `CIRISHolon.RelationalEndToEnd` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
|  |  |  | `RelationalEndToEnd.heavyDoublet_comm_det` | `CIRISHolon.RelationalEndToEnd` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
| F.32 | Theorem 2.19 | Interior strata | `RelationalEndToEnd.interior_strata` | `CIRISHolon.RelationalEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.33 | Theorem 2.20 | A kick proportional to the mode is a turn | `ForcedThree.kick_proportional_is_turn` | `CIRISHolon.ForcedThree` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.34 | Theorem 2.21 | The factor 27 | `OneSpeed.exchange_forces_27` | `CIRISHolon.OneSpeed` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.35 | Theorem 2.22 | The light families' turn is not the hand | `HandTwoRowsPremised.hand_two_rows_of_measured` | `CIRISHolon.HandTwoRowsPremised` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `HandTwoRowsPremised.hand_two_rows_recovered` | `CIRISHolon.HandTwoRowsPremised` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `EndToEnd.hand_two_rows` | `CIRISHolon.EndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.36 | Theorem 2.23 | The compounded leak | `CompoundKeep.Kb_zero_iff` | `CIRISHolon.CompoundKeep` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.37 | Theorem 2.24 | A longitudinal link keeps the spectrum | `LinkRead.spectrum_kept` | `CIRISHolon.LinkRead` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LinkRead.dress` | `CIRISHolon.LinkRead` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.38 | Theorem 2.25 | The core | `ShortChain2.chain_core` | `CIRISHolon.ShortChain2` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ShortChain2.CoreProp` | `CIRISHolon.ShortChain2` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ShortChain2.short_chain_of_2` | `CIRISHolon.ShortChain2` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `EndToEndShort.short_chain` | `CIRISHolon.EndToEndShort` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.39 | Proposition 2.26 | Counting a cell | `LocalState.CellIdx` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.card_cell_oneWord` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.IndexRule` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.card_labelled` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.card_multiset` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.card_exclusion` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalStateWords.card_words` | `CIRISHolon.LocalStateWords` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `LocalStateWords.table_words_typed` | `CIRISHolon.LocalStateWords` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `LocalStateWords.table_words_sector` | `CIRISHolon.LocalStateWords` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.40 | Theorem 2.27 | The kept reader is needed | `LocalState.walker_kept_not_divisible_walk` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.site_kept_not_divisible_walk` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.41 | Theorem 2.28 | Shared readers | `LocalState.site_walk_not_lone` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.42 | Theorem 2.29 | Three see what pairs do not | `LocalState.walker_joint_triple_sees` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.site_joint_triple_sees` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.JointSeesW` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.rhoPar` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.rhoJ5` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.43 | Proposition 2.30 | The per-walker beat | `LocalState.walker_walk_is_lone` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.44 | Theorem 2.31 | The corrected minus sector | `LocalState.walker_kept_not_divisible_minus_two` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.walker_kept_not_divisible_minus_three` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.walker_kept_not_divisible_le` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.walker_minus_two_fine_sizes` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.45 | Computation C.2 | The third pattern takes with the read | `ShortChain2.chain_measured` | `CIRISHolon.ShortChain2` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `NuThirdRead.takes_with` | `CIRISHolon.NuThirdRead` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.46 | Ruling 2.32 | The share of one act | `EndToEnd.Ruled` | `CIRISHolon.EndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ShortChain2.chain_ruled` | `CIRISHolon.ShortChain2` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.47 | Ruling 2.33 | Light's coupling | `ForceWhole.light_whole` | `CIRISHolon.ForceWhole` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.48 | Ruling 2.34 | The first frame's fill | `EndToEnd.fill_ruled` | `CIRISHolon.EndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.49 | Identification 3.8 | Orbits are nodes | `BeatNodesComplete.nodes_iff` | `CIRISHolon.BeatNodesComplete` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `BeatNodesComplete.nodes_complete` | `CIRISHolon.BeatNodesComplete` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.50 | Proposition 3.13 | Readings beside the chain | `ShortChain2.short_chain_read` | `CIRISHolon.ShortChain2` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ShortChain2.Identifications` | `CIRISHolon.ShortChain2` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.51 | Theorem 4.1 | One generation | `Forced.forced_is_generation` | `CIRISHolon.Forced` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
| F.52 | Theorem 4.2 | The adjoint order is antimatter's step order | `Read.read_order_adj` | `CIRISHolon.Read` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `WalkCPT.cpt_travel` | `CIRISHolon.WalkCPT` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.53 | Theorem 4.3 | Shares by step order | `Locks.antiparticle_frame` | `CIRISHolon.Locks` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.54 | Theorem 4.4 | The reading is forced | `Forced.reading_forced_sm` | `CIRISHolon.Forced` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
| F.55 | Theorem 4.5 | The sixteen is the known code | `SO10Forced.prefix_independent` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `SO10Forced.prefix_generation_one` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.56 | Theorem 4.6 | 2,592 matchings | `SO10Forced.all_maps_per_state` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `SO10Forced.orbit_iff_per_state` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `SO10Forced.per_state_match_in_class` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `SO10Stabiliser.matches_iff_mem_levelStab` | `CIRISHolon.SO10Stabiliser` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `SO10Stabiliser.levelStabEquiv` | `CIRISHolon.SO10Stabiliser` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `SO10Stabiliser.level_sizes` | `CIRISHolon.SO10Stabiliser` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `SO10Stabiliser.card_levelStab` | `CIRISHolon.SO10Stabiliser` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.57 | Theorem 4.7 | Parity is the frame's cosine sign | `Forced.forced_iff_phase` | `CIRISHolon.Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Forced.odd_iff_phase` | `CIRISHolon.Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.58 | Theorem 4.8 | Six symmetries | `SO10Forced.walk_compatible_six` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.59 | Theorem 4.9 | The cone within residuals | `ConeQuant.cone_within` | `CIRISHolon.ConeQuant` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.60 | Proposition 4.10 | The species set | `Species.species_card` | `CIRISHolon.Species` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `Species.cone_sum_iff` | `CIRISHolon.Species` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.61 | Theorem 4.11 | A contact applied once does not turn | `ContactTurn.meet_frame_turn_iff` | `CIRISHolon.ContactTurn` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `ContactTurn.constant_kick_iff` | `CIRISHolon.ContactTurn` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.62 | Theorem 4.12 | No lone third | `HeldPatterns.held_no_lone_third` | `CIRISHolon.HeldPatterns` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Paid7.one_place_shares_27` | `CIRISHolon.Paid7` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.63 | Proposition 4.13 | The origin does not turn | `Forced.origin_no_turn` | `CIRISHolon.Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.64 | Proposition 4.14 | Independent stiffness | `ContactEndToEnd.independent_stiffness` | `CIRISHolon.ContactEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.65 | Prediction 5.26 | The ripples' tilt | `RipplesTilt.window_ns` | `CIRISHolon.RipplesTilt` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.66 | Prediction 5.27 | The cell | `ClosedGroup.cell_of_sixteen` | `CIRISHolon.ClosedGroup` | proved, no sorry | at most the standard three (the audit's namespace sweep) |

Convergent formal results in other repositories, cited by name (not checked by this view, which reads only this tree):

| result | repository | declaration |
|---|---|---|
| Theorem 2.29 | CIRISOntology | `Core.Third.pairwise_blind_to_parity` |
| Theorem 2.29 | CIRISOntology | `Core.Third.third_sees_parity` |

66 results, 187 declarations; 66 proved, 0 owed.

## Appendix C. Computations

Each row is a computation of the body: the frozen stake it was run under, the commit at which the stake was frozen, the instrument and its digest where the results record them, the results file with its SHA-256 (first 12 hex digits), and the command that reproduces it where the results give one.

| result | stake | frozen at | instrument (digest) | results (sha-256) | reproduce |
|---|---|---|---|---|---|
| Computation C.1 (The local state, A9a) | `conformance/unify/A9A_LOCAL_STATE_STAKE_2.md` | `2082dcf2` | not recorded in the results' head | `conformance/unify/A9A_LOCAL_STATE_RESULTS.md` (`d90ae22d3b86`) | not given in the results |
| Computation C.2 (The third pattern takes with the read) | none named | `2b5cc8f0` | not recorded in the results' head | `conformance/unify/NU_DOSE1_RESULTS_A8.md` (`6a1c206a4a27`) | not given in the results |
| Computation C.4 (SO10-FORCED-1) | `conformance/unify/SO10_FORCED_STAKE.md` | `7c4b7330` | not recorded in the results' head | `conformance/unify/SO10_FORCED1_RESULTS.md` (`ce8be168588a`) | not given in the results |
| Theorem 4.9 (The cone within residuals) | `conformance/unify/B16A_CONE_THEOREM_STAKE.md` | `530c4e2b` | not recorded in the results' head | `conformance/unify/B16A_CONE_WITHIN_RESULTS.md` (`296a5b5e9405`) | not given in the results |
| Proposition 4.10 (The species set) | `conformance/unify/B14A_SPECIES_STAKE.md` | `19c80c22` | not recorded in the results' head | `conformance/unify/B14A_SPECIES_RESULTS.md` (`98d0a05f3ad9`) | not given in the results |
| Theorem 4.11 (A contact applied once does not turn) | `conformance/unify/F3A_G6_STAKE.md` | `4036538e` | not recorded in the results' head | `conformance/unify/F3A_G6_CONTACT_TURN_RESULTS.md` (`8eb4a9cb4f45`) | not given in the results |
| Computation C.5 (HOP-READ-1) | `conformance/unify/HOP_READ1_STAKE.md` | `44a2e349` | `kept_read1/kernel/fork.wasm` (`3b92a917`) | `conformance/unify/HOP_READ1_RESULTS.md` (`70a1855a6370`) | not given in the results |
| Computation C.6 (The meeting at the engine's cadence, A9b-1) | `conformance/unify/A9B_ENCOUNTER1_STAKE.md` | `0b819434` | not recorded in the results' head | `conformance/unify/A9B_ENCOUNTER1_RESULTS.md` (`1a6f017ec9f0`) | not given in the results |
| Computation C.7 (M1) | none named | not found | not recorded in the results' head | `conformance/m1/REPLAY_RESULTS.md` (`e5ea510e86c6`) | not given in the results |
| Prediction 5.21 (Dark matter over baryons) | `conformance/unify/WORD_COST1_STAKE.md` | `c4e9643c` | not recorded in the results' head | `conformance/unify/WORD_COST_RESULTS.md` (`b7369e69e39d`) | not given in the results |
| Prediction 5.23 (The frame's cosmology as one point) | `conformance/unify/COSMO_POINT1_STAKE.md` | `85f375c5` | not recorded in the results' head | `conformance/unify/COSMO_POINT1_RESULTS.md` (`1bbcc24ed0a6`) | not given in the results |
| Prediction 5.24 (One coupling) | none named | not found | not recorded in the results' head | `conformance/unify/TABLE_ROWS2_RESULTS.md` (`113e995c85e0`) | not given in the results |
| Prediction 5.25 (The Higgs) | `conformance/unify/HIGGS2_STAKE.md` | `b0793e72` | not recorded in the results' head | `conformance/unify/HIGGS2_RESULTS.md` (`39210817ad27`) | not given in the results |
| Prediction 5.28 (Dark energy's share today) | `conformance/omega/FRAME_DERIVE1_STAKE.md` | not found | not recorded in the results' head | `conformance/omega/FRAME_DERIVE1_RESULTS.md` (`b11c66b74fd2`) | not given in the results |
| Prediction 5.29 (The join at rank one) | `conformance/unify/RANK_JOIN1_STAKE.md` | `1d7329fc` | not recorded in the results' head | `conformance/unify/RANK_JOIN1_RESULTS.md` (`7b5119d9608e`) | not given in the results |
| Prediction 5.30 (The top at the join) | `conformance/unify/THIRD_JOIN1_STAKE.md` | `13a8fe73` | not recorded in the results' head | `conformance/unify/THIRD_JOIN1_RESULTS.md` (`118da82985ad`) | not given in the results |

Records the results are read from that are neither a run nor a stake, with their SHA-256 at the snapshot:

| result | record (sha-256) |
|---|---|
| Definition 1.10 (The engine's reader) | `STEELMAN.md` (`2035c59dc8a0`) |
| Computation C.3 (The price) | `conformance/unify/LORENTZ3C_ROUTE_R.md` (`ae664e27a9bc`) |
| Computation C.3 (The price) | `conformance/unify/END_TO_END_SHORT_2.md` (`ad84393685ef`) |
| Ruling 2.32 (The share of one act) | `conformance/unify/FORCE_WHOLE.md` (`626dfd04103d`) |
| Ruling 2.33 (Light's coupling) | `conformance/unify/FORCE_WHOLE.md` (`626dfd04103d`) |
| Ruling 2.34 (The first frame's fill) | `conformance/omega/FIRST_FILL_RATE_NOTE.md` (`ee2817cf2b0b`) |
| Computation C.7 (M1) | `conformance/m1/M1_STANDING.md` (`a081a83ad2f9`) |
| Computation C.7 (M1) | `conformance/m1/iii_rate/CI_RUN_50491004804.log` (`b1923dd9a673`) |
| Prediction 5.4 (The three neutrino masses and their sum) | `STEELMAN.md` (`2035c59dc8a0`) |
| Prediction 5.4 (The three neutrino masses and their sum) | `papers/VI.md` (`860dca2c7a09`) |
| Prediction 5.5 (The neutrino is its own antiparticle) | `STEELMAN.md` (`2035c59dc8a0`) |
| Prediction 5.6 (The proton) | `STEELMAN.md` (`2035c59dc8a0`) |
| Prediction 5.7 (Primordial gravitational waves) | `STEELMAN.md` (`2035c59dc8a0`) |
| Prediction 5.7 (Primordial gravitational waves) | `conformance/omega/FIRST_RIPPLES_NOTE.md` (`ba88e67d00b6`) |
| Prediction 5.8 (Thermal gravitons and extra radiation) | `conformance/unify/END_TO_END_SHORT_2.md` (`ad84393685ef`) |
| Prediction 5.9 (Charge off the thirds) | `STEELMAN.md` (`2035c59dc8a0`) |
| Prediction 5.10 (Dark energy) | `STEELMAN.md` (`2035c59dc8a0`) |
| Prediction 5.11 (Dark matter) | `STEELMAN.md` (`2035c59dc8a0`) |
| Prediction 5.12 (The tau coupling at unification) | `STEELMAN.md` (`2035c59dc8a0`) |
| Prediction 5.14 (The three families) | `STEELMAN.md` (`2035c59dc8a0`) |
| Prediction 5.16 (Superpartners) | `STEELMAN.md` (`2035c59dc8a0`) |
| Prediction 5.19 (Ratio of the neutrino gaps) | `conformance/unify/COSMOLOGY_THRESHOLDS_RULINGS.md` (`46f679cb3499`) |
| Prediction 5.21 (Dark matter over baryons) | `STEELMAN.md` (`2035c59dc8a0`) |
| Prediction 5.22 (The background universe from eta alone) | `conformance/unify/TABLE_ROWS1_NOTE.md` (`8aa8e24a871a`) |
| Prediction 5.22 (The background universe from eta alone) | `STEELMAN.md` (`2035c59dc8a0`) |
| Prediction 5.26 (The ripples' tilt) | `papers/VI.md` (`860dca2c7a09`) |
| Prediction 5.27 (The cell) | `conformance/unify/CLOSED_GROUP.md` (`db82e9d5f5d1`) |
| Prediction 5.29 (The join at rank one) | `STEELMAN.md` (`2035c59dc8a0`) |

## Appendix P. Preregistration

Each frozen stake the paper cites, with its freeze commit and date, and whether a results file reads it. A sealed stake is listed by its question only; it is not opened.

| stake | question | frozen | commit | read |
|---|---|---|---|---|
| `conformance/omega/BELL1_STAKE.md` | BELL-1 stake: how non-local is the walk, in correlation and in reach? (sealed) | 2026-12-04 | `98bb83ab` | sealed, not opened |
| `conformance/omega/FRAME_DERIVE1_STAKE.md` | FRAME-DERIVE-1 stake: the sector offset from one rule, and the record's energy as an identity | not frozen (no FROZEN in its head) | not found | read (`FRAME_DERIVE1_RESULTS.md`) |
| `conformance/omega/FRAME_ORIENT1_STAKE.md` | FRAME-ORIENT-1 — the lattice's orientation and rest frame, read from the walk's own dispersion | 2026-12-06 | `1f56a5be` | unread |
| `conformance/omega/HELD_READS2_STAKE.md` | HELD-READS-2 stake: a held state on the spinor, and the momentum the read exchanges with it | 2026-12-03 | `31f9c6b2` | unread |
| `conformance/omega/NU_GAPS1_STAKE.md` | NU-GAPS-1 stake: the ratio of the two neutrino mass gaps, frozen before the next measurement | 2026-12-06 | `fbbae90b` | unread |
| `conformance/omega/READ1_STAKE.md` | READ-1 stake: which rule, traced, yields the banked read | 2026-12-04 | `f266b48e` | unread |
| `conformance/omega/RIPPLES1_STAKE.md` | RIPPLES-1 stake: which state at the walk's first frame carries the large-scale scalar spectrum, and with what slope (sealed) | 2026-12-08 | `0eaaf168` | sealed, not opened |
| `conformance/omega/RIPPLES2_STAKE.md` | RIPPLES-2 stake: the ladder of ripples a tripling turn gives (sealed) | 2026-12-08 | `f623eba8` | sealed, not opened |
| `conformance/omega/RIPPLES3_STAKE.md` | RIPPLES-3 stake: the ladder under the doubling history the walk can carry (sealed) | 2026-12-08 | `3b60525e` | sealed, not opened |
| `conformance/unify/A9A_LOCAL_STATE_STAKE_2.md` | A9a: the local state of a cell, the state of the set of occupants with its reader (LOCAL-STATE-2). FROZEN 2026-12-19 under the research lead's standing approval (the text is draft 2, mend 4) | 2026-12-19 | `2082dcf2` | read (`A9A_LOCAL_STATE_RESULTS.md`) |
| `conformance/unify/A9B_ENCOUNTER1_STAKE.md` | A9b-1: the lone beat at the engine's cadence, and two walkers under one meeting rule (ENCOUNTER-1). FROZEN 2026-12-19 under the research lead's standing approval (the text is draft 4, mend 2 and N1) | 2026-12-19 | `0b819434` | read (`A9B_ENCOUNTER1_RESULTS.md`) |
| `conformance/unify/B14A_SPECIES_STAKE.md` | B14a: the species set S, its membership, its extension and its plug into B16a. FROZEN 2026-12-19 under the research lead's standing approval | 2026-12-19 | `19c80c22` | read (`B14A_SPECIES_RESULTS.md`) |
| `conformance/unify/B16A_CONE_THEOREM_STAKE.md` | B16a: the cone theorem with residuals (CONE-WITHIN). FROZEN 2026-12-18 by the research lead's word | 2026-12-18 | `530c4e2b` | read (`B16A_CONE_WITHIN_RESULTS.md`) |
| `conformance/unify/BANDPRICE_DIAL1_STAKE.md` | BANDPRICE-DIAL-1 stake: the band price under a one-direction drive, uniform (arm H), electron only (arm E) and windowed (arm W) | 2026-12-03 | `06a944a0` | unread |
| `conformance/unify/CELL_BEAT3_STAKE.md` | CELL-BEAT-3 stake: the wall held by a pump equal to the turn, read at the standing strengths and in the limit of small strength, against the record's cells | 2026-12-13 | `a89f1a00` | unread |
| `conformance/unify/CELL1B_STAKE.md` | CELL1B stake: the boson weights of the species total, computed in the engine | 2026-11-30 | `1f988687` | unread |
| `conformance/unify/COSMO_POINT1_STAKE.md` | COSMO-POINT-1: the frame's background as one point against the survey's distances | 2026-12-09 | `85f375c5` | read (`COSMO_POINT1_RESULTS.md`) |
| `conformance/unify/F3A_G6_STAKE.md` | F3a (G6): what a contact must do to turn the walk, and whether a meeting of two can. STAKE. FROZEN 2026-12-19 under the research lead's standing approval (the text is draft 5) | 2026-12-19 | `4036538e` | read (`F3A_G6_CONTACT_TURN_RESULTS.md`) |
| `conformance/unify/HAND3_STAKE.md` | HAND-3: light's response on the beat with the read in the loop | 2026-12-09 | `0a2ae3be` | unread |
| `conformance/unify/HIGGS2_STAKE.md` | HIGGS-2 stake: the light Higgs with multi-TeV stops, and the heavy-Higgs and rare-B limits, at the split spectrum's root and at SPECTRUM-1's 3,851 survivors | 2026-12-14 | `b0793e72` | read (`HIGGS2_RESULTS.md`) |
| `conformance/unify/HOP_READ1_STAKE.md` | HOP-READ-1 stake (FROZEN 2026-12-15): the third pair's take on the beat, the reader turned at every hop | 2026-12-15 | `44a2e349` | read (`HOP_READ1_RESULTS.md`) |
| `conformance/unify/JOIN_RATE2_STAKE.md` | JOIN-RATE-2: the reader's rate at the join by GGS's own integrals at the join's coupling, and the one tan beta it gives | 2026-12-14 | `e386291c` | unread |
| `conformance/unify/LORENTZ3D_STAKE.md` | LORENTZ-3D: the partners on the beat, with light on the beat's first band | 2026-12-03 | `2b771103` | unread |
| `conformance/unify/NU_DOSE1_STAKE.md` | NU-DOSE-1 stake (FROZEN 2026-12-14): which member of the third orbit the moving read takes more from, and the dose law | 2026-12-14 | `e2b30e3e` | read (`NU_DOSE1_RESULTS.md`, `NU_DOSE1_RESULTS_A4.md`, `NU_DOSE1_RESULTS_A5.md`, `NU_DOSE1_RESULTS_A7.md`, `NU_DOSE1_RESULTS_A8.md`) |
| `conformance/unify/PRICE_FORM2_STAKE.md` | PRICE-FORM-2 stake (FROZEN 2026-12-07 at G-ORDER step 2): does the frame's own cut pay 32/9 to 1e-6, read on a ladder that takes every setting of the point rule to its limit except R_IN, the stencil's order, the fold search and the photon's 1 - s s formula | 2026-12-07 | `78fc675b` | unread |
| `conformance/unify/RANK_JOIN1_STAKE.md` | RANK-JOIN-1 stake (FROZEN 2026-12-07): rank one against the join, one coupling, one crossing | 2026-12-07 | `1d7329fc` | read (`RANK_JOIN1_RESULTS.md`) |
| `conformance/unify/SO10_FORCED_STAKE.md` | A12: how much of one generation's Spin(10) sixteen the walk forces, and how much is chosen or inherited (SO10-FORCED-1). FROZEN 2026-12-19 under the research lead's standing approval (the text is draft 4) | 2026-12-19 | `7c4b7330` | read (`SO10_FORCED1_RESULTS.md`) |
| `conformance/unify/THIRD_JOIN1_STAKE.md` | THIRD-JOIN-1 stake (FROZEN 2026-12-13): the unified coupling as one share of three, read at the top and at the join | 2026-12-13 | `13a8fe73` | read (`THIRD_JOIN1_AMEND4_RESULTS.md`, `THIRD_JOIN1_AMEND_RESULTS.md`, `THIRD_JOIN1_RESULTS.md`) |
| `conformance/unify/TURN_ONE2_STAKE.md` | TURN-ONE-2: the six copies' ratios at the hand's size, each line reading one level's rate from a start on the form's own vector | 2026-12-15 | `be0fad90` | unread |
| `conformance/unify/WEAK1_STAKE.md` | WEAK-1 stake: the reversal amplitude carries SU(2) x U(1) charge | 2026-11-30 | `e12be0fc` | unread |
| `conformance/unify/WEAK1B_STAKE.md` | WEAK-1B stake: the two readings the first arms showed to need a different instrument setting | 2026-11-30 | `b19b4cd2` | unread |
| `conformance/unify/WORD_COST1_STAKE.md` | WORD-COST-1 stake: does a closed set of words cost the same per word to hold? (sealed) | 2026-12-07 | `c4e9643c` | sealed, not opened |
| `conformance/unify/WORD_COST2_STAKE.md` | WORD-COST-2 stake: the cost of a word as its held squared charge, on the same carrier (sealed) | 2026-12-07 | `a70bc459` | sealed, not opened |
| `conformance/unify/WORD_COST3_STAKE.md` | WORD-COST-3 stake: the cost of a closed set, read as one group (sealed) | 2026-12-07 | `522c365f` | sealed, not opened |
| `conformance/unify/WORLDS_CENSUS1_STAKE.md` | WORLDS-CENSUS-1 stake | 2026-12-04 | `7618568d` | unread |
| `engine/kernel/KBENCH1_STAKE.md` | KBENCH-1: the kernel against the Rust ladder, side by side, tier by tier (stake) | 2026-12-04 | `3c0b45f2` | unread |

36 stakes: 35 frozen, 13 read, 16 frozen and unread, 7 sealed.

## Appendix D. Dependencies

For each result, the results of this paper it uses: stated in its marker, named in the code of its Lean declarations (Lean), named on its stake's witness line (witness), or reached through the evidence graph, a record grounding on it resting on a record grounding on the other (graph).

| result | uses |
|---|---|
| Definition 1.1 (Grid) | Definition 1.3 (Lean); Definition 1.5 (Lean); Definition 1.6 (Lean); Definition 1.7 (Lean); Definition 1.11 (Lean); Definition 1.12 (Lean) |
| Definition 1.2 (Spin rule) | Definition 1.1 (Lean); Definition 1.3 (Lean) |
| Definition 1.3 (Step) | Definition 1.1 (Lean); Definition 1.2 (Lean) |
| Proposition 1.4 (Steps add) | Definition 1.3 (stated, Lean); Definition 1.1 (Lean); Definition 1.2 (Lean) |
| Definition 1.5 (Frame) | Definition 1.1 (Lean) |
| Definition 1.6 (Beat) | Definition 1.5 (Lean); Definition 1.1 (Lean); Theorem 2.3 (Lean) |
| Definition 1.7 (Read and reader) | none |
| Proposition 1.8 (Reads stack) | Definition 1.7 (stated, Lean) |
| Definition 1.9 (Kept and fresh reader) | none |
| Definition 1.10 (The engine's reader) | Definition 1.9 (stated); Definition 1.7 (stated, Lean); Definition 1.6 (Lean) |
| Definition 1.11 (Words) | Definition 1.1 (Lean); Definition 1.6 (Lean); Definition 1.12 (Lean) |
| Definition 1.12 (The one parity and the charges) | Definition 1.11 (Lean) |
| Definition 1.13 (Corners) | Definition 1.1 (Lean) |
| Theorem 2.1 (Top speed) | Definition 1.5 (stated, Lean); Proposition 1.4 (stated); Definition 1.2 (Lean); Definition 1.1 (Lean) |
| Theorem 2.2 (A frame crosses its cell) | Definition 1.6 (stated, Lean); Definition 1.1 (stated, Lean) |
| Theorem 2.3 (Three frames, one beat) | Definition 1.6 (stated, Lean); Definition 1.1 (Lean) |
| Theorem 2.4 (Three copies) | none |
| Theorem 2.5 (Speed bound) | none |
| Theorem 2.6 (Thirds make the whole only on one kept reader) | Proposition 1.8 (stated, Lean); Definition 1.10 (stated); Definition 1.7 (Lean) |
| Theorem 2.7 (Thirds) | Theorem 2.3 (stated) |
| Theorem 2.8 (The kept reader's leak) | none |
| Theorem 2.9 (Antimatter's order) | Theorem 4.2 (Lean); Theorem 4.3 (Lean) |
| Theorem 2.10 (The corners are still) | Definition 1.13 (stated); Definition 1.5 (Lean) |
| Theorem 2.11 (Sixteen) | Definition 1.12 (stated); Definition 1.11 (stated) |
| Theorem 2.12 (Squared charge) | Definition 1.12 (stated, Lean); Definition 1.11 (Lean) |
| Theorem 2.13 (Thirty-six wells) | Definition 1.1 (Lean); Identification 3.8 (Lean) |
| Theorem 2.14 (The gauge group) | Definition 1.11 (Lean); Definition 1.12 (Lean) |
| Theorem 2.15 (The price's coefficient) | none |
| Theorem 2.16 (The locks) | none |
| Theorem 2.17 (The cell and its two portions) | Definition 1.6 (Lean) |
| Theorem 2.18 (Relational closure) | none |
| Theorem 2.19 (Interior strata) | Theorem 2.2 (stated); Definition 1.1 (Lean); Definition 1.6 (Lean) |
| Theorem 2.20 (A kick proportional to the mode is a turn) | none |
| Theorem 2.21 (The factor 27) | none |
| Theorem 2.22 (The light families' turn is not the hand) | none |
| Theorem 2.23 (The compounded leak) | none |
| Theorem 2.24 (A longitudinal link keeps the spectrum) | none |
| Theorem 2.25 (The core) | Theorem 2.1 (stated, Lean); Theorem 2.2 (stated, Lean); Theorem 2.3 (stated, Lean); Theorem 2.4 (stated, Lean); Theorem 2.5 (stated, Lean); Theorem 2.6 (stated, Lean); Theorem 2.7 (stated, Lean); Theorem 2.8 (stated, Lean); Theorem 2.9 (stated, Lean); Theorem 2.10 (stated, Lean); Theorem 2.11 (stated, Lean); Theorem 2.12 (stated, Lean); Theorem 2.13 (stated, Lean); Theorem 2.14 (stated, Lean); Theorem 2.15 (stated, Lean); Theorem 2.16 (stated, Lean); Theorem 2.17 (stated, Lean); Theorem 2.18 (stated, Lean); Theorem 2.19 (stated, Lean); Theorem 2.20 (stated, Lean); Theorem 2.21 (stated, Lean); Theorem 2.22 (stated, Lean); Theorem 2.23 (stated, Lean); Theorem 2.24 (stated, Lean); Definition 1.1 (Lean); Definition 1.5 (Lean); Definition 1.6 (Lean); Definition 1.7 (Lean); Definition 1.11 (Lean); Definition 1.12 (Lean); Ruling 2.32 (Lean); Computation C.2 (Lean); Ruling 2.34 (Lean) |
| Proposition 2.26 (Counting a cell) | none |
| Theorem 2.27 (The kept reader is needed) | Definition 1.9 (stated, Lean) |
| Theorem 2.28 (Shared readers) | Definition 1.9 (stated, Lean) |
| Theorem 2.29 (Three see what pairs do not) | Definition 1.9 (stated, Lean) |
| Proposition 2.30 (The per-walker beat) | Definition 1.9 (stated, Lean) |
| Computation C.1 (The local state, A9a) | Theorem 2.27 (stated); Theorem 2.28 (stated); Theorem 2.29 (stated); Proposition 2.30 (stated); Proposition 2.26 (stated); Proposition 1.8 (witness); Theorem 2.6 (witness) |
| Theorem 2.31 (The corrected minus sector) | Theorem 2.27 (stated); Definition 1.9 (Lean) |
| Computation C.2 (The third pattern takes with the read) | Theorem 2.6 (stated); Theorem 4.3 (witness) |
| Computation C.3 (The price) | Theorem 2.15 (stated) |
| Ruling 2.32 (The share of one act) | Definition 1.1 (Lean); Ruling 2.34 (Lean) |
| Ruling 2.33 (Light's coupling) | none |
| Ruling 2.34 (The first frame's fill) | Theorem 2.7 (stated); Ruling 2.32 (Lean) |
| Identification 3.1 (Top speed is light) | Theorem 2.1 (stated); Theorem 2.5 (stated) |
| Identification 3.2 (Thirds are charge) | Theorem 2.7 (stated) |
| Identification 3.3 (Read first is antimatter) | Theorem 2.9 (stated) |
| Identification 3.4 (Sixteen is a generation) | Theorem 2.11 (stated); Theorem 2.14 (stated) |
| Identification 3.5 (Corners are the price's coefficient) | Theorem 2.15 (stated) |
| Identification 3.6 (Copies are families) | Theorem 2.4 (stated) |
| Identification 3.7 (The rule is the neutrino masses) | Theorem 2.16 (stated) |
| Identification 3.8 (Orbits are nodes) | Theorem 2.13 (stated, Lean); Definition 1.1 (Lean) |
| Identification 3.9 (The share is the unified coupling) | Ruling 2.32 (stated) |
| Identification 3.10 (The reader is forced) | Definition 1.10 (stated) |
| Identification 3.11 (Origin words are leptons) | Theorem 2.11 (stated) |
| Identification 3.12 (Light is in the first band) | Theorem 2.3 (stated) |
| Proposition 3.13 (Readings beside the chain) | Theorem 2.25 (stated, Lean); Ruling 2.32 (Lean) |
| Theorem 4.1 (One generation) | Theorem 2.11 (stated); Definition 1.12 (stated) |
| Theorem 4.2 (The adjoint order is antimatter's step order) | Theorem 2.9 (stated) |
| Theorem 4.3 (Shares by step order) | Theorem 4.2 (stated) |
| Theorem 4.4 (The reading is forced) | Theorem 4.1 (stated, Lean); Theorem 2.14 (stated) |
| Computation C.4 (SO10-FORCED-1) | Theorem 4.5 (stated); Theorem 4.6 (stated); Theorem 4.7 (stated, witness); Theorem 4.8 (stated) |
| Theorem 4.5 (The sixteen is the known code) | Definition 1.12 (stated) |
| Theorem 4.6 (2,592 matchings) | Theorem 4.5 (stated); Definition 1.12 (Lean) |
| Theorem 4.7 (Parity is the frame's cosine sign) | Definition 1.12 (stated, Lean); Definition 1.13 (stated, Lean) |
| Theorem 4.8 (Six symmetries) | Theorem 4.5 (stated); Definition 1.11 (Lean); Definition 1.12 (Lean) |
| Theorem 4.9 (The cone within residuals) | Proposition 4.14 (witness); Theorem 2.6 (witness) |
| Proposition 4.10 (The species set) | Theorem 4.9 (stated); Proposition 4.14 (witness); Theorem 2.6 (witness); Theorem 2.18 (witness) |
| Theorem 4.11 (A contact applied once does not turn) | Theorem 2.20 (stated, witness); Theorem 2.18 (witness); Theorem 2.6 (witness) |
| Computation C.5 (HOP-READ-1) | Definition 1.10 (stated); Theorem 2.6 (stated) |
| Computation C.6 (The meeting at the engine's cadence, A9b-1) | Definition 1.10 (stated); Theorem 2.27 (stated); Theorem 2.29 (stated); Theorem 2.6 (witness); Theorem 2.18 (witness) |
| Theorem 4.12 (No lone third) | Theorem 2.7 (stated); Definition 1.1 (Lean) |
| Proposition 4.13 (The origin does not turn) | Theorem 2.7 (stated); Theorem 2.23 (stated); Definition 1.13 (Lean) |
| Proposition 4.14 (Independent stiffness) | Theorem 4.9 (stated) |
| Computation C.7 (M1) | none |
| Prediction 5.1 (Ratio of the two neutrino mass gaps, normal ordering) | Theorem 2.16 (stated); Identification 3.7 (stated) |
| Prediction 5.2 (The two gaps) | Theorem 2.16 (stated) |
| Prediction 5.3 (The neutrino ordering) | Theorem 2.16 (stated) |
| Prediction 5.4 (The three neutrino masses and their sum) | Theorem 2.16 (stated); Identification 3.7 (stated) |
| Prediction 5.5 (The neutrino is its own antiparticle) | none |
| Prediction 5.6 (The proton) | none |
| Prediction 5.7 (Primordial gravitational waves) | none |
| Prediction 5.8 (Thermal gravitons and extra radiation) | none |
| Prediction 5.9 (Charge off the thirds) | Theorem 2.7 (stated); Theorem 4.12 (stated) |
| Prediction 5.10 (Dark energy) | none |
| Prediction 5.11 (Dark matter) | Theorem 2.12 (stated) |
| Prediction 5.12 (The tau coupling at unification) | none |
| Prediction 5.13 (The lattice's orientation) | none |
| Prediction 5.14 (The three families) | Theorem 2.4 (stated); Identification 3.6 (stated); Theorem 2.11 (witness); Theorem 2.20 (witness) |
| Prediction 5.15 (The price of light's speed, from the beat alone) | Theorem 2.15 (stated); Computation C.3 (stated); Identification 3.12 (stated) |
| Prediction 5.16 (Superpartners) | none |
| Prediction 5.17 (The sealed questions) | none |
| Prediction 5.18 (Stakes on the walk and the kernel) | Proposition 4.13 (witness) |
| Prediction 5.19 (Ratio of the neutrino gaps) | Theorem 2.16 (stated) |
| Prediction 5.20 (The two gaps) | Theorem 2.16 (stated) |
| Prediction 5.21 (Dark matter over baryons) | Theorem 2.12 (stated) |
| Prediction 5.22 (The background universe from eta alone) | Theorem 2.12 (stated) |
| Prediction 5.23 (The frame's cosmology as one point) | Theorem 2.17 (witness) |
| Prediction 5.24 (One coupling) | none |
| Prediction 5.25 (The Higgs) | none |
| Prediction 5.26 (The ripples' tilt) | none |
| Prediction 5.27 (The cell) | Theorem 2.17 (stated) |
| Prediction 5.28 (Dark energy's share today) | Theorem 2.17 (stated) |
| Prediction 5.29 (The join at rank one) | none |
| Prediction 5.30 (The top at the join) | none |

## Appendix W. The words

The words of this paper are the record's. This table is copied from the philological backpass
(`PHILOLOGY_BACKPASS.md`: "The words of the ground" for read and reader, "The words of the walk", "The words of the beat"
for antimatter, parity, generation, copy, family and gauge, "The standing words" for well), with its verdicts: KEEP,
GLOSS or AMEND. It is copied, not generated.

| word | what it meant before | what it names here | verdict |
|---|---|---|---|
| walk | Old English *wealcan*, to roll; by 1200, to go on foot; Pearson's random walk (1905); the quantum walk of Aharonov, Davidovich and Zagury (1993) | everything moves by steps, one cell at a time | KEEP |
| frame | Old English *framian*, to make headway; a structure that holds a thing together | one step forward of everything, a travel and a read | KEEP |
| beat | Old English *bēatan*, to strike; the stroke that marks time in music | three frames, the long step falling on each direction once | AMEND: the frame is the step, three steps make the beat |
| hop | Old English *hoppian*, to spring | one conditional shift of the walk | KEEP |
| step | Old English *stæpe*, a pace | a frame is five steps, a beat fifteen | AMEND: "sub-step" becomes "step" on plain pages |
| turn | Latin *tornare*, to round off on a lathe | the three directions moved one place | KEEP |
| mirror | Latin *mirari*, to look at | the frame's steps, 1, 2, 3, 2, 1, are their own mirror image | KEEP |
| speed | Old English *spēd*, success, getting on well | the top speed is one cell per frame | KEEP |
| bound | Old French *bodne*, a boundary stone | nothing passes one cell per frame | KEEP |
| read | Old English *rǣdan*, to counsel, to solve; Latin *legere*, to gather | a meeting between a thing and what it sits in | GLOSS: "things read each other" |
| keep | Late Old English *cēpan*, to seize, to hold; the innermost tower of a castle | what a read leaves whole along its axis | AMEND: $e$ is the read's keep, not its strength |
| reader | Old English *rǣdere*, one who reads | the one that reads and the one being read: the kept two-state bit, turned by the same read that turns the thing it reads; kept across the beat | KEEP: things read each other |
| axis | Latin *axis*, the axle a wheel turns on | the one direction a read leaves alone | KEEP |
| travel | Old French *travailler*, to toil | the half of the frame in which a thing works its way outward | KEEP |
| third | Old English *þridda*, one part of three alike | one frame of the three before the read | KEEP |
| charge | Late Latin *carricare*, to load a cart | where in the beat a thing is read | KEEP, as the frame's reading |
| colour | Latin *color*, the surface a thing shows | which phase of the beat a quark rides | GLOSS |
| phase | Greek *phasis*, a showing; a face of the Moon | one of the three faces the beat shows in turn | GLOSS: "a phase of the beat" |
| sequence | Latin *sequi*, to follow | the order of the three phases; matter one order, antimatter the other | GLOSS: "the same three frames, read in the other order" |
| antimatter | Greek *anti*, against, and matter; Schuster (1898), Dirac (1928) | the frame read before its travel, $(RT)^\dagger = T^\dagger R$ | GLOSS: the other order, never "negative matter" or "the mirror image" |
| parity | Latin *paritas*, equality; evenness of a number; Wigner's left-right exchange (1927) | an even number of minus signs among a word's five bits | GLOSS: the count's evenness, never the mirror |
| generation | Latin *generatio*, a begetting; one step of descent | the sixteen allowed words, one Standard Model set | GLOSS: "one set of sixteen" |
| copy | Latin *copia*, plenty; a transcript | the walk placed again on each of three classes of sites | KEEP |
| family | Latin *familia*, the household | the three copies, read as nature's three families | GLOSS: "the three copies" until the reading is read |
| gauge | Old North French *gauge*, a measuring rod; Weyl (1918) | the group of the rules: 4 of 132 candidates are consistent | GLOSS: say which sense |
| well | Old English *wella*, a spring; a hollow a thing falls into | a node: eight on a frame, 36 on the beat | GLOSS: "a well is a node" |
| word | five bits | three say which phases come before the read, two which beat; the code is Baez and Huerta's and Wilczek and Zee's | KEEP, with the credit |
| bit | a piece bitten off; Tukey's binary digit (1947), Shannon's unit (1948) | one difference | GLOSS: "a difference, not a thing stored" |
| cell | Latin *cella*, a small room; Hooke's rooms in cork (1665) | the smallest place | KEEP |
| node | Latin *nodus*, a knot | a momentum where the walk's gap closes: eight on a frame, 36 on the beat | KEEP, off the plain pages |
| price | Latin *pretium*, worth | what an interacting particle pays in speed, $0.0205$ per unit of coupling | KEEP |
| return | Old French *retorner*, to turn back | a pattern again exactly what it was | KEEP |
| light, matter | *materia*, timber, building stuff | matter is what turns around and is read; light is what goes on unread | KEEP |
| record | Latin *recordari*, to bring back to the heart | what is kept and can be brought back | KEEP |
| adjoint | Latin *adiungere*, to join to | the read run backward | KEEP, in the papers |
| class | Latin *classis*, the divisions of the Roman people | every read over all axes and keeps, one kind of operation | GLOSS |
| holon | Koestler (1967), Greek *holos*, whole | a whole that is also a part | KEEP |

The three-phase picture is the backpass's ("The picture at the centre: three phases"): three phases a third of a turn
apart are three frames with the directions turned, a balanced load is one of each colour, and swapping two wires is the
beat read backward. The picture says nothing about the speed of light.
