;; The step and its calls, by number: the gate runs them one by one and holds every array against the referee's.
(func $call (param $k i32) (param $dt f32)
  (block $end (block $17 (block $16 (block $15 (block $14 (block $13 (block $12 (block $11 (block $10 (block $9 (block $8 (block $7 (block $6 (block $5 (block $4 (block $3 (block $2 (block $1 (block $0
    (br_table $0 $1 $2 $3 $4 $5 $6 $7 $8 $9 $10 $11 $12 $13 $14 $15 $16 $17 $end (local.get $k)))
    (call $c_pieces (local.get $dt)) (br $end)) (call $c_meet) (br $end)) (call $c_settle (local.get $dt)) (br $end)) (call $c_splat) (br $end)) (call $c_solids) (br $end)) (call $c_mark) (br $end))
    (call $c_press (local.get $dt)) (br $end)) (call $c_volume) (br $end)) (call $c_reach (local.get $dt)) (br $end)) (call $c_settle (local.get $dt)) (br $end)) (call $c_carry (local.get $dt)) (br $end)) (call $c_go (local.get $dt)) (br $end))
    (call $c_crack) (br $end)) (call $c_puffs (local.get $dt)) (br $end)) (call $c_warm (local.get $dt)) (br $end)) (call $c_change) (br $end)) (call $c_part) (br $end)) (call $c_tidy (local.get $dt))))
(func (export "w_call") (param $k i32) (param $dt f32) (call $call (local.get $k) (local.get $dt)))
(func (export "w_step") (param $dt f32) (local $k i32) (loop $next (call $call (local.get $k) (local.get $dt)) (br_if $next (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 18)))))
