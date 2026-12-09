;; d8_walkw.wat -- SPEC_S1X amendment 8: lane W, the baryo walk's lane. Hand-written against the frozen contract
;; (kernel/SPEC_S1X_AMEND8.md, cc49ef9e; amendment 1 e33ab3b4). Every quantity is computed with the operations, operands and order
;; of the bound sources (two_sector.rs's TauLadder::a_phys, kappa_of_n, interp_cubic, fixed_points; walk.rs's geomspace;
;; frame_join.rs's solve and upper bound), with S4's $a_exp in place of the platform's exp (entry E) and lane C's $sx_ln in place of
;; its ln (entry L). The walk is TS's certified kind-0 leaf $ts_walk_y, called with lane W's own walk slot in TS's header form.
;; The referee is holon-kernel-ref's walkw in kernel mode. No fused multiply-add, no SIMD, no imports, no f64.min or f64.max.
;;
;; The four units (section 3) take the region's base $w; on the kernel $w = $HEADW, on the device the translator maps
;; [$HEADW, $HEADW + slot bytes) to the thread's slot. The exports pass $HEADW.
;;
;; Region (section 4, offsets from $w): header 0x0 (i32 refusals 0, nroots 4, ng 8, imax 12, t 16, grid_ok 20, solve_ok 24,
;; ok[3] 28, m[3] 40, npts 52; f64 p 64, kappa 72, lo 80, hi 88, decays[3] 96, label[3] 120, c 144, y 152, h 160, d 168, eta 176,
;; scale 184, nlo 192, nhi 200, amax 208, kstar 216, nmax 224, net 232, aval 240); WS 0x100 (TS's slot form; OUT0 0x200,
;; OUT1 0x280); ROOTS 0x400 (n, kappa, a_direct, n_direct per root); NETD1 0xC00, NETD2 0xE00; LNK 0x1000, KAP 0x3000,
;; NET1 0x5000, NET2 0x7000, A 0x9000; FSCAN 0xB000; table t at 0x20000 + t 0xC00000 (OM +0, SV +0x400000, H +0x800000).

(global $HEADW i32 (i32.const 0x4B60000))
(global $W_MAXW i32 (i32.const 0x80000))
(global $W_NGMAX i32 (i32.const 1024))
(global $W_NSMAX i32 (i32.const 4096))

;; ---------------------------------------------------------------------------------------------
;; small helpers

(func $w_zero (param $a i32) (param $b i32)
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $a) (local.get $b)))
    (i64.store (local.get $a) (i64.const 0))
    (local.set $a (i32.add (local.get $a) (i32.const 8)))
    (br $l))))

(func $w_fin (param $x f64) (result i32)
  (f64.lt (f64.abs (local.get $x)) (f64.const inf)))

(func $w_tab (param $w i32) (param $t i32) (result i32)
  (i32.add (i32.add (local.get $w) (i32.const 0x20000)) (i32.mul (local.get $t) (i32.const 0xC00000))))

(func $w_arr (param $base i32) (param $i i32) (result f64)
  (f64.load (i32.add (local.get $base) (i32.shl (local.get $i) (i32.const 3)))))

(func $w_set (param $base i32) (param $i i32) (param $v f64)
  (f64.store (i32.add (local.get $base) (i32.shl (local.get $i) (i32.const 3))) (local.get $v)))

;; ---------------------------------------------------------------------------------------------
;; section 2's arithmetic

;; section 2.2: 0.5 ((2 (n2 net2)) - (n1 net1))
(func $w_rich (param $w i32) (param $n1 f64) (param $n2 f64) (result f64)
  (f64.mul (f64.const 0.5)
    (f64.sub (f64.mul (f64.const 2.0) (f64.mul (f64.load offset=136 (local.get $w)) (local.get $n2)))
             (f64.mul (f64.load offset=128 (local.get $w)) (local.get $n1)))))

;; kappa_of_n: ((c y) y) sqrt(n / h)
(func $w_kofn (param $w i32) (param $n f64) (result f64)
  (f64.mul (f64.mul (f64.mul (f64.load offset=144 (local.get $w)) (f64.load offset=152 (local.get $w))) (f64.load offset=152 (local.get $w)))
           (f64.sqrt (f64.div (local.get $n) (f64.load offset=160 (local.get $w))))))

;; n_of_a: ((scale d) / eta) |a|
(func $w_nofa (param $w i32) (param $a f64) (result f64)
  (f64.mul (f64.div (f64.mul (f64.load offset=184 (local.get $w)) (f64.load offset=168 (local.get $w))) (f64.load offset=176 (local.get $w)))
           (f64.abs (local.get $a))))

;; geomspace's i-th point: exp(la + (((lb - la) i) / (n - 1))), with the two ends assigned
(func $w_gi (param $a f64) (param $b f64) (param $la f64) (param $lb f64) (param $n i32) (param $i i32) (result f64)
  (local $v f64)
  (local.set $v (call $a_exp (f64.add (local.get $la)
     (f64.div (f64.mul (f64.sub (local.get $lb) (local.get $la)) (f64.convert_i32_u (local.get $i)))
              (f64.convert_i32_u (i32.sub (local.get $n) (i32.const 1)))))))
  (if (i32.eqz (local.get $i)) (then (local.set $v (local.get $a))))
  (if (i32.eq (local.get $i) (i32.sub (local.get $n) (i32.const 1))) (then (local.set $v (local.get $b))))
  (local.get $v))

;; interp_cubic(LNK, A, t) on the first ng points
(func $w_der (param $w i32) (param $i i32) (param $n i32) (result f64)
  (local $x i32) (local $y i32)
  (local.set $x (i32.add (local.get $w) (i32.const 0x1000)))
  (local.set $y (i32.add (local.get $w) (i32.const 0x9000)))
  (if (i32.eqz (local.get $i))
    (then (return
      (f64.div (f64.sub (f64.add (f64.mul (f64.const -3.0) (call $w_arr (local.get $y) (i32.const 0)))
                                 (f64.mul (f64.const 4.0) (call $w_arr (local.get $y) (i32.const 1))))
                        (call $w_arr (local.get $y) (i32.const 2)))
               (f64.sub (call $w_arr (local.get $x) (i32.const 2)) (call $w_arr (local.get $x) (i32.const 0)))))))
  (if (i32.eq (local.get $i) (i32.sub (local.get $n) (i32.const 1)))
    (then (return
      (f64.div (f64.add (f64.sub (f64.mul (f64.const 3.0) (call $w_arr (local.get $y) (i32.sub (local.get $n) (i32.const 1))))
                                 (f64.mul (f64.const 4.0) (call $w_arr (local.get $y) (i32.sub (local.get $n) (i32.const 2)))))
                        (call $w_arr (local.get $y) (i32.sub (local.get $n) (i32.const 3))))
               (f64.sub (call $w_arr (local.get $x) (i32.sub (local.get $n) (i32.const 1)))
                        (call $w_arr (local.get $x) (i32.sub (local.get $n) (i32.const 3))))))))
  (f64.div (f64.sub (call $w_arr (local.get $y) (i32.add (local.get $i) (i32.const 1))) (call $w_arr (local.get $y) (i32.sub (local.get $i) (i32.const 1))))
           (f64.sub (call $w_arr (local.get $x) (i32.add (local.get $i) (i32.const 1))) (call $w_arr (local.get $x) (i32.sub (local.get $i) (i32.const 1))))))

(func $w_interp (param $w i32) (param $t f64) (result f64)
  (local $n i32) (local $x i32) (local $y i32) (local $lo i32) (local $hi i32) (local $mid i32) (local $j i32)
  (local $h f64) (local $u f64) (local $m0 f64) (local $m1 f64) (local $u2 f64) (local $u3 f64)
  (local.set $n (i32.load offset=8 (local.get $w)))
  (local.set $x (i32.add (local.get $w) (i32.const 0x1000)))
  (local.set $y (i32.add (local.get $w) (i32.const 0x9000)))
  ;; partition_point(|v| v <= t): the number of x[i] <= t (x strictly increasing)
  (local.set $hi (local.get $n))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $lo) (local.get $hi)))
    (local.set $mid (i32.shr_u (i32.add (local.get $lo) (local.get $hi)) (i32.const 1)))
    (if (f64.le (call $w_arr (local.get $x) (local.get $mid)) (local.get $t))
      (then (local.set $lo (i32.add (local.get $mid) (i32.const 1))))
      (else (local.set $hi (local.get $mid))))
    (br $l)))
  ;; clamp(1, n - 1) - 1
  (local.set $j (local.get $lo))
  (if (i32.lt_u (local.get $j) (i32.const 1)) (then (local.set $j (i32.const 1))))
  (if (i32.gt_u (local.get $j) (i32.sub (local.get $n) (i32.const 1))) (then (local.set $j (i32.sub (local.get $n) (i32.const 1)))))
  (local.set $j (i32.sub (local.get $j) (i32.const 1)))
  (local.set $h (f64.sub (call $w_arr (local.get $x) (i32.add (local.get $j) (i32.const 1))) (call $w_arr (local.get $x) (local.get $j))))
  (local.set $u (f64.div (f64.sub (local.get $t) (call $w_arr (local.get $x) (local.get $j))) (local.get $h)))
  (local.set $m0 (f64.mul (call $w_der (local.get $w) (local.get $j) (local.get $n)) (local.get $h)))
  (local.set $m1 (f64.mul (call $w_der (local.get $w) (i32.add (local.get $j) (i32.const 1)) (local.get $n)) (local.get $h)))
  (local.set $u2 (f64.mul (local.get $u) (local.get $u)))
  (local.set $u3 (f64.mul (f64.mul (local.get $u) (local.get $u)) (local.get $u)))
  (f64.add
    (f64.add
      (f64.add
        (f64.mul (f64.add (f64.sub (f64.mul (f64.const 2.0) (local.get $u3)) (f64.mul (f64.const 3.0) (local.get $u2))) (f64.const 1.0))
                 (call $w_arr (local.get $y) (local.get $j)))
        (f64.mul (f64.add (f64.sub (local.get $u3) (f64.mul (f64.const 2.0) (local.get $u2))) (local.get $u)) (local.get $m0)))
      (f64.mul (f64.add (f64.mul (f64.const -2.0) (local.get $u3)) (f64.mul (f64.const 3.0) (local.get $u2)))
               (call $w_arr (local.get $y) (i32.add (local.get $j) (i32.const 1)))))
    (f64.mul (f64.sub (local.get $u3) (local.get $u2)) (local.get $m1))))

;; a_at(kap)
(func $w_aat (param $w i32) (param $kap f64) (result f64)
  (local $t f64) (local $n i32) (local $x i32) (local $y i32)
  (local.set $n (i32.load offset=8 (local.get $w)))
  (local.set $x (i32.add (local.get $w) (i32.const 0x1000)))
  (local.set $y (i32.add (local.get $w) (i32.const 0x9000)))
  (local.set $t (call $sx_ln (local.get $kap)))
  (if (f64.lt (local.get $t) (call $w_arr (local.get $x) (i32.const 0)))
    (then (return (f64.div (f64.mul (call $w_arr (local.get $y) (i32.const 0)) (local.get $kap))
                           (call $a_exp (call $w_arr (local.get $x) (i32.const 0)))))))
  (if (f64.gt (local.get $t) (call $w_arr (local.get $x) (i32.sub (local.get $n) (i32.const 1))))
    (then (return (f64.div (f64.mul (call $w_arr (local.get $y) (i32.sub (local.get $n) (i32.const 1)))
                                    (call $a_exp (call $w_arr (local.get $x) (i32.sub (local.get $n) (i32.const 1)))))
                           (local.get $kap)))))
  (call $w_interp (local.get $w) (local.get $t)))

(func $w_rhs (param $w i32) (param $n f64) (result f64)
  (call $w_nofa (local.get $w) (call $w_aat (local.get $w) (call $w_kofn (local.get $w) (local.get $n)))))

(func $w_f (param $w i32) (param $n f64) (result f64)
  (f64.sub (local.get $n) (call $w_rhs (local.get $w) (local.get $n))))

;; ---------------------------------------------------------------------------------------------
;; section 3: the units

;; unit WALK: two_sector_ticks(table t, p, kappa, ER, RE, true, true) through TS's $ts_walk_y; 1 on a non-finite net
(func $sxw_walk (param $w i32) (result i32)
  (local $t i32) (local $tab i32) (local $ws i32) (local $p f64) (local $l f64) (local $a f64) (local $d f64) (local $net f64)
  (local.set $t (i32.load offset=16 (local.get $w)))
  (local.set $tab (call $w_tab (local.get $w) (local.get $t)))
  (local.set $ws (i32.add (local.get $w) (i32.const 0x100)))
  (local.set $p (f64.load offset=64 (local.get $w)))
  (local.set $d (f64.load offset=96 (i32.add (local.get $w) (i32.shl (local.get $t) (i32.const 3)))))
  (i32.store offset=0 (local.get $ws) (i32.load offset=40 (i32.add (local.get $w) (i32.shl (local.get $t) (i32.const 2)))))
  (i32.store offset=12 (local.get $ws) (i32.const 0))
  (i32.store offset=16 (local.get $ws) (i32.const 1))
  (i32.store offset=20 (local.get $ws) (i32.const 1))
  (f64.store offset=32 (local.get $ws) (local.get $p))
  (f64.store offset=40 (local.get $ws) (f64.load offset=72 (local.get $w)))
  (f64.store offset=56 (local.get $ws) (local.get $d))
  (f64.store offset=64 (local.get $ws) (f64.mul (f64.const 2.0) (f64.sqrt (f64.mul (local.get $p) (f64.sub (f64.const 1.0) (local.get $p))))))
  (f64.store offset=72 (local.get $ws) (f64.sub (f64.mul (f64.const 2.0) (local.get $p)) (f64.const 1.0)))
  (drop (call $ts_walk_y (local.get $ws) (local.get $tab) (i32.add (local.get $tab) (i32.const 0x400000)) (i32.add (local.get $tab) (i32.const 0x800000))
                         (i32.const 2) (i32.add (local.get $ws) (i32.const 0x100))))
  (drop (call $ts_walk_y (local.get $ws) (local.get $tab) (i32.add (local.get $tab) (i32.const 0x400000)) (i32.add (local.get $tab) (i32.const 0x800000))
                         (i32.const 1) (i32.add (local.get $ws) (i32.const 0x180))))
  (local.set $l (f64.load offset=0x140 (local.get $ws)))
  (local.set $a (f64.load offset=0x1C0 (local.get $ws)))
  (local.set $net (f64.div (f64.sub (local.get $l) (local.get $a)) (local.get $d)))
  (f64.store offset=0x168 (local.get $ws) (local.get $net))
  (f64.store offset=0x170 (local.get $ws) (f64.div (f64.add (local.get $l) (local.get $a)) (local.get $d)))
  (if (call $w_fin (local.get $net))
    (then
      (f64.store offset=232 (local.get $w) (local.get $net))
      (return (i32.const 0))))
  (call $ts_out_zero (i32.add (local.get $ws) (i32.const 0x100)))
  (call $ts_out_zero (i32.add (local.get $ws) (i32.const 0x180)))
  (f64.store offset=232 (local.get $w) (f64.const 0.0))
  (i32.const 1))

;; unit GRID: LNK[i] = ln(geomspace(lo, hi, ng)[i]), KAP[i] = exp(LNK[i]); 1 unless LNK is strictly increasing
(func $sxw_lnk (param $w i32) (result i32)
  (local $n i32) (local $i i32) (local $lo f64) (local $hi f64) (local $la f64) (local $lb f64) (local $x i32) (local $k i32)
  (local.set $n (i32.load offset=8 (local.get $w)))
  (local.set $lo (f64.load offset=80 (local.get $w)))
  (local.set $hi (f64.load offset=88 (local.get $w)))
  (local.set $x (i32.add (local.get $w) (i32.const 0x1000)))
  (local.set $k (i32.add (local.get $w) (i32.const 0x3000)))
  (local.set $la (call $sx_ln (local.get $lo)))
  (local.set $lb (call $sx_ln (local.get $hi)))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
    (call $w_set (local.get $x) (local.get $i)
      (call $sx_ln (call $w_gi (local.get $lo) (local.get $hi) (local.get $la) (local.get $lb) (local.get $n) (local.get $i))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l)))
  (local.set $i (i32.const 0))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
    (call $w_set (local.get $k) (local.get $i) (call $a_exp (call $w_arr (local.get $x) (local.get $i))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l)))
  (local.set $i (i32.const 1))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
    (if (i32.eqz (f64.gt (call $w_arr (local.get $x) (local.get $i)) (call $w_arr (local.get $x) (i32.sub (local.get $i) (i32.const 1)))))
      (then (return (i32.const 1))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l)))
  (i32.const 0))

;; A[i] from NET1, NET2 and the labels; 1 unless every A[i] is finite with |A[i]| <= 1e50
(func $sxw_combine (param $w i32) (result i32)
  (local $n i32) (local $i i32) (local $a i32)
  (local.set $n (i32.load offset=8 (local.get $w)))
  (local.set $a (i32.add (local.get $w) (i32.const 0x9000)))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
    (call $w_set (local.get $a) (local.get $i)
      (call $w_rich (local.get $w) (call $w_arr (i32.add (local.get $w) (i32.const 0x5000)) (local.get $i))
                                   (call $w_arr (i32.add (local.get $w) (i32.const 0x7000)) (local.get $i))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l)))
  (local.set $i (i32.const 0))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
    (if (i32.eqz (f64.le (f64.abs (call $w_arr (local.get $a) (local.get $i))) (f64.const 1e50)))
      (then (return (i32.const 1))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l)))
  (i32.const 0))

;; unit SOLVE: A; the upper bound; FSCAN; the roots. 1 on a bad A or a 65th root.
(func $sxw_solve (param $w i32) (result i32)
  (local $n i32) (local $i i32) (local $imax i32) (local $amax f64) (local $v f64) (local $np i32) (local $nlo f64) (local $nhi f64)
  (local $la f64) (local $lb f64) (local $fs i32) (local $a f64) (local $b f64) (local $fa f64) (local $fb f64) (local $mm f64)
  (local $fm f64) (local $it i32) (local $cnt i32) (local $x f64) (local $r i32)
  (if (call $sxw_combine (local.get $w)) (then (return (i32.const 1))))
  ;; section 2.5
  (local.set $n (i32.load offset=8 (local.get $w)))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
    (local.set $v (f64.abs (call $w_arr (i32.add (local.get $w) (i32.const 0x9000)) (local.get $i))))
    (if (f64.gt (local.get $v) (local.get $amax))
      (then (local.set $imax (local.get $i)) (local.set $amax (local.get $v))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l)))
  (i32.store offset=12 (local.get $w) (local.get $imax))
  (f64.store offset=208 (local.get $w) (local.get $amax))
  (f64.store offset=216 (local.get $w) (call $a_exp (call $w_arr (i32.add (local.get $w) (i32.const 0x1000)) (local.get $imax))))
  (f64.store offset=224 (local.get $w) (f64.mul (f64.div (f64.load offset=168 (local.get $w)) (f64.load offset=176 (local.get $w))) (local.get $amax)))
  ;; section 2.4's scan
  (local.set $np (i32.load offset=52 (local.get $w)))
  (local.set $nlo (f64.load offset=192 (local.get $w)))
  (local.set $nhi (f64.load offset=200 (local.get $w)))
  (local.set $la (call $sx_ln (local.get $nlo)))
  (local.set $lb (call $sx_ln (local.get $nhi)))
  (local.set $fs (i32.add (local.get $w) (i32.const 0xB000)))
  (local.set $i (i32.const 0))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $i) (local.get $np)))
    (call $w_set (local.get $fs) (local.get $i)
      (call $w_f (local.get $w) (call $w_gi (local.get $nlo) (local.get $nhi) (local.get $la) (local.get $lb) (local.get $np) (local.get $i))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l)))
  ;; the windows
  (local.set $i (i32.const 0))
  (block $d (loop $l
    (br_if $d (i32.ge_u (i32.add (local.get $i) (i32.const 1)) (local.get $np)))
    (local.set $a (call $w_gi (local.get $nlo) (local.get $nhi) (local.get $la) (local.get $lb) (local.get $np) (local.get $i)))
    (local.set $b (call $w_gi (local.get $nlo) (local.get $nhi) (local.get $la) (local.get $lb) (local.get $np) (i32.add (local.get $i) (i32.const 1))))
    (local.set $fa (call $w_arr (local.get $fs) (local.get $i)))
    (local.set $fb (call $w_arr (local.get $fs) (i32.add (local.get $i) (i32.const 1))))
    (local.set $r (i32.const 0))
    (if (f64.eq (local.get $fa) (f64.const 0.0))
      (then (local.set $x (local.get $a)) (local.set $r (i32.const 1)))
      (else
        (if (f64.lt (f64.mul (local.get $fa) (local.get $fb)) (f64.const 0.0))
          (then
            (local.set $it (i32.const 0))
            (block $bd (loop $bl
              (br_if $bd (i32.ge_u (local.get $it) (i32.const 200)))
              (local.set $mm (f64.sqrt (f64.mul (local.get $a) (local.get $b))))
              (local.set $fm (call $w_f (local.get $w) (local.get $mm)))
              (if (f64.le (f64.mul (local.get $fa) (local.get $fm)) (f64.const 0.0))
                (then (local.set $b (local.get $mm)))
                (else (local.set $a (local.get $mm)) (local.set $fa (local.get $fm))))
              (br_if $bd (f64.lt (f64.abs (f64.sub (f64.div (local.get $b) (local.get $a)) (f64.const 1.0))) (f64.const 1e-12)))
              (local.set $it (i32.add (local.get $it) (i32.const 1)))
              (br $bl)))
            (local.set $x (f64.sqrt (f64.mul (local.get $a) (local.get $b))))
            (local.set $r (i32.const 1))))))
    (if (local.get $r)
      (then
        (if (i32.lt_u (local.get $cnt) (i32.const 64))
          (then
            (f64.store offset=0x400 (i32.add (local.get $w) (i32.shl (local.get $cnt) (i32.const 5))) (local.get $x))
            (f64.store offset=0x408 (i32.add (local.get $w) (i32.shl (local.get $cnt) (i32.const 5))) (call $w_kofn (local.get $w) (local.get $x)))
            (f64.store offset=0x410 (i32.add (local.get $w) (i32.shl (local.get $cnt) (i32.const 5))) (f64.const 0.0))
            (f64.store offset=0x418 (i32.add (local.get $w) (i32.shl (local.get $cnt) (i32.const 5))) (f64.const 0.0))))
        (local.set $cnt (i32.add (local.get $cnt) (i32.const 1)))))
    (if (i32.gt_u (local.get $cnt) (i32.const 64)) (then (return (i32.const 1))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l)))
  (i32.store offset=4 (local.get $w) (local.get $cnt))
  (i32.const 0))

;; unit TAIL: per root, a_direct from NETD1, NETD2 and the labels, and n_direct
(func $sxw_tail (param $w i32) (result i32)
  (local $r i32) (local $ad f64) (local $o i32)
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $r) (i32.load offset=4 (local.get $w))))
    (local.set $o (i32.add (local.get $w) (i32.shl (local.get $r) (i32.const 5))))
    (local.set $ad (call $w_rich (local.get $w) (call $w_arr (i32.add (local.get $w) (i32.const 0xC00)) (local.get $r))
                                                (call $w_arr (i32.add (local.get $w) (i32.const 0xE00)) (local.get $r))))
    (f64.store offset=0x410 (local.get $o) (local.get $ad))
    (f64.store offset=0x418 (local.get $o) (call $w_nofa (local.get $w) (local.get $ad)))
    (local.set $r (i32.add (local.get $r) (i32.const 1)))
    (br $l)))
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; section 5: the exports (region $HEADW)

(func $w_refuse_i (result i32)
  (i32.store offset=0 (global.get $HEADW) (i32.add (i32.load offset=0 (global.get $HEADW)) (i32.const 1)))
  (i32.const 0))
(func $w_refuse_f (result f64)
  (i32.store offset=0 (global.get $HEADW) (i32.add (i32.load offset=0 (global.get $HEADW)) (i32.const 1)))
  (f64.const -inf))

;; set t and kappa, then unit WALK
(func $w_walk_at (param $t i32) (param $kappa f64) (result i32)
  (i32.store offset=16 (global.get $HEADW) (local.get $t))
  (f64.store offset=72 (global.get $HEADW) (local.get $kappa))
  (call $sxw_walk (global.get $HEADW)))

(func (export "sxw_init")
  (call $w_zero (global.get $HEADW) (i32.add (global.get $HEADW) (i32.const 0x13000))))

;; a table entry admitted: not < 0, not > 1e300, finite (OM, H); finite and |x| not > 1e300 (SV)
(func $w_ok_pos (param $x f64) (result i32)
  (i32.and (i32.and (i32.eqz (f64.lt (local.get $x) (f64.const 0.0))) (i32.eqz (f64.gt (local.get $x) (f64.const 1e300))))
           (call $w_fin (local.get $x))))

(func (export "sxw_frames") (param $t i32) (param $m i32) (param $decays f64) (param $label f64) (result i32)
  (local $h i32) (local $ok i32) (local $k i32) (local $tab i32)
  (local.set $h (global.get $HEADW))
  (if (i32.gt_u (local.get $t) (i32.const 2)) (then (return (call $w_refuse_i))))
  (local.set $ok (i32.and
    (i32.and (i32.ge_s (local.get $m) (i32.const 1)) (i32.le_s (local.get $m) (global.get $W_MAXW)))
    (i32.and (i32.and (call $w_fin (local.get $decays)) (f64.gt (local.get $decays) (f64.const 0.0)))
             (i32.and (i32.and (call $w_fin (local.get $label)) (f64.gt (local.get $label) (f64.const 0.0)))
                      (f64.le (local.get $label) (f64.const 1048576.0))))))
  (local.set $tab (call $w_tab (local.get $h) (local.get $t)))
  (if (local.get $ok)
    (then
      (block $d (loop $l
        (br_if $d (i32.ge_u (local.get $k) (local.get $m)))
        (if (i32.eqz (i32.and (i32.and (call $w_ok_pos (call $w_arr (local.get $tab) (local.get $k)))
                                       (call $w_ok_pos (call $w_arr (i32.add (local.get $tab) (i32.const 0x800000)) (local.get $k))))
                              (i32.and (call $w_fin (call $w_arr (i32.add (local.get $tab) (i32.const 0x400000)) (local.get $k)))
                                       (i32.eqz (f64.gt (f64.abs (call $w_arr (i32.add (local.get $tab) (i32.const 0x400000)) (local.get $k))) (f64.const 1e300))))))
          (then (local.set $ok (i32.const 0)) (br $d)))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $l)))))
  (if (i32.eqz (local.get $ok))
    (then
      (i32.store offset=28 (i32.add (local.get $h) (i32.shl (local.get $t) (i32.const 2))) (i32.const 0))
      (return (call $w_refuse_i))))
  (i32.store offset=28 (i32.add (local.get $h) (i32.shl (local.get $t) (i32.const 2))) (i32.const 1))
  (i32.store offset=40 (i32.add (local.get $h) (i32.shl (local.get $t) (i32.const 2))) (local.get $m))
  (f64.store offset=96 (i32.add (local.get $h) (i32.shl (local.get $t) (i32.const 3))) (local.get $decays))
  (f64.store offset=120 (i32.add (local.get $h) (i32.shl (local.get $t) (i32.const 3))) (local.get $label))
  (i32.store offset=20 (local.get $h) (i32.const 0))
  (i32.store offset=24 (local.get $h) (i32.const 0))
  (i32.store offset=4 (local.get $h) (i32.const 0))
  (i32.const 1))

(func $w_okt (param $t i32) (result i32)
  (i32.eq (i32.load offset=28 (i32.add (global.get $HEADW) (i32.shl (local.get $t) (i32.const 2)))) (i32.const 1)))

(func $w_pk_ok (param $p f64) (param $k f64) (result i32)
  (i32.and (i32.and (f64.ge (local.get $p) (f64.const 0.0)) (f64.le (local.get $p) (f64.const 1.0)))
           (i32.and (f64.ge (local.get $k) (f64.const 0.0)) (f64.le (local.get $k) (f64.const 1e300)))))

(func (export "sxw_net") (param $t i32) (param $p f64) (param $kappa f64) (result f64)
  (if (i32.gt_u (local.get $t) (i32.const 2)) (then (return (call $w_refuse_f))))
  (if (i32.eqz (i32.and (call $w_okt (local.get $t)) (call $w_pk_ok (local.get $p) (local.get $kappa)))) (then (return (call $w_refuse_f))))
  (f64.store offset=64 (global.get $HEADW) (local.get $p))
  (if (call $w_walk_at (local.get $t) (local.get $kappa)) (then (return (call $w_refuse_f))))
  (f64.load offset=232 (global.get $HEADW)))

(func (export "sxw_aphys") (param $p f64) (param $kappa f64) (result f64)
  (local $n1 f64) (local $v f64)
  (if (i32.eqz (i32.and (i32.and (call $w_okt (i32.const 1)) (call $w_okt (i32.const 2))) (call $w_pk_ok (local.get $p) (local.get $kappa))))
    (then (return (call $w_refuse_f))))
  (f64.store offset=64 (global.get $HEADW) (local.get $p))
  (if (call $w_walk_at (i32.const 1) (local.get $kappa)) (then (return (call $w_refuse_f))))
  (local.set $n1 (f64.load offset=232 (global.get $HEADW)))
  (if (call $w_walk_at (i32.const 2) (local.get $kappa)) (then (return (call $w_refuse_f))))
  (local.set $v (call $w_rich (global.get $HEADW) (local.get $n1) (f64.load offset=232 (global.get $HEADW))))
  (if (i32.eqz (call $w_fin (local.get $v)))
    (then
      (f64.store offset=240 (global.get $HEADW) (f64.const 0.0))
      (return (call $w_refuse_f))))
  (f64.store offset=240 (global.get $HEADW) (local.get $v))
  (local.get $v))

(func $w_inr (param $x f64) (result i32)
  (i32.and (f64.ge (local.get $x) (f64.const 1e-100)) (f64.le (local.get $x) (f64.const 1e100))))

(func (export "sxw_grid") (param $p f64) (param $ng i32) (param $lo f64) (param $hi f64) (result i32)
  (local $h i32) (local $i i32) (local $k f64)
  (local.set $h (global.get $HEADW))
  (if (i32.eqz (i32.and (i32.and (i32.and (call $w_okt (i32.const 1)) (call $w_okt (i32.const 2)))
                                 (i32.and (f64.ge (local.get $p) (f64.const 0.0)) (f64.le (local.get $p) (f64.const 1.0))))
                        (i32.and (i32.and (i32.ge_s (local.get $ng) (i32.const 4)) (i32.le_s (local.get $ng) (global.get $W_NGMAX)))
                                 (i32.and (i32.and (call $w_inr (local.get $lo)) (call $w_inr (local.get $hi))) (f64.lt (local.get $lo) (local.get $hi))))))
    (then (return (call $w_refuse_i))))
  (f64.store offset=64 (local.get $h) (local.get $p))
  (i32.store offset=8 (local.get $h) (local.get $ng))
  (f64.store offset=80 (local.get $h) (local.get $lo))
  (f64.store offset=88 (local.get $h) (local.get $hi))
  (call $w_zero (i32.add (local.get $h) (i32.const 0x400)) (i32.add (local.get $h) (i32.const 0x1000)))
  (call $w_zero (i32.add (local.get $h) (i32.const 0xB000)) (i32.add (local.get $h) (i32.const 0x13000)))
  (i32.store offset=20 (local.get $h) (i32.const 0))
  (i32.store offset=24 (local.get $h) (i32.const 0))
  (i32.store offset=4 (local.get $h) (i32.const 0))
  (if (call $sxw_lnk (local.get $h)) (then (return (call $w_refuse_i))))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $i) (local.get $ng)))
    (local.set $k (call $w_arr (i32.add (local.get $h) (i32.const 0x3000)) (local.get $i)))
    (if (call $w_walk_at (i32.const 1) (local.get $k)) (then (return (call $w_refuse_i))))
    (call $w_set (i32.add (local.get $h) (i32.const 0x5000)) (local.get $i) (f64.load offset=232 (local.get $h)))
    (if (call $w_walk_at (i32.const 2) (local.get $k)) (then (return (call $w_refuse_i))))
    (call $w_set (i32.add (local.get $h) (i32.const 0x7000)) (local.get $i) (f64.load offset=232 (local.get $h)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l)))
  (if (call $sxw_combine (local.get $h)) (then (return (call $w_refuse_i))))
  (i32.store offset=20 (local.get $h) (i32.const 1))
  (local.get $ng))

(func $w_pos (param $x f64) (result i32)
  (i32.and (f64.gt (local.get $x) (f64.const 0.0)) (f64.le (local.get $x) (f64.const 1e300))))
(func $w_sc (param $x f64) (result i32)
  (i32.and (f64.ge (local.get $x) (f64.const 1e-150)) (f64.le (local.get $x) (f64.const 1e150))))

(func (export "sxw_solve") (param $c f64) (param $y f64) (param $hh f64) (param $d f64) (param $eta f64) (param $scale f64)
                           (param $nlo f64) (param $nhi f64) (param $npts i32) (result i32)
  (local $h i32) (local $ok i32)
  (local.set $h (global.get $HEADW))
  (local.set $ok (i32.and (i32.eq (i32.load offset=20 (local.get $h)) (i32.const 1))
    (i32.and (i32.and (i32.and (call $w_pos (local.get $c)) (call $w_pos (local.get $y))) (i32.and (call $w_pos (local.get $hh)) (call $w_pos (local.get $d))))
             (i32.and (call $w_pos (local.get $eta)) (call $w_pos (local.get $scale))))))
  (local.set $ok (i32.and (local.get $ok)
    (i32.and (f64.le (f64.div (local.get $d) (local.get $eta)) (f64.const 1e50))
             (f64.le (f64.div (f64.mul (local.get $scale) (local.get $d)) (local.get $eta)) (f64.const 1e50)))))
  (local.set $ok (i32.and (local.get $ok)
    (i32.and (i32.and (call $w_sc (local.get $nlo)) (call $w_sc (local.get $nhi)))
             (i32.and (f64.lt (local.get $nlo) (local.get $nhi))
                      (i32.and (i32.ge_s (local.get $npts) (i32.const 2)) (i32.le_s (local.get $npts) (global.get $W_NSMAX)))))))
  (if (local.get $ok)
    (then
      (local.set $ok (i32.and
        (f64.ge (f64.mul (f64.mul (f64.mul (local.get $c) (local.get $y)) (local.get $y)) (f64.sqrt (f64.div (local.get $nlo) (local.get $hh)))) (f64.const 1e-100))
        (f64.le (f64.mul (f64.mul (f64.mul (local.get $c) (local.get $y)) (local.get $y)) (f64.sqrt (f64.div (local.get $nhi) (local.get $hh)))) (f64.const 1e100))))))
  (if (i32.eqz (local.get $ok)) (then (return (call $w_refuse_i))))
  (f64.store offset=144 (local.get $h) (local.get $c))
  (f64.store offset=152 (local.get $h) (local.get $y))
  (f64.store offset=160 (local.get $h) (local.get $hh))
  (f64.store offset=168 (local.get $h) (local.get $d))
  (f64.store offset=176 (local.get $h) (local.get $eta))
  (f64.store offset=184 (local.get $h) (local.get $scale))
  (f64.store offset=192 (local.get $h) (local.get $nlo))
  (f64.store offset=200 (local.get $h) (local.get $nhi))
  (i32.store offset=52 (local.get $h) (local.get $npts))
  (i32.store offset=24 (local.get $h) (i32.const 0))
  (i32.store offset=4 (local.get $h) (i32.const 0))
  (call $w_zero (i32.add (local.get $h) (i32.const 0x400)) (i32.add (local.get $h) (i32.const 0x1000)))
  (if (call $sxw_solve (local.get $h))
    (then
      (i32.store offset=4 (local.get $h) (i32.const 0))
      (i32.store offset=24 (local.get $h) (i32.const 0))
      (call $w_zero (i32.add (local.get $h) (i32.const 0x400)) (i32.add (local.get $h) (i32.const 0x1000)))
      (return (call $w_refuse_i))))
  (i32.store offset=24 (local.get $h) (i32.const 1))
  (i32.load offset=4 (local.get $h)))

(func (export "sxw_direct") (param $p f64) (result i32)
  (local $h i32) (local $r i32) (local $k f64)
  (local.set $h (global.get $HEADW))
  (if (i32.eqz (i32.and (i32.and (i32.eq (i32.load offset=24 (local.get $h)) (i32.const 1))
                                 (i32.and (call $w_okt (i32.const 1)) (call $w_okt (i32.const 2))))
                        (i64.eq (i64.reinterpret_f64 (local.get $p)) (i64.reinterpret_f64 (f64.load offset=64 (local.get $h))))))
    (then (return (call $w_refuse_i))))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $r) (i32.load offset=4 (local.get $h))))
    (local.set $k (f64.load offset=0x408 (i32.add (local.get $h) (i32.shl (local.get $r) (i32.const 5)))))
    (if (call $w_walk_at (i32.const 1) (local.get $k)) (then (return (call $w_refuse_i))))
    (call $w_set (i32.add (local.get $h) (i32.const 0xC00)) (local.get $r) (f64.load offset=232 (local.get $h)))
    (if (call $w_walk_at (i32.const 2) (local.get $k)) (then (return (call $w_refuse_i))))
    (call $w_set (i32.add (local.get $h) (i32.const 0xE00)) (local.get $r) (f64.load offset=232 (local.get $h)))
    (local.set $r (i32.add (local.get $r) (i32.const 1)))
    (br $l)))
  (drop (call $sxw_tail (local.get $h)))
  (i32.load offset=4 (local.get $h)))

(func (export "sxw_rhs") (param $n f64) (result f64)
  (if (i32.eqz (i32.and (i32.eq (i32.load offset=24 (global.get $HEADW)) (i32.const 1))
                        (i32.and (f64.ge (local.get $n) (f64.load offset=192 (global.get $HEADW)))
                                 (f64.le (local.get $n) (f64.load offset=200 (global.get $HEADW))))))
    (then (return (call $w_refuse_f))))
  (call $w_rhs (global.get $HEADW) (local.get $n)))

(func (export "sxw_refusals") (result i32)
  (i32.load offset=0 (global.get $HEADW)))

;; the byte address of: 0 header, 1 WS, 2 ROOTS, 3 NETD1, 4 LNK, 5 KAP, 6 NET1, 7 NET2, 8 A, 9 FSCAN, 10 to 12 table 0 to 2
(func (export "sxw_base") (param $which i32) (result i32)
  (local $o i32)
  (if (i32.gt_u (local.get $which) (i32.const 12)) (then (return (call $w_refuse_i))))
  (if (i32.ge_u (local.get $which) (i32.const 10))
    (then (return (call $w_tab (global.get $HEADW) (i32.sub (local.get $which) (i32.const 10))))))
  (if (i32.eq (local.get $which) (i32.const 0)) (then (local.set $o (i32.const 0x0))))
  (if (i32.eq (local.get $which) (i32.const 1)) (then (local.set $o (i32.const 0x100))))
  (if (i32.eq (local.get $which) (i32.const 2)) (then (local.set $o (i32.const 0x400))))
  (if (i32.eq (local.get $which) (i32.const 3)) (then (local.set $o (i32.const 0xc00))))
  (if (i32.eq (local.get $which) (i32.const 4)) (then (local.set $o (i32.const 0x1000))))
  (if (i32.eq (local.get $which) (i32.const 5)) (then (local.set $o (i32.const 0x3000))))
  (if (i32.eq (local.get $which) (i32.const 6)) (then (local.set $o (i32.const 0x5000))))
  (if (i32.eq (local.get $which) (i32.const 7)) (then (local.set $o (i32.const 0x7000))))
  (if (i32.eq (local.get $which) (i32.const 8)) (then (local.set $o (i32.const 0x9000))))
  (if (i32.eq (local.get $which) (i32.const 9)) (then (local.set $o (i32.const 0xb000))))
  (i32.add (global.get $HEADW) (local.get $o)))
