;; a0_read1r.wat -- SPEC_S1R section 4: the read tier (4,096 flavour modes, the beat, the read, the marks).
;; Uses $HEAD1R $TABLE1R $FLAV1R $BANK1R $MARKS1R (00_memory), S0's $LEDGER and ledger_count (@60).
;; Header (base $HEAD1R): t1r i64 @0, T1r i32 @8, place1r i32 @12, state1r i32 @16, mark_count1r i32 @20,
;; bank_t1r i64 @24, cpp1r f64 @32, p_coarse1r f64 @40, flags1r i32 @48.
;; N0 = f64 bits 0x3FEBB67AE8584CAA.  Axis schedule (a-1, 2 bits per sub-step, sub-step s at bits 2s):
;; 0 1 2 1 0 | 1 2 0 2 1 | 2 0 1 0 2 = 0x21262464.  Size-2 sub-steps are s = 2, 7, 12: mask 0x1084.

;; zero [base, base + bytes) with i32 stores (bytes a multiple of 4; no bulk memory)
(func $r1_clear (param $base i32) (param $bytes i32)
  (local $p i32) (local $end i32)
  (local.set $p (local.get $base))
  (local.set $end (i32.add (local.get $base) (local.get $bytes)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (i32.store (local.get $p) (i32.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 4)))
      (br $l))))

;; copy 98,304 bytes src -> dst by i64 words
(func $r1_copy (param $dst i32) (param $src i32)
  (local $k i32)
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $k) (i32.const 98304)))
      (i64.store (i32.add (local.get $dst) (local.get $k))
        (i64.load (i32.add (local.get $src) (local.get $k))))
      (local.set $k (i32.add (local.get $k) (i32.const 8)))
      (br $l))))

(func $r1_init (export "r1_init") (param $T i32) (param $place i32) (param $flags i32) (result i32)
  (local $i i32) (local $p i32)
  ;; refuse (change nothing) unless T in {16..4096 powers of two}, place in 0..15, flags in 0..3
  (if (i32.eqz (i32.or (i32.or
        (i32.eq (local.get $T) (i32.const 16)) (i32.eq (local.get $T) (i32.const 32)))
      (i32.or (i32.or
        (i32.eq (local.get $T) (i32.const 64)) (i32.eq (local.get $T) (i32.const 128)))
      (i32.or (i32.or
        (i32.eq (local.get $T) (i32.const 256)) (i32.eq (local.get $T) (i32.const 512)))
      (i32.or (i32.or
        (i32.eq (local.get $T) (i32.const 1024)) (i32.eq (local.get $T) (i32.const 2048)))
        (i32.eq (local.get $T) (i32.const 4096)))))))
    (then (return (i32.const 0))))
  (if (i32.gt_u (local.get $place) (i32.const 15)) (then (return (i32.const 0))))
  (if (i32.gt_u (local.get $flags) (i32.const 3)) (then (return (i32.const 0))))
  (call $r1_clear (global.get $HEAD1R) (i32.const 64))
  (call $r1_clear (global.get $FLAV1R) (i32.const 98304))
  (call $r1_clear (global.get $BANK1R) (i32.const 98304))
  (call $r1_clear (global.get $MARKS1R) (i32.const 213044))   ;; 4097 * 52
  ;; the start f = n = (N0, 0.0, 0.5) in every mode
  (local.set $p (global.get $FLAV1R))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (i32.const 4096)))
      (f64.store (local.get $p) (f64.reinterpret_i64 (i64.const 0x3FEBB67AE8584CAA)))
      (f64.store offset=8 (local.get $p) (f64.const 0.0))
      (f64.store offset=16 (local.get $p) (f64.const 0.5))
      (local.set $p (i32.add (local.get $p) (i32.const 24)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (i32.store offset=8 (global.get $HEAD1R) (local.get $T))
  (i32.store offset=12 (global.get $HEAD1R) (local.get $place))
  (i32.store offset=48 (global.get $HEAD1R) (local.get $flags))
  (f64.store offset=32 (global.get $HEAD1R) (f64.const 1.0))
  (i32.store offset=60 (i32.const 0) (i32.const 0))   ;; ledger_count
  (i32.const 1))

(func $r1_set_view (export "r1_set_view") (param $cpp f64)
  (f64.store offset=32 (global.get $HEAD1R) (local.get $cpp)))

;; ledger row (t = t1r, tier = 16, dir, quantity, price = cpp1r); stops at 256 rows (as $w3_post)
(func $r1_post (param $dir i32) (param $quantity f64)
  (local $c i32) (local $row i32)
  (local.set $c (i32.load offset=60 (i32.const 0)))
  (if (i32.ge_u (local.get $c) (i32.const 256)) (then (return)))
  (local.set $row (i32.add (global.get $LEDGER) (i32.shl (local.get $c) (i32.const 5))))
  (i64.store offset=0 (local.get $row) (i64.load (global.get $HEAD1R)))
  (i32.store offset=8 (local.get $row) (i32.const 16))
  (i32.store offset=12 (local.get $row) (local.get $dir))
  (f64.store offset=16 (local.get $row) (local.get $quantity))
  (f64.store offset=24 (local.get $row) (f64.load offset=32 (global.get $HEAD1R)))
  (i32.store offset=60 (i32.const 0) (i32.add (local.get $c) (i32.const 1))))

;; SPEC section 2, the reading: P = S / 4096.0, S the sum in index order from 0.0 of (f_0*N0 + f_2*0.5)
(func $r1_P (result f64)
  (local $s f64) (local $p i32) (local $end i32)
  (local.set $s (f64.const 0.0))
  (local.set $p (global.get $FLAV1R))
  (local.set $end (i32.add (global.get $FLAV1R) (i32.const 98304)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $s
        (f64.add (local.get $s)
          (f64.add
            (f64.mul (f64.load (local.get $p)) (f64.reinterpret_i64 (i64.const 0x3FEBB67AE8584CAA)))
            (f64.mul (f64.load offset=16 (local.get $p)) (f64.const 0.5)))))
      (local.set $p (i32.add (local.get $p) (i32.const 24)))
      (br $l)))
  (f64.div (local.get $s) (f64.const 4096.0)))

;; SPEC section 2: one beat t (i64), mode by mode in index order: fifteen sub-steps and the read at place1r
(func $r1_beat (param $t i64)
  (local $Tf f64) (local $x f64) (local $delta f64) (local $h f64) (local $e f64)
  (local $i i32) (local $s i32) (local $p i32) (local $place i32) (local $fl i32) (local $skip i32)
  (local $axis i32) (local $c1 i32) (local $m i32)
  (local $f0 f64) (local $f1 f64) (local $f2 f64)
  (local $u f64) (local $q f64) (local $w f64) (local $cc f64) (local $ss f64)
  (local $d f64) (local $p0 f64) (local $p2 f64) (local $nf0 f64)
  (local.set $Tf (f64.convert_i32_s (i32.load offset=8 (global.get $HEAD1R))))
  (local.set $place (i32.load offset=12 (global.get $HEAD1R)))
  (local.set $fl (i32.load offset=48 (global.get $HEAD1R)))
  (local.set $x (f64.div (f64.convert_i64_s (local.get $t)) (local.get $Tf)))
  (if (i32.and (local.get $fl) (i32.const 1)) (then (local.set $x (f64.const 0.0))))
  (local.set $skip (i32.and (i32.shr_u (local.get $fl) (i32.const 1)) (i32.const 1)))
  ;; delta = (PHI / f64(T)) * (1.0 + x); h = (2.0 / f64(T)) * (1.5 - x); PHI = 2.0
  (local.set $delta
    (f64.mul (f64.div (f64.const 2.0) (local.get $Tf)) (f64.add (f64.const 1.0) (local.get $x))))
  (local.set $h
    (f64.mul (f64.div (f64.const 2.0) (local.get $Tf)) (f64.sub (f64.const 1.5) (local.get $x))))
  ;; e = (1.0 - 0.5*h) / (1.0 + 0.5*h)
  (local.set $e
    (f64.div
      (f64.sub (f64.const 1.0) (f64.mul (f64.const 0.5) (local.get $h)))
      (f64.add (f64.const 1.0) (f64.mul (f64.const 0.5) (local.get $h)))))
  (local.set $p (global.get $FLAV1R))
  (block $done
   (loop $modes
    (br_if $done (i32.ge_u (local.get $i) (i32.const 4096)))
    (local.set $f0 (f64.load (local.get $p)))
    (local.set $f1 (f64.load offset=8 (local.get $p)))
    (local.set $f2 (f64.load offset=16 (local.get $p)))
    (local.set $s (i32.const 0))
    ;; s = 0..15: at the top of iteration s the read falls if s = place1r; sub-step s runs for s < 15
    (block $sd
     (loop $sl
      (if (i32.and (i32.eq (local.get $s) (local.get $place)) (i32.eqz (local.get $skip)))
        (then
          (local.set $d
            (f64.add
              (f64.mul (local.get $f0) (f64.reinterpret_i64 (i64.const 0x3FEBB67AE8584CAA)))
              (f64.mul (local.get $f2) (f64.const 0.5))))
          (local.set $p0 (f64.mul (f64.reinterpret_i64 (i64.const 0x3FEBB67AE8584CAA)) (local.get $d)))
          (local.set $p2 (f64.mul (f64.const 0.5) (local.get $d)))
          (local.set $f0
            (f64.add (local.get $p0)
              (f64.mul (local.get $e) (f64.sub (local.get $f0) (local.get $p0)))))
          (local.set $f1 (f64.mul (local.get $e) (local.get $f1)))
          (local.set $f2
            (f64.add (local.get $p2)
              (f64.mul (local.get $e) (f64.sub (local.get $f2) (local.get $p2)))))))
      (br_if $sd (i32.eq (local.get $s) (i32.const 15)))
      ;; sub-step s: axis a-1 from the packed schedule, size from the mask 0x1084
      (local.set $axis
        (i32.and (i32.shr_u (i32.const 0x21262464) (i32.shl (local.get $s) (i32.const 1))) (i32.const 3)))
      (local.set $c1
        (i32.and (i32.shr_u (i32.const 0x1084) (local.get $s)) (i32.const 1)))
      (local.set $m
        (i32.and (i32.shr_u (local.get $i) (i32.shl (local.get $axis) (i32.const 2))) (i32.const 15)))
      ;; u = 0.5 * (delta * G[c-1][m_a])
      (local.set $u
        (f64.mul (f64.const 0.5)
          (f64.mul (local.get $delta)
            (f64.load
              (i32.add (global.get $TABLE1R)
                (i32.shl
                  (i32.add (i32.shl (local.get $c1) (i32.const 4)) (local.get $m))
                  (i32.const 3)))))))
      (local.set $q (f64.mul (local.get $u) (local.get $u)))
      (local.set $w (f64.add (f64.const 1.0) (local.get $q)))
      (local.set $cc (f64.div (f64.sub (f64.const 1.0) (local.get $q)) (local.get $w)))
      (local.set $ss (f64.div (f64.add (local.get $u) (local.get $u)) (local.get $w)))
      (local.set $nf0
        (f64.sub (f64.mul (local.get $cc) (local.get $f0)) (f64.mul (local.get $ss) (local.get $f1))))
      (local.set $f1
        (f64.add (f64.mul (local.get $ss) (local.get $f0)) (f64.mul (local.get $cc) (local.get $f1))))
      (local.set $f0 (local.get $nf0))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $sl)))
    (f64.store (local.get $p) (local.get $f0))
    (f64.store offset=8 (local.get $p) (local.get $f1))
    (f64.store offset=16 (local.get $p) (local.get $f2))
    (local.set $p (i32.add (local.get $p) (i32.const 24)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $modes))))

;; one 52-byte record at MARKS1R + mark_count1r*52; bumps mark_count1r. angle = detail = variant = 0.
(func $r1_write (param $px f64) (param $py f64) (param $pz f64)
  (param $sx f64) (param $sy f64) (param $sz f64) (param $ax f64)
  (param $alpha i32) (param $tag i32) (param $kind i32) (param $flags i32)
  (local $p i32)
  (local.set $p
    (i32.add (global.get $MARKS1R) (i32.mul (i32.load offset=20 (global.get $HEAD1R)) (i32.const 52))))
  (i64.store (local.get $p) (i64.const 0))
  (i64.store offset=8 (local.get $p) (i64.const 0))
  (i64.store offset=16 (local.get $p) (i64.const 0))
  (i64.store offset=24 (local.get $p) (i64.const 0))
  (i64.store offset=32 (local.get $p) (i64.const 0))
  (i64.store offset=40 (local.get $p) (i64.const 0))
  (i32.store offset=48 (local.get $p) (i32.const 0))
  (f32.store offset=0 (local.get $p) (f32.demote_f64 (local.get $px)))
  (f32.store offset=4 (local.get $p) (f32.demote_f64 (local.get $py)))
  (f32.store offset=8 (local.get $p) (f32.demote_f64 (local.get $pz)))
  (f32.store offset=12 (local.get $p) (f32.demote_f64 (local.get $sx)))
  (f32.store offset=16 (local.get $p) (f32.demote_f64 (local.get $sy)))
  (f32.store offset=20 (local.get $p) (f32.demote_f64 (local.get $sz)))
  (f32.store offset=24 (local.get $p) (f32.demote_f64 (local.get $ax)))
  (i32.store8 offset=40 (local.get $p) (i32.const 255))
  (i32.store8 offset=41 (local.get $p) (i32.const 255))
  (i32.store8 offset=42 (local.get $p) (i32.const 255))
  (i32.store8 offset=43 (local.get $p) (local.get $alpha))
  (i32.store offset=44 (local.get $p) (local.get $tag))
  (i32.store8 offset=48 (local.get $p) (local.get $kind))
  (i32.store8 offset=50 (local.get $p) (local.get $flags))
  (i32.store offset=20 (global.get $HEAD1R)
    (i32.add (i32.load offset=20 (global.get $HEAD1R)) (i32.const 1))))

(func $r1_marks
  (local $i i32) (local $p i32) (local $w f64)
  (i32.store offset=20 (global.get $HEAD1R) (i32.const 0))
  (if (i32.eqz (i32.load offset=16 (global.get $HEAD1R)))
    (then
      (local.set $p (global.get $FLAV1R))
      (block $d
        (loop $l
          (br_if $d (i32.ge_u (local.get $i) (i32.const 4096)))
          (local.set $w
            (f64.add
              (f64.mul (f64.load (local.get $p)) (f64.reinterpret_i64 (i64.const 0x3FEBB67AE8584CAA)))
              (f64.mul (f64.load offset=16 (local.get $p)) (f64.const 0.5))))
          (call $r1_write
            (f64.convert_i32_s (i32.sub (i32.and (local.get $i) (i32.const 15)) (i32.const 8)))
            (f64.convert_i32_s
              (i32.sub (i32.and (i32.shr_u (local.get $i) (i32.const 4)) (i32.const 15)) (i32.const 8)))
            (f64.convert_i32_s (i32.sub (i32.shr_u (local.get $i) (i32.const 8)) (i32.const 8)))
            (f64.const 1.0) (f64.const 1.0) (f64.const 1.0)
            (local.get $w)
            (i32.trunc_f64_u
              (f64.mul (f64.min (f64.max (local.get $w) (f64.const 0.0)) (f64.const 1.0)) (f64.const 255.0)))
            (i32.const 0) (i32.const 5) (i32.const 0))
          (local.set $p (i32.add (local.get $p) (i32.const 24)))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $l)))))
  ;; the holon, always, last: kind 7 (Sphere), size (8,8,8), aux f32(r1_p), tag 1, flags = 1 | state1r << 1
  (call $r1_write
    (f64.const 0.0) (f64.const 0.0) (f64.const 0.0)
    (f64.const 8.0) (f64.const 8.0) (f64.const 8.0)
    (call $r1_p)
    (i32.const 255) (i32.const 1) (i32.const 7)
    (i32.or (i32.const 1) (i32.shl (i32.load offset=16 (global.get $HEAD1R)) (i32.const 1)))))

(func $r1_frame (export "r1_frame") (param $n i32) (result i32)
  (local $target i64) (local $k i32)
  ;; 1. the view: coarsen or refine
  (if (i32.eqz (i32.load offset=16 (global.get $HEAD1R)))
    (then
      (if (f64.gt (f64.load offset=32 (global.get $HEAD1R)) (f64.const 1.0))
        (then
          (f64.store offset=40 (global.get $HEAD1R) (call $r1_P))
          (call $r1_copy (global.get $BANK1R) (global.get $FLAV1R))
          (i64.store offset=24 (global.get $HEAD1R) (i64.load (global.get $HEAD1R)))
          (i32.store offset=16 (global.get $HEAD1R) (i32.const 1))
          (call $r1_post (i32.const 1) (call $r1_P)))))
    (else
      (if (f64.le (f64.load offset=32 (global.get $HEAD1R)) (f64.const 1.0))
        (then
          (local.set $target (i64.load (global.get $HEAD1R)))
          (call $r1_copy (global.get $FLAV1R) (global.get $BANK1R))
          (i64.store (global.get $HEAD1R) (i64.load offset=24 (global.get $HEAD1R)))
          (block $rd
            (loop $rl
              (br_if $rd (i64.ge_u (i64.load (global.get $HEAD1R)) (local.get $target)))
              (call $r1_beat (i64.load (global.get $HEAD1R)))
              (i64.store (global.get $HEAD1R)
                (i64.add (i64.load (global.get $HEAD1R)) (i64.const 1)))
              (br $rl)))
          (i32.store offset=16 (global.get $HEAD1R) (i32.const 0))
          (call $r1_post (i32.const 2) (call $r1_P))))))
  ;; 2. n <- min(n, T1r - wrap(t1r)); negative -> 0
  (local.set $k
    (i32.sub (i32.load offset=8 (global.get $HEAD1R)) (i32.wrap_i64 (i64.load (global.get $HEAD1R)))))
  (if (i32.gt_s (local.get $n) (local.get $k)) (then (local.set $n (local.get $k))))
  (if (i32.lt_s (local.get $n) (i32.const 0)) (then (local.set $n (i32.const 0))))
  ;; 3. fine: n beats, each followed by t1r + 1; coarse: t1r + n
  (if (i32.eqz (i32.load offset=16 (global.get $HEAD1R)))
    (then
      (block $fd
        (loop $fl
          (br_if $fd (i32.eqz (local.get $n)))
          (call $r1_beat (i64.load (global.get $HEAD1R)))
          (i64.store (global.get $HEAD1R)
            (i64.add (i64.load (global.get $HEAD1R)) (i64.const 1)))
          (local.set $n (i32.sub (local.get $n) (i32.const 1)))
          (br $fl))))
    (else
      (i64.store (global.get $HEAD1R)
        (i64.add (i64.load (global.get $HEAD1R)) (i64.extend_i32_s (local.get $n))))))
  ;; 4. marks
  (call $r1_marks)
  (i32.load offset=20 (global.get $HEAD1R)))

(func $r1_p (export "r1_p") (result f64)
  (if (result f64) (i32.eqz (i32.load offset=16 (global.get $HEAD1R)))
    (then (call $r1_P))
    (else (f64.load offset=40 (global.get $HEAD1R)))))

(func $r1_t (export "r1_t") (result i64)
  (i64.load (global.get $HEAD1R)))

;; FNV-1a 64 over [base, base + len)
(func $r1_fnv (param $base i32) (param $len i32) (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (local.get $base))
  (local.set $end (i32.add (local.get $base) (local.get $len)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l)))
  (local.get $h))

(func $r1_digest (export "r1_digest") (result i64)
  (call $r1_fnv (global.get $FLAV1R) (i32.const 98304)))

(func $r1_marks_digest (export "r1_marks_digest") (result i64)
  (call $r1_fnv (global.get $MARKS1R)
    (i32.mul (i32.load offset=20 (global.get $HEAD1R)) (i32.const 52))))

;; the largest (f_0*f_0 + f_1*f_1) + f_2*f_2 over the modes, from 0.0, by f64.max in index order
(func $r1_norm_max (export "r1_norm_max") (result f64)
  (local $a f64) (local $p i32) (local $end i32) (local $f0 f64) (local $f1 f64) (local $f2 f64)
  (local.set $p (global.get $FLAV1R))
  (local.set $end (i32.add (global.get $FLAV1R) (i32.const 98304)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $f0 (f64.load (local.get $p)))
      (local.set $f1 (f64.load offset=8 (local.get $p)))
      (local.set $f2 (f64.load offset=16 (local.get $p)))
      (local.set $a
        (f64.max (local.get $a)
          (f64.add
            (f64.add (f64.mul (local.get $f0) (local.get $f0)) (f64.mul (local.get $f1) (local.get $f1)))
            (f64.mul (local.get $f2) (local.get $f2)))))
      (local.set $p (i32.add (local.get $p) (i32.const 24)))
      (br $l)))
  (local.get $a))
