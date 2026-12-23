;; ====================================================================
;; PROTOTYPE (scratch only): the reader's phase, one hop at a time.
;; rd_hop(n): n hops forward from the current phase; rd_hop_inv(n): back.
;; Fifteen forward hops from phase 0 are one fd_beat, operation for operation.
;; ====================================================================

(global $RDHOP (mut i32) (i32.const 0))

(func (export "rd_phase") (result i32) (global.get $RDHOP))
(func (export "rd_phase_reset") (global.set $RDHOP (i32.const 0)))

(func (export "rd_hop") (param $n i32)
  (local $code i32)
  (if (i32.eqz (global.get $V)) (then (return)))
  (block $done
    (loop $again
      (br_if $done (i32.le_s (local.get $n) (i32.const 0)))
      (local.set $code (call $hopcode (global.get $RDHOP)))
      (call $shift
        (i32.shr_u (local.get $code) (i32.const 2))
        (i32.and (local.get $code) (i32.const 3))
        (i32.const 0))
      (if (call $fd_hit (global.get $RDHOP))
        (then (call $fd_encounter (i32.const 0))))
      (global.set $RDHOP
        (i32.rem_u (i32.add (global.get $RDHOP) (i32.const 1)) (i32.const 15)))
      (local.set $n (i32.sub (local.get $n) (i32.const 1)))
      (br $again))))

(func (export "rd_hop_inv") (param $n i32)
  (local $code i32)
  (if (i32.eqz (global.get $V)) (then (return)))
  (block $done
    (loop $again
      (br_if $done (i32.le_s (local.get $n) (i32.const 0)))
      (global.set $RDHOP
        (i32.rem_u (i32.add (global.get $RDHOP) (i32.const 14)) (i32.const 15)))
      (if (call $fd_hit (global.get $RDHOP))
        (then (call $fd_encounter (i32.const 1))))
      (local.set $code (call $hopcode (global.get $RDHOP)))
      (call $shift
        (i32.shr_u (local.get $code) (i32.const 2))
        (i32.and (local.get $code) (i32.const 3))
        (i32.const 1))
      (local.set $n (i32.sub (local.get $n) (i32.const 1)))
      (br $again))))
