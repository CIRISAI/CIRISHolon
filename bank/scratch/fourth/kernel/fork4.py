# The near fourth again, with the whole field among its numbers: at most one field number a term (the other two are
# near numbers, 0 past 10 bohr). Its slope on the sums joins the square's own before P is formed. After fork.py, fork2.py.
K = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel'
f = open(f'{K}/tree/src_s5s/9i_fine5.wat').read()
def once(t, a, b):
    assert t.count(a) == 1, (t.count(a), a[:90]); return t.replace(a, b)
f = once(f, '''    (local.set $es
      (call $s_whole (local.get $e)
''', '''    (i32.store offset=4 (global.get $N45)
      (i32.load offset=0 (i32.add (global.get $SROW5) (i32.shl (local.get $i) (i32.const 3)))))
    (local.set $es
      (call $s_whole (local.get $e)
''')
i = f.index('(func $s_whole ')
j = f.index('''  (call $s_square (global.get $SQ5)
    (i32.add (local.get $w) (i32.const 256))
    (i32.add (local.get $w) (i32.const 1344)))
''', i)
a = '''    (i32.add (local.get $w) (i32.const 1344)))
'''
e = f.index(a, j) + len(a)
f = f[:e] + '  (local.set $n4 (call $n4_sum))\n' + f[e:]
f = once(f, '''  (local.set $s (v128.const f64x2 0.0 0.0))
  (local.set $x (v128.load offset=1344 (local.get $w)))
''', '''  (local.set $s (local.get $n4))
  (local.set $x (v128.load offset=1344 (local.get $w)))
''')
f = once(f, '(local $t1z v128) (local $t2z v128) (local $t0z v128) (local $wt v128) (local $s v128)', '(local $t1z v128) (local $t2z v128) (local $t0z v128) (local $wt v128) (local $s v128) (local $n4 v128)')
j = f.index('(v128.store offset=5984 (local.get $w) (local.get $me))', f.index('(func $s_return '))
f = f[:j] + '(call $n4_own (local.get $r))\n      ' + f[j:]
f += '''
;; ---------------------------------------------------------------------------------------------
;; TRIAL: a near fourth, T terms of g x y z over three distinct partners of one centre:
;;   E = g (X Y Z - X (yz) - Y (xz) - Z (xy) + 2 (xyz)), capitals the sums, brackets the sums of a partner's products.
;; The table at 0x86C0000: T i32 @0, the centre's partners under 10 bohr @4; a term 32 bytes from @32: g f64, then the
;; three numbers' places as 16 k, i32. Its four sums of products stand 0x1000 on, 64 bytes a term.
(global $N45 i32 (i32.const 0x86C0000))

;; $n4_sum() -> f64x2: joins the terms' slope to the square's, SROOM5 @1344, a set of the field a lane, and gives what
;; the sum of v times slope must be mended by, so that half of it is the energy: g (4 (xyz) - XYZ - X (yz) - ...).
(func $n4_sum (result v128)
  (local $w i32) (local $n i32) (local $t i32) (local $end i32) (local $s i32) (local $r i32) (local $c i32) (local $x v128)
  (local $y v128) (local $z v128) (local $u v128) (local $yz v128) (local $xz v128) (local $xy v128) (local $xyz v128)
  (local $X v128) (local $Y v128) (local $Z v128) (local $e v128) (local $g v128)
  (if (i32.eqz (i32.load offset=0 (global.get $N45))) (then (return (v128.const f64x2 0.0 0.0))))
  (local.set $w (global.get $SROOM5))
  (local.set $n (i32.load offset=4 (global.get $N45)))
  (local.set $end (i32.add (i32.add (global.get $N45) (i32.const 32)) (i32.shl (i32.load offset=0 (global.get $N45)) (i32.const 5))))
  (call $u_zero (i32.add (global.get $N45) (i32.const 0x1000)) (i32.shl (i32.load offset=0 (global.get $N45)) (i32.const 6)))
  (local.set $r (i32.add (local.get $w) (i32.const 6400)))
  (block $none
    (br_if $none (i32.eqz (local.get $n)))
    (loop $two
      (local.set $t (i32.add (global.get $N45) (i32.const 32)))
      (local.set $s (i32.add (global.get $N45) (i32.const 0x1000)))
      (loop $term
        (local.set $x (v128.load offset=1776 (i32.add (local.get $r) (i32.load offset=8 (local.get $t)))))
        (local.set $y (v128.load offset=1776 (i32.add (local.get $r) (i32.load offset=12 (local.get $t)))))
        (local.set $z (v128.load offset=1776 (i32.add (local.get $r) (i32.load offset=16 (local.get $t)))))
        (local.set $u (f64x2.mul (local.get $y) (local.get $z)))
        (v128.store offset=0 (local.get $s) (f64x2.add (v128.load offset=0 (local.get $s)) (local.get $u)))
        (v128.store offset=16 (local.get $s) (f64x2.add (v128.load offset=16 (local.get $s)) (f64x2.mul (local.get $x) (local.get $z))))
        (v128.store offset=32 (local.get $s) (f64x2.add (v128.load offset=32 (local.get $s)) (f64x2.mul (local.get $x) (local.get $y))))
        (v128.store offset=48 (local.get $s) (f64x2.add (v128.load offset=48 (local.get $s)) (f64x2.mul (local.get $x) (local.get $u))))
        (local.set $t (i32.add (local.get $t) (i32.const 32)))
        (local.set $s (i32.add (local.get $s) (i32.const 64)))
        (br_if $term (i32.lt_u (local.get $t) (local.get $end))))
      (local.set $r (i32.add (local.get $r) (i32.const 2880)))
      (local.set $c (i32.add (local.get $c) (i32.const 2)))
      (br_if $two (i32.lt_u (local.get $c) (local.get $n)))))
  (local.set $t (i32.add (global.get $N45) (i32.const 32)))
  (local.set $s (i32.add (global.get $N45) (i32.const 0x1000)))
  (loop $last
    (local.set $X (v128.load offset=256 (i32.add (local.get $w) (i32.load offset=8 (local.get $t)))))
    (local.set $Y (v128.load offset=256 (i32.add (local.get $w) (i32.load offset=12 (local.get $t)))))
    (local.set $Z (v128.load offset=256 (i32.add (local.get $w) (i32.load offset=16 (local.get $t)))))
    (local.set $yz (f64x2.splat (f64.add (f64.load offset=0 (local.get $s)) (f64.load offset=8 (local.get $s)))))
    (local.set $xz (f64x2.splat (f64.add (f64.load offset=16 (local.get $s)) (f64.load offset=24 (local.get $s)))))
    (local.set $xy (f64x2.splat (f64.add (f64.load offset=32 (local.get $s)) (f64.load offset=40 (local.get $s)))))
    (local.set $xyz (f64x2.splat (f64.add (f64.load offset=48 (local.get $s)) (f64.load offset=56 (local.get $s)))))
    (local.set $g (v128.load64_splat offset=0 (local.get $t)))
    (local.set $e
      (f64x2.add (local.get $e)
        (f64x2.mul (local.get $g)
          (f64x2.sub
            (f64x2.sub (f64x2.sub (f64x2.mul (v128.const f64x2 4.0 4.0) (local.get $xyz))
              (f64x2.mul (local.get $X) (f64x2.add (f64x2.mul (local.get $Y) (local.get $Z)) (local.get $yz))))
              (f64x2.mul (local.get $Y) (local.get $xz))) (f64x2.mul (local.get $Z) (local.get $xy))))))
    (call $n4_join (i32.load offset=8 (local.get $t)) (f64x2.mul (local.get $g) (f64x2.sub (f64x2.mul (local.get $Y) (local.get $Z)) (local.get $yz))))
    (call $n4_join (i32.load offset=12 (local.get $t)) (f64x2.mul (local.get $g) (f64x2.sub (f64x2.mul (local.get $X) (local.get $Z)) (local.get $xz))))
    (call $n4_join (i32.load offset=16 (local.get $t)) (f64x2.mul (local.get $g) (f64x2.sub (f64x2.mul (local.get $X) (local.get $Y)) (local.get $xy))))
    (local.set $t (i32.add (local.get $t) (i32.const 32)))
    (local.set $s (i32.add (local.get $s) (i32.const 64)))
    (br_if $last (i32.lt_u (local.get $t) (local.get $end))))
  (local.get $e))
(func $n4_join (param $k i32) (param $x v128)
  (local.set $k (i32.add (global.get $SROOM5) (local.get $k)))
  (v128.store offset=1344 (local.get $k) (f64x2.add (v128.load offset=1344 (local.get $k)) (local.get $x))))

;; $n4_big(a) -> f64x2: the sum of number a, a set times the set's weight, both added, in both lanes.
(func $n4_big (param $a i32) (result v128) (local $x v128)
  (local.set $x (f64x2.mul (v128.load offset=6000 (global.get $SROOM5)) (v128.load offset=256 (i32.add (global.get $SROOM5) (local.get $a)))))
  (f64x2.splat (f64.add (f64x2.extract_lane 0 (local.get $x)) (f64x2.extract_lane 1 (local.get $x)))))

;; $n4_own(r): the two partners' own part of the slope, onto what a way back reads @4608: -g ((Y - y) z + (Z - z) y),
;; the sums weighed as the sets are.
(func $n4_own (param $r i32)
  (local $w i32) (local $t i32) (local $end i32) (local $a i32) (local $b i32) (local $c i32) (local $x v128)
  (local $y v128) (local $z v128) (local $X v128) (local $Y v128) (local $Z v128) (local $g v128) (local $p v128)
  (if (i32.eqz (i32.load offset=0 (global.get $N45))) (then (return)))
  (local.set $w (global.get $SROOM5))
  (local.set $p (v128.load offset=240 (local.get $w)))
  (local.set $t (i32.add (global.get $N45) (i32.const 32)))
  (local.set $end (i32.add (local.get $t) (i32.shl (i32.load offset=0 (global.get $N45)) (i32.const 5))))
  (loop $term
    (local.set $a (i32.load offset=8 (local.get $t)))
    (local.set $b (i32.load offset=12 (local.get $t)))
    (local.set $c (i32.load offset=16 (local.get $t)))
    (local.set $x (v128.load offset=1776 (i32.add (local.get $r) (local.get $a))))
    (local.set $y (v128.load offset=1776 (i32.add (local.get $r) (local.get $b))))
    (local.set $z (v128.load offset=1776 (i32.add (local.get $r) (local.get $c))))
    (local.set $X (f64x2.sub (call $n4_big (local.get $a)) (f64x2.mul (local.get $p) (local.get $x))))
    (local.set $Y (f64x2.sub (call $n4_big (local.get $b)) (f64x2.mul (local.get $p) (local.get $y))))
    (local.set $Z (f64x2.sub (call $n4_big (local.get $c)) (f64x2.mul (local.get $p) (local.get $z))))
    (local.set $a (i32.add (local.get $w) (local.get $a)))
    (local.set $b (i32.add (local.get $w) (local.get $b)))
    (local.set $c (i32.add (local.get $w) (local.get $c)))
    (local.set $g (v128.load64_splat offset=0 (local.get $t)))
    (v128.store offset=4608 (local.get $a) (f64x2.sub (v128.load offset=4608 (local.get $a))
      (f64x2.mul (local.get $g) (f64x2.add (f64x2.mul (local.get $Y) (local.get $z)) (f64x2.mul (local.get $Z) (local.get $y))))))
    (v128.store offset=4608 (local.get $b) (f64x2.sub (v128.load offset=4608 (local.get $b))
      (f64x2.mul (local.get $g) (f64x2.add (f64x2.mul (local.get $X) (local.get $z)) (f64x2.mul (local.get $Z) (local.get $x))))))
    (v128.store offset=4608 (local.get $c) (f64x2.sub (v128.load offset=4608 (local.get $c))
      (f64x2.mul (local.get $g) (f64x2.add (f64x2.mul (local.get $X) (local.get $y)) (f64x2.mul (local.get $Y) (local.get $x))))))
    (local.set $t (i32.add (local.get $t) (i32.const 32)))
    (br_if $term (i32.lt_u (local.get $t) (local.get $end)))))
'''
open(f'{K}/over/9i_fine5.wat', 'w').write(f)
