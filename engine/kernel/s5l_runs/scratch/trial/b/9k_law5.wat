;; 9k_law5.wat, a checker's copy
(func $l_refuse (param $code i32) (result i32)
  (i32.store offset=8 (global.get $LW5) (i32.add (i32.load offset=8 (global.get $LW5)) (i32.const 1)))  ;; lrefusals
  (i32.store offset=12 (global.get $LW5) (local.get $code))  ;; lwhy
  (i32.const -1))

;; the address of the first $NUC3 row under min(count, 10) with this Z and A, 0 for none
(func $l_nuc (param $Z i32) (param $A i32) (result i32)
  (local $i i32) (local $lim i32) (local $row i32)
  (local.set $lim (i32.load offset=0 (global.get $NUC3)))
  (if (i32.gt_u (local.get $lim) (i32.const 10)) (then (local.set $lim (i32.const 10))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (local.get $lim)))
      (local.set $row (i32.add (i32.add (global.get $NUC3) (i32.const 64)) (i32.shl (local.get $i) (i32.const 5))))
      (if (i32.and (i32.eq (i32.load offset=0 (local.get $row)) (local.get $Z)) (i32.eq (i32.load offset=4 (local.get $row)) (local.get $A)))
        (then (return (local.get $row))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (i32.const 0))

(func $l_law (export "l_law") (param $k i32) (param $off i32) (param $fnv i64) (result i32)
  (local $rec i32) (local $on i32) (local $s i32) (local $row i32) (local $slot i32) (local $za i32) (local $wall i32) (local $con i32)
  (local $E f64) (local $L f64) (local $doh f64) (local $m0 f64) (local $m1 f64) (local $m2 f64) (local $mk f64)
  (if (i32.ge_u (local.get $k) (i32.load offset=0 (global.get $LBANK5))) (then (return (call $l_refuse (i32.const 1)))))
  (if (i32.ne (i32.load offset=640 (global.get $HEAD0)) (i32.const 0)) (then (return (call $l_refuse (i32.const 2)))))
  (local.set $rec (i32.add (i32.add (global.get $LBANK5) (i32.const 32)) (i32.mul (local.get $k) (i32.const 320))))
  (if (i64.ne (call $m_fnv (local.get $rec) (i32.const 320)) (local.get $fnv)) (then (return (call $l_refuse (i32.const 3)))))
  (if (i32.and (local.get $off) (i32.xor (i32.load offset=4 (local.get $rec)) (i32.const -1))) (then (return (call $l_refuse (i32.const 4)))))
  (block $nd
    (loop $nl
      (br_if $nd (i32.ge_u (local.get $s) (i32.const 3)))
      (local.set $za (i32.add (local.get $rec) (i32.shl (local.get $s) (i32.const 3))))
      (if (i32.or (i32.load offset=8 (local.get $za)) (i32.load offset=12 (local.get $za)))
        (then
          (if (i32.eqz (call $l_nuc (i32.load offset=8 (local.get $za)) (i32.load offset=12 (local.get $za))))
            (then (return (call $l_refuse (i32.const 5)))))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $nl)))
  (if (i32.eqz
        (i32.and
          (i32.and (i32.eq (i32.load offset=0 (global.get $MOLTYPE5)) (i32.const 3)) (i32.eq (i32.load offset=4 (global.get $MOLTYPE5)) (i32.const 3)))
          (i32.and
            (i32.and
              (i32.and (i32.eq (i32.load offset=72 (global.get $MOLTYPE5)) (i32.const 0)) (i32.eq (i32.load offset=76 (global.get $MOLTYPE5)) (i32.const 1)))
              (i32.and (i32.eq (i32.load offset=88 (global.get $MOLTYPE5)) (i32.const 0)) (i32.eq (i32.load offset=92 (global.get $MOLTYPE5)) (i32.const 2))))
            (i32.and (i32.eq (i32.load offset=104 (global.get $MOLTYPE5)) (i32.const 1)) (i32.eq (i32.load offset=108 (global.get $MOLTYPE5)) (i32.const 2))))))
    (then (return (call $l_refuse (i32.const 6)))))
  (local.set $on (i32.and (i32.load offset=4 (local.get $rec)) (i32.xor (local.get $off) (i32.const -1))))
  (local.set $E (f64.load offset=32 (local.get $rec)))
  (local.set $L (f64.load offset=40 (local.get $rec)))
  ;; item 1
  (f64.store offset=0 (global.get $CONST5) (f64.load offset=128 (local.get $rec)))  ;; sinh
  (f64.store offset=8 (global.get $CONST5) (f64.load offset=136 (local.get $rec)))  ;; cosh
  (f64.store offset=16 (global.get $CONST5) (f64.load offset=160 (local.get $rec)))  ;; x6
  (f64.store offset=24 (global.get $CONST5) (f64.load offset=168 (local.get $rec)))  ;; x12
  ;; item 2
  (f64.store offset=0 (global.get $SPECIES5) (f64.load offset=80 (local.get $rec)))  ;; row 0 charge
  (f64.store offset=16 (global.get $SPECIES5) (f64.load offset=88 (local.get $rec)))  ;; row 1 charge
  (i32.store offset=8 (global.get $SPECIES5) (i32.load offset=272 (local.get $rec)))  ;; row 0 flags
  (i32.store offset=24 (global.get $SPECIES5) (i32.load offset=272 (local.get $rec)))  ;; row 1 flags
  ;; item 3
  (local.set $row (global.get $TERM5))
  (i32.store offset=0 (local.get $row) (i32.const 1))  ;; T0 kind
  (local.set $s (select (i32.const -1) (i32.const 7) (i32.and (local.get $on) (i32.const 1))))
  (i32.store offset=4 (local.get $row) (local.get $s))  ;; T0 ta
  (i32.store offset=8 (local.get $row) (local.get $s))  ;; T0 tb
  (f64.store offset=16 (local.get $row) (f64.mul (f64.load offset=56 (local.get $rec)) (f64.mul (local.get $E) (local.get $L))))  ;; T0 p0
  (f64.store offset=24 (local.get $row) (f64.mul (f64.load offset=64 (local.get $rec)) (local.get $L)))  ;; T0 p1
  (f64.store offset=32 (local.get $row) (f64.const 0.0))  ;; T0 p2
  (f64.store offset=40 (local.get $row) (f64.const 0.0))  ;; T0 p3
  (f64.store offset=48 (local.get $row) (f64.const 0.0))  ;; T0 p4
  (f64.store offset=56 (local.get $row) (f64.const 0.0))  ;; T0 p5
  ;; item 4
  (local.set $row (i32.add (global.get $TERM5) (i32.const 64)))
  (i32.store offset=0 (local.get $row) (i32.const 2))  ;; T1 kind
  (local.set $s (select (i32.const 0) (i32.const 7) (i32.and (i32.shr_u (local.get $on) (i32.const 1)) (i32.const 1))))
  (i32.store offset=4 (local.get $row) (local.get $s))  ;; T1 ta
  (i32.store offset=8 (local.get $row) (local.get $s))  ;; T1 tb
  (f64.store offset=16 (local.get $row) (f64.mul (f64.load offset=144 (local.get $rec)) (local.get $L)))  ;; T1 p0
  (f64.store offset=24 (local.get $row) (f64.mul (f64.load offset=152 (local.get $rec)) (local.get $E)))  ;; T1 p1
  (f64.store offset=32 (local.get $row) (f64.mul (f64.load offset=64 (local.get $rec)) (local.get $L)))  ;; T1 p2
  (f64.store offset=40 (local.get $row) (f64.load offset=160 (local.get $rec)))  ;; T1 p3
  (f64.store offset=48 (local.get $row) (f64.load offset=168 (local.get $rec)))  ;; T1 p4
  (f64.store offset=56 (local.get $row) (f64.const 0.0))  ;; T1 p5
  ;; item 5
  (local.set $s (i32.const 0))
  (block $sd
    (loop $sl
      (br_if $sd (i32.ge_u (local.get $s) (i32.const 3)))
      (local.set $row (i32.add (i32.add (global.get $TERM5) (i32.const 256)) (i32.shl (local.get $s) (i32.const 6))))  ;; row 4 + s
      (local.set $slot (i32.add (i32.add (local.get $rec) (i32.const 176)) (i32.shl (local.get $s) (i32.const 5))))
      (local.set $wall (i32.and (i32.shr_u (local.get $on) (i32.add (i32.const 2) (local.get $s))) (i32.const 1)))
      (local.set $con (i32.and (i32.ne (local.get $s) (i32.const 0)) (i32.and (i32.shr_u (local.get $on) (i32.add (i32.const 4) (local.get $s))) (i32.const 1))))
      (if (i32.eqz (i32.or (local.get $wall) (local.get $con)))
        (then (call $m_zero (local.get $row) (i32.const 64)))
        (else
          (i32.store offset=0 (local.get $row) (i32.const 5))  ;; K5 kind
          (i32.store offset=4 (local.get $row) (i32.eq (local.get $s) (i32.const 2)))  ;; K5 ta
          (i32.store offset=8 (local.get $row) (i32.ne (local.get $s) (i32.const 0)))  ;; K5 tb
          (i32.store offset=12 (local.get $row) (i32.load offset=276 (local.get $rec)))  ;; K5 flags
          (f64.store offset=16 (local.get $row) (if (result f64) (local.get $wall) (then (f64.mul (f64.load offset=0 (local.get $slot)) (local.get $E))) (else (f64.const 0.0))))  ;; K5 p0
          (f64.store offset=24 (local.get $row) (f64.div (f64.load offset=8 (local.get $slot)) (local.get $L)))  ;; K5 p1
          (f64.store offset=32 (local.get $row) (if (result f64) (local.get $con) (then (f64.neg (f64.mul (f64.load offset=16 (local.get $slot)) (local.get $E)))) (else (f64.const 0.0))))  ;; K5 p2
          (f64.store offset=40 (local.get $row) (if (result f64) (local.get $con) (then (f64.div (f64.load offset=24 (local.get $slot)) (local.get $L))) (else (f64.const 0.0))))  ;; K5 p3
          (f64.store offset=48 (local.get $row) (f64.mul (f64.sub (f64.load offset=64 (local.get $rec)) (f64.load offset=72 (local.get $rec))) (local.get $L)))  ;; K5 p4
          (f64.store offset=56 (local.get $row) (f64.mul (f64.load offset=64 (local.get $rec)) (local.get $L)))))  ;; K5 p5
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $sl)))
  ;; item 6
  (local.set $s (i32.const 0))
  (block $md
    (loop $ml
      (br_if $md (i32.ge_u (local.get $s) (i32.const 3)))
      (local.set $za (i32.add (local.get $rec) (i32.shl (local.get $s) (i32.const 3))))
      (local.set $mk
        (if (result f64) (i32.or (i32.load offset=8 (local.get $za)) (i32.load offset=12 (local.get $za)))
          (then (f64.load offset=16 (call $l_nuc (i32.load offset=8 (local.get $za)) (i32.load offset=12 (local.get $za)))))
          (else (f64.load offset=96 (i32.add (local.get $rec) (i32.shl (local.get $s) (i32.const 3)))))))
      (f64.store offset=32 (i32.add (global.get $MOLTYPE5) (i32.shl (local.get $s) (i32.const 3))) (local.get $mk))  ;; mass[i]
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $ml)))
  (local.set $m0 (f64.load offset=32 (global.get $MOLTYPE5)))
  (local.set $m1 (f64.load offset=40 (global.get $MOLTYPE5)))
  (local.set $m2 (f64.load offset=48 (global.get $MOLTYPE5)))
  (f64.store offset=64 (global.get $MOLTYPE5) (f64.add (f64.add (f64.add (f64.const 0.0) (local.get $m0)) (local.get $m1)) (local.get $m2)))  ;; mass_total
  (local.set $doh (f64.mul (f64.load offset=120 (local.get $rec)) (local.get $L)))  ;; d_oh
  (f64.store offset=80 (global.get $MOLTYPE5) (local.get $doh))  ;; d of (0, 1)
  (f64.store offset=96 (global.get $MOLTYPE5) (local.get $doh))  ;; d of (0, 2)
  (f64.store offset=112 (global.get $MOLTYPE5) (f64.mul (f64.mul (f64.const 2.0) (local.get $doh)) (f64.load offset=128 (local.get $rec))))  ;; d of (1, 2)
  ;; item 7
  (global.set $m_MO (local.get $m0))
  (global.set $m_MH (local.get $m1))
  (global.set $m_OH (local.get $doh))
  (global.set $m_DT (f64.load offset=48 (local.get $rec)))
  ;; item 8
  (i32.store offset=0 (global.get $LW5) (local.get $k))  ;; llaw
  (i32.store offset=4 (global.get $LW5) (local.get $off))  ;; loff
  (i32.const 0))

(func $l_dref (param $code i32) (result i32)
  (drop (call $l_refuse (local.get $code)))
  (call $m_refuse))

(func $l_dimer (export "l_dimer") (param $k i32) (param $sx f64) (param $sy f64) (param $sz f64) (param $fnv i64) (result i32)
  (local $ir i32) (local $m i32) (local $s i32) (local $src i32) (local $dst i32) (local $mp i32) (local $brow i32) (local $U f64)
  (if (i32.ge_u (local.get $k) (i32.load offset=0 (global.get $LNODE5))) (then (return (call $l_dref (i32.const 7)))))
  (if (i64.ne (call $m_fnv (global.get $LNODE5) (i32.const 9424)) (local.get $fnv)) (then (return (call $l_dref (i32.const 8)))))
  (if (i32.ne (i32.load offset=4 (global.get $LNODE5)) (i32.load offset=0 (global.get $LW5))) (then (return (call $l_dref (i32.const 9)))))
  (if (i32.or (call $m_tables_bad) (call $m_type_bad (global.get $MOLTYPE5))) (then (return (call $l_dref (i32.const 10)))))
  (if (i32.eqz (i32.and (i32.and (f64.le (f64.abs (local.get $sx)) (f64.const 16.0)) (f64.le (f64.abs (local.get $sy)) (f64.const 16.0))) (f64.le (f64.abs (local.get $sz)) (f64.const 16.0)))) (then (return (call $l_dref (i32.const 11)))))
  (if (i32.eqz (f64.ge (f64.const 64.0) (f64.mul (f64.const 2.0) (f64.add (f64.load offset=24 (call $m_term (i32.const 1))) (f64.mul (f64.const 2.0) (call $m_ext (i32.const 1))))))) (then (return (call $l_dref (i32.const 12)))))
  (local.set $ir (i32.load offset=812 (global.get $HEAD0)))  ;; init_refusals5
  (call $m_zero (i32.add (global.get $HEAD0) (i32.const 640)) (i32.const 328))
  (i32.store offset=812 (global.get $HEAD0) (local.get $ir))
  (call $m_zero_regions)
  (i32.store offset=60 (global.get $HEAD0) (i32.const 0))  ;; ledger_count
  (i32.store offset=644 (global.get $HEAD0) (i32.const 8))  ;; scene5
  (f64.store offset=648 (global.get $HEAD0) (f64.const 64.0))  ;; side5
  (f64.store offset=656 (global.get $HEAD0) (f64.const -32.0))  ;; floor5
  (f64.store offset=664 (global.get $HEAD0) (f64.const 32.0))  ;; ceil5
  (i32.store offset=640 (global.get $HEAD0) (i32.const 2))  ;; n5
  (f64.store offset=888 (global.get $HEAD0) (call $m_ext (i32.const 1)))  ;; ext5
  (local.set $U (f64.load offset=8 (global.get $LNODE5)))
  (block $sd
    (loop $sl
      (br_if $sd (i32.ge_u (local.get $s) (i32.const 6)))
      (local.set $src (i32.add (i32.add (i32.add (global.get $LNODE5) (i32.const 64)) (i32.mul (local.get $k) (i32.const 144))) (i32.mul (local.get $s) (i32.const 24))))
      (local.set $dst (i32.add (global.get $R5) (i32.mul (local.get $s) (i32.const 24))))
      (if (i32.lt_u (local.get $s) (i32.const 3))
        (then
          (f64.store offset=0 (local.get $dst) (f64.mul (f64.load offset=0 (local.get $src)) (local.get $U)))
          (f64.store offset=8 (local.get $dst) (f64.mul (f64.load offset=8 (local.get $src)) (local.get $U)))
          (f64.store offset=16 (local.get $dst) (f64.mul (f64.load offset=16 (local.get $src)) (local.get $U))))
        (else
          (f64.store offset=0 (local.get $dst) (f64.add (f64.mul (f64.load offset=0 (local.get $src)) (local.get $U)) (local.get $sx)))
          (f64.store offset=8 (local.get $dst) (f64.add (f64.mul (f64.load offset=8 (local.get $src)) (local.get $U)) (local.get $sy)))
          (f64.store offset=16 (local.get $dst) (f64.add (f64.mul (f64.load offset=16 (local.get $src)) (local.get $U)) (local.get $sz)))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $sl)))
  (call $m_zero (global.get $V5) (i32.const 144))  ;; v
  (drop (call $m_forces))  ;; the pass
  (local.set $brow (call $m_term (i32.const 4)))
  (i32.store offset=728 (global.get $HEAD0) (i32.const 1))  ;; bath_on5
  (f64.store offset=736 (global.get $HEAD0) (f64.load offset=16 (local.get $brow)))  ;; bath_t0
  (f64.store offset=744 (global.get $HEAD0) (f64.load offset=24 (local.get $brow)))  ;; bath_tau
  (f64.store offset=760 (global.get $HEAD0) (call $m_ekin))  ;; ekin5
  (f64.store offset=832 (global.get $HEAD0) (f64.load offset=760 (global.get $HEAD0)))  ;; kb5
  (f64.store offset=840 (global.get $HEAD0) (f64.add (f64.load offset=752 (global.get $HEAD0)) (f64.mul (f64.const 0.5) (f64.add (f64.load offset=832 (global.get $HEAD0)) (f64.load offset=760 (global.get $HEAD0))))))  ;; elf5
  (f64.store offset=776 (global.get $HEAD0) (f64.load offset=840 (global.get $HEAD0)))  ;; l0_5
  (f64.store offset=856 (global.get $HEAD0) (call $m_pax (i32.const 0)))  ;; p0x
  (f64.store offset=864 (global.get $HEAD0) (call $m_pax (i32.const 8)))  ;; p0y
  (f64.store offset=872 (global.get $HEAD0) (call $m_pax (i32.const 16)))  ;; p0z
  (block $gd
    (loop $gl
      (br_if $gd (i32.ge_u (local.get $m) (i32.const 2)))
      (local.set $mp (call $m_mol (local.get $m)))
      (i32.store offset=16 (local.get $mp) (i32.const -1))  ;; cell
      (i32.store offset=8 (local.get $mp) (i32.const -1))  ;; grp
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $gl)))
  (i32.const 1))

;; l_exp(x) (B7): $a_exp's lines with its range tests
(func $l_exp (export "l_exp") (param $x f64) (result f64)
  (local $kd f64) (local $ki i64) (local $r f64) (local $p f64) (local $j i32) (local $e i64)
  (local $row i32) (local $t f64) (local $y f64)
  (if (f64.le (local.get $x) (f64.const -708.0)) (then (return (f64.const 0.0))))
  (if (f64.gt (local.get $x) (f64.const 709.0)) (then (unreachable)))
  (local.set $kd (f64.nearest (f64.mul (local.get $x) (f64.load (global.get $EXP4)))))
  (local.set $ki (i64.trunc_f64_s (local.get $kd)))
  (local.set $r
    (f64.sub
      (f64.sub (local.get $x) (f64.mul (local.get $kd) (f64.load offset=8 (global.get $EXP4))))
      (f64.mul (local.get $kd) (f64.load offset=16 (global.get $EXP4)))))
  (local.set $j (i32.wrap_i64 (i64.and (local.get $ki) (i64.const 127))))
  (local.set $e (i64.shr_s (local.get $ki) (i64.const 7)))
  (local.set $p
    (f64.add (local.get $r)
      (f64.mul (f64.mul (local.get $r) (local.get $r))
        (f64.add (f64.load offset=24 (global.get $EXP4))
          (f64.mul (local.get $r)
            (f64.add (f64.load offset=32 (global.get $EXP4))
              (f64.mul (local.get $r)
                (f64.add (f64.load offset=40 (global.get $EXP4))
                  (f64.mul (local.get $r) (f64.load offset=48 (global.get $EXP4)))))))))))
  (local.set $row
    (i32.add (global.get $EXP4) (i32.add (i32.const 64) (i32.shl (local.get $j) (i32.const 4)))))
  (local.set $t (f64.load (local.get $row)))
  (local.set $y
    (f64.add (local.get $t)
      (f64.add (f64.mul (local.get $t) (local.get $p)) (f64.load offset=8 (local.get $row)))))
  (f64.mul (local.get $y)
    (f64.reinterpret_i64
      (i64.shl (i64.add (local.get $e) (i64.const 1023)) (i64.const 52)))))

(func $l_now (export "l_now") (result i32) (i32.load offset=0 (global.get $LW5)))
(func $l_off (export "l_off") (result i32) (i32.load offset=4 (global.get $LW5)))
(func $l_refusals (export "l_refusals") (result i32) (i32.load offset=8 (global.get $LW5)))
(func $l_why (export "l_why") (result i32) (i32.load offset=12 (global.get $LW5)))

(func $l_fnv8 (param $h i64) (param $x f64) (result i64)
  (local $b i64) (local $i i32)
  (local.set $b (i64.reinterpret_f64 (local.get $x)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (i32.const 8)))
      (local.set $h (i64.mul (i64.xor (local.get $h) (i64.and (local.get $b) (i64.const 255))) (i64.const 0x100000001b3)))
      (local.set $b (i64.shr_u (local.get $b) (i64.const 8)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (local.get $h))

(func $l_digest (export "l_digest") (result i64)
  (local $h i64)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $LW5) (i32.const 8)))  ;; dig LW5
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $CONST5) (i32.const 32)))  ;; dig CONST5
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $SPECIES5) (i32.const 32)))  ;; dig SPECIES5
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $TERM5) (i32.const 512)))  ;; dig TERM5
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $MOLTYPE5) (i32.const 168)))  ;; dig MOLTYPE5
  (local.set $h (call $l_fnv8 (local.get $h) (global.get $m_MO)))  ;; dig MO
  (local.set $h (call $l_fnv8 (local.get $h) (global.get $m_MH)))  ;; dig MH
  (local.set $h (call $l_fnv8 (local.get $h) (global.get $m_OH)))  ;; dig OH
  (local.set $h (call $l_fnv8 (local.get $h) (global.get $m_DT)))  ;; dig DT
  (local.get $h))
