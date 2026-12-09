;; 86_barrington3.wat -- Tier B3 hand-written WebAssembly kernel for BARRINGTON-3.
;; Stake: conformance/omega/BARRINGTON3_STAKE.md (FROZEN b890ec69).
;; Regime: core f64/i32/i64 only, zero imports, no SIMD/bulk-memory/threads/reference-types.
;; Bit-for-bit referee: engine/crates/holon-closure/src/barrington3_ref.rs.
(module

(memory (export "memory") 112 112)

;; ---- Memory layout ----
;; Cyc<8> = 64 bytes (8 x i64 LE, omega = exp(i pi / 8), omega^8 = -1)
;; Sv8    = e:i32 @0, pad:i32(0) @4, amps[0..dim-1] @8 (64 bytes each)
;; Mx<8>  = e:i32 @0, pad:i32(0) @4, m[0..3] @8 (4 x 64 = 256 B; stride 0x120 = 288 B)
;; Mx4<8> = e:i32 @0, pad:i32(0) @4, m[0..15] @8 (16 x 64 = 1024 B)
(global $CYC_T0    i32 (i32.const 0x00100))
(global $CYC_T1    i32 (i32.const 0x00180))
(global $CYC_T2    i32 (i32.const 0x00200))
(global $CYC_T3    i32 (i32.const 0x00280))
(global $CYC_T4    i32 (i32.const 0x00300))
(global $CYC_T5    i32 (i32.const 0x00380))
(global $CYC_T6    i32 (i32.const 0x00400))
(global $CYC_T7    i32 (i32.const 0x00480))

(global $GATE_TBL  i32 (i32.const 0x01000)) ;; 12 Mx<8>, stride 0x120
(global $SC_T0     i32 (i32.const 0x02000))
(global $SC_T1     i32 (i32.const 0x02080))
(global $SC_T2     i32 (i32.const 0x02100))
(global $SC_T3     i32 (i32.const 0x02180))
(global $MX4_OUT0  i32 (i32.const 0x02400))
(global $MX4_OUT1  i32 (i32.const 0x02900))
(global $MX4F_OUT  i32 (i32.const 0x03000)) ;; 256 bytes (32 x f64)
(global $S1F_CUR   i32 (i32.const 0x04000)) ;; 1024 x 16 = 0x4000
(global $S1F_SCR   i32 (i32.const 0x08000)) ;; 1024 x 16 = 0x4000

(global $S3_RAIL   i32 (i32.const 0x10000)) ;; 3 x 18 bytes
(global $S3_BRIDGE i32 (i32.const 0x10040)) ;; 18 bytes
(global $CZ_COLS0  i32 (i32.const 0x11000)) ;; 4 x (8 + 4*64 = 264 -> stride 0x120)
(global $CZ_COLS1  i32 (i32.const 0x11500))

(global $SV_CUR    i32 (i32.const 0x100000)) ;; up to 46,656 amps (0x2D9008 B)
(global $SV_SCR    i32 (i32.const 0x400000)) ;; up to 46,656 amps (0x2D9008 B)
(global $SV_TMP    i32 (i32.const 0x6F0000)) ;; up to 64 amps (0x1008 B)

(global $PI_4      f64 (f64.const 0.7853981633974483))
(global $PI_2      f64 (f64.const 1.5707963267948966))

;; Static S3 rail coupler table (0=I, 1=h_w, 2=x, 3=xi, 4=a), 3 x 18 bytes
(data (i32.const 0x10000)
  "\00\00\00\00\00\00\00\00\00\00\00\00\02\00\00\00\00\00"
  "\00\00\00\00\00\00\00\00\00\00\02\01\01\03\01\01\00\00"
  "\00\01\03\01\01\02\01\01\03\01\01\02\01\04\00\00\00\00")
;; Static S3 crossing-bridge table (0=none, 1=(A1,B), 2=(A0,B), 3=(A0,A1)), 18 bytes
(data (i32.const 0x10040)
  "\01\00\00\02\00\00\01\00\00\02\00\03\00\00\03\00\00\00")

;; ============================================================================
;; Checked i64 arithmetic (G3, P-G3)
;; ============================================================================

(func $chk_add (export "b3_checked_add") (param $a i64) (param $b i64) (result i64)
  (local $s i64)
  (local.set $s (i64.add (local.get $a) (local.get $b)))
  (if (i64.lt_s (i64.and (i64.xor (local.get $a) (local.get $s))
                         (i64.xor (local.get $b) (local.get $s)))
                (i64.const 0))
    (then (unreachable)))
  (local.get $s))

(func $chk_sub (param $a i64) (param $b i64) (result i64)
  (local $d i64)
  (local.set $d (i64.sub (local.get $a) (local.get $b)))
  (if (i64.lt_s (i64.and (i64.xor (local.get $a) (local.get $b))
                         (i64.xor (local.get $a) (local.get $d)))
                (i64.const 0))
    (then (unreachable)))
  (local.get $d))

(func $chk_neg (param $a i64) (result i64)
  (call $chk_sub (i64.const 0) (local.get $a)))

(func $chk_mul (export "b3_checked_mul") (param $a i64) (param $b i64) (result i64)
  (local $p i64)
  (if (i64.eqz (local.get $a)) (then (return (i64.const 0))))
  (if (i32.and (i64.eq (local.get $a) (i64.const -1))
               (i64.eq (local.get $b) (i64.const -9223372036854775808)))
    (then (unreachable)))
  (local.set $p (i64.mul (local.get $a) (local.get $b)))
  (if (i64.ne (i64.div_s (local.get $p) (local.get $a)) (local.get $b))
    (then (unreachable)))
  (local.get $p))

;; ============================================================================
;; FNV-1a 64 digest helpers (G0)
;; ============================================================================

(func $fnv_feed (param $h i64) (param $ptr i32) (param $len i32) (result i64)
  (local $i i32)
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (local.get $len)))
      (local.set $h
        (i64.mul
          (i64.xor (local.get $h) (i64.load8_u (i32.add (local.get $ptr) (local.get $i))))
          (i64.const 0x100000001b3)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next)))
  (local.get $h))

(func $fnv_bytes (export "b3_digest") (param $ptr i32) (param $len i32) (result i64)
  (call $fnv_feed (i64.const 0xcbf29ce484222325) (local.get $ptr) (local.get $len)))

(func $fnv_feed_u64 (param $h i64) (param $v i64) (result i64)
  (local $i i32)
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (i32.const 8)))
      (local.set $h
        (i64.mul
          (i64.xor (local.get $h) (i64.and (local.get $v) (i64.const 0xff)))
          (i64.const 0x100000001b3)))
      (local.set $v (i64.shr_u (local.get $v) (i64.const 8)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next)))
  (local.get $h))

;; ============================================================================
;; Cyc<8> primitives (64 bytes = 8 x i64 LE; omega^8 = -1)
;; ============================================================================

(func $cyc_zero (param $dst i32)
  (i64.store offset=0  (local.get $dst) (i64.const 0))
  (i64.store offset=8  (local.get $dst) (i64.const 0))
  (i64.store offset=16 (local.get $dst) (i64.const 0))
  (i64.store offset=24 (local.get $dst) (i64.const 0))
  (i64.store offset=32 (local.get $dst) (i64.const 0))
  (i64.store offset=40 (local.get $dst) (i64.const 0))
  (i64.store offset=48 (local.get $dst) (i64.const 0))
  (i64.store offset=56 (local.get $dst) (i64.const 0)))

(func $cyc_copy (param $dst i32) (param $src i32)
  (i64.store offset=0  (local.get $dst) (i64.load offset=0  (local.get $src)))
  (i64.store offset=8  (local.get $dst) (i64.load offset=8  (local.get $src)))
  (i64.store offset=16 (local.get $dst) (i64.load offset=16 (local.get $src)))
  (i64.store offset=24 (local.get $dst) (i64.load offset=24 (local.get $src)))
  (i64.store offset=32 (local.get $dst) (i64.load offset=32 (local.get $src)))
  (i64.store offset=40 (local.get $dst) (i64.load offset=40 (local.get $src)))
  (i64.store offset=48 (local.get $dst) (i64.load offset=48 (local.get $src)))
  (i64.store offset=56 (local.get $dst) (i64.load offset=56 (local.get $src))))

(func $cyc_is_zero (param $p i32) (result i32)
  (i64.eqz
    (i64.or (i64.or (i64.or (i64.load offset=0 (local.get $p))  (i64.load offset=8 (local.get $p)))
                    (i64.or (i64.load offset=16 (local.get $p)) (i64.load offset=24 (local.get $p))))
            (i64.or (i64.or (i64.load offset=32 (local.get $p)) (i64.load offset=40 (local.get $p)))
                    (i64.or (i64.load offset=48 (local.get $p)) (i64.load offset=56 (local.get $p)))))))

(func $cyc_pow (param $dst i32) (param $j i32)
  (local $m i32)
  (call $cyc_zero (local.get $dst))
  (local.set $m (i32.and (local.get $j) (i32.const 15)))
  (if (i32.lt_u (local.get $m) (i32.const 8))
    (then (i64.store (i32.add (local.get $dst) (i32.shl (local.get $m) (i32.const 3))) (i64.const 1)))
    (else (i64.store (i32.add (local.get $dst) (i32.shl (i32.sub (local.get $m) (i32.const 8)) (i32.const 3))) (i64.const -1)))))

(func $cyc_add (param $dst i32) (param $a i32) (param $b i32)
  (local $j i32) (local $o i32)
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (i32.const 8)))
      (local.set $o (i32.shl (local.get $j) (i32.const 3)))
      (i64.store (i32.add (local.get $dst) (local.get $o))
        (call $chk_add (i64.load (i32.add (local.get $a) (local.get $o)))
                       (i64.load (i32.add (local.get $b) (local.get $o)))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next))))

(func $cyc_neg (param $dst i32) (param $a i32)
  (local $j i32) (local $o i32)
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (i32.const 8)))
      (local.set $o (i32.shl (local.get $j) (i32.const 3)))
      (i64.store (i32.add (local.get $dst) (local.get $o))
        (call $chk_neg (i64.load (i32.add (local.get $a) (local.get $o)))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next))))

(func $cyc_scale (param $dst i32) (param $a i32) (param $k i64)
  (local $j i32) (local $o i32)
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (i32.const 8)))
      (local.set $o (i32.shl (local.get $j) (i32.const 3)))
      (i64.store (i32.add (local.get $dst) (local.get $o))
        (call $chk_mul (i64.load (i32.add (local.get $a) (local.get $o))) (local.get $k)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next))))

(func $cyc_conj (param $dst i32) (param $a i32)
  (local $j i32) (local $tmp i64)
  ;; writes to CYC_T7 first so dst == a is safe
  (i64.store offset=0 (global.get $CYC_T7) (i64.load offset=0 (local.get $a)))
  (local.set $j (i32.const 1))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (i32.const 8)))
      (i64.store (i32.add (global.get $CYC_T7) (i32.shl (i32.sub (i32.const 8) (local.get $j)) (i32.const 3)))
        (call $chk_neg (i64.load (i32.add (local.get $a) (i32.shl (local.get $j) (i32.const 3))))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next)))
  (call $cyc_copy (local.get $dst) (global.get $CYC_T7)))

;; Cyc<8> multiplication into dst (safe if dst aliases a or b via CYC_T6)
(func $cyc_mul (param $dst i32) (param $a i32) (param $b i32)
  (local $i i32) (local $j i32) (local $k i32) (local $ai i64) (local $bj i64) (local $p i64) (local $off i32)
  (call $cyc_zero (global.get $CYC_T6))
  (block $di
    (loop $li
      (br_if $di (i32.ge_u (local.get $i) (i32.const 8)))
      (local.set $ai (i64.load (i32.add (local.get $a) (i32.shl (local.get $i) (i32.const 3)))))
      (if (i64.ne (local.get $ai) (i64.const 0))
        (then
          (local.set $j (i32.const 0))
          (block $dj
            (loop $lj
              (br_if $dj (i32.ge_u (local.get $j) (i32.const 8)))
              (local.set $bj (i64.load (i32.add (local.get $b) (i32.shl (local.get $j) (i32.const 3)))))
              (if (i64.ne (local.get $bj) (i64.const 0))
                (then
                  (local.set $p (call $chk_mul (local.get $ai) (local.get $bj)))
                  (local.set $k (i32.add (local.get $i) (local.get $j)))
                  (if (i32.lt_u (local.get $k) (i32.const 8))
                    (then
                      (local.set $off (i32.add (global.get $CYC_T6) (i32.shl (local.get $k) (i32.const 3))))
                      (i64.store (local.get $off) (call $chk_add (i64.load (local.get $off)) (local.get $p))))
                    (else
                      (local.set $off (i32.add (global.get $CYC_T6) (i32.shl (i32.sub (local.get $k) (i32.const 8)) (i32.const 3))))
                      (i64.store (local.get $off) (call $chk_sub (i64.load (local.get $off)) (local.get $p)))))))
              (local.set $j (i32.add (local.get $j) (i32.const 1)))
              (br $lj)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $li)))
  (call $cyc_copy (local.get $dst) (global.get $CYC_T6)))

;; Multiply Cyc<8> by omega^exp (fast rotation+sign, safe if dst == a via CYC_T6)
(func $cyc_mul_pow (param $dst i32) (param $a i32) (param $exp i32)
  (call $cyc_pow (global.get $CYC_T5) (local.get $exp))
  (call $cyc_mul (local.get $dst) (local.get $a) (global.get $CYC_T5)))

;; ============================================================================
;; Sv8 helpers (reduce, zero, copy, basis, apply_1q_bit)
;; ============================================================================

(func $sv_zero (param $base i32) (param $dim i32)
  (local $p i32) (local $end i32)
  (i32.store offset=0 (local.get $base) (i32.const 0))
  (i32.store offset=4 (local.get $base) (i32.const 0))
  (local.set $p (i32.add (local.get $base) (i32.const 8)))
  (local.set $end (i32.add (local.get $p) (i32.shl (local.get $dim) (i32.const 6))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (i64.store (local.get $p) (i64.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 8)))
      (br $l))))

(func $sv_copy (param $dst i32) (param $src i32) (param $dim i32)
  (local $p i32) (local $len i32)
  (local.set $len (i32.add (i32.const 8) (i32.shl (local.get $dim) (i32.const 6))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $len)))
      (i64.store (i32.add (local.get $dst) (local.get $p))
                 (i64.load (i32.add (local.get $src) (local.get $p))))
      (local.set $p (i32.add (local.get $p) (i32.const 8)))
      (br $l))))

(func $sv_basis (param $base i32) (param $dim i32) (param $idx i32)
  (call $sv_zero (local.get $base) (local.get $dim))
  (i64.store (i32.add (i32.add (local.get $base) (i32.const 8)) (i32.shl (local.get $idx) (i32.const 6))) (i64.const 1)))

(func $sv_reduce (param $base i32) (param $dim i32)
  (local $e i32) (local $p i32) (local $end i32) (local $odd i64)
  (local.set $e (i32.load offset=0 (local.get $base)))
  (local.set $end (i32.add (i32.add (local.get $base) (i32.const 8)) (i32.shl (local.get $dim) (i32.const 6))))
  (block $done
    (loop $again
      (br_if $done (i32.eqz (local.get $e)))
      (local.set $odd (i64.const 0))
      (local.set $p (i32.add (local.get $base) (i32.const 8)))
      (block $chk
        (loop $cl
          (br_if $chk (i32.ge_u (local.get $p) (local.get $end)))
          (local.set $odd (i64.or (local.get $odd) (i64.and (i64.load (local.get $p)) (i64.const 1))))
          (br_if $chk (i64.ne (local.get $odd) (i64.const 0)))
          (local.set $p (i32.add (local.get $p) (i32.const 8)))
          (br $cl)))
      (br_if $done (i64.ne (local.get $odd) (i64.const 0)))
      ;; All coefficients even -> divide by 2
      (local.set $p (i32.add (local.get $base) (i32.const 8)))
      (block $hv
        (loop $hl
          (br_if $hv (i32.ge_u (local.get $p) (local.get $end)))
          (i64.store (local.get $p) (i64.div_s (i64.load (local.get $p)) (i64.const 2)))
          (local.set $p (i32.add (local.get $p) (i32.const 8)))
          (br $hl)))
      (local.set $e (i32.sub (local.get $e) (i32.const 1)))
      (br $again)))
  (i32.store offset=0 (local.get $base) (local.get $e)))

(func $sv_digest (param $base i32) (param $dim i32) (result i64)
  (call $fnv_bytes (local.get $base) (i32.add (i32.const 8) (i32.shl (local.get $dim) (i32.const 6)))))

;; Helper: gate pointer in GATE_TBL (id * 0x120)
(func $gate_ptr (param $id i32) (result i32)
  (i32.add (global.get $GATE_TBL) (i32.mul (local.get $id) (i32.const 0x120))))

;; Apply 2x2 gate `g_ptr` to pair `(a0, a1)` writing `(o0, o1)` (may not alias a0/a1)
(func $apply_2x2_pair (param $g i32) (param $a0 i32) (param $a1 i32) (param $o0 i32) (param $o1 i32)
  (if (i32.and (call $cyc_is_zero (local.get $a0)) (call $cyc_is_zero (local.get $a1)))
    (then
      (call $cyc_zero (local.get $o0))
      (call $cyc_zero (local.get $o1))
      (return)))
  (call $cyc_mul (global.get $CYC_T0) (i32.add (local.get $g) (i32.const 8))   (local.get $a0))
  (call $cyc_mul (global.get $CYC_T1) (i32.add (local.get $g) (i32.const 72))  (local.get $a1))
  (call $cyc_add (local.get $o0) (global.get $CYC_T0) (global.get $CYC_T1))
  (call $cyc_mul (global.get $CYC_T0) (i32.add (local.get $g) (i32.const 136)) (local.get $a0))
  (call $cyc_mul (global.get $CYC_T1) (i32.add (local.get $g) (i32.const 200)) (local.get $a1))
  (call $cyc_add (local.get $o1) (global.get $CYC_T0) (global.get $CYC_T1)))

;; Apply 1-qubit gate `gid` to bit mask `bit` of SV_CUR (length `dim`), reducing afterwards
(func $sv_apply_1q_bit (param $dim i32) (param $bit i32) (param $gid i32)
  (local $g i32) (local $idx i32) (local $a0 i32) (local $a1 i32) (local $o0 i32) (local $o1 i32)
  (local.set $g (call $gate_ptr (local.get $gid)))
  (call $sv_zero (global.get $SV_SCR) (local.get $dim))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $idx) (local.get $dim)))
      (if (i32.eqz (i32.and (local.get $idx) (local.get $bit)))
        (then
          (local.set $a0 (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (local.get $idx) (i32.const 6))))
          (local.set $a1 (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (i32.or (local.get $idx) (local.get $bit)) (i32.const 6))))
          (local.set $o0 (i32.add (i32.add (global.get $SV_SCR) (i32.const 8)) (i32.shl (local.get $idx) (i32.const 6))))
          (local.set $o1 (i32.add (i32.add (global.get $SV_SCR) (i32.const 8)) (i32.shl (i32.or (local.get $idx) (local.get $bit)) (i32.const 6))))
          (call $apply_2x2_pair (local.get $g) (local.get $a0) (local.get $a1) (local.get $o0) (local.get $o1))))
      (local.set $idx (i32.add (local.get $idx) (i32.const 1)))
      (br $l)))
  (i32.store offset=0 (global.get $SV_SCR)
    (i32.add (i32.load offset=0 (global.get $SV_CUR)) (i32.load offset=0 (local.get $g))))
  (call $sv_reduce (global.get $SV_SCR) (local.get $dim))
  (call $sv_copy (global.get $SV_CUR) (global.get $SV_SCR) (local.get $dim)))

;; ============================================================================
;; Initialize 12 exact Mx<8> gates in GATE_TBL (Carrier §1)
;; 0:id, 1:h_w, 2:x, 3:xi, 4:a, 5:y, 6:yx, 7:a_pi2, 8:h_std, 9:u4, 10:x_std, 11:s_std
;; ============================================================================

(func $b3_init_tables (export "b3_init_tables")
  (local $g i32) (local $s i32) (local $nis i32)
  ;; Zero all 12 gate slots (12 * 0x120 = 0xD80)
  (local.set $g (global.get $GATE_TBL))
  (block $zd
    (loop $zl
      (br_if $zd (i32.ge_u (local.get $g) (i32.add (global.get $GATE_TBL) (i32.const 0xD80))))
      (i64.store (local.get $g) (i64.const 0))
      (local.set $g (i32.add (local.get $g) (i32.const 8)))
      (br $zl)))

  ;; CYC_T2 = sqrt2 = omega^2 - omega^6; CYC_T3 = -i sqrt2 = -omega^2 - omega^6
  (call $cyc_zero (global.get $CYC_T2))
  (i64.store offset=16 (global.get $CYC_T2) (i64.const 1))
  (i64.store offset=48 (global.get $CYC_T2) (i64.const -1))
  (call $cyc_zero (global.get $CYC_T3))
  (i64.store offset=16 (global.get $CYC_T3) (i64.const -1))
  (i64.store offset=48 (global.get $CYC_T3) (i64.const -1))

  ;; 0: id = I_2 (e=0)
  (local.set $g (call $gate_ptr (i32.const 0)))
  (i64.store offset=8   (local.get $g) (i64.const 1))
  (i64.store offset=200 (local.get $g) (i64.const 1))

  ;; 1: h_w = (-i/sqrt 2) [[1,1],[1,-1]] (e=1)
  (local.set $g (call $gate_ptr (i32.const 1)))
  (i32.store offset=0 (local.get $g) (i32.const 1))
  (call $cyc_copy (i32.add (local.get $g) (i32.const 8))   (global.get $CYC_T3))
  (call $cyc_copy (i32.add (local.get $g) (i32.const 72))  (global.get $CYC_T3))
  (call $cyc_copy (i32.add (local.get $g) (i32.const 136)) (global.get $CYC_T3))
  (call $cyc_neg  (i32.add (local.get $g) (i32.const 200)) (global.get $CYC_T3))

  ;; 2: x = diag(-omega^7, omega) (e=0)
  (local.set $g (call $gate_ptr (i32.const 2)))
  (i64.store offset=64  (local.get $g) (i64.const -1)) ;; m[0].c[7] = -1 (offset 8 + 7*8 = 64)
  (i64.store offset=208 (local.get $g) (i64.const 1))  ;; m[3].c[1] = +1 (offset 200 + 1*8 = 208)

  ;; 3: xi = diag(omega, -omega^7) (e=0)
  (local.set $g (call $gate_ptr (i32.const 3)))
  (i64.store offset=16  (local.get $g) (i64.const 1))  ;; m[0].c[1] = +1
  (i64.store offset=256 (local.get $g) (i64.const -1)) ;; m[3].c[7] = -1 (offset 200 + 56 = 256)

  ;; 4: a = -i X = [[0, -omega^4], [-omega^4, 0]] (e=0)
  (local.set $g (call $gate_ptr (i32.const 4)))
  (i64.store offset=104 (local.get $g) (i64.const -1)) ;; m[1].c[4] = -1 (72 + 32 = 104)
  (i64.store offset=168 (local.get $g) (i64.const -1)) ;; m[2].c[4] = -1 (136 + 32 = 168)

  ;; 5: y = H Z = (1/sqrt 2) [[1, -1], [1, 1]] (e=1)
  (local.set $g (call $gate_ptr (i32.const 5)))
  (i32.store offset=0 (local.get $g) (i32.const 1))
  (call $cyc_copy (i32.add (local.get $g) (i32.const 8))   (global.get $CYC_T2))
  (call $cyc_neg  (i32.add (local.get $g) (i32.const 72))  (global.get $CYC_T2))
  (call $cyc_copy (i32.add (local.get $g) (i32.const 136)) (global.get $CYC_T2))
  (call $cyc_copy (i32.add (local.get $g) (i32.const 200)) (global.get $CYC_T2))

  ;; 6: yx = y * x = (1/sqrt 2) [[-omega^7, -omega], [-omega^7, omega]] (e=1)
  ;; Since y[r][0] multiplies x[0][0]=-omega^7, y[r][1] multiplies x[1][1]=omega:
  (local.set $g (call $gate_ptr (i32.const 6)))
  (i32.store offset=0 (local.get $g) (i32.const 1))
  (call $cyc_mul (i32.add (local.get $g) (i32.const 8))   (i32.add (call $gate_ptr (i32.const 5)) (i32.const 8))   (i32.add (call $gate_ptr (i32.const 2)) (i32.const 8)))
  (call $cyc_mul (i32.add (local.get $g) (i32.const 72))  (i32.add (call $gate_ptr (i32.const 5)) (i32.const 72))  (i32.add (call $gate_ptr (i32.const 2)) (i32.const 200)))
  (call $cyc_mul (i32.add (local.get $g) (i32.const 136)) (i32.add (call $gate_ptr (i32.const 5)) (i32.const 136)) (i32.add (call $gate_ptr (i32.const 2)) (i32.const 8)))
  (call $cyc_mul (i32.add (local.get $g) (i32.const 200)) (i32.add (call $gate_ptr (i32.const 5)) (i32.const 200)) (i32.add (call $gate_ptr (i32.const 2)) (i32.const 200)))

  ;; 7: a_pi2 = (1/sqrt 2) [[1, -i], [-i, 1]] (e=1)
  (local.set $g (call $gate_ptr (i32.const 7)))
  (i32.store offset=0 (local.get $g) (i32.const 1))
  (call $cyc_copy (i32.add (local.get $g) (i32.const 8))   (global.get $CYC_T2))
  (call $cyc_copy (i32.add (local.get $g) (i32.const 72))  (global.get $CYC_T3))
  (call $cyc_copy (i32.add (local.get $g) (i32.const 136)) (global.get $CYC_T3))
  (call $cyc_copy (i32.add (local.get $g) (i32.const 200)) (global.get $CYC_T2))

  ;; 8: h_std = (1/sqrt 2) [[1, 1], [1, -1]] (e=1)
  (local.set $g (call $gate_ptr (i32.const 8)))
  (i32.store offset=0 (local.get $g) (i32.const 1))
  (call $cyc_copy (i32.add (local.get $g) (i32.const 8))   (global.get $CYC_T2))
  (call $cyc_copy (i32.add (local.get $g) (i32.const 72))  (global.get $CYC_T2))
  (call $cyc_copy (i32.add (local.get $g) (i32.const 136)) (global.get $CYC_T2))
  (call $cyc_neg  (i32.add (local.get $g) (i32.const 200)) (global.get $CYC_T2))

  ;; 9: u4 = diag(-omega^6, omega^2) (e=0)
  (local.set $g (call $gate_ptr (i32.const 9)))
  (i64.store offset=56  (local.get $g) (i64.const -1)) ;; m[0].c[6] = -1 (8 + 48)
  (i64.store offset=216 (local.get $g) (i64.const 1))  ;; m[3].c[2] = +1 (200 + 16)

  ;; 10: x_std = [[0, 1], [1, 0]] (e=0)
  (local.set $g (call $gate_ptr (i32.const 10)))
  (i64.store offset=72  (local.get $g) (i64.const 1))
  (i64.store offset=136 (local.get $g) (i64.const 1))

  ;; 11: s_std = diag(1, omega^4) (e=0)
  (local.set $g (call $gate_ptr (i32.const 11)))
  (i64.store offset=8   (local.get $g) (i64.const 1))
  (i64.store offset=232 (local.get $g) (i64.const 1))) ;; m[3].c[4] = +1 (200 + 32)

;; ============================================================================
;; Deterministic Horner f64 trig (shared with Tier B2)
;; ============================================================================

(func $b2_cos (param $x f64) (result f64)
  (local $x2 f64) (local $r f64)
  (local.set $x2 (f64.mul (local.get $x) (local.get $x)))
  (local.set $r (f64.div (f64.const 1.0) (f64.const 20922789888000.0)))
  (local.set $r (f64.add (f64.div (f64.const -1.0) (f64.const 87178291200.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const 1.0) (f64.const 479001600.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const -1.0) (f64.const 3628800.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const 1.0) (f64.const 40320.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const -1.0) (f64.const 720.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const 1.0) (f64.const 24.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.const -0.5) (f64.mul (local.get $x2) (local.get $r))))
  (f64.add (f64.const 1.0) (f64.mul (local.get $x2) (local.get $r))))

(func $b2_sin (param $x f64) (result f64)
  (local $x2 f64) (local $r f64)
  (local.set $x2 (f64.mul (local.get $x) (local.get $x)))
  (local.set $r (f64.div (f64.const 1.0) (f64.const 355687428096000.0)))
  (local.set $r (f64.add (f64.div (f64.const -1.0) (f64.const 1307674368000.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const 1.0) (f64.const 6227020800.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const -1.0) (f64.const 39916800.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const 1.0) (f64.const 362880.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const -1.0) (f64.const 5040.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const 1.0) (f64.const 120.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const -1.0) (f64.const 6.0)) (f64.mul (local.get $x2) (local.get $r))))
  (f64.mul (local.get $x) (f64.add (f64.const 1.0) (f64.mul (local.get $x2) (local.get $r)))))

(func $b3_cos (param $x f64) (result f64)
  (if (result f64) (f64.le (local.get $x) (global.get $PI_4))
    (then (call $b2_cos (local.get $x)))
    (else (call $b2_sin (f64.sub (global.get $PI_2) (local.get $x))))))

(func $b3_sin (param $x f64) (result f64)
  (if (result f64) (f64.le (local.get $x) (global.get $PI_4))
    (then (call $b2_sin (local.get $x)))
    (else (call $b2_cos (f64.sub (global.get $PI_2) (local.get $x))))))

;; ============================================================================
;; Line S1: Ballistic 2-walker scattering (L = 16, Arm E & Arm S) + Cage (L = 16)
;; ============================================================================

(func $s1_idx (param $xa i32) (param $sa i32) (param $xb i32) (param $sb i32) (result i32)
  (i32.add
    (i32.shl (i32.add (i32.shl (i32.add (i32.shl (local.get $xa) (i32.const 1)) (local.get $sa)) (i32.const 4)) (local.get $xb)) (i32.const 1))
    (local.get $sb)))

(func $b3_s1_e_init (export "b3_s1_e_init") (param $wa i32) (param $wb i32)
  (call $sv_basis (global.get $SV_CUR) (i32.const 1024)
    (call $s1_idx (i32.add (i32.const 2) (local.get $wa)) (i32.const 0)
                  (i32.add (i32.const 8) (local.get $wb)) (i32.const 1))))

;; ZERO parameters (G4(b) structural time-independence)
(func $b3_s1_e_step (export "b3_s1_e_step")
  (local $xa i32) (local $sa i32) (local $xb i32) (local $sb i32)
  (local $nxa i32) (local $nxb i32) (local $src i32) (local $dst i32)
  (call $sv_zero (global.get $SV_SCR) (i32.const 1024))
  (block $dxa
    (loop $lxa
      (br_if $dxa (i32.ge_u (local.get $xa) (i32.const 16)))
      (local.set $sa (i32.const 0))
      (block $dsa
        (loop $lsa
          (br_if $dsa (i32.ge_u (local.get $sa) (i32.const 2)))
          (local.set $nxa (i32.and (i32.add (local.get $xa) (select (i32.const 1) (i32.const 15) (i32.eqz (local.get $sa)))) (i32.const 15)))
          (local.set $xb (i32.const 0))
          (block $dxb
            (loop $lxb
              (br_if $dxb (i32.ge_u (local.get $xb) (i32.const 16)))
              (local.set $sb (i32.const 0))
              (block $dsb
                (loop $lsb
                  (br_if $dsb (i32.ge_u (local.get $sb) (i32.const 2)))
                  (local.set $src (i32.add (i32.add (global.get $SV_CUR) (i32.const 8))
                    (i32.shl (call $s1_idx (local.get $xa) (local.get $sa) (local.get $xb) (local.get $sb)) (i32.const 6))))
                  (if (i32.eqz (call $cyc_is_zero (local.get $src)))
                    (then
                      (local.set $nxb (i32.and (i32.add (local.get $xb) (select (i32.const 1) (i32.const 15) (i32.eqz (local.get $sb)))) (i32.const 15)))
                      (local.set $dst (i32.add (i32.add (global.get $SV_SCR) (i32.const 8))
                        (i32.shl (call $s1_idx (local.get $nxa) (local.get $sa) (local.get $nxb) (local.get $sb)) (i32.const 6))))
                      (if (i32.eq (local.get $nxa) (local.get $nxb))
                        (then (call $cyc_mul_pow (local.get $dst) (local.get $src) (i32.const 12)))
                        (else (call $cyc_copy (local.get $dst) (local.get $src))))))
                  (local.set $sb (i32.add (local.get $sb) (i32.const 1)))
                  (br $lsb)))
              (local.set $xb (i32.add (local.get $xb) (i32.const 1)))
              (br $lxb)))
          (local.set $sa (i32.add (local.get $sa) (i32.const 1)))
          (br $lsa)))
      (local.set $xa (i32.add (local.get $xa) (i32.const 1)))
      (br $lxa)))
  (i32.store offset=0 (global.get $SV_SCR) (i32.load offset=0 (global.get $SV_CUR)))
  (call $sv_reduce (global.get $SV_SCR) (i32.const 1024))
  (call $sv_copy (global.get $SV_CUR) (global.get $SV_SCR) (i32.const 1024)))

(func $b3_s1_e_digest (export "b3_s1_e_digest") (result i64)
  (call $sv_digest (global.get $SV_CUR) (i32.const 1024)))

;; S1 Arm S: runs T = 4 steps for all 4 inputs at coupling g, writes U_rail (4x4 Cx) to MX4F_OUT
(func $b3_s1_arm_s_run (export "b3_s1_arm_s_run") (param $g f64)
  (local $pr f64) (local $pi f64) (local $wa i32) (local $wb i32) (local $col i32) (local $step i32)
  (local $xa i32) (local $sa i32) (local $xb i32) (local $sb i32) (local $nxa i32) (local $nxb i32)
  (local $p i32) (local $src i32) (local $dst i32) (local $re f64) (local $im f64)
  (local $ra i32) (local $rb i32) (local $row i32) (local $mo i32)
  (local.set $pr (call $b3_cos (f64.mul (f64.const 2.0) (local.get $g))))
  (local.set $pi (f64.neg (call $b3_sin (f64.mul (f64.const 2.0) (local.get $g)))))
  ;; Zero MX4F_OUT
  (local.set $p (i32.const 0))
  (block $zm
    (loop $zml
      (br_if $zm (i32.ge_u (local.get $p) (i32.const 256)))
      (i64.store (i32.add (global.get $MX4F_OUT) (local.get $p)) (i64.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 8)))
      (br $zml)))
  (local.set $wa (i32.const 0))
  (block $dwa
    (loop $lwa
      (br_if $dwa (i32.ge_u (local.get $wa) (i32.const 2)))
      (local.set $wb (i32.const 0))
      (block $dwb
        (loop $lwb
          (br_if $dwb (i32.ge_u (local.get $wb) (i32.const 2)))
          (local.set $col (i32.add (i32.shl (local.get $wa) (i32.const 1)) (local.get $wb)))
          ;; Zero S1F_CUR
          (local.set $p (i32.const 0))
          (block $zc
            (loop $zcl
              (br_if $zc (i32.ge_u (local.get $p) (i32.const 16384)))
              (i64.store (i32.add (global.get $S1F_CUR) (local.get $p)) (i64.const 0))
              (local.set $p (i32.add (local.get $p) (i32.const 8)))
              (br $zcl)))
          (f64.store (i32.add (global.get $S1F_CUR)
            (i32.shl (call $s1_idx (i32.add (i32.const 2) (local.get $wa)) (i32.const 0)
                                   (i32.add (i32.const 8) (local.get $wb)) (i32.const 1)) (i32.const 4)))
            (f64.const 1.0))
          (local.set $step (i32.const 0))
          (block $dstp
            (loop $lstp
              (br_if $dstp (i32.ge_u (local.get $step) (i32.const 4)))
              ;; Zero S1F_SCR
              (local.set $p (i32.const 0))
              (block $zs
                (loop $zsl
                  (br_if $zs (i32.ge_u (local.get $p) (i32.const 16384)))
                  (i64.store (i32.add (global.get $S1F_SCR) (local.get $p)) (i64.const 0))
                  (local.set $p (i32.add (local.get $p) (i32.const 8)))
                  (br $zsl)))
              (local.set $xa (i32.const 0))
              (block $dxa
                (loop $lxa
                  (br_if $dxa (i32.ge_u (local.get $xa) (i32.const 16)))
                  (local.set $sa (i32.const 0))
                  (block $dsa
                    (loop $lsa
                      (br_if $dsa (i32.ge_u (local.get $sa) (i32.const 2)))
                      (local.set $nxa (i32.and (i32.add (local.get $xa) (select (i32.const 1) (i32.const 15) (i32.eqz (local.get $sa)))) (i32.const 15)))
                      (local.set $xb (i32.const 0))
                      (block $dxb
                        (loop $lxb
                          (br_if $dxb (i32.ge_u (local.get $xb) (i32.const 16)))
                          (local.set $sb (i32.const 0))
                          (block $dsb
                            (loop $lsb
                              (br_if $dsb (i32.ge_u (local.get $sb) (i32.const 2)))
                              (local.set $src (i32.add (global.get $S1F_CUR)
                                (i32.shl (call $s1_idx (local.get $xa) (local.get $sa) (local.get $xb) (local.get $sb)) (i32.const 4))))
                              (local.set $re (f64.load offset=0 (local.get $src)))
                              (local.set $im (f64.load offset=8 (local.get $src)))
                              (if (i32.or (f64.ne (local.get $re) (f64.const 0.0)) (f64.ne (local.get $im) (f64.const 0.0)))
                                (then
                                  (local.set $nxb (i32.and (i32.add (local.get $xb) (select (i32.const 1) (i32.const 15) (i32.eqz (local.get $sb)))) (i32.const 15)))
                                  (local.set $dst (i32.add (global.get $S1F_SCR)
                                    (i32.shl (call $s1_idx (local.get $nxa) (local.get $sa) (local.get $nxb) (local.get $sb)) (i32.const 4))))
                                  (if (i32.eq (local.get $nxa) (local.get $nxb))
                                    (then
                                      (f64.store offset=0 (local.get $dst)
                                        (f64.sub (f64.mul (local.get $re) (local.get $pr)) (f64.mul (local.get $im) (local.get $pi))))
                                      (f64.store offset=8 (local.get $dst)
                                        (f64.add (f64.mul (local.get $re) (local.get $pi)) (f64.mul (local.get $im) (local.get $pr)))))
                                    (else
                                      (f64.store offset=0 (local.get $dst) (local.get $re))
                                      (f64.store offset=8 (local.get $dst) (local.get $im))))))
                              (local.set $sb (i32.add (local.get $sb) (i32.const 1)))
                              (br $lsb)))
                          (local.set $xb (i32.add (local.get $xb) (i32.const 1)))
                          (br $lxb)))
                      (local.set $sa (i32.add (local.get $sa) (i32.const 1)))
                      (br $lsa)))
                  (local.set $xa (i32.add (local.get $xa) (i32.const 1)))
                  (br $lxa)))
              ;; Copy S1F_SCR -> S1F_CUR
              (local.set $p (i32.const 0))
              (block $cp
                (loop $cpl
                  (br_if $cp (i32.ge_u (local.get $p) (i32.const 16384)))
                  (i64.store (i32.add (global.get $S1F_CUR) (local.get $p))
                             (i64.load (i32.add (global.get $S1F_SCR) (local.get $p))))
                  (local.set $p (i32.add (local.get $p) (i32.const 8)))
                  (br $cpl)))
              (local.set $step (i32.add (local.get $step) (i32.const 1)))
              (br $lstp)))
          ;; Extract U_rail[:, col] at output ports (6+ra, 0; 4+rb, 1)
          (local.set $ra (i32.const 0))
          (block $dra
            (loop $lra
              (br_if $dra (i32.ge_u (local.get $ra) (i32.const 2)))
              (local.set $rb (i32.const 0))
              (block $drb
                (loop $lrb
                  (br_if $drb (i32.ge_u (local.get $rb) (i32.const 2)))
                  (local.set $row (i32.add (i32.shl (local.get $ra) (i32.const 1)) (local.get $rb)))
                  (local.set $src (i32.add (global.get $S1F_CUR)
                    (i32.shl (call $s1_idx (i32.add (i32.const 6) (local.get $ra)) (i32.const 0)
                                           (i32.add (i32.const 4) (local.get $rb)) (i32.const 1)) (i32.const 4))))
                  (local.set $mo (i32.add (global.get $MX4F_OUT)
                    (i32.shl (i32.add (i32.shl (local.get $row) (i32.const 2)) (local.get $col)) (i32.const 4))))
                  (i64.store offset=0 (local.get $mo) (i64.load offset=0 (local.get $src)))
                  (i64.store offset=8 (local.get $mo) (i64.load offset=8 (local.get $src)))
                  (local.set $rb (i32.add (local.get $rb) (i32.const 1)))
                  (br $lrb)))
              (local.set $ra (i32.add (local.get $ra) (i32.const 1)))
              (br $lra)))
          (local.set $wb (i32.add (local.get $wb) (i32.const 1)))
          (br $lwb)))
      (local.set $wa (i32.add (local.get $wa) (i32.const 1)))
      (br $lwa))))

;; Flat-band cage (L = 16, 32 states)
(func $b3_cage_init (export "b3_cage_init")
  (call $sv_basis (global.get $SV_CUR) (i32.const 32) (i32.const 16)))

;; ZERO parameters (G4(b))
(func $b3_cage_step (export "b3_cage_step")
  (local $x i32) (local $nx i32)
  ;; 1. A(pi/2) on spin (bit 1 = mask 1)
  (call $sv_apply_1q_bit (i32.const 32) (i32.const 1) (i32.const 7))
  ;; 2. S_3(2): s=0 -> x+1 mod 16, s=1 -> x-1 mod 16
  (call $sv_zero (global.get $SV_SCR) (i32.const 32))
  (block $dx
    (loop $lx
      (br_if $dx (i32.ge_u (local.get $x) (i32.const 16)))
      (local.set $nx (i32.and (i32.add (local.get $x) (i32.const 1)) (i32.const 15)))
      (call $cyc_copy
        (i32.add (i32.add (global.get $SV_SCR) (i32.const 8)) (i32.shl (i32.shl (local.get $nx) (i32.const 1)) (i32.const 6)))
        (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (i32.shl (local.get $x)  (i32.const 1)) (i32.const 6))))
      (local.set $nx (i32.and (i32.add (local.get $x) (i32.const 15)) (i32.const 15)))
      (call $cyc_copy
        (i32.add (i32.add (global.get $SV_SCR) (i32.const 8)) (i32.shl (i32.add (i32.shl (local.get $nx) (i32.const 1)) (i32.const 1)) (i32.const 6)))
        (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (i32.add (i32.shl (local.get $x)  (i32.const 1)) (i32.const 1)) (i32.const 6))))
      (local.set $x (i32.add (local.get $x) (i32.const 1)))
      (br $lx)))
  (i32.store offset=0 (global.get $SV_SCR) (i32.load offset=0 (global.get $SV_CUR)))
  (call $sv_copy (global.get $SV_CUR) (global.get $SV_SCR) (i32.const 32))
  ;; 3. A(pi/2) on spin
  (call $sv_apply_1q_bit (i32.const 32) (i32.const 1) (i32.const 7)))

(func $b3_cage_digest (export "b3_cage_digest") (result i64)
  (call $sv_digest (global.get $SV_CUR) (i32.const 32)))

;; ============================================================================
;; Line S2: Translation-invariant 1D Walk-QCA (L = 4, 6) + T*H + CZ + S_4
;; ============================================================================

(func $b3_s2_basis (export "b3_s2_basis") (param $l i32) (param $col i32)
  (call $sv_basis (global.get $SV_CUR) (i32.shl (i32.const 1) (local.get $l)) (local.get $col)))

(func $s2_step_with_gate (param $l i32) (param $gid i32)
  (local $dim i32) (local $idx i32) (local $j i32) (local $b0 i32) (local $b1 i32) (local $exp i32) (local $p i32)
  (local.set $dim (i32.shl (i32.const 1) (local.get $l)))
  ;; Apply prod_j K_{j,(j+1)%L}(pi/4)
  (block $di
    (loop $li
      (br_if $di (i32.ge_u (local.get $idx) (local.get $dim)))
      (local.set $p (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (local.get $idx) (i32.const 6))))
      (if (i32.eqz (call $cyc_is_zero (local.get $p)))
        (then
          (local.set $exp (i32.const 0))
          (local.set $j (i32.const 0))
          (block $dj
            (loop $lj
              (br_if $dj (i32.ge_u (local.get $j) (local.get $l)))
              (local.set $b0 (i32.and (i32.shr_u (local.get $idx) (local.get $j)) (i32.const 1)))
              (local.set $b1 (i32.and (i32.shr_u (local.get $idx) (i32.rem_u (i32.add (local.get $j) (i32.const 1)) (local.get $l))) (i32.const 1)))
              (local.set $exp (i32.add (local.get $exp) (select (i32.const -2) (i32.const 2) (i32.eq (local.get $b0) (local.get $b1)))))
              (local.set $j (i32.add (local.get $j) (i32.const 1)))
              (br $lj)))
          (call $cyc_mul_pow (local.get $p) (local.get $p) (local.get $exp))))
      (local.set $idx (i32.add (local.get $idx) (i32.const 1)))
      (br $li)))
  ;; Apply site gate on all L qubits
  (local.set $j (i32.const 0))
  (block $dg
    (loop $lg
      (br_if $dg (i32.ge_u (local.get $j) (local.get $l)))
      (call $sv_apply_1q_bit (local.get $dim) (i32.shl (i32.const 1) (local.get $j)) (local.get $gid))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lg))))

(func $b3_s2_step_twalk (export "b3_s2_step_twalk") (param $l i32)
  (call $s2_step_with_gate (local.get $l) (i32.const 5)))

(func $b3_s2_step_twalk_nc (export "b3_s2_step_twalk_nc")
  (call $s2_step_with_gate (i32.const 4) (i32.const 6)))

(func $b3_s2_digest (export "b3_s2_digest") (param $l i32) (result i64)
  (call $sv_digest (global.get $SV_CUR) (i32.shl (i32.const 1) (local.get $l))))

;; Combined L = 4 T * H digest across 4 inputs {|0>, |1>, |+>, |+i>}
(func $b3_s2_th_digest (export "b3_s2_th_digest") (result i64)
  (local $h i64) (local $inp i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (block $di
    (loop $li
      (br_if $di (i32.ge_u (local.get $inp) (i32.const 4)))
      (call $sv_basis (global.get $SV_CUR) (i32.const 16) (i32.const 0))
      (if (i32.eq (local.get $inp) (i32.const 1)) (then (call $sv_apply_1q_bit (i32.const 16) (i32.const 1) (i32.const 10))))
      (if (i32.eq (local.get $inp) (i32.const 2)) (then (call $sv_apply_1q_bit (i32.const 16) (i32.const 1) (i32.const 8))))
      (if (i32.eq (local.get $inp) (i32.const 3)) (then
        (call $sv_apply_1q_bit (i32.const 16) (i32.const 1) (i32.const 8))
        (call $sv_apply_1q_bit (i32.const 16) (i32.const 1) (i32.const 11))))
      (call $sv_apply_1q_bit (i32.const 16) (i32.const 2) (i32.const 8))
      (call $sv_apply_1q_bit (i32.const 16) (i32.const 2) (i32.const 2))
      (call $sv_apply_1q_bit (i32.const 16) (i32.const 4) (i32.const 8))
      (call $s2_step_with_gate (i32.const 4) (i32.const 5))
      (local.set $h (call $fnv_feed_u64 (local.get $h) (call $sv_digest (global.get $SV_CUR) (i32.const 16))))
      (local.set $inp (i32.add (local.get $inp) (i32.const 1)))
      (br $li)))
  (local.get $h))

;; Combined L = 6 u4|+>_1 mediated CZ digest (U_CZ^(0) and U_CZ^(1) in Mx4<8>)
(func $b3_s2_cz_digest (export "b3_s2_cz_digest") (result i64)
  (local $a i32) (local $b i32) (local $col i32) (local $m1 i32) (local $b0 i32) (local $b2 i32)
  (local $cptr i32) (local $src i32) (local $dst i32) (local $maxe0 i32) (local $maxe1 i32) (local $sh i32)
  (local $row i32) (local $h i64)
  (block $da
    (loop $la
      (br_if $da (i32.ge_u (local.get $a) (i32.const 2)))
      (local.set $b (i32.const 0))
      (block $db
        (loop $lb
          (br_if $db (i32.ge_u (local.get $b) (i32.const 2)))
          (local.set $col (i32.or (i32.shl (local.get $a) (i32.const 1)) (local.get $b)))
          (call $sv_basis (global.get $SV_CUR) (i32.const 64) (i32.const 0))
          (if (local.get $a) (then (call $sv_apply_1q_bit (i32.const 64) (i32.const 1) (i32.const 10))))
          (call $sv_apply_1q_bit (i32.const 64) (i32.const 2) (i32.const 8))
          (call $sv_apply_1q_bit (i32.const 64) (i32.const 2) (i32.const 9))
          (if (local.get $b) (then (call $sv_apply_1q_bit (i32.const 64) (i32.const 4) (i32.const 10))))
          (call $s2_step_with_gate (i32.const 6) (i32.const 5))
          (local.set $m1 (i32.const 0))
          (block $dm1
            (loop $lm1
              (br_if $dm1 (i32.ge_u (local.get $m1) (i32.const 2)))
              (local.set $cptr (i32.add (select (global.get $CZ_COLS0) (global.get $CZ_COLS1) (i32.eqz (local.get $m1)))
                                        (i32.mul (local.get $col) (i32.const 0x120))))
              (call $sv_zero (local.get $cptr) (i32.const 4))
              (i32.store offset=0 (local.get $cptr) (i32.load offset=0 (global.get $SV_CUR)))
              (local.set $b0 (i32.const 0))
              (block $db0
                (loop $lb0
                  (br_if $db0 (i32.ge_u (local.get $b0) (i32.const 2)))
                  (local.set $b2 (i32.const 0))
                  (block $db2
                    (loop $lb2
                      (br_if $db2 (i32.ge_u (local.get $b2) (i32.const 2)))
                      (local.set $src (i32.add (i32.add (global.get $SV_CUR) (i32.const 8))
                        (i32.shl (i32.or (i32.or (local.get $b0) (i32.shl (local.get $m1) (i32.const 1))) (i32.shl (local.get $b2) (i32.const 2))) (i32.const 6))))
                      (local.set $dst (i32.add (i32.add (local.get $cptr) (i32.const 8))
                        (i32.shl (i32.or (i32.shl (local.get $b0) (i32.const 1)) (local.get $b2)) (i32.const 6))))
                      (call $cyc_scale (local.get $dst) (local.get $src) (i64.const 4))
                      (local.set $b2 (i32.add (local.get $b2) (i32.const 1)))
                      (br $lb2)))
                  (local.set $b0 (i32.add (local.get $b0) (i32.const 1)))
                  (br $lb0)))
              (call $sv_reduce (local.get $cptr) (i32.const 4))
              (local.set $m1 (i32.add (local.get $m1) (i32.const 1)))
              (br $lm1)))
          (local.set $b (i32.add (local.get $b) (i32.const 1)))
          (br $lb)))
      (local.set $a (i32.add (local.get $a) (i32.const 1)))
      (br $la)))

  ;; Assemble MX4_OUT0 and MX4_OUT1 from CZ_COLS0 and CZ_COLS1
  (local.set $m1 (i32.const 0))
  (block $dm
    (loop $lm
      (br_if $dm (i32.ge_u (local.get $m1) (i32.const 2)))
      (local.set $maxe0 (i32.const 0))
      (local.set $col (i32.const 0))
      (block $de
        (loop $le
          (br_if $de (i32.ge_u (local.get $col) (i32.const 4)))
          (local.set $cptr (i32.add (select (global.get $CZ_COLS0) (global.get $CZ_COLS1) (i32.eqz (local.get $m1)))
                                    (i32.mul (local.get $col) (i32.const 0x120))))
          (if (i32.gt_u (i32.load offset=0 (local.get $cptr)) (local.get $maxe0))
            (then (local.set $maxe0 (i32.load offset=0 (local.get $cptr)))))
          (local.set $col (i32.add (local.get $col) (i32.const 1)))
          (br $le)))
      (local.set $dst (select (global.get $MX4_OUT0) (global.get $MX4_OUT1) (i32.eqz (local.get $m1))))
      (call $sv_zero (local.get $dst) (i32.const 16))
      (i32.store offset=0 (local.get $dst) (local.get $maxe0))
      (local.set $col (i32.const 0))
      (block $dc
        (loop $lc
          (br_if $dc (i32.ge_u (local.get $col) (i32.const 4)))
          (local.set $cptr (i32.add (select (global.get $CZ_COLS0) (global.get $CZ_COLS1) (i32.eqz (local.get $m1)))
                                    (i32.mul (local.get $col) (i32.const 0x120))))
          (local.set $sh (i32.sub (local.get $maxe0) (i32.load offset=0 (local.get $cptr))))
          (local.set $row (i32.const 0))
          (block $dr
            (loop $lr
              (br_if $dr (i32.ge_u (local.get $row) (i32.const 4)))
              (call $cyc_scale
                (i32.add (i32.add (local.get $dst) (i32.const 8)) (i32.shl (i32.add (i32.shl (local.get $row) (i32.const 2)) (local.get $col)) (i32.const 6)))
                (i32.add (i32.add (local.get $cptr) (i32.const 8)) (i32.shl (local.get $row) (i32.const 6)))
                (i64.shl (i64.const 1) (i64.extend_i32_u (local.get $sh))))
              (local.set $row (i32.add (local.get $row) (i32.const 1)))
              (br $lr)))
          (local.set $col (i32.add (local.get $col) (i32.const 1)))
          (br $lc)))
      (call $sv_reduce (local.get $dst) (i32.const 16))
      (local.set $m1 (i32.add (local.get $m1) (i32.const 1)))
      (br $lm)))

  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $h (call $fnv_feed_u64 (local.get $h) (call $sv_digest (global.get $MX4_OUT0) (i32.const 16))))
  (call $fnv_feed_u64 (local.get $h) (call $sv_digest (global.get $MX4_OUT1) (i32.const 16))))

;; Scalar Sc<8> add: dst = a + b (reduced), safe if dst == a
(func $sc_add (param $dst i32) (param $a i32) (param $b i32)
  (local $ea i32) (local $eb i32)
  (local.set $ea (i32.load offset=0 (local.get $a)))
  (local.set $eb (i32.load offset=0 (local.get $b)))
  (if (i32.ge_u (local.get $ea) (local.get $eb))
    (then
      (call $cyc_scale (global.get $CYC_T4) (i32.add (local.get $b) (i32.const 8))
        (i64.shl (i64.const 1) (i64.extend_i32_u (i32.sub (local.get $ea) (local.get $eb)))))
      (call $cyc_add (i32.add (local.get $dst) (i32.const 8)) (i32.add (local.get $a) (i32.const 8)) (global.get $CYC_T4))
      (i32.store offset=0 (local.get $dst) (local.get $ea)))
    (else
      (call $cyc_scale (global.get $CYC_T4) (i32.add (local.get $a) (i32.const 8))
        (i64.shl (i64.const 1) (i64.extend_i32_u (i32.sub (local.get $eb) (local.get $ea)))))
      (call $cyc_add (i32.add (local.get $dst) (i32.const 8)) (global.get $CYC_T4) (i32.add (local.get $b) (i32.const 8)))
      (i32.store offset=0 (local.get $dst) (local.get $eb))))
  (i32.store offset=4 (local.get $dst) (i32.const 0))
  (call $sv_reduce (local.get $dst) (i32.const 1)))

(func $sc_mul (param $dst i32) (param $a i32) (param $b i32)
  (i32.store offset=0 (local.get $dst) (i32.add (i32.load offset=0 (local.get $a)) (i32.load offset=0 (local.get $b))))
  (i32.store offset=4 (local.get $dst) (i32.const 0))
  (call $cyc_mul (i32.add (local.get $dst) (i32.const 8)) (i32.add (local.get $a) (i32.const 8)) (i32.add (local.get $b) (i32.const 8)))
  (call $sv_reduce (local.get $dst) (i32.const 1)))

;; Exact S_4 = (1/16) sum_{P in P_4} <psi|P|psi>^4 for SV_CUR (L = 4, 16 amps), writes SC_T0, returns digest
(func $b3_s2_s4_l4_digest (export "b3_s2_s4_l4_digest") (result i64)
  (local $code i32) (local $j i32) (local $pj i32) (local $xm i32) (local $zm i32) (local $yc i32)
  (local $idx i32) (local $zpar i32) (local $src i32) (local $dst i32) (local $e_cur i32)
  (call $sv_zero (global.get $SC_T0) (i32.const 1))
  (local.set $e_cur (i32.load offset=0 (global.get $SV_CUR)))
  (block $dc
    (loop $lc
      (br_if $dc (i32.ge_u (local.get $code) (i32.const 256)))
      (local.set $xm (i32.const 0))
      (local.set $zm (i32.const 0))
      (local.set $yc (i32.const 0))
      (local.set $j (i32.const 0))
      (block $dj
        (loop $lj
          (br_if $dj (i32.ge_u (local.get $j) (i32.const 4)))
          (local.set $pj (i32.and (i32.shr_u (local.get $code) (i32.shl (local.get $j) (i32.const 1))) (i32.const 3)))
          (if (i32.eq (local.get $pj) (i32.const 1)) (then (local.set $xm (i32.or (local.get $xm) (i32.shl (i32.const 1) (local.get $j))))))
          (if (i32.eq (local.get $pj) (i32.const 2)) (then
            (local.set $xm (i32.or (local.get $xm) (i32.shl (i32.const 1) (local.get $j))))
            (local.set $zm (i32.or (local.get $zm) (i32.shl (i32.const 1) (local.get $j))))
            (local.set $yc (i32.add (local.get $yc) (i32.const 1)))))
          (if (i32.eq (local.get $pj) (i32.const 3)) (then (local.set $zm (i32.or (local.get $zm) (i32.shl (i32.const 1) (local.get $j))))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $lj)))
      ;; Compute <psi | P | psi> directly into SC_T1
      (call $sv_zero (global.get $SC_T1) (i32.const 1))
      (i32.store offset=0 (global.get $SC_T1) (i32.shl (local.get $e_cur) (i32.const 1)))
      (local.set $idx (i32.const 0))
      (block $di
        (loop $li
          (br_if $di (i32.ge_u (local.get $idx) (i32.const 16)))
          (local.set $src (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (local.get $idx) (i32.const 6))))
          (local.set $dst (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (i32.xor (local.get $idx) (local.get $xm)) (i32.const 6))))
          (if (i32.and (i32.eqz (call $cyc_is_zero (local.get $src))) (i32.eqz (call $cyc_is_zero (local.get $dst))))
            (then
              (local.set $zpar (i32.and (i32.popcnt (i32.and (local.get $idx) (local.get $zm))) (i32.const 1)))
              ;; conj(psi[idx ^ xm]) * psi[idx] * omega^(4*yc + 8*zpar)
              (call $cyc_conj (global.get $CYC_T0) (local.get $dst))
              (call $cyc_mul  (global.get $CYC_T1) (global.get $CYC_T0) (local.get $src))
              (call $cyc_mul_pow (global.get $CYC_T1) (global.get $CYC_T1)
                (i32.add (i32.shl (local.get $yc) (i32.const 2)) (i32.shl (local.get $zpar) (i32.const 3))))
              (call $cyc_add (i32.add (global.get $SC_T1) (i32.const 8)) (i32.add (global.get $SC_T1) (i32.const 8)) (global.get $CYC_T1))))
          (local.set $idx (i32.add (local.get $idx) (i32.const 1)))
          (br $li)))
      (call $sv_reduce (global.get $SC_T1) (i32.const 1))
      (if (i32.eqz (call $cyc_is_zero (i32.add (global.get $SC_T1) (i32.const 8))))
        (then
          (call $sc_mul (global.get $SC_T2) (global.get $SC_T1) (global.get $SC_T1))
          (call $sc_mul (global.get $SC_T3) (global.get $SC_T2) (global.get $SC_T2))
          (call $sc_add (global.get $SC_T0) (global.get $SC_T0) (global.get $SC_T3))))
      (local.set $code (i32.add (local.get $code) (i32.const 1)))
      (br $lc)))
  (i32.store offset=0 (global.get $SC_T0) (i32.add (i32.load offset=0 (global.get $SC_T0)) (i32.const 4)))
  (call $sv_reduce (global.get $SC_T0) (i32.const 1))
  (call $sv_digest (global.get $SC_T0) (i32.const 1)))

;; ============================================================================
;; Line S3: Unrestricted 3-particle spatial NAND walk (L = 18, 46,656 states)
;; ============================================================================

(func $s3_idx (param $x0 i32) (param $r0 i32) (param $x1 i32) (param $r1 i32) (param $x2 i32) (param $r2 i32) (result i32)
  (i32.add
    (i32.mul
      (i32.add
        (i32.mul (i32.add (i32.shl (local.get $x0) (i32.const 1)) (local.get $r0)) (i32.const 36))
        (i32.add (i32.shl (local.get $x1) (i32.const 1)) (local.get $r1)))
      (i32.const 36))
    (i32.add (i32.shl (local.get $x2) (i32.const 1)) (local.get $r2))))

(func $b3_s3_init_basis (export "b3_s3_init_basis") (param $w0 i32) (param $w1 i32)
  (call $sv_basis (global.get $SV_CUR) (i32.const 46656)
    (call $s3_idx (i32.const 0) (local.get $w0) (i32.const 0) (local.get $w1) (i32.const 0) (i32.const 0))))

(func $b3_s3_init_plus (export "b3_s3_init_plus")
  (local $w0 i32) (local $w1 i32) (local $idx i32)
  (call $sv_zero (global.get $SV_CUR) (i32.const 46656))
  (i32.store offset=0 (global.get $SV_CUR) (i32.const 1))
  (block $d0
    (loop $l0
      (br_if $d0 (i32.ge_u (local.get $w0) (i32.const 2)))
      (local.set $w1 (i32.const 0))
      (block $d1
        (loop $l1
          (br_if $d1 (i32.ge_u (local.get $w1) (i32.const 2)))
          (local.set $idx (call $s3_idx (i32.const 0) (local.get $w0) (i32.const 0) (local.get $w1) (i32.const 0) (i32.const 0)))
          (i64.store (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (local.get $idx) (i32.const 6))) (i64.const 1))
          (local.set $w1 (i32.add (local.get $w1) (i32.const 1)))
          (br $l1)))
      (local.set $w0 (i32.add (local.get $w0) (i32.const 1)))
      (br $l0))))

;; ZERO parameters (G4(b)): one fixed step U_stat = S_shift * V_contact * V_rail on all 46,656 states
(func $b3_s3_step (export "b3_s3_step")
  (local $k0 i32) (local $k1 i32) (local $k2 i32)
  (local $x0 i32) (local $x1 i32) (local $x2 i32)
  (local $r0 i32) (local $r1 i32) (local $r2 i32)
  (local $nx0 i32) (local $nx1 i32) (local $nx2 i32)
  (local $gid i32) (local $g i32) (local $i0 i32) (local $i1 i32)
  (local $a0 i32) (local $a1 i32) (local $o0 i32) (local $o1 i32)
  (local $base i32) (local $sh i32) (local $flip i32) (local $idx i32) (local $nidx i32) (local $p i32)

  ;; 1a. V_rail track 0 (A_0): only x0 = 12 has x (e=0), max_e_add = 0
  (call $sv_copy (global.get $SV_SCR) (global.get $SV_CUR) (i32.const 46656))
  (local.set $x0 (i32.const 0))
  (block $dx0
    (loop $lx0
      (br_if $dx0 (i32.ge_u (local.get $x0) (i32.const 18)))
      (local.set $gid (i32.load8_u (i32.add (global.get $S3_RAIL) (local.get $x0))))
      (if (local.get $gid)
        (then
          (local.set $g (call $gate_ptr (local.get $gid)))
          (local.set $k1 (i32.const 0))
          (block $dk1
            (loop $lk1
              (br_if $dk1 (i32.ge_u (local.get $k1) (i32.const 36)))
              (local.set $k2 (i32.const 0))
              (block $dk2
                (loop $lk2
                  (br_if $dk2 (i32.ge_u (local.get $k2) (i32.const 36)))
                  (local.set $i0 (i32.add (i32.mul (i32.add (i32.mul (i32.shl (local.get $x0) (i32.const 1)) (i32.const 36)) (local.get $k1)) (i32.const 36)) (local.get $k2)))
                  (local.set $i1 (i32.add (local.get $i0) (i32.const 1296)))
                  (local.set $a0 (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (local.get $i0) (i32.const 6))))
                  (local.set $a1 (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (local.get $i1) (i32.const 6))))
                  (if (i32.or (i32.eqz (call $cyc_is_zero (local.get $a0))) (i32.eqz (call $cyc_is_zero (local.get $a1))))
                    (then
                      (local.set $o0 (i32.add (i32.add (global.get $SV_SCR) (i32.const 8)) (i32.shl (local.get $i0) (i32.const 6))))
                      (local.set $o1 (i32.add (i32.add (global.get $SV_SCR) (i32.const 8)) (i32.shl (local.get $i1) (i32.const 6))))
                      (call $apply_2x2_pair (local.get $g) (local.get $a0) (local.get $a1) (local.get $o0) (local.get $o1))))
                  (local.set $k2 (i32.add (local.get $k2) (i32.const 1)))
                  (br $lk2)))
              (local.set $k1 (i32.add (local.get $k1) (i32.const 1)))
              (br $lk1)))))
      (local.set $x0 (i32.add (local.get $x0) (i32.const 1)))
      (br $lx0)))
  (call $sv_copy (global.get $SV_CUR) (global.get $SV_SCR) (i32.const 46656))

  ;; 1b. V_rail track 1 (A_1): max_e_add = 1 (has h_w)
  (call $sv_zero (global.get $SV_SCR) (i32.const 46656))
  (local.set $k0 (i32.const 0))
  (block $dk0b
    (loop $lk0b
      (br_if $dk0b (i32.ge_u (local.get $k0) (i32.const 36)))
      (local.set $x1 (i32.const 0))
      (block $dx1b
        (loop $lx1b
          (br_if $dx1b (i32.ge_u (local.get $x1) (i32.const 18)))
          (local.set $gid (i32.load8_u (i32.add (i32.add (global.get $S3_RAIL) (i32.const 18)) (local.get $x1))))
          (local.set $g (call $gate_ptr (local.get $gid)))
          (local.set $sh (i32.sub (i32.const 1) (i32.load offset=0 (local.get $g))))
          (local.set $k2 (i32.const 0))
          (block $dk2b
            (loop $lk2b
              (br_if $dk2b (i32.ge_u (local.get $k2) (i32.const 36)))
              (local.set $i0 (i32.add (i32.mul (i32.add (i32.mul (local.get $k0) (i32.const 36)) (i32.shl (local.get $x1) (i32.const 1))) (i32.const 36)) (local.get $k2)))
              (local.set $i1 (i32.add (local.get $i0) (i32.const 36)))
              (local.set $a0 (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (local.get $i0) (i32.const 6))))
              (local.set $a1 (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (local.get $i1) (i32.const 6))))
              (if (i32.or (i32.eqz (call $cyc_is_zero (local.get $a0))) (i32.eqz (call $cyc_is_zero (local.get $a1))))
                (then
                  (local.set $o0 (i32.add (i32.add (global.get $SV_SCR) (i32.const 8)) (i32.shl (local.get $i0) (i32.const 6))))
                  (local.set $o1 (i32.add (i32.add (global.get $SV_SCR) (i32.const 8)) (i32.shl (local.get $i1) (i32.const 6))))
                  (if (i32.eqz (local.get $gid))
                    (then
                      (call $cyc_scale (local.get $o0) (local.get $a0) (i64.const 2))
                      (call $cyc_scale (local.get $o1) (local.get $a1) (i64.const 2)))
                    (else
                      (call $apply_2x2_pair (local.get $g) (local.get $a0) (local.get $a1) (local.get $o0) (local.get $o1))
                      (if (local.get $sh)
                        (then
                          (call $cyc_scale (local.get $o0) (local.get $o0) (i64.const 2))
                          (call $cyc_scale (local.get $o1) (local.get $o1) (i64.const 2))))))))
              (local.set $k2 (i32.add (local.get $k2) (i32.const 1)))
              (br $lk2b)))
          (local.set $x1 (i32.add (local.get $x1) (i32.const 1)))
          (br $lx1b)))
      (local.set $k0 (i32.add (local.get $k0) (i32.const 1)))
      (br $lk0b)))
  (i32.store offset=0 (global.get $SV_SCR) (i32.add (i32.load offset=0 (global.get $SV_CUR)) (i32.const 1)))
  (call $sv_reduce (global.get $SV_SCR) (i32.const 46656))
  (call $sv_copy (global.get $SV_CUR) (global.get $SV_SCR) (i32.const 46656))

  ;; 1c. V_rail track 2 (B): max_e_add = 1 (has h_w)
  (call $sv_zero (global.get $SV_SCR) (i32.const 46656))
  (local.set $k0 (i32.const 0))
  (block $dk0c
    (loop $lk0c
      (br_if $dk0c (i32.ge_u (local.get $k0) (i32.const 36)))
      (local.set $k1 (i32.const 0))
      (block $dk1c
        (loop $lk1c
          (br_if $dk1c (i32.ge_u (local.get $k1) (i32.const 36)))
          (local.set $base (i32.mul (i32.add (i32.mul (local.get $k0) (i32.const 36)) (local.get $k1)) (i32.const 36)))
          (local.set $x2 (i32.const 0))
          (block $dx2c
            (loop $lx2c
              (br_if $dx2c (i32.ge_u (local.get $x2) (i32.const 18)))
              (local.set $i0 (i32.add (local.get $base) (i32.shl (local.get $x2) (i32.const 1))))
              (local.set $i1 (i32.add (local.get $i0) (i32.const 1)))
              (local.set $a0 (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (local.get $i0) (i32.const 6))))
              (local.set $a1 (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (local.get $i1) (i32.const 6))))
              (if (i32.or (i32.eqz (call $cyc_is_zero (local.get $a0))) (i32.eqz (call $cyc_is_zero (local.get $a1))))
                (then
                  (local.set $gid (i32.load8_u (i32.add (i32.add (global.get $S3_RAIL) (i32.const 36)) (local.get $x2))))
                  (local.set $o0 (i32.add (i32.add (global.get $SV_SCR) (i32.const 8)) (i32.shl (local.get $i0) (i32.const 6))))
                  (local.set $o1 (i32.add (i32.add (global.get $SV_SCR) (i32.const 8)) (i32.shl (local.get $i1) (i32.const 6))))
                  (if (i32.eqz (local.get $gid))
                    (then
                      (call $cyc_scale (local.get $o0) (local.get $a0) (i64.const 2))
                      (call $cyc_scale (local.get $o1) (local.get $a1) (i64.const 2)))
                    (else
                      (local.set $g (call $gate_ptr (local.get $gid)))
                      (local.set $sh (i32.sub (i32.const 1) (i32.load offset=0 (local.get $g))))
                      (call $apply_2x2_pair (local.get $g) (local.get $a0) (local.get $a1) (local.get $o0) (local.get $o1))
                      (if (local.get $sh)
                        (then
                          (call $cyc_scale (local.get $o0) (local.get $o0) (i64.const 2))
                          (call $cyc_scale (local.get $o1) (local.get $o1) (i64.const 2))))))))
              (local.set $x2 (i32.add (local.get $x2) (i32.const 1)))
              (br $lx2c)))
          (local.set $k1 (i32.add (local.get $k1) (i32.const 1)))
          (br $lk1c)))
      (local.set $k0 (i32.add (local.get $k0) (i32.const 1)))
      (br $lk0c)))
  (i32.store offset=0 (global.get $SV_SCR) (i32.add (i32.load offset=0 (global.get $SV_CUR)) (i32.const 1)))
  (call $sv_reduce (global.get $SV_SCR) (i32.const 46656))
  (call $sv_copy (global.get $SV_CUR) (global.get $SV_SCR) (i32.const 46656))

  ;; 2 & 3. V_contact + S_shift fused cleanly from SV_CUR -> SV_SCR
  (call $sv_zero (global.get $SV_SCR) (i32.const 46656))
  (local.set $x0 (i32.const 0))
  (block $sx0
    (loop $lsx0
      (br_if $sx0 (i32.ge_u (local.get $x0) (i32.const 18)))
      (local.set $nx0 (select (i32.const 0) (i32.add (local.get $x0) (i32.const 1)) (i32.eq (local.get $x0) (i32.const 17))))
      (local.set $r0 (i32.const 0))
      (block $sr0
        (loop $lsr0
          (br_if $sr0 (i32.ge_u (local.get $r0) (i32.const 2)))
          (local.set $x1 (i32.const 0))
          (block $sx1
            (loop $lsx1
              (br_if $sx1 (i32.ge_u (local.get $x1) (i32.const 18)))
              (local.set $nx1 (select (i32.const 0) (i32.add (local.get $x1) (i32.const 1)) (i32.eq (local.get $x1) (i32.const 17))))
              (local.set $r1 (i32.const 0))
              (block $sr1
                (loop $lsr1
                  (br_if $sr1 (i32.ge_u (local.get $r1) (i32.const 2)))
                  (local.set $x2 (i32.const 0))
                  (block $sx2
                    (loop $lsx2
                      (br_if $sx2 (i32.ge_u (local.get $x2) (i32.const 18)))
                      (local.set $nx2 (select (i32.const 0) (i32.add (local.get $x2) (i32.const 1)) (i32.eq (local.get $x2) (i32.const 17))))
                      (local.set $r2 (i32.const 0))
                      (block $sr2
                        (loop $lsr2
                          (br_if $sr2 (i32.ge_u (local.get $r2) (i32.const 2)))
                          (local.set $idx (call $s3_idx (local.get $x0) (local.get $r0) (local.get $x1) (local.get $r1) (local.get $x2) (local.get $r2)))
                          (local.set $p (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (local.get $idx) (i32.const 6))))
                          (if (i32.eqz (call $cyc_is_zero (local.get $p)))
                            (then
                              (local.set $flip (i32.const 0))
                              (if (i32.and (i32.and (i32.eq (local.get $x1) (local.get $x2)) (i32.and (local.get $r1) (local.get $r2)))
                                           (i32.eq (i32.load8_u (i32.add (global.get $S3_BRIDGE) (local.get $x1))) (i32.const 1)))
                                (then (local.set $flip (i32.xor (local.get $flip) (i32.const 1)))))
                              (if (i32.and (i32.and (i32.eq (local.get $x0) (local.get $x2)) (i32.and (local.get $r0) (local.get $r2)))
                                           (i32.eq (i32.load8_u (i32.add (global.get $S3_BRIDGE) (local.get $x0))) (i32.const 2)))
                                (then (local.set $flip (i32.xor (local.get $flip) (i32.const 1)))))
                              (if (i32.and (i32.and (i32.eq (local.get $x0) (local.get $x1)) (i32.and (local.get $r0) (local.get $r1)))
                                           (i32.eq (i32.load8_u (i32.add (global.get $S3_BRIDGE) (local.get $x0))) (i32.const 3)))
                                (then (local.set $flip (i32.xor (local.get $flip) (i32.const 1)))))
                              (local.set $nidx (call $s3_idx (local.get $nx0) (local.get $r0) (local.get $nx1) (local.get $r1) (local.get $nx2) (local.get $r2)))
                              (local.set $o0 (i32.add (i32.add (global.get $SV_SCR) (i32.const 8)) (i32.shl (local.get $nidx) (i32.const 6))))
                              (if (local.get $flip)
                                (then (call $cyc_neg (local.get $o0) (local.get $p)))
                                (else (call $cyc_copy (local.get $o0) (local.get $p))))))
                          (local.set $r2 (i32.add (local.get $r2) (i32.const 1)))
                          (br $lsr2)))
                      (local.set $x2 (i32.add (local.get $x2) (i32.const 1)))
                      (br $lsx2)))
                  (local.set $r1 (i32.add (local.get $r1) (i32.const 1)))
                  (br $lsr1)))
              (local.set $x1 (i32.add (local.get $x1) (i32.const 1)))
              (br $lsx1)))
          (local.set $r0 (i32.add (local.get $r0) (i32.const 1)))
          (br $lsr0)))
      (local.set $x0 (i32.add (local.get $x0) (i32.const 1)))
      (br $lsx0)))
  (i32.store offset=0 (global.get $SV_SCR) (i32.load offset=0 (global.get $SV_CUR)))
  (call $sv_reduce (global.get $SV_SCR) (i32.const 46656))
  (call $sv_copy (global.get $SV_CUR) (global.get $SV_SCR) (i32.const 46656)))

;; Apply H^(x 2) to (A_0, A_1) at x = 16 (G5)
(func $b3_s3_apply_h_x16 (export "b3_s3_apply_h_x16")
  (local $g i32) (local $k0 i32) (local $k1 i32) (local $k2 i32) (local $i0 i32) (local $i1 i32)
  (local $a0 i32) (local $a1 i32) (local $o0 i32) (local $o1 i32)
  (local.set $g (call $gate_ptr (i32.const 8))) ;; h_std (e=1)
  ;; Track 0 at x0 = 16
  (call $sv_zero (global.get $SV_SCR) (i32.const 46656))
  (local.set $k1 (i32.const 0))
  (block $d1a
    (loop $l1a
      (br_if $d1a (i32.ge_u (local.get $k1) (i32.const 36)))
      (local.set $k2 (i32.const 0))
      (block $d2a
        (loop $l2a
          (br_if $d2a (i32.ge_u (local.get $k2) (i32.const 36)))
          (local.set $i0 (i32.add (i32.mul (i32.add (i32.mul (i32.const 32) (i32.const 36)) (local.get $k1)) (i32.const 36)) (local.get $k2)))
          (local.set $i1 (i32.add (local.get $i0) (i32.const 1296)))
          (local.set $a0 (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (local.get $i0) (i32.const 6))))
          (local.set $a1 (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (local.get $i1) (i32.const 6))))
          (if (i32.or (i32.eqz (call $cyc_is_zero (local.get $a0))) (i32.eqz (call $cyc_is_zero (local.get $a1))))
            (then
              (local.set $o0 (i32.add (i32.add (global.get $SV_SCR) (i32.const 8)) (i32.shl (local.get $i0) (i32.const 6))))
              (local.set $o1 (i32.add (i32.add (global.get $SV_SCR) (i32.const 8)) (i32.shl (local.get $i1) (i32.const 6))))
              (call $apply_2x2_pair (local.get $g) (local.get $a0) (local.get $a1) (local.get $o0) (local.get $o1))))
          (local.set $k2 (i32.add (local.get $k2) (i32.const 1)))
          (br $l2a)))
      (local.set $k1 (i32.add (local.get $k1) (i32.const 1)))
      (br $l1a)))
  (i32.store offset=0 (global.get $SV_SCR) (i32.add (i32.load offset=0 (global.get $SV_CUR)) (i32.const 1)))
  (call $sv_reduce (global.get $SV_SCR) (i32.const 46656))
  (call $sv_copy (global.get $SV_CUR) (global.get $SV_SCR) (i32.const 46656))

  ;; Track 1 at x1 = 16
  (call $sv_zero (global.get $SV_SCR) (i32.const 46656))
  (local.set $k0 (i32.const 0))
  (block $d0b
    (loop $l0b
      (br_if $d0b (i32.ge_u (local.get $k0) (i32.const 36)))
      (local.set $k2 (i32.const 0))
      (block $d2b
        (loop $l2b
          (br_if $d2b (i32.ge_u (local.get $k2) (i32.const 36)))
          (local.set $i0 (i32.add (i32.mul (i32.add (i32.mul (local.get $k0) (i32.const 36)) (i32.const 32)) (i32.const 36)) (local.get $k2)))
          (local.set $i1 (i32.add (local.get $i0) (i32.const 36)))
          (local.set $a0 (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (local.get $i0) (i32.const 6))))
          (local.set $a1 (i32.add (i32.add (global.get $SV_CUR) (i32.const 8)) (i32.shl (local.get $i1) (i32.const 6))))
          (if (i32.or (i32.eqz (call $cyc_is_zero (local.get $a0))) (i32.eqz (call $cyc_is_zero (local.get $a1))))
            (then
              (local.set $o0 (i32.add (i32.add (global.get $SV_SCR) (i32.const 8)) (i32.shl (local.get $i0) (i32.const 6))))
              (local.set $o1 (i32.add (i32.add (global.get $SV_SCR) (i32.const 8)) (i32.shl (local.get $i1) (i32.const 6))))
              (call $apply_2x2_pair (local.get $g) (local.get $a0) (local.get $a1) (local.get $o0) (local.get $o1))))
          (local.set $k2 (i32.add (local.get $k2) (i32.const 1)))
          (br $l2b)))
      (local.set $k0 (i32.add (local.get $k0) (i32.const 1)))
      (br $l0b)))
  (i32.store offset=0 (global.get $SV_SCR) (i32.add (i32.load offset=0 (global.get $SV_CUR)) (i32.const 1)))
  (call $sv_reduce (global.get $SV_SCR) (i32.const 46656))
  (call $sv_copy (global.get $SV_CUR) (global.get $SV_SCR) (i32.const 46656)))

(func $b3_s3_digest (export "b3_s3_digest") (result i64)
  (call $sv_digest (global.get $SV_CUR) (i32.const 46656)))

)
