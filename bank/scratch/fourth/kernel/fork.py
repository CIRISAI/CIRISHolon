# Makes the trial's forks in my own folder: 9h_answer5.wat and 9g_whole5.wat with the word K read, and rounds.wat with
# the two functions that are the shipped ones' text under other addresses. Every edit must match once.
import re, sys
K = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel'
g = open(f'{K}/tree/src_s5s/9g_whole5.wat').read(); h = open(f'{K}/tree/src_s5s/9h_answer5.wat').read()
def once(t, a, b):
    assert t.count(a) == 1, (t.count(a), a[:80]); return t.replace(a, b)
def func(t, name):
    i = t.index(f'(func ${name} '); d = 0; j = i; q = False
    while True:
        c = t[j]
        if t[j:j+2] == ';;': j = t.index('\n', j); continue
        if c == '(': d += 1
        if c == ')':
            d -= 1
            if d == 0: return t[i:j+1]
        j += 1
# $r_dipoles: $u_dipoles with its three addresses given
d = func(g, 'u_dipoles')
d = once(d, '(func $u_dipoles (param $n i32) (param $o i32)', '(func $r_dipoles (param $n i32) (param $from_ i32) (param $g0 i32) (param $off i32)')
d = once(d, ' (local $from_ i32)', '')
d = once(d, '  (local.set $from_ (i32.add (global.get $UDIP5) (i32.mul (local.get $o) (i32.const 46080))))\n', '')
assert d.count('(i32.add (i32.const 48) (i32.shl (local.get $o) (i32.const 5)))') == 2
d = d.replace('(i32.add (i32.const 48) (i32.shl (local.get $o) (i32.const 5)))', '(local.get $off)')
d = once(d, '(i32.add (global.get $UBENT5) (i32.mul (local.get $o) (i32.const 46080)))', '(local.get $g0)')
lane = lambda off, a0, a1: f'(v128.load64_lane offset={off} 1 (local.get ${a1}) (v128.load64_zero offset={off} (local.get ${a0})))'
add = lambda *x: x[0] if len(x) == 1 else f'(f64x2.add {add(*x[:-1])} {x[-1]})'
mul = lambda a, b: f'(f64x2.mul {a} {b})'
L = lambda n: f'(local.get ${n})'
out = '''(func $r_shove (param $n i32) (param $near i32) (param $base i32) (param $w f64) (param $K i32)
  (local $wv v128) (local $p i32) (local $q i32) (local $end i32) (local $b2 v128) (local $b3 v128) (local $dx v128)
  (local $dy v128) (local $dz v128) (local $i0 i32) (local $i1 i32) (local $j0 i32) (local $j1 i32) (local $a0 i32)
  (local $a1 i32) (local $ax v128) (local $ay v128) (local $az v128) (local $bx v128) (local $by v128) (local $bz v128)
  (local $ad v128) (local $bd v128) (local $t v128) (local $gx v128) (local $gy v128) (local $gz v128) (local $k i32)
  (local $m i32) (local $x v128) (local $s i32)
  (call $u_zero (global.get $UNB5) (i32.const 96))
  (local.set $near (i32.shl (local.get $near) (i32.const 3)))
  (local.set $wv (f64x2.splat (local.get $w)))
  (local.set $p (global.get $UPAIR5))
  (local.set $s (global.get $USLOPE5))
  (local.set $end (i32.load offset=0 (i32.add (global.get $UPROW5) (i32.shl (local.get $n) (i32.const 2)))))
  (block $done
    (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
    (loop $two
      (local.set $q (select (i32.add (local.get $p) (i32.const 96)) (global.get $UNB5)
        (i32.lt_u (i32.add (local.get $p) (i32.const 96)) (local.get $end))))
      (local.set $b2 (v128.load64_lane offset=56 1 (i32.add (local.get $q) (i32.shl (local.get $near) (i32.const 1)))
        (v128.load64_zero offset=56 (i32.add (local.get $p) (i32.shl (local.get $near) (i32.const 1))))))
      (local.set $b3 (v128.load64_lane offset=80 1 (i32.add (local.get $q) (local.get $near))
        (v128.load64_zero offset=80 (i32.add (local.get $p) (local.get $near)))))
      (block $next
        (br_if $next (i32.eqz (v128.any_true (v128.or (local.get $b2) (local.get $b3)))))
'''
for c, o in (('x', 16), ('y', 24), ('z', 32)): out += f'        (local.set $d{c} {lane(o, "p", "q")})\n'
for nm, o, r in (('i0', 0, 'p'), ('j0', 4, 'p'), ('i1', 0, 'q'), ('j1', 4, 'q')):
    out += f'        (local.set ${nm} (i32.mul (i32.const 32) (i32.load offset={o} (local.get ${r}))))\n'
out += ''.join(f'        (local.set ${v} (v128.const f64x2 0.0 0.0))\n' for v in ('t', 'gx', 'gy', 'gz'))
out += '''        (local.set $k (i32.const 0))
        (local.set $m (local.get $base))
        (loop $order
          (local.set $a0 (i32.add (local.get $m) (local.get $i0)))
          (local.set $a1 (i32.add (local.get $m) (local.get $i1)))
'''
for c, o in (('x', 0), ('y', 8), ('z', 16)): out += f'          (local.set $a{c} {lane(o, "a0", "a1")})\n'
out += '''          (local.set $a0 (i32.add (i32.add (local.get $m) (i32.const 0x200000)) (local.get $j0)))
          (local.set $a1 (i32.add (i32.add (local.get $m) (i32.const 0x200000)) (local.get $j1)))
'''
for c, o in (('x', 0), ('y', 8), ('z', 16)): out += f'          (local.set $b{c} {lane(o, "a0", "a1")})\n'
for v in 'ab': out += f'          (local.set ${v}d {add(*[mul(L(v + c), L("d" + c)) for c in "xyz"])})\n'
out += f'          (local.set $t (f64x2.add {L("t")} (f64x2.sub {mul(L("b2"), add(*[mul(L("a" + c), L("b" + c)) for c in "xyz"]))} {mul(mul(L("b3"), L("ad")), L("bd"))})))\n'
for c in 'xyz': out += f'          (local.set $g{c} {add(L("g" + c), mul(L("bd"), L("a" + c)), mul(L("ad"), L("b" + c)))})\n'
out += '''          (local.set $m (i32.add (local.get $m) (i32.const 46080)))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br_if $order (i32.lt_u (local.get $k) (local.get $K))))
'''
for c in 'xyz': out += f'        (local.set $g{c} {mul(L("wv"), add(mul(L("b2"), L("g" + c)), mul(L("t"), L("d" + c))))})\n'
for ln, (i, j) in enumerate((('i0', 'j0'), ('i1', 'j1'))):
    sh = ' '.join(str(x + 8 * ln) for x in range(8)) + ' ' + ' '.join(str(16 + x + 8 * ln) for x in range(8))
    out += f'        (local.set $x (i8x16.shuffle {sh} (local.get $gx) (local.get $gy)))\n'
    for who, op in ((i, 'add'), (j, 'sub')):
        out += f'''        (local.set $a0 (i32.add (local.get $s) (i32.mul (i32.const 3) (local.get ${who}))))
        (v128.store offset=0 (local.get $a0) (f64x2.{op} (v128.load offset=0 (local.get $a0)) (local.get $x)))
        (f64.store offset=16 (local.get $a0) (f64.{op} (f64.load offset=16 (local.get $a0)) (f64x2.extract_lane {ln} (local.get $gz))))
'''
out += '''      )
      (local.set $p (i32.add (local.get $p) (i32.const 192)))
      (br_if $two (i32.lt_u (local.get $p) (local.get $end))))))
'''
r = open(f'{K}/rounds.wat').read()
r += '\n;; $r_dipoles(n, from, g, off): $u_dipoles with its addresses given.\n' + d
r += '\n\n;; $r_shove(n, near, base, w, K): the seats\' pushes on each other, sum over j of M(j) at i and Q(j) at the other.\n' + out
open(f'{K}/over/9z_rounds5.wat', 'w').write(r)
# $u_answer: the trial's way where K is not 0
a0 = '''    (call $u_bend (local.get $n) (local.get $f) (i32.const 96) (local.get $m))
    (call $u_tensor
      (local.get $n)
      (local.get $near)
      (local.get $m)
      (local.get $g)
      (i32.const 0)
      (local.get $w))
'''
a1 = '''    (local.set $eb)
    (local.set $ec)
'''
h = once(h, a0, '''    (if (i32.load offset=256 (global.get $WU5)) (then (local.set $eb (call $r_set (local.get $n) (local.get $f)
      (local.get $near) (local.get $w) (select (global.get $UPN5) (global.get $UPW5) (local.get $near))
      (i32.eq (local.get $k) (i32.const 0))
      (i32.and (i32.eqz (local.get $near)) (i32.ne (i32.load offset=20 (local.get $u)) (i32.const 0)))
      (i32.add (global.get $RR5) (i32.mul (local.get $k) (i32.const 0x800000))) (local.get $eb)))) (else
''' + a0)
h = once(h, a1, a1 + '    ))\n')
g = once(g, '''    (call $u_pressed (local.get $col) (local.get $row) (i32.const 48) (i32.const 80) (local.get $half)
      (i32.add (local.get $w) (i32.const 282624)))
    (if (i32.eqz (i32.and (i32.load offset=16 (global.get $WU5)) (i32.const 8192)))
      (then
        (call $u_pressed (local.get $col) (local.get $row) (i32.const 80) (i32.const 0) (local.get $half)
          (i32.add (local.get $w) (i32.const 319488)))))
''', '''    (if (i32.load offset=256 (global.get $WU5)) (then (call $r_pressed (local.get $col) (local.get $row) (local.get $half)))
      (else
    (call $u_pressed (local.get $col) (local.get $row) (i32.const 48) (i32.const 80) (local.get $half)
      (i32.add (local.get $w) (i32.const 282624)))
    (if (i32.eqz (i32.and (i32.load offset=16 (global.get $WU5)) (i32.const 8192)))
      (then
        (call $u_pressed (local.get $col) (local.get $row) (i32.const 80) (i32.const 0) (local.get $half)
          (i32.add (local.get $w) (i32.const 319488)))))))
''')
g = once(g, '''  ;; the seats' two sets: wf (m0 + m1), and -(wf m1)
''', '''  (if (i32.load offset=256 (global.get $WU5)) (then (call $r_lanes (local.get $n) (local.get $wf))))
  ;; the seats' two sets: wf (m0 + m1), and -(wf m1)
''')
open(f'{K}/over/9g_whole5.wat', 'w').write(g); open(f'{K}/over/9h_answer5.wat', 'w').write(h)
print('lines: rounds', r.count('\n'))
