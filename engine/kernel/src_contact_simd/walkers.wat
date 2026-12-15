;; Exact labelled N-walker tensor. Worker owns [first,last) position tuples.
;; The host waits for every worker before exchanging source and destination.
;; Coordinates: x0 + V*x1 + ..., spin 0 is the high bit of the lane index.
(func (export "nw_shift") (param $src i32) (param $dst i32)
    (param $i i32) (param $last i32) (param $stride i32) (param $L i32)
    (param $axis i32) (param $lo i32) (param $hi i32) (param $inv i32)
    (param $bytes i32) (param $spin i32)
  (local $coord i32) (local $period i32) (local $back i32) (local $ahead i32)
  (local $p i32) (local $m i32) (local $out i32) (local $k i32)
  (local.set $back (i32.mul (i32.mul (local.get $stride) (local.get $lo)) (local.get $bytes)))
  (local.set $ahead (i32.mul (i32.mul (local.get $stride) (local.get $hi)) (local.get $bytes)))
  (local.set $period (i32.mul (i32.mul (local.get $stride) (local.get $L)) (local.get $bytes)))
  (block $done (loop $positions
    (br_if $done (i32.ge_u (local.get $i) (local.get $last)))
    (local.set $coord (i32.rem_u (i32.div_u (local.get $i) (local.get $stride)) (local.get $L)))
    (local.set $out (i32.mul (local.get $i) (local.get $bytes)))
    (local.set $p (i32.add (local.get $src) (i32.sub (local.get $out) (local.get $back))))
    (local.set $m (i32.add (local.get $src) (i32.add (local.get $out) (local.get $ahead))))
    (if (i32.lt_u (local.get $coord) (local.get $lo))
      (then (local.set $p (i32.add (local.get $p) (local.get $period)))))
    (if (i32.ge_u (i32.add (local.get $coord) (local.get $hi)) (local.get $L))
      (then (local.set $m (i32.sub (local.get $m) (local.get $period)))))
    (if (local.get $inv) (then (local.set $k (local.get $p))
      (local.set $p (local.get $m)) (local.set $m (local.get $k))))
    (local.set $out (i32.add (local.get $dst) (local.get $out)))
    (local.set $k (i32.const 0))
    (loop $lanes
      (call $pair_spin (i32.add (local.get $p) (local.get $k)) (i32.add (local.get $m) (local.get $k))
        (i32.add (local.get $out) (local.get $k)) (local.get $spin) (local.get $axis)
        (v128.const f64x2 1 0) (v128.const f64x2 1 0))
      ;; Skip lanes with this walker's spin bit set: pair_spin wrote both.
      (local.set $k (i32.add (local.get $k) (i32.const 16)))
      (local.set $k (i32.add (local.get $k) (i32.and (local.get $k) (local.get $spin))))
      (br_if $lanes (i32.lt_u (local.get $k) (local.get $bytes))))
    (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $positions))))

;; Each tuple has up to three disjoint occupied groups packed in bytes.
;; Each mask selects a sparse matrix: row length, then rows of 32-byte
;; entries [source byte offset, padding, complex coefficient].
(func (export "nw_collide") (param $src i32) (param $i i32) (param $last i32)
    (param $bytes i32) (param $groups i32) (param $table i32) (param $tmp i32)
  (local $set i32) (local $row i32) (local $p i32) (local $end i32)
  (local $base i32) (local $k i32) (local $sum v128)
  (block $done (loop $positions
    (br_if $done (i32.ge_u (local.get $i) (local.get $last)))
    (local.set $set (i32.load (call $addr4 (local.get $groups) (local.get $i))))
    (local.set $base (i32.add (local.get $src) (i32.mul (local.get $i) (local.get $bytes))))
    (block $next (loop $cells
      (br_if $next (i32.eqz (local.get $set)))
      (local.set $p (i32.load (call $addr4 (local.get $table) (i32.and (local.get $set) (i32.const 255)))))
      (local.set $row (i32.load (local.get $p)))
      (local.set $p (i32.add (local.get $p) (i32.const 16)))
      (local.set $k (i32.const 0))
      (loop $rows
        (local.set $sum (v128.const f64x2 0 0))
        (local.set $end (i32.add (local.get $p) (local.get $row)))
        (loop $cols
          (local.set $sum (f64x2.add (local.get $sum) (call $cmul
            (v128.load (i32.add (local.get $base) (i32.load (local.get $p)))) (v128.load offset=16 (local.get $p)))))
          (local.set $p (i32.add (local.get $p) (i32.const 32)))
          (br_if $cols (i32.lt_u (local.get $p) (local.get $end))))
        (v128.store (i32.add (local.get $tmp) (local.get $k)) (local.get $sum))
        (local.set $k (i32.add (local.get $k) (i32.const 16)))
        (br_if $rows (i32.lt_u (local.get $k) (local.get $bytes))))
      (loop $store
        (local.set $k (i32.sub (local.get $k) (i32.const 16)))
        (v128.store (i32.add (local.get $base) (local.get $k)) (v128.load (i32.add (local.get $tmp) (local.get $k))))
        (br_if $store (local.get $k)))
      (local.set $set (i32.shr_u (local.get $set) (i32.const 8))) (br $cells)))
    (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $positions))))
