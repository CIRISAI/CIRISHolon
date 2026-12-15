;; Exact labelled N-walker tensor. Worker owns [first,last) position tuples.
;; The host waits for every worker before exchanging source and destination.
;; Coordinates: x0 + V*x1 + ..., spin 0 is the high bit of the lane index.
(func (export "nw_shift") (param $src i32) (param $dst i32)
    (param $i i32) (param $last i32) (param $stride i32) (param $L i32)
    (param $axis i32) (param $lo i32) (param $hi i32) (param $inv i32)
    (param $bytes i32) (param $spin i32) (param $relative i32) (param $angle f64)
  (local $coord i32) (local $period i32) (local $back i32) (local $ahead i32)
  (local $p i32) (local $m i32) (local $out i32) (local $k i32)
  (local $s i32) (local $r i32) (local $phase v128)
  (local.set $phase (v128.const f64x2 1 0))
  (if (f64.ne (local.get $angle) (f64.const 0))
    (then (local.set $phase (call $cis (local.get $angle)))))
  (local.set $back (i32.mul (i32.mul (local.get $stride) (local.get $lo)) (local.get $bytes)))
  (local.set $ahead (i32.mul (i32.mul (local.get $stride) (local.get $hi)) (local.get $bytes)))
  (local.set $period (i32.mul (i32.mul (local.get $stride) (local.get $L)) (local.get $bytes)))
  (block $done (loop $positions
    (br_if $done (i32.ge_u (local.get $i) (local.get $last)))
    (local.set $out (i32.mul (local.get $i) (local.get $bytes)))
    (if (local.get $relative) (then
      ;; Moving the anchor shifts *all* relative coordinates oppositely.
      ;; relative=N, hence N-1 base-L^3 digits; N=1 has no position.
      (local.set $p (i32.add (local.get $src) (local.get $out)))
      (local.set $m (local.get $p))
      (local.set $s (local.get $stride)) (local.set $r (i32.const 1))
      (block $end (loop $digits
        (br_if $end (i32.ge_u (local.get $r) (local.get $relative)))
        (local.set $coord (i32.rem_u (i32.div_u (local.get $i) (local.get $s)) (local.get $L)))
        (local.set $k (i32.mul (local.get $s) (local.get $bytes)))
        (local.set $p (i32.add (local.get $p) (i32.mul (local.get $k)
          (i32.sub (local.get $lo) (select (local.get $L) (i32.const 0)
            (i32.ge_u (i32.add (local.get $coord) (local.get $lo)) (local.get $L)))))))
        (local.set $m (i32.sub (local.get $m) (i32.mul (local.get $k)
          (i32.sub (local.get $hi) (select (local.get $L) (i32.const 0)
            (i32.lt_u (local.get $coord) (local.get $hi)))))))
        (local.set $s (i32.mul (local.get $s) (i32.mul (local.get $L) (i32.mul (local.get $L) (local.get $L)))))
        (local.set $r (i32.add (local.get $r) (i32.const 1))) (br $digits))))
    (else
    (local.set $coord (i32.rem_u (i32.div_u (local.get $i) (local.get $stride)) (local.get $L)))
    (local.set $p (i32.add (local.get $src) (i32.sub (local.get $out) (local.get $back))))
    (local.set $m (i32.add (local.get $src) (i32.add (local.get $out) (local.get $ahead))))
    (if (i32.lt_u (local.get $coord) (local.get $lo))
      (then (local.set $p (i32.add (local.get $p) (local.get $period)))))
    (if (i32.ge_u (i32.add (local.get $coord) (local.get $hi)) (local.get $L))
      (then (local.set $m (i32.sub (local.get $m) (local.get $period)))))))
    (if (local.get $inv) (then (local.set $k (local.get $p))
      (local.set $p (local.get $m)) (local.set $m (local.get $k))))
    (local.set $out (i32.add (local.get $dst) (local.get $out)))
    (local.set $k (i32.const 0))
    (loop $lanes
      (call $pair_spin (i32.add (local.get $p) (local.get $k)) (i32.add (local.get $m) (local.get $k))
        (i32.add (local.get $out) (local.get $k)) (local.get $spin) (local.get $axis)
        (local.get $phase) (call $conj (local.get $phase)))
      ;; Skip lanes with this walker's spin bit set: pair_spin wrote both.
      (local.set $k (i32.add (local.get $k) (i32.const 16)))
      (local.set $k (i32.add (local.get $k) (i32.and (local.get $k) (local.get $spin))))
      (br_if $lanes (i32.lt_u (local.get $k) (local.get $bytes))))
    (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $positions))))

;; i sigma_a on the tagged (most significant) bit, one output component.
(func $isigma (param $p i32) (param $d i32) (param $a i32) (param $down i32) (result v128)
  (local $v v128)
  (if (i32.ne (local.get $a) (i32.const 2))
    (then (local.set $p (i32.add (local.get $p) (local.get $d)))))
  (local.set $v (v128.load (local.get $p)))
  (if (i32.ne (local.get $a) (i32.const 1)) (then (local.set $v (call $times_i (local.get $v)))))
  (if (i32.and (local.get $down) (i32.ne (local.get $a) (i32.const 0)))
    (then (local.set $v (f64x2.neg (local.get $v)))))
  (local.get $v))

;; After shifting all three fields, apply the exact product rule for
;; exp(i w A sigma_a). Update the Hessian before overwriting the tangent.
(func (export "nw_jet") (param $src i32) (param $first i32) (param $last i32)
    (param $size i32) (param $bytes i32) (param $a i32) (param $weight f64)
  (local $p i32) (local $end i32) (local $q i32) (local $r i32) (local $d i32)
  (local $down i32) (local $i i32) (local $w v128) (local $tw v128) (local $sq v128)
  (local.set $w (f64x2.splat (local.get $weight)))
  (local.set $tw (f64x2.add (local.get $w) (local.get $w)))
  (local.set $sq (f64x2.mul (local.get $w) (local.get $w)))
  (local.set $p (i32.add (local.get $src) (i32.mul (local.get $first) (local.get $bytes))))
  (local.set $end (i32.add (local.get $src) (i32.mul (local.get $last) (local.get $bytes))))
  (local.set $d (i32.shr_u (local.get $bytes) (i32.const 1)))
  (block $done (loop $sites
    (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
    (local.set $q (i32.add (local.get $p) (local.get $size)))
    (local.set $r (i32.add (local.get $q) (local.get $size)))
    (local.set $i (i32.const 0))
    (loop $hessian
      (local.set $down (i32.ge_u (local.get $i) (local.get $d)))
      (v128.store (i32.add (local.get $r) (local.get $i))
        (f64x2.add (v128.load (i32.add (local.get $r) (local.get $i)))
          (f64x2.sub (f64x2.mul (local.get $tw) (call $isigma (i32.add (local.get $q) (local.get $i))
            (select (i32.sub (i32.const 0) (local.get $d)) (local.get $d) (local.get $down)) (local.get $a) (local.get $down)))
            (f64x2.mul (local.get $sq) (v128.load (i32.add (local.get $p) (local.get $i)))))))
      (local.set $i (i32.add (local.get $i) (i32.const 16))) (br_if $hessian (i32.lt_u (local.get $i) (local.get $bytes))))
    (local.set $i (i32.const 0))
    (loop $tangent
      (local.set $down (i32.ge_u (local.get $i) (local.get $d)))
      (v128.store (i32.add (local.get $q) (local.get $i))
        (f64x2.add (v128.load (i32.add (local.get $q) (local.get $i)))
          (f64x2.mul (local.get $w) (call $isigma (i32.add (local.get $p) (local.get $i))
            (select (i32.sub (i32.const 0) (local.get $d)) (local.get $d) (local.get $down)) (local.get $a) (local.get $down)))))
      (local.set $i (i32.add (local.get $i) (i32.const 16))) (br_if $tangent (i32.lt_u (local.get $i) (local.get $bytes))))
    (local.set $p (i32.add (local.get $p) (local.get $bytes))) (br $sites))))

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
