/-
CIRISHolon.GaugeGroup: the gauge group row, GROUP-1's search in the Lean kernel.

THE SEARCH (`conformance/unify/GROUP1_STAKE.md`, `conformance/unify/GROUP1_RESULTS.md`;
instrument `engine/crates/holon-unify/src/group.rs`). The candidates are the irreducible
representations of dimension 2 to 32 of the thirty compact simple Lie algebras of rank at most 8
(A1 to A8, B2 to B8, C3 to C8, D4 to D8, E6, E7, F4, G2; E8 has none below 248). A candidate is
consistent, a hit (`Row::is_hit`), when it is

  * complex (chiral): its weight multiset is not equal to its negative;
  * anomaly-free: its cubic anomaly `sum_w m_w f(w)^3`, a cubic form in the Cartan element `f`,
    is identically zero (every third moment of the weights vanishes);
  * holds one generation: under a regular embedding of SU(3) x SU(2) and a hypercharge on the
    commutant, its content holds the five fields `Q, u^c, d^c, L, e^c` with
    `6Y = 1, -4, 2, -3, 6`, or the conjugate five.

Every object is a definition and is computed in the kernel: the Cartan matrices and symmetrisers
of `Algebra::simple` (Bourbaki numbering), the positive roots (the simple roots closed under the
simple reflections), the Weyl dimension, the candidates (the label box cut at the first label
whose dimension passes 32, filtered to dimension 2 to 32), the weights with multiplicities by
Freudenthal's formula as `Algebra::weights` runs it (level by level, `k` up to
`level / height`, a nonpositive side not a weight), and the three gates as the stake states them.

THE THEOREMS.

  * `candidates_count`        there are 132 candidates;
  * `candidates_complete`     every dominant highest weight of dimension 2 to 32 of the thirty
                              algebras is a candidate (the Weyl dimension is monotone in each
                              label, `dim_mono`);
  * `freudenthal_is_weyl`     for every candidate the Freudenthal count is the Weyl dimension;
  * `complex_count`           52 of the 132 are complex;
  * `complex_anomaly_free_count`, `complex_anomaly_free_iff`
                              exactly four are complex and anomaly-free: SO(10)'s 16 and 16bar,
                              E6's 27 and 27bar;
  * `four_hold_a_generation`  each of the four holds one generation, by an explicit regular
                              embedding and hypercharge, its whole content listed
                              (16 = generation + singlet; 27 = generation + singlet +
                              `(3,1)_-2 + (3bar,1)_2 + (1,2)_3 + (1,2)_-3` + singlet);
  * `gauge_group_four_of_132` of the 132, a candidate is consistent if and only if it is one of
                              those four.

Standard axioms only; the searches run by `decide +kernel` (kernel reduction), as in `Forced.lean` and
`Periods.lean`; no `native_decide`, no `sorry`, no `axiom`.
-/

namespace GaugeGroup

-- The kernel searches below are long; the kernel is given no heartbeat limit in this file.
set_option maxHeartbeats 0

/-! ## Vectors of integers -/

def dot : List Int → List Int → Int
  | a :: as, b :: bs => a * b + dot as bs
  | _, _ => 0

def vadd : List Int → List Int → List Int
  | a :: as, b :: bs => (a + b) :: vadd as bs
  | _, _ => []

def vmulPt : List Int → List Int → List Int
  | a :: as, b :: bs => (a * b) :: vmulPt as bs
  | _, _ => []

def vsmul (k : Int) : List Int → List Int
  | [] => []
  | a :: as => (k * a) :: vsmul k as

def vneg (a : List Int) : List Int := vsmul (-1) a

def veq : List Int → List Int → Bool
  | [], [] => true
  | a :: as, b :: bs => a == b && veq as bs
  | _, _ => false

def vmem (v : List Int) : List (List Int) → Bool
  | [] => false
  | w :: ws => veq v w || vmem v ws

def nth (l : List Int) (i : Nat) : Int := l.getD i 0

def unit (n i : Nat) : List Int := (List.range n).map fun j => if j = i then 1 else 0

def vsum : List Int → Int
  | [] => 0
  | a :: as => a + vsum as

/-! ## The thirty algebras (`group.rs`, `Algebra::simple` and `groups`) -/

/-- A simple Lie algebra: `C i j = <alpha_i, alpha_j^vee>` (rows `i`), `d j = (alpha_j, alpha_j)/2`,
    and its positive roots in simple-root coordinates. -/
structure Alg where
  name : String
  rank : Nat
  C : List (List Int)
  d : List Int
  pos : List (List Int)
deriving DecidableEq, Repr

/-- Is `{i, j}` a single bond of the Dynkin diagram of kind `k`, rank `n`? -/
def edge (k : Char) (n i j : Nat) : Bool :=
  let chain := (i + 1 == j || j + 1 == i)
  match k with
  | 'D' => (chain && i < n - 1 && j < n - 1) || ((i == n - 3 && j == n - 1) || (j == n - 3 && i == n - 1))
  | 'E' =>
    let e := fun a b => (i == a && j == b) || (i == b && j == a)
    e 0 2 || e 2 3 || e 3 4 || e 1 3 || (chain && 4 ≤ i && 4 ≤ j)
  | _ => chain

def cartanEntry (k : Char) (n i j : Nat) : Int :=
  if i = j then 2
  else if k = 'B' ∧ i = n - 2 ∧ j = n - 1 then -2
  else if k = 'C' ∧ i = n - 1 ∧ j = n - 2 then -2
  else if k = 'F' ∧ i = 1 ∧ j = 2 then -2
  else if k = 'G' ∧ i = 1 ∧ j = 0 then -3
  else if edge k n i j then -1 else 0

def symEntry (k : Char) (n j : Nat) : Int :=
  match k with
  | 'B' => if j < n - 1 then 2 else 1
  | 'C' => if j = n - 1 then 2 else 1
  | 'F' => if j < 2 then 2 else 1
  | 'G' => if j = 1 then 3 else 1
  | _ => 1

def cartan (k : Char) (n : Nat) : List (List Int) :=
  (List.range n).map fun i => (List.range n).map fun j => cartanEntry k n i j

def colsOf (n : Nat) (C : List (List Int)) : List (List Int) :=
  (List.range n).map fun j => C.map fun row => nth row j

/-- Positive roots: the simple roots closed under the simple reflections
    `s_i b = b - <b, alpha_i^vee> alpha_i`, kept positive. -/
def growRoots (n : Nat) (cols : List (List Int)) : Nat → List (List Int) → List (List Int) → List (List Int)
  | 0, seen, _ => seen
  | _ + 1, seen, [] => seen
  | f + 1, seen, front =>
    let new := front.foldl (fun acc b =>
      (List.range n).foldl (fun acc i =>
        let s := vadd b (vsmul (-(dot b (cols.getD i []))) (unit n i))
        if s.all (fun x => decide (0 ≤ x)) && !(vmem s seen) && !(vmem s acc) then acc ++ [s] else acc) acc) []
    growRoots n cols f (seen ++ new) new

def rootsOf (n : Nat) (C : List (List Int)) : List (List Int) :=
  let simples := (List.range n).map (unit n)
  growRoots n (colsOf n C) 64 simples simples

def simple (k : Char) (n : Nat) : Alg :=
  ⟨String.mk [k] ++ toString n, n, cartan k n, (List.range n).map (symEntry k n), rootsOf n (cartan k n)⟩

/-- The thirty compact simple algebras of rank at most 8 that GROUP-1 searches. -/
def groups : List Alg :=
  ((List.range 8).map fun i => simple 'A' (i + 1)) ++
  ((List.range 7).map fun i => simple 'B' (i + 2)) ++
  ((List.range 6).map fun i => simple 'C' (i + 3)) ++
  ((List.range 5).map fun i => simple 'D' (i + 4)) ++
  [simple 'E' 6, simple 'E' 7, simple 'F' 4, simple 'G' 2]

/-! ## Weyl dimension -/

/-- `prod_{alpha > 0} sum_j a_j d_j v_j`. -/
def weylProd (dv : List Int) : List (List Int) → Int
  | [] => 1
  | a :: rest => dot a dv * weylProd dv rest

/-- The Weyl dimension `prod_{alpha > 0} (lambda + rho, alpha) / (rho, alpha)`. -/
def Alg.dim (g : Alg) (hw : List Int) : Int :=
  weylProd (vmulPt (hw.map (· + 1)) g.d) g.pos / weylProd g.d g.pos

/-! ## The candidates -/

/-- `k omega_i` in Dynkin labels, rank `n`. -/
def sunit (k : Int) : Nat → Nat → List Int
  | 0, _ => []
  | n + 1, 0 => k :: List.replicate n 0
  | n + 1, i + 1 => 0 :: sunit k n i

/-- Climb `t` while `dim ((t + 1) omega_i) ≤ 32`. -/
def climb (g : Alg) (i : Nat) : Nat → Nat → Nat
  | 0, t => t
  | f + 1, t => if g.dim (sunit ((t + 1 : Nat) : Int) g.rank i) ≤ 32 then climb g i f (t + 1) else t

/-- The label bound: the first `t` with `dim ((t + 1) omega_i) > 32` (at most 32). -/
def labelBound (g : Alg) (i : Nat) : Nat := climb g i 32 0

/-- Every label vector with `0 ≤ lambda_i ≤ b_i`. -/
def box : List Nat → List (List Int)
  | [] => [[]]
  | b :: bs => (List.range (b + 1)).flatMap fun (t : Nat) => (box bs).map fun rest => (t : Int) :: rest

/-- The dominant highest weights of dimension 2 to 32. -/
def inRange (n : Int) : Bool := decide (2 ≤ n) && decide (n ≤ 32)

def Alg.irreps (g : Alg) : List (List Int) :=
  (box ((List.range g.rank).map (labelBound g))).filter fun l => inRange (g.dim l)

/-- A candidate: an algebra of the thirty and a highest weight in Dynkin labels. -/
structure Cand where
  g : Alg
  hw : List Int
deriving DecidableEq

def candidatesOf (gs : List Alg) : List Cand := gs.flatMap fun g => g.irreps.map fun hw => ⟨g, hw⟩

/-- **The 132 candidates.** -/
def candidates : List Cand := candidatesOf groups

/-! ## Weights by Freudenthal's formula (`group.rs`, `Algebra::weights`)

A weight `mu = lambda - sum_j beta_j alpha_j` is kept with its depth `beta` (natural numbers) and
its key `sum_j beta_j 2^(16 j)`, injective on depths below `2^16` (every depth coordinate is at
most the level, at most 200). The multiplicity is Freudenthal's

  `m(mu) ((lambda+rho, lambda+rho) - (mu+rho, mu+rho)) = 2 sum_{alpha>0} sum_{k>=1} m(mu+k alpha) (mu+k alpha, alpha)`,

with `(lambda+rho,lambda+rho) - (mu+rho,mu+rho) = 2 (lambda+rho, beta) - (beta, beta)`, and
`k` running to `level / height alpha` as in `group.rs`; `mu + k alpha` is not a weight when its
depth `beta - k a` has a negative coordinate. A candidate with a nonpositive side is not a
weight (as in `group.rs`). -/

def ndot : List Nat → List Nat → Nat
  | a :: as, b :: bs => a * b + ndot as bs
  | _, _ => 0

def nadd : List Nat → List Nat → List Nat
  | a :: as, b :: bs => (a + b) :: nadd as bs
  | _, _ => []

def nunit (n i : Nat) : List Nat := (List.range n).map fun j => if j = i then 1 else 0

/-- A weight: labels, multiplicity, depth, key. -/
abbrev Wt := List Int × Nat × List Nat × Nat

def keyOf : List Nat → Nat
  | [] => 0
  | b :: bs => b + 65536 * keyOf bs

def lookupK (k : Nat) : List Wt → Nat
  | [] => 0
  | (_, m, _, k') :: ws => if Nat.beq k k' then m else lookupK k ws

/-- A root's data: simple-root coordinates, height, key, `(alpha, alpha)`, and `(d_j a_j)_j`,
    so that `(nu, alpha) = sum_j d_j a_j nu_j`. -/
structure RootD where
  mk ::
  a : List Nat
  h : Nat
  key : Nat
  aa : Int
  da : List Int
deriving Repr

def toNat' (l : List Int) : List Nat := l.map Int.toNat

/-- `(beta, beta) = sum_ij beta_i beta_j C_ij d_j`, for `beta` in simple-root coordinates. -/
def Alg.ipRR (g : Alg) (b : List Int) : Int := dot b (g.C.map fun row => dot row (vmulPt g.d b))

def Alg.rootData (g : Alg) : List RootD :=
  g.pos.map fun a => ⟨toNat' a, (vsum a).toNat, keyOf (toNat' a), g.ipRR a, vmulPt g.d a⟩

/-- The largest `k ≤ cap` with `beta - k a ≥ 0`. -/
def kmax (cap : Nat) : List Nat → List Nat → Nat
  | b :: bs, a :: as => if a = 0 then kmax cap bs as else min (b / a) (kmax cap bs as)
  | _, _ => cap

def kmax' (cap : Nat) (b a : List Nat) : Nat := if cap = 0 then 0 else kmax cap b a

/-- `sum_{k=1}^{K} 2 m(mu + k alpha) (mu + k alpha, alpha)`; the weights are kept by level, and
    `mu + k alpha` sits at level `lev - k h`. -/
def kSum (lv : List (List Wt)) (keyMu lev : Nat) (ipMuA aa : Int) (ka h : Nat) : Nat → Int
  | 0 => 0
  | k + 1 => kSum lv keyMu lev ipMuA aa ka h k +
      2 * (lookupK (keyMu - (k + 1) * ka) (lv.getD (lev - (k + 1) * h) []) : Int) *
        (ipMuA + ((k + 1 : Nat) : Int) * aa)

def numSum (lv : List (List Wt)) (mu : List Int) (beta : List Nat) (keyMu lev : Nat) : List RootD → Int
  | [] => 0
  | r :: rs => kSum lv keyMu lev (dot r.da mu) r.aa r.key r.h (kmax' (lev / r.h) beta r.a) +
      numSum lv mu beta keyMu lev rs

/-- The multiplicity Freudenthal's formula gives `mu` at depth `beta` and level `lev`. -/
def Alg.freud (g : Alg) (hwr : List Int) (rd : List RootD) (lv : List (List Wt))
    (mu : List Int) (beta : List Nat) (key lev : Nat) : Nat :=
  let num := numSum lv mu beta key lev rd
  if num ≤ 0 then 0 else
  let bi : List Int := beta.map Int.ofNat
  let den := 2 * dot bi (vmulPt g.d hwr) - g.ipRR bi
  if den ≤ 0 then 0 else (num / den).toNat

/-- A candidate weight: labels, depth, key. -/
abbrev CandW := List Int × List Nat × Nat

def addCand (acc : List CandW) (c : CandW) : List CandW :=
  if acc.any (fun x => Nat.beq x.2.2 c.2.2) then acc else acc ++ [c]

def Alg.children (g : Alg) (acc : List CandW) (w : Wt) : List CandW :=
  (List.range g.rank).foldl (fun acc i =>
    let dep := nadd w.2.2.1 (nunit g.rank i)
    addCand acc (vadd w.1 (vneg (g.C.getD i [])), dep, keyOf dep)) acc

def Alg.nextLevel (g : Alg) (hwr : List Int) (rd : List RootD) (lv : List (List Wt)) (lev : Nat) :
    List CandW → List Wt
  | [] => []
  | (mu, dep, key) :: cs =>
    let m := g.freud hwr rd lv mu dep key lev
    if m = 0 then g.nextLevel hwr rd lv lev cs else (mu, m, dep, key) :: g.nextLevel hwr rd lv lev cs

/-- Level by level: `lv` holds the weights of levels `0 .. lev`, `cur` those of level `lev`. -/
def Alg.levels (g : Alg) (hwr : List Int) (rd : List RootD) :
    Nat → Nat → List (List Wt) → List Wt → List (List Wt)
  | 0, _, lv, _ => lv
  | _ + 1, _, lv, [] => lv
  | f + 1, lev, lv, cur =>
    let next := g.nextLevel hwr rd lv (lev + 1) (cur.foldl g.children [])
    g.levels hwr rd f (lev + 1) (lv ++ [next]) next

/-- The weight system of the irreducible representation of highest weight `hw`. -/
def Alg.weights (g : Alg) (hw : List Int) : List Wt :=
  let top : Wt := (hw, 1, List.replicate g.rank 0, 0)
  (g.levels (hw.map (· + 1)) g.rootData 200 0 [[top]] [top]).flatten

def wdim (ws : List Wt) : Int := ws.foldl (fun a w => a + (w.2.1 : Int)) 0

/-! ## The gates -/

def lookupL (l : List Int) : List Wt → Nat
  | [] => 0
  | (l', m, _, _) :: ws => if veq l l' then m else lookupL l ws

/-- Self-conjugate: the weight multiset equals its negative. -/
def selfConj (ws : List Wt) : Bool := ws.all fun (l, m, _, _) => Nat.beq (lookupL (vneg l) ws) m

/-- The cubic anomaly is identically zero: every third moment `sum_w m_w w_i w_j w_k` of the
    labels vanishes (the coefficients of `sum_w m_w f(w)^3`). -/
def anomalyFreeW (r : Nat) (ws : List Wt) : Bool :=
  (List.range r).all fun i => (List.range (i + 1)).all fun j => (List.range (j + 1)).all fun k =>
    ws.foldl (fun a (l, m, _, _) => a + (m : Int) * nth l i * nth l j * nth l k) 0 == 0

def Cand.weights (c : Cand) : List Wt := c.g.weights c.hw

def Cand.complex (c : Cand) : Bool := !selfConj c.weights

def Cand.anomalyFree (c : Cand) : Bool := anomalyFreeW c.g.rank c.weights

/-- What the search reads of a candidate: its algebra's name, its highest weight, whether the
    Freudenthal count is the Weyl dimension, whether it is complex, whether it is anomaly-free. -/
abbrev Summary := String × List Int × Bool × Bool × Bool

def summW (c : Cand) (ws : List Wt) : Summary :=
  (c.g.name, c.hw, c.g.dim c.hw == wdim ws, !selfConj ws, anomalyFreeW c.g.rank ws)

def Cand.summary (c : Cand) : Summary := summW c c.weights

/-! ## The thirty algebras as literals (checked equal to `groups` in `groups_eq`) -/

def algA1 : Alg :=
  ⟨"A1", 1,
   [[2]],
   [1],
   [[1]]⟩

def algA2 : Alg :=
  ⟨"A2", 2,
   [[2, -1], [-1, 2]],
   [1, 1],
   [[1, 0], [0, 1], [1, 1]]⟩

def algA3 : Alg :=
  ⟨"A3", 3,
   [[2, -1, 0], [-1, 2, -1], [0, -1, 2]],
   [1, 1, 1],
   [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1], [1, 1, 1]]⟩

def algA4 : Alg :=
  ⟨"A4", 4,
   [[2, -1, 0, 0], [-1, 2, -1, 0], [0, -1, 2, -1], [0, 0, -1, 2]],
   [1, 1, 1, 1],
   [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 1], [1, 1, 1, 0], [0, 1, 1, 1], [1, 1, 1, 1]]⟩

def algA5 : Alg :=
  ⟨"A5", 5,
   [[2, -1, 0, 0, 0], [-1, 2, -1, 0, 0], [0, -1, 2, -1, 0], [0, 0, -1, 2, -1], [0, 0, 0, -1, 2]],
   [1, 1, 1, 1, 1],
   [[1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 0], [0, 0, 0, 0, 1], [1, 1, 0, 0, 0], [0, 1, 1, 0, 0], [0, 0, 1, 1, 0], [0, 0, 0, 1, 1], [1, 1, 1, 0, 0], [0, 1, 1, 1, 0], [0, 0, 1, 1, 1], [1, 1, 1, 1, 0], [0, 1, 1, 1, 1], [1, 1, 1, 1, 1]]⟩

def algA6 : Alg :=
  ⟨"A6", 6,
   [[2, -1, 0, 0, 0, 0], [-1, 2, -1, 0, 0, 0], [0, -1, 2, -1, 0, 0], [0, 0, -1, 2, -1, 0], [0, 0, 0, -1, 2, -1], [0, 0, 0, 0, -1, 2]],
   [1, 1, 1, 1, 1, 1],
   [[1, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0], [0, 0, 1, 1, 0, 0], [0, 0, 0, 1, 1, 0], [0, 0, 0, 0, 1, 1], [1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 0, 0], [0, 0, 1, 1, 1, 0], [0, 0, 0, 1, 1, 1], [1, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 0], [0, 0, 1, 1, 1, 1], [1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1]]⟩

def algA7 : Alg :=
  ⟨"A7", 7,
   [[2, -1, 0, 0, 0, 0, 0], [-1, 2, -1, 0, 0, 0, 0], [0, -1, 2, -1, 0, 0, 0], [0, 0, -1, 2, -1, 0, 0], [0, 0, 0, -1, 2, -1, 0], [0, 0, 0, 0, -1, 2, -1], [0, 0, 0, 0, 0, -1, 2]],
   [1, 1, 1, 1, 1, 1, 1],
   [[1, 0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0], [0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0, 0], [0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0], [0, 0, 0, 0, 1, 1, 0], [0, 0, 0, 0, 0, 1, 1], [1, 1, 1, 0, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0], [0, 0, 1, 1, 1, 0, 0], [0, 0, 0, 1, 1, 1, 0], [0, 0, 0, 0, 1, 1, 1], [1, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 1, 0, 0], [0, 0, 1, 1, 1, 1, 0], [0, 0, 0, 1, 1, 1, 1], [1, 1, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 1, 0], [0, 0, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1]]⟩

def algA8 : Alg :=
  ⟨"A8", 8,
   [[2, -1, 0, 0, 0, 0, 0, 0], [-1, 2, -1, 0, 0, 0, 0, 0], [0, -1, 2, -1, 0, 0, 0, 0], [0, 0, -1, 2, -1, 0, 0, 0], [0, 0, 0, -1, 2, -1, 0, 0], [0, 0, 0, 0, -1, 2, -1, 0], [0, 0, 0, 0, 0, -1, 2, -1], [0, 0, 0, 0, 0, 0, -1, 2]],
   [1, 1, 1, 1, 1, 1, 1, 1],
   [[1, 0, 0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0, 0], [0, 0, 0, 1, 0, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0, 0, 0], [0, 0, 1, 1, 0, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 0, 1, 1, 0, 0], [0, 0, 0, 0, 0, 1, 1, 0], [0, 0, 0, 0, 0, 0, 1, 1], [1, 1, 1, 0, 0, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0, 0], [0, 0, 1, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 1, 0, 0], [0, 0, 0, 0, 1, 1, 1, 0], [0, 0, 0, 0, 0, 1, 1, 1], [1, 1, 1, 1, 0, 0, 0, 0], [0, 1, 1, 1, 1, 0, 0, 0], [0, 0, 1, 1, 1, 1, 0, 0], [0, 0, 0, 1, 1, 1, 1, 0], [0, 0, 0, 0, 1, 1, 1, 1], [1, 1, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 1, 1, 0, 0], [0, 0, 1, 1, 1, 1, 1, 0], [0, 0, 0, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 1, 1, 0], [0, 0, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1]]⟩

def algB2 : Alg :=
  ⟨"B2", 2,
   [[2, -2], [-1, 2]],
   [2, 1],
   [[1, 0], [0, 1], [1, 2], [1, 1]]⟩

def algB3 : Alg :=
  ⟨"B3", 3,
   [[2, -1, 0], [-1, 2, -2], [0, -1, 2]],
   [2, 2, 1],
   [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [0, 1, 2], [0, 1, 1], [1, 1, 2], [1, 1, 1], [1, 2, 2]]⟩

def algB4 : Alg :=
  ⟨"B4", 4,
   [[2, -1, 0, 0], [-1, 2, -1, 0], [0, -1, 2, -2], [0, 0, -1, 2]],
   [2, 2, 2, 1],
   [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 2], [0, 0, 1, 1], [1, 1, 1, 0], [0, 1, 1, 2], [0, 1, 1, 1], [1, 1, 1, 2], [0, 1, 2, 2], [1, 1, 1, 1], [1, 1, 2, 2], [1, 2, 2, 2]]⟩

def algB5 : Alg :=
  ⟨"B5", 5,
   [[2, -1, 0, 0, 0], [-1, 2, -1, 0, 0], [0, -1, 2, -1, 0], [0, 0, -1, 2, -2], [0, 0, 0, -1, 2]],
   [2, 2, 2, 2, 1],
   [[1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 0], [0, 0, 0, 0, 1], [1, 1, 0, 0, 0], [0, 1, 1, 0, 0], [0, 0, 1, 1, 0], [0, 0, 0, 1, 2], [0, 0, 0, 1, 1], [1, 1, 1, 0, 0], [0, 1, 1, 1, 0], [0, 0, 1, 1, 2], [0, 0, 1, 1, 1], [1, 1, 1, 1, 0], [0, 1, 1, 1, 2], [0, 0, 1, 2, 2], [0, 1, 1, 1, 1], [1, 1, 1, 1, 2], [0, 1, 1, 2, 2], [1, 1, 1, 1, 1], [1, 1, 1, 2, 2], [0, 1, 2, 2, 2], [1, 1, 2, 2, 2], [1, 2, 2, 2, 2]]⟩

def algB6 : Alg :=
  ⟨"B6", 6,
   [[2, -1, 0, 0, 0, 0], [-1, 2, -1, 0, 0, 0], [0, -1, 2, -1, 0, 0], [0, 0, -1, 2, -1, 0], [0, 0, 0, -1, 2, -2], [0, 0, 0, 0, -1, 2]],
   [2, 2, 2, 2, 2, 1],
   [[1, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0], [0, 0, 1, 1, 0, 0], [0, 0, 0, 1, 1, 0], [0, 0, 0, 0, 1, 2], [0, 0, 0, 0, 1, 1], [1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 0, 0], [0, 0, 1, 1, 1, 0], [0, 0, 0, 1, 1, 2], [0, 0, 0, 1, 1, 1], [1, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 0], [0, 0, 1, 1, 1, 2], [0, 0, 0, 1, 2, 2], [0, 0, 1, 1, 1, 1], [1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 2], [0, 0, 1, 1, 2, 2], [0, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 2], [0, 1, 1, 1, 2, 2], [0, 0, 1, 2, 2, 2], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 2, 2], [0, 1, 1, 2, 2, 2], [1, 1, 1, 2, 2, 2], [0, 1, 2, 2, 2, 2], [1, 1, 2, 2, 2, 2], [1, 2, 2, 2, 2, 2]]⟩

def algB7 : Alg :=
  ⟨"B7", 7,
   [[2, -1, 0, 0, 0, 0, 0], [-1, 2, -1, 0, 0, 0, 0], [0, -1, 2, -1, 0, 0, 0], [0, 0, -1, 2, -1, 0, 0], [0, 0, 0, -1, 2, -1, 0], [0, 0, 0, 0, -1, 2, -2], [0, 0, 0, 0, 0, -1, 2]],
   [2, 2, 2, 2, 2, 2, 1],
   [[1, 0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0], [0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0, 0], [0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0], [0, 0, 0, 0, 1, 1, 0], [0, 0, 0, 0, 0, 1, 2], [0, 0, 0, 0, 0, 1, 1], [1, 1, 1, 0, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0], [0, 0, 1, 1, 1, 0, 0], [0, 0, 0, 1, 1, 1, 0], [0, 0, 0, 0, 1, 1, 2], [0, 0, 0, 0, 1, 1, 1], [1, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 1, 0, 0], [0, 0, 1, 1, 1, 1, 0], [0, 0, 0, 1, 1, 1, 2], [0, 0, 0, 0, 1, 2, 2], [0, 0, 0, 1, 1, 1, 1], [1, 1, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 1, 0], [0, 0, 1, 1, 1, 1, 2], [0, 0, 0, 1, 1, 2, 2], [0, 0, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1, 2], [0, 0, 1, 1, 1, 2, 2], [0, 0, 0, 1, 2, 2, 2], [0, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 2], [0, 1, 1, 1, 1, 2, 2], [0, 0, 1, 1, 2, 2, 2], [1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 2, 2], [0, 1, 1, 1, 2, 2, 2], [0, 0, 1, 2, 2, 2, 2], [1, 1, 1, 1, 2, 2, 2], [0, 1, 1, 2, 2, 2, 2], [1, 1, 1, 2, 2, 2, 2], [0, 1, 2, 2, 2, 2, 2], [1, 1, 2, 2, 2, 2, 2], [1, 2, 2, 2, 2, 2, 2]]⟩

def algB8 : Alg :=
  ⟨"B8", 8,
   [[2, -1, 0, 0, 0, 0, 0, 0], [-1, 2, -1, 0, 0, 0, 0, 0], [0, -1, 2, -1, 0, 0, 0, 0], [0, 0, -1, 2, -1, 0, 0, 0], [0, 0, 0, -1, 2, -1, 0, 0], [0, 0, 0, 0, -1, 2, -1, 0], [0, 0, 0, 0, 0, -1, 2, -2], [0, 0, 0, 0, 0, 0, -1, 2]],
   [2, 2, 2, 2, 2, 2, 2, 1],
   [[1, 0, 0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0, 0], [0, 0, 0, 1, 0, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0, 0, 0], [0, 0, 1, 1, 0, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 0, 1, 1, 0, 0], [0, 0, 0, 0, 0, 1, 1, 0], [0, 0, 0, 0, 0, 0, 1, 2], [0, 0, 0, 0, 0, 0, 1, 1], [1, 1, 1, 0, 0, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0, 0], [0, 0, 1, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 1, 0, 0], [0, 0, 0, 0, 1, 1, 1, 0], [0, 0, 0, 0, 0, 1, 1, 2], [0, 0, 0, 0, 0, 1, 1, 1], [1, 1, 1, 1, 0, 0, 0, 0], [0, 1, 1, 1, 1, 0, 0, 0], [0, 0, 1, 1, 1, 1, 0, 0], [0, 0, 0, 1, 1, 1, 1, 0], [0, 0, 0, 0, 1, 1, 1, 2], [0, 0, 0, 0, 0, 1, 2, 2], [0, 0, 0, 0, 1, 1, 1, 1], [1, 1, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 1, 1, 0, 0], [0, 0, 1, 1, 1, 1, 1, 0], [0, 0, 0, 1, 1, 1, 1, 2], [0, 0, 0, 0, 1, 1, 2, 2], [0, 0, 0, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 1, 1, 0], [0, 0, 1, 1, 1, 1, 1, 2], [0, 0, 0, 1, 1, 1, 2, 2], [0, 0, 0, 0, 1, 2, 2, 2], [0, 0, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1, 1, 2], [0, 0, 1, 1, 1, 1, 2, 2], [0, 0, 0, 1, 1, 2, 2, 2], [0, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 2], [0, 1, 1, 1, 1, 1, 2, 2], [0, 0, 1, 1, 1, 2, 2, 2], [0, 0, 0, 1, 2, 2, 2, 2], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 2, 2], [0, 1, 1, 1, 1, 2, 2, 2], [0, 0, 1, 1, 2, 2, 2, 2], [1, 1, 1, 1, 1, 2, 2, 2], [0, 1, 1, 1, 2, 2, 2, 2], [0, 0, 1, 2, 2, 2, 2, 2], [1, 1, 1, 1, 2, 2, 2, 2], [0, 1, 1, 2, 2, 2, 2, 2], [1, 1, 1, 2, 2, 2, 2, 2], [0, 1, 2, 2, 2, 2, 2, 2], [1, 1, 2, 2, 2, 2, 2, 2], [1, 2, 2, 2, 2, 2, 2, 2]]⟩

def algC3 : Alg :=
  ⟨"C3", 3,
   [[2, -1, 0], [-1, 2, -1], [0, -2, 2]],
   [1, 1, 2],
   [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1], [0, 2, 1], [1, 1, 1], [2, 2, 1], [1, 2, 1]]⟩

def algC4 : Alg :=
  ⟨"C4", 4,
   [[2, -1, 0, 0], [-1, 2, -1, 0], [0, -1, 2, -1], [0, 0, -2, 2]],
   [1, 1, 1, 2],
   [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 1], [0, 0, 2, 1], [1, 1, 1, 0], [0, 1, 1, 1], [0, 2, 2, 1], [1, 1, 1, 1], [0, 1, 2, 1], [2, 2, 2, 1], [1, 1, 2, 1], [1, 2, 2, 1]]⟩

def algC5 : Alg :=
  ⟨"C5", 5,
   [[2, -1, 0, 0, 0], [-1, 2, -1, 0, 0], [0, -1, 2, -1, 0], [0, 0, -1, 2, -1], [0, 0, 0, -2, 2]],
   [1, 1, 1, 1, 2],
   [[1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 0], [0, 0, 0, 0, 1], [1, 1, 0, 0, 0], [0, 1, 1, 0, 0], [0, 0, 1, 1, 0], [0, 0, 0, 1, 1], [0, 0, 0, 2, 1], [1, 1, 1, 0, 0], [0, 1, 1, 1, 0], [0, 0, 1, 1, 1], [0, 0, 2, 2, 1], [1, 1, 1, 1, 0], [0, 1, 1, 1, 1], [0, 0, 1, 2, 1], [0, 2, 2, 2, 1], [1, 1, 1, 1, 1], [0, 1, 1, 2, 1], [2, 2, 2, 2, 1], [1, 1, 1, 2, 1], [0, 1, 2, 2, 1], [1, 1, 2, 2, 1], [1, 2, 2, 2, 1]]⟩

def algC6 : Alg :=
  ⟨"C6", 6,
   [[2, -1, 0, 0, 0, 0], [-1, 2, -1, 0, 0, 0], [0, -1, 2, -1, 0, 0], [0, 0, -1, 2, -1, 0], [0, 0, 0, -1, 2, -1], [0, 0, 0, 0, -2, 2]],
   [1, 1, 1, 1, 1, 2],
   [[1, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0], [0, 0, 1, 1, 0, 0], [0, 0, 0, 1, 1, 0], [0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 2, 1], [1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 0, 0], [0, 0, 1, 1, 1, 0], [0, 0, 0, 1, 1, 1], [0, 0, 0, 2, 2, 1], [1, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 0], [0, 0, 1, 1, 1, 1], [0, 0, 0, 1, 2, 1], [0, 0, 2, 2, 2, 1], [1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1], [0, 0, 1, 1, 2, 1], [0, 2, 2, 2, 2, 1], [1, 1, 1, 1, 1, 1], [0, 1, 1, 1, 2, 1], [0, 0, 1, 2, 2, 1], [2, 2, 2, 2, 2, 1], [1, 1, 1, 1, 2, 1], [0, 1, 1, 2, 2, 1], [1, 1, 1, 2, 2, 1], [0, 1, 2, 2, 2, 1], [1, 1, 2, 2, 2, 1], [1, 2, 2, 2, 2, 1]]⟩

def algC7 : Alg :=
  ⟨"C7", 7,
   [[2, -1, 0, 0, 0, 0, 0], [-1, 2, -1, 0, 0, 0, 0], [0, -1, 2, -1, 0, 0, 0], [0, 0, -1, 2, -1, 0, 0], [0, 0, 0, -1, 2, -1, 0], [0, 0, 0, 0, -1, 2, -1], [0, 0, 0, 0, 0, -2, 2]],
   [1, 1, 1, 1, 1, 1, 2],
   [[1, 0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0], [0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0, 0], [0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0], [0, 0, 0, 0, 1, 1, 0], [0, 0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 2, 1], [1, 1, 1, 0, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0], [0, 0, 1, 1, 1, 0, 0], [0, 0, 0, 1, 1, 1, 0], [0, 0, 0, 0, 1, 1, 1], [0, 0, 0, 0, 2, 2, 1], [1, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 1, 0, 0], [0, 0, 1, 1, 1, 1, 0], [0, 0, 0, 1, 1, 1, 1], [0, 0, 0, 0, 1, 2, 1], [0, 0, 0, 2, 2, 2, 1], [1, 1, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 1, 0], [0, 0, 1, 1, 1, 1, 1], [0, 0, 0, 1, 1, 2, 1], [0, 0, 2, 2, 2, 2, 1], [1, 1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1, 1], [0, 0, 1, 1, 1, 2, 1], [0, 0, 0, 1, 2, 2, 1], [0, 2, 2, 2, 2, 2, 1], [1, 1, 1, 1, 1, 1, 1], [0, 1, 1, 1, 1, 2, 1], [0, 0, 1, 1, 2, 2, 1], [2, 2, 2, 2, 2, 2, 1], [1, 1, 1, 1, 1, 2, 1], [0, 1, 1, 1, 2, 2, 1], [0, 0, 1, 2, 2, 2, 1], [1, 1, 1, 1, 2, 2, 1], [0, 1, 1, 2, 2, 2, 1], [1, 1, 1, 2, 2, 2, 1], [0, 1, 2, 2, 2, 2, 1], [1, 1, 2, 2, 2, 2, 1], [1, 2, 2, 2, 2, 2, 1]]⟩

def algC8 : Alg :=
  ⟨"C8", 8,
   [[2, -1, 0, 0, 0, 0, 0, 0], [-1, 2, -1, 0, 0, 0, 0, 0], [0, -1, 2, -1, 0, 0, 0, 0], [0, 0, -1, 2, -1, 0, 0, 0], [0, 0, 0, -1, 2, -1, 0, 0], [0, 0, 0, 0, -1, 2, -1, 0], [0, 0, 0, 0, 0, -1, 2, -1], [0, 0, 0, 0, 0, 0, -2, 2]],
   [1, 1, 1, 1, 1, 1, 1, 2],
   [[1, 0, 0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0, 0], [0, 0, 0, 1, 0, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0, 0, 0], [0, 0, 1, 1, 0, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 0, 1, 1, 0, 0], [0, 0, 0, 0, 0, 1, 1, 0], [0, 0, 0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 0, 2, 1], [1, 1, 1, 0, 0, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0, 0], [0, 0, 1, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 1, 0, 0], [0, 0, 0, 0, 1, 1, 1, 0], [0, 0, 0, 0, 0, 1, 1, 1], [0, 0, 0, 0, 0, 2, 2, 1], [1, 1, 1, 1, 0, 0, 0, 0], [0, 1, 1, 1, 1, 0, 0, 0], [0, 0, 1, 1, 1, 1, 0, 0], [0, 0, 0, 1, 1, 1, 1, 0], [0, 0, 0, 0, 1, 1, 1, 1], [0, 0, 0, 0, 0, 1, 2, 1], [0, 0, 0, 0, 2, 2, 2, 1], [1, 1, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 1, 1, 0, 0], [0, 0, 1, 1, 1, 1, 1, 0], [0, 0, 0, 1, 1, 1, 1, 1], [0, 0, 0, 0, 1, 1, 2, 1], [0, 0, 0, 2, 2, 2, 2, 1], [1, 1, 1, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 1, 1, 0], [0, 0, 1, 1, 1, 1, 1, 1], [0, 0, 0, 1, 1, 1, 2, 1], [0, 0, 0, 0, 1, 2, 2, 1], [0, 0, 2, 2, 2, 2, 2, 1], [1, 1, 1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1, 1, 1], [0, 0, 1, 1, 1, 1, 2, 1], [0, 0, 0, 1, 1, 2, 2, 1], [0, 2, 2, 2, 2, 2, 2, 1], [1, 1, 1, 1, 1, 1, 1, 1], [0, 1, 1, 1, 1, 1, 2, 1], [0, 0, 1, 1, 1, 2, 2, 1], [0, 0, 0, 1, 2, 2, 2, 1], [2, 2, 2, 2, 2, 2, 2, 1], [1, 1, 1, 1, 1, 1, 2, 1], [0, 1, 1, 1, 1, 2, 2, 1], [0, 0, 1, 1, 2, 2, 2, 1], [1, 1, 1, 1, 1, 2, 2, 1], [0, 1, 1, 1, 2, 2, 2, 1], [0, 0, 1, 2, 2, 2, 2, 1], [1, 1, 1, 1, 2, 2, 2, 1], [0, 1, 1, 2, 2, 2, 2, 1], [1, 1, 1, 2, 2, 2, 2, 1], [0, 1, 2, 2, 2, 2, 2, 1], [1, 1, 2, 2, 2, 2, 2, 1], [1, 2, 2, 2, 2, 2, 2, 1]]⟩

def algD4 : Alg :=
  ⟨"D4", 4,
   [[2, -1, 0, 0], [-1, 2, -1, -1], [0, -1, 2, 0], [0, -1, 0, 2]],
   [1, 1, 1, 1],
   [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [1, 1, 0, 0], [0, 1, 1, 0], [0, 1, 0, 1], [1, 1, 1, 0], [1, 1, 0, 1], [0, 1, 1, 1], [1, 1, 1, 1], [1, 2, 1, 1]]⟩

def algD5 : Alg :=
  ⟨"D5", 5,
   [[2, -1, 0, 0, 0], [-1, 2, -1, 0, 0], [0, -1, 2, -1, -1], [0, 0, -1, 2, 0], [0, 0, -1, 0, 2]],
   [1, 1, 1, 1, 1],
   [[1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 0], [0, 0, 0, 0, 1], [1, 1, 0, 0, 0], [0, 1, 1, 0, 0], [0, 0, 1, 1, 0], [0, 0, 1, 0, 1], [1, 1, 1, 0, 0], [0, 1, 1, 1, 0], [0, 1, 1, 0, 1], [0, 0, 1, 1, 1], [1, 1, 1, 1, 0], [1, 1, 1, 0, 1], [0, 1, 1, 1, 1], [1, 1, 1, 1, 1], [0, 1, 2, 1, 1], [1, 1, 2, 1, 1], [1, 2, 2, 1, 1]]⟩

def algD6 : Alg :=
  ⟨"D6", 6,
   [[2, -1, 0, 0, 0, 0], [-1, 2, -1, 0, 0, 0], [0, -1, 2, -1, 0, 0], [0, 0, -1, 2, -1, -1], [0, 0, 0, -1, 2, 0], [0, 0, 0, -1, 0, 2]],
   [1, 1, 1, 1, 1, 1],
   [[1, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0], [0, 0, 1, 1, 0, 0], [0, 0, 0, 1, 1, 0], [0, 0, 0, 1, 0, 1], [1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 0, 0], [0, 0, 1, 1, 1, 0], [0, 0, 1, 1, 0, 1], [0, 0, 0, 1, 1, 1], [1, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 0], [0, 1, 1, 1, 0, 1], [0, 0, 1, 1, 1, 1], [1, 1, 1, 1, 1, 0], [1, 1, 1, 1, 0, 1], [0, 1, 1, 1, 1, 1], [0, 0, 1, 2, 1, 1], [1, 1, 1, 1, 1, 1], [0, 1, 1, 2, 1, 1], [1, 1, 1, 2, 1, 1], [0, 1, 2, 2, 1, 1], [1, 1, 2, 2, 1, 1], [1, 2, 2, 2, 1, 1]]⟩

def algD7 : Alg :=
  ⟨"D7", 7,
   [[2, -1, 0, 0, 0, 0, 0], [-1, 2, -1, 0, 0, 0, 0], [0, -1, 2, -1, 0, 0, 0], [0, 0, -1, 2, -1, 0, 0], [0, 0, 0, -1, 2, -1, -1], [0, 0, 0, 0, -1, 2, 0], [0, 0, 0, 0, -1, 0, 2]],
   [1, 1, 1, 1, 1, 1, 1],
   [[1, 0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0], [0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0, 0], [0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0], [0, 0, 0, 0, 1, 1, 0], [0, 0, 0, 0, 1, 0, 1], [1, 1, 1, 0, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0], [0, 0, 1, 1, 1, 0, 0], [0, 0, 0, 1, 1, 1, 0], [0, 0, 0, 1, 1, 0, 1], [0, 0, 0, 0, 1, 1, 1], [1, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 1, 0, 0], [0, 0, 1, 1, 1, 1, 0], [0, 0, 1, 1, 1, 0, 1], [0, 0, 0, 1, 1, 1, 1], [1, 1, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 0, 1], [0, 0, 1, 1, 1, 1, 1], [0, 0, 0, 1, 2, 1, 1], [1, 1, 1, 1, 1, 1, 0], [1, 1, 1, 1, 1, 0, 1], [0, 1, 1, 1, 1, 1, 1], [0, 0, 1, 1, 2, 1, 1], [1, 1, 1, 1, 1, 1, 1], [0, 1, 1, 1, 2, 1, 1], [0, 0, 1, 2, 2, 1, 1], [1, 1, 1, 1, 2, 1, 1], [0, 1, 1, 2, 2, 1, 1], [1, 1, 1, 2, 2, 1, 1], [0, 1, 2, 2, 2, 1, 1], [1, 1, 2, 2, 2, 1, 1], [1, 2, 2, 2, 2, 1, 1]]⟩

def algD8 : Alg :=
  ⟨"D8", 8,
   [[2, -1, 0, 0, 0, 0, 0, 0], [-1, 2, -1, 0, 0, 0, 0, 0], [0, -1, 2, -1, 0, 0, 0, 0], [0, 0, -1, 2, -1, 0, 0, 0], [0, 0, 0, -1, 2, -1, 0, 0], [0, 0, 0, 0, -1, 2, -1, -1], [0, 0, 0, 0, 0, -1, 2, 0], [0, 0, 0, 0, 0, -1, 0, 2]],
   [1, 1, 1, 1, 1, 1, 1, 1],
   [[1, 0, 0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0, 0], [0, 0, 0, 1, 0, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0, 0, 0], [0, 0, 1, 1, 0, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 0, 1, 1, 0, 0], [0, 0, 0, 0, 0, 1, 1, 0], [0, 0, 0, 0, 0, 1, 0, 1], [1, 1, 1, 0, 0, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0, 0], [0, 0, 1, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 1, 0, 0], [0, 0, 0, 0, 1, 1, 1, 0], [0, 0, 0, 0, 1, 1, 0, 1], [0, 0, 0, 0, 0, 1, 1, 1], [1, 1, 1, 1, 0, 0, 0, 0], [0, 1, 1, 1, 1, 0, 0, 0], [0, 0, 1, 1, 1, 1, 0, 0], [0, 0, 0, 1, 1, 1, 1, 0], [0, 0, 0, 1, 1, 1, 0, 1], [0, 0, 0, 0, 1, 1, 1, 1], [1, 1, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 1, 1, 0, 0], [0, 0, 1, 1, 1, 1, 1, 0], [0, 0, 1, 1, 1, 1, 0, 1], [0, 0, 0, 1, 1, 1, 1, 1], [0, 0, 0, 0, 1, 2, 1, 1], [1, 1, 1, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1, 0, 1], [0, 0, 1, 1, 1, 1, 1, 1], [0, 0, 0, 1, 1, 2, 1, 1], [1, 1, 1, 1, 1, 1, 1, 0], [1, 1, 1, 1, 1, 1, 0, 1], [0, 1, 1, 1, 1, 1, 1, 1], [0, 0, 1, 1, 1, 2, 1, 1], [0, 0, 0, 1, 2, 2, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [0, 1, 1, 1, 1, 2, 1, 1], [0, 0, 1, 1, 2, 2, 1, 1], [1, 1, 1, 1, 1, 2, 1, 1], [0, 1, 1, 1, 2, 2, 1, 1], [0, 0, 1, 2, 2, 2, 1, 1], [1, 1, 1, 1, 2, 2, 1, 1], [0, 1, 1, 2, 2, 2, 1, 1], [1, 1, 1, 2, 2, 2, 1, 1], [0, 1, 2, 2, 2, 2, 1, 1], [1, 1, 2, 2, 2, 2, 1, 1], [1, 2, 2, 2, 2, 2, 1, 1]]⟩

def algE6 : Alg :=
  ⟨"E6", 6,
   [[2, 0, -1, 0, 0, 0], [0, 2, 0, -1, 0, 0], [-1, 0, 2, -1, 0, 0], [0, -1, -1, 2, -1, 0], [0, 0, 0, -1, 2, -1], [0, 0, 0, 0, -1, 2]],
   [1, 1, 1, 1, 1, 1],
   [[1, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 1], [1, 0, 1, 0, 0, 0], [0, 1, 0, 1, 0, 0], [0, 0, 1, 1, 0, 0], [0, 0, 0, 1, 1, 0], [0, 0, 0, 0, 1, 1], [1, 0, 1, 1, 0, 0], [0, 1, 1, 1, 0, 0], [0, 1, 0, 1, 1, 0], [0, 0, 1, 1, 1, 0], [0, 0, 0, 1, 1, 1], [1, 1, 1, 1, 0, 0], [1, 0, 1, 1, 1, 0], [0, 1, 1, 1, 1, 0], [0, 1, 0, 1, 1, 1], [0, 0, 1, 1, 1, 1], [1, 1, 1, 1, 1, 0], [1, 0, 1, 1, 1, 1], [0, 1, 1, 2, 1, 0], [0, 1, 1, 1, 1, 1], [1, 1, 1, 2, 1, 0], [1, 1, 1, 1, 1, 1], [0, 1, 1, 2, 1, 1], [1, 1, 2, 2, 1, 0], [1, 1, 1, 2, 1, 1], [0, 1, 1, 2, 2, 1], [1, 1, 2, 2, 1, 1], [1, 1, 1, 2, 2, 1], [1, 1, 2, 2, 2, 1], [1, 1, 2, 3, 2, 1], [1, 2, 2, 3, 2, 1]]⟩

def algE7 : Alg :=
  ⟨"E7", 7,
   [[2, 0, -1, 0, 0, 0, 0], [0, 2, 0, -1, 0, 0, 0], [-1, 0, 2, -1, 0, 0, 0], [0, -1, -1, 2, -1, 0, 0], [0, 0, 0, -1, 2, -1, 0], [0, 0, 0, 0, -1, 2, -1], [0, 0, 0, 0, 0, -1, 2]],
   [1, 1, 1, 1, 1, 1, 1],
   [[1, 0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0], [0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 0, 1], [1, 0, 1, 0, 0, 0, 0], [0, 1, 0, 1, 0, 0, 0], [0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0], [0, 0, 0, 0, 1, 1, 0], [0, 0, 0, 0, 0, 1, 1], [1, 0, 1, 1, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0], [0, 1, 0, 1, 1, 0, 0], [0, 0, 1, 1, 1, 0, 0], [0, 0, 0, 1, 1, 1, 0], [0, 0, 0, 0, 1, 1, 1], [1, 1, 1, 1, 0, 0, 0], [1, 0, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 0, 0], [0, 1, 0, 1, 1, 1, 0], [0, 0, 1, 1, 1, 1, 0], [0, 0, 0, 1, 1, 1, 1], [1, 1, 1, 1, 1, 0, 0], [1, 0, 1, 1, 1, 1, 0], [0, 1, 1, 2, 1, 0, 0], [0, 1, 1, 1, 1, 1, 0], [0, 1, 0, 1, 1, 1, 1], [0, 0, 1, 1, 1, 1, 1], [1, 1, 1, 2, 1, 0, 0], [1, 1, 1, 1, 1, 1, 0], [1, 0, 1, 1, 1, 1, 1], [0, 1, 1, 2, 1, 1, 0], [0, 1, 1, 1, 1, 1, 1], [1, 1, 2, 2, 1, 0, 0], [1, 1, 1, 2, 1, 1, 0], [1, 1, 1, 1, 1, 1, 1], [0, 1, 1, 2, 2, 1, 0], [0, 1, 1, 2, 1, 1, 1], [1, 1, 2, 2, 1, 1, 0], [1, 1, 1, 2, 2, 1, 0], [1, 1, 1, 2, 1, 1, 1], [0, 1, 1, 2, 2, 1, 1], [1, 1, 2, 2, 2, 1, 0], [1, 1, 2, 2, 1, 1, 1], [1, 1, 1, 2, 2, 1, 1], [0, 1, 1, 2, 2, 2, 1], [1, 1, 2, 3, 2, 1, 0], [1, 1, 2, 2, 2, 1, 1], [1, 1, 1, 2, 2, 2, 1], [1, 2, 2, 3, 2, 1, 0], [1, 1, 2, 3, 2, 1, 1], [1, 1, 2, 2, 2, 2, 1], [1, 2, 2, 3, 2, 1, 1], [1, 1, 2, 3, 2, 2, 1], [1, 2, 2, 3, 2, 2, 1], [1, 1, 2, 3, 3, 2, 1], [1, 2, 2, 3, 3, 2, 1], [1, 2, 2, 4, 3, 2, 1], [1, 2, 3, 4, 3, 2, 1], [2, 2, 3, 4, 3, 2, 1]]⟩

def algF4 : Alg :=
  ⟨"F4", 4,
   [[2, -1, 0, 0], [-1, 2, -2, 0], [0, -1, 2, -1], [0, 0, -1, 2]],
   [2, 2, 1, 1],
   [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [1, 1, 0, 0], [0, 1, 2, 0], [0, 1, 1, 0], [0, 0, 1, 1], [1, 1, 2, 0], [0, 1, 2, 2], [1, 1, 1, 0], [0, 1, 1, 1], [1, 2, 2, 0], [1, 1, 2, 2], [1, 1, 1, 1], [0, 1, 2, 1], [1, 2, 2, 2], [1, 1, 2, 1], [1, 2, 4, 2], [1, 2, 2, 1], [1, 3, 4, 2], [1, 2, 3, 1], [2, 3, 4, 2], [1, 2, 3, 2]]⟩

def algG2 : Alg :=
  ⟨"G2", 2,
   [[2, -1], [-3, 2]],
   [1, 3],
   [[1, 0], [0, 1], [1, 1], [3, 1], [2, 1], [3, 2]]⟩

/-- The thirty algebras, literally. -/
def groupsL : List Alg :=
  [algA1, algA2, algA3, algA4, algA5, algA6, algA7, algA8, algB2, algB3, algB4, algB5, algB6, algB7, algB8, algC3, algC4, algC5, algC6, algC7, algC8, algD4, algD5, algD6, algD7, algD8, algE6, algE7, algF4, algG2]


set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_A1 : simple 'A' 1 = algA1 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_A2 : simple 'A' 2 = algA2 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_A3 : simple 'A' 3 = algA3 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_A4 : simple 'A' 4 = algA4 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_A5 : simple 'A' 5 = algA5 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_A6 : simple 'A' 6 = algA6 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_A7 : simple 'A' 7 = algA7 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_A8 : simple 'A' 8 = algA8 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_B2 : simple 'B' 2 = algB2 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_B3 : simple 'B' 3 = algB3 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_B4 : simple 'B' 4 = algB4 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_B5 : simple 'B' 5 = algB5 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_B6 : simple 'B' 6 = algB6 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_B7 : simple 'B' 7 = algB7 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_B8 : simple 'B' 8 = algB8 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_C3 : simple 'C' 3 = algC3 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_C4 : simple 'C' 4 = algC4 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_C5 : simple 'C' 5 = algC5 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_C6 : simple 'C' 6 = algC6 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_C7 : simple 'C' 7 = algC7 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_C8 : simple 'C' 8 = algC8 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_D4 : simple 'D' 4 = algD4 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_D5 : simple 'D' 5 = algD5 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_D6 : simple 'D' 6 = algD6 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_D7 : simple 'D' 7 = algD7 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_D8 : simple 'D' 8 = algD8 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_E6 : simple 'E' 6 = algE6 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_E7 : simple 'E' 7 = algE7 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_F4 : simple 'F' 4 = algF4 := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem simple_G2 : simple 'G' 2 = algG2 := by decide +kernel

theorem groups_unfold : groups = [simple 'A' 1, simple 'A' 2, simple 'A' 3, simple 'A' 4, simple 'A' 5, simple 'A' 6, simple 'A' 7, simple 'A' 8, simple 'B' 2, simple 'B' 3, simple 'B' 4, simple 'B' 5, simple 'B' 6, simple 'B' 7, simple 'B' 8, simple 'C' 3, simple 'C' 4, simple 'C' 5, simple 'C' 6, simple 'C' 7, simple 'C' 8, simple 'D' 4, simple 'D' 5, simple 'D' 6, simple 'D' 7, simple 'D' 8, simple 'E' 6, simple 'E' 7, simple 'F' 4, simple 'G' 2] := rfl

/-- The thirty algebras as computed are the literals. -/
theorem groups_eq : groups = groupsL := by
  rw [groups_unfold]
  simp only [simple_A1, simple_A2, simple_A3, simple_A4, simple_A5, simple_A6, simple_A7, simple_A8, simple_B2, simple_B3, simple_B4, simple_B5, simple_B6, simple_B7, simple_B8, simple_C3, simple_C4, simple_C5, simple_C6, simple_C7, simple_C8, simple_D4, simple_D5, simple_D6, simple_D7, simple_D8, simple_E6, simple_E7, simple_F4, simple_G2]
  rfl

/-! ## The search, group by group, in the kernel -/

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_A1 : (candidatesOf [algA1]).map Cand.summary =
    [("A1", [1], true, false, true), ("A1", [2], true, false, true), ("A1", [3], true, false, true), ("A1", [4], true, false, true), ("A1", [5], true, false, true), ("A1", [6], true, false, true), ("A1", [7], true, false, true), ("A1", [8], true, false, true), ("A1", [9], true, false, true), ("A1", [10], true, false, true), ("A1", [11], true, false, true), ("A1", [12], true, false, true), ("A1", [13], true, false, true), ("A1", [14], true, false, true), ("A1", [15], true, false, true), ("A1", [16], true, false, true), ("A1", [17], true, false, true), ("A1", [18], true, false, true), ("A1", [19], true, false, true), ("A1", [20], true, false, true), ("A1", [21], true, false, true), ("A1", [22], true, false, true), ("A1", [23], true, false, true), ("A1", [24], true, false, true), ("A1", [25], true, false, true), ("A1", [26], true, false, true), ("A1", [27], true, false, true), ("A1", [28], true, false, true), ("A1", [29], true, false, true), ("A1", [30], true, false, true), ("A1", [31], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_A2 : (candidatesOf [algA2]).map Cand.summary =
    [("A2", [0, 1], true, true, false), ("A2", [0, 2], true, true, false), ("A2", [0, 3], true, true, false), ("A2", [0, 4], true, true, false), ("A2", [0, 5], true, true, false), ("A2", [0, 6], true, true, false), ("A2", [1, 0], true, true, false), ("A2", [1, 1], true, false, true), ("A2", [1, 2], true, true, false), ("A2", [1, 3], true, true, false), ("A2", [2, 0], true, true, false), ("A2", [2, 1], true, true, false), ("A2", [2, 2], true, false, true), ("A2", [3, 0], true, true, false), ("A2", [3, 1], true, true, false), ("A2", [4, 0], true, true, false), ("A2", [5, 0], true, true, false), ("A2", [6, 0], true, true, false)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_A3 : (candidatesOf [algA3]).map Cand.summary =
    [("A3", [0, 0, 1], true, true, false), ("A3", [0, 0, 2], true, true, false), ("A3", [0, 0, 3], true, true, false), ("A3", [0, 1, 0], true, false, true), ("A3", [0, 1, 1], true, true, false), ("A3", [0, 2, 0], true, false, true), ("A3", [1, 0, 0], true, true, false), ("A3", [1, 0, 1], true, false, true), ("A3", [1, 1, 0], true, true, false), ("A3", [2, 0, 0], true, true, false), ("A3", [3, 0, 0], true, true, false)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_A4 : (candidatesOf [algA4]).map Cand.summary =
    [("A4", [0, 0, 0, 1], true, true, false), ("A4", [0, 0, 0, 2], true, true, false), ("A4", [0, 0, 1, 0], true, true, false), ("A4", [0, 1, 0, 0], true, true, false), ("A4", [1, 0, 0, 0], true, true, false), ("A4", [1, 0, 0, 1], true, false, true), ("A4", [2, 0, 0, 0], true, true, false)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_A5 : (candidatesOf [algA5]).map Cand.summary =
    [("A5", [0, 0, 0, 0, 1], true, true, false), ("A5", [0, 0, 0, 0, 2], true, true, false), ("A5", [0, 0, 0, 1, 0], true, true, false), ("A5", [0, 0, 1, 0, 0], true, false, true), ("A5", [0, 1, 0, 0, 0], true, true, false), ("A5", [1, 0, 0, 0, 0], true, true, false), ("A5", [2, 0, 0, 0, 0], true, true, false)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_A6 : (candidatesOf [algA6]).map Cand.summary =
    [("A6", [0, 0, 0, 0, 0, 1], true, true, false), ("A6", [0, 0, 0, 0, 0, 2], true, true, false), ("A6", [0, 0, 0, 0, 1, 0], true, true, false), ("A6", [0, 1, 0, 0, 0, 0], true, true, false), ("A6", [1, 0, 0, 0, 0, 0], true, true, false), ("A6", [2, 0, 0, 0, 0, 0], true, true, false)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_A7 : (candidatesOf [algA7]).map Cand.summary =
    [("A7", [0, 0, 0, 0, 0, 0, 1], true, true, false), ("A7", [0, 0, 0, 0, 0, 1, 0], true, true, false), ("A7", [0, 1, 0, 0, 0, 0, 0], true, true, false), ("A7", [1, 0, 0, 0, 0, 0, 0], true, true, false)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_A8 : (candidatesOf [algA8]).map Cand.summary =
    [("A8", [0, 0, 0, 0, 0, 0, 0, 1], true, true, false), ("A8", [1, 0, 0, 0, 0, 0, 0, 0], true, true, false)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_B2 : (candidatesOf [algB2]).map Cand.summary =
    [("B2", [0, 1], true, false, true), ("B2", [0, 2], true, false, true), ("B2", [0, 3], true, false, true), ("B2", [1, 0], true, false, true), ("B2", [1, 1], true, false, true), ("B2", [2, 0], true, false, true), ("B2", [3, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_B3 : (candidatesOf [algB3]).map Cand.summary =
    [("B3", [0, 0, 1], true, false, true), ("B3", [0, 1, 0], true, false, true), ("B3", [1, 0, 0], true, false, true), ("B3", [2, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_B4 : (candidatesOf [algB4]).map Cand.summary =
    [("B4", [0, 0, 0, 1], true, false, true), ("B4", [1, 0, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_B5 : (candidatesOf [algB5]).map Cand.summary =
    [("B5", [0, 0, 0, 0, 1], true, false, true), ("B5", [1, 0, 0, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_B6 : (candidatesOf [algB6]).map Cand.summary =
    [("B6", [1, 0, 0, 0, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_B7 : (candidatesOf [algB7]).map Cand.summary =
    [("B7", [1, 0, 0, 0, 0, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_B8 : (candidatesOf [algB8]).map Cand.summary =
    [("B8", [1, 0, 0, 0, 0, 0, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_C3 : (candidatesOf [algC3]).map Cand.summary =
    [("C3", [0, 0, 1], true, false, true), ("C3", [0, 1, 0], true, false, true), ("C3", [1, 0, 0], true, false, true), ("C3", [2, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_C4 : (candidatesOf [algC4]).map Cand.summary =
    [("C4", [0, 1, 0, 0], true, false, true), ("C4", [1, 0, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_C5 : (candidatesOf [algC5]).map Cand.summary =
    [("C5", [1, 0, 0, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_C6 : (candidatesOf [algC6]).map Cand.summary =
    [("C6", [1, 0, 0, 0, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_C7 : (candidatesOf [algC7]).map Cand.summary =
    [("C7", [1, 0, 0, 0, 0, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_C8 : (candidatesOf [algC8]).map Cand.summary =
    [("C8", [1, 0, 0, 0, 0, 0, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_D4 : (candidatesOf [algD4]).map Cand.summary =
    [("D4", [0, 0, 0, 1], true, false, true), ("D4", [0, 0, 1, 0], true, false, true), ("D4", [0, 1, 0, 0], true, false, true), ("D4", [1, 0, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_D5 : (candidatesOf [algD5]).map Cand.summary =
    [("D5", [0, 0, 0, 0, 1], true, true, true), ("D5", [0, 0, 0, 1, 0], true, true, true), ("D5", [1, 0, 0, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_D6 : (candidatesOf [algD6]).map Cand.summary =
    [("D6", [0, 0, 0, 0, 0, 1], true, false, true), ("D6", [0, 0, 0, 0, 1, 0], true, false, true), ("D6", [1, 0, 0, 0, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_D7 : (candidatesOf [algD7]).map Cand.summary =
    [("D7", [1, 0, 0, 0, 0, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_D8 : (candidatesOf [algD8]).map Cand.summary =
    [("D8", [1, 0, 0, 0, 0, 0, 0, 0], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_E6 : (candidatesOf [algE6]).map Cand.summary =
    [("E6", [0, 0, 0, 0, 0, 1], true, true, true), ("E6", [1, 0, 0, 0, 0, 0], true, true, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_E7 : (candidatesOf [algE7]).map Cand.summary =
    [] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_F4 : (candidatesOf [algF4]).map Cand.summary =
    [("F4", [0, 0, 0, 1], true, false, true)] := by decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem summary_G2 : (candidatesOf [algG2]).map Cand.summary =
    [("G2", [0, 1], true, false, true), ("G2", [1, 0], true, false, true), ("G2", [2, 0], true, false, true)] := by decide +kernel

/-! ## The candidates are every representation of dimension 2 to 32

The Weyl dimension is monotone in each label (every factor `(lambda + rho, alpha)` is), so a
label above its bound gives a dimension above 32, and every dominant highest weight of dimension
2 to 32 lies in the box and is a candidate. -/

def vle : List Int → List Int → Prop
  | [], [] => True
  | a :: as, b :: bs => a ≤ b ∧ vle as bs
  | _, _ => False

def NN (l : List Int) : Prop := ∀ x ∈ l, 0 ≤ x

theorem dot_mono : ∀ (a u v : List Int), NN a → vle u v → dot a u ≤ dot a v
  | [], _, _, _, _ => by simp [dot]
  | _ :: _, [], [], _, _ => by simp [dot]
  | x :: as, y :: us, z :: vs, ha, h => by
    simp only [vle] at h
    have hx : 0 ≤ x := ha x (by simp)
    have ih := dot_mono as us vs (fun w hw => ha w (by simp [hw])) h.2
    simp only [dot]
    have := Int.mul_le_mul_of_nonneg_left h.1 hx
    omega
  | _ :: _, [], _ :: _, _, h => by simp [vle] at h
  | _ :: _, _ :: _, [], _, h => by simp [vle] at h

theorem dot_nonneg : ∀ (a u : List Int), NN a → NN u → 0 ≤ dot a u
  | [], _, _, _ => by simp [dot]
  | _ :: _, [], _, _ => by simp [dot]
  | x :: as, y :: us, ha, hu => by
    simp only [dot]
    have h1 := dot_nonneg as us (fun w hw => ha w (by simp [hw])) (fun w hw => hu w (by simp [hw]))
    have h2 := Int.mul_nonneg (ha x (by simp)) (hu y (by simp))
    omega

theorem vmul_mono : ∀ (u v d : List Int), NN u → NN d → vle u v →
    vle (vmulPt (u.map (· + 1)) d) (vmulPt (v.map (· + 1)) d)
  | [], [], _, _, _, _ => by simp [vmulPt, vle]
  | _ :: _, _ :: _, [], _, _, _ => by simp [vmulPt, vle]
  | x :: us, y :: vs, e :: ds, hu, hd, h => by
    simp only [vle] at h
    simp only [List.map_cons, vmulPt, vle]
    refine ⟨?_, vmul_mono us vs ds (fun w hw => hu w (by simp [hw])) (fun w hw => hd w (by simp [hw])) h.2⟩
    exact Int.mul_le_mul_of_nonneg_right (by omega) (hd e (by simp))
  | [], _ :: _, _, _, _, h => by simp [vle] at h
  | _ :: _, [], _, _, _, h => by simp [vle] at h

theorem vmul_nonneg : ∀ (u d : List Int), NN u → NN d → NN (vmulPt (u.map (· + 1)) d)
  | [], _, _, _ => by simp [vmulPt, NN]
  | _ :: _, [], _, _ => by simp [vmulPt, NN]
  | x :: us, e :: ds, hu, hd => by
    intro w hw
    simp only [List.map_cons, vmulPt, List.mem_cons] at hw
    rcases hw with rfl | hw
    · exact Int.mul_nonneg (by have := hu x (by simp); omega) (hd e (by simp))
    · exact vmul_nonneg us ds (fun w hw => hu w (by simp [hw])) (fun w hw => hd w (by simp [hw])) w hw

theorem weyl_mono (U V : List Int) (hU : NN U) (h : vle U V) :
    ∀ (roots : List (List Int)), (∀ a ∈ roots, NN a) →
      0 ≤ weylProd U roots ∧ weylProd U roots ≤ weylProd V roots
  | [], _ => by simp [weylProd]
  | a :: rs, hr => by
    have ha : NN a := hr a (by simp)
    obtain ⟨h0, h1⟩ := weyl_mono U V hU h rs (fun b hb => hr b (by simp [hb]))
    have d0 := dot_nonneg a U ha hU
    have d1 := dot_mono a U V ha h
    simp only [weylProd]
    exact ⟨Int.mul_nonneg d0 h0, Int.mul_le_mul d1 h1 h0 (by omega)⟩

theorem vle_nn : ∀ (u v : List Int), NN u → vle u v → NN v
  | [], [], _, _ => by simp [NN]
  | x :: us, y :: vs, hu, h => by
    simp only [vle] at h
    intro w hw
    simp only [List.mem_cons] at hw
    rcases hw with rfl | hw
    · have := hu x (by simp); omega
    · exact vle_nn us vs (fun w hw => hu w (by simp [hw])) h.2 w hw
  | [], _ :: _, _, h => by simp [vle] at h
  | _ :: _, [], _, h => by simp [vle] at h

theorem dim_mono (g : Alg) (hd : NN g.d) (hp : ∀ a ∈ g.pos, NN a)
    (h0 : 0 < weylProd g.d g.pos) (u v : List Int) (hu : NN u) (h : vle u v) :
    g.dim u ≤ g.dim v := by
  unfold Alg.dim
  exact Int.ediv_le_ediv h0
    (weyl_mono _ _ (vmul_nonneg u g.d hu hd) (vmul_mono u v g.d hu hd h) g.pos hp).2

theorem replicate_vle : ∀ (n : Nat) (l : List Int), l.length = n → NN l → vle (List.replicate n 0) l
  | 0, [], _, _ => by simp [vle]
  | n + 1, x :: xs, hl, hn => by
    simp only [List.replicate_succ, vle]
    exact ⟨hn x (by simp), replicate_vle n xs (by simpa using hl) (fun w hw => hn w (by simp [hw]))⟩
  | 0, _ :: _, hl, _ => by simp at hl
  | _ + 1, [], hl, _ => by simp at hl

theorem sunit_vle (k : Int) : ∀ (n i : Nat) (l : List Int), l.length = n → i < n → NN l →
    k ≤ l.getD i 0 → vle (sunit k n i) l
  | 0, _, _, _, hi, _, _ => by omega
  | n + 1, 0, x :: xs, hl, _, hn, hk => by
    simp only [sunit, vle]
    exact ⟨by simpa using hk, replicate_vle n xs (by simpa using hl) (fun w hw => hn w (by simp [hw]))⟩
  | n + 1, i + 1, x :: xs, hl, hi, hn, hk => by
    simp only [sunit, vle]
    exact ⟨hn x (by simp), sunit_vle k n i xs (by simpa using hl) (by omega)
      (fun w hw => hn w (by simp [hw])) (by simpa using hk)⟩
  | _ + 1, _, [], hl, _, _, _ => by simp at hl

theorem mem_box : ∀ (bs : List Nat) (l : List Int), l.length = bs.length →
    (∀ i < l.length, 0 ≤ l.getD i 0 ∧ l.getD i 0 ≤ (bs.getD i 0 : Int)) → l ∈ box bs
  | [], [], _, _ => by simp [box]
  | b :: bs, x :: xs, hl, h => by
    simp only [box, List.mem_flatMap, List.mem_range, List.mem_map]
    have h0 := h 0 (by simp)
    simp only [List.getD_cons_zero] at h0
    refine ⟨x.toNat, by omega, xs, mem_box bs xs (by simpa using hl) (fun i hi => ?_), by
      simp only [List.cons.injEq, and_true]; omega⟩
    have := h (i + 1) (by simp; omega)
    simpa using this
  | [], _ :: _, hl, _ => by simp at hl
  | _ :: _, [], hl, _ => by simp at hl

theorem sunit_nn (k : Int) (hk : 0 ≤ k) : ∀ (n i : Nat), NN (sunit k n i)
  | 0, _ => by simp [sunit, NN]
  | n + 1, 0 => by
    intro w hw
    simp only [sunit, List.mem_cons, List.mem_replicate] at hw
    omega
  | n + 1, i + 1 => by
    intro w hw
    simp only [sunit, List.mem_cons] at hw
    rcases hw with rfl | hw
    · omega
    · exact sunit_nn k hk n i w hw

/-- What the completeness argument reads of an algebra: positive symmetriser, nonnegative
    positive roots, a positive Weyl denominator, and each label bound followed by a dimension
    above 32. -/
def groupFacts (g : Alg) : Bool :=
  g.d.all (fun x => decide (0 ≤ x)) && g.pos.all (fun a => a.all (fun x => decide (0 ≤ x))) &&
  decide (0 < weylProd g.d g.pos) &&
  (List.range g.rank).all (fun i => decide (32 < g.dim (sunit ((labelBound g i + 1 : Nat) : Int) g.rank i)))

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
theorem groupFacts_all : ∀ g ∈ groupsL, groupFacts g = true := by decide +kernel

theorem irreps_complete (g : Alg) (hg : groupFacts g = true) (l : List Int)
    (hlen : l.length = g.rank) (hnn : NN l) (h2 : 2 ≤ g.dim l) (h32 : g.dim l ≤ 32) :
    l ∈ g.irreps := by
  simp only [groupFacts, Bool.and_eq_true, List.all_eq_true, decide_eq_true_eq] at hg
  obtain ⟨⟨⟨hd, hp⟩, h0⟩, hb⟩ := hg
  have hd' : NN g.d := fun x hx => hd x hx
  have hp' : ∀ a ∈ g.pos, NN a := fun a ha x hx => hp a ha x hx
  simp only [Alg.irreps, List.mem_filter, inRange, Bool.and_eq_true, decide_eq_true_eq]
  refine ⟨mem_box _ l (by simp [hlen]) (fun i hi => ?_), h2, h32⟩
  have hget : l.getD i 0 ∈ l := by
    rw [List.getD_eq_getElem?_getD, List.getElem?_eq_getElem hi]
    exact List.getElem_mem hi
  have hbd : ((List.range g.rank).map (labelBound g)).getD i 0 = labelBound g i := by
    rw [List.getD_eq_getElem?_getD, List.getElem?_map, List.getElem?_range (by omega)]
    rfl
  refine ⟨hnn _ hget, ?_⟩
  rw [hbd]
  apply Int.not_lt.mp
  intro hlt
  have hv := sunit_vle ((labelBound g i + 1 : Nat) : Int) g.rank i l hlen (by omega) hnn
    (by omega)
  have hm := dim_mono g hd' hp' h0 _ _ (sunit_nn _ (by omega) _ _) hv
  have := hb i (List.mem_range.mpr (by omega))
  omega

/-- **The candidates are complete**: every dominant highest weight of dimension 2 to 32 of the
    thirty algebras is one of the 132. -/
theorem candidates_complete : ∀ g ∈ groups, ∀ l : List Int, l.length = g.rank → NN l →
    2 ≤ g.dim l → g.dim l ≤ 32 → (⟨g, l⟩ : Cand) ∈ candidates := by
  intro g hg l hlen hnn h2 h32
  rw [groups_eq] at hg
  rw [candidates, groups_eq]
  simp only [candidatesOf, List.mem_flatMap, List.mem_map]
  exact ⟨g, hg, l, irreps_complete g (groupFacts_all g hg) l hlen hnn h2 h32, rfl⟩

/-! ## The 132 candidates, read together -/

/-- The search's reading of all 132 candidates, in order. -/
def bigSummary : List Summary :=
  [("A1", [1], true, false, true),
   ("A1", [2], true, false, true),
   ("A1", [3], true, false, true),
   ("A1", [4], true, false, true),
   ("A1", [5], true, false, true),
   ("A1", [6], true, false, true),
   ("A1", [7], true, false, true),
   ("A1", [8], true, false, true),
   ("A1", [9], true, false, true),
   ("A1", [10], true, false, true),
   ("A1", [11], true, false, true),
   ("A1", [12], true, false, true),
   ("A1", [13], true, false, true),
   ("A1", [14], true, false, true),
   ("A1", [15], true, false, true),
   ("A1", [16], true, false, true),
   ("A1", [17], true, false, true),
   ("A1", [18], true, false, true),
   ("A1", [19], true, false, true),
   ("A1", [20], true, false, true),
   ("A1", [21], true, false, true),
   ("A1", [22], true, false, true),
   ("A1", [23], true, false, true),
   ("A1", [24], true, false, true),
   ("A1", [25], true, false, true),
   ("A1", [26], true, false, true),
   ("A1", [27], true, false, true),
   ("A1", [28], true, false, true),
   ("A1", [29], true, false, true),
   ("A1", [30], true, false, true),
   ("A1", [31], true, false, true),
   ("A2", [0, 1], true, true, false),
   ("A2", [0, 2], true, true, false),
   ("A2", [0, 3], true, true, false),
   ("A2", [0, 4], true, true, false),
   ("A2", [0, 5], true, true, false),
   ("A2", [0, 6], true, true, false),
   ("A2", [1, 0], true, true, false),
   ("A2", [1, 1], true, false, true),
   ("A2", [1, 2], true, true, false),
   ("A2", [1, 3], true, true, false),
   ("A2", [2, 0], true, true, false),
   ("A2", [2, 1], true, true, false),
   ("A2", [2, 2], true, false, true),
   ("A2", [3, 0], true, true, false),
   ("A2", [3, 1], true, true, false),
   ("A2", [4, 0], true, true, false),
   ("A2", [5, 0], true, true, false),
   ("A2", [6, 0], true, true, false),
   ("A3", [0, 0, 1], true, true, false),
   ("A3", [0, 0, 2], true, true, false),
   ("A3", [0, 0, 3], true, true, false),
   ("A3", [0, 1, 0], true, false, true),
   ("A3", [0, 1, 1], true, true, false),
   ("A3", [0, 2, 0], true, false, true),
   ("A3", [1, 0, 0], true, true, false),
   ("A3", [1, 0, 1], true, false, true),
   ("A3", [1, 1, 0], true, true, false),
   ("A3", [2, 0, 0], true, true, false),
   ("A3", [3, 0, 0], true, true, false),
   ("A4", [0, 0, 0, 1], true, true, false),
   ("A4", [0, 0, 0, 2], true, true, false),
   ("A4", [0, 0, 1, 0], true, true, false),
   ("A4", [0, 1, 0, 0], true, true, false),
   ("A4", [1, 0, 0, 0], true, true, false),
   ("A4", [1, 0, 0, 1], true, false, true),
   ("A4", [2, 0, 0, 0], true, true, false),
   ("A5", [0, 0, 0, 0, 1], true, true, false),
   ("A5", [0, 0, 0, 0, 2], true, true, false),
   ("A5", [0, 0, 0, 1, 0], true, true, false),
   ("A5", [0, 0, 1, 0, 0], true, false, true),
   ("A5", [0, 1, 0, 0, 0], true, true, false),
   ("A5", [1, 0, 0, 0, 0], true, true, false),
   ("A5", [2, 0, 0, 0, 0], true, true, false),
   ("A6", [0, 0, 0, 0, 0, 1], true, true, false),
   ("A6", [0, 0, 0, 0, 0, 2], true, true, false),
   ("A6", [0, 0, 0, 0, 1, 0], true, true, false),
   ("A6", [0, 1, 0, 0, 0, 0], true, true, false),
   ("A6", [1, 0, 0, 0, 0, 0], true, true, false),
   ("A6", [2, 0, 0, 0, 0, 0], true, true, false),
   ("A7", [0, 0, 0, 0, 0, 0, 1], true, true, false),
   ("A7", [0, 0, 0, 0, 0, 1, 0], true, true, false),
   ("A7", [0, 1, 0, 0, 0, 0, 0], true, true, false),
   ("A7", [1, 0, 0, 0, 0, 0, 0], true, true, false),
   ("A8", [0, 0, 0, 0, 0, 0, 0, 1], true, true, false),
   ("A8", [1, 0, 0, 0, 0, 0, 0, 0], true, true, false),
   ("B2", [0, 1], true, false, true),
   ("B2", [0, 2], true, false, true),
   ("B2", [0, 3], true, false, true),
   ("B2", [1, 0], true, false, true),
   ("B2", [1, 1], true, false, true),
   ("B2", [2, 0], true, false, true),
   ("B2", [3, 0], true, false, true),
   ("B3", [0, 0, 1], true, false, true),
   ("B3", [0, 1, 0], true, false, true),
   ("B3", [1, 0, 0], true, false, true),
   ("B3", [2, 0, 0], true, false, true),
   ("B4", [0, 0, 0, 1], true, false, true),
   ("B4", [1, 0, 0, 0], true, false, true),
   ("B5", [0, 0, 0, 0, 1], true, false, true),
   ("B5", [1, 0, 0, 0, 0], true, false, true),
   ("B6", [1, 0, 0, 0, 0, 0], true, false, true),
   ("B7", [1, 0, 0, 0, 0, 0, 0], true, false, true),
   ("B8", [1, 0, 0, 0, 0, 0, 0, 0], true, false, true),
   ("C3", [0, 0, 1], true, false, true),
   ("C3", [0, 1, 0], true, false, true),
   ("C3", [1, 0, 0], true, false, true),
   ("C3", [2, 0, 0], true, false, true),
   ("C4", [0, 1, 0, 0], true, false, true),
   ("C4", [1, 0, 0, 0], true, false, true),
   ("C5", [1, 0, 0, 0, 0], true, false, true),
   ("C6", [1, 0, 0, 0, 0, 0], true, false, true),
   ("C7", [1, 0, 0, 0, 0, 0, 0], true, false, true),
   ("C8", [1, 0, 0, 0, 0, 0, 0, 0], true, false, true),
   ("D4", [0, 0, 0, 1], true, false, true),
   ("D4", [0, 0, 1, 0], true, false, true),
   ("D4", [0, 1, 0, 0], true, false, true),
   ("D4", [1, 0, 0, 0], true, false, true),
   ("D5", [0, 0, 0, 0, 1], true, true, true),
   ("D5", [0, 0, 0, 1, 0], true, true, true),
   ("D5", [1, 0, 0, 0, 0], true, false, true),
   ("D6", [0, 0, 0, 0, 0, 1], true, false, true),
   ("D6", [0, 0, 0, 0, 1, 0], true, false, true),
   ("D6", [1, 0, 0, 0, 0, 0], true, false, true),
   ("D7", [1, 0, 0, 0, 0, 0, 0], true, false, true),
   ("D8", [1, 0, 0, 0, 0, 0, 0, 0], true, false, true),
   ("E6", [0, 0, 0, 0, 0, 1], true, true, true),
   ("E6", [1, 0, 0, 0, 0, 0], true, true, true),
   ("F4", [0, 0, 0, 1], true, false, true),
   ("G2", [0, 1], true, false, true),
   ("G2", [1, 0], true, false, true),
   ("G2", [2, 0], true, false, true)]

set_option maxRecDepth 1000000 in
theorem candidatesOf_cons (g h : Alg) (gs : List Alg) :
    candidatesOf (g :: h :: gs) = candidatesOf [g] ++ candidatesOf (h :: gs) := by
  simp [candidatesOf]

set_option maxRecDepth 1000000 in
theorem candidates_summary : candidates.map Cand.summary = bigSummary := by
  rw [candidates, groups_eq]
  simp only [groupsL, candidatesOf_cons, List.map_append, summary_A1, summary_A2, summary_A3, summary_A4, summary_A5, summary_A6, summary_A7, summary_A8, summary_B2, summary_B3, summary_B4, summary_B5, summary_B6, summary_B7, summary_B8, summary_C3, summary_C4, summary_C5, summary_C6, summary_C7, summary_C8, summary_D4, summary_D5, summary_D6, summary_D7, summary_D8, summary_E6, summary_E7, summary_F4, summary_G2]
  rfl

set_option maxRecDepth 1000000 in
theorem summary_mem {c : Cand} (hc : c ∈ candidates) : c.summary ∈ bigSummary :=
  candidates_summary ▸ List.mem_map_of_mem hc

set_option maxRecDepth 1000000 in
/-- **There are 132 candidates**: the irreducible representations of dimension 2 to 32 of the
    thirty compact simple algebras of rank at most 8. -/
theorem candidates_count : candidates.length = 132 := by
  have h := congrArg List.length candidates_summary
  rw [List.length_map] at h
  rw [h]; rfl

set_option maxRecDepth 1000000 in
/-- **Freudenthal's count is the Weyl dimension** for every candidate (the record's check). -/
theorem freudenthal_is_weyl : ∀ c ∈ candidates, c.g.dim c.hw = wdim c.weights := by
  intro c hc
  have hall : ∀ x ∈ bigSummary, x.2.2.1 = true := by decide +kernel
  have := hall _ (summary_mem hc)
  simpa [Cand.summary, summW] using this

set_option maxRecDepth 1000000 in
theorem countP_summary (p : Summary → Bool) :
    candidates.countP (fun c => p c.summary) = bigSummary.countP p := by
  rw [← candidates_summary, List.countP_map]; rfl

set_option maxRecDepth 1000000 in
/-- **52 of the 132 are complex** (chiral). -/
theorem complex_count : candidates.countP Cand.complex = 52 := by
  have h := countP_summary (fun x => x.2.2.2.1)
  exact h.trans (by decide +kernel)

set_option maxRecDepth 1000000 in
/-- **Exactly four are complex and anomaly-free**, and they are SO(10)'s 16 and 16bar and E6's
    27 and 27bar. -/
theorem complex_anomaly_free_count :
    candidates.countP (fun c => c.complex && c.anomalyFree) = 4 := by
  have h := countP_summary (fun x => x.2.2.2.1 && x.2.2.2.2)
  exact h.trans (by decide +kernel)

/-- The four, by algebra and highest weight. -/
def fourNames : List (String × List Int) :=
  [("D5", [0, 0, 0, 0, 1]), ("D5", [0, 0, 0, 1, 0]), ("E6", [0, 0, 0, 0, 0, 1]), ("E6", [1, 0, 0, 0, 0, 0])]

set_option maxRecDepth 1000000 in
theorem complex_anomaly_free_iff : ∀ c ∈ candidates,
    (c.complex && c.anomalyFree) = true ↔ (c.g.name, c.hw) ∈ fourNames := by
  intro c hc
  have hall : ∀ x ∈ bigSummary, (x.2.2.2.1 && x.2.2.2.2) = true ↔ (x.1, x.2.1) ∈ fourNames := by
    decide +kernel
  exact hall _ (summary_mem hc)


/-! ## One generation under SU(3) x SU(2) x U(1) (`group.rs`, `sm_embeddings`, `branch_sm`,
`match_generation`) -/

/-- `(x, y) = sum_ij x_i y_j C_ij d_j` for roots in simple-root coordinates. -/
def Alg.ipR (g : Alg) (x y : List Int) : Int := dot x (g.C.map fun row => dot row (vmulPt g.d y))

/-- The Dynkin labels of a root. -/
def Alg.rootLabels (g : Alg) (a : List Int) : List Int := (colsOf g.rank g.C).map (dot a)

/-- `<mu, alpha^vee> = 2 (mu, alpha) / (alpha, alpha)`. -/
def Alg.pair (g : Alg) (mu a : List Int) : Int := 2 * dot (vmulPt g.d a) mu / g.ipR a a

/-- A regular embedding of SU(3) x SU(2): the A2 roots `a`, `b` and the A1 root `c`. -/
structure Emb where
  a : List Int
  b : List Int
  c : List Int
deriving Repr

/-- `group.rs`, `sm_embeddings`: `a`, `b` positive roots of equal length at 120 degrees whose
    sum is a root, and `c` a positive root orthogonal to both. -/
def Alg.isRegularEmb (g : Alg) (e : Emb) : Bool :=
  vmem e.a g.pos && vmem e.b g.pos && vmem e.c g.pos &&
  g.ipR e.a e.a == g.ipR e.b e.b && 2 * g.ipR e.a e.b == -(g.ipR e.a e.a) &&
  vmem (vadd e.a e.b) g.pos && g.ipR e.c e.a == 0 && g.ipR e.c e.b == 0

/-- A field: SU(3) labels, SU(2) label, `6Y`. -/
abbrev Field := Int × Int × Int × Int

def cntF (k : Field) : List (Field × Nat) → Nat
  | [] => 0
  | (k', m) :: r => (if k == k' then m else 0) + cntF k r

/-- Two weight multisets of SU(3) x SU(2) x U(1) are equal. -/
def msEq (A B : List (Field × Nat)) : Bool :=
  A.all (fun x => cntF x.1 A == cntF x.1 B) && B.all (fun x => cntF x.1 A == cntF x.1 B)

/-- The weights of a sum of fields, from the weight systems of A2 and A1. -/
def fieldWeights (D : List Field) : List (Field × Nat) :=
  D.flatMap fun (p, q, n, y) =>
    (algA2.weights [p, q]).flatMap fun (l3, m3, _, _) =>
      (algA1.weights [n]).map fun (l2, m2, _, _) => ((nth l3 0, nth l3 1, nth l2 0, y), m3 * m2)

/-- The branched weights: each weight read by the A2, the A1 and `6Y = (hy . mu) / hd`. -/
def Alg.branch (g : Alg) (e : Emb) (hy : List Int) (hd : Int) (ws : List Wt) : List (Field × Nat) :=
  ws.map fun (l, m, _, _) => ((g.pair l e.a, g.pair l e.b, g.pair l e.c, dot hy l / hd), m)

/-- One generation, `Q, u^c, d^c, L, e^c` with `6Y = 1, -4, 2, -3, 6`. -/
def generation : List Field := [(1, 0, 1, 1), (0, 1, 0, -4), (0, 1, 0, 2), (0, 0, 1, -3), (0, 0, 0, 6)]

/-- The conjugate generation (`3 <-> 3bar`, `Y -> -Y`). -/
def conjGeneration : List Field := [(0, 1, 1, -1), (1, 0, 0, 4), (1, 0, 0, -2), (0, 0, 1, 3), (0, 0, 0, -6)]

def fmem (f : Field) (D : List Field) : Bool := D.any (· == f)

/-- A witness that `c` holds one generation: a regular embedding `e`, a hypercharge
    `6Y = (hy . mu) / hd` on the commutant (zero on the labels of `a`, `b`, `c`) and whole on every
    weight, and a list of fields `D` whose weights are the branched weights and which holds the
    five fields of a generation or of its conjugate. -/
def genWitness (c : Cand) (e : Emb) (hy : List Int) (hd : Int) (D : List Field) : Bool :=
  let ws := c.weights
  c.g.isRegularEmb e && decide (0 < hd) &&
  dot hy (c.g.rootLabels e.a) == 0 && dot hy (c.g.rootLabels e.b) == 0 &&
  dot hy (c.g.rootLabels e.c) == 0 &&
  ws.all (fun w => dot hy w.1 % hd == 0) &&
  msEq (c.g.branch e hy hd ws) (fieldWeights D) &&
  (generation.all (fmem · D) || conjGeneration.all (fmem · D))

/-- `c` holds one generation. -/
def HoldsGeneration (c : Cand) : Prop := ∃ e hy hd D, genWitness c e hy hd D = true

/-! ## The four hold a generation -/

/-- SO(10)'s 16, 16bar (`D5`, spinor nodes) and E6's 27, 27bar. -/
def so10_16 : Cand := ⟨algD5, [0, 0, 0, 0, 1]⟩
def so10_16bar : Cand := ⟨algD5, [0, 0, 0, 1, 0]⟩
def e6_27bar : Cand := ⟨algE6, [0, 0, 0, 0, 0, 1]⟩
def e6_27 : Cand := ⟨algE6, [1, 0, 0, 0, 0, 0]⟩

/-- The embedding read for SO(10): the A2 on nodes 2, 3, the A1 on `alpha_1 + ... + alpha_4`. -/
def embD5 : Emb := ⟨[0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [1, 1, 1, 1, 0]⟩
/-- The embedding read for E6: the A2 on nodes 3, 4, the A1 on `alpha_1 + ... + alpha_4`. -/
def embE6 : Emb := ⟨[0, 0, 1, 0, 0, 0], [0, 0, 0, 1, 0, 0], [1, 1, 1, 1, 0, 0]⟩

/-- 16 = a generation and one singlet with `6Y = 0`. -/
def content16 : List Field := generation ++ [(0, 0, 0, 0)]
def content16bar : List Field := conjGeneration ++ [(0, 0, 0, 0)]
/-- 27 = a generation, the singlet of the 16, and the 10 + 1:
    `(3,1)_-2 + (3bar,1)_2 + (1,2)_3 + (1,2)_-3 + (1,1)_0`. -/
def content27 : List Field :=
  generation ++ [(0, 0, 0, 0), (1, 0, 0, -2), (0, 1, 0, 2), (0, 0, 1, 3), (0, 0, 1, -3), (0, 0, 0, 0)]
def content27bar : List Field :=
  conjGeneration ++ [(0, 0, 0, 0), (0, 1, 0, 2), (1, 0, 0, -2), (0, 0, 1, -3), (0, 0, 1, 3), (0, 0, 0, 0)]

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
set_option maxRecDepth 1000000 in
theorem so10_16_generation : genWitness so10_16 embD5 [3, 1, -1, -3, 0] 1 content16bar = true := by
  decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
set_option maxRecDepth 1000000 in
theorem so10_16bar_generation : genWitness so10_16bar embD5 [3, 1, -1, -3, 0] 1 content16 = true := by
  decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
set_option maxRecDepth 1000000 in
theorem e6_27_generation : genWitness e6_27 embE6 [3, -3, 1, -1, 0, 0] 1 content27 = true := by
  decide +kernel

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 0 in
set_option maxRecDepth 1000000 in
theorem e6_27bar_generation : genWitness e6_27bar embE6 [3, -3, 1, -1, 0, 0] 1 content27bar = true := by
  decide +kernel

set_option maxRecDepth 1000000 in
/-- **Each of the four holds one generation.** -/
theorem four_hold_a_generation :
    HoldsGeneration so10_16 ∧ HoldsGeneration so10_16bar ∧
    HoldsGeneration e6_27 ∧ HoldsGeneration e6_27bar :=
  ⟨⟨_, _, _, _, so10_16_generation⟩, ⟨_, _, _, _, so10_16bar_generation⟩,
   ⟨_, _, _, _, e6_27_generation⟩, ⟨_, _, _, _, e6_27bar_generation⟩⟩

/-! ## Four of 132 -/

/-- **Consistent** (a hit, `group.rs`, `Row::is_hit`): complex, anomaly-free, holding one generation. -/
def Cand.consistent (c : Cand) : Prop :=
  c.complex = true ∧ c.anomalyFree = true ∧ HoldsGeneration c

def algOf : String → Alg
  | "A1" => algA1
  | "A2" => algA2
  | "A3" => algA3
  | "A4" => algA4
  | "A5" => algA5
  | "A6" => algA6
  | "A7" => algA7
  | "A8" => algA8
  | "B2" => algB2
  | "B3" => algB3
  | "B4" => algB4
  | "B5" => algB5
  | "B6" => algB6
  | "B7" => algB7
  | "B8" => algB8
  | "C3" => algC3
  | "C4" => algC4
  | "C5" => algC5
  | "C6" => algC6
  | "C7" => algC7
  | "C8" => algC8
  | "D4" => algD4
  | "D5" => algD5
  | "D6" => algD6
  | "D7" => algD7
  | "D8" => algD8
  | "E6" => algE6
  | "E7" => algE7
  | "F4" => algF4
  | "G2" => algG2
  | _ => algA1

set_option maxRecDepth 1000000 in
theorem candidate_alg : ∀ c ∈ candidates, c.g = algOf c.g.name := by
  intro c hc
  rw [candidates, groups_eq] at hc
  simp only [candidatesOf, List.mem_flatMap, List.mem_map] at hc
  obtain ⟨g, hg, hw, _, rfl⟩ := hc
  have hall : ∀ g ∈ groupsL, g = algOf g.name := by decide +kernel
  exact hall g hg

set_option maxRecDepth 1000000 in
/-- **Of the 132 candidates, exactly four are consistent**: SO(10)'s 16 and 16bar, and E6's 27
    and 27bar (GROUP-1, `conformance/unify/GROUP1_RESULTS.md`). -/
theorem gauge_group_four_of_132 : ∀ c ∈ candidates,
    c.consistent ↔ c ∈ [so10_16, so10_16bar, e6_27, e6_27bar] := by
  intro c hc
  constructor
  · rintro ⟨h1, h2, _⟩
    have hm := (complex_anomaly_free_iff c hc).mp (by simp [h1, h2])
    have halg := candidate_alg c hc
    obtain ⟨g, hw⟩ := c
    simp only at halg hm
    simp only [fourNames, List.mem_cons, Prod.mk.injEq, List.mem_singleton,
      List.not_mem_nil, or_false] at hm
    rcases hm with ⟨hn, rfl⟩ | ⟨hn, rfl⟩ | ⟨hn, rfl⟩ | ⟨hn, rfl⟩ <;>
      rw [hn] at halg <;> subst halg <;> decide +kernel
  · intro hm
    have hfour := four_hold_a_generation
    simp only [List.mem_cons, List.mem_singleton, List.not_mem_nil, or_false] at hm
    have hca : ∀ c ∈ candidates, (c.g.name, c.hw) ∈ fourNames →
        c.complex = true ∧ c.anomalyFree = true := fun c hc h => by
      simpa only [Bool.and_eq_true] using (complex_anomaly_free_iff c hc).mpr h
    rcases hm with rfl | rfl | rfl | rfl
    · exact ⟨(hca _ hc (.head _)).1, (hca _ hc (.head _)).2, hfour.1⟩
    · exact ⟨(hca _ hc (.tail _ (.head _))).1, (hca _ hc (.tail _ (.head _))).2, hfour.2.1⟩
    · exact ⟨(hca _ hc (.tail _ (.tail _ (.tail _ (.head _))))).1,
        (hca _ hc (.tail _ (.tail _ (.tail _ (.head _))))).2, hfour.2.2.1⟩
    · exact ⟨(hca _ hc (.tail _ (.tail _ (.head _)))).1,
        (hca _ hc (.tail _ (.tail _ (.head _)))).2, hfour.2.2.2⟩

end GaugeGroup
