//! Ice: pieces are groups of frozen parcels that move as one. They meet, break, come apart and join.
use crate::state::*;

/// After its pull, in call 0, nothing spins faster than this: radians a second.
pub const SPIN: f32 = 60.;

/// One over a symmetric table (xx yy zz xy xz yz), as rows.
fn turn_back(m: [f64; 6]) -> [[f32; 4]; 3] {
    let [a, b, c, d, e, f] = m; let (p, q, r) = (b * c - f * f, e * f - d * c, d * f - e * b); let k = 1. / ((a * p + d * q) + e * r);
    let (yy, zz, yz) = (a * c - e * e, a * b - d * d, d * e - a * f); let g = |x: f64| (x * k) as f32; [[g(p), g(q), g(r), 0.], [g(q), g(yy), g(yz), 0.], [g(r), g(yz), g(zz), 0.]]
}

impl Splash {
    /// Call 0. The motion of each piece of ice is what its parcels and the things frozen into it hold; then the pull on each that is loose.
    pub fn pieces(&mut self, dt: f32) {
        let mut s = [[0f64; 16]; NMOV]; let mut top = [0u8; NMOV]; let mut cnt = [0i32; NMOV]; self.nice = 0; self.nsteam = 0;
        for i in 0..self.n {
            if self.pk[i] & 3 == STEAM { self.nsteam += 1; } if self.pk[i] & 3 != ICE || self.pl[i] == 0 { continue; } self.nice += 1; let (p, v) = (self.px[i], self.pv[i]); let (x, y, z, u, v, w) = (p[0] as f64, p[1] as f64, p[2] as f64, v[0] as f64, v[1] as f64, v[2] as f64);
            let (l, st) = (self.pl[i] as usize, self.pk[i] >> 2); cnt[l] += 1; top[l] = top[l].max(st); let wt = self.sd[st as usize].w as f64; // a parcel weighs what its stuff weighs
            let q = &mut s[l]; for (a, b) in q.iter_mut().zip([1., x, y, z, x * x, y * y, z * z, x * y, x * z, y * z, u, v, w, y * w - z * v, z * u - x * w, x * v - y * u]) { *a += wt * b; }
        }
        let v0 = self.v0 as f64; let own = (v0 * (4. * self.rp as f64 * self.rp as f64)) / 6.; let mut far = [[0f64; 9]; NMOV]; // what frozen-in things add: their own table and spin
        for b in 1..ICE0 {
            let m = self.mv[b]; let l = m.root as usize; if m.on == 0 || l == b { continue; } if s[l][0] == 0. { self.mv[b].root = b as i32; continue; }
            let k = m.w[3] as f64 / v0; let (x, y, z, u, v, w) = (m.p[0] as f64, m.p[1] as f64, m.p[2] as f64, m.v[0] as f64, m.v[1] as f64, m.v[2] as f64); for (a, b) in s[l].iter_mut().zip([0., x, y, z, x * x, y * y, z * z, x * y, x * z, y * z, u, v, w, y * w - z * v, z * u - x * w, x * v - y * u]) { *a += k * b; }
            let r = m.r; let j = |a: usize, b: usize| (0..3).map(|c| (r[a][c] as f64 * r[b][c] as f64) * m.ib[c] as f64).fold(0., |s, x| s + x); let t = [j(0, 0), j(1, 1), j(2, 2), j(0, 1), j(0, 2), j(1, 2)]; let w = [m.w[0] as f64, m.w[1] as f64, m.w[2] as f64];
            let q = [t[0], t[1], t[2], t[3], t[4], t[5], (t[0] * w[0] + t[3] * w[1]) + t[4] * w[2], (t[3] * w[0] + t[1] * w[1]) + t[5] * w[2], (t[4] * w[0] + t[5] * w[1]) + t[2] * w[2]]; for l2 in 0..9 { far[l][l2] += q[l2]; } far[l][0] += 0.; self.mv[l].f[3] += k as f32;
        }
        for b in ICE0..NMOV {
            let q = s[b]; let n = q[0]; let m = &mut self.mv[b]; let k = n + m.f[3] as f64; m.f[3] = 0.; if n == 0. { *m = MOVER0; continue; } let g = far[b];
            m.on = 1; m.root = b as i32; m.np = cnt[b]; if m.shape != top[b] as i32 { let d = &self.sd[top[b] as usize]; m.shape = top[b] as i32; m.e = d.e; m.mu = d.mu; } m.w[3] = (k * v0) as f32; m.fizz = mx(m.fizz - dt, 0.); let c = [q[1] / k, q[2] / k, q[3] / k]; let v = [q[10] / k, q[11] / k, q[12] / k]; for l in 0..3 { m.p[l] = c[l] as f32; }
            if m.fixed != 0 { for l in 0..3 { m.v[l] = 0.; m.w[l] = 0.; } m.v[3] = 0.; m.i = [[0.; 4]; 3]; continue; }
            let (xx, yy, zz) = (q[4] - (k * c[0]) * c[0], q[5] - (k * c[1]) * c[1], q[6] - (k * c[2]) * c[2]); let (xy, xz, yz) = (q[7] - (k * c[0]) * c[1], q[8] - (k * c[0]) * c[2], q[9] - (k * c[1]) * c[2]); let o = own * n;
            m.i = turn_back([((yy + zz) * v0 + o) + g[0], ((xx + zz) * v0 + o) + g[1], ((xx + yy) * v0 + o) + g[2], g[3] - xy * v0, g[4] - xz * v0, g[5] - yz * v0]); m.v[3] = 1. / m.w[3];
            let l = |a: usize, b: usize, d: usize| (((q[13 + d] - k * (c[a] * v[b] - c[b] * v[a])) * v0 + o * m.w[d] as f64) + g[6 + d]) as f32; let w = tab(&m.i, [l(1, 2, 0), l(2, 0, 1), l(0, 1, 2)]); for l in 0..3 { m.v[l] = v[l] as f32; m.w[l] = w[l]; }
        }
        for b in 1..NMOV { let m = self.mv[b]; if m.on != 0 && m.fixed == 0 && m.root as usize == b { let v = add(v3(m.v), mul(self.pull_at(v3(m.p)), dt)); let f = |v: [f32; 3], most: f32| { let e = dot(v, v); if e > most * most { mul(v, most / e.sqrt()) } else { v } }; let (v, w) = (f(v, crate::flow::FASTEST), f(mul(v3(m.w), 1. - 0.3 * dt), SPIN)); for l in 0..3 { self.mv[b].v[l] = v[l]; self.mv[b].w[l] = w[l]; } } }
        for b in 1..ICE0 { let m = self.mv[b]; let l = m.root as usize; if m.on != 0 && l != b { let o = self.mv[l]; let v = o.at(v3(m.p)); for a in 0..3 { self.mv[b].v[a] = v[a]; self.mv[b].w[a] = o.w[a]; } } }
    }
    /// Where a piece of ice meets walls, still solids, things and other pieces: up to four corners of each meeting.
    pub fn meet_ice(&mut self) {
        self.pairs.clear(); if self.nice == 0 { return; } let rp = self.rp; let top = [self.nx as f32 - 2., self.ny as f32 - 2., self.nz as f32 - 2.]; let (nx, sz) = (self.nx, self.sz);
        for i in 0..self.n {
            if self.pk[i] & 3 != ICE || self.pl[i] == 0 { continue; } let l = self.pl[i] as i32; let still = self.mv[l as usize].fixed != 0; let x = v3(self.px[i]); let c = self.cell(self.px[i]);
            if !still {
                for a in 0..3 {
                    if self.shut(2 * a) { let d = (x[a] - 2.) - rp; if d < 0.04 { let mut n = [0.; 3]; n[a] = 1.; self.see(l, 0, a as i32 * 2, add(x, mul(n, -rp)), n, d); } }
                    if self.shut(2 * a + 1) { let d = (top[a] - x[a]) - rp; if d < 0.04 { let mut n = [0.; 3]; n[a] = -1.; self.see(l, 0, a as i32 * 2 + 1, add(x, mul(n, -rp)), n, d); } }
                }
                if self.wn[c] & 1 != 0 { for j in 0..self.world.len() { let q = self.world[j]; let d = part_gap(&q, x) - rp; if d < 0.04 { let n = part_way(&q, x); self.see(l, 0, 8 + j as i32, add(x, mul(n, -rp)), n, d); } } }
            }
            for b in self.nm[c] { let b = b as usize; if b == 0 || self.mv[b].on == 0 || self.mv[b].root == l { continue; } let (g, j) = self.gap(b, x); let d = g - rp; if d < 0.04 { let n = self.way(b, x, j); self.see(l, b as i32, 0, add(x, mul(n, -rp)), n, d); } }
            let o = self.lc[c] as i32; if o != 0 && o < l { let f = |c: usize| if self.lc[c] as i32 == o { 1. } else { 0. }; let mut n = [f(c - 1) - f(c + 1), f(c - nx) - f(c + nx), f(c - sz) - f(c + sz)]; let mut q = len(n); if q == 0. { n = sub(v3(self.mv[l as usize].p), v3(self.mv[o as usize].p)); q = mx(len(n), 1e-3); } self.see(l, o, 0, x, mul(n, 1. / q), -0.15); }
        }
        for j in 0..self.pairs.len() {
            let p = self.pairs[j]; let l = len(v3(p.n)); if l < 1e-3 { continue; } let n = mul(v3(p.n), 1. / l); let (a, b) = (self.mv[p.a as usize], self.mv[p.b as usize]); let (e, mu) = if p.b == 0 { (a.e, a.mu) } else { (mn(a.e, b.e), (a.mu * b.mu).sqrt()) };
            for q in 0..4 { if (0..q).any(|r| len(sub(v3(p.x[r]), v3(p.x[q]))) < 0.5) { continue; } self.hit(p.a as usize, p.b as usize, v3(p.x[q]), n, p.n[3], e, mu); }
        }
    }
    /// One parcel's touch goes to its meeting: the ways out are added, and the four corners farthest out are kept.
    fn see(&mut self, a: i32, b: i32, k: i32, x: [f32; 3], n: [f32; 3], d: f32) {
        let mut j = 0; while j < self.pairs.len() { let p = &self.pairs[j]; if p.a == a && p.b == b && p.k == k { break; } j += 1; } if j == self.pairs.len() { if j >= QMAX { return; } self.pairs.push(Pair { n: [0., 0., 0., 9.], x: [[0., 0., 0., -1e9]; 4], a, b, k, pad: 0 }); }
        let p = &mut self.pairs[j]; for l in 0..3 { p.n[l] += n[l]; } p.n[3] = mn(p.n[3], d); let m = [n[0].abs(), n[1].abs(), n[2].abs()]; let (s, t) = if m[0] >= m[1] && m[0] >= m[2] { (x[1], x[2]) } else if m[1] >= m[2] { (x[0], x[2]) } else { (x[0], x[1]) };
        for (q, v) in [s + t, s - t, t - s, -s - t].into_iter().enumerate() { if v > p.x[q][3] { p.x[q] = [x[0], x[1], x[2], v]; } }
    }
    /// A name no piece has, or 0.
    pub fn free_label(&self) -> usize { for b in ICE0..NMOV { if self.mv[b].on == 0 && self.mv[b].np == 0 { return b; } } 0 }
    pub fn name(&mut self, from: usize, np: i32) -> usize { let b = self.free_label(); if b == 0 { return 0; } let w = self.mv[from].w; let mut m = MOVER0; m.on = 1; m.root = b as i32; m.np = np; m.shape = if from >= ICE0 { self.mv[from].shape } else { 0 }; m.e = self.sd[m.shape as usize].e; m.mu = self.sd[m.shape as usize].mu; if from >= ICE0 { m.anchor = self.mv[from].anchor; m.fixed = m.anchor; } if m.fixed == 0 { m.w = [w[0], w[1], w[2], 0.]; } self.mv[b] = m; b }
    /// Call 12. A hard blow breaks ice: chips fly from the spot, and the ice round it goes to the nearest of a few points,
    /// each the start of a new piece.
    pub fn crack(&mut self) {
        self.blows.clear(); if self.nice == 0 { return; } let both = self.law[law::BOTH] > 0.;
        for i in 0..self.hits.len() {
            let h = self.hits[i]; let v = -h.vn0;
            for (l, o) in [(h.a as usize, h.b as usize), (h.b as usize, h.a as usize)] { if l < ICE0 || (o >= ICE0 && !both) || self.blows.len() >= BMAX { continue; } let (m, k) = (&self.mv[l], &self.mv[o]); let d = &self.sd[m.shape as usize]; let strong = d.strong; if v < d.fast || m.np < TOUGH || m.fizz > 0. { continue; }
                let give = if m.fixed != 0 { 1. / ((m.np as f32 * self.v0) * d.w) } else { m.v[3] } + k.v[3]; let e = ((0.5 * v) * v) / give; if e <= strong || self.blows.iter().any(|b| b.l == l as i32) { continue; } self.blows.push(Blow { p: v3(h.c), e, l: l as i32, by: o as i32, r: 1.6 * mn((e / strong).sqrt().sqrt(), 3.), n: 0 }); }
        }
        for j in 0..self.blows.len() {
            let w = self.blows[j]; let l = w.l as usize; let most = 3 + (w.r * 1.5) as i32; let mut seeds = [[0f32; 4]; 12]; let mut k = 0;
            while (k as i32) < most { let b = self.name(l, 1); if b == 0 { break; } let g = [self.rnd() - 0.5, self.rnd() - 0.5, self.rnd() - 0.5]; let d = (w.r * (0.4 + 0.35 * k as f32)) / mx(len(g), 0.05); let p = add(w.p, mul(g, d)); seeds[k] = [p[0], p[1], p[2], b as f32]; self.mv[b].anchor = 0; self.mv[b].fixed = 0; self.mv[b].np = 0; self.mv[b].fizz = 0.4; k += 1; }
            self.blows[j].n = k as i32; self.mv[l].fizz = 0.4; let far = w.r * (0.8 + 0.4 * k as f32);
            for i in 0..self.n {
                if self.pk[i] & 3 != ICE || self.pl[i] as usize != l { continue; } let x = v3(self.px[i]); let d = sub(x, w.p); let q = len(d); if q > far { continue; } let mut to = l; let u = q / w.r; let mut kick = 6. / (1. + u * u);
                if u < 0.5 { to = 0; kick *= 3. * self.rnd(); } else { let mut g = 1e9f32; for s in &seeds[..k] { let t = len(sub(x, [s[0], s[1], s[2]])); if t < g { g = t; to = s[3] as usize; } } }
                self.pl[i] = to as u8; if to != l { self.mv[to].np += (to != 0) as i32; } let f = kick / mx(q, 0.3); let v = self.pv[i]; self.pv[i] = [v[0] + d[0] * f, v[1] + d[1] * f, v[2] + d[2] * f, v[3]];
            }
            for s in &seeds[..k] { let b = s[3] as usize; if self.mv[b].np == 0 { self.mv[b] = MOVER0; } }
        }
        if !self.blows.is_empty() { self.books.n_crack += self.blows.len() as i64; }
    }
    /// Call 16, on every sixth step. A piece that melted through comes apart, a cold spot joins the pieces it holds, cold
    /// slush at rest becomes a piece, bits too small are slush, and things freeze in or come free.
    pub fn part(&mut self) {
        if self.frame % 6 != 5 { return; } self.join_things(); let (nx, sz) = (self.nx, self.sz); let mut loose = 0;
        // a cold spot with a name of its own takes the pieces in its reach
        let mut into = [0u8; NMOV]; for b in 0..NMOV { into[b] = b as u8; }
        for t in self.tools { if t.q >= 0. || (t.label as usize) < ICE0 || self.mv[t.label as usize].on == 0 { continue; } for i in 0..self.n { if self.pk[i] & 3 != ICE || self.pl[i] == 0 { continue; } let d = sub(v3(self.px[i]), t.p); if dot(d, d) < t.r * t.r { into[self.pl[i] as usize] = t.label as u8; } } }
        for b in ICE0..NMOV { let t = into[b] as usize; if t != b { let m = self.mv[b]; if m.anchor != 0 { self.mv[t].anchor = 1; self.mv[t].fixed = 1; } self.mv[b] = MOVER0; for o in 1..ICE0 { if self.mv[o].root as usize == b { self.mv[o].root = t as i32; } } } }
        self.lc.fill(0); self.ln.fill(0); self.un.fill(0);
        for i in 0..self.n { if self.pk[i] & 3 != ICE { continue; } let b = self.cell(self.px[i]); if self.pl[i] == 0 { let v = v3(self.pv[i]); if self.ph[i] < -(self.sd[(self.pk[i] >> 2) as usize].lm / 10) * 9 && dot(v, v) < 100. { self.un[b] += 1; loose += 1; } continue; } let l = into[self.pl[i] as usize]; self.pl[i] = l; self.vote(b, l); }
        if self.nice == 0 && loose == 0 { return; }
        for c in 0..self.nc { if self.lc[c] == 0 && self.un[c] * 4 >= self.ppc * 3 { self.lc[c] = 255; } self.un[c] = 0; if self.lc[c] == 0 { continue; } self.up[c] = c as i32; for d in [1, nx, sz, nx + 1, nx - 1, sz + 1, sz - 1, sz + nx, sz - nx] { if c >= d && self.lc[c - d] == self.lc[c] { let (a, b) = (self.head(c), self.head(c - d)); if a < b { self.up[b] = a as i32; } else { self.up[a] = b as i32; } } } }
        for i in 0..self.n { if self.pk[i] & 3 != ICE { continue; } let b = self.cell(self.px[i]); let l = self.lc[b]; if l != 0 && (l == self.pl[i] || (l == 255 && self.pl[i] == 0)) { let r = self.head(b); self.un[r] += 1; } }
        // the largest part keeps the name, the others get one if they are large enough
        let mut keep = [(0i32, 0i32); NMOV]; for c in 0..self.nc { let l = self.lc[c] as usize; if l != 0 && l != 255 && self.up[c] == c as i32 && self.un[c] > keep[l].1 { keep[l] = (c as i32, self.un[c]); } }
        for c in 0..self.nc { let l = self.lc[c] as usize; if l == 0 || self.up[c] != c as i32 { continue; } let k = self.un[c]; self.un[c] = if l == 255 { if k >= SMALL * 3 { self.name(0, k) as i32 } else { 0 } } else if k < SMALL { 0 } else if keep[l].0 == c as i32 { l as i32 } else { self.name(l, k) as i32 }; }
        let mut foot = [0i32; NMOV]; for i in 0..self.n { if self.pk[i] & 3 != ICE { continue; } let b = self.cell(self.px[i]); let l = self.lc[b]; let own = self.pl[i]; if l != 0 && (l == own || (l == 255 && own == 0)) { let r = self.head(b); self.pl[i] = self.un[r] as u8; } else if own != 0 && keep[own as usize].1 < SMALL { self.pl[i] = 0; } if self.px[i][2] < 2.8 { foot[self.pl[i] as usize] += 1; } }
        // a piece stays fast to the floor while enough of it stands there
        for b in ICE0..NMOV { let m = &mut self.mv[b]; if m.anchor != 0 { m.anchor = (foot[b] >= SMALL) as i32; m.fixed = m.anchor; } }
        self.lc.fill(0); self.ln.fill(0); for i in 0..self.n { if self.pk[i] & 3 == ICE && self.pl[i] != 0 { let b = self.cell(self.px[i]); if self.live(b) { let l = self.pl[i]; self.vote(b, l); } } }
    }
    /// The majority vote of Boyer and Moore: the piece that most of a cell's parcels belong to.
    #[inline(always)] pub fn vote(&mut self, b: usize, l: u8) { if self.ln[b] == 0 { self.lc[b] = l; self.ln[b] = 1; } else if self.lc[b] == l { if self.ln[b] < 255 { self.ln[b] += 1; } } else { self.ln[b] -= 1; } }
    fn head(&mut self, mut c: usize) -> usize { while self.up[c] as usize != c { self.up[c] = self.up[self.up[c] as usize]; c = self.up[c] as usize; } c }
    /// A cold thing with 0.35 of its skin in ice is held by it. With under 0.05, or warm, it comes free.
    fn join_things(&mut self) {
        for b in 1..ICE0 { let m = self.mv[b]; if m.on == 0 || m.fixed != 0 { continue; } let ice = m.u[0] as f32; let l = m.u[2] as usize; let cold = m.cap <= 0. || Splash::thing_temp(&m) < self.law[law::TM] + if m.root as usize == b { 0. } else { 3. }; let held = m.root as usize != b;
            let to = if cold && l >= ICE0 && self.mv[l].on != 0 && ice >= m.s[0] * if held { 0.05 } else { 0.35 } { l } else { b }; self.mv[b].root = to as i32; }
    }
    /// Call 17. The end of a step; on every 32nd the parcels are put in the order of their cells.
    pub fn tidy(&mut self, dt: f32) {
        self.t += dt as f64; self.frame += 1; if self.frame & 31 != 0 { return; } self.un.fill(0); let n = self.n;
        for i in 0..n { let c = self.cell(self.px[i]); self.un[c] += 1; } let mut s = 0; for c in 0..self.nc { let k = self.un[c]; self.un[c] = s; s += k; }
        let (px, pv, ph, pt, pk, pl) = (self.px.clone(), self.pv.clone(), self.ph.clone(), self.pt.clone(), self.pk.clone(), self.pl.clone());
        for i in 0..n { let c = self.cell(px[i]); let k = self.un[c] as usize; self.un[c] += 1; self.px[k] = px[i]; self.pv[k] = pv[i]; self.ph[k] = ph[i]; self.pt[k] = pt[i]; self.pk[k] = pk[i]; self.pl[k] = pl[i]; }
    }
}
