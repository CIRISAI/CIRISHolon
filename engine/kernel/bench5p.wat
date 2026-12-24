;; The cost's program of S5p (briefs/PHASES.md B15). A module of its own: it imports p_vu of the phases module
;; and nothing else, and holds 65,536 records in its own memory, 24 bytes each: v f64 at 0, u f64 at 8, the
;; hint i32 at 16. run(n) calls p_vu n times, on record i mod 65,536 at call i, and returns the number of
;; answers (returns at or above 0). So a read is timed with a call between two modules and no step into the
;; host. step_time5p.mjs assembles this text at each run (wasm-tools parse bench5p.wat) and writes the records.
(module
  (import "k" "p_vu" (func $p_vu (param f64 f64 i32) (result i32)))
  (memory (export "memory") 24 24)
  (func (export "run") (param $n i32) (result i32)
    (local $i i32) (local $r i32) (local $a i32)
    (block $done
      (loop $next
        (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
        (local.set $r (i32.mul (i32.and (local.get $i) (i32.const 65535)) (i32.const 24)))
        (if (i32.ge_s (call $p_vu (f64.load (local.get $r)) (f64.load offset=8 (local.get $r)) (i32.load offset=16 (local.get $r)))
                      (i32.const 0))
          (then (local.set $a (i32.add (local.get $a) (i32.const 1)))))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $next)))
    (local.get $a)))
