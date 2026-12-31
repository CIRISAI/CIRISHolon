;; =====================================================================================================
;; 99_calls.wat -- tier S8a, the step and its eighteen calls.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   A step moves the world on by a short time, a sixtieth of a second on the page. It is eighteen calls, always in
;;   the same order. The page asks for whole steps. The gate also asks for the calls one at a time, by their numbers,
;;   and compares what each has changed.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): w_step makes the water move, and w_call lets a test say which call
;;   went wrong. The gate P1 holds the list of exports, P3 the whole steps, P4 each call, P7 that a step
;;   before the first world does nothing, and P8 that one of no length does nothing.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. none.
;;
;; SPEC.    briefs/SPLASH.md, B6, its first lines and its table.
;; REFEREE. holon-splash-ref/src/state.rs, `Splash::call` and `Splash::step`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: nothing. Reads: nx, which is 0 before the first world.
;;   Working room: none of its own. The calls share 0x1d000 to 0x24000, and none reads there what another has left.
;;
;; CALLS.     0 $c_pieces (30_pieces.wat), 1 $c_meet (31_meet.wat), 2 and 9 $c_settle (32_settle.wat), 3 $c_splat
;;   (33_splat.wat), 4 $c_solids (35_solids.wat), 5 $c_mark (37_mark.wat), 6 $c_press (41_press.wat), 7 $c_volume
;;   (42_volume.wat), 8 $c_reach (43_reach.wat), 10 $c_carry (45_carry.wat), 11 $c_go (50_go.wat), 12 $c_crack
;;   (62_crack.wat), 13 $c_puffs (63_puffs.wat), 14 $c_warm (64_warm.wat), 15 $c_change (65_change.wat), 16 $c_part
;;   (66_part.wat), 17 $c_tidy (68_tidy.wat).
;; CALLED BY. none: the host calls it.
;; EXPORTS.   w_call, w_step.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (can_grow, one_more_name, no_last_call, no_length,
;;            steps_no_world).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The order of the calls is the law of the step. Call 17 comes last, since it counts the step, and calls 14, 15 and
;;   16 choose by the count of the steps before this one.
;;   The length is asked before every call. A length that is 0, under 0 or no number does nothing, and so do a
;;   number that is no call and any call before the first world.
;;   The names that the module gives out are a fixed list, and P1 holds it: no more and no fewer.
;;
;; CONSTANTS. 18: the calls of a step. 0 seconds: the length that a step has to be over.
;; =====================================================================================================

;; The step and its calls, by number: the gate runs them one by one and holds what each has changed against the referee's.
;; A step that is not longer than nothing does nothing, and so does a number that is no call, or any call before the first world.
(func $call (param $k i32) (param $dt f32)
  (if (i32.eqz (f32.gt (local.get $dt) (f32.const 0))) (then (return)))
  (if (i32.eqz (i32.load (i32.const 0x450))) (then (return)))
  (block $end (block $17 (block $16 (block $15 (block $14 (block $13 (block $12 (block $11 (block $10 (block $9 (block $8 (block $7 (block $6 (block $5 (block $4 (block $3 (block $2 (block $1 (block $0
    (br_table $0 $1 $2 $3 $4 $5 $6 $7 $8 $9 $10 $11 $12 $13 $14 $15 $16 $17 $end (local.get $k)))
    (call $c_pieces (local.get $dt)) (br $end)) (call $c_meet) (br $end)) (call $c_settle (local.get $dt)) (br $end)) (call $c_splat) (br $end)) (call $c_solids) (br $end)) (call $c_mark) (br $end))
    (call $c_press (local.get $dt)) (br $end)) (call $c_volume) (br $end)) (call $c_reach (local.get $dt)) (br $end)) (call $c_settle (local.get $dt)) (br $end)) (call $c_carry (local.get $dt)) (br $end)) (call $c_go (local.get $dt)) (br $end))
    (call $c_crack) (br $end)) (call $c_puffs (local.get $dt)) (br $end)) (call $c_warm (local.get $dt)) (br $end)) (call $c_change (local.get $dt)) (br $end)) (call $c_part) (br $end)) (call $c_tidy (local.get $dt))))
;; call $k of a step of $dt seconds and no other: the gate compares what it has changed
(func (export "w_call") (param $k i32) (param $dt f32) (call $call (local.get $k) (local.get $dt)))
;; a whole step of $dt seconds: calls 0 to 17 in their order
(func (export "w_step") (param $dt f32) (local $k i32) (loop $next (call $call (local.get $k) (local.get $dt)) (br_if $next (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 18)))))
