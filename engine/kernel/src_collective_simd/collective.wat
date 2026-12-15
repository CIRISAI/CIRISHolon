(module
  ;; Rows use byte offsets into the edge table; each edge is a source byte
  ;; offset followed by a real weight or a complex weight. Each state holds
  ;; three adjacent complex doubles (value, first and second derivative).
  (import "env" "memory" (memory 1 16384 shared))
  (func $i (param $x v128) (result v128)
    (f64x2.mul (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7
      (local.get $x) (local.get $x)) (v128.const f64x2 -1 1)))
  (func $mul (param $x v128) (param $z v128) (result v128)
    (f64x2.add (f64x2.mul (local.get $x) (f64x2.splat (f64x2.extract_lane 0 (local.get $z))))
      (f64x2.mul (call $i (local.get $x)) (f64x2.splat (f64x2.extract_lane 1 (local.get $z))))))

  ;; Real incidence contraction. With base!=0 fuse one exponential Horner
  ;; step y = base + i scale B^T D x. All three fields share the gather.
  (func (export "contract") (param $row i32) (param $end i32) (param $src i32)
    (param $dst i32) (param $base i32) (param $scale f64)
    (local $e i32) (local $stop i32) (local $p i32) (local $w v128)
    (local $a v128) (local $b v128) (local $c v128)
    (block $done (loop $rows
      (br_if $done (i32.ge_u (local.get $row) (local.get $end)))
      (local.set $e (i32.load (local.get $row)))
      (local.set $stop (i32.load offset=4 (local.get $row)))
      (local.set $a (v128.const f64x2 0 0)) (local.set $b (local.get $a)) (local.set $c (local.get $a))
      (block $next (loop $edges
        (br_if $next (i32.ge_u (local.get $e) (local.get $stop)))
        (local.set $p (i32.add (local.get $src) (i32.load (local.get $e))))
        (local.set $w (v128.load64_splat offset=8 (local.get $e)))
        (local.set $a (f64x2.add (local.get $a) (f64x2.mul (local.get $w) (v128.load (local.get $p)))))
        (local.set $b (f64x2.add (local.get $b) (f64x2.mul (local.get $w) (v128.load offset=16 (local.get $p)))))
        (local.set $c (f64x2.add (local.get $c) (f64x2.mul (local.get $w) (v128.load offset=32 (local.get $p)))))
        (local.set $e (i32.add (local.get $e) (i32.const 16))) (br $edges)))
      (if (local.get $base) (then
        (local.set $w (f64x2.splat (local.get $scale)))
        (local.set $a (f64x2.add (v128.load (local.get $base)) (f64x2.mul (local.get $w) (call $i (local.get $a)))))
        (local.set $b (f64x2.add (v128.load offset=16 (local.get $base)) (f64x2.mul (local.get $w) (call $i (local.get $b)))))
        (local.set $c (f64x2.add (v128.load offset=32 (local.get $base)) (f64x2.mul (local.get $w) (call $i (local.get $c)))))
        (local.set $base (i32.add (local.get $base) (i32.const 48)))))
      (v128.store (local.get $dst) (local.get $a))
      (v128.store offset=16 (local.get $dst) (local.get $b))
      (v128.store offset=32 (local.get $dst) (local.get $c))
      (local.set $dst (i32.add (local.get $dst) (i32.const 48)))
      (local.set $row (i32.add (local.get $row) (i32.const 4))) (br $rows))))

  ;; Complex travel. Edges contain U and its tagged derivative; U''=-w²U.
  (func $travel (export "travel") (param $row i32) (param $end i32) (param $src i32)
    (param $dst i32) (param $w2 f64)
    (local $e i32) (local $stop i32) (local $p i32) (local $u v128) (local $v v128)
    (local $a v128) (local $b v128) (local $c v128) (local $t v128)
    (block $done (loop $rows
      (br_if $done (i32.ge_u (local.get $row) (local.get $end)))
      (local.set $e (i32.load (local.get $row)))
      (local.set $stop (i32.load offset=4 (local.get $row)))
      (local.set $a (v128.const f64x2 0 0)) (local.set $b (local.get $a)) (local.set $c (local.get $a))
      (block $next (loop $edges
        (br_if $next (i32.ge_u (local.get $e) (local.get $stop)))
        (local.set $p (i32.add (local.get $src) (i32.load (local.get $e))))
        (local.set $u (v128.load offset=8 (local.get $e)))
        (local.set $v (v128.load offset=24 (local.get $e)))
        (local.set $a (f64x2.add (local.get $a) (call $mul (v128.load (local.get $p)) (local.get $u))))
        (local.set $b (f64x2.add (local.get $b) (f64x2.add
          (call $mul (v128.load offset=16 (local.get $p)) (local.get $u))
          (call $mul (v128.load (local.get $p)) (local.get $v)))))
        (local.set $t (call $mul (v128.load offset=16 (local.get $p)) (local.get $v)))
        (local.set $c (f64x2.add (local.get $c) (f64x2.add (f64x2.add (local.get $t) (local.get $t))
          (call $mul (v128.load offset=32 (local.get $p)) (local.get $u)))))
        (local.set $e (i32.add (local.get $e) (i32.const 40))) (br $edges)))
      (v128.store (local.get $dst) (local.get $a))
      (v128.store offset=16 (local.get $dst) (local.get $b))
      (v128.store offset=32 (local.get $dst) (f64x2.sub (local.get $c)
        (f64x2.mul (f64x2.splat (local.get $w2)) (local.get $a))))
      (local.set $dst (i32.add (local.get $dst) (i32.const 48)))
      (local.set $row (i32.add (local.get $row) (i32.const 4))) (br $rows))))
  ;; A free shift fixes both uniform spin counts. For each nonzero-mode
  ;; multiset, replay its two tag rows with a 96-byte base displacement.
  ;; Counts vary with the number of nonzero spectators in the orbit.
  (func (export "travel_blocks") (param $row i32) (param $end i32) (param $src i32)
    (param $dst i32) (param $w2 f64) (param $counts i32)
    (local $left i32) (local $off i32)
    (block $done (loop $blocks
      (br_if $done (i32.ge_u (local.get $row) (local.get $end)))
      (local.set $left (i32.load (local.get $counts)))
      (local.set $off (i32.const 0))
      (loop $copies
        (call $travel (local.get $row) (i32.add (local.get $row) (i32.const 8))
          (i32.add (local.get $src) (local.get $off)) (local.get $dst) (local.get $w2))
        (local.set $off (i32.add (local.get $off) (i32.const 96)))
        (local.set $dst (i32.add (local.get $dst) (i32.const 96)))
        (br_if $copies (local.tee $left (i32.sub (local.get $left) (i32.const 1)))))
      (local.set $counts (i32.add (local.get $counts) (i32.const 4)))
      (local.set $row (i32.add (local.get $row) (i32.const 8))) (br $blocks))))
  ;; One transverse sideband. K=iwG sends total momentum zero to +/-q.
  ;; v <- v+Ku ; h <- h-K^dagger(v_old+v_new). The second term includes
  ;; the same-hop contact. The middle lane of the sideband saves v_old.
  (func (export "insert") (param $base i32) (param $band i32) (param $bytes i32)
    (param $edges i32) (param $end i32) (param $weight f64)
    (local $p i32) (local $u i32) (local $v i32) (local $w v128) (local $z v128)
    (local.set $w (f64x2.splat (local.get $weight)))
    (local.set $p (local.get $band))
    (loop $save
      (v128.store offset=16 (local.get $p) (v128.load (local.get $p)))
      (local.set $p (i32.add (local.get $p) (i32.const 48)))
      (br_if $save (i32.lt_u (local.get $p) (i32.add (local.get $band) (local.get $bytes)))))
    (local.set $p (local.get $edges))
    (loop $forward
      (local.set $u (i32.add (local.get $base) (i32.load (local.get $p))))
      (local.set $v (i32.add (local.get $band) (i32.load offset=4 (local.get $p))))
      (local.set $z (call $mul (v128.load (local.get $u)) (v128.load offset=8 (local.get $p))))
      (v128.store (local.get $v) (f64x2.add (v128.load (local.get $v)) (f64x2.mul (local.get $w) (call $i (local.get $z)))))
      (local.set $p (i32.add (local.get $p) (i32.const 24))) (br_if $forward (i32.lt_u (local.get $p) (local.get $end))))
    (local.set $p (local.get $edges))
    (loop $return
      (local.set $u (i32.add (local.get $base) (i32.load (local.get $p))))
      (local.set $v (i32.add (local.get $band) (i32.load offset=4 (local.get $p))))
      (local.set $z (call $mul (f64x2.add (v128.load (local.get $v)) (v128.load offset=16 (local.get $v)))
        (f64x2.mul (v128.load offset=8 (local.get $p)) (v128.const f64x2 1 -1))))
      (v128.store offset=32 (local.get $u) (f64x2.add (v128.load offset=32 (local.get $u))
        (f64x2.mul (local.get $w) (call $i (local.get $z)))))
      (local.set $p (i32.add (local.get $p) (i32.const 24))) (br_if $return (i32.lt_u (local.get $p) (local.get $end)))))
)
