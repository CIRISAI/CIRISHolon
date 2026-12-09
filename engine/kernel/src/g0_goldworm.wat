;; g0_goldworm.wat -- SPEC_GOLDWORM (lane GW): RATCHET's traced GoldWorm forward pass as the kernel's one trace, f32.
;; Hand-written against the contract (engine/kernel/SPEC_GOLDWORM.md, sections 3 to 6), with the operations, operands and
;; order of RATCHET's trace_engine at d60123e7 (engine/vendor/trace_engine/src/lib.rs, the referee's import). No fused
;; multiply-add, no SIMD, no imports, no memory.* instruction; every sum from +0.0 in the stated order.
;;
;; The primitives carry no gw_ prefix (section 6, "Fragments"): $osum_dot_f32, $read_axis_f32, $exp_f32, $tanh_f32,
;; $gelu_f32, $trace_term_f32. GW's own functions and exports follow. The hash is 01_splitmix.wat's $sm64_at (ruling 2).
;;
;; Memory (section 5, offsets from $HEADGW, declared in the memory fragment: 0x4360000 joined, 0x10000 in gw.wasm):
;; header 0x0 (core_ok 0, q 4, atoms 8, pos 12, poisoned 16, refusals 20, nfloats 24, why 28); OFFS 0x100 (76 i32);
;; LOGITS 0x400; OUTC 0x800; SCRATCH 0x1000 (X 0x0, H 0x300, QKV 0x600, O 0xF00, S 0x1200, XH 0x1600, HQ 0x1900, C 0x1A00,
;; ZC 0x1B00, YC 0x1C00, E 0x1D00, HN 0x1E00, ACR 0x2100, ROUT 0x2400); PROBE 0x4000 (PA 0x4000, PB 0x4C00);
;; STATES 0x6000 (13 x 192); RD 0x9000 (out 0x9000, across 0x9C00); ONES 0xA800; KC 0x10000; VC 0x130000; CORE 0x250000.
;; Refusal codes (why): 1 no core, 2 byte, 3 full, 4 poisoned, 5 non-finite logit, 6 shape, 7 non-finite core, 8 index,
;; 9 probe.

;; ---------------------------------------------------------------------------------------------
;; the primitives

;; DOT(a, sa, b, sb, n): s = +0.0; s = s + (a[i sa] * b[i sb]) for i = 0 .. n-1 (lib.rs sum_dot). Strides in elements.
(func $osum_dot_f32 (param $a i32) (param $sa i32) (param $b i32) (param $sb i32) (param $n i32) (result f32)
  (local $s f32) (local $i i32)
  (local.set $s (f32.const 0))
  (local.set $sa (i32.shl (local.get $sa) (i32.const 2)))
  (local.set $sb (i32.shl (local.get $sb) (i32.const 2)))
  (block $done
    (loop $l
      (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $s (f32.add (local.get $s) (f32.mul (f32.load (local.get $a)) (f32.load (local.get $b)))))
      (local.set $a (i32.add (local.get $a) (local.get $sa)))
      (local.set $b (i32.add (local.get $b) (local.get $sb)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (local.get $s))

;; The read about an axis a given unnormalised, R_(a/|a|)(e) f (Read.lean's read; section 3, item 3):
;; s = DOT(a, f); aa = DOT(a, a); d = s / aa; along_i = a_i * d; across_i = f_i - along_i; out_i = along_i + e * across_i.
(func $read_axis_f32 (param $f i32) (param $a i32) (param $e f32) (param $n i32) (param $out i32) (param $across i32)
  (local $d f32) (local $i i32) (local $o i32) (local $along f32) (local $ac f32)
  (local.set $d (f32.div (call $osum_dot_f32 (local.get $a) (i32.const 1) (local.get $f) (i32.const 1) (local.get $n))
                         (call $osum_dot_f32 (local.get $a) (i32.const 1) (local.get $a) (i32.const 1) (local.get $n))))
  (block $done
    (loop $l
      (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $o (i32.shl (local.get $i) (i32.const 2)))
      (local.set $along (f32.mul (f32.load (i32.add (local.get $a) (local.get $o))) (local.get $d)))
      (local.set $ac (f32.sub (f32.load (i32.add (local.get $f) (local.get $o))) (local.get $along)))
      (f32.store (i32.add (local.get $across) (local.get $o)) (local.get $ac))
      (f32.store (i32.add (local.get $out) (local.get $o)) (f32.add (local.get $along) (f32.mul (local.get $e) (local.get $ac))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l))))

;; EXP(x), lib.rs exp_ bit for bit (section 3): a NaN returns itself before the conversion (which would trap).
(func $exp_f32 (param $x f32) (result f32)
  (local $k f32) (local $r f32) (local $p f32) (local $ki i32)
  (if (f32.ne (local.get $x) (local.get $x)) (then (return (local.get $x))))
  ;; XLO 0xC2AE999A, XHI 0x42B16666
  (if (f32.lt (local.get $x) (f32.const -0x1.5d3334p+6)) (then (return (f32.const 0))))
  (if (f32.gt (local.get $x) (f32.const 0x1.62ccccp+6)) (then (return (f32.const inf))))
  ;; k = floor((x * LOG2E) + 0.5), LOG2E 0x3FB8AA3B
  (local.set $k (f32.floor (f32.add (f32.mul (local.get $x) (f32.const 0x1.715476p+0)) (f32.const 0.5))))
  ;; r = (x - (k * LN2HI)) - (k * LN2LO), LN2HI 0x3F317200, LN2LO 0x35BFBE8E
  (local.set $r (f32.sub (f32.sub (local.get $x) (f32.mul (local.get $k) (f32.const 0x1.62e4p-1)))
                         (f32.mul (local.get $k) (f32.const 0x1.7f7d1cp-20))))
  ;; p = 1 + r (1 + r (C2 + r (C3 + r (C4 + r (C5 + r (C6 + r C7)))))), innermost first
  (local.set $p (f32.mul (local.get $r) (f32.const 0x1.a01a02p-13)))                          ;; C7 0x39500D01
  (local.set $p (f32.mul (local.get $r) (f32.add (f32.const 0x1.6c16c2p-10) (local.get $p))))  ;; C6 0x3AB60B61
  (local.set $p (f32.mul (local.get $r) (f32.add (f32.const 0x1.111112p-7) (local.get $p))))   ;; C5 0x3C088889
  (local.set $p (f32.mul (local.get $r) (f32.add (f32.const 0x1.555556p-5) (local.get $p))))   ;; C4 0x3D2AAAAB
  (local.set $p (f32.mul (local.get $r) (f32.add (f32.const 0x1.555556p-3) (local.get $p))))   ;; C3 0x3E2AAAAB
  (local.set $p (f32.mul (local.get $r) (f32.add (f32.const 0.5) (local.get $p))))             ;; C2
  (local.set $p (f32.mul (local.get $r) (f32.add (f32.const 1) (local.get $p))))
  (local.set $p (f32.add (f32.const 1) (local.get $p)))
  (local.set $ki (i32.trunc_f32_s (local.get $k)))
  (if (result f32) (i32.lt_s (local.get $ki) (i32.const -126))
    (then (f32.mul (f32.mul (local.get $p)
                            (f32.reinterpret_i32 (i32.shl (i32.add (local.get $ki) (i32.const 253)) (i32.const 23))))
                   (f32.reinterpret_i32 (i32.const 0x00800000))))
    (else (f32.mul (local.get $p)
                   (f32.reinterpret_i32 (i32.shl (i32.add (local.get $ki) (i32.const 127)) (i32.const 23)))))))

;; TANH(y) = 1.0 - (2.0 / (EXP(2.0 * y) + 1.0)) (lib.rs tanh_)
(func $tanh_f32 (param $y f32) (result f32)
  (f32.sub (f32.const 1)
           (f32.div (f32.const 2) (f32.add (call $exp_f32 (f32.mul (f32.const 2) (local.get $y))) (f32.const 1)))))

;; GELU(a) = (0.5 * a) * (1.0 + TANH(GELU_K * (a + (((GELU_A * a) * a) * a)))) (lib.rs gelu); GELU_K 0x3F4C422A, GELU_A 0x3D372713
(func $gelu_f32 (param $a f32) (result f32)
  (f32.mul (f32.mul (f32.const 0.5) (local.get $a))
           (f32.add (f32.const 1)
                    (call $tanh_f32
                      (f32.mul (f32.const 0x1.988454p-1)
                               (f32.add (local.get $a)
                                        (f32.mul (f32.mul (f32.mul (f32.const 0x1.6e4e26p-5) (local.get $a)) (local.get $a))
                                                 (local.get $a))))))))

;; The contract's term (section 1, part 3): row idx = h rem_u atoms of the pool (q floats a row), negated where h's top bit is
;; set; out[i] = r where first, else out[i] = out[i] + r.
(func $trace_term_f32 (param $h i64) (param $pool i32) (param $q i32) (param $atoms i32) (param $out i32) (param $first i32)
  (local $row i32) (local $neg i32) (local $i i32) (local $r f32) (local $o i32)
  (local.set $row (i32.add (local.get $pool)
    (i32.shl (i32.mul (i32.wrap_i64 (i64.rem_u (local.get $h) (i64.extend_i32_u (local.get $atoms)))) (local.get $q))
             (i32.const 2))))
  (local.set $neg (i32.wrap_i64 (i64.shr_u (local.get $h) (i64.const 63))))
  (block $done
    (loop $l
      (br_if $done (i32.ge_u (local.get $i) (local.get $q)))
      (local.set $o (i32.shl (local.get $i) (i32.const 2)))
      (local.set $r (f32.load (i32.add (local.get $row) (local.get $o))))
      (if (local.get $neg) (then (local.set $r (f32.neg (local.get $r)))))
      (if (local.get $first)
        (then (f32.store (i32.add (local.get $out) (local.get $o)) (local.get $r)))
        (else (f32.store (i32.add (local.get $out) (local.get $o))
                         (f32.add (f32.load (i32.add (local.get $out) (local.get $o))) (local.get $r)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l))))

;; ---------------------------------------------------------------------------------------------
;; lane GW

;; $HEADGW + off
(func $gw_a (param $off i32) (result i32)
  (i32.add (global.get $HEADGW) (local.get $off)))

;; tensor i's byte address in CORE (OFFS)
(func $gw_t (param $i i32) (result i32)
  (i32.load (i32.add (global.get $HEADGW) (i32.add (i32.const 0x100) (i32.shl (local.get $i) (i32.const 2))))))

(func $gw_refuse (param $w i32)
  (i32.store offset=20 (global.get $HEADGW) (i32.add (i32.load offset=20 (global.get $HEADGW)) (i32.const 1)))
  (i32.store offset=28 (global.get $HEADGW) (local.get $w)))

;; zero [a, a + bytes), bytes a multiple of 4
(func $gw_zero (param $a i32) (param $bytes i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $a) (local.get $bytes)))
  (block $done
    (loop $l
      (br_if $done (i32.ge_u (local.get $a) (local.get $end)))
      (i32.store (local.get $a) (i32.const 0))
      (local.set $a (i32.add (local.get $a) (i32.const 4)))
      (br $l))))

;; 1 where the f32 at a is finite (exponent field not 0xFF), an integer test
(func $gw_finite_at (param $a i32) (result i32)
  (i32.ne (i32.and (i32.load (local.get $a)) (i32.const 0x7F800000)) (i32.const 0x7F800000)))

;; 1 where every one of n f32 from a is finite
(func $gw_all_finite (param $a i32) (param $n i32) (result i32)
  (local $i i32)
  (block $done
    (loop $l
      (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
      (if (i32.eqz (call $gw_finite_at (i32.add (local.get $a) (i32.shl (local.get $i) (i32.const 2)))))
        (then (return (i32.const 0))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (i32.const 1))

;; LN(x, w, b) into out (section 3): the read R_u(0) about ONES at n = 192 (its across part into ACR), then
;; var = DOT(ACR, ACR, 192) / 192.0, r = 1.0 / sqrt(var + EPS), out_i = ((ACR_i * r) * w_i) + b_i. EPS 0x3727C5AC.
(func $gw_ln (param $x i32) (param $w i32) (param $b i32) (param $out i32)
  (local $acr i32) (local $r f32) (local $i i32) (local $o i32)
  (local.set $acr (call $gw_a (i32.const 0x3100)))
  (call $read_axis_f32 (local.get $x) (call $gw_a (i32.const 0xA800)) (f32.const 0) (i32.const 192)
                       (call $gw_a (i32.const 0x3400)) (local.get $acr))
  (local.set $r (f32.div (f32.const 1)
    (f32.sqrt (f32.add (f32.div (call $osum_dot_f32 (local.get $acr) (i32.const 1) (local.get $acr) (i32.const 1) (i32.const 192))
                                (f32.const 192))
                       (f32.const 0x1.4f8b58p-17)))))
  (block $done
    (loop $l
      (br_if $done (i32.ge_u (local.get $i) (i32.const 192)))
      (local.set $o (i32.shl (local.get $i) (i32.const 2)))
      (f32.store (i32.add (local.get $out) (local.get $o))
        (f32.add (f32.mul (f32.mul (f32.load (i32.add (local.get $acr) (local.get $o))) (local.get $r))
                          (f32.load (i32.add (local.get $w) (local.get $o))))
                 (f32.load (i32.add (local.get $b) (local.get $o)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l))))

;; CODE(pool, l, side, n) into out (lib.rs Engine::trace): for j = 0 .. 3, h = $sm64_at((l << 40) | (side << 32) | (n << 8) | j, 1)
(func $gw_code (param $pool i32) (param $l i32) (param $side i32) (param $n i32) (param $out i32)
  (local $j i32) (local $key i64)
  (local.set $key (i64.or (i64.or (i64.shl (i64.extend_i32_u (local.get $l)) (i64.const 40))
                                  (i64.shl (i64.extend_i32_u (local.get $side)) (i64.const 32)))
                          (i64.shl (i64.extend_i32_u (local.get $n)) (i64.const 8))))
  (block $done
    (loop $lp
      (br_if $done (i32.ge_u (local.get $j) (i32.const 4)))
      (call $trace_term_f32
        (call $sm64_at (i64.or (local.get $key) (i64.extend_i32_u (local.get $j))) (i64.const 1))
        (local.get $pool) (i32.load offset=4 (global.get $HEADGW)) (i32.load offset=8 (global.get $HEADGW))
        (local.get $out) (i32.eqz (local.get $j)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lp))))

;; store the 192-wide X into STATES[w]
(func $gw_keep (param $w i32)
  (local $src i32) (local $dst i32) (local $i i32)
  (local.set $src (call $gw_a (i32.const 0x1000)))
  (local.set $dst (call $gw_a (i32.add (i32.const 0x6000) (i32.mul (local.get $w) (i32.const 768)))))
  (block $done
    (loop $l
      (br_if $done (i32.ge_u (local.get $i) (i32.const 768)))
      (f32.store (i32.add (local.get $dst) (local.get $i)) (f32.load (i32.add (local.get $src) (local.get $i))))
      (local.set $i (i32.add (local.get $i) (i32.const 4)))
      (br $l))))

;; block l's attention at position p (section 4, items 2.1 to 2.5)
(func $gw_attn (param $l i32) (param $p i32)
  (local $bi i32) (local $x i32) (local $h i32) (local $qkv i32) (local $o i32) (local $s i32)
  (local $kc i32) (local $vc i32) (local $wq i32) (local $wp i32) (local $sc f32)
  (local $i i32) (local $t i32) (local $hh i32) (local $n i32) (local $mx f32) (local $z f32) (local $v f32)
  (local.set $bi (i32.add (i32.const 4) (i32.mul (local.get $l) (i32.const 12))))
  (local.set $x (call $gw_a (i32.const 0x1000)))
  (local.set $h (call $gw_a (i32.const 0x1300)))
  (local.set $qkv (call $gw_a (i32.const 0x1600)))
  (local.set $o (call $gw_a (i32.const 0x1F00)))
  (local.set $s (call $gw_a (i32.const 0x2200)))
  ;; KC[l][0], VC[l][0]
  (local.set $kc (call $gw_a (i32.add (i32.const 0x10000) (i32.mul (local.get $l) (i32.const 196608)))))
  (local.set $vc (call $gw_a (i32.add (i32.const 0x130000) (i32.mul (local.get $l) (i32.const 196608)))))
  ;; h = LN(x, ln1_w, ln1_b)
  (call $gw_ln (local.get $x) (call $gw_t (local.get $bi)) (call $gw_t (i32.add (local.get $bi) (i32.const 1))) (local.get $h))
  ;; qkv[o] = DOT(qkv_w[o * 192 ..], h, 192)
  (local.set $wq (call $gw_t (i32.add (local.get $bi) (i32.const 2))))
  (local.set $i (i32.const 0))
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $i) (i32.const 576)))
      (f32.store (i32.add (local.get $qkv) (i32.shl (local.get $i) (i32.const 2)))
        (call $osum_dot_f32 (i32.add (local.get $wq) (i32.mul (local.get $i) (i32.const 768))) (i32.const 1)
                            (local.get $h) (i32.const 1) (i32.const 192)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l1)))
  ;; KC[l][p][i] = qkv[192 + i], VC[l][p][i] = qkv[384 + i]
  (local.set $i (i32.const 0))
  (block $d2
    (loop $l2
      (br_if $d2 (i32.ge_u (local.get $i) (i32.const 768)))
      (f32.store (i32.add (i32.add (local.get $kc) (i32.mul (local.get $p) (i32.const 768))) (local.get $i))
                 (f32.load (i32.add (i32.add (local.get $qkv) (i32.const 768)) (local.get $i))))
      (f32.store (i32.add (i32.add (local.get $vc) (i32.mul (local.get $p) (i32.const 768))) (local.get $i))
                 (f32.load (i32.add (i32.add (local.get $qkv) (i32.const 1536)) (local.get $i))))
      (local.set $i (i32.add (local.get $i) (i32.const 4)))
      (br $l2)))
  ;; SC = 1.0 / sqrt(48.0), as lib.rs forms it
  (local.set $sc (f32.div (f32.const 1) (f32.sqrt (f32.const 48))))
  (local.set $n (i32.add (local.get $p) (i32.const 1)))
  (local.set $hh (i32.const 0))
  (block $dh
    (loop $lh
      (br_if $dh (i32.ge_u (local.get $hh) (i32.const 4)))
      ;; s_t = DOT(qkv[48 hh ..], KC[l][t][48 hh ..], 48) * SC
      (local.set $t (i32.const 0))
      (block $d3
        (loop $l3
          (br_if $d3 (i32.ge_u (local.get $t) (local.get $n)))
          (f32.store (i32.add (local.get $s) (i32.shl (local.get $t) (i32.const 2)))
            (f32.mul (call $osum_dot_f32 (i32.add (local.get $qkv) (i32.mul (local.get $hh) (i32.const 192))) (i32.const 1)
                                         (i32.add (i32.add (local.get $kc) (i32.mul (local.get $t) (i32.const 768)))
                                                  (i32.mul (local.get $hh) (i32.const 192)))
                                         (i32.const 1) (i32.const 48))
                     (local.get $sc)))
          (local.set $t (i32.add (local.get $t) (i32.const 1)))
          (br $l3)))
      ;; mx = -inf; mx = s_t where s_t > mx, in t order
      (local.set $mx (f32.const -inf))
      (local.set $t (i32.const 0))
      (block $d4
        (loop $l4
          (br_if $d4 (i32.ge_u (local.get $t) (local.get $n)))
          (local.set $v (f32.load (i32.add (local.get $s) (i32.shl (local.get $t) (i32.const 2)))))
          (if (f32.gt (local.get $v) (local.get $mx)) (then (local.set $mx (local.get $v))))
          (local.set $t (i32.add (local.get $t) (i32.const 1)))
          (br $l4)))
      ;; S_t = EXP(s_t - mx); z = +0.0, z = z + S_t in t order
      (local.set $z (f32.const 0))
      (local.set $t (i32.const 0))
      (block $d5
        (loop $l5
          (br_if $d5 (i32.ge_u (local.get $t) (local.get $n)))
          (local.set $v (call $exp_f32 (f32.sub (f32.load (i32.add (local.get $s) (i32.shl (local.get $t) (i32.const 2))))
                                                (local.get $mx))))
          (f32.store (i32.add (local.get $s) (i32.shl (local.get $t) (i32.const 2))) (local.get $v))
          (local.set $z (f32.add (local.get $z) (local.get $v)))
          (local.set $t (i32.add (local.get $t) (i32.const 1)))
          (br $l5)))
      ;; S_t = S_t / z
      (local.set $t (i32.const 0))
      (block $d6
        (loop $l6
          (br_if $d6 (i32.ge_u (local.get $t) (local.get $n)))
          (f32.store (i32.add (local.get $s) (i32.shl (local.get $t) (i32.const 2)))
                     (f32.div (f32.load (i32.add (local.get $s) (i32.shl (local.get $t) (i32.const 2)))) (local.get $z)))
          (local.set $t (i32.add (local.get $t) (i32.const 1)))
          (br $l6)))
      ;; o[48 hh + i] = DOT(S, 1, VC[l][0] + 48 hh + i, 192, p + 1)
      (local.set $i (i32.const 0))
      (block $d7
        (loop $l7
          (br_if $d7 (i32.ge_u (local.get $i) (i32.const 48)))
          (f32.store (i32.add (local.get $o) (i32.shl (i32.add (i32.mul (local.get $hh) (i32.const 48)) (local.get $i)) (i32.const 2)))
            (call $osum_dot_f32 (local.get $s) (i32.const 1)
                                (i32.add (local.get $vc) (i32.shl (i32.add (i32.mul (local.get $hh) (i32.const 48)) (local.get $i)) (i32.const 2)))
                                (i32.const 192) (local.get $n)))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $l7)))
      (local.set $hh (i32.add (local.get $hh) (i32.const 1)))
      (br $lh)))
  ;; x[i] = x[i] + DOT(proj[i * 192 ..], o, 192)
  (local.set $wp (call $gw_t (i32.add (local.get $bi) (i32.const 3))))
  (local.set $i (i32.const 0))
  (block $d8
    (loop $l8
      (br_if $d8 (i32.ge_u (local.get $i) (i32.const 192)))
      (f32.store (i32.add (local.get $x) (i32.shl (local.get $i) (i32.const 2)))
        (f32.add (f32.load (i32.add (local.get $x) (i32.shl (local.get $i) (i32.const 2))))
                 (call $osum_dot_f32 (i32.add (local.get $wp) (i32.mul (local.get $i) (i32.const 768))) (i32.const 1)
                                     (local.get $o) (i32.const 1) (i32.const 192))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l8))))

;; block l's MLP, RATCHET's object of rank q (section 4, items 2.6 to 2.10)
(func $gw_mlp (param $l i32)
  (local $bi i32) (local $q i32) (local $x i32) (local $xh i32) (local $hq i32) (local $c i32) (local $zc i32) (local $yc i32)
  (local $e i32) (local $ut i32) (local $sm i32) (local $s2 i32) (local $vm i32) (local $az i32) (local $ay i32)
  (local $j i32) (local $n i32) (local $i i32) (local $a f32) (local $o i32)
  (local.set $bi (i32.add (i32.const 4) (i32.mul (local.get $l) (i32.const 12))))
  (local.set $q (i32.load offset=4 (global.get $HEADGW)))
  (local.set $x (call $gw_a (i32.const 0x1000)))
  (local.set $xh (call $gw_a (i32.const 0x2600)))
  (local.set $hq (call $gw_a (i32.const 0x2900)))
  (local.set $c (call $gw_a (i32.const 0x2A00)))
  (local.set $zc (call $gw_a (i32.const 0x2B00)))
  (local.set $yc (call $gw_a (i32.const 0x2C00)))
  (local.set $e (call $gw_a (i32.const 0x2D00)))
  (local.set $ut (call $gw_t (i32.add (local.get $bi) (i32.const 6))))
  (local.set $sm (call $gw_t (i32.add (local.get $bi) (i32.const 7))))
  (local.set $s2 (call $gw_t (i32.add (local.get $bi) (i32.const 8))))
  (local.set $vm (call $gw_t (i32.add (local.get $bi) (i32.const 9))))
  (local.set $az (call $gw_t (i32.add (local.get $bi) (i32.const 10))))
  (local.set $ay (call $gw_t (i32.add (local.get $bi) (i32.const 11))))
  ;; xh = LN(x, ln2_w, ln2_b)
  (call $gw_ln (local.get $x) (call $gw_t (i32.add (local.get $bi) (i32.const 4))) (call $gw_t (i32.add (local.get $bi) (i32.const 5)))
               (local.get $xh))
  ;; hq[j] = DOT(ut[j * 192 ..], xh, 192) * (1.0 + DOT(s[j * 192 ..], xh, 192)); c[j] = +0.0
  (local.set $j (i32.const 0))
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $j) (local.get $q)))
      (local.set $o (i32.shl (local.get $j) (i32.const 2)))
      (f32.store (i32.add (local.get $hq) (local.get $o))
        (f32.mul (call $osum_dot_f32 (i32.add (local.get $ut) (i32.mul (local.get $j) (i32.const 768))) (i32.const 1)
                                     (local.get $xh) (i32.const 1) (i32.const 192))
                 (f32.add (f32.const 1)
                          (call $osum_dot_f32 (i32.add (local.get $sm) (i32.mul (local.get $j) (i32.const 768))) (i32.const 1)
                                              (local.get $xh) (i32.const 1) (i32.const 192)))))
      (f32.store (i32.add (local.get $c) (local.get $o)) (f32.const 0))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $l1)))
  ;; for n = 0 .. 767: zc = CODE(az, l, 0, n); a = GELU(DOT(zc, hq, q)); yc = CODE(ay, l, 1, n); c[j] = c[j] + (a * yc[j])
  (local.set $n (i32.const 0))
  (block $d2
    (loop $l2
      (br_if $d2 (i32.ge_u (local.get $n) (i32.const 768)))
      (call $gw_code (local.get $az) (local.get $l) (i32.const 0) (local.get $n) (local.get $zc))
      (local.set $a (call $gelu_f32 (call $osum_dot_f32 (local.get $zc) (i32.const 1) (local.get $hq) (i32.const 1) (local.get $q))))
      (call $gw_code (local.get $ay) (local.get $l) (i32.const 1) (local.get $n) (local.get $yc))
      (local.set $j (i32.const 0))
      (block $d3
        (loop $l3
          (br_if $d3 (i32.ge_u (local.get $j) (local.get $q)))
          (local.set $o (i32.shl (local.get $j) (i32.const 2)))
          (f32.store (i32.add (local.get $c) (local.get $o))
            (f32.add (f32.load (i32.add (local.get $c) (local.get $o)))
                     (f32.mul (local.get $a) (f32.load (i32.add (local.get $yc) (local.get $o))))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $l3)))
      (local.set $n (i32.add (local.get $n) (i32.const 1)))
      (br $l2)))
  ;; e[j] = c[j] * (1.0 + DOT(s2[j * 192 ..], xh, 192))
  (local.set $j (i32.const 0))
  (block $d4
    (loop $l4
      (br_if $d4 (i32.ge_u (local.get $j) (local.get $q)))
      (local.set $o (i32.shl (local.get $j) (i32.const 2)))
      (f32.store (i32.add (local.get $e) (local.get $o))
        (f32.mul (f32.load (i32.add (local.get $c) (local.get $o)))
                 (f32.add (f32.const 1)
                          (call $osum_dot_f32 (i32.add (local.get $s2) (i32.mul (local.get $j) (i32.const 768))) (i32.const 1)
                                              (local.get $xh) (i32.const 1) (i32.const 192)))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $l4)))
  ;; x[i] = x[i] + DOT(v[i * q ..], e, q)
  (local.set $i (i32.const 0))
  (block $d5
    (loop $l5
      (br_if $d5 (i32.ge_u (local.get $i) (i32.const 192)))
      (local.set $o (i32.shl (local.get $i) (i32.const 2)))
      (f32.store (i32.add (local.get $x) (local.get $o))
        (f32.add (f32.load (i32.add (local.get $x) (local.get $o)))
                 (call $osum_dot_f32 (i32.add (local.get $vm) (i32.shl (i32.mul (local.get $i) (local.get $q)) (i32.const 2)))
                                     (i32.const 1) (local.get $e) (i32.const 1) (local.get $q))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l5))))

;; block l: attention, then the MLP, each write kept in STATES (section 4, item 2)
(func $gw_block (param $l i32) (param $p i32)
  (call $gw_attn (local.get $l) (local.get $p))
  (call $gw_keep (i32.add (i32.shl (local.get $l) (i32.const 1)) (i32.const 1)))
  (call $gw_mlp (local.get $l))
  (call $gw_keep (i32.add (i32.shl (local.get $l) (i32.const 1)) (i32.const 2))))

;; the forward pass on one byte (section 4); returns 1 where every logit is finite
(func $gw_forward (param $byte i32) (result i32)
  (local $p i32) (local $x i32) (local $wte i32) (local $wpe i32) (local $i i32) (local $l i32) (local $hn i32) (local $lg i32)
  (local $ok i32)
  (local.set $p (i32.load offset=12 (global.get $HEADGW)))
  (local.set $x (call $gw_a (i32.const 0x1000)))
  (local.set $wte (call $gw_t (i32.const 0)))
  (local.set $wpe (call $gw_t (i32.const 1)))
  ;; x[i] = wte[b * 192 + i] + wpe[p * 192 + i]
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $i) (i32.const 768)))
      (f32.store (i32.add (local.get $x) (local.get $i))
        (f32.add (f32.load (i32.add (i32.add (local.get $wte) (i32.mul (local.get $byte) (i32.const 768))) (local.get $i)))
                 (f32.load (i32.add (i32.add (local.get $wpe) (i32.mul (local.get $p) (i32.const 768))) (local.get $i)))))
      (local.set $i (i32.add (local.get $i) (i32.const 4)))
      (br $l1)))
  (call $gw_keep (i32.const 0))
  (block $d2
    (loop $l2
      (br_if $d2 (i32.ge_u (local.get $l) (i32.const 6)))
      (call $gw_block (local.get $l) (local.get $p))
      (local.set $l (i32.add (local.get $l) (i32.const 1)))
      (br $l2)))
  ;; p = p + 1
  (i32.store offset=12 (global.get $HEADGW) (i32.add (local.get $p) (i32.const 1)))
  ;; hn = LN(x, lnf_w, lnf_b); logit[c] = DOT(wte[c * 192 ..], hn, 192)
  (local.set $hn (call $gw_a (i32.const 0x2E00)))
  (local.set $lg (call $gw_a (i32.const 0x400)))
  (call $gw_ln (local.get $x) (call $gw_t (i32.const 2)) (call $gw_t (i32.const 3)) (local.get $hn))
  (local.set $ok (i32.const 1))
  (local.set $i (i32.const 0))
  (block $d3
    (loop $l3
      (br_if $d3 (i32.ge_u (local.get $i) (i32.const 256)))
      (f32.store (i32.add (local.get $lg) (i32.shl (local.get $i) (i32.const 2)))
        (call $osum_dot_f32 (i32.add (local.get $wte) (i32.mul (local.get $i) (i32.const 768))) (i32.const 1)
                            (local.get $hn) (i32.const 1) (i32.const 192)))
      (if (i32.eqz (call $gw_finite_at (i32.add (local.get $lg) (i32.shl (local.get $i) (i32.const 2)))))
        (then (local.set $ok (i32.const 0))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l3)))
  (local.get $ok))

;; ---------------------------------------------------------------------------------------------
;; the exports (section 6)

(func $gw_core_base (export "gw_core_base") (result i32)
  (call $gw_a (i32.const 0x250000)))

;; gw_reset(): pos = 0, poisoned = 0; zeroes KC, VC, SCRATCH, STATES, LOGITS
(func $gw_reset (export "gw_reset")
  (i32.store offset=12 (global.get $HEADGW) (i32.const 0))
  (i32.store offset=16 (global.get $HEADGW) (i32.const 0))
  (call $gw_zero (call $gw_a (i32.const 0x10000)) (i32.const 0x240000))
  (call $gw_zero (call $gw_a (i32.const 0x1000)) (i32.const 0x3000))
  (call $gw_zero (call $gw_a (i32.const 0x6000)) (i32.const 0x2700))
  (call $gw_zero (call $gw_a (i32.const 0x400)) (i32.const 0x400)))

;; gw_core(q, atoms): declares the core the host wrote at CORE (lib.rs Engine::new)
(func $gw_core (export "gw_core") (param $q i32) (param $atoms i32) (result i32)
  (local $nf i32) (local $k i32) (local $len i32) (local $o i32) (local $i i32)
  (if (i32.or (i32.gt_u (i32.sub (local.get $q) (i32.const 1)) (i32.const 63))
              (i32.gt_u (i32.sub (local.get $atoms) (i32.const 1)) (i32.const 191)))
    (then (i32.store (global.get $HEADGW) (i32.const 0)) (call $gw_refuse (i32.const 6)) (return (i32.const 0))))
  ;; nfloats = 98,688 + 6 (148,224 + 4 q 192 + 2 atoms q)
  (local.set $nf (i32.add (i32.const 98688)
    (i32.mul (i32.const 6)
      (i32.add (i32.add (i32.const 148224) (i32.mul (local.get $q) (i32.const 768)))
               (i32.shl (i32.mul (local.get $atoms) (local.get $q)) (i32.const 1))))))
  (if (i32.eqz (call $gw_all_finite (call $gw_a (i32.const 0x250000)) (local.get $nf)))
    (then (i32.store (global.get $HEADGW) (i32.const 0)) (call $gw_refuse (i32.const 7)) (return (i32.const 0))))
  (i32.store offset=4 (global.get $HEADGW) (local.get $q))
  (i32.store offset=8 (global.get $HEADGW) (local.get $atoms))
  (i32.store offset=24 (global.get $HEADGW) (local.get $nf))
  ;; OFFS: lib.rs layout(q, atoms): wte, wpe, lnf_w, lnf_b, then per block ln1_w, ln1_b, qkv, proj, ln2_w, ln2_b, ut, s, s2, v, az, ay
  (local.set $o (call $gw_a (i32.const 0x250000)))
  (local.set $k (i32.const 0))
  (block $done
    (loop $l
      (br_if $done (i32.ge_u (local.get $k) (i32.const 76)))
      (i32.store (call $gw_a (i32.add (i32.const 0x100) (i32.shl (local.get $k) (i32.const 2)))) (local.get $o))
      (if (i32.lt_u (local.get $k) (i32.const 4))
        (then (local.set $len (select (i32.const 49152) (i32.const 192) (i32.lt_u (local.get $k) (i32.const 2)))))
        (else
          (local.set $i (i32.rem_u (i32.sub (local.get $k) (i32.const 4)) (i32.const 12)))
          (local.set $len
            (select (i32.const 110592)
              (select (i32.const 36864)
                (select (i32.mul (local.get $q) (i32.const 192))
                  (select (i32.mul (local.get $atoms) (local.get $q)) (i32.const 192) (i32.ge_u (local.get $i) (i32.const 10)))
                  (i32.and (i32.ge_u (local.get $i) (i32.const 6)) (i32.le_u (local.get $i) (i32.const 9))))
                (i32.eq (local.get $i) (i32.const 3)))
              (i32.eq (local.get $i) (i32.const 2))))))
      (local.set $o (i32.add (local.get $o) (i32.shl (local.get $len) (i32.const 2))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  ;; ONES: 192 entries of 1.0, the read's uniform axis
  (local.set $i (i32.const 0))
  (block $d2
    (loop $l2
      (br_if $d2 (i32.ge_u (local.get $i) (i32.const 768)))
      (f32.store (call $gw_a (i32.add (i32.const 0xA800) (local.get $i))) (f32.const 1))
      (local.set $i (i32.add (local.get $i) (i32.const 4)))
      (br $l2)))
  (i32.store (global.get $HEADGW) (i32.const 1))
  (call $gw_reset)
  (i32.const 1))

;; gw_step(byte): section 4; returns LOGITS's address, or 0 refused
(func $gw_step (export "gw_step") (param $byte i32) (result i32)
  (if (i32.eqz (i32.load (global.get $HEADGW))) (then (call $gw_refuse (i32.const 1)) (return (i32.const 0))))
  (if (i32.gt_u (local.get $byte) (i32.const 255)) (then (call $gw_refuse (i32.const 2)) (return (i32.const 0))))
  (if (i32.ge_u (i32.load offset=12 (global.get $HEADGW)) (i32.const 256)) (then (call $gw_refuse (i32.const 3)) (return (i32.const 0))))
  (if (i32.load offset=16 (global.get $HEADGW)) (then (call $gw_refuse (i32.const 4)) (return (i32.const 0))))
  (if (i32.eqz (call $gw_forward (local.get $byte)))
    (then
      (call $gw_reset)
      (i32.store offset=16 (global.get $HEADGW) (i32.const 1))
      (call $gw_refuse (i32.const 5))
      (return (i32.const 0))))
  (call $gw_a (i32.const 0x400)))

;; gw_state(w): STATES[w]'s address, the stream after write w of the last step
(func $gw_state (export "gw_state") (param $w i32) (result i32)
  (if (i32.or (i32.gt_u (local.get $w) (i32.const 12)) (i32.eqz (i32.load offset=12 (global.get $HEADGW))))
    (then (call $gw_refuse (i32.const 8)) (return (i32.const 0))))
  (call $gw_a (i32.add (i32.const 0x6000) (i32.mul (local.get $w) (i32.const 768)))))

;; 1 where gw_code's arguments are admitted
(func $gw_code_ok (param $l i32) (param $side i32) (param $n i32) (result i32)
  (i32.and (i32.and (i32.ne (i32.load (global.get $HEADGW)) (i32.const 0)) (i32.le_u (local.get $l) (i32.const 5)))
           (i32.and (i32.le_u (local.get $side) (i32.const 1)) (i32.le_u (local.get $n) (i32.const 767)))))

;; gw_code(l, side, n): the view unit_codes, CODE into OUTC
(func $gw_code_x (export "gw_code") (param $l i32) (param $side i32) (param $n i32) (result i32)
  (if (i32.eqz (call $gw_code_ok (local.get $l) (local.get $side) (local.get $n)))
    (then (call $gw_refuse (i32.const 8)) (return (i32.const 0))))
  (call $gw_code (call $gw_t (i32.add (i32.add (i32.const 14) (i32.mul (local.get $l) (i32.const 12))) (local.get $side)))
                 (local.get $l) (local.get $side) (local.get $n) (call $gw_a (i32.const 0x800)))
  (call $gw_a (i32.const 0x800)))

;; gw_hash(l, side, n, j): $sm64_at(key, 1)
(func $gw_hash (export "gw_hash") (param $l i32) (param $side i32) (param $n i32) (param $j i32) (result i64)
  (if (i32.or (i32.eqz (call $gw_code_ok (local.get $l) (local.get $side) (local.get $n))) (i32.gt_u (local.get $j) (i32.const 3)))
    (then (call $gw_refuse (i32.const 8)) (return (i64.const 0))))
  (call $sm64_at
    (i64.or (i64.or (i64.shl (i64.extend_i32_u (local.get $l)) (i64.const 40)) (i64.shl (i64.extend_i32_u (local.get $side)) (i64.const 32)))
            (i64.or (i64.shl (i64.extend_i32_u (local.get $n)) (i64.const 8)) (i64.extend_i32_u (local.get $j))))
    (i64.const 1)))

;; gw_read(n, e): $read_axis_f32(PA, PB, e, n, RD, RD + 0xC00); RD's address, or 0 refused (why 9, RD zeroed)
(func $gw_read (export "gw_read") (param $n i32) (param $e f32) (result i32)
  (local $pa i32) (local $pb i32) (local $rd i32)
  (local.set $pa (call $gw_a (i32.const 0x4000)))
  (local.set $pb (call $gw_a (i32.const 0x4C00)))
  (local.set $rd (call $gw_a (i32.const 0x9000)))
  (block $refused
    (br_if $refused (i32.gt_u (i32.sub (local.get $n) (i32.const 1)) (i32.const 767)))
    (br_if $refused (i32.eqz (i32.and (f32.ge (local.get $e) (f32.const 0)) (f32.le (local.get $e) (f32.const 1)))))
    (br_if $refused (i32.eqz (call $gw_all_finite (local.get $pa) (local.get $n))))
    (br_if $refused (i32.eqz (call $gw_all_finite (local.get $pb) (local.get $n))))
    (br_if $refused (f32.eq (call $osum_dot_f32 (local.get $pb) (i32.const 1) (local.get $pb) (i32.const 1) (local.get $n)) (f32.const 0)))
    (call $read_axis_f32 (local.get $pa) (local.get $pb) (local.get $e) (local.get $n) (local.get $rd)
                         (i32.add (local.get $rd) (i32.const 0xC00)))
    (br_if $refused (call $gw_any_nan (local.get $rd) (local.get $n)))
    (br_if $refused (call $gw_any_nan (i32.add (local.get $rd) (i32.const 0xC00)) (local.get $n)))
    (return (local.get $rd)))
  (call $gw_zero (local.get $rd) (i32.const 0x1800))
  (call $gw_refuse (i32.const 9))
  (i32.const 0))

;; 1 where any of n f32 from a is NaN
(func $gw_any_nan (param $a i32) (param $n i32) (result i32)
  (local $i i32) (local $v f32)
  (block $done
    (loop $l
      (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $v (f32.load (i32.add (local.get $a) (i32.shl (local.get $i) (i32.const 2)))))
      (if (f32.ne (local.get $v) (local.get $v)) (then (return (i32.const 1))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (i32.const 0))

;; the leaves: a NaN argument or a NaN result is refused (why 9), returning +0.0
(func $gw_exp (export "gw_exp") (param $x f32) (result f32)
  (local $r f32)
  (if (f32.ne (local.get $x) (local.get $x)) (then (call $gw_refuse (i32.const 9)) (return (f32.const 0))))
  (local.set $r (call $exp_f32 (local.get $x)))
  (if (f32.ne (local.get $r) (local.get $r)) (then (call $gw_refuse (i32.const 9)) (return (f32.const 0))))
  (local.get $r))

(func $gw_tanh (export "gw_tanh") (param $y f32) (result f32)
  (local $r f32)
  (if (f32.ne (local.get $y) (local.get $y)) (then (call $gw_refuse (i32.const 9)) (return (f32.const 0))))
  (local.set $r (call $tanh_f32 (local.get $y)))
  (if (f32.ne (local.get $r) (local.get $r)) (then (call $gw_refuse (i32.const 9)) (return (f32.const 0))))
  (local.get $r))

(func $gw_gelu (export "gw_gelu") (param $a f32) (result f32)
  (local $r f32)
  (if (f32.ne (local.get $a) (local.get $a)) (then (call $gw_refuse (i32.const 9)) (return (f32.const 0))))
  (local.set $r (call $gelu_f32 (local.get $a)))
  (if (f32.ne (local.get $r) (local.get $r)) (then (call $gw_refuse (i32.const 9)) (return (f32.const 0))))
  (local.get $r))

;; gw_dot(n): DOT(PA, PB, n)
(func $gw_dot (export "gw_dot") (param $n i32) (result f32)
  (local $r f32)
  (block $refused
    (br_if $refused (i32.gt_u (i32.sub (local.get $n) (i32.const 1)) (i32.const 767)))
    (br_if $refused (i32.eqz (call $gw_all_finite (call $gw_a (i32.const 0x4000)) (local.get $n))))
    (br_if $refused (i32.eqz (call $gw_all_finite (call $gw_a (i32.const 0x4C00)) (local.get $n))))
    (local.set $r (call $osum_dot_f32 (call $gw_a (i32.const 0x4000)) (i32.const 1) (call $gw_a (i32.const 0x4C00)) (i32.const 1)
                                      (local.get $n)))
    (br_if $refused (f32.ne (local.get $r) (local.get $r)))
    (return (local.get $r)))
  (call $gw_refuse (i32.const 9))
  (f32.const 0))

(func $gw_pos (export "gw_pos") (result i32) (i32.load offset=12 (global.get $HEADGW)))
(func $gw_refusals (export "gw_refusals") (result i32) (i32.load offset=20 (global.get $HEADGW)))
(func $gw_why (export "gw_why") (result i32) (i32.load offset=28 (global.get $HEADGW)))
