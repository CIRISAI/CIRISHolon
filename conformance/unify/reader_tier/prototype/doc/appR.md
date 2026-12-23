# Appendix R. The inherited hop and pulse (part of the contract)

The family has no SPEC of its own (`GANTT.md` A14: "there is no one kernel to pin"). The reader tier calls the family's `$shift` and `$fd_encounter` as they stand in `engine/kernel/src_relational_simd/20_encounter_simd.wat` (sha256 `a9a15fa32324b5ff606a79086b8ec6f9ff3ffb3baee04c138a2b2520af14e1f0`). This appendix states the two operations so that the reference can be written without that file. It goes into `SPEC_READER.md` with part A.

Evidence that the text below is the family's operation on bits: the JavaScript of R.3, run a hop at a time, gives 0 differing bytes against `fd_beat(1)` and against fifteen `rd_hop(1)` on 36 cases (sides 6, 12, 18, 24; schedules 0, 1, 2; twists `(0, 0, 0)`, `(0.3, -0.7, 1.1)`, `(1.9, 0.4, -2.2)`; after every hop at sides 6 and 12 and after the fifteenth at all four), forward and backward: the prototype's G-RD2, Appendix P.

Notation is part A's: a site holds, for each copy `k = 0, 1, 2`, an up amplitude `u_k` and a down amplitude `d_k`, each complex; `cmul`, `ti` as in A.1; every lane is one rounded f64 operation.

## R.1 `shift(field, l, axis, w, TW, inv)`

Reads the tier's field `src` and writes its other buffer `dst`; then the two are exchanged. `1 <= w <= l`.

```
stride = 1, l, l*l            for axis 0, 1, 2
delta  = stride * w
period = stride * l
(c, s) = TW[axis]             the box's twist on that axis, [cos, sin]
forward:  fp = (c, -s)   fm = (c,  s)
inverse:  fp = (c,  s)   fm = (c, -s)

for every site i in raster order, with coord its coordinate on the axis:
  lo = (coord < w)            hi = (coord + w >= l)
  pl = i - delta, plus period when lo
  ph = i + delta, minus period when hi
  forward:  pp = pl   pm = ph   wp = lo   wm = hi
  inverse:  pp = ph   pm = pl   wp = hi   wm = lo

  for k = 0, 1, 2, with u(x), d(x) copy k's amplitudes at site x of src:
    axis 2:   plus  = u(pp)
              minus = d(pm)
    axis 0:   plus  = 0.5 * (u(pp) + d(pp))
              minus = 0.5 * (u(pm) - d(pm))
    axis 1:   e(x)  = (d(x).im, -d(x).re)                      that is -i d(x); exact
              plus  = 0.5 * (u(pp) + e(pp))
              minus = 0.5 * (u(pm) - e(pm))
    if wp:    plus  = cmul(plus, fp)
    if wm:    minus = cmul(minus, fm)
    axis 2:   u'(i) = plus            d'(i) = minus
    axis 0:   u'(i) = plus + minus    d'(i) = plus - minus
    axis 1:   u'(i) = plus + minus    o = plus - minus    d'(i) = (-o.im, o.re)     that is i o; exact
```

Every sum and difference is lane by lane. `0.5 *` is exact. In words: the spin is split along the hop's axis; the part pointing forward arrives from `w` sites behind, the part pointing back from `w` sites ahead, and an amplitude that crossed the box edge is turned by the box's twist. The inverse takes each part back the way it came and turns it the other way.

## R.2 `pulse(field, ROT, inv)`

In place. `ROT` row `r` is `[t_r, s_r, sign_r, 0]` (A.3.1's `rot`): row 0 for the angle `theta*q`, row 1 for `theta*mix`.

```
layer(r):                                       r = 0 or 1
  t = t_r;  s = s_r;  if inv:  t = -t;  s = -s
  for every site in raster order:
    for k = 0, 1, 2:
      a = u_k                                   the up amplitude of copy k
      b = d_((k + r) mod 3)                     the down amplitude of copy k (r = 0) or of the next copy (r = 1)
      on each of the two lanes, in this order:
        a = a - t * b
        b = b + s * a
        a = a - t * b
        a = a * sign_r
        b = b * sign_r
      store a and b

forward:  layer(0) then layer(1)
inverse:  layer(1) then layer(0)
```

Each layer is a plane rotation by its angle, written as three shears, between a copy's up amplitude and a down amplitude: its own (row 0) or the next copy's (row 1). Within a site the three pairs of a layer share no amplitude.

## R.3 The same two operations as run (JavaScript)

From the tier-reader explorer's `fdref.mjs` (sha256 `b192783fc401c442ff18bc596702628973bf33f8b719f5c11917817c4db2beb8`), unchanged. Layout: twelve f64 a site, component `2*(3*spin + copy)`, real then imaginary. `tw` is `[cx, sx, cy, sy, cz, sz]`; `rot` is `[t0, s0, sign0, t1, s1, sign1]`. In the reference these two tables come from A.3.1's `cis` and `rot`, never from the host's `Math.cos` and `Math.sin`.

```js
{{FDREF}}
```
