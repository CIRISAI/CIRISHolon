# TRIAL: a water's three bendings changed by numbers it gathers from its near partners: a_e(i) = a_e (1 + sum over b of
# c_be X_b(i)), X_b one of the near third's 68 (a near one). The numbers are gathered once before the rounds by the near
# third's own gathering, and the way back joins the near third's slope on that number: no new force text.
# The table at 0x86C2000: how many numbers i32 @0, the centre @4; a number 32 bytes from @32: its place 16 k i32 @0, c f64
# @8 @16 @24. A water's three bendings 32 bytes at 0x6AD2000, its a_e dE/da_e 0x10000 past them. After fork.py, fork2.py, fork4.py; the
# rounds must be the trial's (K of WU5 @256 not 0; two at weights of 1 are the shipped).
K = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel'
def once(t, a, b):
    assert t.count(a) == 1, (t.count(a), a[:90]); return t.replace(a, b)
# 1. the bending
f = open(f'{K}/over/9h_answer5.wat').read()
i = f.index('(func $u_bend '); j = f.index('(func $u_tensor '); g = f[i:j]
g = once(g, '(local $p v128) (local $q v128) (local $r v128)', '(local $p v128) (local $q v128) (local $r v128) (local $b i32)')
g = once(g, '''    (loop $mol
''', '''    (local.set $b (global.get $BB5))
    (loop $mol
      (if (i32.load offset=0 (global.get $BT5))
        (then
          (local.set $a0 (f64.load offset=0 (local.get $b)))
          (local.set $a1 (f64.load offset=8 (local.get $b)))
          (local.set $a2 (f64.load offset=16 (local.get $b)))))
      (local.set $b (i32.add (local.get $b) (i32.const 32)))
''')
f = f[:i] + g + f[j:]
f = once(f, '''  (local.set $m (global.get $UDIP5))
  (local.set $g (global.get $UBENT5))
  ;; one pass: a set
''', '''  (local.set $m (global.get $UDIP5))
  (local.set $g (global.get $UBENT5))
  (if (i32.load offset=0 (global.get $BT5)) (then (call $b_count (local.get $n))))
  ;; one pass: a set
''')
f += '''
(global $BT5 i32 (i32.const 0x86C2000))
(global $BB5 i32 (i32.const 0x6AD2000))
;; $b_count(n): every water's bendings from what it gathers.
(func $b_count (param $n i32)
  (local $i i32) (local $t i32) (local $end i32) (local $k i32) (local $x f64) (local $to i32) (local $a f64) (local $b f64) (local $c f64)
  (call $s_shape (f64.load offset=80 (global.get $WU5)) (f64.load offset=88 (global.get $WU5)) (f64.load offset=96 (global.get $WU5))
    (f64.load offset=104 (global.get $WU5)) (f64.load offset=112 (global.get $WU5)) (f64.load offset=56 (global.get $WU5)))
  (drop (call $s_partners (local.get $n)))
  (local.set $end (i32.add (i32.add (global.get $BT5) (i32.const 32)) (i32.shl (i32.load offset=0 (global.get $BT5)) (i32.const 5))))
  (loop $mol
    (drop (call $s_gather (local.get $i)))
    (local.set $a (f64.const 1.0))
    (local.set $b (f64.const 1.0))
    (local.set $c (f64.const 1.0))
    (local.set $t (i32.add (global.get $BT5) (i32.const 32)))
    (loop $number
      (local.set $k (i32.add (global.get $SROOM5) (i32.load offset=0 (local.get $t))))
      (local.set $x (f64.add (f64.load offset=256 (local.get $k)) (f64.load offset=264 (local.get $k))))
      (local.set $a (f64.add (local.get $a) (f64.mul (local.get $x) (f64.load offset=8 (local.get $t)))))
      (local.set $b (f64.add (local.get $b) (f64.mul (local.get $x) (f64.load offset=16 (local.get $t)))))
      (local.set $c (f64.add (local.get $c) (f64.mul (local.get $x) (f64.load offset=24 (local.get $t)))))
      (local.set $t (i32.add (local.get $t) (i32.const 32)))
      (br_if $number (i32.lt_u (local.get $t) (local.get $end))))
    (local.set $to (i32.add (global.get $BB5) (i32.shl (local.get $i) (i32.const 5))))
    (f64.store offset=0 (local.get $to) (f64.mul (f64.load offset=120 (global.get $WU5)) (local.get $a)))
    (f64.store offset=8 (local.get $to) (f64.mul (f64.load offset=128 (global.get $WU5)) (local.get $b)))
    (f64.store offset=16 (local.get $to) (f64.mul (f64.load offset=136 (global.get $WU5)) (local.get $c)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $mol (i32.lt_u (local.get $i) (local.get $n)))))
;; $b_join() -> f64x2: the slope of the bending's energy on the numbers of the centre @4 joins the square's own, lane 0;
;; the result mends the sum of v times slope, for this energy stands with the bending's.
(func $b_join (result v128)
  (local $t i32) (local $end i32) (local $k i32) (local $s f64) (local $e f64) (local $g i32)
  (if (i32.eqz (i32.load offset=0 (global.get $BT5))) (then (return (v128.const f64x2 0.0 0.0))))
  (local.set $g (i32.add (i32.add (global.get $BB5) (i32.const 0x10000)) (i32.shl (i32.load offset=4 (global.get $BT5)) (i32.const 5))))
  (local.set $t (i32.add (global.get $BT5) (i32.const 32)))
  (local.set $end (i32.add (local.get $t) (i32.shl (i32.load offset=0 (global.get $BT5)) (i32.const 5))))
  (loop $number
    (local.set $k (i32.add (global.get $SROOM5) (i32.load offset=0 (local.get $t))))
    (local.set $s
      (f64.add (f64.add (f64.mul (f64.load offset=0 (local.get $g)) (f64.load offset=8 (local.get $t)))
        (f64.mul (f64.load offset=8 (local.get $g)) (f64.load offset=16 (local.get $t))))
        (f64.mul (f64.load offset=16 (local.get $g)) (f64.load offset=24 (local.get $t)))))
    (f64.store offset=1344 (local.get $k) (f64.add (f64.load offset=1344 (local.get $k)) (local.get $s)))
    (local.set $e (f64.sub (local.get $e) (f64.mul (local.get $s) (f64.load offset=256 (local.get $k)))))
    (local.set $t (i32.add (local.get $t) (i32.const 32)))
    (br_if $number (i32.lt_u (local.get $t) (local.get $end))))
  (f64x2.replace_lane 0 (v128.const f64x2 0.0 0.0) (local.get $e)))
'''
open(f'{K}/over/9h_answer5.wat', 'w').write(f)
# 2. the axes' slopes, and the slope on a bending
z = open(f'{K}/over/9z_rounds5.wat').read()
z = once(z, '''      (local.set $al (f64.load offset=120 (i32.add (global.get $WU5) (i32.shl (local.get $a) (i32.const 3)))))
''', '''      (local.set $al (f64.load offset=120 (i32.add (global.get $WU5) (i32.shl (local.get $a) (i32.const 3)))))
      (local.set $acc (f64.const 0.0))
      (if (i32.load offset=0 (global.get $BT5))
        (then
          (local.set $al (f64.load offset=0 (i32.add (i32.add (global.get $BB5) (i32.shl (local.get $i) (i32.const 5))) (i32.shl (local.get $a) (i32.const 3)))))))
''')
z = once(z, '''        (local.set $x (f64.add (local.get $x) (f64.mul (local.get $s) (f64.load offset=0 (local.get $g)))))
''', '''        (local.set $acc (f64.add (local.get $acc) (f64.mul (local.get $s) (f64.load (i32.add (local.get $t) (i32.shl (local.get $j) (i32.const 3)))))))
        (local.set $x (f64.add (local.get $x) (f64.mul (local.get $s) (f64.load offset=0 (local.get $g)))))
''')
z = once(z, '''      (f64.store offset=0 (local.get $r) (f64.sub (f64.load offset=0 (local.get $r)) (f64.mul (local.get $w) (local.get $x))))
''', '''      ;; the strength of the lone water times dE/da: -1/2 the sum of c (e g_j)(e g_l), whose terms hold a squared here
      (if (i32.and (local.get $first) (i32.ne (i32.load offset=0 (global.get $BT5)) (i32.const 0)))
        (then
          (f64.store offset=0x10000 (i32.add (i32.add (global.get $BB5) (i32.shl (local.get $i) (i32.const 5))) (i32.shl (local.get $a) (i32.const 3)))
            (f64.div (f64.mul (f64.mul (f64.const -0.5) (local.get $acc)) (f64.load offset=120 (i32.add (global.get $WU5) (i32.shl (local.get $a) (i32.const 3)))))
              (f64.mul (local.get $al) (local.get $al))))))
      (f64.store offset=0 (local.get $r) (f64.sub (f64.load offset=0 (local.get $r)) (f64.mul (local.get $w) (local.get $x))))
''')
z = once(z, '(local $z f64) (local $oz f64)\n  (local.set $K (i32.load offset=256 (global.get $WU5)))', '(local $z f64) (local $oz f64) (local $acc f64)\n  (local.set $K (i32.load offset=256 (global.get $WU5)))')
open(f'{K}/over/9z_rounds5.wat', 'w').write(z)
# 3. the near third's slope
n = open(f'{K}/over/9i_fine5.wat').read()
n = once(n, '  (local.set $n4 (call $n4_sum))\n', '  (local.set $n4 (f64x2.add (call $n4_sum) (call $b_join)))\n')
n = once(n, '    (i32.store offset=4 (global.get $N45)\n', '    (i32.store offset=4 (global.get $BT5) (local.get $i))\n    (i32.store offset=4 (global.get $N45)\n')
open(f'{K}/over/9i_fine5.wat', 'w').write(n)
