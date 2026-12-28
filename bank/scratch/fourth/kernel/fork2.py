# The second set of forks: the forming's own bending in K rounds with the same words, and the dipoles' own radius, f64
# @376 of WU5 (0.0: the charges'), in the pass and in the forming. Run after fork.py.
K = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel'
f = open(f'{K}/tree/src_s5u/9f_fit5u.wat').read(); g = open(f'{K}/over/9g_whole5.wat').read()
def once(t, a, b):
    assert t.count(a) == 1, (t.count(a), a[:90]); return t.replace(a, b)
def func(t, name):
    i = t.index(f'(func ${name} '); d = 0; j = i
    while True:
        if t[j:j+2] == ';;': j = t.index('\n', j); continue
        d += (t[j] == '(') - (t[j] == ')')
        if t[j] == ')' and d == 0: return t[i:j+1]
        j += 1
b = func(f, 'uf_bent')
r = once(b, '(func $uf_bent ', '(func $r_bent ')
r = once(r, '(local $b2 f64) (local $e f64)', '(local $b2 f64) (local $e f64) (local $r i32) (local $o f64)')
r = once(r, '''  (local.set $g (i32.add (local.get $t) (i32.const 144)))
  (loop $round
''', '''  ;; the energy of order 0, then a round: its field from 0.0 at g, and its order's m0 . G by its weight
  (local.set $g (i32.add (local.get $t) (i32.const 144)))
  (local.set $i (i32.const 0))
  (loop $order0
    (local.set $p (i32.add (local.get $t) (i32.mul (local.get $i) (i32.const 24))))
    (local.set $e (f64.add (local.get $e) (f64.mul (call $r_c (i32.const 0)) (call $uf_dot (local.get $p) (i32.add (local.get $p) (i32.const 72))))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $order0 (i32.lt_u (local.get $i) (local.get $n))))
  (local.set $r (i32.const 1))
  (loop $round
    (call $m_zero (local.get $g) (i32.const 72))
''')
i = r.index('    (local.set $g (i32.add (local.get $g) (i32.const 72)))')
r = r[:i] + '''    (local.set $o (f64.const 0.0))
    (local.set $i (i32.const 0))
    (loop $energy
      (local.set $p (i32.add (local.get $t) (i32.mul (local.get $i) (i32.const 24))))
      (local.set $o (f64.add (local.get $o) (call $uf_dot (i32.add (local.get $p) (i32.const 72)) (i32.add (local.get $p) (i32.const 144)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br_if $energy (i32.lt_u (local.get $i) (local.get $n))))
    (local.set $e (f64.add (local.get $e) (f64.mul (call $r_c (local.get $r)) (local.get $o))))
    (local.set $r (i32.add (local.get $r) (i32.const 1)))
    (br_if $round (i32.le_u (local.get $r) (i32.load offset=256 (global.get $WU5)))))
  (f64.neg (f64.mul (f64.const 0.5) (local.get $e))))
'''
h = once(b, '  (local.set $t (i32.add (global.get $UWORK5) (i32.const 0x786000)))  ;; BT\n', '''  (if (i32.load offset=256 (global.get $WU5))
    (then (return (call $r_bent (local.get $n) (local.get $from) (local.get $end)))))
  (local.set $t (i32.add (global.get $UWORK5) (i32.const 0x786000)))  ;; BT
''')
f = once(f, b, h + '\n\n;; $r_bent(n, from, end): the same in K rounds with a weight each (the trial\'s words of WU5).\n' + r)
# the seats' cloud of the dipoles' own radius: $uf_cloud's text on constants of its own
c = func(f, 'uf_cloud'); s = once(c, '(func $uf_cloud ', '(func $r_cloud ')
s = once(s, '  (local.set $l (i32.add (global.get $UWORK5) (i32.const 0x785200)))  ;; LN\n', '''  (local.set $u (f64.load offset=376 (global.get $WU5)))
  (if (f64.eq (local.get $u) (f64.const 0.0)) (then (return (call $uf_cloud (local.get $r2)))))
  (local.set $l (i32.sub (global.get $WU5) (i32.const 0)))
  (local.set $b (f64.div (f64.const 1.0) (local.get $u)))
  (f64.store offset=392 (local.get $l) (f64.mul (local.get $b) (local.get $b)))
  (f64.store offset=400 (local.get $l) (f64.mul (f64.mul (local.get $b) (local.get $b)) (local.get $b)))
  (f64.store offset=408 (local.get $l) (f64.mul (f64.load offset=400 (local.get $l)) (f64.load offset=392 (local.get $l))))
  (f64.store offset=416 (local.get $l) (f64.mul (local.get $u) (local.get $u)))
''')
for a, z in ((64, 416), (40, 392), (48, 400), (56, 408)): s = once(s, f'(f64.load offset={a} (local.get $l))', f'(f64.load offset={z} (local.get $l))')
f = once(f, c, c + '\n\n;; $r_cloud(r2): $uf_cloud at the dipoles\' own radius, f64 @376 of WU5, 0.0 for the charges\'.\n' + s)
f = once(f, '  (v128.store offset=24 (local.get $d) (call $uf_cloud (call $uf_dot (local.get $d) (local.get $d)))))\n\n;; $uf_meet', '  (v128.store offset=24 (local.get $d) (call $r_cloud (call $uf_dot (local.get $d) (local.get $d)))))\n\n;; $uf_meet')
open(f'{K}/over/9f_fit5u.wat', 'w').write(f)
# the pass: the dipoles' cloud at UPASS5 @672, read by $u_seats alone
q = '  (call $u_cloud (local.get $p) (f64x2.splat (f64.load offset=56 (global.get $WU5))))\n'
g = once(g, q, q + '''  (call $u_cloud (i32.add (local.get $p) (i32.const 672)) (f64x2.splat (select (f64.load offset=376 (global.get $WU5))
    (f64.load offset=56 (global.get $WU5)) (f64.ne (f64.load offset=376 (global.get $WU5)) (f64.const 0.0)))))
''')
u = func(g, 'u_seats'); v = u
for a in (80, 16, 32, 48, 64): v = once(v, f'(f64.load offset={a} (local.get $ps))', f'(f64.load offset={672 + a} (local.get $ps))')
g = once(g, u, v)
open(f'{K}/over/9g_whole5.wat', 'w').write(g)
