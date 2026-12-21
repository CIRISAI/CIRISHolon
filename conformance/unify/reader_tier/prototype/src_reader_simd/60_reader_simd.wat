;; =====================================================================
;; 60_reader_simd.wat
;;
;; WHAT IT IS
;;   The reader tier's walk and views: a stack of up to four fields of
;;   sides L, L/3, L/9, L/27 on pages of its own, stepped one hop at a
;;   time and backward, with the 27-to-1 view of each tier from the one
;;   below, the price of that view, a mode read, a shear kick and the
;;   read as one reader branch sees it.
;; WHY IT EXISTS
;;   The family's field walk steps a whole beat and has one field. A
;;   reader has a phase inside the beat and an acuity, the tier.
;; LADDER AND STRAIGHT LINE
;;   Step 1 (one cell a frame), step 2 (three frames, one beat), and the
;;   step of three cells that carries a copy of the walk on each class.
;; LEAN
;;   StraightLine.frame, beat_length, frame_length, span_beat;
;;   ForcedThree.frame_spans_three_cells, tripled_is_driven,
;;   step_three_is_the_walk_on_a_class; Tiers.closed_comp;
;;   RelationalEndToEnd.relational_closure_witness, six_pulse_geometry.
;; SPEC
;;   engine/kernel/SPEC_READER.md sections 2 to 5.
;; REFEREE
;;   engine/kernel/reader_ref.mjs, written from the SPEC alone.
;; MEMORY IT OWNS
;;   [0x300000, 0x2250000): header, phase table, tier fields and views.
;; CALLS
;;   00: $zero16 $complex $cis $cmul $conj $times_i $sqnorm $dot
;;       $angle_ok $bounded
;;   20: $hopcode $shift $fd_hit $fd_encounter $fd_set_twist
;;       $prepare_rotation
;; CALLED BY
;;   70_reader_marks_simd.wat ($rd_tier).
;; EXPORTS
;;   rd_init rd_header_ptr rd_field_ptr rd_view_ptr rd_set_origin
;;   rd_sync rd_view rd_hop rd_hop_inv rd_shift rd_encounter rd_defect
;;   rd_mode rd_kick rd_read rd_hopcode
;; CERTIFIED
;;   engine/kernel/READER_RESULTS.md.
;; THE CONTRACT A REVIEWER MUST NOT BREAK
;;   Every export returns with the family's six field globals as it
;;   found them. No export writes below 0x300000 but rd_init, which sets
;;   the walk's shared schedule, rotations and twist as fd_init does. A
;;   view, a defect and a mode read change no field and no clock.
;; CONSTANTS
;;   TAU = 0x1.921fb54442d18p+2, the full turn, nearest double.
;;   HALF27 is the family's INVROOT27 = 0.19245008972987526.
;; =====================================================================

(global $RDH i32 (i32.const 0x300000))
(global $RDTAB i32 (i32.const 0x301000))
(global $RDHEAP i32 (i32.const 0x302000))
(global $RDV3 i32 (i32.const 0x310000))
(global $RDF3A i32 (i32.const 0x310800))
(global $RDF3B i32 (i32.const 0x310c00))
(global $RDV2 i32 (i32.const 0x311000))
(global $RDF2A i32 (i32.const 0x31c000))
(global $RDF2B i32 (i32.const 0x322000))
(global $RDV1 i32 (i32.const 0x330000))
(global $RDF1A i32 (i32.const 0x450000))
(global $RDF1B i32 (i32.const 0x4e0000))
(global $RDF0A i32 (i32.const 0x570000))
(global $RDF0B i32 (i32.const 0x13e0000))

(global $RDMAGIC i32 (i32.const 0x31304452))
(global $RDTAU f64 (f64.const 0x1.921fb54442d18p+2))

(global $rd_keep_l (mut i32) (i32.const 0))
(global $rd_keep_l2 (mut i32) (i32.const 0))
(global $rd_keep_v (mut i32) (i32.const 0))
(global $rd_keep_fsize (mut i32) (i32.const 0))
(global $rd_keep_src (mut i32) (i32.const 0))
(global $rd_keep_dst (mut i32) (i32.const 0))

;; The address of tier j's record in the header.
(func $rd_tier (param $j i32) (result i32)
  (i32.add
    (i32.add (global.get $RDH) (i32.const 64))
    (i32.mul (local.get $j) (i32.const 48))))

;; Keep the family's field globals, and give them back.
(func $rd_enter
  (global.set $rd_keep_l (global.get $L))
  (global.set $rd_keep_l2 (global.get $L2))
  (global.set $rd_keep_v (global.get $V))
  (global.set $rd_keep_fsize (global.get $FSIZE))
  (global.set $rd_keep_src (global.get $SRC))
  (global.set $rd_keep_dst (global.get $DST)))

(func $rd_leave
  (global.set $L (global.get $rd_keep_l))
  (global.set $L2 (global.get $rd_keep_l2))
  (global.set $V (global.get $rd_keep_v))
  (global.set $FSIZE (global.get $rd_keep_fsize))
  (global.set $SRC (global.get $rd_keep_src))
  (global.set $DST (global.get $rd_keep_dst)))

;; Point the family's field globals at the tier whose record is at t,
;; and write its two buffers back after a hop has exchanged them.
(func $rd_bind (param $t i32)
  (local $l i32)
  (local.set $l (i32.load (local.get $t)))
  (global.set $L (local.get $l))
  (global.set $L2 (i32.mul (local.get $l) (local.get $l)))
  (global.set $V (i32.load offset=40 (local.get $t)))
  (global.set $FSIZE (i32.mul (global.get $V) (i32.const 96)))
  (global.set $SRC (i32.load offset=16 (local.get $t)))
  (global.set $DST (i32.load offset=20 (local.get $t))))

(func $rd_unbind (param $t i32)
  (i32.store offset=16 (local.get $t) (global.get $SRC))
  (i32.store offset=20 (local.get $t) (global.get $DST)))

;; The fixed bases of tier j: which = 0 field A, 1 field B, 2 view.
(func $rd_base (param $j i32) (param $which i32) (result i32)
  (if (i32.eqz (local.get $j))
    (then
      (return
        (select
          (i32.const 0)
          (select (global.get $RDF0B) (global.get $RDF0A) (local.get $which))
          (i32.eq (local.get $which) (i32.const 2))))))
  (if (i32.eq (local.get $j) (i32.const 1))
    (then
      (return
        (select
          (global.get $RDV1)
          (select (global.get $RDF1B) (global.get $RDF1A) (local.get $which))
          (i32.eq (local.get $which) (i32.const 2))))))
  (if (i32.eq (local.get $j) (i32.const 2))
    (then
      (return
        (select
          (global.get $RDV2)
          (select (global.get $RDF2B) (global.get $RDF2A) (local.get $which))
          (i32.eq (local.get $which) (i32.const 2))))))
  (select
    (global.get $RDV3)
    (select (global.get $RDF3B) (global.get $RDF3A) (local.get $which))
    (i32.eq (local.get $which) (i32.const 2))))

(func (export "rd_header_ptr") (result i32)
  (global.get $RDH))

(func (export "rd_field_ptr") (param $j i32) (result i32)
  (if (i32.ge_u (local.get $j) (i32.load offset=4 (global.get $RDH)))
    (then (return (i32.const 0))))
  (i32.load offset=16 (call $rd_tier (local.get $j))))

(func (export "rd_view_ptr") (param $j i32) (result i32)
  (if (i32.ge_u (local.get $j) (i32.load offset=4 (global.get $RDH)))
    (then (return (i32.const 0))))
  (i32.load offset=24 (call $rd_tier (local.get $j))))

;; Make the stack: sides, clocks, origins, zeroed fields and views, and
;; the walk's schedule, two rotations and zero twist as fd_init sets them.
;; Codes: 1 side, 2 tiers, 3 mask, 4 schedule, 5 angles.
(func (export "rd_init")
  (param $side i32) (param $tiers i32) (param $encmask i32)
  (param $schedule i32) (param $theta f64) (param $q f64) (param $mix f64)
  (result i32)
  (local $j i32)
  (local $l i32)
  (local $t i32)
  (local $p i32)
  (local $v i32)
  (local $a f64)
  (local $b f64)

  (if (i32.or
        (i32.or
          (i32.lt_u (local.get $side) (i32.const 2))
          (i32.gt_u (local.get $side) (i32.const 54)))
        (i32.and (local.get $side) (i32.const 1)))
    (then (return (i32.const 1))))

  (if (i32.or
        (i32.lt_u (local.get $tiers) (i32.const 1))
        (i32.gt_u (local.get $tiers) (i32.const 4)))
    (then (return (i32.const 2))))

  (local.set $p (i32.const 1))
  (local.set $j (i32.const 1))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $j) (local.get $tiers)))
      (local.set $p (i32.mul (local.get $p) (i32.const 3)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $again)))
  (if (i32.rem_u (local.get $side) (local.get $p))
    (then (return (i32.const 2))))

  (if (i32.shr_u (local.get $encmask) (local.get $tiers))
    (then (return (i32.const 3))))

  (if (i32.gt_u (local.get $schedule) (i32.const 2))
    (then (return (i32.const 4))))

  (local.set $a (f64.mul (local.get $theta) (local.get $q)))
  (local.set $b (f64.mul (local.get $theta) (local.get $mix)))
  (if (i32.eqz
        (i32.and
          (i32.and
            (call $bounded (local.get $theta))
            (call $bounded (local.get $q)))
          (i32.and
            (call $bounded (local.get $mix))
            (i32.and
              (call $angle_ok (local.get $a))
              (call $angle_ok (local.get $b))))))
    (then (return (i32.const 5))))

  (global.set $SCHEDULE (local.get $schedule))
  (global.set $CHARGE (local.get $q))
  (global.set $FDTHETA (local.get $theta))
  (global.set $MIX (local.get $mix))
  (drop (call $fd_set_twist (f64.const 0) (f64.const 0) (f64.const 0)))
  (call $prepare_rotation (global.get $ROT) (local.get $a))
  (call $prepare_rotation (i32.add (global.get $ROT) (i32.const 32)) (local.get $b))

  (call $zero16 (global.get $RDH) (i32.const 256))
  (i32.store (global.get $RDH) (global.get $RDMAGIC))
  (i32.store offset=4 (global.get $RDH) (local.get $tiers))
  (i32.store offset=12 (global.get $RDH) (local.get $encmask))

  (local.set $l (local.get $side))
  (local.set $p (i32.const 1))
  (local.set $j (i32.const 0))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $j) (local.get $tiers)))
      (local.set $t (call $rd_tier (local.get $j)))
      (local.set $v (i32.mul (local.get $l) (i32.mul (local.get $l) (local.get $l))))
      (i32.store (local.get $t) (local.get $l))
      (i32.store offset=12 (local.get $t) (local.get $p))
      (i32.store offset=16 (local.get $t) (call $rd_base (local.get $j) (i32.const 0)))
      (i32.store offset=20 (local.get $t) (call $rd_base (local.get $j) (i32.const 1)))
      (i32.store offset=24 (local.get $t) (call $rd_base (local.get $j) (i32.const 2)))
      (i32.store offset=40 (local.get $t) (local.get $v))
      (call $zero16 (call $rd_base (local.get $j) (i32.const 0)) (i32.mul (local.get $v) (i32.const 96)))
      (call $zero16 (call $rd_base (local.get $j) (i32.const 1)) (i32.mul (local.get $v) (i32.const 96)))
      (if (local.get $j)
        (then
          (call $zero16 (call $rd_base (local.get $j) (i32.const 2)) (i32.mul (local.get $v) (i32.const 192)))))
      (local.set $l (i32.div_u (local.get $l) (i32.const 3)))
      (local.set $p (i32.mul (local.get $p) (i32.const 3)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $again)))
  (i32.const 0))

;; Where tier j's blocks begin inside tier j-1: each of 0, 1, 2.
;; Code 1: no such tier, or a value above 2.
(func (export "rd_set_origin")
  (param $j i32) (param $ox i32) (param $oy i32) (param $oz i32)
  (result i32)
  (local $t i32)
  (if (i32.or
        (i32.or
          (i32.eqz (local.get $j))
          (i32.ge_u (local.get $j) (i32.load offset=4 (global.get $RDH))))
        (i32.or
          (i32.gt_u (local.get $ox) (i32.const 2))
          (i32.or
            (i32.gt_u (local.get $oy) (i32.const 2))
            (i32.gt_u (local.get $oz) (i32.const 2)))))
    (then (return (i32.const 1))))
  (local.set $t (call $rd_tier (local.get $j)))
  (i32.store offset=28 (local.get $t) (local.get $ox))
  (i32.store offset=32 (local.get $t) (local.get $oy))
  (i32.store offset=36 (local.get $t) (local.get $oz))
  (i32.const 0))

;; Tier j takes the next hop of its own beat, then the encounter where
;; its schedule names that hop and the mask allows it.
(func $rd_step (param $j i32)
  (local $t i32)
  (local $h i32)
  (local $code i32)
  (local.set $t (call $rd_tier (local.get $j)))
  (local.set $h (i32.load offset=4 (local.get $t)))
  (call $rd_bind (local.get $t))
  (local.set $code (call $hopcode (local.get $h)))
  (call $shift
    (i32.shr_u (local.get $code) (i32.const 2))
    (i32.and (local.get $code) (i32.const 3))
    (i32.const 0))
  (if (i32.and
        (i32.shr_u (i32.load offset=12 (global.get $RDH)) (local.get $j))
        (i32.const 1))
    (then
      (if (call $fd_hit (local.get $h))
        (then (call $fd_encounter (i32.const 0))))))
  (call $rd_unbind (local.get $t))
  (local.set $h (i32.add (local.get $h) (i32.const 1)))
  (if (i32.eq (local.get $h) (i32.const 15))
    (then
      (local.set $h (i32.const 0))
      (if (i32.eqz (local.get $j))
        (then
          (i32.store offset=8 (global.get $RDH)
            (i32.add (i32.load offset=8 (global.get $RDH)) (i32.const 1)))))))
  (i32.store offset=4 (local.get $t) (local.get $h)))

;; Tier j gives back its last hop: the encounter first, then the hop.
(func $rd_unstep (param $j i32)
  (local $t i32)
  (local $h i32)
  (local $code i32)
  (local.set $t (call $rd_tier (local.get $j)))
  (local.set $h (i32.load offset=4 (local.get $t)))
  (if (i32.eqz (local.get $h))
    (then
      (local.set $h (i32.const 14))
      (if (i32.eqz (local.get $j))
        (then
          (i32.store offset=8 (global.get $RDH)
            (i32.sub (i32.load offset=8 (global.get $RDH)) (i32.const 1))))))
    (else
      (local.set $h (i32.sub (local.get $h) (i32.const 1)))))
  (call $rd_bind (local.get $t))
  (if (i32.and
        (i32.shr_u (i32.load offset=12 (global.get $RDH)) (local.get $j))
        (i32.const 1))
    (then
      (if (call $fd_hit (local.get $h))
        (then (call $fd_encounter (i32.const 1))))))
  (local.set $code (call $hopcode (local.get $h)))
  (call $shift
    (i32.shr_u (local.get $code) (i32.const 2))
    (i32.and (local.get $code) (i32.const 3))
    (i32.const 1))
  (call $rd_unbind (local.get $t))
  (i32.store offset=4 (local.get $t) (local.get $h)))

;; n fine hops forward. Tier j hops when its count of fine hops reaches
;; three to the j. Returns tier 0's place in its beat, 0 to 14.
(func (export "rd_hop") (param $n i32) (result i32)
  (local $k i32)
  (local $j i32)
  (local $t i32)
  (local $s i32)
  (local $tiers i32)
  (local.set $tiers (i32.load offset=4 (global.get $RDH)))
  (if (i32.eqz (local.get $tiers)) (then (return (i32.const 0))))
  (call $rd_enter)
  (local.set $k (i32.const 0))
  (block $done
    (loop $again
      (br_if $done (i32.ge_s (local.get $k) (local.get $n)))
      (local.set $j (i32.const 0))
      (block $tdone
        (loop $tagain
          (br_if $tdone (i32.ge_u (local.get $j) (local.get $tiers)))
          (local.set $t (call $rd_tier (local.get $j)))
          (local.set $s (i32.add (i32.load offset=8 (local.get $t)) (i32.const 1)))
          (if (i32.eq (local.get $s) (i32.load offset=12 (local.get $t)))
            (then
              (i32.store offset=8 (local.get $t) (i32.const 0))
              (call $rd_step (local.get $j)))
            (else
              (i32.store offset=8 (local.get $t) (local.get $s))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $tagain)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $again)))
  (call $rd_leave)
  (i32.load offset=4 (call $rd_tier (i32.const 0))))

;; n fine hops backward, the exact reverse order of rd_hop.
(func (export "rd_hop_inv") (param $n i32) (result i32)
  (local $k i32)
  (local $j i32)
  (local $t i32)
  (local $s i32)
  (local $tiers i32)
  (local.set $tiers (i32.load offset=4 (global.get $RDH)))
  (if (i32.eqz (local.get $tiers)) (then (return (i32.const 0))))
  (call $rd_enter)
  (local.set $k (i32.const 0))
  (block $done
    (loop $again
      (br_if $done (i32.ge_s (local.get $k) (local.get $n)))
      (local.set $j (local.get $tiers))
      (block $tdone
        (loop $tagain
          (br_if $tdone (i32.eqz (local.get $j)))
          (local.set $j (i32.sub (local.get $j) (i32.const 1)))
          (local.set $t (call $rd_tier (local.get $j)))
          (local.set $s (i32.load offset=8 (local.get $t)))
          (if (i32.eqz (local.get $s))
            (then
              (i32.store offset=8 (local.get $t)
                (i32.sub (i32.load offset=12 (local.get $t)) (i32.const 1)))
              (call $rd_unstep (local.get $j)))
            (else
              (i32.store offset=8 (local.get $t) (i32.sub (local.get $s) (i32.const 1)))))
          (br $tagain)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $again)))
  (call $rd_leave)
  (i32.load offset=4 (call $rd_tier (i32.const 0))))

;; One bare hop of tier j: no clock, no encounter. Code 1: arguments.
(func (export "rd_shift")
  (param $j i32) (param $axis i32) (param $w i32) (param $inv i32)
  (result i32)
  (local $t i32)
  (if (i32.ge_u (local.get $j) (i32.load offset=4 (global.get $RDH)))
    (then (return (i32.const 1))))
  (local.set $t (call $rd_tier (local.get $j)))
  (if (i32.or
        (i32.or
          (i32.gt_u (local.get $axis) (i32.const 2))
          (i32.gt_u (local.get $inv) (i32.const 1)))
        (i32.or
          (i32.eqz (local.get $w))
          (i32.gt_u (local.get $w) (i32.load (local.get $t)))))
    (then (return (i32.const 1))))
  (call $rd_enter)
  (call $rd_bind (local.get $t))
  (call $shift (local.get $axis) (local.get $w) (local.get $inv))
  (call $rd_unbind (local.get $t))
  (call $rd_leave)
  (i32.const 0))

;; One bare encounter pulse on tier j. Code 1: arguments.
(func (export "rd_encounter") (param $j i32) (param $inv i32) (result i32)
  (if (i32.or
        (i32.ge_u (local.get $j) (i32.load offset=4 (global.get $RDH)))
        (i32.gt_u (local.get $inv) (i32.const 1)))
    (then (return (i32.const 1))))
  (call $rd_enter)
  (call $rd_bind (call $rd_tier (local.get $j)))
  (call $fd_encounter (local.get $inv))
  (call $rd_leave)
  (i32.const 0))

;; View j from the tier below: 27 children to one site, each component
;; apart. Children in raster order, x fastest. A child past the box edge
;; is read one box back and turned by that axis's twist, x then y then z.
(func $rd_reduce (param $j i32)
  (local $t i32)
  (local $lc i32)
  (local $lf i32)
  (local $src i32)
  (local $stride i32)
  (local $fine i32)
  (local $ox i32)
  (local $oy i32)
  (local $oz i32)
  (local $bx i32)
  (local $by i32)
  (local $bz i32)
  (local $dx i32)
  (local $dy i32)
  (local $dz i32)
  (local $x i32)
  (local $y i32)
  (local $z i32)
  (local $wx i32)
  (local $wy i32)
  (local $wz i32)
  (local $c i32)
  (local $p i32)
  (local $out i32)
  (local $v v128)
  (local $sum v128)
  (local $total f64)

  (local.set $t (call $rd_tier (local.get $j)))
  (local.set $lc (i32.load (local.get $t)))
  (local.set $lf (i32.mul (local.get $lc) (i32.const 3)))
  (local.set $ox (i32.load offset=28 (local.get $t)))
  (local.set $oy (i32.load offset=32 (local.get $t)))
  (local.set $oz (i32.load offset=36 (local.get $t)))
  (local.set $out (i32.load offset=24 (local.get $t)))
  (local.set $fine (i32.eq (local.get $j) (i32.const 1)))
  (if (local.get $fine)
    (then
      (local.set $src (i32.load offset=16 (call $rd_tier (i32.const 0))))
      (local.set $stride (i32.const 96)))
    (else
      (local.set $src
        (i32.load offset=24 (call $rd_tier (i32.sub (local.get $j) (i32.const 1)))))
      (local.set $stride (i32.const 192))))

  (local.set $bz (i32.const 0))
  (block $zdone (loop $zagain
    (br_if $zdone (i32.ge_u (local.get $bz) (local.get $lc)))
    (local.set $by (i32.const 0))
    (block $ydone (loop $yagain
      (br_if $ydone (i32.ge_u (local.get $by) (local.get $lc)))
      (local.set $bx (i32.const 0))
      (block $xdone (loop $xagain
        (br_if $xdone (i32.ge_u (local.get $bx) (local.get $lc)))
        (local.set $c (i32.const 0))
        (block $cdone (loop $cagain
          (br_if $cdone (i32.ge_u (local.get $c) (i32.const 6)))
          (local.set $sum (v128.const f64x2 0 0))
          (local.set $total (f64.const 0))
          (local.set $dz (i32.const 0))
          (block $kzdone (loop $kzagain
            (br_if $kzdone (i32.ge_u (local.get $dz) (i32.const 3)))
            (local.set $z
              (i32.add (i32.add (i32.mul (local.get $bz) (i32.const 3)) (local.get $oz)) (local.get $dz)))
            (local.set $wz (i32.ge_u (local.get $z) (local.get $lf)))
            (if (local.get $wz) (then (local.set $z (i32.sub (local.get $z) (local.get $lf)))))
            (local.set $dy (i32.const 0))
            (block $kydone (loop $kyagain
              (br_if $kydone (i32.ge_u (local.get $dy) (i32.const 3)))
              (local.set $y
                (i32.add (i32.add (i32.mul (local.get $by) (i32.const 3)) (local.get $oy)) (local.get $dy)))
              (local.set $wy (i32.ge_u (local.get $y) (local.get $lf)))
              (if (local.get $wy) (then (local.set $y (i32.sub (local.get $y) (local.get $lf)))))
              (local.set $dx (i32.const 0))
              (block $kxdone (loop $kxagain
                (br_if $kxdone (i32.ge_u (local.get $dx) (i32.const 3)))
                (local.set $x
                  (i32.add (i32.add (i32.mul (local.get $bx) (i32.const 3)) (local.get $ox)) (local.get $dx)))
                (local.set $wx (i32.ge_u (local.get $x) (local.get $lf)))
                (if (local.get $wx) (then (local.set $x (i32.sub (local.get $x) (local.get $lf)))))
                (local.set $p
                  (i32.add (local.get $src)
                    (i32.mul (local.get $stride)
                      (i32.add (local.get $x)
                        (i32.mul (local.get $lf)
                          (i32.add (local.get $y)
                            (i32.mul (local.get $lf) (local.get $z))))))))
                (local.set $v
                  (v128.load (i32.add (local.get $p) (i32.shl (local.get $c) (i32.const 4)))))
                (local.set $total
                  (f64.add (local.get $total)
                    (if (result f64) (local.get $fine)
                      (then (call $sqnorm (local.get $v)))
                      (else
                        (f64.load offset=96
                          (i32.add (local.get $p) (i32.shl (local.get $c) (i32.const 3))))))))
                (if (local.get $wx)
                  (then (local.set $v (call $cmul (local.get $v) (v128.load (global.get $TW))))))
                (if (local.get $wy)
                  (then (local.set $v (call $cmul (local.get $v) (v128.load offset=16 (global.get $TW))))))
                (if (local.get $wz)
                  (then (local.set $v (call $cmul (local.get $v) (v128.load offset=32 (global.get $TW))))))
                (local.set $sum (f64x2.add (local.get $sum) (local.get $v)))
                (local.set $dx (i32.add (local.get $dx) (i32.const 1)))
                (br $kxagain)))
              (local.set $dy (i32.add (local.get $dy) (i32.const 1)))
              (br $kyagain)))
            (local.set $dz (i32.add (local.get $dz) (i32.const 1)))
            (br $kzagain)))
          (local.set $v
            (f64x2.mul (local.get $sum) (f64x2.splat (global.get $INVROOT27))))
          (v128.store (i32.add (local.get $out) (i32.shl (local.get $c) (i32.const 4))) (local.get $v))
          (f64.store offset=96
            (i32.add (local.get $out) (i32.shl (local.get $c) (i32.const 3)))
            (local.get $total))
          (f64.store offset=144
            (i32.add (local.get $out) (i32.shl (local.get $c) (i32.const 3)))
            (f64.sub (local.get $total) (call $sqnorm (local.get $v))))
          (local.set $c (i32.add (local.get $c) (i32.const 1)))
          (br $cagain)))
        (local.set $out (i32.add (local.get $out) (i32.const 192)))
        (local.set $bx (i32.add (local.get $bx) (i32.const 1)))
        (br $xagain)))
      (local.set $by (i32.add (local.get $by) (i32.const 1)))
      (br $yagain)))
    (local.set $bz (i32.add (local.get $bz) (i32.const 1)))
    (br $zagain))))

;; Every view, tier 1 first, each from the one below.
(func $rd_views
  (local $j i32)
  (local $tiers i32)
  (local.set $tiers (i32.load offset=4 (global.get $RDH)))
  (local.set $j (i32.const 1))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $j) (local.get $tiers)))
      (call $rd_reduce (local.get $j))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $again))))

(func (export "rd_view") (result i32)
  (if (i32.eqz (i32.load offset=4 (global.get $RDH)))
    (then (return (i32.const 1))))
  (call $rd_views)
  (i32.const 0))

;; The readers begin: every view is taken, each tier above 0 starts its
;; own walk from what it sees, and its clock is set to zero. Tier 0's
;; field and clock are left as they are.
(func (export "rd_sync") (result i32)
  (local $j i32)
  (local $tiers i32)
  (local $t i32)
  (local $p i32)
  (local $q i32)
  (local $end i32)
  (local.set $tiers (i32.load offset=4 (global.get $RDH)))
  (if (i32.eqz (local.get $tiers)) (then (return (i32.const 1))))
  (call $rd_views)
  (local.set $j (i32.const 1))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $j) (local.get $tiers)))
      (local.set $t (call $rd_tier (local.get $j)))
      (local.set $p (i32.load offset=24 (local.get $t)))
      (local.set $q (i32.load offset=16 (local.get $t)))
      (local.set $end
        (i32.add (local.get $p) (i32.mul (i32.load offset=40 (local.get $t)) (i32.const 192))))
      (block $cdone
        (loop $cagain
          (br_if $cdone (i32.ge_u (local.get $p) (local.get $end)))
          (v128.store (local.get $q) (v128.load (local.get $p)))
          (v128.store offset=16 (local.get $q) (v128.load offset=16 (local.get $p)))
          (v128.store offset=32 (local.get $q) (v128.load offset=32 (local.get $p)))
          (v128.store offset=48 (local.get $q) (v128.load offset=48 (local.get $p)))
          (v128.store offset=64 (local.get $q) (v128.load offset=64 (local.get $p)))
          (v128.store offset=80 (local.get $q) (v128.load offset=80 (local.get $p)))
          (local.set $p (i32.add (local.get $p) (i32.const 192)))
          (local.set $q (i32.add (local.get $q) (i32.const 96)))
          (br $cagain)))
      (i32.store offset=4 (local.get $t) (i32.const 0))
      (i32.store offset=8 (local.get $t) (i32.const 0))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $again)))
  (i32.const 0))

;; The price of tier j's view: the views are taken afresh, then four
;; sums over sites in raster order and components 0 to 5.
;; res0 = sum |a - f|^2, res1 = sum |a|^2, res2 = sum W, res3 = sum |f|^2.
;; Code 1: no such tier.
(func (export "rd_defect") (param $j i32) (result i32)
  (local $t i32)
  (local $p i32)
  (local $q i32)
  (local $end i32)
  (local $c i32)
  (local $a v128)
  (local $f v128)
  (local $d0 f64)
  (local $d1 f64)
  (local $d2 f64)
  (local $d3 f64)
  (if (i32.or
        (i32.eqz (local.get $j))
        (i32.ge_u (local.get $j) (i32.load offset=4 (global.get $RDH))))
    (then (return (i32.const 1))))
  (call $rd_views)
  (local.set $t (call $rd_tier (local.get $j)))
  (local.set $p (i32.load offset=24 (local.get $t)))
  (local.set $q (i32.load offset=16 (local.get $t)))
  (local.set $end
    (i32.add (local.get $p) (i32.mul (i32.load offset=40 (local.get $t)) (i32.const 192))))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $c (i32.const 0))
      (block $cdone
        (loop $cagain
          (br_if $cdone (i32.ge_u (local.get $c) (i32.const 6)))
          (local.set $a (v128.load (i32.add (local.get $p) (i32.shl (local.get $c) (i32.const 4)))))
          (local.set $f (v128.load (i32.add (local.get $q) (i32.shl (local.get $c) (i32.const 4)))))
          (local.set $d0
            (f64.add (local.get $d0) (call $sqnorm (f64x2.sub (local.get $a) (local.get $f)))))
          (local.set $d1 (f64.add (local.get $d1) (call $sqnorm (local.get $a))))
          (local.set $d2
            (f64.add (local.get $d2)
              (f64.load offset=96 (i32.add (local.get $p) (i32.shl (local.get $c) (i32.const 3))))))
          (local.set $d3 (f64.add (local.get $d3) (call $sqnorm (local.get $f))))
          (local.set $c (i32.add (local.get $c) (i32.const 1)))
          (br $cagain)))
      (local.set $p (i32.add (local.get $p) (i32.const 192)))
      (local.set $q (i32.add (local.get $q) (i32.const 96)))
      (br $again)))
  (f64.store offset=32 (global.get $RDH) (local.get $d0))
  (f64.store offset=40 (global.get $RDH) (local.get $d1))
  (f64.store offset=48 (global.get $RDH) (local.get $d2))
  (f64.store offset=56 (global.get $RDH) (local.get $d3))
  (i32.const 0))

;; A whole number brought into 0 .. l-1.
(func $rd_wrap (param $m i32) (param $l i32) (result i32)
  (i32.rem_s
    (i32.add (i32.rem_s (local.get $m) (local.get $l)) (local.get $l))
    (local.get $l)))

;; The phase table of a wave: entry t is [cos, sin] of t turns over l,
;; plus chi.
(func $rd_wave (param $l i32) (param $chi f64)
  (local $t i32)
  (local $step f64)
  (local.set $step (f64.div (global.get $RDTAU) (f64.convert_i32_u (local.get $l))))
  (local.set $t (i32.const 0))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $t) (local.get $l)))
      (v128.store
        (i32.add (global.get $RDTAB) (i32.shl (local.get $t) (i32.const 4)))
        (call $cis
          (f64.add
            (f64.mul (f64.convert_i32_u (local.get $t)) (local.get $step))
            (local.get $chi))))
      (local.set $t (i32.add (local.get $t) (i32.const 1)))
      (br $again))))

;; Density and spin current of tier j's field at the wave (mx, my, mz):
;; res0 + i res1 = sum over sites of rho times the conjugate phase,
;; res2 + i res3 = the same for the spin along the axis.
;; Code 1: no such tier or axis.
(func (export "rd_mode")
  (param $j i32) (param $mx i32) (param $my i32) (param $mz i32) (param $axis i32)
  (result i32)
  (local $t i32)
  (local $l i32)
  (local $p i32)
  (local $x i32)
  (local $y i32)
  (local $z i32)
  (local $k i32)
  (local $c i32)
  (local $u v128)
  (local $d v128)
  (local $ph v128)
  (local $c0 f64)
  (local $c1 f64)
  (local $c2 f64)
  (local $rho f64)
  (local $s f64)
  (local $term f64)
  (local $r0 f64)
  (local $r1 f64)
  (local $r2 f64)
  (local $r3 f64)
  (if (i32.or
        (i32.ge_u (local.get $j) (i32.load offset=4 (global.get $RDH)))
        (i32.gt_u (local.get $axis) (i32.const 2)))
    (then (return (i32.const 1))))
  (local.set $t (call $rd_tier (local.get $j)))
  (local.set $l (i32.load (local.get $t)))
  (local.set $mx (call $rd_wrap (local.get $mx) (local.get $l)))
  (local.set $my (call $rd_wrap (local.get $my) (local.get $l)))
  (local.set $mz (call $rd_wrap (local.get $mz) (local.get $l)))
  (call $rd_wave (local.get $l) (f64.const 0))
  (local.set $p (i32.load offset=16 (local.get $t)))
  (local.set $z (i32.const 0))
  (block $zdone (loop $zagain
    (br_if $zdone (i32.ge_u (local.get $z) (local.get $l)))
    (local.set $y (i32.const 0))
    (block $ydone (loop $yagain
      (br_if $ydone (i32.ge_u (local.get $y) (local.get $l)))
      (local.set $x (i32.const 0))
      (block $xdone (loop $xagain
        (br_if $xdone (i32.ge_u (local.get $x) (local.get $l)))
        (local.set $k
          (i32.rem_u
            (i32.add
              (i32.add
                (i32.mul (local.get $mx) (local.get $x))
                (i32.mul (local.get $my) (local.get $y)))
              (i32.mul (local.get $mz) (local.get $z)))
            (local.get $l)))
        (local.set $ph
          (v128.load (i32.add (global.get $RDTAB) (i32.shl (local.get $k) (i32.const 4)))))
        (local.set $c0
          (f64.add
            (call $sqnorm (v128.load (local.get $p)))
            (call $sqnorm (v128.load offset=48 (local.get $p)))))
        (local.set $c1
          (f64.add
            (call $sqnorm (v128.load offset=16 (local.get $p)))
            (call $sqnorm (v128.load offset=64 (local.get $p)))))
        (local.set $c2
          (f64.add
            (call $sqnorm (v128.load offset=32 (local.get $p)))
            (call $sqnorm (v128.load offset=80 (local.get $p)))))
        (local.set $rho (f64.add (local.get $c0) (f64.add (local.get $c1) (local.get $c2))))
        (local.set $s (f64.const 0))
        (local.set $c (i32.const 0))
        (block $cdone (loop $cagain
          (br_if $cdone (i32.ge_u (local.get $c) (i32.const 3)))
          (local.set $u (v128.load (i32.add (local.get $p) (i32.shl (local.get $c) (i32.const 4)))))
          (local.set $d (v128.load offset=48 (i32.add (local.get $p) (i32.shl (local.get $c) (i32.const 4)))))
          (local.set $term
            (if (result f64) (i32.eqz (local.get $axis))
              (then (f64.mul (f64.const 2) (call $dot (local.get $u) (local.get $d))))
              (else
                (if (result f64) (i32.eq (local.get $axis) (i32.const 1))
                  (then
                    (f64.mul (f64.const 2)
                      (call $dot (call $times_i (local.get $u)) (local.get $d))))
                  (else
                    (f64.sub (call $sqnorm (local.get $u)) (call $sqnorm (local.get $d))))))))
          (local.set $s (f64.add (local.get $s) (local.get $term)))
          (local.set $c (i32.add (local.get $c) (i32.const 1)))
          (br $cagain)))
        (local.set $r0
          (f64.add (local.get $r0)
            (f64.mul (local.get $rho) (f64x2.extract_lane 0 (local.get $ph)))))
        (local.set $r1
          (f64.sub (local.get $r1)
            (f64.mul (local.get $rho) (f64x2.extract_lane 1 (local.get $ph)))))
        (local.set $r2
          (f64.add (local.get $r2)
            (f64.mul (local.get $s) (f64x2.extract_lane 0 (local.get $ph)))))
        (local.set $r3
          (f64.sub (local.get $r3)
            (f64.mul (local.get $s) (f64x2.extract_lane 1 (local.get $ph)))))
        (local.set $p (i32.add (local.get $p) (i32.const 96)))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br $xagain)))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br $yagain)))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br $zagain)))
  (f64.store offset=32 (global.get $RDH) (local.get $r0))
  (f64.store offset=40 (global.get $RDH) (local.get $r1))
  (f64.store offset=48 (global.get $RDH) (local.get $r2))
  (f64.store offset=56 (global.get $RDH) (local.get $r3))
  (i32.const 0))

;; The shear kick: every site's spin, in each copy, is turned about the
;; axis by the angle s times the cosine of the wave (mx, my, mz) at that
;; site, chi added to the wave's phase. In place.
;; Codes: 1 no such tier or axis, 2 an angle out of range.
(func (export "rd_kick")
  (param $j i32) (param $axis i32)
  (param $mx i32) (param $my i32) (param $mz i32)
  (param $s f64) (param $chi f64)
  (result i32)
  (local $t i32)
  (local $l i32)
  (local $p i32)
  (local $x i32)
  (local $y i32)
  (local $z i32)
  (local $k i32)
  (local $c i32)
  (local $q i32)
  (local $u v128)
  (local $d v128)
  (local $rot v128)
  (local $co v128)
  (local $si v128)
  (if (i32.or
        (i32.ge_u (local.get $j) (i32.load offset=4 (global.get $RDH)))
        (i32.gt_u (local.get $axis) (i32.const 2)))
    (then (return (i32.const 1))))
  (if (i32.eqz
        (i32.and (call $angle_ok (local.get $s)) (call $angle_ok (local.get $chi))))
    (then (return (i32.const 2))))
  (local.set $t (call $rd_tier (local.get $j)))
  (local.set $l (i32.load (local.get $t)))
  (local.set $mx (call $rd_wrap (local.get $mx) (local.get $l)))
  (local.set $my (call $rd_wrap (local.get $my) (local.get $l)))
  (local.set $mz (call $rd_wrap (local.get $mz) (local.get $l)))
  (call $rd_wave (local.get $l) (local.get $chi))
  (local.set $k (i32.const 0))
  (block $tdone (loop $tagain
    (br_if $tdone (i32.ge_u (local.get $k) (local.get $l)))
    (local.set $q (i32.add (global.get $RDTAB) (i32.shl (local.get $k) (i32.const 4))))
    (v128.store (local.get $q)
      (call $cis (f64.mul (local.get $s) (f64.load (local.get $q)))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $tagain)))
  (local.set $p (i32.load offset=16 (local.get $t)))
  (local.set $z (i32.const 0))
  (block $zdone (loop $zagain
    (br_if $zdone (i32.ge_u (local.get $z) (local.get $l)))
    (local.set $y (i32.const 0))
    (block $ydone (loop $yagain
      (br_if $ydone (i32.ge_u (local.get $y) (local.get $l)))
      (local.set $x (i32.const 0))
      (block $xdone (loop $xagain
        (br_if $xdone (i32.ge_u (local.get $x) (local.get $l)))
        (local.set $k
          (i32.rem_u
            (i32.add
              (i32.add
                (i32.mul (local.get $mx) (local.get $x))
                (i32.mul (local.get $my) (local.get $y)))
              (i32.mul (local.get $mz) (local.get $z)))
            (local.get $l)))
        (local.set $rot
          (v128.load (i32.add (global.get $RDTAB) (i32.shl (local.get $k) (i32.const 4)))))
        (local.set $co (f64x2.splat (f64x2.extract_lane 0 (local.get $rot))))
        (local.set $si (f64x2.splat (f64x2.extract_lane 1 (local.get $rot))))
        (local.set $c (i32.const 0))
        (block $cdone (loop $cagain
          (br_if $cdone (i32.ge_u (local.get $c) (i32.const 3)))
          (local.set $q (i32.add (local.get $p) (i32.shl (local.get $c) (i32.const 4))))
          (local.set $u (v128.load (local.get $q)))
          (local.set $d (v128.load offset=48 (local.get $q)))
          (if (i32.eqz (local.get $axis))
            (then
              (v128.store (local.get $q)
                (f64x2.add
                  (f64x2.mul (local.get $u) (local.get $co))
                  (f64x2.mul (call $times_i (local.get $d)) (local.get $si))))
              (v128.store offset=48 (local.get $q)
                (f64x2.add
                  (f64x2.mul (call $times_i (local.get $u)) (local.get $si))
                  (f64x2.mul (local.get $d) (local.get $co)))))
            (else
              (if (i32.eq (local.get $axis) (i32.const 1))
                (then
                  (v128.store (local.get $q)
                    (f64x2.add
                      (f64x2.mul (local.get $u) (local.get $co))
                      (f64x2.mul (local.get $d) (local.get $si))))
                  (v128.store offset=48 (local.get $q)
                    (f64x2.sub
                      (f64x2.mul (local.get $d) (local.get $co))
                      (f64x2.mul (local.get $u) (local.get $si)))))
                (else
                  (v128.store (local.get $q)
                    (call $cmul (local.get $u) (local.get $rot)))
                  (v128.store offset=48 (local.get $q)
                    (call $cmul (local.get $d) (call $conj (local.get $rot))))))))
          (local.set $c (i32.add (local.get $c) (i32.const 1)))
          (br $cagain)))
        (local.set $p (i32.add (local.get $p) (i32.const 96)))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br $xagain)))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br $yagain)))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br $zagain)))
  (i32.const 0))

;; The read as one reader branch sees it: every site's spin, in each
;; copy, is turned about the axis (nx, ny, nz) by the angle. The spin
;; becomes cos(angle) spin - i sin(angle) (n.sigma) spin. In place.
;; The table keeps [cos, sin] and the unit axis the call used.
;; Codes: 1 no such tier, 2 the axis or the angle out of range. An
;; axis shorter than 1e-150 is out of range: a shorter axis can square
;; into the subnormals, and the axis it gives is not unit.
(func (export "rd_read")
  (param $j i32) (param $nx f64) (param $ny f64) (param $nz f64) (param $angle f64)
  (result i32)
  (local $t i32)
  (local $p i32)
  (local $end i32)
  (local $c i32)
  (local $q i32)
  (local $r f64)
  (local $ax f64)
  (local $ay f64)
  (local $u v128)
  (local $d v128)
  (local $au v128)
  (local $ad v128)
  (local $rot v128)
  (local $co v128)
  (local $si v128)
  (local $az v128)
  (local $up v128)
  (local $dn v128)
  (if (i32.ge_u (local.get $j) (i32.load offset=4 (global.get $RDH)))
    (then (return (i32.const 1))))
  (if (i32.eqz
        (i32.and
          (i32.and (call $bounded (local.get $nx)) (call $bounded (local.get $ny)))
          (i32.and (call $bounded (local.get $nz)) (call $angle_ok (local.get $angle)))))
    (then (return (i32.const 2))))
  (local.set $r
    (f64.sqrt
      (f64.add
        (f64.add
          (f64.mul (local.get $nx) (local.get $nx))
          (f64.mul (local.get $ny) (local.get $ny)))
        (f64.mul (local.get $nz) (local.get $nz)))))
  (if (i32.eqz (f64.ge (local.get $r) (f64.const 1e-150)))
    (then (return (i32.const 2))))
  (local.set $ax (f64.div (local.get $nx) (local.get $r)))
  (local.set $ay (f64.div (local.get $ny) (local.get $r)))
  (local.set $az (f64x2.splat (f64.div (local.get $nz) (local.get $r))))
  (local.set $up (call $complex (local.get $ax) (f64.neg (local.get $ay))))
  (local.set $dn (call $complex (local.get $ax) (local.get $ay)))
  (local.set $rot (call $cis (local.get $angle)))
  (v128.store (global.get $RDTAB) (local.get $rot))
  (f64.store offset=16 (global.get $RDTAB) (local.get $ax))
  (f64.store offset=24 (global.get $RDTAB) (local.get $ay))
  (v128.store offset=32 (global.get $RDTAB) (local.get $az))
  (local.set $co (f64x2.splat (f64x2.extract_lane 0 (local.get $rot))))
  (local.set $si (f64x2.splat (f64x2.extract_lane 1 (local.get $rot))))
  (local.set $t (call $rd_tier (local.get $j)))
  (local.set $p (i32.load offset=16 (local.get $t)))
  (local.set $end
    (i32.add (local.get $p) (i32.mul (i32.load offset=40 (local.get $t)) (i32.const 96))))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $c (i32.const 0))
      (block $cdone
        (loop $cagain
          (br_if $cdone (i32.ge_u (local.get $c) (i32.const 3)))
          (local.set $q (i32.add (local.get $p) (i32.shl (local.get $c) (i32.const 4))))
          (local.set $u (v128.load (local.get $q)))
          (local.set $d (v128.load offset=48 (local.get $q)))
          (local.set $au
            (f64x2.add
              (f64x2.mul (local.get $u) (local.get $az))
              (call $cmul (local.get $d) (local.get $up))))
          (local.set $ad
            (f64x2.sub
              (call $cmul (local.get $u) (local.get $dn))
              (f64x2.mul (local.get $d) (local.get $az))))
          (v128.store (local.get $q)
            (f64x2.sub
              (f64x2.mul (local.get $u) (local.get $co))
              (f64x2.mul (call $times_i (local.get $au)) (local.get $si))))
          (v128.store offset=48 (local.get $q)
            (f64x2.sub
              (f64x2.mul (local.get $d) (local.get $co))
              (f64x2.mul (call $times_i (local.get $ad)) (local.get $si))))
          (local.set $c (i32.add (local.get $c) (i32.const 1)))
          (br $cagain)))
      (local.set $p (i32.add (local.get $p) (i32.const 96)))
      (br $again)))
  (i32.const 0))

;; The walk's own table: hop p of the beat is axis * 4 + size.
;; -1 for a p above 14.
(func (export "rd_hopcode") (param $p i32) (result i32)
  (if (i32.gt_u (local.get $p) (i32.const 14))
    (then (return (i32.const -1))))
  (call $hopcode (local.get $p)))
