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
export function shift(src, L, axis, w, tw, inv = false) {
  const V = L * L * L, dst = new Float64Array(12 * V);
  const stride = axis === 0 ? 1 : (axis === 1 ? L : L * L);
  const delta = stride * w, period = stride * L;
  const c = tw[2 * axis], s = tw[2 * axis + 1];
  const fpr = c, fpi = inv ? s : -s, fmr = c, fmi = inv ? -s : s; // forward: fp = conj(phase), fm = phase
  for (let i = 0; i < V; i++) {
    const coord = Math.floor(i / stride) % L;
    const lo = coord < w, hi = coord + w >= L;
    const pl = i - delta + (lo ? period : 0), ph = i + delta - (hi ? period : 0);
    const pp = inv ? ph : pl, pm = inv ? pl : ph, wp = inv ? hi : lo, wm = inv ? lo : hi;
    const bp = 12 * pp, bm = 12 * pm, o = 12 * i;
    for (let cpy = 0; cpy < 3; cpy++) {
      const up = 2 * cpy, dn = 6 + 2 * cpy;
      let plr, pli, mnr, mni;
      if (axis === 2) { plr = src[bp + up]; pli = src[bp + up + 1]; mnr = src[bm + dn]; mni = src[bm + dn + 1]; }
      else {
        let ur = src[bp + up], ui = src[bp + up + 1], dr = src[bp + dn], di = src[bp + dn + 1];
        if (axis === 1) { const t = dr; dr = di; di = -t; }
        plr = 0.5 * (ur + dr); pli = 0.5 * (ui + di);
        ur = src[bm + up]; ui = src[bm + up + 1]; dr = src[bm + dn]; di = src[bm + dn + 1];
        if (axis === 1) { const t = dr; dr = di; di = -t; }
        mnr = 0.5 * (ur - dr); mni = 0.5 * (ui - di);
      }
      if (wp) { const r = plr * fpr + (-pli) * fpi, im = pli * fpr + plr * fpi; plr = r; pli = im; }
      if (wm) { const r = mnr * fmr + (-mni) * fmi, im = mni * fmr + mnr * fmi; mnr = r; mni = im; }
      if (axis === 2) { dst[o + up] = plr; dst[o + up + 1] = pli; dst[o + dn] = mnr; dst[o + dn + 1] = mni; }
      else {
        dst[o + up] = plr + mnr; dst[o + up + 1] = pli + mni;
        let odr = plr - mnr, odi = pli - mni;
        if (axis === 1) { const t = odr; odr = -odi; odi = t; }
        dst[o + dn] = odr; dst[o + dn + 1] = odi;
      }
    }
  }
  return dst;
}

export function encounter(f, rot, inv = false) { // in place
  const n = f.length / 12;
  const layer = (cross) => {
    const k = cross ? 3 : 0; let t = rot[k], s = rot[k + 1]; const sg = rot[k + 2];
    if (inv) { t = -t; s = -s; }
    for (let i = 0; i < n; i++) {
      const b = 12 * i;
      for (let c = 0; c < 3; c++) {
        const pa = b + 2 * c, pb = b + 6 + 2 * ((c + cross) % 3);
        for (let l = 0; l < 2; l++) {
          let a = f[pa + l], bb = f[pb + l];
          a = a - t * bb; bb = bb + s * a; a = a - t * bb;
          f[pa + l] = a * sg; f[pb + l] = bb * sg;
        }
      }
    }
  };
  if (inv) { layer(1); layer(0); } else { layer(0); layer(1); }
}
```

---

