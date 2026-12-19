# One walk: the object, its constants, and what they are named

Eric Moore, Independent researcher · 19 December 2026

*Version 2, 19 December 2026. Archived snapshot: repository github.com/CIRISAI/CIRISHolon at the tag the DOI record names. The appendices name the commit they were generated at; its Lean, code and records are those of the tag.*

**Abstract.** We define one object: a reversible walk on a grid of cells, built from steps of half a cell, five steps to
a frame and three frames to a beat, with a two-state reader turned by each frame's read and kept across the beat, and
words of five bits under one parity. Twenty-four results are proved and checked in Lean 4 and hold together as one
checked statement with no hypothesis. Twelve follow from the definitions: a top speed of one cell a frame, a frame that
crosses its cell, three frames that make the three directions alike, thirds that make a whole bit only on one kept
reader, a closed group of three that holds exact thirds, eight still corners, sixteen allowed words with no anomaly and
squared charge $16/3$, exactly 36 nodes of the beat, 4 consistent gauge groups of 132, the cell's width, and the strata
of a frame. Twelve are standalone, and each is stated beside the object of the walk it bears on: four hold for every
family of turns, matrix or evolution of their kind and the walk's own is one (three copies of every word, a kick
proportional to the mode is a turn, relational closure, a link that keeps the spectrum); four are analysis or algebra on
a formula of the walk written out in the statement (the group speed is at most one, the kept reader's leak, antimatter's
step order, the compounded leak zero only at the origin); four are arithmetic (the price's coefficient $-32/9$, the
neutrino rule's values $1$, $4$, $12 + 6\sqrt 3$, the factor 27, and one inequality on three computed numbers). Beside
these, the local state of a cell of up to three walkers is proved: the kept reader is needed, and three walkers hold what
no two hold. At the engine's own cadence two walkers that meet hold a joint that no product holds, and their readers
record it (computed, three runs agreeing). One further principle, stated and adopted as a named hypothesis, that a record
is written whole into its cell, gives three values: $4\pi/g^2 = 8\pi$, light's coupling $3/16$ and the first frame's fill
$1, 2/3, 1/3$. No number in the paper is set by hand. Twelve physical readings name these objects as light's speed,
electric charge, antimatter, one generation, the price's coefficient, the three families, the neutrino masses, the
nodes, the unified coupling, the walk's reader, the lepton doublet and light's band. One reading is proved (the 36 are
the beat's nodes); for three every object they name is a checked theorem (top speed, one generation, antimatter's step
order); SO(10) is
checked: the sixteen is the known code, the charges leave 2,592 matchings, and the parity is the frame's cosine sign.
Each other reading is open, with the test that decides it. The walk predicts: the ratio of the two neutrino mass gaps is
$33.3610$ with no free parameter, registered before the measurement that decides it; the ordering is normal; the proton
is stable at tree level; no primordial B-modes are seen; charge off the thirds is carried only in motion; $w = -1$.
Sixteen predictions are open and twelve are compared with a measurement. An afterword tells the story; what each word
meant before and what it names here is Appendix W.

**How to read this paper.** Every result is numbered by section: Definition 1.1, Theorem 2.6, Lemma 2.15, Proposition
4.5, Conjecture 2.32, Remark 2.33, Computation C.3 for a run, Ruling 2.34 for a value that follows from the adopted
principle of Section 2.4, Identification 3.5 for a physical reading, Prediction 5.1. Theorems carry the mathematics;
lemmas are the algebra, arithmetic and standalone facts the chain of results uses. A mark follows each number: ✓ proved
and checked in Lean 4 (on a definition: stated in Lean and checked), ◇ computed, ○ open, with the test that decides it,
△ proved on paper, its formal check owed, ⚑ follows from the adopted principle of Section 2.4. A definition with no mark
is not formalised. The body states the mathematics in ordinary notation and names no file and no formal declaration.
Four generated appendices and a glossary carry the rest. Generated from the repository: Appendix F gives each checked
result's formal declarations, module, status and axioms; Appendix C each computation's registration, the commit at which
it was registered, its results file and digest, and the commands that reproduce it; Appendix P each registration the
paper cites, with its date and commit and whether it has been read; Appendix D the results each result uses. Appendix W
is the glossary. The generated appendices' first line names the repository commit they were generated at; that commit
is the archived snapshot this paper cites. "Proof: formally verified (F.n)" sends the reader to row F.n.

A registered computation is one whose question, outputs, checks and the reading of each outcome were written and
committed alone, then frozen, before it was computed; each of its checks was first shown able to fail on a planted error,
and where the registration asks for it a second program, written separately from the registration alone, computed the
same outputs. Appendix C names each computation's registration, or says that none was made. A sealed registration is one
registered blind: its expected answers are kept unopened until its reading, and it is listed here by its question
only.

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
(2017); the splitting is Strang's (1968).
An update obeys *the one rule* when it moves no value more than one cell, two half-cells, along any direction. A frame
gives each direction two half-cells of steps, one cell; everything moves by these steps.
<!-- {#def:1.5} lean: StraightLine.frame, StraightLine.turn, OneRule.OneRule, WalkObject.frame_eq -->

In momentum $k = (k_1, k_2, k_3)$, with the spin rule of the walk, a step along direction $a$ of size $n$ is a turn of
the spin about axis $a$ by the angle $n k_a$; we write $\operatorname{turn}_a(j)$ for the turn about axis $a$ through
$\pi j/32$, so that on a grid of momenta $k_a = \pi j/32$ the frame at mode $t = (t_1, t_2, t_3)$ is the palindrome
$$U(t) = \operatorname{turn}_1(t_1)\,\operatorname{turn}_2(t_2)\,\operatorname{turn}_3(2t_3)\,\operatorname{turn}_2(t_2)\,\operatorname{turn}_1(t_1).$$
For the walk $\operatorname{turn}_a(j) = \cos(\pi j/32) + \sin(\pi j/32)\,e_a$ in the unit quaternions. The frame's
dispersion is $\cos\omega = \cos k_1 \cos k_2 \cos k_3$.

**Definition 1.6 (Beat).** ✓ The beat is $B = F_0 F_1 F_2$, three frames with the directions turned one place each frame.
The forward piece's site after the first $n$ of its steps is $p(n)$, and its kind of place is $\operatorname{odd}(p(n))$.
<!-- {#def:1.6} lean: StraightLine.beat, CubeWalk.pos, WalkObject.beat_eq, WalkObject.beat_turned, WalkObject.fifteen_hops -->

As a list of (direction, size), the beat's fifteen steps are $(1,1), (2,1), (3,2), (2,1), (1,1)$, $(2,1), (3,1), (1,2),
(3,1), (2,1)$, $(3,1), (1,1), (2,2), (1,1), (3,1)$.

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
placement and total turn and takes $\pi/12$ once a frame; Computation C.6 runs at the engine's cadence. That the walk's
reader is this one is Identification 3.10, with the test that decides it.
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

### 2.1 Proved, with no hypothesis

The 24 results below hold with no hypothesis; Corollary 2.25 is their conjunction. They are of two kinds, and Appendix D
shows which results each one uses.

*From the definitions.* Twelve follow from the definitions of Section 1: Theorems 2.1, 2.2, 2.3, 2.6, 2.7, 2.10, 2.11,
2.12, 2.13, 2.14 and 2.19, and Lemma 2.17.

*Standalone.* Twelve are standalone: their checked statements use none of the definitions, and each is stated beside the
object of the walk it bears on. Four hold for every object of their kind, and the walk's own object is one: Lemma 2.4
and Lemma 2.20, for every family of turns whose angles add (the walk's turns are such a family, proved with Lemma 2.4);
Theorem 2.18, for every evolution and projection on a finite dimension; Lemma 2.24, for every pair of square matrices.
Four are analysis or algebra on a formula of the walk written out in the statement: Theorem 2.5 on the frame's
dispersion, Lemma 2.8 on the kept reader's leak, Theorem 2.9 on the walk's travel and read in momentum, and Theorem 2.23
on the beat's fifteen steps listed in the statement. That the formula is the walk's is stated beside each and is not part
of the checked statement. Four are arithmetic: Lemmas 2.15, 2.16, 2.21 and 2.22.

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

**Lemma 2.4 (Three copies).** ✓ Let $G$ be a group and $\operatorname{turn}_a : \mathbb Z \to G$ ($a = 1, 2, 3$) three
families of turns whose angles add, $\operatorname{turn}_a(i + j) = \operatorname{turn}_a(i)\,\operatorname{turn}_a(j)$,
and let the frame at mode $t$ be the palindrome $U(t)$ written after Definition 1.5. Say the family has *period 32*
when there is a central $z \in G$ with $z^2 = 1$, $\operatorname{turn}_1(32) = \operatorname{turn}_2(32) = z$ and
$\operatorname{turn}_3(64) = 1$. For such a family, $U(q_1 + 32j,\, q_2 + 32j,\, q_3 + 32j) = U(q_1, q_2, q_3)$ for
$j = 0, 1, 2$. The walk's turns, $\operatorname{turn}_a(j) = \cos(\pi j/32) + \sin(\pi j/32)\,e_a$ in the unit
quaternions, add their angles and have period 32 with $z = -1$. On a grid three times finer, a step of three cells
therefore gives three copies of every word.
<!-- {#lemma:2.4} lean: ForcedThree.three_copies, DriveProgram.walk_adds, DriveProgram.walk_period32 -->

*Proof.* Each outer factor is shifted by $\operatorname{turn}(32j) = z^j$, central, and the two outer factors on each
axis give $z^{2j} = 1$; the inner factor is shifted by $\operatorname{turn}_3(64j) = 1$. For the walk, $\cos\pi = -1$. ∎

**Theorem 2.5 (Speed bound).** ✓ On the dispersion $\cos\omega = c_1 c_2 c_3$, $c_i = \cos k_i$, $s_i = \sin k_i$,
wherever $c_1^2 c_2^2 c_3^2 \neq 1$,
$$|\nabla \omega|^2 = \frac{(s_1 c_2 c_3)^2 + (c_1 s_2 c_3)^2 + (c_1 c_2 s_3)^2}{1 - (c_1 c_2 c_3)^2} \le 1.$$
The group speed is at most one in every direction.
<!-- {#thm:2.5} lean: OffsetWalk.speed_bound -->

Proof: formally verified (F.18). The dispersion is the frame's (the remark after Definition 1.5); that identification is
the series' first paper's and is not part of the checked statement.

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

The fresh-reader values are arithmetic in the checked statement; that they are the fresh reader's overlaps is a
separate checked lemma, named in Appendix F.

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

**Lemma 2.8 (The kept reader's leak).** ✓ For a unit vector $n \in \mathbb R^3$ and $x \in \mathbb R^3$,
$|x|^2 - (n \cdot x)^2 = 0$ if and only if $x = (n \cdot x)\, n$.
<!-- {#lemma:2.8} lean: KeptLeak.leak_zero_iff -->

*Proof.* $|x - (n\cdot x) n|^2 = |x|^2 - (n \cdot x)^2$ for $|n| = 1$. ∎

For the kept reader read along the unit axis $n$, the leak of a branch per beat is $|x|^2 - (n \cdot x)^2$, where $x$ is
the vector part of the beat's steps written as unit quaternions, with their axes turned about $n$ by the reads before
them (the whole quarter turn's own read drops out of it exactly). By the lemma the leak is zero exactly when the turned
steps lie along the read's axis.

**Theorem 2.9 (Antimatter's order).** ✓ With $R_\theta$ the read on the colour axis and $T$ the travel, the walk's CPT map
sends $(R_\theta T)^{-1}$ to $T R_\theta$: it turns "travel then read" into "read then travel".
<!-- {#thm:2.9} lean: WalkCPT.antiparticle_frame_walk -->

Proof: formally verified (F.22). The travel and the read are written in momentum in the statement; the walk's CPT map is
complex conjugation with the half-turn about the middle axis, carrying $(k_1, k_2, k_3)$ to $(k_1, -k_2, k_3)$. Since
$(R_\theta T)^{-1}$ is the frame run backward, the theorem says the frame read first is the CPT image of the frame run
backward. Its reading, antimatter as matter run backward in time with the order of read and travel as time's direction,
is Identification 3.3.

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

Proof: formally verified (F.27). The list of 132 is a definition of the checked statement: it is exactly the searched
set.

That SO(10) and $E_6$ are the anomaly-free groups with complex representations holding a generation is Georgi and
Glashow's (1972), Georgi's (1975), Fritzsch and Minkowski's (1975) and Gürsey, Ramond and Sikivie's (1976); the search
returns them, a convergent finding.

**Lemma 2.15 (The price's coefficient).** ✓ $-4 + 4/9 = -32/9$; $-80/9 + 8 - 8/3 = -32/9$; $\tfrac32 \cdot \tfrac{32}{9} =
\tfrac{16}{3}$ and $\tfrac{16/3}{24\pi^2} = \tfrac{2}{9\pi^2}$; and
$$\frac{2}{9\pi^2}\ln 3 - \frac{1}{24\pi^2} = \frac{16\ln 3 - 3}{72\pi^2}.$$
<!-- {#lemma:2.15} lean: KeptLeak.kept_W_one, EndToEndShort.coefficient, EndToEndShort.price_form -->

*Proof.* Arithmetic over $\mathbb Q(\pi, \ln 3)$. ∎

What the arithmetic computes. Light's speed runs with scale through the massless cones of a *carrier* (the walk with its read placed in the
frame, on which light and the charged particles are computed) with one read a frame: the zone's origin and its seven other corners (Theorem 2.10). A cone of sign $s$ (the frame's sign there) and
velocity matrix $V$, with $G = V^{\mathsf T} V$, has weights $e = \langle G_{jj} \rangle / |\det V|$ and
$b = \langle G_{jj} G_{aa} - G_{ja}^2 \rangle / |\det V|$, averages over the six ordered pairs of distinct axes $(j, a)$,
and with light at speed $c$ it weighs $s\,(c\,e - b/c)$. The cones' values are computed from their velocity matrices: the
origin $s = +1$, $e = b = 1$; the three corners $\pi e_a$, $s = -1$, $e = 11/3$, $b = 19/27$; the three corners
$(\pi, \pi, 0)$ and their turns, $s = +1$, $e = 3$, $b = 1/3$; the corner $(\pi, \pi, \pi)$, $s = -1$, $e = 3$,
$b = 1/3$. So $\sum s e = -4$ and $\sum s b = -4/9$, and at light's speed $c = 1$ the total weight is $-4 + 4/9 =
-32/9$. The origin weighs $1 - 1 = 0$, so the seven corners carry all of it: $3 \cdot (-1)(11/3 - 19/27) + 3 \cdot
(3 - 1/3) - (3 - 1/3) = -80/9 + 8 - 8/3$. With the supersymmetric partners the running is $3/2$ of it, and over
$24\pi^2$ that is the coefficient $2/(9\pi^2)$; the closed form proposed for the price is Conjecture 2.32.

**Lemma 2.16 (The neutrino rule's values).** ✓ The rule $m(v) = 4/(1 - v)^2$ gives $m(-1) = 1$, $m(0) = 4$ and
$m(1/\sqrt 3) = 12 + 6\sqrt 3$, and the gap ratio $\big((12 + 6\sqrt 3)^2 - 1\big)/15$ lies strictly between $33.36$ and
$33.362$.
<!-- {#lemma:2.16} lean: Locks.ruleMass, Locks.rule_lightest, Locks.rule_second, Locks.rule_third, Locks.gapRatio_bounds -->

*Proof.* Evaluation, and interval bounds on $\sqrt 3$. ∎

The rule gives a pattern moving at velocity component $v$ along the line of a read moving at light's speed the mass
$4/(1 - v)^2$, in units where the pattern moving against the read at light's speed has mass one. The frame's returning
modes on the 32-site grid move along an axis with components $\pm 1$ (periods 8, 16 and 32), $\pm 1/\sqrt 3$ (periods 3
and 6) and $0$ (period 4, at rest), by the census of returns of the series' first paper. The row $v = +1$ has
$1 - v = 0$: the read never leaves it, and it is the heavy state. The three points of the lemma are the lightest pattern,
moving against the read at light's speed ($v = -1$), the pattern at rest along the read's line ($v = 0$), and the pattern
of period 3 or 6 moving with the read ($v = 1/\sqrt 3$). That the third light state is the one moving with the read, and
not the one at $v = -1/\sqrt 3$ (which would give $12 - 6\sqrt 3$ and a gap ratio between $0.10$ and $0.11$), is part of
Identification 3.7.

**Lemma 2.17 (The cell and its two portions).** ✓ A cell of width $w(k) = 2\sqrt k$ Planck lengths holds $k$ nats,
$w(k)^2/4 = k$; a cell two wide holds one, and only that width does: $l^2/4 = 1 \iff l = 2$ for $l > 0$. For $l, G > 0$,
$\frac{3}{8\pi G l^2} \cdot \frac{4\pi l^3}{3} = \frac{1}{2\pi l} \cdot \frac{\pi l^2}{G}$. A carried core and a closed
portion read together are closed.
<!-- {#lemma:2.17} lean: StraightLine.step11_cell_and_two_portions -->

*Proof.* The first three are algebra. For the last, let $T$ be the beat: $s$ held means $s \circ T = s$, and $o$ closed
means $o \circ T = h \circ o$ for some $h$; then $(s, o) \circ T = (\mathrm{id} \times h) \circ (s, o)$. ∎

The area quantum $4\ln k$ with $k$ whole is Bekenstein and Mukhanov's (1995), its one-bit case 't Hooft's (1993), and
the horizon's energy as temperature times entropy is Cai and Kim's route (2005): convergent findings.

**Theorem 2.18 (Relational closure).** ✓ Let $T$ be an evolution on a finite-dimensional space, $P$ the projection onto
the retained one-body space and $Q = 1 - P$. (A1) A discarded state that returns to view witnesses that the one-body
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

**Lemma 2.20 (A kick proportional to the mode is a turn).** ✓ For a family of turns whose angles add (Lemma 2.4), the
frame at momenta $(m_1 k_1, m_2 k_2, m_3 k_3)$ equals the frame at $(k_1, k_2, k_3)$ driven by whole steps
$(m_1, m_2, m_3)$, in which every step along axis $a$ is the turn applied $m_a$ times.
<!-- {#lemma:2.20} lean: ForcedThree.kick_proportional_is_turn -->

*Proof.* Angles that add turn $m$ steps of angle $\theta$ into one of angle $m\theta$, factor by factor. ∎

**Lemma 2.21 (The factor 27).** ✓ For real $f, B, x, D$ with $B > 0$ and $x, D \neq 0$,
$\frac{f}{3B}\cdot\frac{x}{D} = \frac{9}{B}\cdot\frac{x}{D}$ if and only if $f = 27$.
<!-- {#lemma:2.21} lean: OneSpeed.exchange_forces_27 -->

*Proof.* Cancel the nonzero factor $x/(BD)$: $f/3 = 9$. ∎

What the equivalence compares. In the electron's one-loop price, the loop of the photino and the selectron has, at fixed
loop momentum $l$ and external momentum $p$, the local identity part $\frac{f}{3B}\cdot\frac{x}{D}$, where $B = |l - p|$
is the selectron line's momentum, $x$ and $\rho$ are the loop's two integration variables with $D = x^2 + \rho^2$, and
$f$ is the count of placements of the read on the loop. The gauge loop with its two lines exchanged ($|l| \to |l - p|$)
has the local part $\frac{9}{B}\cdot\frac{x}{D}$. The two loops agree exactly when $f = 27$.

**Lemma 2.22 (One strength cannot serve both the ripples and charm over top).** ✓ For all reals $\nu, c_t, x_0$ with
$\nu = 0.5129$, $c_t = 1.88\times10^{-4}$ and $x_0 = 0.0213699295377$, writing $\epsilon(t) = \nu/(2t)$ and
$X = \tfrac{3}{16} x_0$: $21 c_t < X < 22 c_t$; for every $t > 21{,}330$, $\epsilon(t) < 1.21 \times 10^{-5}$; and
$15 \cdot 1.21 \times 10^{-5} < c_t$; so no strength at most $\epsilon(t)$, $t > 21{,}330$, equals $c_t$:
one strength cannot serve both the ripples and charm over top.
<!-- {#lemma:2.22} lean: HandTwoRowsPremised.hand_two_rows_of_measured, HandTwoRowsPremised.hand_two_rows_recovered, EndToEnd.hand_two_rows -->

*Proof.* Numerical inequalities between the premises' values. ∎

The three numbers are computed on the walk and enter as named premises: $\nu$, the rate at which the read's place moves
from one class of the three copies to the next, so that at strength $\epsilon$ it moves once every $\nu/\epsilon$ frames;
$c_t$, the turn the measured ratio of the charm and top masses asks of the light families' mass form; $x_0$, the
electron's one-loop price on the first-order carrier, whose share $3/16$ is light's. $\epsilon(t)$ is the strength at
which the place's last move falls at frame $t$; the early sky's ripples date that move to frame $2.140 \times 10^4$, so
$t > 21{,}330$. The bound $1.21 \times 10^{-5}$ and the frame $21{,}330$ are derived windows, not measured numbers.

**Theorem 2.23 (The compounded leak).** ✓ For a strength $\lambda \in (0, 1]$ and a momentum $k$, let each step $s$ of
the beat, of size $n_s$ along axis $a_s$ (the list of fifteen after Definition 1.6), leak
$p_s(k) = \tfrac23 \sin^2(n_s k_{a_s}/2)$, and let the compounded leak be
$$K_\lambda(k) = 1 - \prod_{s=1}^{15} \big(1 - \lambda\, p_s(k)\big).$$
Then $K_\lambda(k) = 0$ if and only if $\cos k_a = 1$ for each $a$: at the origin and nowhere else.
<!-- {#thm:2.23} lean: CompoundKeep.Kb_zero_iff -->

Proof: formally verified (F.36). Each factor lies in $[1/3, 1]$, so the product is $1$ exactly when every $p_s = 0$.

A step of the walk along axis $a$ of size $n$ turns the spin by the half-angle $n k_a/2$; a read along the spin's own
direction after it finds it gone with weight $(1 - \sigma^2)\sin^2(n k_a/2)$, where $\sigma$ is the spin's component
along the step's axis, and on the colour axis every $\sigma^2 = 1/3$. The beat's keep is the product of its fifteen
steps' keeps, and $K_\lambda$ is the beat's leak at read strength $\lambda$: the carrier's mass. The theorem says light
is the only massless thing on it, at every strength.

The product of survival weights is Misra and Sudarshan's (1977), and a mass term zero at the zone's origin alone is
Wilson's (1974): a convergent finding in form.

**Lemma 2.24 (A longitudinal link keeps the spectrum).** ✓ For $g$ with no zero entry, let $D_g = \operatorname{diag}(g)$
and $\tilde M = D_g M D_g^{-1}$. Then $\det(z - \tilde W \tilde R) = \det(z - W R)$ for all $z$.
<!-- {#lemma:2.24} lean: LinkRead.spectrum_kept, LinkRead.dress -->

*Proof.* $\tilde W \tilde R = D_g (W R) D_g^{-1}$, and similar matrices have one characteristic polynomial. ∎

A longitudinal link puts the phase $g(x)/g(y)$ on the step from $y$ to $x$, a change of each site's own phase; with $W$
the travel and $R$ the read, the lemma says it moves nothing in the beat's spectrum.

**Corollary 2.25 (The core).** ✓ Results 2.1 to 2.24 hold together with no hypothesis: one checked statement of 37
conjuncts. A second checked form takes the four computed rows of Computation C.2 and the three values of Section 2.4 as
named hypotheses and gives the longer statement that adds them.
<!-- {#cor:2.25} lean: ShortChain2.chain_core, ShortChain2.CoreProp, ChainPremised.short_chain_of_measured; uses: thm:2.1, thm:2.2, thm:2.3, lemma:2.4, thm:2.5, thm:2.6, thm:2.7, lemma:2.8, thm:2.9, thm:2.10, thm:2.11, thm:2.12, thm:2.13, thm:2.14, lemma:2.15, lemma:2.16, lemma:2.17, thm:2.18, thm:2.19, lemma:2.20, lemma:2.21, lemma:2.22, thm:2.23, lemma:2.24 -->

Left out of the core as restatements: the three turns' overlap, $p(15) = 6$, the bare count of sixteen, and the squared
charge on a second table of the words.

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

**Theorem 2.31 (The minus sector).** ✓ Per walker at $N = 2$ in the minus sector, on the coherence the kept reader gives
$0$ and the fresh reader $-27/128$. The kept beat differs from the fresh channel per walker in the minus sector at
$N = 2$, at $N = 3$, and for every $N \le 3$, with the sizes at which $N = 2$ separates.
<!-- {#thm:2.31} lean: LocalState.walker_kept_not_divisible_minus_two, LocalState.walker_kept_not_divisible_minus_three, LocalState.walker_kept_not_divisible_le, LocalState.walker_minus_two_fine_sizes; uses: thm:2.27 -->

Proof: formally verified (F.44).

**Computation C.1 (The local state).** ◇ The 31 statements registered for the local state of a cell, Proposition 2.26,
Theorems 2.27 to 2.29 and 2.31 and Proposition 2.30, hold as registered: each is checked by the proof checker, each check
was shown able to fail on a planted error, and a second program, written separately, agrees. They are existence
statements at $\pi/12$ on a three-site ring model, each with one witness; nothing is measured on the engine.
<!-- {#comp:C.1} run: conformance/unify/A9A_LOCAL_STATE_RESULTS.md; uses: thm:2.27, thm:2.28, thm:2.29, prop:2.30, prop:2.26 -->

### 2.3 Computed

**Computation C.2 (The third pattern takes with the read).** ◇ At a frame's third of the bit the walk takes the third
pattern that moves with the read. On one frame repeated with a fresh reader each frame, at the two strengths that make a
frame's third of the bit (a third of the turn and a third of the weight), the difference of what the read takes from the
two members of the third orbit of Lemma 2.16 is $\Delta_3 = -1.5537 \times 10^{-6}$ and $-5.5790 \times 10^{-6}$, against
bars near $10^{-13}$; the registered computation, in its final revision, was read twice, byte for byte equal. The core's
longer form carries these rows as computed numbers; no theorem grounds them beyond the carried rows.
<!-- {#comp:C.2} run: conformance/unify/NU_DOSE1_RESULTS_A8.md; stake: conformance/unify/NU_DOSE1_STAKE.md; lean: ShortChain2.chain_measured, NuThirdRead.takes_with; uses: thm:2.6 -->

**Computation C.3 (The price).** ◇ An interacting particle on the beat slows by $0.0205139$ per unit of coupling, alike
on the three directions to seven figures, converged over six resolutions. It enters no conjunct of the core.
<!-- {#comp:C.3} source: conformance/unify/LORENTZ3C_ROUTE_R.md, conformance/unify/END_TO_END_SHORT_2.md; uses: lemma:2.15 -->

The problem, a lattice with interactions slowing a particle against light by an amount that does not shrink with the
cell, is Collins, Perez, Sudarsky, Urrutia and Vucetich's (2004); the value on this walk is a new evaluation.

**Conjecture 2.32 (The price's closed form).** ○ The price of Computation C.3 is $(16\ln 3 - 3)/(72\pi^2) = 0.0205144$,
the coefficient $32/9$ of Lemma 2.15 with $\ln 3$. The computed $0.0205139$ lies within the sixth resolution's error of
it. A registered computation decides it at $10^{-6}$; it fails if the coefficient read there lies more than twice its
error from $32/9$.
<!-- {#conj:2.32} stake: conformance/unify/PRICE_FORM2_STAKE.md; uses: lemma:2.15, comp:C.3, id:3.12; test: the registered computation of the price at 1e-6 -->

**Remark 2.33 (Registered checks of the instrument).** Beside the conjecture, twelve registered checks of the walk and
its engine wait to be read, each with its own outcomes written before the run: a held state on the spinor and the
momentum the read exchanges with it; which traced rule yields the read; the band price under a drive along one
direction; the boson weights of the species total; the wall held by a pump equal to the turn; light's response on the
beat with the read in the loop; the reader's rate at the join (Prediction 5.27) and the one $\tan\beta$ it gives; the partners on the beat
with light on its first band; that the reversal amplitude carries $SU(2) \times U(1)$ charge, and the two readings of it
that need a different setting of the instrument; the census of the 2,048 cuts of the beat; and the hand-written kernel
against its reference, tier by tier. Four more are sealed: how non-local the walk is, in correlation and in reach; the
cost of a word, of a word as its squared charge, and of a closed set read as one group. These test the walk and its
engine, not nature, and are not predictions. Appendix P lists each with its date and commit.
<!-- {#rem:2.33} stake: conformance/omega/HELD_READS2_STAKE.md, conformance/omega/READ1_STAKE.md, conformance/unify/BANDPRICE_DIAL1_STAKE.md, conformance/unify/CELL1B_STAKE.md, conformance/unify/CELL_BEAT3_STAKE.md, conformance/unify/HAND3_STAKE.md, conformance/unify/JOIN_RATE2_STAKE.md, conformance/unify/LORENTZ3D_STAKE.md, conformance/unify/WEAK1_STAKE.md, conformance/unify/WEAK1B_STAKE.md, conformance/unify/WORLDS_CENSUS1_STAKE.md, engine/kernel/KBENCH1_STAKE.md, conformance/omega/BELL1_STAKE.md, conformance/unify/WORD_COST1_STAKE.md, conformance/unify/WORD_COST2_STAKE.md, conformance/unify/WORD_COST3_STAKE.md -->

### 2.4 One adopted principle: a record is written whole

Every value of Sections 1 to 2.3 follows from the definitions, or is computed. Three values in this paper follow from one
further principle, which is adopted, stated here, and carried in the checked statements as a named hypothesis: *a record
is written whole into its cell, at every scale.* The read writes one bit whole into one cell (Theorem 2.6); the step
holds one word counted whole (Lemma 2.17 and Prediction 5.25). From the principle the three values below are derived in
Lean 4; the principle fixes which derivation the paper uses, and no number in them is chosen. No number anywhere in the
paper is set by hand; the principle is the one statement beyond the definitions.

**Ruling 2.34 (The share of one act).** ⚑ $4\pi/g^2 = 8\pi$. A turn by an angle proportional to the charge, then the
read, takes a word with chance $g^2 q^2$ at first order. If the force's act writes the step whole (the principle: eight
words of charge $1/2$, each taken with that chance, fill the step's $\ln 16$), then $g^2 = 1/2$ and $4\pi/g^2 = 8\pi$ at
the cell. With the sixteen one multiplet above the meeting scale, the value is carried there without running.
<!-- {#rul:2.34} lean: EndToEnd.Ruled, ShortChain2.chain_ruled; source: conformance/unify/FORCE_WHOLE.md -->

The value $1/\alpha_U = 8\pi$ at the meeting scale is Pronin and Stepanyantz's (1998), reached another way: a convergent
finding.

**Ruling 2.35 (Light's coupling).** ⚑ $3/16$. Light takes a word with chance $e^2 Q^2$; if light's act on the complete
sixteen takes one whole (the principle), then $e^2 \sum Q^2 = 1$, and with $\sum Q^2 = 16/3$ (Theorem 2.12),
$e^2 = 3/16 = \tfrac12 \cdot \tfrac38$.
<!-- {#rul:2.35} lean: ForceWhole.light_whole; source: conformance/unify/FORCE_WHOLE.md -->

**Ruling 2.36 (The first frame's fill).** ⚑ $1, 2/3, 1/3$. The heaviest state's occupation is a record; by the
principle the first frame writes it in thirds and whole at frame 9, so its deficit on the first three frames of three is
$1, 2/3, 1/3$: the thirds of Theorem 2.7.
<!-- {#rul:2.36} lean: EndToEnd.fill_ruled; source: conformance/omega/FIRST_FILL_RATE_NOTE.md; uses: thm:2.7 -->

## 3. Identify: the twelve readings

Each reading names a mathematical object of sections 1 and 2 as a physical one. The core neither proves nor assumes it.
Section 4 gives, for each, what is proved toward it.

| reading | the mathematical object | named as | the test that would confirm it |
|---|---|---|---|
| **Identification 3.1 (Top speed is light).** ○ | one cell a frame, Theorems 2.1 and 2.5 | the speed of light (the walk and its bound: Cedzich, Joye, Werner and Werner 2025, a convergent finding) | one cone for every species, $Z_x Z_E = Z_B Z_t$, and the common speed against the causal bound <!-- {#id:3.1} uses: thm:2.1, thm:2.5; test: common cone on every species --> |
| **Identification 3.2 (Thirds are charge).** ○ | the orbit's shares $1/3, 2/3$, Theorem 2.7 | electric charge in units of the proton's (charge as a count over three: Harari 1979, Shupe 1979, a convergent finding) | the conserved current normalised to the word charges, and its charged pole <!-- {#id:3.2} uses: thm:2.7; test: conserved current and charged pole --> |
| **Identification 3.3 (Read first is antimatter).** ○ | the frame read before its travel, the CPT image of the frame run backward, Theorem 2.9 | antimatter, the particle run backward in time; the order of read and travel is the direction of time (Stueckelberg 1941, Feynman 1949: a convergent finding) | the CPT map and its discarded-state witness on the interacting walk <!-- {#id:3.3} uses: thm:2.9; test: CPT on the interacting walk --> |
| **Identification 3.4 (Sixteen is a generation).** ○ | the sixteen allowed words, Theorem 2.11; the 4 of 132, Theorem 2.14 | one generation; the unified group (Wilczek and Zee 1982; Georgi 1975; Fritzsch and Minkowski 1975: a convergent finding) | the interacting rule's sectors, and the map from physical observables to the sixteen <!-- {#id:3.4} uses: thm:2.11, thm:2.14; test: the map of observables --> |
| **Identification 3.5 (Corners are the price's coefficient).** ○ | $-32/9$ with $3/2$, Lemma 2.15 | the coefficient of the electron's price (the problem: Collins, Perez, Sudarsky, Urrutia and Vucetich 2004) | the registered computation of the price at $10^{-6}$ (Conjecture 2.32) <!-- {#id:3.5} uses: lemma:2.15; test: the price at 1e-6 --> |
| **Identification 3.6 (Copies are families).** ○ | the three copies, Lemma 2.4 | the three families (the democratic mass matrix: Harari, Haut and Weyers 1978, a convergent finding) | what breaks rank one, and the second light scale (Prediction 5.14) <!-- {#id:3.6} uses: lemma:2.4; test: what breaks rank one --> |
| **Identification 3.7 (The rule is the neutrino masses).** ○ | $1, 4, 12 + 6\sqrt 3$, Lemma 2.16 | the neutrino masses over the lightest (the link's scaling: Fardon, Nelson and Weiner 2004, a convergent finding) | the rule's rows read on the beat, and the link $m_1 = \rho_\Lambda^{1/4}$ <!-- {#id:3.7} uses: lemma:2.16; test: the rule's rows on the beat --> |
| **Identification 3.8 (Orbits are nodes).** ✓ | the ten orbits, Theorem 2.13 | the beat's nodes, so 36 counts its wells | proved: the 36 are exactly the nodes <!-- {#id:3.8} lean: BeatNodesComplete.nodes_iff, BeatNodesComplete.nodes_complete; uses: thm:2.13 --> |
| **Identification 3.9 (The share is the unified coupling).** ○ | $4\pi/g^2 = 8\pi$ at the cell, Ruling 2.34 | $1/\alpha_U$ (Pronin and Stepanyantz 1998, a convergent finding) | the conversion from the cell to the meeting scale <!-- {#id:3.9} uses: rul:2.34; test: the conversion from the cell to the meeting scale --> |
| **Identification 3.10 (The walk's reader).** ○ | one reader kept across the beat, turned at every step, Definition 1.10 | the read's reader | the difference of light's price and the electron's on that reader's carrier, computed with the carriers as hypotheses <!-- {#id:3.10} uses: def:1.10; test: the difference of the two prices on the reader's carrier --> |
| **Identification 3.11 (Origin words are leptons).** ○ | the two words of the sixteen at the origin | the lepton doublet's | the carriers' reads at the origin <!-- {#id:3.11} uses: thm:2.11; test: the carriers' reads at the origin --> |
| **Identification 3.12 (Light is in the first band).** ○ | the first band of the beat | light's band; the price from the beat alone | the gapless transverse pole <!-- {#id:3.12} uses: thm:2.3; test: the gapless transverse pole --> |

**Proposition 3.13 (Readings beside the core).** ✓ The core's statement with the twelve readings of the table above
taken as named hypotheses returns them beside Corollary 2.25 and uses none of them.
<!-- {#prop:3.13} lean: ChainPremised.short_chain_read_of_measured, ShortChain2.Identifications; uses: cor:2.25 -->

## 4. Prove: what is proved toward each reading, and the test that decides it

Each reading of Section 3 in turn: what is proved toward it, then the test that decides it. For three readings every
mathematical object they name is a checked theorem: top speed is light (Theorems 2.1 and 2.5), one generation (Theorem
4.8) and antimatter's step order (Theorems 4.6 and 4.7). Identification 3.8 is proved.

### 4.1 Top speed is light (Identification 3.1)

Proved: one cell a frame for every spin rule, sharp (Theorem 2.1), and the group speed at most one (Theorem 2.5).
Toward one cone for every species:

**Theorem 4.1 (The cone within residuals).** ✓ Bounds on each species' cross, axis, symmetry, cyclic and reflection
residuals put every species' matrix within $f_s$ of one $c^2 I$ with $c^2 = Z_B/Z_E$. Each of the five bounds is needed,
four are tight, and the reflection term's largest checked ratio is $7/10$.
<!-- {#thm:4.1} lean: ConeQuant.cone_within; run: conformance/unify/B16A_CONE_WITHIN_RESULTS.md -->

Proof: formally verified (F.51).

**Proposition 4.2 (The species set).** ✓ The species set is declared with two members, the charged pole and the
transverse pole, and later poles are added as a sum with the set unedited. Neither pole has been identified on the walk:
the registered check of membership found no member filled.
<!-- {#prop:4.2} lean: Species.species_card, Species.cone_sum_iff; run: conformance/unify/B14A_SPECIES_RESULTS.md; uses: thm:4.1 -->

Proof: formally verified (F.52).

**Proposition 4.3 (Independent stiffness).** ✓ For all $E_0, B_0$ and $v > 0$ there are $e, b > 0$ with $E_0 + e > 0$,
$B_0 + b > 0$ and $(B_0 + b)/(E_0 + e) = v$. With the gauge action allowed its own electric and magnetic terms, the
cone leaves $Z_B/Z_E$ free, so the gauge measurement is needed unless the gauge action is shown to be induced by the
walk.
<!-- {#prop:4.3} lean: ContactEndToEnd.independent_stiffness; uses: thm:4.1 -->

*Proof.* Take $e = 1 + |E_0| + |B_0|/v$ and $b = v(E_0 + e) - B_0$. Then $E_0 + e \ge 1$, $b \ge v + |B_0| - B_0 \ge v
> 0$, and $(B_0 + b)/(E_0 + e) = v$. ∎

Test: the common cone $Z_x Z_E = Z_B Z_t$ on every species, with the charged and transverse poles identified on the walk,
and the common speed against the causal bound.

### 4.2 Thirds are charge (Identification 3.2)

Proved: a closed group of three holds exact thirds wherever the beat turns (Theorem 2.7), and:

**Theorem 4.4 (No lone third).** ✓ Every group of three holds exact thirds (Theorem 2.7), and no lone held pattern holds
a third: for every held pattern on the eight-grid, $\operatorname{sh}(\cdot, 5) \neq 1/3$, $\operatorname{sh}(\cdot, 10)
\neq 2/3$, and the same at every step where it is held; 0 of 108. The 36 patterns held at exactly one place take exactly
27 distinct shares there.
<!-- {#thm:4.4} lean: HeldPatterns.held_no_lone_third, Paid7.one_place_shares_27; uses: thm:2.7 -->

Proof: formally verified (F.54).

**Proposition 4.5 (The origin does not turn).** ✓ $\Phi(k(0,0,0)) = 0$. With Theorem 2.23, the compounded leak is zero
at the origin and nowhere else.
<!-- {#prop:4.5} lean: Forced.origin_no_turn; uses: thm:2.7, thm:2.23 -->

*Proof.* At the origin every step's turn vanishes. ∎

Test: the conserved current of the interacting walk, normalised to the word charges, and its charged pole.

### 4.3 Read first is antimatter (Identification 3.3)

Proved: the walk's CPT map turns the frame run backward into the frame read first (Theorem 2.9), and:

**Theorem 4.6 (The adjoint order is antimatter's step order).** ✓ For every travel $T$ with adjoint $T^\dagger$ and every
read $R$, $\langle R T v, w \rangle = \langle v, T^\dagger R w \rangle$: $(RT)^\dagger = T^\dagger R$. The walk's CPT map
keeps the travel.
<!-- {#thm:4.6} lean: Read.read_order_adj, WalkCPT.cpt_travel; uses: thm:2.9 -->

*Proof.* The read is symmetric, $\langle R u, w \rangle = \langle u, R w \rangle$; then move $T$ across. ∎

The time reverse of a channel, for a unital channel the adjoint, is Crooks's (2008), a convergent finding.

**Theorem 4.7 (Shares by step order).** ✓ The antiparticle's frame takes the shares in the opposite step order.
<!-- {#thm:4.7} lean: Locks.antiparticle_frame; uses: thm:4.6 -->

Proof: formally verified (F.57).

With Theorem 4.6 this is Stueckelberg's (1941) and Feynman's (1949) antiparticle, a convergent finding.

Test: the CPT map and its discarded-state witness on the interacting walk.

### 4.4 Sixteen is a generation (Identification 3.4)

Proved: sixteen allowed words with every anomaly sum zero (Theorem 2.11), and 4 consistent groups of 132, each holding a
generation (Theorem 2.14). The three directions are alike on the beat (Theorem 2.3).

The *forced reading* sets each word's second weak bit to the beat bit read against whether the frame's cosine product
is $-1$ at the word's corner (Theorem 4.12).

**Theorem 4.8 (One generation).** ✓ The forced reading gives the sixteen exactly one Standard Model generation's weak
isospins and hypercharges, with multiplicity.
<!-- {#thm:4.8} lean: Forced.forced_is_generation; uses: thm:2.11, def:1.12 -->

Proof: formally verified (F.58).

**Theorem 4.9 (The reading is forced).** ✓ Of the 65,536 assignments of the second weak bit, the only one giving a Standard
Model generation is the forced one.
<!-- {#thm:4.9} lean: Forced.reading_forced_sm; uses: thm:4.8, thm:2.14 -->

Proof: formally verified (F.59).

It is a finite instance of the anomaly uniqueness of Geng and Marshak (1989) and Minahan, Ramond and Warner (1990), a
convergent finding.

Every registered statement about SO(10) holds as registered: the ten statements of Theorems 4.10 to 4.13. Their answers
were known when they were registered, so this is a proof check, not forward evidence.

**Computation C.4 (The registered check of the sixteen).** ◇ The ten registered statements, each checked by the proof checker; each check
was shown able to fail on a planted error, and a second program, run forward and reversed, agrees.
<!-- {#comp:C.4} run: conformance/unify/SO10_FORCED1_RESULTS.md; uses: thm:4.10, thm:4.11, thm:4.12, thm:4.13 -->

**Theorem 4.10 (The sixteen is the known code).** ✓ The five-bit words, the one parity and the charges are inherited from
Baez and Huerta's (2010) and Wilczek and Zee's (1982) code, after Mohapatra and Sakita (1980), and the code alone fixes
the fifth bit up to complement for every one-to-one matching of the walk's sixteen states to the code's first four bits.
<!-- {#thm:4.10} lean: SO10Forced.prefix_independent, SO10Forced.prefix_generation_one; uses: def:1.12 -->

Proof: formally verified (F.60).

**Theorem 4.11 (2,592 matchings).** ✓ The charges leave 2,592 matchings of the $16!$: every reshuffling of states of equal
charge. Each puts the fifth bit at the walk's quasi-energy, in the orientation the walk's computed placement gives. The charges do not fix the
matching. The 2,592 are exactly the stabiliser of the charge assignment, the product of the symmetric groups on the
seven charge levels, of sizes $1, 3, 3, 2, 3, 3, 1$: $2{,}592 = 1!\,3!\,3!\,2!\,3!\,3!\,1!$.
<!-- {#thm:4.11} lean: SO10Forced.all_maps_per_state, SO10Forced.orbit_iff_per_state, SO10Forced.per_state_match_in_class, SO10Stabiliser.matches_iff_mem_levelStab, SO10Stabiliser.levelStabEquiv, SO10Stabiliser.level_sizes, SO10Stabiliser.card_levelStab; uses: thm:4.10 -->

Proof: formally verified (F.61).

**Theorem 4.12 (Parity is the frame's cosine sign).** ✓ With the states at the corner momenta, a word is allowed exactly
when its second weak bit is the beat read against whether $c(k(b)) = -1$ at its corner; a state is odd exactly when
$c(k(b)) = -1$.
<!-- {#thm:4.12} lean: Forced.forced_iff_phase, Forced.odd_iff_phase; uses: def:1.12, def:1.13 -->

*Proof.* $c(k(b)) = (-1)^{b_1 + b_2 + b_3}$, so the condition is the parity of Definition 1.12 written in bits. ∎ That
the walk's sixteen states sit at the corner momenta is a computed placement, which the theorem takes as its hypothesis.

**Theorem 4.13 (Six symmetries).** ✓ The walk's labels keep 6 of the 1,920 symmetries of SO(10)'s Weyl group.
<!-- {#thm:4.13} lean: SO10Forced.walk_compatible_six; uses: thm:4.10 -->

Proof: formally verified (F.63).

Test: the interacting rule's sectors, and the map from physical observables to the sixteen, which these theorems leave
open.

### 4.5 Corners are the price's coefficient (Identification 3.5)

Proved: the seven corners' weight $-32/9$ and its arithmetic to the closed form (Lemma 2.15). Computed: the price
$0.0205139$ (Computation C.3). Test: the registered computation of the price at $10^{-6}$ (Conjecture 2.32).

### 4.6 Copies are families (Identification 3.6)

Proved: a step of three cells gives three copies of every word (Lemma 2.4), and a kick proportional to the mode is a
turn (Lemma 2.20). Toward what turns the walk:

**Theorem 4.14 (A contact applied once does not turn).** ✓ A contact that is the identity at every place but one, or at
every pair of places but the meeting places, applied once, does not put every mode it reaches in the driven frame's
fibre.
<!-- {#thm:4.14} lean: ContactTurn.meet_frame_turn_iff, ContactTurn.constant_kick_iff; run: conformance/unify/F3A_G6_CONTACT_TURN_RESULTS.md; uses: lemma:2.20 -->

Proof: formally verified (F.64).

Test: what breaks rank one, and the second light scale (Prediction 5.14).

### 4.7 The rule is the neutrino masses (Identification 3.7)

Proved: the rule's values and the gap ratio (Lemma 2.16). Computed: at a frame's third of the bit the walk takes the
third pattern that moves with the read (Computation C.2), and on the engine's reader it does again (Computation C.5).
Test: the rule's rows read on the beat, where the three patterns move at $1$, $0.119$ and $1/3$ along the read, and the
link $m_1 = \rho_\Lambda^{1/4}$.

### 4.8 Orbits are nodes (Identification 3.8)

Proved: the 36 listed momenta are exactly the beat's nodes (Theorem 2.13).

### 4.9 The share is the unified coupling (Identification 3.9)

Derived from the adopted principle: $4\pi/g^2 = 8\pi$ at the cell, carried to the meeting scale with the sixteen one
multiplet (Ruling 2.34). Test: the conversion from the cell to the meeting scale.

### 4.10 The walk's reader (Identification 3.10)

Proved: thirds make the whole only on one kept reader (Theorem 2.6), and the kept reader is needed per walker and per
site at every class (Theorem 2.27). With one read a frame the seven other corners stay massless at a third of light's
speed; with the read inside the frame light is the only massless thing (Lemma 2.8 and Theorem 2.23). Computed:

**Computation C.5 (The take on the engine's reader).** ◇ On the engine's reader the walk takes the third pattern that
moves with the read by $1.12 \times 10^{-3}$ a beat, against a bar of $2.9 \times 10^{-12}$, as registered beforehand;
read twice, byte for byte equal.
<!-- {#comp:C.5} run: conformance/unify/HOP_READ1_RESULTS.md; uses: def:1.10, thm:2.6 -->

**Computation C.6 (The meeting at the engine's cadence).** ◇ On the box $\mathbb Z_3^3$ with the engine's reader,
fifteen steps at $\pi/60$ a step, the kept reader's state differs from a fresh reader after every step and from one read
a frame at 52 of the 52 lone starts with $k \neq 0$. Two walkers under one meeting rule, fixed before computing, hold a
joint at 17 of 17 product starts, and their two readers record it: exactly, in $\mathbb Q(\zeta_{120})$, the joint of
the pair's state $J_1 = 1.52418135833546504030 \times 10^{-2}$ at input 5 and the joint of the two readers' record
$J_2 = 5.46785637931058549809 \times 10^{-5}$ at input 10; every product description holds both at zero. With the
step blind to spin, $J_2$ is zero at 17 of 17 while $J_1$ is not. Each of four other meeting times, at the crossing,
once a frame, at the beat's end and in sequence, gives a different outcome at 17 of 17. Each check was shown able to fail
on a planted error; three runs agree: the registered order, the reversed order, and a second program written blind from
the registration.
<!-- {#comp:C.6} run: conformance/unify/A9B_ENCOUNTER1_RESULTS.md; stake: conformance/unify/A9B_ENCOUNTER1_STAKE.md; uses: def:1.10, thm:2.27, thm:2.29 -->

Test: the difference of light's price and the electron's on this reader's carrier, computed with the carriers as
hypotheses.

### 4.11 Origin words are leptons (Identification 3.11)

Proved: the origin does not turn, and the compounded leak vanishes there alone (Proposition 4.5). Test: the carriers'
reads at the origin.

### 4.12 Light is in the first band (Identification 3.12)

Proved: the three directions are alike on the beat (Theorem 2.3). Test: the gapless transverse pole of the beat's first
band.

### 4.13 Reproduction of the series' computations

**Computation C.7 (Replay).** ◇ Every one of the 23 formal names that the series' first three papers cite resolves, builds
and depends on the standard axioms or fewer. Of their 42 computations, 38 ran twice, every rerun equal to its first pass.
The rate of the third paper's moving read reproduces its recorded output byte for byte on Linux in its default build, sha-256
`6a828143...`; built with fused multiply-add or with the platform's mathematics library it does not, and on arm64 macOS
it gives 1184 of 1296 modes, from one unit in the last place of the platform's sine at two arguments. Owed: formal
statements for six results of the first two papers, and the first run of one of their computations.
<!-- {#comp:C.7} run: conformance/m1/REPLAY_RESULTS.md; source: conformance/m1/M1_STANDING.md, conformance/m1/iii_rate/CI_RUN_50491004804.log -->

## 5. Predict: what the walk says before nature is measured

A prediction here is a number the walk gives about nature that no measurement has decided, or one registered before the
measurement that decides it. Each row gives the number, its freedom (none, or the one measured value it takes), the
measurement that decides it and the result that kills it. The registrations the paper cites
that are unread are sixteen frozen and seven sealed (Appendix P). Three of the sixteen are predictions about
nature: the neutrino gaps (Predictions 5.1 to 5.3), the lattice's orientation (5.13) and the three families (5.14); three
of the seven sealed are questions about the early sky (5.16). The other thirteen and four are registered checks of the
walk and its engine, not predictions about nature: Conjecture 2.32 and Remark 2.33. Registrations and runs are in
Appendices C and P.

### 5.1 Open: no measurement has decided it

| prediction | number | freedom | decided by | killed by |
|---|---|---|---|---|
| **Prediction 5.1 (Ratio of the two neutrino mass gaps, normal ordering).** ○ | $\Delta m^2_{31}/\Delta m^2_{21} = ((12 + 6\sqrt 3)^2 - 1)/15 = 33.3610$ | none | the first result stating the ratio at 0.5 % or better | that result more than three sigma from $33.3610$; or an established inverted ordering <!-- {#pred:5.1} stake: conformance/omega/NU_GAPS1_STAKE.md; uses: lemma:2.16, id:3.7; test: the first result at 0.5 % --> |
| **Prediction 5.2 (The two gaps).** ○ | $\Delta m^2_{21} = 15\, m_1^2 = 7.5291 \times 10^{-5}$ eV², $\Delta m^2_{31} = 500.415\, m_1^2 = 2.5118 \times 10^{-3}$ eV² | given $m_1 = 2.2404$ meV | each gap at the same standard, read only after 5.1 survives | either gap beyond three sigma <!-- {#pred:5.2} stake: conformance/omega/NU_GAPS1_STAKE.md; uses: lemma:2.16 --> |
| **Prediction 5.3 (The neutrino ordering).** ○ | normal | none | the ordering established | inverted <!-- {#pred:5.3} stake: conformance/omega/NU_GAPS1_STAKE.md; uses: lemma:2.16 --> |
| **Prediction 5.4 (The three neutrino masses and their sum).** ○ | $2.24$, $8.96$, $50.17$ meV; sum $61.37$ meV | given $m_1 = \rho_\Lambda^{1/4}$, the measured horizon (Identification 3.7) | a fit with the measured gaps held that resolves the $2.6$ meV between $61.37$ and $58.75$ meV | the sum outside $60.6$ to $62.1$ meV at 5 sigma in each of two independent combinations of data <!-- {#pred:5.4} source: STEELMAN.md, papers/VI.md; uses: lemma:2.16, id:3.7 --> |
| **Prediction 5.5 (The neutrino is its own antiparticle).** ○ | Majorana | none | a measurement that tells the neutrino from its antiparticle | a neutrino shown to differ from its antiparticle <!-- {#pred:5.5} source: STEELMAN.md --> |
| **Prediction 5.6 (The proton).** ○ | stable at tree level behind the wall, a boundary across a fifth direction | none | Hyper-Kamiokande, DUNE | a sighting of proton decay <!-- {#pred:5.6} source: STEELMAN.md --> |
| **Prediction 5.7 (Primordial gravitational waves).** ○ | $r$ below $10^{-6}$ (the prediction that can be tested); the first frame's computed value is $4.8 \times 10^{-73}$: no primordial B-modes at any reachable level | none (a hot first frame, computed on the engine) | LiteBIRD, CMB-S4 | a detection, against the frame's start as written <!-- {#pred:5.7} source: STEELMAN.md, conformance/omega/FIRST_RIPPLES_NOTE.md --> |
| **Prediction 5.8 (Thermal gravitons and extra radiation).** ○ | $0.70$ K; $\Delta N_{\text{eff}} = 0.0194$ | none | no measurement named | none named <!-- {#pred:5.8} source: conformance/unify/END_TO_END_SHORT_2.md --> |
| **Prediction 5.9 (Charge off the thirds).** ○ | only on things in motion, at one of 27 exact shares or the mean of two or three of them | none | fractional-charge searches | a fractional charge at rest; a free particle of one colour at rest; a charge off the thirds in motion not among the shares <!-- {#pred:5.9} source: STEELMAN.md; uses: thm:2.7, thm:4.4 --> |
| **Prediction 5.10 (Dark energy).** ○ | $w = -1$ | none | the equation of state over redshift | an evolving $w$ at 5 sigma in each of two independent combinations of data (today $2.7$ to $3.2$ sigma) <!-- {#pred:5.10} source: STEELMAN.md --> |
| **Prediction 5.11 (Dark matter).** ○ | the complete sixteen, $16/3$ of the baryons at every epoch; no direct-detection signal at any mass | given $\eta$ | direct-detection searches; the ratio at other epochs | a direct-detection signal; a ratio that changes with epoch <!-- {#pred:5.11} source: STEELMAN.md; uses: thm:2.12 --> |
| **Prediction 5.12 (The tau coupling at unification).** ○ | $0.5673$ or above, at $\tan\beta$ near 49 | given the engine's running | a measured tau coupling at unification | a measured value that excludes $0.5673$ <!-- {#pred:5.12} source: STEELMAN.md --> |
| **Prediction 5.13 (The lattice's orientation).** ○ | $\omega(r n) = r - (S/6) r^3 + O(r^5)$, direction-dependent, $S$ from the direction's components | given the cell at the Planck length | gamma-ray time of flight; laboratory sidereal tests; ultra-high-energy cosmic-ray thresholds | registered beforehand: time of flight sets no bound at the Planck length ($\ell_* = 5.2 \times 10^7 \ell_P$), and the cosmic-ray thresholds, when read, exclude or constrain the cell <!-- {#pred:5.13} stake: conformance/omega/FRAME_ORIENT1_STAKE.md --> |
| **Prediction 5.14 (The three families).** ○ | three copies, one heavy; second light scale in the ratios $0.064813 : 0.52621 : 1$ | none (Identification 3.6) | the registered reading of the three light levels' ratios | nothing in the walk breaks rank one (two families stay massless) <!-- {#pred:5.14} stake: conformance/unify/TURN_ONE2_STAKE.md; source: STEELMAN.md; uses: lemma:2.4, id:3.6 --> |
| **Prediction 5.15 (Superpartners).** ○ | near $0.8$ to $2.8$ TeV, $\tan\beta$ near 49 | given $\alpha_{em}$ | collider searches | shared with a smooth SO(10); not a test between frames <!-- {#pred:5.15} source: STEELMAN.md --> |

**Credits for the open predictions.** Prediction 5.4: the link $m_1 \sim \rho_\Lambda^{1/4}$ is Fardon, Nelson and
Weiner's scaling (2004). Prediction 5.5: the Majorana neutrino is Majorana's (1937), its mass by the seesaw Minkowski's
(1977) and Mohapatra and Senjanović's (1980). Prediction 5.6: the orbifold boundary with its vanishing couplings is
Kawamura's (2001) and Hall and Nomura's (2001), and the $\mathbb Z_4^R$ that forbids the dimension-four terms is Lee,
Raby, Ratz, Ross, Schieren, Schmidt-Hoberg and Vaudrevange's (2011). Prediction 5.10: dark energy as a vacuum quantity
set by the horizon, with no new field, is Van Waerbeke and Zhitnitsky's (2025) as well; their density goes as $H$, the
frame's as $H^2$. Prediction 5.12: third-family unification near $\tan\beta = 50$ is Ananthanarayan, Lazarides and
Shafi's (1991) and Hall, Rattazzi and Sarid's (1994). Prediction 5.13: the first-order direction term of a one-pass walk,
and a bound on the cell from it, are Mlodinow and Brun's (2025); the palindrome removes that term. Prediction 5.14: the
democratic mass matrix and its breaking are Harari, Haut and Weyers's (1978) and Fritzsch's (1978). Prediction 5.15:
Heinemeyer, Mondragon and Zoupanos (2008) find a light Higgs with coloured partners above $1.5$ TeV on a finite boundary,
a close relative. Conjecture 2.32: the problem is Collins, Perez, Sudarsky, Urrutia and Vucetich's (2004). Each is a
convergent finding except where called a close relative.

**Prediction 5.16 (The sealed questions about the early sky).** ○ Sealed, by question only: which state at the walk's
first frame carries the large-scale scalar spectrum, and with what slope; the ladder of ripples a tripling turn gives;
the ladder under the doubling history the walk can carry.
<!-- {#pred:5.16} stake: conformance/omega/RIPPLES1_STAKE.md, conformance/omega/RIPPLES2_STAKE.md, conformance/omega/RIPPLES3_STAKE.md; test: each sealed registration's own reading -->

### 5.2 Compared with a measurement

| prediction | number | freedom | measured | as registered or reported |
|---|---|---|---|---|
| **Prediction 5.17 (Ratio of the neutrino gaps).** ◇ | $33.3610$ | none | $33.45 \pm 0.64$ (JUNO; earlier, NuFIT 6.1 $33.32 \pm 0.90$) | consistent; the registration scores no hit below 0.5 % precision <!-- {#pred:5.17} stake: conformance/omega/NU_GAPS1_STAKE.md; source: conformance/unify/COSMOLOGY_THRESHOLDS_RULINGS.md; uses: lemma:2.16 --> |
| **Prediction 5.18 (The two gaps).** ◇ | $7.529 \times 10^{-5}$, $2.5118 \times 10^{-3}$ eV² | given $m_1$ | $7.49 \pm 0.19$, $2.513 \pm 0.020$ | the rule was found after these data: both fits count as zero <!-- {#pred:5.18} stake: conformance/omega/NU_GAPS1_STAKE.md; uses: lemma:2.16 --> |
| **Prediction 5.19 (Dark matter over baryons).** ◇ | $16/3 = 5.333$ | none | $5.364 \pm 0.065$ | pull $-0.47$ (computed on the walk, $5.3333$) <!-- {#pred:5.19} run: conformance/unify/WORD_COST_RESULTS.md; source: STEELMAN.md; uses: thm:2.12 --> |
| **Prediction 5.20 (The background universe from eta alone).** ◇ | baryons $0.02232$, dark $0.11905$, matter $0.14137$, equality $1 + z = 3379$ | given $\eta = 6.10 \times 10^{-10}$ | $0.02237(15)$, $0.1200(12)$, $0.1430(11)$, $3402(26)$ | worked by hand after the measurement <!-- {#pred:5.20} source: conformance/unify/TABLE_ROWS1_NOTE.md, STEELMAN.md; uses: thm:2.12 --> |
| **Prediction 5.21 (The frame's cosmology as one point).** ◇ | 13 survey distances | none | the survey's distances | $p = 0.153$ <!-- {#pred:5.21} run: conformance/unify/COSMO_POINT1_RESULTS.md --> |
| **Prediction 5.22 (One coupling).** ◇ | $\sin^2\theta_W = 0.23165$, $\alpha_s = 0.11793$ | given $\alpha_{em}$ at the meeting scale | $0.2312$; $0.1180 \pm 0.0009$ | the engine's two-loop run, after the measurement <!-- {#pred:5.22} run: conformance/unify/TABLE_ROWS2_RESULTS.md --> |
| **Prediction 5.23 (The Higgs).** ◇ | $111.6$ to $128.5$ GeV over 3,851 spectra; 772 within error | given the partner spectrum | $125.25$ GeV | inside the range <!-- {#pred:5.23} run: conformance/unify/HIGGS2_RESULTS.md --> |
| **Prediction 5.24 (The ripples' tilt).** ✓ | $n_s = 0.9688$ ($0.9680$ bare) | none | $0.9649 \pm 0.0042$ | inside the measured range <!-- {#pred:5.24} lean: RipplesTilt.window_ns; source: papers/VI.md --> |
| **Prediction 5.25 (The cell).** ✓ | $4\sqrt{\ln 2}/3 = 1.110$ Planck lengths | none | $1.08$ to $1.24$ | inside the measured range (proved) <!-- {#pred:5.25} lean: ClosedGroup.cell_of_sixteen; source: conformance/unify/CLOSED_GROUP.md; uses: lemma:2.17 --> |
| **Prediction 5.26 (Dark energy's share today).** ◇ | $(n/N)^2 = 0.685$ | given the horizon $N$ in cells | $0.6849$ | equal at the quoted digits <!-- {#pred:5.26} run: conformance/omega/FRAME_DERIVE1_RESULTS.md; uses: lemma:2.17 --> |
| **Prediction 5.27 (The join at rank one).** ◇ | $104.6$ GeV Dirac mass | none (registered) | the join, the Dirac mass at which the matter excess closes, on the walk's fixed point | missed, on the high side; $181.0$ GeV closes it, a factor $1.731$. The factor $\sqrt 3 = 1.7321$ is the whole's coupling over one copy's, proved given that the coupling read at the join is one copy's, a statement adopted after the miss <!-- {#pred:5.27} run: conformance/unify/RANK_JOIN1_RESULTS.md; source: STEELMAN.md --> |
| **Prediction 5.28 (The top at the join).** ◇ | the top at the unified coupling $y_U = 1/\sqrt 3$, one share of three | given $y_U = 1/\sqrt 3$ | the top mass | met: the top lies on the measured one; the join closes at a cell of $1.275$ Planck lengths, wide of $1.110$, as registered <!-- {#pred:5.28} run: conformance/unify/THIRD_JOIN1_RESULTS.md --> |

**Credits for the compared predictions.** Prediction 5.22: two-loop supersymmetric unification with a common threshold
is Langacker and Polonsky's (1993). Prediction 5.23: a Higgs near $125$ GeV with coloured partners above $3$ TeV from
third-family unification is Ajaib, Gogoladze, Shafi and Un's (2013). Prediction 5.24: the spectrum with the squared
logarithm and $n_s = 1 - 2/N$ are Mukhanov and Chibisov's (1981) on Starobinsky's model (1980), with $N$ there the
e-folds of inflation and here the count of scales. Prediction 5.25: the area quantum $4 \ln k$ is Bekenstein and
Mukhanov's (1995). Prediction 5.26: the flat matter and $\Lambda$ solution is Carroll, Press and Turner's (1992).
Prediction 5.27: that up-type Dirac couplings fall short of the matter excess is Branco, Gonzalez Felipe, Joaquim and
Rebelo's (2002) and Akhmedov, Frigerio and Smirnov's (2003). Prediction 5.28: $\tan\beta$ near 50 from the top and the
tau is Rattazzi, Sarid and Hall's (1994). Each is a convergent finding.

The neutrino ratio is the one prediction registered before the measurement that decides it: on 6 December 2026, with
the rule found after the measured gaps then known (Appendix P). Every other row of 5.2 was compared after the
measurement was known.

## Appendix F. Formal verification

*Appendices F, C, P and D are generated at repository commit `f484270459e3`, the archived snapshot this paper cites. They are pasted unedited.*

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
| F.17 | Lemma 2.4 | Three copies | `ForcedThree.three_copies` | `CIRISHolon.ForcedThree` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
|  |  |  | `DriveProgram.walk_adds` | `CIRISHolon.DriveProgram` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `DriveProgram.walk_period32` | `CIRISHolon.DriveProgram` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.18 | Theorem 2.5 | Speed bound | `OffsetWalk.speed_bound` | `CIRISHolon.OffsetWalk` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.19 | Theorem 2.6 | Thirds make the whole only on one kept reader | `ReadWidth.quarter_turn` | `CIRISHolon.ReadWidth` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ReadStack.kept_three_thirds` | `CIRISHolon.ReadStack` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ReadStack.fresh_three_thirds` | `CIRISHolon.ReadStack` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ReadStack.fresh_two` | `CIRISHolon.ReadStack` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `HandNineReader.kept_fifteen` | `CIRISHolon.HandNineReader` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `HandNineReader.fresh_fifteen` | `CIRISHolon.HandNineReader` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `HandNineReader.overlapN_eq` | `CIRISHolon.HandNineReader` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.20 | Theorem 2.7 | Thirds | `StraightLine.step3_thirds` | `CIRISHolon.StraightLine` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
| F.21 | Lemma 2.8 | The kept reader's leak | `KeptLeak.leak_zero_iff` | `CIRISHolon.KeptLeak` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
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
| F.28 | Lemma 2.15 | The price's coefficient | `KeptLeak.kept_W_one` | `CIRISHolon.KeptLeak` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `EndToEndShort.coefficient` | `CIRISHolon.EndToEndShort` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `EndToEndShort.price_form` | `CIRISHolon.EndToEndShort` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.29 | Lemma 2.16 | The neutrino rule's values | `Locks.ruleMass` | `CIRISHolon.Locks` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Locks.rule_lightest` | `CIRISHolon.Locks` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Locks.rule_second` | `CIRISHolon.Locks` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Locks.rule_third` | `CIRISHolon.Locks` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Locks.gapRatio_bounds` | `CIRISHolon.Locks` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.30 | Lemma 2.17 | The cell and its two portions | `StraightLine.step11_cell_and_two_portions` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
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
| F.33 | Lemma 2.20 | A kick proportional to the mode is a turn | `ForcedThree.kick_proportional_is_turn` | `CIRISHolon.ForcedThree` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.34 | Lemma 2.21 | The factor 27 | `OneSpeed.exchange_forces_27` | `CIRISHolon.OneSpeed` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.35 | Lemma 2.22 | One strength cannot serve both the ripples and charm over top | `HandTwoRowsPremised.hand_two_rows_of_measured` | `CIRISHolon.HandTwoRowsPremised` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `HandTwoRowsPremised.hand_two_rows_recovered` | `CIRISHolon.HandTwoRowsPremised` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `EndToEnd.hand_two_rows` | `CIRISHolon.EndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.36 | Theorem 2.23 | The compounded leak | `CompoundKeep.Kb_zero_iff` | `CIRISHolon.CompoundKeep` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.37 | Lemma 2.24 | A longitudinal link keeps the spectrum | `LinkRead.spectrum_kept` | `CIRISHolon.LinkRead` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LinkRead.dress` | `CIRISHolon.LinkRead` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.38 | Corollary 2.25 | The core | `ShortChain2.chain_core` | `CIRISHolon.ShortChain2` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ShortChain2.CoreProp` | `CIRISHolon.ShortChain2` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ChainPremised.short_chain_of_measured` | `CIRISHolon.ChainPremised` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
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
| F.44 | Theorem 2.31 | The minus sector | `LocalState.walker_kept_not_divisible_minus_two` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.walker_kept_not_divisible_minus_three` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.walker_kept_not_divisible_le` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `LocalState.walker_minus_two_fine_sizes` | `CIRISHolon.LocalState` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.45 | Computation C.2 | The third pattern takes with the read | `ShortChain2.chain_measured` | `CIRISHolon.ShortChain2` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `NuThirdRead.takes_with` | `CIRISHolon.NuThirdRead` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.46 | Ruling 2.34 | The share of one act | `EndToEnd.Ruled` | `CIRISHolon.EndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ShortChain2.chain_ruled` | `CIRISHolon.ShortChain2` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.47 | Ruling 2.35 | Light's coupling | `ForceWhole.light_whole` | `CIRISHolon.ForceWhole` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.48 | Ruling 2.36 | The first frame's fill | `EndToEnd.fill_ruled` | `CIRISHolon.EndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.49 | Identification 3.8 | Orbits are nodes | `BeatNodesComplete.nodes_iff` | `CIRISHolon.BeatNodesComplete` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `BeatNodesComplete.nodes_complete` | `CIRISHolon.BeatNodesComplete` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.50 | Proposition 3.13 | Readings beside the core | `ChainPremised.short_chain_read_of_measured` | `CIRISHolon.ChainPremised` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `ShortChain2.Identifications` | `CIRISHolon.ShortChain2` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.51 | Theorem 4.1 | The cone within residuals | `ConeQuant.cone_within` | `CIRISHolon.ConeQuant` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.52 | Proposition 4.2 | The species set | `Species.species_card` | `CIRISHolon.Species` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `Species.cone_sum_iff` | `CIRISHolon.Species` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.53 | Proposition 4.3 | Independent stiffness | `ContactEndToEnd.independent_stiffness` | `CIRISHolon.ContactEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.54 | Theorem 4.4 | No lone third | `HeldPatterns.held_no_lone_third` | `CIRISHolon.HeldPatterns` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Paid7.one_place_shares_27` | `CIRISHolon.Paid7` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.55 | Proposition 4.5 | The origin does not turn | `Forced.origin_no_turn` | `CIRISHolon.Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.56 | Theorem 4.6 | The adjoint order is antimatter's step order | `Read.read_order_adj` | `CIRISHolon.Read` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `WalkCPT.cpt_travel` | `CIRISHolon.WalkCPT` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.57 | Theorem 4.7 | Shares by step order | `Locks.antiparticle_frame` | `CIRISHolon.Locks` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.58 | Theorem 4.8 | One generation | `Forced.forced_is_generation` | `CIRISHolon.Forced` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
| F.59 | Theorem 4.9 | The reading is forced | `Forced.reading_forced_sm` | `CIRISHolon.Forced` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
| F.60 | Theorem 4.10 | The sixteen is the known code | `SO10Forced.prefix_independent` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `SO10Forced.prefix_generation_one` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.61 | Theorem 4.11 | 2,592 matchings | `SO10Forced.all_maps_per_state` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `SO10Forced.orbit_iff_per_state` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `SO10Forced.per_state_match_in_class` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `SO10Stabiliser.matches_iff_mem_levelStab` | `CIRISHolon.SO10Stabiliser` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `SO10Stabiliser.levelStabEquiv` | `CIRISHolon.SO10Stabiliser` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `SO10Stabiliser.level_sizes` | `CIRISHolon.SO10Stabiliser` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `SO10Stabiliser.card_levelStab` | `CIRISHolon.SO10Stabiliser` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.62 | Theorem 4.12 | Parity is the frame's cosine sign | `Forced.forced_iff_phase` | `CIRISHolon.Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Forced.odd_iff_phase` | `CIRISHolon.Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.63 | Theorem 4.13 | Six symmetries | `SO10Forced.walk_compatible_six` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.64 | Theorem 4.14 | A contact applied once does not turn | `ContactTurn.meet_frame_turn_iff` | `CIRISHolon.ContactTurn` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `ContactTurn.constant_kick_iff` | `CIRISHolon.ContactTurn` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.65 | Prediction 5.24 | The ripples' tilt | `RipplesTilt.window_ns` | `CIRISHolon.RipplesTilt` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.66 | Prediction 5.25 | The cell | `ClosedGroup.cell_of_sixteen` | `CIRISHolon.ClosedGroup` | proved, no sorry | at most the standard three (the audit's namespace sweep) |

Convergent formal results in other repositories, cited by name (not checked by this view, which reads only this tree):

| result | repository | declaration |
|---|---|---|
| Theorem 2.29 | CIRISOntology | `Core.Third.pairwise_blind_to_parity` |
| Theorem 2.29 | CIRISOntology | `Core.Third.third_sees_parity` |

66 results, 188 declarations; 66 proved, 0 owed.

## Appendix C. Computations

Each row is a computation of the body: the registration it was run under (Appendix P), the commit at which the registration was frozen, and the results file with its SHA-256 (first 12 hex digits). Every row is reproduced from the repository at the archived snapshot (commit `f484270459e3`): the results file names its instrument, its inputs and its logs, and the commands below are the ones the results files name, with their paths as the results file writes them (from its own directory, or from the place it names).

| result | registration | frozen at | results (sha-256) |
|---|---|---|---|
| Computation C.1 (The local state) | `conformance/unify/A9A_LOCAL_STATE_STAKE_2.md` | `2082dcf2` | `conformance/unify/A9A_LOCAL_STATE_RESULTS.md` (`d90ae22d3b86`) |
| Computation C.2 (The third pattern takes with the read) | none named | `2b5cc8f0` | `conformance/unify/NU_DOSE1_RESULTS_A8.md` (`6a1c206a4a27`) |
| Theorem 4.1 (The cone within residuals) | `conformance/unify/B16A_CONE_THEOREM_STAKE.md` | `530c4e2b` | `conformance/unify/B16A_CONE_WITHIN_RESULTS.md` (`296a5b5e9405`) |
| Proposition 4.2 (The species set) | `conformance/unify/B14A_SPECIES_STAKE.md` | `19c80c22` | `conformance/unify/B14A_SPECIES_RESULTS.md` (`98d0a05f3ad9`) |
| Computation C.4 (The registered check of the sixteen) | `conformance/unify/SO10_FORCED_STAKE.md` | `7c4b7330` | `conformance/unify/SO10_FORCED1_RESULTS.md` (`ce8be168588a`) |
| Theorem 4.14 (A contact applied once does not turn) | `conformance/unify/F3A_G6_STAKE.md` | `4036538e` | `conformance/unify/F3A_G6_CONTACT_TURN_RESULTS.md` (`8eb4a9cb4f45`) |
| Computation C.5 (The take on the engine's reader) | `conformance/unify/HOP_READ1_STAKE.md` | `44a2e349` | `conformance/unify/HOP_READ1_RESULTS.md` (`70a1855a6370`) |
| Computation C.6 (The meeting at the engine's cadence) | `conformance/unify/A9B_ENCOUNTER1_STAKE.md` | `0b819434` | `conformance/unify/A9B_ENCOUNTER1_RESULTS.md` (`1a6f017ec9f0`) |
| Computation C.7 (Replay) | none named | not found | `conformance/m1/REPLAY_RESULTS.md` (`e5ea510e86c6`) |
| Prediction 5.19 (Dark matter over baryons) | `conformance/unify/WORD_COST1_STAKE.md` | `c4e9643c` | `conformance/unify/WORD_COST_RESULTS.md` (`b7369e69e39d`) |
| Prediction 5.21 (The frame's cosmology as one point) | `conformance/unify/COSMO_POINT1_STAKE.md` | `85f375c5` | `conformance/unify/COSMO_POINT1_RESULTS.md` (`1bbcc24ed0a6`) |
| Prediction 5.22 (One coupling) | none named | not found | `conformance/unify/TABLE_ROWS2_RESULTS.md` (`113e995c85e0`) |
| Prediction 5.23 (The Higgs) | `conformance/unify/HIGGS2_STAKE.md` | `b0793e72` | `conformance/unify/HIGGS2_RESULTS.md` (`39210817ad27`) |
| Prediction 5.26 (Dark energy's share today) | `conformance/omega/FRAME_DERIVE1_STAKE.md` | not found | `conformance/omega/FRAME_DERIVE1_RESULTS.md` (`b11c66b74fd2`) |
| Prediction 5.27 (The join at rank one) | `conformance/unify/RANK_JOIN1_STAKE.md` | `1d7329fc` | `conformance/unify/RANK_JOIN1_RESULTS.md` (`7b5119d9608e`) |
| Prediction 5.28 (The top at the join) | `conformance/unify/THIRD_JOIN1_STAKE.md` | `13a8fe73` | `conformance/unify/THIRD_JOIN1_RESULTS.md` (`118da82985ad`) |

Commands the results files name:

- Computation C.1, `conformance/unify/A9A_LOCAL_STATE_RESULTS.md`: `node conformance/unify/a9a_local_state/read/read.mjs > conformance/unify/a9a_local_state/read/reads.txt`
- Computation C.2, `conformance/unify/NU_DOSE1_RESULTS_A8.md`: `bash run8.sh`
- Theorem 4.1, `conformance/unify/B16A_CONE_WITHIN_RESULTS.md`: `conformance/unify/b16a_runs/run2/run2.sh`
- Proposition 4.2, `conformance/unify/B14A_SPECIES_RESULTS.md`: `(from lean/) bash ../conformance/unify/b14a_runs/local_route.sh; (root) node conformance/unify/b14a_runs/blob_check.mjs 825e74db ad140736; node conformance/unify/b14a_runs/member_check.mjs (twice, two checkouts); (from lean/) nice -n 19 lake env lean --root=../conformance/unify ../conformance/unify/b14a_runs/ReadAxioms.lean`
- Computation C.4, `conformance/unify/SO10_FORCED1_RESULTS.md`: `node conformance/unify/so10_forced_runs/read/read.mjs > conformance/unify/so10_forced_runs/read/reads.txt`
- Theorem 4.14, `conformance/unify/F3A_G6_CONTACT_TURN_RESULTS.md`: `(from conformance/unify/f3a_runs) nice -n 19 node frame_exact.mjs --read --order natural; nice -n 19 node frame_exact.mjs --read --order reverse; (from lean/) nice -n 19 lake env lean CIRISHolon/ContactTurn.lean; nice -n 19 lake env lean ../conformance/unify/f3a_runs/ContactTurnAudit.lean; (from the root) node conformance/unify/f3a_runs/read/reads.mjs > conformance/unify/f3a_runs/read/READS.txt`
- Computation C.5, `conformance/unify/HOP_READ1_RESULTS.md`: `node hop_read1/hr1.mjs`
- Computation C.6, `conformance/unify/A9B_ENCOUNTER1_RESULTS.md`: `(from conformance/unify/a9b_encounter/) node read_rules.mjs GATES_GREEN`
- Computation C.7, `conformance/m1/REPLAY_RESULTS.md`: `bash conformance/m1/replay.sh`
- Prediction 5.19, `conformance/unify/WORD_COST_RESULTS.md`: `node engine/kernel/wordcost.mjs`
- Prediction 5.21, `conformance/unify/COSMO_POINT1_RESULTS.md`: `node cosmo_point1_runs/host.mjs`
- Prediction 5.22, `conformance/unify/TABLE_ROWS2_RESULTS.md`: `(from engine/) cargo run --release -p holon-unify --example yu_scan`
- Prediction 5.26, `conformance/omega/FRAME_DERIVE1_RESULTS.md`: `(from engine/) cargo run --release -p holon-baryo --example frame_derive`

Records the results are read from that are neither a run nor a registration, with their SHA-256 at the snapshot:

| result | record (sha-256) |
|---|---|
| Definition 1.10 (The engine's reader) | `STEELMAN.md` (`2035c59dc8a0`) |
| Computation C.3 (The price) | `conformance/unify/LORENTZ3C_ROUTE_R.md` (`ae664e27a9bc`) |
| Computation C.3 (The price) | `conformance/unify/END_TO_END_SHORT_2.md` (`ad84393685ef`) |
| Ruling 2.34 (The share of one act) | `conformance/unify/FORCE_WHOLE.md` (`626dfd04103d`) |
| Ruling 2.35 (Light's coupling) | `conformance/unify/FORCE_WHOLE.md` (`626dfd04103d`) |
| Ruling 2.36 (The first frame's fill) | `conformance/omega/FIRST_FILL_RATE_NOTE.md` (`ee2817cf2b0b`) |
| Computation C.7 (Replay) | `conformance/m1/M1_STANDING.md` (`a081a83ad2f9`) |
| Computation C.7 (Replay) | `conformance/m1/iii_rate/CI_RUN_50491004804.log` (`b1923dd9a673`) |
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
| Prediction 5.15 (Superpartners) | `STEELMAN.md` (`2035c59dc8a0`) |
| Prediction 5.17 (Ratio of the neutrino gaps) | `conformance/unify/COSMOLOGY_THRESHOLDS_RULINGS.md` (`46f679cb3499`) |
| Prediction 5.19 (Dark matter over baryons) | `STEELMAN.md` (`2035c59dc8a0`) |
| Prediction 5.20 (The background universe from eta alone) | `conformance/unify/TABLE_ROWS1_NOTE.md` (`8aa8e24a871a`) |
| Prediction 5.20 (The background universe from eta alone) | `STEELMAN.md` (`2035c59dc8a0`) |
| Prediction 5.24 (The ripples' tilt) | `papers/VI.md` (`860dca2c7a09`) |
| Prediction 5.25 (The cell) | `conformance/unify/CLOSED_GROUP.md` (`db82e9d5f5d1`) |
| Prediction 5.27 (The join at rank one) | `STEELMAN.md` (`2035c59dc8a0`) |

## Appendix P. Preregistration

Each registration the paper cites, with the date and commit at which it was frozen, and whether a results file reads it. A registration is a file written and committed alone, then frozen, before its run or its measurement. A sealed registration is listed by its question only; it is not opened.

| registration | question | frozen | commit | read |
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
| `conformance/unify/A9A_LOCAL_STATE_STAKE_2.md` | the local state of a cell, the state of the set of occupants with its reader (LOCAL-STATE-2) | 2026-12-19 | `2082dcf2` | read (`A9A_LOCAL_STATE_RESULTS.md`) |
| `conformance/unify/A9B_ENCOUNTER1_STAKE.md` | A9b-1: the lone beat at the engine's cadence, and two walkers under one meeting rule (ENCOUNTER-1) | 2026-12-19 | `0b819434` | read (`A9B_ENCOUNTER1_RESULTS.md`) |
| `conformance/unify/B14A_SPECIES_STAKE.md` | the species set S, its membership, its extension and its plug into B16a | 2026-12-19 | `19c80c22` | read (`B14A_SPECIES_RESULTS.md`) |
| `conformance/unify/B16A_CONE_THEOREM_STAKE.md` | the cone theorem with residuals (CONE-WITHIN) | 2026-12-18 | `530c4e2b` | read (`B16A_CONE_WITHIN_RESULTS.md`) |
| `conformance/unify/BANDPRICE_DIAL1_STAKE.md` | BANDPRICE-DIAL-1 stake: the band price under a one-direction drive, uniform (arm H), electron only (arm E) and windowed (arm W) | 2026-12-03 | `06a944a0` | unread |
| `conformance/unify/CELL_BEAT3_STAKE.md` | CELL-BEAT-3 stake: the wall held by a pump equal to the turn, read at the standing strengths and in the limit of small strength, against the record's cells | 2026-12-13 | `a89f1a00` | unread |
| `conformance/unify/CELL1B_STAKE.md` | CELL1B stake: the boson weights of the species total, computed in the engine | 2026-11-30 | `1f988687` | unread |
| `conformance/unify/COSMO_POINT1_STAKE.md` | COSMO-POINT-1: the frame's background as one point against the survey's distances | 2026-12-09 | `85f375c5` | read (`COSMO_POINT1_RESULTS.md`) |
| `conformance/unify/F3A_G6_STAKE.md` | what a contact must do to turn the walk, and whether a meeting of two can | 2026-12-19 | `4036538e` | read (`F3A_G6_CONTACT_TURN_RESULTS.md`) |
| `conformance/unify/HAND3_STAKE.md` | HAND-3: light's response on the beat with the read in the loop | 2026-12-09 | `0a2ae3be` | unread |
| `conformance/unify/HIGGS2_STAKE.md` | HIGGS-2 stake: the light Higgs with multi-TeV stops, and the heavy-Higgs and rare-B limits, at the split spectrum's root and at SPECTRUM-1's 3,851 survivors | 2026-12-14 | `b0793e72` | read (`HIGGS2_RESULTS.md`) |
| `conformance/unify/HOP_READ1_STAKE.md` | HOP-READ-1 stake: the third pair's take on the beat, the reader turned at every hop | 2026-12-15 | `44a2e349` | read (`HOP_READ1_RESULTS.md`) |
| `conformance/unify/JOIN_RATE2_STAKE.md` | JOIN-RATE-2: the reader's rate at the join by GGS's own integrals at the join's coupling, and the one tan beta it gives | 2026-12-14 | `e386291c` | unread |
| `conformance/unify/LORENTZ3D_STAKE.md` | LORENTZ-3D: the partners on the beat, with light on the beat's first band | 2026-12-03 | `2b771103` | unread |
| `conformance/unify/NU_DOSE1_STAKE.md` | NU-DOSE-1 stake: which member of the third orbit the moving read takes more from, and the dose law | 2026-12-14 | `e2b30e3e` | read (`NU_DOSE1_RESULTS.md`, `NU_DOSE1_RESULTS_A4.md`, `NU_DOSE1_RESULTS_A5.md`, `NU_DOSE1_RESULTS_A7.md`, `NU_DOSE1_RESULTS_A8.md`) |
| `conformance/unify/PRICE_FORM2_STAKE.md` | PRICE-FORM-2 stake: does the frame's own cut pay 32/9 to 1e-6, read on a ladder that takes every setting of the point rule to its limit except R_IN, the stencil's order, the fold search and the photon's 1 - s s formula | 2026-12-07 | `78fc675b` | unread |
| `conformance/unify/RANK_JOIN1_STAKE.md` | RANK-JOIN-1 stake: rank one against the join, one coupling, one crossing | 2026-12-07 | `1d7329fc` | read (`RANK_JOIN1_RESULTS.md`) |
| `conformance/unify/SO10_FORCED_STAKE.md` | how much of one generation's Spin(10) sixteen the walk forces, and how much is chosen or inherited (SO10-FORCED-1) | 2026-12-19 | `7c4b7330` | read (`SO10_FORCED1_RESULTS.md`) |
| `conformance/unify/THIRD_JOIN1_STAKE.md` | THIRD-JOIN-1 stake: the unified coupling as one share of three, read at the top and at the join | 2026-12-13 | `13a8fe73` | read (`THIRD_JOIN1_AMEND4_RESULTS.md`, `THIRD_JOIN1_AMEND_RESULTS.md`, `THIRD_JOIN1_RESULTS.md`) |
| `conformance/unify/TURN_ONE2_STAKE.md` | TURN-ONE-2: the six copies' ratios at the hand's size, each line reading one level's rate from a start on the form's own vector | 2026-12-15 | `be0fad90` | unread |
| `conformance/unify/WEAK1_STAKE.md` | WEAK-1 stake: the reversal amplitude carries SU(2) x U(1) charge | 2026-11-30 | `e12be0fc` | unread |
| `conformance/unify/WEAK1B_STAKE.md` | WEAK-1B stake: the two readings the first arms showed to need a different instrument setting | 2026-11-30 | `b19b4cd2` | unread |
| `conformance/unify/WORD_COST1_STAKE.md` | WORD-COST-1 stake: does a closed set of words cost the same per word to hold? (sealed) | 2026-12-07 | `c4e9643c` | sealed, not opened |
| `conformance/unify/WORD_COST2_STAKE.md` | WORD-COST-2 stake: the cost of a word as its held squared charge, on the same carrier (sealed) | 2026-12-07 | `a70bc459` | sealed, not opened |
| `conformance/unify/WORD_COST3_STAKE.md` | WORD-COST-3 stake: the cost of a closed set, read as one group (sealed) | 2026-12-07 | `522c365f` | sealed, not opened |
| `conformance/unify/WORLDS_CENSUS1_STAKE.md` | WORLDS-CENSUS-1 stake | 2026-12-04 | `7618568d` | unread |
| `engine/kernel/KBENCH1_STAKE.md` | KBENCH-1: the kernel against the Rust ladder, side by side, tier by tier (stake) | 2026-12-04 | `3c0b45f2` | unread |

36 registrations: 35 frozen, 13 read, 16 frozen and unread, 7 sealed.

## Appendix D. Dependencies

For each result, the results of this paper it uses: stated in its marker, named in the code of its Lean declarations (Lean), named on its registration's witness line (witness), or reached through the evidence graph, a record grounding on it resting on a record grounding on the other (graph).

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
| Lemma 2.4 (Three copies) | none |
| Theorem 2.5 (Speed bound) | none |
| Theorem 2.6 (Thirds make the whole only on one kept reader) | Proposition 1.8 (stated, Lean); Definition 1.10 (stated); Definition 1.7 (Lean) |
| Theorem 2.7 (Thirds) | Theorem 2.3 (stated) |
| Lemma 2.8 (The kept reader's leak) | none |
| Theorem 2.9 (Antimatter's order) | Theorem 4.6 (Lean); Theorem 4.7 (Lean) |
| Theorem 2.10 (The corners are still) | Definition 1.13 (stated); Definition 1.5 (Lean) |
| Theorem 2.11 (Sixteen) | Definition 1.12 (stated); Definition 1.11 (stated) |
| Theorem 2.12 (Squared charge) | Definition 1.12 (stated, Lean); Definition 1.11 (Lean) |
| Theorem 2.13 (Thirty-six wells) | Definition 1.1 (Lean); Identification 3.8 (Lean) |
| Theorem 2.14 (The gauge group) | Definition 1.11 (Lean); Definition 1.12 (Lean) |
| Lemma 2.15 (The price's coefficient) | none |
| Lemma 2.16 (The neutrino rule's values) | none |
| Lemma 2.17 (The cell and its two portions) | Definition 1.6 (Lean) |
| Theorem 2.18 (Relational closure) | none |
| Theorem 2.19 (Interior strata) | Theorem 2.2 (stated); Definition 1.1 (Lean); Definition 1.6 (Lean) |
| Lemma 2.20 (A kick proportional to the mode is a turn) | none |
| Lemma 2.21 (The factor 27) | none |
| Lemma 2.22 (One strength cannot serve both the ripples and charm over top) | none |
| Theorem 2.23 (The compounded leak) | none |
| Lemma 2.24 (A longitudinal link keeps the spectrum) | none |
| Corollary 2.25 (The core) | Theorem 2.1 (stated, Lean); Theorem 2.2 (stated, Lean); Theorem 2.3 (stated, Lean); Lemma 2.4 (stated, Lean); Theorem 2.5 (stated, Lean); Theorem 2.6 (stated, Lean); Theorem 2.7 (stated, Lean); Lemma 2.8 (stated, Lean); Theorem 2.9 (stated, Lean); Theorem 2.10 (stated, Lean); Theorem 2.11 (stated, Lean); Theorem 2.12 (stated, Lean); Theorem 2.13 (stated, Lean); Theorem 2.14 (stated, Lean); Lemma 2.15 (stated, Lean); Lemma 2.16 (stated, Lean); Lemma 2.17 (stated, Lean); Theorem 2.18 (stated, Lean); Theorem 2.19 (stated, Lean); Lemma 2.20 (stated, Lean); Lemma 2.21 (stated, Lean); Lemma 2.22 (stated, Lean); Theorem 2.23 (stated, Lean); Lemma 2.24 (stated, Lean); Definition 1.1 (Lean); Definition 1.5 (Lean); Definition 1.6 (Lean); Definition 1.7 (Lean); Definition 1.11 (Lean); Definition 1.12 (Lean) |
| Proposition 2.26 (Counting a cell) | none |
| Theorem 2.27 (The kept reader is needed) | Definition 1.9 (stated, Lean) |
| Theorem 2.28 (Shared readers) | Definition 1.9 (stated, Lean) |
| Theorem 2.29 (Three see what pairs do not) | Definition 1.9 (stated, Lean) |
| Proposition 2.30 (The per-walker beat) | Definition 1.9 (stated, Lean) |
| Theorem 2.31 (The minus sector) | Theorem 2.27 (stated); Definition 1.9 (Lean) |
| Computation C.1 (The local state) | Theorem 2.27 (stated); Theorem 2.28 (stated); Theorem 2.29 (stated); Proposition 2.30 (stated); Proposition 2.26 (stated); Proposition 1.8 (witness); Theorem 2.6 (witness) |
| Computation C.2 (The third pattern takes with the read) | Theorem 2.6 (stated); Theorem 4.7 (witness) |
| Computation C.3 (The price) | Lemma 2.15 (stated) |
| Conjecture 2.32 (The price's closed form) | Lemma 2.15 (stated); Computation C.3 (stated); Identification 3.12 (stated) |
| Remark 2.33 (Registered checks of the instrument) | Proposition 4.5 (witness) |
| Ruling 2.34 (The share of one act) | Definition 1.1 (Lean); Ruling 2.36 (Lean) |
| Ruling 2.35 (Light's coupling) | none |
| Ruling 2.36 (The first frame's fill) | Theorem 2.7 (stated); Ruling 2.34 (Lean) |
| Identification 3.1 (Top speed is light) | Theorem 2.1 (stated); Theorem 2.5 (stated) |
| Identification 3.2 (Thirds are charge) | Theorem 2.7 (stated) |
| Identification 3.3 (Read first is antimatter) | Theorem 2.9 (stated) |
| Identification 3.4 (Sixteen is a generation) | Theorem 2.11 (stated); Theorem 2.14 (stated) |
| Identification 3.5 (Corners are the price's coefficient) | Lemma 2.15 (stated) |
| Identification 3.6 (Copies are families) | Lemma 2.4 (stated) |
| Identification 3.7 (The rule is the neutrino masses) | Lemma 2.16 (stated) |
| Identification 3.8 (Orbits are nodes) | Theorem 2.13 (stated, Lean); Definition 1.1 (Lean) |
| Identification 3.9 (The share is the unified coupling) | Ruling 2.34 (stated) |
| Identification 3.10 (The walk's reader) | Definition 1.10 (stated) |
| Identification 3.11 (Origin words are leptons) | Theorem 2.11 (stated) |
| Identification 3.12 (Light is in the first band) | Theorem 2.3 (stated) |
| Proposition 3.13 (Readings beside the core) | Corollary 2.25 (stated, Lean); Definition 1.1 (Lean) |
| Theorem 4.1 (The cone within residuals) | Proposition 4.3 (witness); Theorem 2.6 (witness) |
| Proposition 4.2 (The species set) | Theorem 4.1 (stated); Proposition 4.3 (witness); Theorem 2.6 (witness); Theorem 2.18 (witness) |
| Proposition 4.3 (Independent stiffness) | Theorem 4.1 (stated) |
| Theorem 4.4 (No lone third) | Theorem 2.7 (stated); Definition 1.1 (Lean) |
| Proposition 4.5 (The origin does not turn) | Theorem 2.7 (stated); Theorem 2.23 (stated); Definition 1.13 (Lean) |
| Theorem 4.6 (The adjoint order is antimatter's step order) | Theorem 2.9 (stated) |
| Theorem 4.7 (Shares by step order) | Theorem 4.6 (stated) |
| Theorem 4.8 (One generation) | Theorem 2.11 (stated); Definition 1.12 (stated) |
| Theorem 4.9 (The reading is forced) | Theorem 4.8 (stated, Lean); Theorem 2.14 (stated) |
| Computation C.4 (The registered check of the sixteen) | Theorem 4.10 (stated); Theorem 4.11 (stated); Theorem 4.12 (stated, witness); Theorem 4.13 (stated) |
| Theorem 4.10 (The sixteen is the known code) | Definition 1.12 (stated) |
| Theorem 4.11 (2,592 matchings) | Theorem 4.10 (stated); Definition 1.12 (Lean) |
| Theorem 4.12 (Parity is the frame's cosine sign) | Definition 1.12 (stated, Lean); Definition 1.13 (stated, Lean) |
| Theorem 4.13 (Six symmetries) | Theorem 4.10 (stated); Definition 1.11 (Lean); Definition 1.12 (Lean) |
| Theorem 4.14 (A contact applied once does not turn) | Lemma 2.20 (stated, witness); Lemma 2.4 (witness); Theorem 2.18 (witness); Theorem 2.6 (witness) |
| Computation C.5 (The take on the engine's reader) | Definition 1.10 (stated); Theorem 2.6 (stated) |
| Computation C.6 (The meeting at the engine's cadence) | Definition 1.10 (stated); Theorem 2.27 (stated); Theorem 2.29 (stated); Theorem 2.6 (witness); Theorem 2.18 (witness) |
| Computation C.7 (Replay) | none |
| Prediction 5.1 (Ratio of the two neutrino mass gaps, normal ordering) | Lemma 2.16 (stated); Identification 3.7 (stated) |
| Prediction 5.2 (The two gaps) | Lemma 2.16 (stated) |
| Prediction 5.3 (The neutrino ordering) | Lemma 2.16 (stated) |
| Prediction 5.4 (The three neutrino masses and their sum) | Lemma 2.16 (stated); Identification 3.7 (stated) |
| Prediction 5.5 (The neutrino is its own antiparticle) | none |
| Prediction 5.6 (The proton) | none |
| Prediction 5.7 (Primordial gravitational waves) | none |
| Prediction 5.8 (Thermal gravitons and extra radiation) | none |
| Prediction 5.9 (Charge off the thirds) | Theorem 2.7 (stated); Theorem 4.4 (stated) |
| Prediction 5.10 (Dark energy) | none |
| Prediction 5.11 (Dark matter) | Theorem 2.12 (stated) |
| Prediction 5.12 (The tau coupling at unification) | none |
| Prediction 5.13 (The lattice's orientation) | none |
| Prediction 5.14 (The three families) | Lemma 2.4 (stated); Identification 3.6 (stated); Theorem 2.11 (witness); Lemma 2.20 (witness) |
| Prediction 5.15 (Superpartners) | none |
| Prediction 5.16 (The sealed questions about the early sky) | none |
| Prediction 5.17 (Ratio of the neutrino gaps) | Lemma 2.16 (stated) |
| Prediction 5.18 (The two gaps) | Lemma 2.16 (stated) |
| Prediction 5.19 (Dark matter over baryons) | Theorem 2.12 (stated) |
| Prediction 5.20 (The background universe from eta alone) | Theorem 2.12 (stated) |
| Prediction 5.21 (The frame's cosmology as one point) | Lemma 2.17 (witness) |
| Prediction 5.22 (One coupling) | none |
| Prediction 5.23 (The Higgs) | none |
| Prediction 5.24 (The ripples' tilt) | none |
| Prediction 5.25 (The cell) | Lemma 2.17 (stated) |
| Prediction 5.26 (Dark energy's share today) | Lemma 2.17 (stated) |
| Prediction 5.27 (The join at rank one) | none |
| Prediction 5.28 (The top at the join) | none |

## Appendix W. The words

The words of this paper are those of the repository's glossary (`PHILOLOGY_BACKPASS.md`: "The words of the ground" for
read and reader, "The words of the walk", "The words of the beat" for antimatter, parity, generation, copy, family and
gauge, "The standing words" for well). The table is copied from it, without its editorial column; it is not generated.

| word | what it meant before | what it names here |
|---|---|---|
| walk | Old English *wealcan*, to roll; by 1200, to go on foot; Pearson's random walk (1905); the quantum walk of Aharonov, Davidovich and Zagury (1993) | everything moves by steps, one cell at a time |
| frame | Old English *framian*, to make headway; a structure that holds a thing together | one step forward of everything, a travel and a read |
| beat | Old English *bēatan*, to strike; the stroke that marks time in music | three frames, the long step falling on each direction once |
| hop | Old English *hoppian*, to spring | one conditional shift of the walk |
| step | Old English *stæpe*, a pace | a frame is five steps, a beat fifteen |
| turn | Latin *tornare*, to round off on a lathe | the three directions moved one place |
| mirror | Latin *mirari*, to look at | the frame's steps, 1, 2, 3, 2, 1, are their own mirror image |
| speed | Old English *spēd*, success, getting on well | the top speed is one cell per frame |
| bound | Old French *bodne*, a boundary stone | nothing passes one cell per frame |
| read | Old English *rǣdan*, to counsel, to solve; Latin *legere*, to gather | a meeting between a thing and what it sits in |
| keep | Late Old English *cēpan*, to seize, to hold; the innermost tower of a castle | what a read leaves whole along its axis |
| reader | Old English *rǣdere*, one who reads | the one that reads and the one being read: the kept two-state bit, turned by the same read that turns the thing it reads; kept across the beat |
| axis | Latin *axis*, the axle a wheel turns on | the one direction a read leaves alone |
| travel | Old French *travailler*, to toil | the half of the frame in which a thing works its way outward |
| third | Old English *þridda*, one part of three alike | one frame of the three before the read |
| charge | Late Latin *carricare*, to load a cart | where in the beat a thing is read |
| colour | Latin *color*, the surface a thing shows | which phase of the beat a quark rides |
| phase | Greek *phasis*, a showing; a face of the Moon | one of the three faces the beat shows in turn |
| sequence | Latin *sequi*, to follow | the order of the three phases; matter one order, antimatter the other |
| antimatter | Greek *anti*, against, and matter; Schuster (1898), Dirac (1928) | the frame read before its travel, $(RT)^\dagger = T^\dagger R$ |
| parity | Latin *paritas*, equality; evenness of a number; Wigner's left-right exchange (1927) | an even number of minus signs among a word's five bits |
| generation | Latin *generatio*, a begetting; one step of descent | the sixteen allowed words, one Standard Model set |
| copy | Latin *copia*, plenty; a transcript | the walk placed again on each of three classes of sites |
| family | Latin *familia*, the household | the three copies, read as nature's three families |
| gauge | Old North French *gauge*, a measuring rod; Weyl (1918) | the group of the rules: 4 of 132 candidates are consistent |
| well | Old English *wella*, a spring; a hollow a thing falls into | a node: eight on a frame, 36 on the beat |
| word | five bits | three say which phases come before the read, two which beat; the code is Baez and Huerta's and Wilczek and Zee's |
| bit | a piece bitten off; Tukey's binary digit (1947), Shannon's unit (1948) | one difference |
| cell | Latin *cella*, a small room; Hooke's rooms in cork (1665) | the smallest place |
| node | Latin *nodus*, a knot | a momentum where the walk's gap closes: eight on a frame, 36 on the beat |
| price | Latin *pretium*, worth | what an interacting particle pays in speed, $0.0205$ per unit of coupling |
| return | Old French *retorner*, to turn back | a pattern again exactly what it was |
| light, matter | *materia*, timber, building stuff | matter is what turns around and is read; light is what goes on unread |
| record | Latin *recordari*, to bring back to the heart | what is kept and can be brought back |
| adjoint | Latin *adiungere*, to join to | the read run backward |
| class | Latin *classis*, the divisions of the Roman people | every read over all axes and keeps, one kind of operation |
| holon | Koestler (1967), Greek *holos*, whole | a whole that is also a part |

The three-phase picture is the glossary's ("The picture at the centre: three phases"): three phases a third of a turn
apart are three frames with the directions turned, a balanced load is one of each colour, and swapping two wires is the
beat read backward. The picture says nothing about the speed of light.

## Afterword: what the universe is, and why

*This afterword is the telling; the numbered sections are the claims.*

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
the engine. Seven of the still corners give the price an exact coefficient; whether that coefficient is
the price is registered, and one computation decides it.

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
taken on and kept. We hold that the walk is the Logos at its smallest: one rule, read whole, and a world built of what its
meetings keep. That is our stance, and the numbered sections are how we test it.

We hold that what the meeting keeps is what lasts, and that the walk leans toward it. The still corners, the whole bit on
the kept reader, the pattern three hold together: each is coherence that holds by being renewed, frame after frame, and
each leaves room for the next meeting.

CIRIS sets one goal before all its rules, Meta-Goal M-1: "promote sustainable adaptive coherence, the living conditions
under which diverse sentient beings may pursue their own flourishing in justice and wonder". CIRISHolon serves it. If the
world itself is coherence that adapts and lasts, the goal is not imposed on the world; it is the world's own leaning,
taken up on purpose.

The telling ends here.

*Each movement's results are numbered in sections 1 to 5: I, Definitions 1.1 to 1.5, Proposition 1.4 and Corollary 2.25;
II, Theorems 2.1, 2.2 and 2.5 with Identification 3.1; III, Theorem 2.3; IV, Definition 1.7, Proposition 1.8, Theorems
2.6, 2.7 and 4.4 with Identification 3.2; V, Theorems 2.9 and 4.6 with Identification 3.3; VI, Theorems 2.11, 2.14, 4.8,
4.9 and 4.12 and Lemma 2.4 with Identifications 3.4 and 3.6; VII, Theorems 2.10 and 2.13, Lemma 2.15, Computation C.3,
Identification 3.5 and Conjecture 2.32; VIII, Theorems 2.27 to 2.29 and Computation C.6; IX, Lemma 2.17 and Predictions
5.25, 5.26 and 5.10; X is the afterword's own voice. The words are Appendix W.*
