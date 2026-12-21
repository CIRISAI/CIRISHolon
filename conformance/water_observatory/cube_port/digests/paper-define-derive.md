# paper-define-derive: one_walk.tex L1-919

Source: `/home/user/cirisai/cirisholon/papers/one_walk/one_walk.tex` L1-919 of 2256 (Eric Moore, 19 December 2026, tag `one-walk`). Marks (L71-86): Lean (proved and checked in Lean 4; a definition: stated and checked), computed, open, principle; the paper-proof mark (L35) is never used. [LEAN] = from `/home/user/cirisai/cirisholon/lean/CIRISHolon/`, not printed in the paper. [CHK] = recomputed, passing: `/tmp/claude-0/s/139123152730/scratchpad/work/paper-define-derive/check.mjs`. Ln = line n.

## 1. THE OBJECT, EXACTLY

L122: "the walk is the only object that meets them." Every definition is marked Lean.

- **Def 1.1 Grid** (L124): site x in Z^3, "counted in half-cells"; cell side 2 half-cells; odd(x) = number of odd coordinates: 0 corner, 1 edge middle, 2 face middle, 3 body centre.
- **Def 1.2 Spin rule** (L132): V abelian group; per direction a, additive U_a, D_a: V->V with U_a^2=U_a, D_a^2=D_a, U_aD_a=D_aU_a=0, U_a+D_a=id: a forward part and a back part.
- **Def 1.3 Step** (L139): (H_a^n psi)(x) = U_a psi(x-n e_a) + D_a psi(x+n e_a), n half-cells.
- **Prop 1.4** (L147): H_a^n H_a^m = H_a^(m+n); H_a^0=id.
- **Def 1.5 Frame** (L156): F_0 = H_a^1 H_b^1 H_c^2 H_b^1 H_a^1 "(as a list, applied left to right)"; frame r = the directions turned r places, a->b->c->a. The one rule: an update "moves no value more than one cell, two half-cells, along any direction".
- **Momentum form** (L166-172): k per cell; a step of n half-cells along a turns the spin about axis a through n k_a/2; turn_a(j) = cos(pi j/32)+sin(pi j/32)e_a, unit quaternions, e_2e_3=e_1; on k_a=2pi t_a/32: U(t) = turn_1(t_1)turn_2(t_2)turn_3(2t_3)turn_2(t_2)turn_1(t_1).
- **Prop 1.6** (L174): Re U = cos k_1 cos k_2 cos k_3 for frames 0,1,2; cos(omega)=c_1c_2c_3, omega in [0,pi]; first back after P frames iff c_1c_2c_3=cos(2pi a/P), a prime to P, 2a<=P. 32-grid: P=1,2,3,4,6,8,16,32 for 4,4,48,5768,48,48,96,192 modes; no other mode returns [CHK]. Speeds (L199-210, outside the checked statement): 1 along one axis for periods 8,16,32; +-1/sqrt3 on two axes for periods 3,6; |c_bc_c| along a for period 4.
- **Def 1.7 Beat** (L212): B = F_0F_1F_2; p(n) = the forward piece's site after n steps. (direction,size): (1,1)(2,1)(3,2)(2,1)(1,1) (2,1)(3,1)(1,2)(3,1)(2,1) (3,1)(1,1)(2,2)(1,1)(3,1).
- **Def 1.8 Read, reader** (L220): "A frame is a travel and a read." Reader = two-state record in C^2. A read of angle theta on a branch of eigenvalue a=+-1 leaves r_a(theta) = (cos theta, -i a sin theta); a further read acts by T_a(theta) = [[cos theta, -i a sin theta],[-i a sin theta, cos theta]]; overlap <u,v> = sum conj(u_i)v_i.
- **Prop 1.9** (L232): T_a(theta)r_a(theta') = r_a(theta+theta'); <r_1(theta),r_-1(theta)> = cos 2theta.
- **Def 1.10 Kept, fresh** (L242): "On a cell of N walkers, one frame is the travel on the walkers' modes and then each occupant's read on its own reader; the beat is three frames." Kept reader: carried through the beat, "traced out only at its end". Fresh: new each frame, traced out after it. Site reader: shared by a site's occupants. Retained view: "the state of the walkers with every reader traced out". Read classes: "on the spin, on the walk at one place, and on the walk at every place".
- **Def 1.11 Engine's reader** (L254): "one reader kept across the beat and turned after every one of the beat's fifteen steps by pi/60: the read exp(-i theta (A (x) sigma_x)), with A the spin along colour's axis (1,1,1)/sqrt 3, acting on the walker's own reader bit, after each step in time order"; the third class of 1.10 "takes pi/12 once a frame".
- **Def 1.12 Words** (L267): w = (s_1,s_2,s_3,w_1,w_2) in {+-1}^5. "The three step signs say which of the beat's three steps come before the read; w_1, w_2 say which beat." m(w) = #{s_i=+1} = frames before the read; "a read after m frames sits at step 5m of the beat".
- **Def 1.13 Parity, charges** (L276): allowed iff s_1s_2s_3w_1w_2=1; 6Q=3w_1+(s_1+s_2+s_3); 4T_3=w_1-w_2; 12Y=3w_1+3w_2+2(s_1+s_2+s_3).
- **Def 1.14 Corners** (L284): k(b) in {0,pi}^3; c(k) = cos k_1 cos k_2 cos k_3.

Left implicit:
- No coin: mixing comes only from U_a, D_a of different axes not commuting.
- The walk's spin rule (L166) is never printed as matrices. [LEAN] `HandNineReader.spinProj` = (1/2)(1 +- sigma_a) on C^2, plus rides forward; then e_a = -i sigma_a.
- Later steps multiply on the left ([LEAN] `StraightLine.wave`); [CHK] this order gives the 36 nodes of 2.13, the reverse order puts them at -k.
- [CHK; LEAN `CubeWalk.frame_in_cell`] after whole steps odd(p) = 0,1,2,2,1,0: the body centre is the midpoint of the size-2 step.
- From 1.12-1.13: Q = m(w)/3-(1-w_1)/2; Y = Q-T_3.

## 2. PHYSICAL ASSUMPTIONS, COMPLETE LIST

D definition; P the one adopted principle; H hypothesis of one result; I implicit.

- A1 D (1.1-1.3): space is Z^3 in half-cells, time is discrete steps, values lie in an abelian group split per direction into forward and back parts.
- A2 D (1.5, 1.7): only spin-conditioned shifts move anything: a,b,c,b,a, sizes 1,1,2,1,1; three frames, directions turned, make a beat.
- A3 I (L166): the walk's value is a two-state spin.
- A4 D (1.8, 1.10): a frame is a travel then a read; the reader is a two-state record, kept across the beat, traced out only at its end.
- A5 D (1.11): the engine's reader: exp(-i theta A (x) sigma_x), A along (1,1,1)/sqrt3, pi/60 a step; that the walk's reader is this one is Identification 3.10, open.
- A6 D (1.12-1.13): five-sign words, one parity, the charges of 1.13.
- A7 D (2.27): a cell holds up to three walkers; labelled, fermionic and bosonic statistics are defined, none selected.
- A8 P (L794): "a record is written whole into its cell, at every scale"; L879 extends it "to a state's occupation".
- A9 H of 2.37 (L883): the first frame's horizon, radius two cells, "as the radiation-era horizon of 2n cells at frame n gives".
- A10 D in 2.35 (L827): the unified group breaks at one scale M_*; at and above it one coupling for the sixteen.
- A11 H of the neutrino rule (L532-555): P1 the read is a plane of fixed thickness moving one cell a frame; P2 dose = time in the plane (computed, to 0.74 % and 0.37 %); P3 one shared heavy state (seesaw); P4 the read is its own CPT image.
- A12 H of 2.23 (L643): nu=0.5129, c_t=1.88e-4, x_0=0.0213699295377, "computed on the walk and enter as named premises".
- A13 I: supersymmetric partners (L489, L628); a hot start at g_*s=228.75 (2.38); alpha_em given (2.39).
- A14 I (L298, L489): the carrier, "the walk with its read placed in the frame"; that the formulas of 2.5, 2.8, 2.9, 2.24 are the walk's is unchecked.
- A15 D in 2.9 (L417): CPT = complex conjugation with the half-turn about the middle axis, (k_1,k_2,k_3)->(k_1,-k_2,k_3).
- A16 D (L474): the 132 candidate groups are "exactly the searched set".

Stated as NOT assumed:
- L294: "the 24 other than Proposition 2.17 hold with no hypothesis".
- L794: "Every value of Sections 1 to 2.3 follows from the definitions, or is computed." "No number anywhere in the paper is set by hand."
- L921, of every physical reading (Identifications 3.1-3.12): "The core neither proves nor assumes it."

## 3. RESULTS OF SECTION 2

Mark is Lean unless stated. Twelve follow from the definitions (L296); twelve are standalone (L298): 2.4, 2.5, 2.8, 2.9, 2.15, 2.16, 2.19, 2.21-2.25.

- 2.1 Top speed: for every V and spin rule a frame moves no value more than one cell per direction; the mover gives (F_r psi)(x)=psi(x-(2,2,2)).
- 2.2: odd(p(n)) = 0,1,2,3,2,1,0 along the frame, which ends one cell away along each direction.
- 2.3: the beat is 15 steps; each direction gets four unit steps and one double step.
- 2.4 Three copies: for turns whose angles add, with turn_1(32)=turn_2(32)=z central, z^2=1, turn_3(64)=1: U(q+32j(1,1,1))=U(q), j=0,1,2; the walk's z=-1. "On a grid three times finer, a step of three cells therefore gives three copies of every word."
- 2.5 Speed bound: |grad omega|^2 = ((s_1c_2c_3)^2+(c_1s_2c_3)^2+(c_1c_2s_3)^2)/(1-(c_1c_2c_3)^2) <= 1.
- 2.6: <r_1(pi/4),r_-1(pi/4)>=0: a quarter turn writes one bit. Kept reader: 3 x pi/12 = 15 x pi/60 = pi/4. Fresh each frame leaves cos^3(pi/6)=3sqrt3/8, "(2/3)^3 = 8/27 unwritten"; fresh each step, cos^15(pi/30) ([CHK] 0.920906).
- 2.7 Thirds: Phi(k) = the beat's total turn, sh(k,p) = its share after p steps, sigma = the cyclic turn of the axes. "Wherever Phi(k) != 0, a closed group of three read together holds 0, 1/3, 2/3, 1 of the beat after 0, 5, 10, 15 steps"; sh(k,5)+sh(sigma k,5)+sh(sigma^2 k,5)=1. [LEAN `StraightLine.gturn`] a step's turn is 1-cos(n kappa_a), kappa per half-cell.
- 2.8: for unit n, |x|^2-(n.x)^2=0 iff x=(n.x)n; the left side is the kept reader's leak of a branch per beat (L409).
- 2.9 Antimatter's order: the walk's CPT map sends (R_theta T)^-1 to T R_theta (R_theta the read on the colour axis, T the travel): "travel then read" becomes "read then travel".
- 2.10: at each corner the frame is +-1 with no turn: eight still points.
- 2.11 Sixteen: 16 of 32 words allowed, 1,3,3,1 by m=0,1,2,3 for each w_1; the sums of 6Q, 12Y and (12Y)^3 vanish.
- 2.12: sum (6Q)^2=192, sum Q^2=16/3; sin^2 theta_W=3/8 (L452).
- 2.13 Thirty-six wells: the nodes (beat=+-1) fall in ten orbits of sizes 1,6,6,3,3,1,4,4,4,4: 36 momenta of the zone, half-trace +1 at 14 and -1 at 22, no other node. [LEAN `BeatNodes.orbitCodes`; CHK] in that order, with the sign: origin +; (+-pi/3)e_a -; (+-2pi/3)e_a +; pi e_a -; (pi,pi,0) type +; (pi,pi,pi) -; (+-pi/2)^3 of sign product +1 +, of -1 -; eps*theta_g and eps*(pi-theta_g), eps_1eps_2eps_3=-1, both -; theta_g=arcsin((sqrt5-1)/2)=0.2121pi.
- 2.14: 4 of 132 candidate groups are consistent: SO(10) on the 16, E_6 on the 27, their conjugates.
- 2.15: -4+4/9=-32/9; (3/2)(32/9)=16/3; (16/3)/(24pi^2)=2/(9pi^2); (2/(9pi^2))ln 3-1/(24pi^2)=(16 ln 3-3)/(72pi^2). L489: -32/9 is the summed weight of the eight massless cones of a carrier with one read a frame.
- 2.16: m(v)=4/(1-v)^2: m(-1)=1, m(0)=4, m(1/sqrt3)=12+6sqrt3; gap ratio in (33.36, 33.362).
- 2.17 (not in the core; premises A11 unchecked): dwell d(v)=1/(1-v), m=(2d)^2; the sign of 1/sqrt3 is "computed on the kernel three ways, not chosen".
- 2.18: a cell of width 2sqrt(k) Planck lengths holds k nats; l^2/4=1 iff l=2; (3/(8pi G l^2))(4pi l^3/3)=(1/(2pi l))(pi l^2/G); its closure clause: Section 7.
- 2.19 Relational closure: T an evolution on a finite dimension, P the projection onto the retained one-body space, Q=1-P. (A1) "A discarded state that returns to view witnesses that the one-body projection is not closed: P T Q != 0." (A2) The cyclic hull of the retained space is the least invariant extension, reversible on a finite dimension with injective evolution. (A3) covariant links; (A4) no CP from rank-one forms.
- 2.20: in every frame steps 1 and 4 sit at edge middles, steps 2 and 3 at face middles.
- 2.21: for turns whose angles add, the frame at momenta (m_a k_a) equals the frame at k "driven by whole steps (m_1, m_2, m_3), in which every step along axis a is the turn applied m_a times."
- 2.22: (f/(3B))(x/D)=(9/B)(x/D) iff f=27.
- 2.23: with A12 and eps(t)=nu/(2t): t > 21,330 frames gives eps < 1.21e-5 < c_t/15.
- 2.24 Compounded leak: p_s(k)=(2/3)sin^2(n_s k_a(s)/2); K_lambda(k) = 1 - prod_{s=1..15}(1-lambda p_s(k)), lambda in (0,1]; K=0 iff every cos k_a=1. L656: K_lambda is "the carrier's mass".
- 2.25: a site-phase link M~=D_g M D_g^-1 keeps det(z-WR), W the travel, R the read.
- 2.26 The core: 2.1-2.25 other than 2.17, "one checked statement of 37 conjuncts".
- 2.27-2.32, C.1: Section 5.
- C.2 (computed): one frame repeated, a fresh reader each frame, at a frame's third of the bit: Delta_3 = -1.5537e-6 and -5.5790e-6, bars near 1e-13.
- C.3 The price (computed): "An interacting particle on the beat slows by 0.0205139 per unit of coupling, alike on the three directions to seven figures, converged over six resolutions."
- 2.33 (open): the price is (16 ln 3-3)/(72pi^2)=0.0205144; a registered computation decides it at 1e-6.
- 2.34 (remark): twelve registered checks wait to be read; four more are sealed.
- 2.35 (principle): 4pi/g^2=8pi. A word is taken with chance g^2t^2 at first order, g^2=theta^2/6 on colour's axis; eight words with T_3=+-1/2 give the count 2g^2=1; the step holds ln 16 nats.
- 2.36 (principle): e^2 sum Q^2=1, so e^2=3/16.
- 2.37 (principle, A9): the heaviest state's deficit is 1, 2/3, 1/3 on frames [0,3],[3,6],[6,9], zero after frame 9.
- 2.38, 2.39 (remarks): hot start: thermal gravitons today at 0.70 K, Delta N_eff=0.0194; partners near 0.8 to 2.8 TeV, tan beta near 49.

## 4. CONSTANTS AND UNITS

- cell = 2 half-cells; frame = 5 steps = one cell per direction; beat = 15 steps = 3 frames; top speed 1 cell a frame (2.1).
- mode grid k_a=2pi t_a/32, turn_a(32)=-1; return periods 1,2,3,4,6,8,16,32 frames (1.6).
- one bit: theta=pi/4; the read is pi/12 a frame or pi/60 a step (2.6, 1.11); thirds 0, 1/3, 2/3, 1 (2.7).
- wells: 8 a frame, 36 a beat (2.10, 2.13); 16 words, sum Q^2=16/3 (2.12).
- price 0.0205139 per unit of coupling (C.3), conjectured 0.0205144 (2.33), coefficient 32/9 (2.15); neutrino rule 1, 4, 12+6sqrt3, gap ratio 33.3610 (2.16, L49).
- under the principle: g^2=1/2, 4pi/g^2=8pi, e^2=3/16, fill 1, 2/3, 1/3 (2.35-2.37).
- ABSENT from the whole paper (grep): pi/24, 7.873 %, 0.255122, 0.816497.

Units in L1-919:
- Length: only Lemma 2.18 with Ruling 2.35(c): the step holds ln 16 nats, [CHK] 2sqrt(ln 16)=3.3302 Planck lengths. The cell, 4sqrt(ln 2)/3=1.110 Planck lengths, is Prediction 5.23 (L1491-1493, outside these lines).
- Time: no SI value of a frame or a beat: ABSENT. One cell a frame is named light's speed only in Identification 3.1 (L923, open).
- SI: no metre, second or kilogram in these lines. Arithmetic, not in the paper: the cell is 1.794e-35 m; at one cell a frame, a frame is 5.985e-44 s.
- Scale ladder: only the tiers of 2.37 (L881, quoted in Section 7).

## 5. THE LOCAL STATE (subsection 2.2, L681-747)

The text:
- Prop 2.27 (Lean): "A cell holds a set of up to three walkers. Its statistics, labelled, fermionic or bosonic, are defined and counted"; under exclusion C(|C|,N) states.
- Thm 2.28 (Lean): "At each of the three classes of read operator, on the walk's cell with the walk's travel, at N = 1, 2, 3, the kept beat leaves the retained view different from the fresh channel. The same holds for site readers."
- Thm 2.29 (Lean): "Readers shared at a site leave the set in a state private readers do not."
- Thm 2.30 (Lean): "three occupants of a cell have two states, positive and of trace one, whose marginals on every pair are equal and whose readers, kept across the beat, hold different records."
- Prop 2.31 (Lean): "For every travel, the per-walker beat is the lone walker's, repeated."
- Thm 2.32 (Lean): "Per walker at N = 2 in the minus sector, on the coherence the kept reader gives 0 and the fresh reader -27/128."
- C.1 (computed): the 31 registered statements hold. "They are existence statements at pi/12 on a three-site ring model, each with one witness; nothing is measured on the engine."

[LEAN] `LocalState.lean`, the model behind them:
- `CellIdx`: N occupants (N fixed), each a mode (fine site, spin, word), under `IndexRule` (labelled, multiset, exclusion); `ReaderPlace` perWalker (own reader bit) or perSite (one shared bit per fine site); exchange `Sign` free.
- `WalkMode = Fin 3 x Fin 2`: three fine sites, two spins. `walkTravel`: spin 0 moves one site forward, spin 1 one back, cyclic.
- `readOne A theta i` = 1 - (1-cos theta)(A^2 (x) 1) - i sin theta (A (x) sigma_x) on occupant i and its reader bit. `frameW e A theta` = frameRead * lift(e): travel on the modes only, then every occupant's read. `beat` = frameW e3 * frameW e2 * frameW e1; `walkBeatW`: theta=pi/12.
- `keptW U rho` = trace over readers of (U attach0) rho (U attach0)^H, readers started at `false`. `freshBeatW` = keptW applied frame by frame.
- `classA`: spin = diag(+1,-1) on the spin; walkOn = nAxis at site 0 only; walkAll = nAxis at every site; nAxis = [[1/sqrt3, sqrt(2/3)],[sqrt(2/3), -1/sqrt3]].

What a local update needs, by these results:
1. the occupants as one set (N <= 3, index rule, exchange sector), not N one-body states;
2. the reader bits inside the state, carried through three frames, traced only at the beat's end (2.28, already at N=1);
3. the reader's placement: private readers factor into lone beats (2.31), shared site readers do not (2.29);
4. the joint state: pair marginals do not fix the record (2.30);
5. the read's class and angle, and a travel acting on modes only.

## 6. WHAT A SIMULATION OF THIS OBJECT MUST IMPLEMENT

```
state   psi[x] in V, x in Z^3 half-cells; the walk: V = C^2          # 1.1, 1.2
        a reader in C^2 per walker (or per site), start (1, 0)       # 1.8, 1.10
step(a, n):   psi'(x) = U_a psi(x - n e_a) + D_a psi(x + n e_a)      # 1.3
travel(r):    (a,b,c) = (1,2,3) turned r places: (1,2,3), (2,3,1), (3,1,2)
              step(a,1); step(b,1); step(c,2); step(b,1); step(a,1)  # 1.5
read(theta):  exp(-i theta (A (x) sigma_x)) on (walker, reader);
              on a branch A = a = +-1: reader <- T_a(theta) reader   # 1.8
frame(r):     travel(r); read(pi/12)                                 # 1.10, 2.6
beat:         frame(0); frame(1); frame(2); then trace the readers   # 1.7, 1.10
engine cadence: for s = 1..15: step(a_s, n_s); read(pi/60),
              A = (sigma_1 + sigma_2 + sigma_3)/sqrt 3               # 1.11
fresh control: a new reader each frame (or step), traced after it    # 2.6
antiparticle frame: read(theta); travel(r)                           # 2.9
in momentum:  step(a, n) = cos(n k_a/2) + sin(n k_a/2) e_a
```
Traced after each read, the read is the phase-damping channel (L230); [LEAN `ReadWidth`] width e=cos 2theta, Kraus weights (1+e)/2 and (1-e)/2.

Observables (formula at the cited item): odd(p(n)); m(w), Q, T_3, Y (1.13); omega=arccos(c_1c_2c_3), the period, the group velocity (s_1c_2c_3, c_1s_2c_3, c_1c_2s_3)/sin omega (L200); nodes B(k)=+-1 (2.13); Phi(k), sh(k,p), the group's share (2.7); record r_a(theta), overlap cos 2theta; retained view = trace over the readers; leak p_s, K_lambda (2.24); kept leak (2.8); chance a word is taken (2.35); dwell, mass rule (2.16-2.17); cone weight (L489); the price (L1-919 give the number only, no procedure); Delta_3 (C.2).

## 7. ANYTHING ABOUT SCALE, READER, ACUITY, PHASE, MANY BODIES, MATTER IN BULK

No sentence in these lines concerns fluids, viscosity, atoms, molecules, water, density or matter in bulk; "water", "viscos", "molecul" and "acuity": 0 occurrences in the whole paper. "holon": only in `CIRISHolon`, two crate names, and Appendix W (L2154, outside these lines): "holon & Koestler (1967), Greek holos, whole & a whole that is also a part". No sentence concerns a reader's resolution ("resolution" is C.3's grid only).

Scale:
- L794: the principle (A8), then: "The read writes one bit whole into one cell (Theorem 2.6); the step holds one word counted whole (Lemma 2.18 and Prediction 5.23)."
- L881: "a frame of tier j is 3^j frames, so a beat of tier j is 3^(j+1) frames, and the tiers run at once: by the end of tier m's beat every tier below has ended its own."
- L884: "A scale of 3^s cells fits it exactly when s <= 1: the cell and the three-cell step, not nine cells."
- Also on scale: L349 (2.4) and L609 (2.21), quoted in Section 3; L489 (light's speed "runs with scale" through a carrier's cones); L829 (the principle "at every scale of [M_*, cell]").

Phase, as the read's place in the beat (the word itself: only "phase-damping channel", L230, and "a change of each site's own phase", L670):
- L269 (quoted at 1.12), and: "for every word and every momentum that turns, the one m <= 3 at which the word's charge is the closed group's share at the read is m(w)." L388 (2.7), L414 (2.9): quoted in Section 3.

What a view keeps (also L247 at 1.10, L585 at 2.19):
- L572: "A carried core and a closed portion read together are closed." Proof, L577: "let T be the beat: s held means s o T = s, and o closed means o o T = h o o for some h; then (s, o) o T = (id x h) o (s, o)."

Many bodies:
- L49 restates 2.28 and 2.30; L244 (1.10) and L685-746 (2.27-2.32, C.1) are quoted in Sections 1 and 5.
- L113: no lone held pattern holds a third (0 of 108). "Fractional charge is held by the trio alone, from the walk itself."
- L114: "At the engine's own cadence two walkers that meet hold a joint no product holds, and their readers record it (Computation C.6, exact, three runs agreeing)."
- L723: "Its simplest case is the three-coin state: two fair coins and a third set to their parity, where every pair is independent and all three together follow the rule."

Temperature:
- L903: "The first frame, computed on the engine as a hot start, leaves thermal gravitons today at 0.70 K and extra radiation Delta N_eff = 0.0194 (at g_*s = 228.75)."
- L580: "the horizon's energy as temperature times entropy is Cai and Kim's route (2005)".
