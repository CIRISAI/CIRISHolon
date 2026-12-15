;; =====================================================================================================
;; 35_encounter.wat -- tier LADDER, scene 14, explicit-state relational encounter.
;; =====================================================================================================
;;
;; Coordinates: integer half-cells. Diagram closure and spatial displacement are distinct.
;; Uses explicit-state evaluation; does not modify legacy $HEADL, $CELLS, $SCRATCH, $PAIR, $FLASH,
;; $OUT, $STYLE, or $PAINT.
;;
;; MEMORY IT OWNS.
;;   $ENC      0xD200  128 bytes: explicit encounter state.
;;   $ECUBE    0xD280  192 bytes: 16 integer half-cell endpoints (x, y, z; i32 x 3).
;;   $ECONTACT 0xD340   96 bytes: 6 selected contact records (hop, x, y, z; i32 x 4).
;;   $ELOOP    0xD3A0   96 bytes: 2 loop descriptors (cx, cy, cz, radius, height, sign; f64 x 6).
;;   $ETRIG    0xD400 1920 bytes: 15 x 128-byte pinned integer-hop trig coefficient records.
;;   $ESAMPLE  0xDC00 3072 bytes: 8 curves x 16 endpoints x 24 bytes (2 backbones + 6 strands).
;;   $ERETURN  0xE900  256 bytes: 3 illustrative copy nodes (24 bytes each).
;;
;; CALLS.     10_style.wat: $ld_clamp01.
;; CALLED BY. the host, 50_marks.wat ($ld_encounter_marks).
;; EXPORTS.   "ld_encounter_hit", "ld_encounter_set", "ld_encounter_step",
;;            "ld_encounter_ptr", "ld_encounter_cube_ptr", "ld_encounter_contacts_ptr",
;;            "ld_encounter_loops_ptr", "ld_encounter_trig_ptr", "ld_encounter_trig_ready",
;;            "ld_encounter_completed", "ld_encounter_pulses", "ld_encounter_turn",
;;            "ld_encounter_samples", "ld_encounter_r2",
;;            "ld_encounter_even_word", "ld_encounter_copy_nodes".
;; =====================================================================================================

;; -----------------------------------------------------------------------------------------------------
;; 1. Addressing and schedule
;; -----------------------------------------------------------------------------------------------------

(func $ld_ecube_addr (param $h i32) (result i32)
  (i32.add
    (global.get $ECUBE)
    (i32.mul (local.get $h) (i32.const 12))))

(func $ld_econtact_addr (param $i i32) (result i32)
  (i32.add
    (global.get $ECONTACT)
    (i32.shl (local.get $i) (i32.const 4))))

(func $ld_eloop_addr (param $side i32) (result i32)
  (i32.add
    (global.get $ELOOP)
    (i32.mul (local.get $side) (i32.const 48))))

(func $ld_emask (param $pair i32) (result i32)
  (if (result i32) (i32.eqz (local.get $pair))
    (then (global.get $E_MASK_A))
    (else (global.get $E_MASK_B))))

(func $ld_ehit (param $pair i32) (param $h i32) (result i32)
  (if (i32.gt_u (local.get $h) (i32.const 15))
    (then (return (i32.const 0))))
  (i32.and
    (i32.shr_u
      (call $ld_emask (local.get $pair))
      (local.get $h))
    (i32.const 1)))

(func $ld_encounter_hit (export "ld_encounter_hit") (param $pair i32) (param $h i32) (result i32)
  (call $ld_ehit (local.get $pair) (local.get $h)))

(func $ld_ecompleted (param $hop f64) (result i32)
  ;; Includes negative zero and NaN in the zero-result branch.
  (if (i32.eqz (f64.gt (local.get $hop) (f64.const 0.0)))
    (then (return (i32.const 0))))
  (if (f64.ge (local.get $hop) (f64.const 15.0))
    (then (return (i32.const 15))))
  (i32.trunc_f64_u (f64.floor (local.get $hop))))

(func $ld_epulses (param $phase i32) (param $pair i32) (param $completed i32) (result i32)
  (local $prefix i32)
  ;; EncounterState::pulses.
  (if (i32.eqz (local.get $phase))
    (then (return (i32.const 0))))
  (if (i32.ge_u (local.get $phase) (i32.const 2))
    (then (return (i32.const 6))))
  ;; Mask containing bits 0 through completed, inclusive.
  (local.set $prefix
    (i32.sub
      (i32.shl
        (i32.const 1)
        (i32.add (local.get $completed) (i32.const 1)))
      (i32.const 1)))
  (i32.popcnt
    (i32.and
      (call $ld_emask (local.get $pair))
      (local.get $prefix))))

(func $ld_eturn (param $pulses i32) (result f64)
  ;; pulses as f64 * CONTACT_TURN (not repeated floating-point addition).
  (f64.mul
    (f64.convert_i32_u (local.get $pulses))
    (global.get $E_CONTACT_TURN)))

;; -----------------------------------------------------------------------------------------------------
;; 2. Forward half-cell geometry (Frame 0: X Y Z Y X, Frame 1: Y Z X Z Y, Frame 2: Z X Y X Z; 1 1 2 1 1)
;; -----------------------------------------------------------------------------------------------------

;; Axis of zero-based hop j, 0 <= j < 15.
(func $ld_eaxis (param $j i32) (result i32)
  (local $frame i32)
  (local $k i32)
  (local $d i32)
  (local.set $frame (i32.div_u (local.get $j) (i32.const 5)))
  (local.set $k (i32.rem_u (local.get $j) (i32.const 5)))
  ;; Palindrome 0, 1, 2, 1, 0.
  (local.set $d
    (if (result i32) (i32.le_u (local.get $k) (i32.const 2))
      (then (local.get $k))
      (else (i32.sub (i32.const 4) (local.get $k)))))
  (i32.rem_u (i32.add (local.get $frame) (local.get $d)) (i32.const 3)))

;; Length in integer half-cells.
(func $ld_elen (param $j i32) (result i32)
  (if (result i32)
      (i32.eq (i32.rem_u (local.get $j) (i32.const 5)) (i32.const 2))
    (then (i32.const 2))
    (else (i32.const 1))))

;; Write all sixteen endpoints, including both ends of the beat.
(func $ld_ebuild_cube
  (local $j i32)
  (local $p i32)
  (local $axis i32)
  (local $len i32)
  (local $x i32)
  (local $y i32)
  (local $z i32)

  (i32.store offset=0 (global.get $ECUBE) (i32.const 0))
  (i32.store offset=4 (global.get $ECUBE) (i32.const 0))
  (i32.store offset=8 (global.get $ECUBE) (i32.const 0))

  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $j) (i32.const 15)))
      (local.set $axis (call $ld_eaxis (local.get $j)))
      (local.set $len (call $ld_elen (local.get $j)))
      (if (i32.eqz (local.get $axis))
        (then (local.set $x (i32.add (local.get $x) (local.get $len)))))
      (if (i32.eq (local.get $axis) (i32.const 1))
        (then (local.set $y (i32.add (local.get $y) (local.get $len)))))
      (if (i32.eq (local.get $axis) (i32.const 2))
        (then (local.set $z (i32.add (local.get $z) (local.get $len)))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (local.set $p (call $ld_ecube_addr (local.get $j)))
      (i32.store offset=0 (local.get $p) (local.get $x))
      (i32.store offset=4 (local.get $p) (local.get $y))
      (i32.store offset=8 (local.get $p) (local.get $z))
      (br $again))))

(func $ld_eodd (param $p i32) (result i32)
  (i32.add
    (i32.add
      (i32.and (i32.load offset=0 (local.get $p)) (i32.const 1))
      (i32.and (i32.load offset=4 (local.get $p)) (i32.const 1)))
    (i32.and (i32.load offset=8 (local.get $p)) (i32.const 1))))

;; Six contact records selected from the integer endpoint array.
(func $ld_ebuild_contacts (param $pair i32)
  (local $h i32)
  (local $i i32)
  (local $p i32)
  (local $q i32)

  (local.set $h (i32.const 1))
  (block $done
    (loop $again
      (br_if $done (i32.gt_u (local.get $h) (i32.const 15)))
      (if (call $ld_ehit (local.get $pair) (local.get $h))
        (then
          (local.set $p (call $ld_ecube_addr (local.get $h)))
          (local.set $q (call $ld_econtact_addr (local.get $i)))
          (i32.store offset=0 (local.get $q) (local.get $h))
          (i32.store offset=4 (local.get $q) (i32.load offset=0 (local.get $p)))
          (i32.store offset=8 (local.get $q) (i32.load offset=4 (local.get $p)))
          (i32.store offset=12 (local.get $q) (i32.load offset=8 (local.get $p)))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))))
      (local.set $h (i32.add (local.get $h) (i32.const 1)))
      (br $again))))

;; -----------------------------------------------------------------------------------------------------
;; 3. Two-walker loop descriptors
;; -----------------------------------------------------------------------------------------------------

(func $ld_eloop_store
      (param $p i32)
      (param $cx f64) (param $cy f64) (param $cz f64)
      (param $radius f64) (param $height f64) (param $sign f64)
  (f64.store offset=0  (local.get $p) (local.get $cx))
  (f64.store offset=8  (local.get $p) (local.get $cy))
  (f64.store offset=16 (local.get $p) (local.get $cz))
  (f64.store offset=24 (local.get $p) (local.get $radius))
  (f64.store offset=32 (local.get $p) (local.get $height))
  (f64.store offset=40 (local.get $p) (local.get $sign)))

(func $ld_ebuild_loops
  (local $phase i32)
  (local $joined f64)
  (local $u f64)
  (local $cx f64)
  (local $cy f64)
  (local $cz f64)
  (local $radius f64)
  (local $height f64)
  (local $distance f64)

  (local.set $phase (i32.load offset=0 (global.get $ENC)))
  (local.set $joined (call $ld_clamp01 (f64.load offset=16 (global.get $ENC))))

  ;; Separate.
  (if (i32.eqz (local.get $phase))
    (then
      (local.set $radius (f64.const 0.54))
      (local.set $height (f64.const 0.16))
      (local.set $distance (f64.const 0.84))))

  ;; Encounter.
  (if (i32.eq (local.get $phase) (i32.const 1))
    (then
      (local.set $radius
        (f64.add (f64.const 0.54) (f64.mul (f64.const 0.18) (local.get $joined))))
      (local.set $height
        (f64.add (f64.const 0.16) (f64.mul (f64.const 0.09) (local.get $joined))))
      (local.set $distance
        (f64.mul (f64.const 0.84) (f64.sub (f64.const 1.0) (local.get $joined))))))

  ;; Closed.
  (if (i32.eq (local.get $phase) (i32.const 2))
    (then
      (local.set $cx (f64.const -0.42))
      (local.set $cz (f64.const 0.08))
      (local.set $radius (f64.const 0.52))
      (local.set $height (f64.const 0.15))))

  ;; Scale.
  (if (i32.eq (local.get $phase) (i32.const 3))
    (then
      (local.set $u (call $ld_clamp01 (f64.load offset=32 (global.get $ENC))))
      (local.set $cx (f64.mul (f64.const -0.42) (f64.sub (f64.const 1.0) (local.get $u))))
      (local.set $cz (f64.mul (f64.const 0.08) (f64.sub (f64.const 1.0) (local.get $u))))
      (local.set $radius (f64.sub (f64.const 0.52) (f64.mul (f64.const 0.35) (local.get $u))))
      (local.set $height (f64.sub (f64.const 0.15) (f64.mul (f64.const 0.095) (local.get $u))))))

  ;; First constituent: sign +1.
  (call $ld_eloop_store
    (call $ld_eloop_addr (i32.const 0))
    (f64.add (local.get $cx) (f64.neg (local.get $distance)))
    (f64.add (local.get $cy) (f64.const 0.0))
    (f64.add (local.get $cz) (f64.const 0.0))
    (local.get $radius)
    (local.get $height)
    (f64.const 1.0))

  ;; Second constituent: sign -1.
  (call $ld_eloop_store
    (call $ld_eloop_addr (i32.const 1))
    (f64.add (local.get $cx) (local.get $distance))
    (f64.add (local.get $cy) (f64.const 0.0))
    (f64.add (local.get $cz) (f64.const 0.0))
    (local.get $radius)
    (local.get $height)
    (f64.const -1.0)))

;; -----------------------------------------------------------------------------------------------------
;; 4. Explicit encounter state exports
;; -----------------------------------------------------------------------------------------------------

(func $ld_encounter_set
      (export "ld_encounter_set")
      (param $phase i32)
      (param $pair i32)
      (param $hop f64)
      (param $join f64)
      (param $orbit f64)
      (param $nesting f64)
      (param $old_ring i32)
  (local $completed i32)
  (local $pulses i32)
  (local $p i32)

  (if (i32.gt_u (local.get $phase) (i32.const 3))
    (then (return)))
  (if (i32.gt_u (local.get $pair) (i32.const 1))
    (then (return)))

  (i32.store offset=0 (global.get $ENC) (local.get $phase))
  (i32.store offset=4 (global.get $ENC) (local.get $pair))
  (f64.store offset=8  (global.get $ENC) (local.get $hop))
  (f64.store offset=16 (global.get $ENC) (local.get $join))
  (f64.store offset=24 (global.get $ENC) (local.get $orbit))
  (f64.store offset=32 (global.get $ENC) (local.get $nesting))
  (i32.store offset=40 (global.get $ENC) (i32.ne (local.get $old_ring) (i32.const 0)))

  (local.set $completed (call $ld_ecompleted (local.get $hop)))
  (local.set $pulses
    (call $ld_epulses (local.get $phase) (local.get $pair) (local.get $completed)))

  (i32.store offset=44 (global.get $ENC) (local.get $completed))
  (i32.store offset=48 (global.get $ENC) (local.get $pulses))
  (i32.store offset=52 (global.get $ENC) (call $ld_emask (local.get $pair)))
  (f64.store offset=56 (global.get $ENC) (call $ld_eturn (local.get $pulses)))

  (call $ld_ebuild_cube)
  (call $ld_ebuild_contacts (local.get $pair))
  (call $ld_ebuild_loops)

  (local.set $p (call $ld_ecube_addr (local.get $completed)))
  (i32.store offset=64 (global.get $ENC) (i32.load offset=0 (local.get $p)))
  (i32.store offset=68 (global.get $ENC) (i32.load offset=4 (local.get $p)))
  (i32.store offset=72 (global.get $ENC) (i32.load offset=8 (local.get $p)))
  (i32.store offset=76 (global.get $ENC) (call $ld_eodd (local.get $p)))

  (i32.store offset=80 (global.get $ENC) (i32.const 0))
  (i32.store offset=84 (global.get $ENC) (i32.const 0)))

(func $ld_encounter_step (export "ld_encounter_step") (param $hop f64)
  (call $ld_encounter_set
    (i32.load offset=0 (global.get $ENC))
    (i32.load offset=4 (global.get $ENC))
    (local.get $hop)
    (f64.load offset=16 (global.get $ENC))
    (f64.load offset=24 (global.get $ENC))
    (f64.load offset=32 (global.get $ENC))
    (i32.load offset=40 (global.get $ENC))))

(func $ld_encounter_ptr (export "ld_encounter_ptr") (result i32)
  (global.get $ENC))

(func $ld_encounter_cube_ptr (export "ld_encounter_cube_ptr") (result i32)
  (global.get $ECUBE))

(func $ld_encounter_contacts_ptr (export "ld_encounter_contacts_ptr") (result i32)
  (global.get $ECONTACT))

(func $ld_encounter_loops_ptr (export "ld_encounter_loops_ptr") (result i32)
  (global.get $ELOOP))

(func $ld_encounter_trig_ptr (export "ld_encounter_trig_ptr") (result i32)
  (global.get $ETRIG))

(func $ld_encounter_trig_ready (export "ld_encounter_trig_ready") (param $ready i32)
  (i32.store offset=88 (global.get $ENC) (i32.ne (local.get $ready) (i32.const 0))))

(func $ld_encounter_completed (export "ld_encounter_completed") (result i32)
  (i32.load offset=44 (global.get $ENC)))

(func $ld_encounter_pulses (export "ld_encounter_pulses") (result i32)
  (i32.load offset=48 (global.get $ENC)))

(func $ld_encounter_turn (export "ld_encounter_turn") (result f64)
  (f64.load offset=56 (global.get $ENC)))

;; -----------------------------------------------------------------------------------------------------
;; 5. Exact braid endpoint arithmetic (pinned integer-hop trig table in $ETRIG)
;; -----------------------------------------------------------------------------------------------------

(func $ld_etrig_addr (param $h i32) (result i32)
  (i32.add
    (global.get $ETRIG)
    (i32.shl
      (i32.rem_u (local.get $h) (i32.const 15))
      (i32.const 7))))

;; 16 endpoints per curve, 24 bytes per endpoint.
;; curve 0: backbone side 0; curve 1: backbone side 1;
;; curve 2..4: side 0 strands; curve 5..7: side 1 strands.
(func $ld_esample_addr (param $curve i32) (param $h i32) (result i32)
  (i32.add
    (global.get $ESAMPLE)
    (i32.add
      (i32.mul (local.get $curve) (i32.const 384))
      (i32.mul (local.get $h) (i32.const 24)))))

(func $ld_eseparation (param $pair i32) (param $h i32) (result f64)
  (local $threshold f64)
  (local $v f64)
  (local $a i32)

  (local.set $h (i32.rem_u (local.get $h) (i32.const 15)))
  (if (call $ld_ehit (local.get $pair) (local.get $h))
    (then (return (f64.const 0.0))))

  (local.set $a (i32.add (local.get $pair) (i32.const 1)))
  (local.set $threshold
    (f64.load offset=24 (call $ld_etrig_addr (local.get $a))))
  (local.set $v
    (f64.sub
      (f64.load offset=24 (call $ld_etrig_addr (local.get $h)))
      (local.get $threshold)))

  (if (result f64) (f64.ge (local.get $v) (f64.const 0.0))
    (then (f64.div (local.get $v) (f64.sub (f64.const 1.0) (local.get $threshold))))
    (else (f64.div (local.get $v) (f64.add (f64.const 1.0) (local.get $threshold))))))

(func $ld_ebackbone (param $lp i32) (param $h i32) (param $dst i32)
  (local $q i32)
  (local $r f64)
  (local $z f64)

  (local.set $q (call $ld_etrig_addr (local.get $h)))
  (local.set $r
    (f64.mul
      (f64.load offset=24 (local.get $lp))
      (f64.sub
        (f64.const 1.0)
        (f64.mul (f64.const 0.145) (f64.load offset=16 (local.get $q))))))
  (local.set $z
    (call $ld_eseparation (i32.load offset=4 (global.get $ENC)) (local.get $h)))

  (f64.store offset=0 (local.get $dst)
    (f64.add
      (f64.load offset=0 (local.get $lp))
      (f64.mul (local.get $r) (f64.load offset=0 (local.get $q)))))
  (f64.store offset=8 (local.get $dst)
    (f64.add
      (f64.load offset=8 (local.get $lp))
      (f64.mul (local.get $r) (f64.load offset=8 (local.get $q)))))
  (f64.store offset=16 (local.get $dst)
    (f64.add
      (f64.load offset=16 (local.get $lp))
      (f64.mul
        (f64.mul
          (f64.load offset=40 (local.get $lp))
          (f64.load offset=32 (local.get $lp)))
        (local.get $z)))))

(func $ld_estrand (param $side i32) (param $phase i32) (param $h i32) (param $dst i32)
  (local $lp i32)
  (local $base i32)
  (local $q i32)
  (local $tw i32)
  (local $k i32)
  (local $z f64)
  (local $neck f64)
  (local $tube f64)
  (local $radial f64)
  (local $vertical f64)

  (local.set $lp (call $ld_eloop_addr (local.get $side)))
  (local.set $base (call $ld_esample_addr (local.get $side) (local.get $h)))
  (local.set $q (call $ld_etrig_addr (local.get $h)))
  (local.set $k (i32.add (i32.mul (local.get $side) (i32.const 3)) (local.get $phase)))
  (local.set $tw
    (i32.add
      (local.get $q)
      (i32.add (i32.const 32) (i32.shl (local.get $k) (i32.const 4)))))

  (local.set $z
    (call $ld_eseparation (i32.load offset=4 (global.get $ENC)) (local.get $h)))
  (local.set $neck
    (f64.min (f64.mul (f64.abs (local.get $z)) (f64.const 4.0)) (f64.const 1.0)))
  (local.set $tube
    (f64.mul (f64.mul (f64.load offset=24 (local.get $lp)) (f64.const 0.105)) (local.get $neck)))
  (local.set $radial (f64.mul (local.get $tube) (f64.load offset=0 (local.get $tw))))
  (local.set $vertical (f64.mul (local.get $tube) (f64.load offset=8 (local.get $tw))))

  (f64.store offset=0 (local.get $dst)
    (f64.add
      (f64.load offset=0 (local.get $base))
      (f64.mul (local.get $radial) (f64.load offset=0 (local.get $q)))))
  (f64.store offset=8 (local.get $dst)
    (f64.add
      (f64.load offset=8 (local.get $base))
      (f64.mul (local.get $radial) (f64.load offset=8 (local.get $q)))))
  (f64.store offset=16 (local.get $dst)
    (f64.add
      (f64.load offset=16 (local.get $base))
      (local.get $vertical))))

(func $ld_encounter_samples (export "ld_encounter_samples") (result i32)
  (local $side i32)
  (local $phase i32)
  (local $h i32)
  (local $curve i32)
  (local $lp i32)

  ;; Refuse to present zero-filled coefficient memory as geometry.
  (if (i32.ne (i32.load offset=88 (global.get $ENC)) (i32.const 1))
    (then (return (i32.const 0))))

  (block $s_done
    (loop $s_again
      (br_if $s_done (i32.ge_u (local.get $side) (i32.const 2)))
      (local.set $lp (call $ld_eloop_addr (local.get $side)))
      (local.set $h (i32.const 0))
      (block $h_done
        (loop $h_again
          (br_if $h_done (i32.gt_u (local.get $h) (i32.const 15)))
          (call $ld_ebackbone
            (local.get $lp)
            (local.get $h)
            (call $ld_esample_addr (local.get $side) (local.get $h)))
          (local.set $phase (i32.const 0))
          (block $p_done
            (loop $p_again
              (br_if $p_done (i32.ge_u (local.get $phase) (i32.const 3)))
              (local.set $curve
                (i32.add
                  (i32.const 2)
                  (i32.add (i32.mul (local.get $side) (i32.const 3)) (local.get $phase))))
              (call $ld_estrand
                (local.get $side)
                (local.get $phase)
                (local.get $h)
                (call $ld_esample_addr (local.get $curve) (local.get $h)))
              (local.set $phase (i32.add (local.get $phase) (i32.const 1)))
              (br $p_again)))
          (local.set $h (i32.add (local.get $h) (i32.const 1)))
          (br $h_again)))
      (local.set $side (i32.add (local.get $side) (i32.const 1)))
      (br $s_again)))
  (global.get $ESAMPLE))

;; -----------------------------------------------------------------------------------------------------
;; 6. Local coincidence readout
;; -----------------------------------------------------------------------------------------------------

(func $ld_edistance2 (param $a i32) (param $b i32) (result f64)
  (local $dx f64)
  (local $dy f64)
  (local $dz f64)
  (local.set $dx (f64.sub (f64.load offset=0 (local.get $a)) (f64.load offset=0 (local.get $b))))
  (local.set $dy (f64.sub (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b))))
  (local.set $dz (f64.sub (f64.load offset=16 (local.get $a)) (f64.load offset=16 (local.get $b))))
  (f64.add
    (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
    (f64.mul (local.get $dz) (local.get $dz))))

(func $ld_encounter_r2 (export "ld_encounter_r2") (param $h i32) (result f64)
  (if (i32.gt_u (local.get $h) (i32.const 15))
    (then (return (f64.const -1.0))))
  (if (i32.ne (i32.load offset=88 (global.get $ENC)) (i32.const 1))
    (then (return (f64.const -1.0))))

  (call $ld_ebackbone
    (call $ld_eloop_addr (i32.const 0))
    (local.get $h)
    (call $ld_esample_addr (i32.const 0) (local.get $h)))
  (call $ld_ebackbone
    (call $ld_eloop_addr (i32.const 1))
    (local.get $h)
    (call $ld_esample_addr (i32.const 1) (local.get $h)))

  (call $ld_edistance2
    (call $ld_esample_addr (i32.const 0) (local.get $h))
    (call $ld_esample_addr (i32.const 1) (local.get $h))))

;; -----------------------------------------------------------------------------------------------------
;; 7. Even-parity word membership and illustrative three-copy nodes
;; -----------------------------------------------------------------------------------------------------

(func $ld_encounter_even_word (export "ld_encounter_even_word") (param $word i32) (result i32)
  (if (i32.gt_u (local.get $word) (i32.const 31))
    (then (return (i32.const 0))))
  (i32.eqz (i32.and (i32.popcnt (local.get $word)) (i32.const 1))))

;; Write three illustrative copy nodes, 24 bytes each, into $ERETURN.
(func $ld_encounter_copy_nodes (export "ld_encounter_copy_nodes") (result i32)
  (local $center i32)
  (local $i i32)
  (local $p i32)
  (local $dx f64)

  (local.set $center (global.get $ELOOP))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $i) (i32.const 3)))
      (local.set $p (i32.add (global.get $ERETURN) (i32.mul (local.get $i) (i32.const 24))))
      (local.set $dx
        (if (result f64) (i32.eqz (local.get $i))
          (then (f64.const -0.35))
          (else
            (if (result f64) (i32.eq (local.get $i) (i32.const 1))
              (then (f64.const 0.0))
              (else (f64.const 0.35))))))
      (f64.store offset=0 (local.get $p) (f64.add (f64.load offset=0 (local.get $center)) (local.get $dx)))
      (f64.store offset=8 (local.get $p) (f64.add (f64.load offset=8 (local.get $center)) (f64.const 0.0)))
      (f64.store offset=16 (local.get $p) (f64.add (f64.load offset=16 (local.get $center)) (f64.const -0.48)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $again)))
  (global.get $ERETURN))
