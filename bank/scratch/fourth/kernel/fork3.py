# The third set of forks: a near fourth of T products of three gathered numbers, over distinct partners, on the 68
# numbers that the near third gathers. Run after fork.py and fork2.py.
K = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel'
f = open(f'{K}/tree/src_s5s/9i_fine5.wat').read()
def once(t, a, b):
    assert t.count(a) == 1, (t.count(a), a[:90]); return t.replace(a, b)
a = '''    (call $u_zero (i32.add (local.get $w) (i32.const 5888)) (i32.const 112))
'''
f = once(f, a, '''    (local.set $ec (f64.add (local.get $ec) (call $n4_sum (i32.load offset=0 (i32.add (global.get $SROW5) (i32.shl (local.get $i) (i32.const 3)))))))
''' + a)
# the end of the near branch of $s_return
i = f.index('(func $s_return '); j = f.index('(v128.store offset=5984 (local.get $w) (local.get $me))', i)
assert f.count('(v128.store offset=5984 (local.get $w) (local.get $me))') == 1
f = f[:j] + '(call $n4_own (local.get $r))\n      ' + f[j:]
f += '''
;; ---------------------------------------------------------------------------------------------
;; TRIAL: a near fourth, T terms of g x y z over three distinct partners of one centre:
;;   sum = X Y Z - X (yz) - Y (xz) - Z (xy) + 2 (xyz), capitals the sums, brackets the sums of a partner's own products.
;; The table at 0x86C0000: T i32 @0; a term 32 bytes from @32: g f64, then the three numbers' places as 16 k, i32. Its
;; four sums of products stand 0x1000 on, 64 bytes a term.
(global $N45 i32 (i32.const 0x86C0000))

;; $n4_sum(n) -> f64: the energy of the centre in SROOM5 with n partners under 10 bohr; its shared slope joins @2432.
(func $n4_sum (param $n i32) (result f64)
  (local $w i32) (local $t i32) (local $end i32) (local $s i32) (local $r i32) (local $c i32) (local $x v128)
  (local $y v128) (local $z v128) (local $u v128) (local $yz f64) (local $xz f64) (local $xy f64) (local $xyz f64)
  (local $X f64) (local $Y f64) (local $Z f64) (local $e f64) (local $g f64) (local $p f64)
  (if (i32.eqz (i32.load offset=0 (global.get $N45))) (then (return (f64.const 0.0))))
  (local.set $w (global.get $SROOM5))
  (local.set $p (f64.load offset=240 (local.get $w)))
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
    (local.set $X (f64.load offset=256 (i32.add (local.get $w) (i32.load offset=8 (local.get $t)))))
    (local.set $Y (f64.load offset=256 (i32.add (local.get $w) (i32.load offset=12 (local.get $t)))))
    (local.set $Z (f64.load offset=256 (i32.add (local.get $w) (i32.load offset=16 (local.get $t)))))
    (local.set $yz (f64.add (f64.load offset=0 (local.get $s)) (f64.load offset=8 (local.get $s))))
    (local.set $xz (f64.add (f64.load offset=16 (local.get $s)) (f64.load offset=24 (local.get $s))))
    (local.set $xy (f64.add (f64.load offset=32 (local.get $s)) (f64.load offset=40 (local.get $s))))
    (local.set $xyz (f64.add (f64.load offset=48 (local.get $s)) (f64.load offset=56 (local.get $s))))
    (local.set $g (f64.load offset=0 (local.get $t)))
    (local.set $e
      (f64.add (local.get $e)
        (f64.mul (local.get $g)
          (f64.add
            (f64.sub (f64.sub (f64.mul (local.get $X) (f64.sub (f64.mul (local.get $Y) (local.get $Z)) (local.get $yz)))
              (f64.mul (local.get $Y) (local.get $xz))) (f64.mul (local.get $Z) (local.get $xy)))
            (f64.mul (f64.const 2.0) (local.get $xyz))))))
    (local.set $g (f64.mul (local.get $p) (local.get $g)))
    (call $n4_join (i32.load offset=8 (local.get $t)) (f64.mul (local.get $g) (f64.sub (f64.mul (local.get $Y) (local.get $Z)) (local.get $yz))))
    (call $n4_join (i32.load offset=12 (local.get $t)) (f64.mul (local.get $g) (f64.sub (f64.mul (local.get $X) (local.get $Z)) (local.get $xz))))
    (call $n4_join (i32.load offset=16 (local.get $t)) (f64.mul (local.get $g) (f64.sub (f64.mul (local.get $X) (local.get $Y)) (local.get $xy))))
    (local.set $t (i32.add (local.get $t) (i32.const 32)))
    (local.set $s (i32.add (local.get $s) (i32.const 64)))
    (br_if $last (i32.lt_u (local.get $t) (local.get $end))))
  (local.get $e))
(func $n4_join (param $k i32) (param $x f64)
  (local.set $k (i32.add (global.get $SROOM5) (local.get $k)))
  (v128.store offset=2432 (local.get $k) (f64x2.add (v128.load offset=2432 (local.get $k)) (f64x2.splat (local.get $x)))))

;; $n4_own(r): the two partners' own part of the slope, onto what a way back reads @4608: w g (2 y z - Y z - Z y).
(func $n4_own (param $r i32)
  (local $w i32) (local $t i32) (local $end i32) (local $a i32) (local $b i32) (local $c i32) (local $x v128)
  (local $y v128) (local $z v128) (local $X v128) (local $Y v128) (local $Z v128) (local $g v128)
  (if (i32.eqz (i32.load offset=0 (global.get $N45))) (then (return)))
  (local.set $w (global.get $SROOM5))
  (local.set $t (i32.add (global.get $N45) (i32.const 32)))
  (local.set $end (i32.add (local.get $t) (i32.shl (i32.load offset=0 (global.get $N45)) (i32.const 5))))
  (loop $term
    (local.set $a (i32.load offset=8 (local.get $t)))
    (local.set $b (i32.load offset=12 (local.get $t)))
    (local.set $c (i32.load offset=16 (local.get $t)))
    (local.set $x (v128.load offset=1776 (i32.add (local.get $r) (local.get $a))))
    (local.set $y (v128.load offset=1776 (i32.add (local.get $r) (local.get $b))))
    (local.set $z (v128.load offset=1776 (i32.add (local.get $r) (local.get $c))))
    (local.set $a (i32.add (local.get $w) (local.get $a)))
    (local.set $b (i32.add (local.get $w) (local.get $b)))
    (local.set $c (i32.add (local.get $w) (local.get $c)))
    ;; X - x stands for the other partners' sum: 2 y z - Y z - Z y = -((Y - y) z + (Z - z) y)
    (local.set $X (f64x2.sub (v128.load offset=256 (local.get $a)) (local.get $x)))
    (local.set $Y (f64x2.sub (v128.load offset=256 (local.get $b)) (local.get $y)))
    (local.set $Z (f64x2.sub (v128.load offset=256 (local.get $c)) (local.get $z)))
    (local.set $g (f64x2.mul (v128.load offset=240 (local.get $w)) (v128.load64_splat offset=0 (local.get $t))))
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
