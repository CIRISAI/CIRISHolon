;; =====================================================================================================
;; 9f_reason5.wat -- tier rsn, the beat as a reasoning process.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A chart of k numbers is walked one byte at a time. In mode 0 the chart is three groups of g numbers and a
;;   frame is five maps, the same five in every frame. At a frame's close the groups turn one place: group 0's
;;   numbers go to group 1, 1's to 2, 2's to 0. Three frames are a beat, fifteen sub-steps, and three turns
;;   bring every group home. In mode 1 the maps are P free ones used in turn, with no turn of the groups: the
;;   control. The read-out turns the chart into one number for each of the 256 bytes.
;;
;; WHY IT EXISTS.
;;   The reasoning tier's process in the water cube's own module (milestone M1, task R3). T1, T3, T4 and T5 of
;;   the brief read it.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung none. Straight line step 2: three frames of five, the axes turned one place a frame.
;;
;; LEAN.
;;   StraightLine.lean, `step2_three_frames_one_beat`: a frame is five steps and three frames are one beat;
;;   $r_step keeps that count in s.
;;
;; SPEC.    briefs/REASON.md part 4.2, R1 to R7.
;; REFEREE. crates/holon-kernel-ref/src/reason.rs, `Reason::r_law`, `r_reset`, `r_step`, `r_set`, `r_logits`,
;;          `r_digest`, `r_why`. Bit for bit after every call.
;;
;; MEMORY IT OWNS (the base is a global of 00_memory.wat). $RSN, 408,640 bytes; f64 unless said:
;;        0 law, 4 k, 8 P, 12 why                             i32
;;       16 t, the bytes taken                                i64
;;       24 mode, 28 g, 32 n, 36 s                            i32   s: 0 to 14 in mode 0, 0 to P - 1 in mode 1
;;       40 refusals                                          i32
;;       64 c[32]                 the chart
;;      320 c0[32]                the chart at reset
;;      576 b[32][32]             b[j][i], map j's offset
;;    8,768 E[256][32]            E[v][i], the row byte v adds
;;   74,304 A[32][32][32]         A[j][i][m], map j's rate
;;  336,448 W[256][32]            W[v][m], the read-out
;;  401,984 w0[256]
;;  404,032 lg[256]               the logits last read
;;  406,080 x[32]                 scratch: the sub-step's new chart
;;  406,336 cwas[32]              scratch: the chart before the call, put back by a refused step
;;  406,592 y[256]                scratch: the read's sums, copied to lg when all 256 are finite
;;   The host writes c0, b, E, A, W and w0, then calls r_law. No byte below $RSN is read or written here.
;;
;; CALLS.     $m_copy and $m_fnv_on of 99_water5.wat; the global $RSN.
;; CALLED BY. none.
;; EXPORTS.   r_law, r_reset, r_step, r_set, r_logits, r_digest, r_why.
;; CERTIFIED. pinsrsn.json, PINSRSN_SHAPE.md, pinsrsn.sha256; gatersn.mjs reads them and plantsrsn.mjs plants its faults here.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   A row of a sub-step is b[j][i], then E[v][i] in the call's first sub-step only, then the products
;;   A[j][i][m] c[m] added one at a time for m = 0 up to k - 1, each product rounded before it is added. The turn
;;   moves bits and does no arithmetic. A refused r_step leaves c, s and t as they were before the call,
;;   and a refused r_logits leaves lg.
;;
;; CONSTANTS.
;;   256 = 32 x 8, the bytes of a chart or of a row; 8192 = 32 x 256, the bytes of one map's rate; 2048 =
;;   256 x 8, the bytes of w0 and of lg; 2^62 = 4611686018427387904, the most bytes a run takes; 0xcbf29ce484222325, the
;;   offset basis of FNV-1a 64.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; small helpers

;; $r_refuse(code) -> i32: a refusal (R7): refusals + 1, why <- code, and 0. Nothing else changes.
;;   code: 1 to 9.
(func $r_refuse (param $code i32) (result i32)
  (i32.store offset=40 (global.get $RSN)
    (i32.add (i32.load offset=40 (global.get $RSN)) (i32.const 1)))  ;; refusals
  (i32.store offset=12 (global.get $RSN) (local.get $code))  ;; why
  (i32.const 0))

;; $r_fin(x) -> i32: 1 iff x is finite: |x| < inf, which a NaN fails.
(func $r_fin (param $x f64) (result i32)
  (f64.lt (f64.abs (local.get $x)) (f64.const inf)))

;; $r_rows_fin(p, rows, n) -> i32: 1 iff the first n numbers of each of the rows are finite, a row being 256
;; bytes. Reads memory only.
;;   p: the first row's address. rows: 1 to 256. n: 1 to 32.
(func $r_rows_fin (param $p i32) (param $rows i32) (param $n i32) (result i32)
  (local $i i32) (local $fin i32)
  (local.set $fin (i32.const 1))
  (block $d
    (loop $l
      (br_if $d (i32.eqz (local.get $rows)))
      (local.set $i (i32.const 0))
      (block $d2
        (loop $l2
          (br_if $d2 (i32.ge_s (local.get $i) (local.get $n)))
          (local.set $fin
            (i32.and (local.get $fin)
              (call $r_fin (f64.load (i32.add (local.get $p) (i32.shl (local.get $i) (i32.const 3)))))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $l2)))
      (local.set $p (i32.add (local.get $p) (i32.const 256)))
      (local.set $rows (i32.sub (local.get $rows) (i32.const 1)))
      (br $l)))
  (local.get $fin))

;; $r_sum(acc, row, k) -> f64: acc, then + row[m] c[m] for m = 0 up to k - 1 in order. Reads row and c.
;;   acc: the start value. row: the address of a row of A or W. k: 1 to 32.
;; Must not break: the order of m, and the product rounded before the sum.
(func $r_sum (param $acc f64) (param $row i32) (param $k i32) (result f64)
  (local $m i32) (local $o i32)
  (block $d
    (loop $l
      (br_if $d (i32.ge_s (local.get $m) (local.get $k)))
      (local.set $o (i32.shl (local.get $m) (i32.const 3)))
      (local.set $acc
        (f64.add (local.get $acc)
          (f64.mul
            (f64.load (i32.add (local.get $row) (local.get $o)))
            (f64.load offset=64 (i32.add (global.get $RSN) (local.get $o))))))  ;; c[m]
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $l)))
  (local.get $acc))

;; $r_start(): c <- c0, all 32 numbers by bits; t <- 0; s <- 0.
(func $r_start
  (call $m_copy
    (i32.add (global.get $RSN) (i32.const 64))
    (i32.add (global.get $RSN) (i32.const 320))
    (i32.const 256))
  (i64.store offset=16 (global.get $RSN) (i64.const 0))  ;; t
  (i32.store offset=36 (global.get $RSN) (i32.const 0)))  ;; s

;; ---------------------------------------------------------------------------------------------
;; the law (R2, R3)

;; r_law(mode, k, P, n) -> i32 (export): the process's shape, over the tables the host has written (R2).
;; Refused, by the first that applies: code 8 unless mode is 0 or 1; code 2 unless 1 <= k <= 32, 1 <= P <= 32
;; and n is 1, 5 or 15, and in mode 0 also P = 5 and k = 3 g; code 4 if a number in the rows and columns that k
;; and P use is not finite. Otherwise the shape is stored, law <- 1, the chart starts at c0, and 1.
;;   mode: 0 the beat, 1 free maps. k: the chart's numbers. P: the maps. n: the sub-steps a byte.
(func $r_law (export "r_law")
  (param $mode i32) (param $k i32) (param $p i32) (param $n i32) (result i32)
  (local $j i32)
  (if (i32.gt_u (local.get $mode) (i32.const 1))
    (then (return (call $r_refuse (i32.const 8)))))
  (if (i32.eqz
        (i32.and
          (i32.and
            (i32.and (i32.ge_s (local.get $k) (i32.const 1)) (i32.le_s (local.get $k) (i32.const 32)))
            (i32.and (i32.ge_s (local.get $p) (i32.const 1)) (i32.le_s (local.get $p) (i32.const 32))))
          (i32.and
            (i32.or
              (i32.or (i32.eq (local.get $n) (i32.const 1)) (i32.eq (local.get $n) (i32.const 5)))
              (i32.eq (local.get $n) (i32.const 15)))
            (i32.or
              (i32.eq (local.get $mode) (i32.const 1))
              (i32.and
                (i32.eq (local.get $p) (i32.const 5))
                (i32.eqz (i32.rem_s (local.get $k) (i32.const 3))))))))
    (then (return (call $r_refuse (i32.const 2)))))
  ;; the tables in use: c0, b, E and W by rows of k; w0 as 8 rows of 32; A one map at a time
  (if (i32.eqz (call $r_rows_fin (i32.add (global.get $RSN) (i32.const 320)) (i32.const 1) (local.get $k)))
    (then (return (call $r_refuse (i32.const 4)))))  ;; c0
  (if (i32.eqz (call $r_rows_fin (i32.add (global.get $RSN) (i32.const 576)) (local.get $p) (local.get $k)))
    (then (return (call $r_refuse (i32.const 4)))))  ;; b
  (if (i32.eqz (call $r_rows_fin (i32.add (global.get $RSN) (i32.const 8768)) (i32.const 256) (local.get $k)))
    (then (return (call $r_refuse (i32.const 4)))))  ;; E
  (block $d
    (loop $l
      (br_if $d (i32.ge_s (local.get $j) (local.get $p)))
      (if (i32.eqz
            (call $r_rows_fin
              (i32.add
                (i32.add (global.get $RSN) (i32.const 74304))
                (i32.mul (local.get $j) (i32.const 8192)))
              (local.get $k) (local.get $k)))
        (then (return (call $r_refuse (i32.const 4)))))  ;; A[j]
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $l)))
  (if (i32.eqz (call $r_rows_fin (i32.add (global.get $RSN) (i32.const 336448)) (i32.const 256) (local.get $k)))
    (then (return (call $r_refuse (i32.const 4)))))  ;; W
  (if (i32.eqz (call $r_rows_fin (i32.add (global.get $RSN) (i32.const 401984)) (i32.const 8) (i32.const 32)))
    (then (return (call $r_refuse (i32.const 4)))))  ;; w0
  (i32.store offset=4 (global.get $RSN) (local.get $k))  ;; k
  (i32.store offset=8 (global.get $RSN) (local.get $p))  ;; P
  (i32.store offset=24 (global.get $RSN) (local.get $mode))  ;; mode
  (i32.store offset=28 (global.get $RSN)
    (select (i32.const 0) (i32.div_s (local.get $k) (i32.const 3)) (local.get $mode)))  ;; g
  (i32.store offset=32 (global.get $RSN) (local.get $n))  ;; n
  (i32.store offset=0 (global.get $RSN) (i32.const 1))  ;; law
  (call $r_start)
  (i32.const 1))

;; r_reset() -> i32 (export): the chart back at c0, t and s at 0, and 1 (R3). Refused with code 1 with no law.
(func $r_reset (export "r_reset") (result i32)
  (if (i32.ne (i32.load offset=0 (global.get $RSN)) (i32.const 1))
    (then (return (call $r_refuse (i32.const 1)))))
  (call $r_start)
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; the step (R4)

;; $r_sub(j, e) -> i32: one sub-step's rows: x[i] = b[j][i], + e[i] when e is not 0, + the sum of A[j][i][m] c[m]
;; for m = 0 up to k - 1, for i = 0 up to k - 1. Returns 1 iff every x[i] is finite. Writes x only.
;;   j: the map. e: the address of the byte's row of E in the call's first sub-step, else 0.
;; Must not break: E is added before the products.
(func $r_sub (param $j i32) (param $e i32) (result i32)
  (local $k i32) (local $i i32) (local $o i32) (local $bp i32) (local $ap i32) (local $fin i32)
  (local $acc f64)
  (local.set $k (i32.load offset=4 (global.get $RSN)))
  (local.set $bp
    (i32.add (i32.add (global.get $RSN) (i32.const 576)) (i32.shl (local.get $j) (i32.const 8))))
  (local.set $ap
    (i32.add (i32.add (global.get $RSN) (i32.const 74304)) (i32.mul (local.get $j) (i32.const 8192))))
  (local.set $fin (i32.const 1))
  (block $d
    (loop $l
      (br_if $d (i32.ge_s (local.get $i) (local.get $k)))
      (local.set $o (i32.shl (local.get $i) (i32.const 3)))
      (local.set $acc (f64.load (i32.add (local.get $bp) (local.get $o))))
      (if (local.get $e)
        (then
          (local.set $acc
            (f64.add (local.get $acc) (f64.load (i32.add (local.get $e) (local.get $o)))))))
      (local.set $acc (call $r_sum (local.get $acc) (local.get $ap) (local.get $k)))
      (local.set $fin (i32.and (local.get $fin) (call $r_fin (local.get $acc))))
      (f64.store offset=406080 (i32.add (global.get $RSN) (local.get $o)) (local.get $acc))  ;; x[i]
      (local.set $ap (i32.add (local.get $ap) (i32.const 256)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (local.get $fin))

;; $r_turn(): THE TURN. c <- x with the groups one place on: group 0 of x to group 1 of c, 1 to 2, 2 to 0, by
;; bits. Reads x and g; writes c[0 .. 3 g - 1].
(func $r_turn
  (local $c i32) (local $x i32) (local $w i32)
  (local.set $c (i32.add (global.get $RSN) (i32.const 64)))
  (local.set $x (i32.add (global.get $RSN) (i32.const 406080)))
  (local.set $w (i32.shl (i32.load offset=28 (global.get $RSN)) (i32.const 3)))  ;; a group's bytes, 8 g
  (call $m_copy (i32.add (local.get $c) (local.get $w)) (local.get $x) (local.get $w))
  (call $m_copy
    (i32.add (local.get $c) (i32.shl (local.get $w) (i32.const 1)))
    (i32.add (local.get $x) (local.get $w))
    (local.get $w))
  (call $m_copy
    (local.get $c)
    (i32.add (local.get $x) (i32.shl (local.get $w) (i32.const 1)))
    (local.get $w)))

;; r_step(v) -> i64 (export): one byte taken: n sub-steps, the byte's row added in the first (R4). Refused by the
;; first that applies: code 1 with no law; 3 unless 0 <= v <= 255; 5 at t = 2^62; 6 when a sub-step gives a
;; number that is not finite. Returns t, or -1 on a refusal.
;; Must not break: s and t are stored at the end, so a refused step has only c to put back.
(func $r_step (export "r_step") (param $v i32) (result i64)
  (local $mode i32) (local $k i32) (local $n i32) (local $per i32) (local $s i32) (local $j i32) (local $q i32)
  (local $e i32) (local $t i64)
  (if (i32.ne (i32.load offset=0 (global.get $RSN)) (i32.const 1))
    (then (drop (call $r_refuse (i32.const 1))) (return (i64.const -1))))
  (if (i32.gt_u (local.get $v) (i32.const 255))
    (then (drop (call $r_refuse (i32.const 3))) (return (i64.const -1))))
  (local.set $t (i64.load offset=16 (global.get $RSN)))
  (if (i64.eq (local.get $t) (i64.const 4611686018427387904))
    (then (drop (call $r_refuse (i32.const 5))) (return (i64.const -1))))
  (local.set $k (i32.load offset=4 (global.get $RSN)))
  (local.set $mode (i32.load offset=24 (global.get $RSN)))
  (local.set $n (i32.load offset=32 (global.get $RSN)))
  (local.set $s (i32.load offset=36 (global.get $RSN)))
  ;; the sub-steps after which the maps come round: a beat's 15, or P
  (local.set $per (select (i32.load offset=8 (global.get $RSN)) (i32.const 15) (local.get $mode)))
  (local.set $e
    (i32.add (i32.add (global.get $RSN) (i32.const 8768)) (i32.shl (local.get $v) (i32.const 8))))
  ;; the chart before the call, kept for a refusal
  (call $m_copy
    (i32.add (global.get $RSN) (i32.const 406336))
    (i32.add (global.get $RSN) (i32.const 64))
    (i32.const 256))
  ;; one pass is one sub-step
  (block $d
    (loop $l
      (br_if $d (i32.ge_s (local.get $q) (local.get $n)))
      (local.set $j
        (i32.rem_u (local.get $s) (select (local.get $per) (i32.const 5) (local.get $mode))))
      (if (i32.eqz
            (call $r_sub (local.get $j)
              (select (i32.const 0) (local.get $e) (local.get $q))))
        (then
          (call $m_copy
            (i32.add (global.get $RSN) (i32.const 64))
            (i32.add (global.get $RSN) (i32.const 406336))
            (i32.const 256))
          (drop (call $r_refuse (i32.const 6)))
          (return (i64.const -1))))
      ;; the frame closes at its fifth map: the groups turn; else the new chart stands as it is
      (if (i32.and (i32.eqz (local.get $mode)) (i32.eq (local.get $j) (i32.const 4)))
        (then (call $r_turn))
        (else
          (call $m_copy
            (i32.add (global.get $RSN) (i32.const 64))
            (i32.add (global.get $RSN) (i32.const 406080))
            (i32.shl (local.get $k) (i32.const 3)))))
      (local.set $s (i32.rem_u (i32.add (local.get $s) (i32.const 1)) (local.get $per)))
      (local.set $q (i32.add (local.get $q) (i32.const 1)))
      (br $l)))
  (local.set $t (i64.add (local.get $t) (i64.const 1)))
  (i32.store offset=36 (global.get $RSN) (local.get $s))  ;; s
  (i64.store offset=16 (global.get $RSN) (local.get $t))  ;; t
  (local.get $t))

;; ---------------------------------------------------------------------------------------------
;; the hand-over and the reads (R5, R6, R7)

;; r_set(i, x) -> i32 (export): c[i] <- x, and 1: the frame's hand-over (R5). Refused with code 1 with no law,
;; 7 unless 0 <= i < k and x is finite.
(func $r_set (export "r_set") (param $i i32) (param $x f64) (result i32)
  (if (i32.ne (i32.load offset=0 (global.get $RSN)) (i32.const 1))
    (then (return (call $r_refuse (i32.const 1)))))
  (if (i32.eqz
        (i32.and
          (i32.lt_u (local.get $i) (i32.load offset=4 (global.get $RSN)))
          (call $r_fin (local.get $x))))
    (then (return (call $r_refuse (i32.const 7)))))
  (f64.store offset=64 (i32.add (global.get $RSN) (i32.shl (local.get $i) (i32.const 3))) (local.get $x))
  (i32.const 1))

;; r_logits() -> i32 (export): THE READ. lg[v] = w0[v] + the sum of W[v][m] c[m] for m = 0 up to k - 1, for v = 0
;; to 255, and 256 (R6). Refused with code 1 with no law, 9 when one of the 256 sums is not finite.
;; Must not break: the sums go to y, the scratch after cwas, and lg takes them only when all are finite, so a
;; refused read leaves lg as it was.
(func $r_logits (export "r_logits") (result i32)
  (local $k i32) (local $o i32) (local $row i32) (local $fin i32) (local $acc f64)
  (if (i32.ne (i32.load offset=0 (global.get $RSN)) (i32.const 1))
    (then (return (call $r_refuse (i32.const 1)))))
  (local.set $k (i32.load offset=4 (global.get $RSN)))
  (local.set $row (i32.add (global.get $RSN) (i32.const 336448)))
  (local.set $fin (i32.const 1))
  (block $d
    (loop $l
      (br_if $d (i32.ge_s (local.get $o) (i32.const 2048)))
      (local.set $acc
        (call $r_sum
          (f64.load offset=401984 (i32.add (global.get $RSN) (local.get $o)))
          (local.get $row) (local.get $k)))
      (local.set $fin (i32.and (local.get $fin) (call $r_fin (local.get $acc))))
      (f64.store offset=406592 (i32.add (global.get $RSN) (local.get $o)) (local.get $acc))  ;; y[v]
      (local.set $row (i32.add (local.get $row) (i32.const 256)))
      (local.set $o (i32.add (local.get $o) (i32.const 8)))
      (br $l)))
  (if (i32.eqz (local.get $fin))
    (then (return (call $r_refuse (i32.const 9)))))
  (call $m_copy
    (i32.add (global.get $RSN) (i32.const 404032))
    (i32.add (global.get $RSN) (i32.const 406592))
    (i32.const 2048))  ;; lg
  (i32.const 256))

;; r_digest() -> i64 (export): FNV-1a 64 over the 8 bytes of t, the 4 of s and the 8 of each of c[0 .. k - 1], in
;; that order (R7). With no law k is 0 and the chart adds nothing. Reads memory only.
(func $r_digest (export "r_digest") (result i64)
  (call $m_fnv_on
    (call $m_fnv_on
      (call $m_fnv_on (i64.const 0xcbf29ce484222325) (i32.add (global.get $RSN) (i32.const 16)) (i32.const 8))
      (i32.add (global.get $RSN) (i32.const 36)) (i32.const 4))
    (i32.add (global.get $RSN) (i32.const 64))
    (i32.shl (i32.load offset=4 (global.get $RSN)) (i32.const 3))))

;; r_why() -> i32 (export): the last refusal's code, 0 with none (R7).
(func $r_why (export "r_why") (result i32)
  (i32.load offset=12 (global.get $RSN)))
