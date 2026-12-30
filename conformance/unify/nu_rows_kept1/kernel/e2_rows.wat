;; e2_rows.wat -- NU-ROWS-KEPT-1 (conformance/unify/NU_ROWS_KEPT1_STAKE.md, frozen 701450b7d), line S: the engine's reader at every
;; site. One fragment on a page of its own (page 525, the first past KEPT-READ-1's fork; build.sh raises the memory from 525
;; pages to 526), appended to that fork's text. Nothing above it changes.
;;
;; nrk_rows(c, sn, n0, n1, n2): on each branch, sign +1 and then sign -1, v <- START; for h = 0 .. 14: v <- HOP_h v, then
;;   v <- V v, V = c 1 - sign i sn S, S = pauli_dot(n). Then OUT <- <W_- psi | W_+ psi> = conj(m_0) p_0 + conj(m_1) p_1,
;;   p the +1 branch's end and m the -1 branch's. The record is R = -OUT.im (the host's one sign).
;;   V[s][t]: re = (s == t ? c : 0.0) + (sign sn) Sim[s][t], im = -((sign sn) Sre[s][t]), as e1_kept.wat's $k_g has c - 1.0.
;;   A matrix on a vector is $r_ent on each row: x y + z w, the two products and then the sum.
;; It returns 1, or refuses (0, the count raised, OUT cleared) where any number handed in is not finite.
;; The referee: holon-kernel-ref's nrk1ref, the same operations in the same order.
;;
;; Header (offsets from $HEADN): refusals 4 (i32); the axis n0 40, n1 48, n2 56 (f64, where $r_sn reads it); START 0x100 (2 complex);
;; OUT 0x140 (1 complex); ENDP 0x180, ENDM 0x1C0 (2 complex each); HOPS 0x1000 (15 x 8 f64: m00 re im, m01 re im, m10 re im,
;; m11 re im, as BQ holds them). A complex is (re, im), 16 bytes.

(global $HEADN i32 (i32.const 0x20D0000))

;; every f64 in [p, e) finite
(func $n_fin (param $p i32) (param $e i32) (result i32)
  (loop $l
    (if (i32.eqz (call $r_fin (f64.load (local.get $p)))) (then (return (i32.const 0))))
    (local.set $p (i32.add (local.get $p) (i32.const 8)))
    (br_if $l (i32.lt_u (local.get $p) (local.get $e))))
  (i32.const 1))

;; one branch: the fifteen hops, the turn after each; the end's two amplitudes
(func $n_branch (param $s i32) (param $sign i32) (param $c f64) (param $sn f64) (result f64 f64 f64 f64)
  (local $h i32) (local $p i32) (local $sg f64)
  (local $a0 f64) (local $a1 f64) (local $a2 f64) (local $a3 f64) (local $a4 f64) (local $a5 f64) (local $a6 f64) (local $a7 f64)
  (local $g0 f64) (local $g1 f64) (local $g2 f64) (local $g3 f64) (local $g4 f64) (local $g5 f64) (local $g6 f64) (local $g7 f64)
  (local $x0r f64) (local $x0i f64) (local $x1r f64) (local $x1i f64) (local $yr f64) (local $yi f64) (local $zr f64) (local $zi f64)
  (local.set $sg (f64.mul (f64.convert_i32_s (local.get $sign)) (local.get $sn)))
  (call $r_sn (local.get $s))
  (local.set $a7) (local.set $a6) (local.set $a5) (local.set $a4) (local.set $a3) (local.set $a2) (local.set $a1) (local.set $a0)
  (local.set $g0 (f64.add (local.get $c) (f64.mul (local.get $sg) (local.get $a1))))
  (local.set $g1 (f64.neg (f64.mul (local.get $sg) (local.get $a0))))
  (local.set $g2 (f64.add (f64.const 0.0) (f64.mul (local.get $sg) (local.get $a3))))
  (local.set $g3 (f64.neg (f64.mul (local.get $sg) (local.get $a2))))
  (local.set $g4 (f64.add (f64.const 0.0) (f64.mul (local.get $sg) (local.get $a5))))
  (local.set $g5 (f64.neg (f64.mul (local.get $sg) (local.get $a4))))
  (local.set $g6 (f64.add (local.get $c) (f64.mul (local.get $sg) (local.get $a7))))
  (local.set $g7 (f64.neg (f64.mul (local.get $sg) (local.get $a6))))
  (local.set $x0r (f64.load offset=0x100 (local.get $s))) (local.set $x0i (f64.load offset=0x108 (local.get $s)))
  (local.set $x1r (f64.load offset=0x110 (local.get $s))) (local.set $x1i (f64.load offset=0x118 (local.get $s)))
  (loop $l
    ;; the hop
    (local.set $p (i32.add (i32.add (local.get $s) (i32.const 0x1000)) (i32.shl (local.get $h) (i32.const 6))))
    (call $r_ent (f64.load offset=0 (local.get $p)) (f64.load offset=8 (local.get $p)) (local.get $x0r) (local.get $x0i)
                 (f64.load offset=16 (local.get $p)) (f64.load offset=24 (local.get $p)) (local.get $x1r) (local.get $x1i))
    (local.set $yi) (local.set $yr)
    (call $r_ent (f64.load offset=32 (local.get $p)) (f64.load offset=40 (local.get $p)) (local.get $x0r) (local.get $x0i)
                 (f64.load offset=48 (local.get $p)) (f64.load offset=56 (local.get $p)) (local.get $x1r) (local.get $x1i))
    (local.set $zi) (local.set $zr)
    (local.set $x0r (local.get $yr)) (local.set $x0i (local.get $yi)) (local.set $x1r (local.get $zr)) (local.set $x1i (local.get $zi))
    ;; the turn, at every hop
    (call $r_ent (local.get $g0) (local.get $g1) (local.get $x0r) (local.get $x0i) (local.get $g2) (local.get $g3) (local.get $x1r) (local.get $x1i))
    (local.set $yi) (local.set $yr)
    (call $r_ent (local.get $g4) (local.get $g5) (local.get $x0r) (local.get $x0i) (local.get $g6) (local.get $g7) (local.get $x1r) (local.get $x1i))
    (local.set $zi) (local.set $zr)
    (local.set $x0r (local.get $yr)) (local.set $x0i (local.get $yi)) (local.set $x1r (local.get $zr)) (local.set $x1i (local.get $zi))
    ;; the turn is done
    (local.set $h (i32.add (local.get $h) (i32.const 1)))
    (br_if $l (i32.lt_s (local.get $h) (i32.const 15))))
  (local.get $x0r) (local.get $x0i) (local.get $x1r) (local.get $x1i))

(func $n_store2 (param $a f64) (param $b f64) (param $c f64) (param $d f64) (param $p i32)
  (f64.store offset=0 (local.get $p) (local.get $a)) (f64.store offset=8 (local.get $p) (local.get $b))
  (f64.store offset=16 (local.get $p) (local.get $c)) (f64.store offset=24 (local.get $p) (local.get $d)))

(func $nrk_rows_s (param $s i32) (param $c f64) (param $sn f64) (param $n0 f64) (param $n1 f64) (param $n2 f64) (result i32)
  (local $p i32) (local $m i32) (local $re f64) (local $im f64)
  (f64.store offset=0x140 (local.get $s) (f64.const 0.0)) (f64.store offset=0x148 (local.get $s) (f64.const 0.0))
  (if (i32.eqz (i32.and (i32.and (call $r_fin (local.get $c)) (call $r_fin (local.get $sn)))
                        (i32.and (call $r_fin (local.get $n0)) (i32.and (call $r_fin (local.get $n1)) (call $r_fin (local.get $n2))))))
    (then (return (call $r_refuse (local.get $s)))))
  (if (i32.eqz (i32.and (call $n_fin (i32.add (local.get $s) (i32.const 0x100)) (i32.add (local.get $s) (i32.const 0x120)))
                        (call $n_fin (i32.add (local.get $s) (i32.const 0x1000)) (i32.add (local.get $s) (i32.const 0x13C0)))))
    (then (return (call $r_refuse (local.get $s)))))
  (f64.store offset=40 (local.get $s) (local.get $n0)) (f64.store offset=48 (local.get $s) (local.get $n1)) (f64.store offset=56 (local.get $s) (local.get $n2))
  (local.set $p (i32.add (local.get $s) (i32.const 0x180))) (local.set $m (i32.add (local.get $s) (i32.const 0x1C0)))
  (call $n_store2 (call $n_branch (local.get $s) (i32.const 1) (local.get $c) (local.get $sn)) (local.get $p))
  (call $n_store2 (call $n_branch (local.get $s) (i32.const -1) (local.get $c) (local.get $sn)) (local.get $m))
  (call $r_ent (f64.load offset=0 (local.get $m)) (f64.neg (f64.load offset=8 (local.get $m))) (f64.load offset=0 (local.get $p)) (f64.load offset=8 (local.get $p))
               (f64.load offset=16 (local.get $m)) (f64.neg (f64.load offset=24 (local.get $m))) (f64.load offset=16 (local.get $p)) (f64.load offset=24 (local.get $p)))
  (local.set $im) (local.set $re)
  (f64.store offset=0x140 (local.get $s) (local.get $re)) (f64.store offset=0x148 (local.get $s) (local.get $im))
  (i32.const 1))

(func (export "nrk_rows") (param $c f64) (param $sn f64) (param $n0 f64) (param $n1 f64) (param $n2 f64) (result i32)
  (call $nrk_rows_s (global.get $HEADN) (local.get $c) (local.get $sn) (local.get $n0) (local.get $n1) (local.get $n2)))
