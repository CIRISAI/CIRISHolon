//! Things: how far their skin is, where they meet, how a meeting is settled, how they move.
use crate::state::*;

/// Rounds of settling, before the pressure and again after it.
pub const ROUNDS: usize = 6;

/// How far a push at `r` along `n` moves the spot it is given at.
#[inline(always)] fn give(m: &Mover, r: [f32; 3], n: [f32; 3]) -> f32 { let t = cross(r, n); m.v[3] + dot(t, tab(&m.i, t)) }
#[inline(always)] fn push(m: &mut Mover, r: [f32; 3], im: [f32; 3], s: f32) { let q = tab(&m.i, cross(r, im)); let k = s * m.v[3]; for l in 0..3 { m.v[l] += im[l] * k; m.w[l] += q[l] * s; } }

impl Splash {
    /// How far `x` is from the skin of a thing, and which of its parts is nearest.
    #[inline(always)]
    pub fn gap(&self, b: usize, x: [f32; 3]) -> (f32, usize) {
        let m = &self.mv[b]; let l = mul(tab(&m.r, sub(x, v3(m.p))), m.s[3]); let h = &self.shapes[m.shape as usize]; let (mut g, mut k) = (1e9f32, 0);
        for j in 0..h.n as usize { let d = part_gap(&h.p[j], l); if d < g { g = d; k = j; } } (g * m.ib[3], k)
    }
    /// The way out of part `k` of a thing at `x`.
    pub fn way(&self, b: usize, x: [f32; 3], k: usize) -> [f32; 3] { let m = &self.mv[b]; let l = mul(tab(&m.r, sub(x, v3(m.p))), m.s[3]); out(&m.r, part_way(&self.shapes[m.shape as usize].p[k], l)) }
    pub fn hit(&mut self, a: usize, b: usize, c: [f32; 3], n: [f32; 3], d: f32, e: f32, mu: f32) { if self.hits.len() >= HMAX { return; } let (a, b) = (self.mv[a].root as usize, self.mv[b].root as usize); if a == b { return; } let vn0 = dot(sub(self.mv[a].at(c), self.mv[b].at(c)), n); self.hits.push(Hit { c: [c[0], c[1], c[2], d], n: [n[0], n[1], n[2], 0.], jt: [0.; 4], jn: 0., vn0, e, mu, a: a as i32, b: b as i32, give: 0., pad: 0 }); }
    /// A push `j` (mass times speed) at the spot `x` of a thing or a piece of ice. A thing in ice passes it to its piece, and
    /// a piece to its parcels and to all that is frozen into it. What is held or stands fast takes none.
    pub fn shove(&mut self, b: usize, x: [f32; 3], j: [f32; 3]) {
        if b == 0 || self.mv[b].on == 0 || self.mv[b].fixed != 0 { return; } let l = self.mv[b].root as usize; let o = self.mv[l]; if o.fixed != 0 { return; } let (dv, dw) = (mul(j, o.v[3]), tab(&o.i, cross(sub(x, v3(o.p)), j)));
        for m in self.mv[1..].iter_mut() { if m.on == 0 || m.root as usize != l { continue; } let v = add(dv, cross(dw, sub(v3(m.p), v3(o.p)))); for a in 0..3 { m.v[a] += v[a]; m.w[a] += dw[a]; } }
        if l >= ICE0 { for i in 0..self.n { if self.pk[i] == ICE && self.pl[i] as usize == l { let v = add(dv, cross(dw, sub(v3(self.px[i]), v3(o.p)))); for a in 0..3 { self.pv[i][a] += v[a]; } } } }
    }
    /// Call 1. Where things and pieces of ice meet the walls, the still world and one another.
    pub fn meet(&mut self) {
        self.hits.clear();
        for b in 1..ICE0 {
            let m = self.mv[b]; if m.on == 0 || m.fixed != 0 { continue; } let h = self.shapes[m.shape as usize];
            for q in &h.p[..h.n as usize] { let e = q.r * m.ib[3]; let n = if q.kind == 0 { 1 } else { 8 }; for s in 0..n { let f = |a: usize| if q.kind == 0 { q.a[a] } else if s >> a & 1 == 0 { q.a[a] - (q.b[a] - q.r) } else { q.a[a] + (q.b[a] - q.r) }; self.touch(b, add(v3(m.p), out(&m.r, mul([f(0), f(1), f(2)], m.ib[3]))), e); } }
        }
        self.meet_ice();
    }
    /// One ball of a thing (a ball, or the round corner of a box) against all that is near it.
    fn touch(&mut self, b: usize, p: [f32; 3], e: f32) {
        let m = self.mv[b]; let top = [self.nx as f32 - 2., self.ny as f32 - 2., self.nz as f32 - 2.];
        for a in 0..3 {
            if self.shut(2 * a) { let d = (p[a] - e) - 2.; if d < 0.05 { let mut n = [0.; 3]; n[a] = 1.; let mut c = p; c[a] -= e; self.hit(b, 0, c, n, d, m.e, m.mu); } }
            if self.shut(2 * a + 1) { let d = (top[a] - p[a]) - e; if d < 0.05 { let mut n = [0.; 3]; n[a] = -1.; let mut c = p; c[a] += e; self.hit(b, 0, c, n, d, m.e, m.mu); } }
        }
        for j in 0..self.world.len() { let q = self.world[j]; let d = part_gap(&q, p) - e; if d < 0.05 { let n = part_way(&q, p); self.hit(b, 0, add(p, mul(n, -e)), n, d, m.e, m.mu); } }
        let ball = |s: &Splash, m: &Mover| { let h = &s.shapes[m.shape as usize]; h.n == 1 && h.p[0].kind == 0 }; let one = ball(self, &m);
        for o in 1..ICE0 {
            let k = self.mv[o]; if o == b || k.on == 0 { continue; } if one && k.fixed == 0 && o < b && ball(self, &k) { continue; }
            if len(sub(p, v3(k.p))) > (k.p[3] + e) + 0.1 { continue; } let (g, j) = self.gap(o, p); let d = g - e; if d < 0.05 { let n = self.way(o, p, j); self.hit(b, o, add(p, mul(n, -e)), n, d, mn(m.e, k.e), (m.mu * k.mu).sqrt()); }
        }
    }
    /// Calls 2 and 9. Each meeting in turn is given the push that ends its approach, and friction up to its share.
    pub fn settle(&mut self, dt: f32) {
        for _ in 0..ROUNDS { for i in 0..self.hits.len() {
            let mut h = self.hits[i]; let (a, b) = (h.a as usize, h.b as usize); let (ma, mb) = (self.mv[a], self.mv[b]); let (c, n) = (v3(h.c), v3(h.n)); let (ra, rb) = (sub(c, v3(ma.p)), sub(c, v3(mb.p))); let d = h.c[3];
            let rel = sub(ma.at(c), mb.at(c)); let vn = dot(rel, n); let back = if h.vn0 < -8. { -h.e * h.vn0 } else { 0. }; let mend = if d > 0. { -d / dt } else { (mx(-d - 0.02, 0.) * 0.2) / dt }; let want = mx(back, mn(mend, 20.));
            let j0 = h.jn; h.jn = mx(j0 + (want - vn) / mx(give(&ma, ra, n) + give(&mb, rb, n), 1e-9), 0.); let mut im = mul(n, h.jn - j0);
            let tv = sub(rel, mul(n, vn)); let tl = len(tv); if tl > 1e-5 { let t = mul(tv, 1. / tl); let q = -tl / mx(give(&ma, ra, t) + give(&mb, rb, t), 1e-9); let j = v3(h.jt); let mut nt = add(j, mul(t, q)); let l = len(nt); let most = h.mu * h.jn; if l > most { nt = mul(nt, most / mx(l, 1e-9)); } im = add(im, sub(nt, j)); h.jt = [nt[0], nt[1], nt[2], 0.]; }
            self.hits[i] = h; push(&mut self.mv[a], ra, im, 1.); push(&mut self.mv[b], rb, im, -1.);
        } }
    }
    /// Call 11. All that moves goes on and turns; ice parcels and frozen-in things go with their piece.
    pub fn go(&mut self, dt: f32) {
        for m in self.mv[1..].iter_mut() { if m.on == 0 { continue; } let w = mul(v3(m.w), 0.5 * dt); let l = 1. / (1. + dot(w, w)).sqrt(); m.h = [l, w[0] * l, w[1] * l, w[2] * l]; let r = rows_of(m.h); let p = add(v3(m.p), mul(v3(m.v), dt)); m.g = [r[0], r[1], r[2], [p[0], p[1], p[2], 0.]]; }
        if self.nice > 0 { let hi = [self.nx as f32 - 2.01, self.ny as f32 - 2.01, self.nz as f32 - 2.01]; for i in 0..self.n {
            if self.pk[i] != ICE || self.pl[i] == 0 { continue; } let m = &self.mv[self.pl[i] as usize]; let x = self.px[i]; let e = turned(m, sub(v3(x), v3(m.p))); let v = add(v3(m.v), cross(v3(m.w), e)); let g = m.g[3];
            self.px[i] = [cl(g[0] + e[0], 2.01, hi[0]), cl(g[1] + e[1], 2.01, hi[1]), cl(g[2] + e[2], 2.01, hi[2]), x[3]]; self.pv[i] = [v[0], v[1], v[2], self.pv[i][3]];
        } }
        for b in 1..ICE0 { let mut m = self.mv[b]; if m.on == 0 { continue; } let o = self.mv[m.root as usize]; let mut p = v3(m.g[3]);
            if m.root as usize != b { let e = turned(&o, sub(v3(m.p), v3(o.p))); p = add(v3(o.g[3]), e); let v = add(v3(o.v), cross(v3(o.w), e)); for l in 0..3 { m.v[l] = v[l]; m.w[l] = o.w[l]; } }
            for l in 0..3 { m.p[l] = p[l]; } let (d, q) = (o.h, m.q); let n = [((d[0] * q[0] - d[1] * q[1]) - d[2] * q[2]) - d[3] * q[3], ((d[0] * q[1] + d[1] * q[0]) + d[2] * q[3]) - d[3] * q[2], ((d[0] * q[2] + d[2] * q[0]) + d[3] * q[1]) - d[1] * q[3], ((d[0] * q[3] + d[3] * q[0]) + d[1] * q[2]) - d[2] * q[1]];
            let l = 1. / ((n[0] * n[0] + n[1] * n[1]) + (n[2] * n[2] + n[3] * n[3])).sqrt(); m.q = [n[0] * l, n[1] * l, n[2] * l, n[3] * l]; m.turn(); self.mv[b] = m; }
        for m in self.mv[ICE0..].iter_mut() { if m.on != 0 { for l in 0..3 { m.p[l] = m.g[3][l]; } } }
    }
}
/// An arrow after this step's turn.
#[inline(always)] fn turned(m: &Mover, d: [f32; 3]) -> [f32; 3] { [dot(v3(m.g[0]), d), dot(v3(m.g[1]), d), dot(v3(m.g[2]), d)] }
