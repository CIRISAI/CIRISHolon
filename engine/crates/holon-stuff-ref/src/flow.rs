//! The water: parcels to the grid, the pressure that keeps its volume, the grid to the parcels.
use crate::state::*;

/// Where a parcel sits between faces (`e`, `i`) and between middles (`f`, `h`).
#[derive(Clone, Copy)]
pub struct Seat { pub e: [f32; 3], pub f: [f32; 3], pub i: [usize; 3], pub h: [usize; 3] }
#[inline(always)]
pub fn seat(x: f32, y: f32, z: f32) -> Seat {
    let one = |x: f32| { let i = x.floor(); let y = x - 0.5; let h = y.floor(); (x - i, y - h, i as i32 as usize, h as i32 as usize) };
    let (a, b, c) = (one(x), one(y), one(z)); Seat { e: [a.0, b.0, c.0], f: [a.1, b.1, c.1], i: [a.2, b.2, c.2], h: [a.3, b.3, c.3] }
}
/// The four rows of a face's eight neighbours: their weights and their first cells.
#[inline(always)] pub fn four(c: usize, ty: f32, tz: f32, nx: usize, sz: usize) -> ([f32; 4], [usize; 4]) { ([(1. - ty) * (1. - tz), ty * (1. - tz), (1. - ty) * tz, ty * tz], [c, c + nx, c + sz, c + nx + sz]) }
#[inline(always)] fn lay2(g: &mut [[f32; 2]], c: usize, tx: f32, ty: f32, tz: f32, u: f32, nx: usize, sz: usize) { let a = [(1. - tx) * u, 1. - tx, tx * u, tx]; let (w, cs) = four(c, ty, tz, nx, sz); for r in 0..4 { let c = cs[r]; g[c][0] += a[0] * w[r]; g[c][1] += a[1] * w[r]; g[c + 1][0] += a[2] * w[r]; g[c + 1][1] += a[3] * w[r]; } }
#[inline(always)] fn lay1(g: &mut [f32], c: usize, tx: f32, ty: f32, tz: f32, v0: f32, nx: usize, sz: usize) { let a = [(1. - tx) * v0, tx * v0]; let (w, cs) = four(c, ty, tz, nx, sz); for r in 0..4 { let c = cs[r]; g[c] += a[0] * w[r]; g[c + 1] += a[1] * w[r]; } }
#[inline(always)] fn get2(g: &[[f32; 2]], c: usize, tx: f32, ty: f32, tz: f32, nx: usize, sz: usize) -> [f32; 2] { let (w, cs) = four(c, ty, tz, nx, sz); let mut a = [0f32; 4]; for r in 0..4 { let c = cs[r]; a[0] += g[c][0] * w[r]; a[1] += g[c][1] * w[r]; a[2] += g[c + 1][0] * w[r]; a[3] += g[c + 1][1] * w[r]; } [a[0] * (1. - tx) + a[2] * tx, a[1] * (1. - tx) + a[3] * tx] }
#[inline(always)] fn get1(g: &[f32], c: usize, tx: f32, ty: f32, tz: f32, nx: usize, sz: usize) -> f32 { let (w, cs) = four(c, ty, tz, nx, sz); let mut a = [0f32; 2]; for r in 0..4 { let c = cs[r]; a[0] += g[c] * w[r]; a[1] += g[c + 1] * w[r]; } a[0] * (1. - tx) + a[1] * tx }

/// No parcel or thing goes faster than this, in cells a second.
pub const FASTEST: f32 = 300.;

impl Splash {
    #[inline(always)] pub fn cell(&self, x: [f32; 4]) -> usize { x[0] as i32 as usize + self.nx * x[1] as i32 as usize + self.sz * x[2] as i32 as usize }
    /// Call 3. The parcels lay their speeds on the faces and their volume and mass on the middles; ice lays its share.
    pub fn splat(&mut self) {
        let (nx, ny, nz, sz) = (self.nx, self.ny, self.nz, self.sz);
        for q in 0..self.rows.len() { for c in self.span(q) { self.fu[c] = [0.; 2]; self.fv[c] = [0.; 2]; self.fw[c] = [0.; 2]; self.cc[c] = [0.; 4]; self.iu[c] = 0.; self.iv[c] = 0.; self.iw[c] = 0.; self.lc[c] = 0; self.ln[c] = 0; self.nm[c] = [0; 2]; } }
        self.rl.fill(255); self.rr.fill(0); let v0 = self.v0; let (swell, icw, hb) = (self.law[law::SWELL], self.icw, self.hb);
        for i in 0..self.n {
            let [x, y, z, a] = self.px[i]; let s = seat(x, y, z); let hard = self.pk[i] & 3 == ICE && self.pl[i] != 0; let row = s.h[1] + ny * s.h[2]; let (l, r) = (s.h[0] as u8, s.h[0] as u8 + 2); for w in [row, row + 1, row + ny, row + ny + 1] { self.rl[w] = self.rl[w].min(l); self.rr[w] = self.rr[w].max(r); }
            let (cu, cv, cw, c) = (s.i[0] + nx * s.h[1] + sz * s.h[2], s.h[0] + nx * s.i[1] + sz * s.h[2], s.h[0] + nx * s.h[1] + sz * s.i[2], s.h[0] + nx * s.h[1] + sz * s.h[2]); let (e, f) = (s.e, s.f); let q;
            if self.pk[i] & 3 == STEAM { if a <= 0. { continue; } q = [v0 * a, (v0 * 0.02) * self.sd[(self.pk[i] >> 2) as usize].w, 0., 0.]; }
            else if hard {
                lay1(&mut self.iu, cu, e[0], f[1], f[2], v0, nx, sz); lay1(&mut self.iv, cv, f[0], e[1], f[2], v0, nx, sz); lay1(&mut self.iw, cw, f[0], f[1], e[2], v0, nx, sz); q = [0., 0., 0., v0];
                // the piece that most of a cell's parcels belong to, by the majority vote of Boyer and Moore
                let b = s.i[0] + nx * s.i[1] + sz * s.i[2]; let l = self.pl[i]; if self.ln[b] == 0 { self.lc[b] = l; self.ln[b] = 1; } else if self.lc[b] == l { if self.ln[b] < 255 { self.ln[b] += 1; } } else { self.ln[b] -= 1; }
            } else {
                let v = self.pv[i]; lay2(&mut self.fu, cu, e[0], f[1], f[2], v[0], nx, sz); lay2(&mut self.fv, cv, f[0], e[1], f[2], v[1], nx, sz); lay2(&mut self.fw, cw, f[0], f[1], e[2], v[2], nx, sz);
                let k = self.ph[i].max(0).min(hb) as f32 * icw - 4.; let d = &self.sd[(self.pk[i] >> 2) as usize]; q = [v0 * if self.pk[i] & 3 == ICE { d.vol } else if self.pk[i] == WATER { (1. + a) + (swell * k) * k } else { 1. + a }, v0 * d.w, 0., 0.];
            }
            let (wx, wy, wz) = ([1. - f[0], f[0]], [1. - f[1], f[1]], [1. - f[2], f[2]]);
            for kk in 0..2 { for jj in 0..2 { let wyz = wy[jj] * wz[kk]; for ii in 0..2 { let w = wx[ii] * wyz; let b = &mut self.cc[c + ii + nx * jj + sz * kk]; for m in 0..4 { b[m] += q[m] * w; } } } }
        }
        // the stretches at work: two cells round every parcel; and those of the step before, which are cleaned once more
        self.ul.copy_from_slice(&self.al); self.ur.copy_from_slice(&self.ar); self.rows.clear(); let nx8 = nx as i32;
        for k in 0..nz { for j in 0..ny { let (mut l, mut r) = (255u8, 0u8); for b in k.max(2) - 2..(k + 3).min(nz) { for a in j.max(2) - 2..(j + 3).min(ny) { l = l.min(self.rl[a + ny * b]); r = r.max(self.rr[a + ny * b]); } }
            let row = j + ny * k; if r > 0 && k > 0 && k < nz - 1 && j > 0 && j < ny - 1 { l = ((l as i32 - 2).max(0) & !3) as u8; r = (((r as i32 + 5) & !3).min(nx8)) as u8; } else { l = 255; r = 0; } self.al[row] = l; self.ar[row] = r;
            let (l, r) = (l.min(self.ul[row]), r.max(self.ur[row])); self.ul[row] = l; self.ur[row] = r; if r > 0 { let a = nx * row; self.rows.push([(a + l as usize) as u32, (a + r as usize) as u32]); } } }
    }
    #[inline(always)] fn span(&self, q: usize) -> std::ops::Range<usize> { let [a, b] = self.rows[q]; a as usize..b as usize }
    /// Whether a cell is in a stretch at work.
    #[inline(always)] pub fn live(&self, c: usize) -> bool { let r = c / self.nx; let x = c - r * self.nx; x >= self.ul[r] as usize && x < self.ur[r] as usize }
    /// Call 4. The solid shares of the faces and the open shares of the middles: the still world, the things, the ice.
    pub fn solids(&mut self) {
        let (nx, ny, nz, sz) = (self.nx, self.ny, self.nz, self.sz); let st = [1, nx, sz];
        for q in 0..self.rows.len() { for c in self.span(q) { self.su[c] = self.wu[c]; self.sv[c] = self.wv[c]; self.sw[c] = self.ww[c]; self.cc[c][2] = 1. - self.wc[c]; } }
        self.jv.clear(); self.ji.clear();
        for b in 1..ICE0 {
            if self.mv[b].on == 0 { continue; } let m = self.mv[b]; let e = m.p[3] + 1.6; let lo = |p: f32| mx((p - e).floor(), 1.) as i32 as usize; let hi = |p: f32, n: usize| (mx((p + e).ceil(), 1.) as i32 as usize).min(n - 1); let root = self.mv[m.root as usize].p; let mut all = 0f32;
            for k in lo(m.p[2])..hi(m.p[2], nz) { for j in lo(m.p[1])..hi(m.p[1], ny) { let row = j + ny * k; let (l, r) = (self.ul[row] as usize, self.ur[row] as usize); for i in lo(m.p[0])..hi(m.p[0], nx) {
                let c = i + nx * row; let live = i >= l && i < r; let o = [i as f32, j as f32, k as f32]; let d = self.gap(b, [o[0] + 0.5, o[1] + 0.5, o[2] + 0.5]).0 - m.s[2]; if d > 2. { continue; }
                if live { if self.nm[c][0] == 0 { self.nm[c][0] = b as u8; } else { self.nm[c][1] = b as u8; } self.cc[c][2] *= 1. - tent(d); } if d > 1.1 || d < -1.6 { continue; }
                for a in 0..3 { let mut x = [o[0] + 0.5, o[1] + 0.5, o[2] + 0.5]; x[a] = o[a]; let s = cl(0.5 - (self.gap(b, x).0 - m.s[2]), 0., 1.); if s <= 0. { continue; } all += s; if !live { continue; }
                    let g = match a { 0 => &mut self.su[c], 1 => &mut self.sv[c], _ => &mut self.sw[c] }; let s = mn(s, 1. - *g); if s <= 0. { continue; } *g += s; self.cover(c, c - st[a], a, m.root as usize, sub(x, v3(root)), s, b); }
            } } }
            self.mv[b].wet = all;
        }
        if self.nice == 0 { return; }
        for q in 0..self.rows.len() { let r = self.rows[q][0] as usize / nx; let (j, k) = (r % ny, r / ny); for c in self.span(q) { let i = c - nx * r; let v = mn(self.cc[c][3], 1.); if v > 0. { self.cc[c][2] *= 1. - v; }
            for a in 0..3 { let t = match a { 0 => self.iu[c], 1 => self.iv[c], _ => self.iw[c] }; if t <= 0.02 { continue; } let d = c - st[a]; let (l, m) = (self.lc[c], self.lc[d]); let (nl, nm) = (self.ln[c], self.ln[d]); let l = if nl >= nm { l } else { m }; if l == 0 { continue; }
                let g = match a { 0 => &mut self.su[c], 1 => &mut self.sv[c], _ => &mut self.sw[c] }; let s = mn(t, 1. - *g); if s <= 0. { continue; } *g += s; let mut x = [i as f32 + 0.5, j as f32 + 0.5, k as f32 + 0.5]; x[a] -= 0.5; let p = v3(self.mv[l as usize].p); self.cover(c, d, a, l as usize, sub(x, p), s, 0); } } }
    }
    /// One covered face: cell above, cell below, axis, mover, arm from the mover's middle, share, and the thing itself.
    #[inline(always)]
    fn cover(&mut self, c: usize, d: usize, a: usize, b: usize, q: [f32; 3], s: f32, own: usize) {
        if self.jv.len() >= JMAX { return; } let v = match a { 0 => [1., 0., 0., s, 0., q[2], -q[1], 0.], 1 => [0., 1., 0., s, -q[2], 0., q[0], 0.], _ => [0., 0., 1., s, q[1], -q[0], 0., 0.] };
        self.jv.push(v); self.ji.push([c as u32, d as u32, b as u32, a as u32 | (own as u32) << 8]);
    }
    /// Call 5. Which cells hold water (1), which are solid (2), and the table of the pressure. A cell a tenth open or more
    /// that holds more than half again its room is under water: a nook that only cut cells touch would else draw water in for
    /// good and never push it back. Where a side across x is open, a row's first and last cell have the ends of the rows beside
    /// them as neighbours.
    pub fn mark(&mut self) {
        let (nx, sz) = (self.nx, self.sz); let st = [1, nx, sz]; let n = self.rows.len();
        for q in 0..n { for c in self.span(q) { let [v, _, o, _] = self.cc[c]; self.ty[c] = if self.wn[c] & 2 != 0 || o < 0.1 { 2 } else if (o >= 0.5 && v >= 0.5 * o) || v > 1.5 * o { 1 } else { 0 }; } }
        // a cell that a solid cuts, with water beside it and no open air, is under water
        for q in 0..n { for c in self.span(q) { if self.ty[c] != 0 || self.cc[c][2] > 0.8 { continue; } let (mut air, mut wat) = (0, 0); for d in [c - 1, c + 1, c - nx, c + nx, c - sz, c + sz] { let t = self.ty[d]; if t == 1 { wat += 1; } else if t != 2 && self.cc[d][2] > 0.5 { air += 1; } } if air == 0 && wat > 0 { self.ty[c] = 3; } } }
        self.blocks.clear(); self.cells = 0;
        for q in 0..n { for b in self.span(q).step_by(4) { let mut any = 0; for c in b..b + 4 { if self.ty[c] == 3 { self.ty[c] = 1; } if self.ty[c] == 1 { any += 1; } else { self.p[c] = 0.; } } if any > 0 { self.blocks.push(b as u32); self.cells += any; } } }
        // faces: the open share, the give of the water at it (one over its density and the distance to the surface)
        let dens = |c: [f32; 4]| if c[0] > 1e-4 { c[1] / c[0] } else { 1. }; let full = |c: [f32; 4]| c[0] / mx(c[2], 0.1) - 0.5;
        for q in 0..n { for c in self.span(q) { for a in 0..3 { let d = c - st[a]; let (h, t) = (self.ty[c], self.ty[d]); let g = match a { 0 => &mut self.su[c], 1 => &mut self.sv[c], _ => &mut self.sw[c] }; let o = if h == 2 || t == 2 { 0. } else { mx(1. - *g, 0.) }; *g = o; let (mut k, mut co) = (0., 0.);
            if o > 0. && (h == 1 || t == 1) {
                if h == 1 && t == 1 { k = 2. / (dens(self.cc[c]) + dens(self.cc[d])); co = k * o; }
                else { let (w, v) = if h == 1 { (self.cc[c], self.cc[d]) } else { (self.cc[d], self.cc[c]) }; let (fw, fv) = (mx(full(w), 0.), mn(full(v), 0.)); let u = fw - fv; let th = if u > 1e-6 { fw / u } else { 1. }; k = 1. / (dens(w) * cl(th, 0.15, 1.)); }
            }
            match a { 0 => { self.kx[c] = k; self.ax[c] = co; } 1 => { self.ky[c] = k; self.ay[c] = co; } _ => { self.kz[c] = k; self.az[c] = co; } } } } }
        for q in 0..n { for c in self.span(q) { let g = if self.ty[c] == 1 { ((((self.su[c] * self.kx[c] + self.su[c + 1] * self.kx[c + 1]) + self.sv[c] * self.ky[c]) + self.sv[c + nx] * self.ky[c + nx]) + self.sw[c] * self.kz[c]) + self.sw[c + sz] * self.kz[c + sz] } else { 0. }; self.dg[c] = g; self.di[c] = g; } }
        // covered faces beside water stay; against a full solid the thing takes the face whole
        let mut wet = [0f32; NMOV]; let mut m = 0;
        for j in 0..self.jv.len() {
            let [c, d, b, w] = self.ji[j]; let a = (w & 3) as usize; let own = (w >> 8) as usize; let (h, t) = (self.ty[c as usize], self.ty[d as usize]); if h != 1 && t != 1 { continue; } let v = self.jv[j]; if own != 0 { wet[own] += v[3]; }
            let mut s = v[3]; if h == 2 || t == 2 { s = 1.; } let whole = s >= 0.999; if own == 0 { s *= self.sd[self.mv[b as usize].shape as usize].vol; } let (c, d) = (if h == 1 { c } else { 0 }, if t == 1 { d } else { 0 });
            let v = [v[0] * s, v[1] * s, v[2] * s, 0., v[4] * s, v[5] * s, v[6] * s, 0.]; self.jv[m] = v; self.ji[m] = [c, d, b, a as u32 | (whole as u32) << 2]; m += 1;
            let mo = &self.mv[b as usize]; let t = [v[4], v[5], v[6]]; let g = dot([v[0], v[1], v[2]], [v[0], v[1], v[2]]) * mo.v[3] + dot(t, tab(&mo.i, t)); self.di[c as usize] += g; self.di[d as usize] += g;
        }
        self.jv.truncate(m); self.ji.truncate(m); self.di[0] = 0.; for b in 1..ICE0 { let m = &mut self.mv[b]; if m.on != 0 { m.wet = if m.wet > 0. { wet[b] / m.wet } else { 0. }; } }
        for q in 0..self.blocks.len() { let b = self.blocks[q] as usize; for c in b..b + 4 { let g = self.di[c]; self.di[c] = if g > 1e-6 { 1. / g } else { 0. }; } }
    }
    /// q = the table times s, with the give of the things and the ice.
    fn times(&mut self, movers: bool) {
        let (nx, sz) = (self.nx, self.sz);
        for t in 0..self.blocks.len() { let b = self.blocks[t] as usize; for c in b..b + 4 { let s = &self.s; self.q[c] = (((((self.dg[c] * s[c] - self.ax[c] * s[c - 1]) - self.ax[c + 1] * s[c + 1]) - self.ay[c] * s[c - nx]) - self.ay[c + nx] * s[c + nx]) - self.az[c] * s[c - sz]) - self.az[c + sz] * s[c + sz]; } }
        if !movers || self.jv.is_empty() { return; }
        for m in self.mv.iter_mut() { m.f = [0.; 4]; m.t = [0.; 4]; }
        for j in 0..self.jv.len() { let [c, d, b, _] = self.ji[j]; let v = self.jv[j]; let g = self.s[d as usize] - self.s[c as usize]; let m = &mut self.mv[b as usize]; for l in 0..4 { m.f[l] += v[l] * g; m.t[l] += v[4 + l] * g; } }
        for m in self.mv.iter_mut() { let t = tab(&m.i, v3(m.t)); let k = m.v[3]; for l in 0..4 { m.f[l] *= k; } m.t = [t[0], t[1], t[2], 0.]; }
        for j in 0..self.jv.len() { let [c, d, b, _] = self.ji[j]; let v = self.jv[j]; let m = &self.mv[b as usize]; let g = through(&v, m.f, m.t); self.q[d as usize] += g; self.q[c as usize] -= g; }
        self.q[0] = 0.;
    }
    fn dot4(&self, a: &[f32], b: &[f32]) -> f32 { let mut s = [0f32; 4]; for &k in &self.blocks { let k = k as usize; for i in 0..4 { s[i] += a[k + i] * b[k + i]; } } (s[0] + s[1]) + (s[2] + s[3]) }
    /// Conjugate gradients (Hestenes and Stiefel) with the diagonal taken out. The right side is in `r`, the answer goes to `p`.
    /// It stops where the table gives `s` less than a tenth over `max` squared of what the diagonal alone would give: so many
    /// rounds cannot settle so soft a direction, and in water shut in on all sides the step along it has no end. `sd` is the
    /// diagonal's share of `s` by its own rule: that of `z`, and `g` squared of the last one's.
    fn solve(&mut self, max: i32, tol: f32, movers: bool, warm: bool) -> i32 {
        for t in 0..self.blocks.len() { let b = self.blocks[t] as usize; for c in b..b + 4 { self.s[c] = if warm { self.p[c] } else { 0. }; if !warm { self.p[c] = 0.; } } }
        if warm { self.times(movers); for t in 0..self.blocks.len() { let b = self.blocks[t] as usize; for c in b..b + 4 { self.r[c] -= self.q[c]; } } }
        for t in 0..self.blocks.len() { let b = self.blocks[t] as usize; for c in b..b + 4 { let z = self.r[c] * self.di[c]; self.z[c] = z; self.s[c] = z; } }
        let mut rz = self.dot4(&self.r, &self.z); let mut sd = rz; let lim = (tol * tol) * self.cells as f32; let least = 0.1 / (max * max) as f32; let mut it = 0;
        while it < max { let rr = self.dot4(&self.r, &self.r); self.res = rr; if rr <= lim || !(rz > 0.) { break; }
            self.times(movers); let sq = self.dot4(&self.s, &self.q); if !(sq > least * sd) { break; } let a = rz / sq;
            for t in 0..self.blocks.len() { let b = self.blocks[t] as usize; for c in b..b + 4 { self.p[c] += a * self.s[c]; self.r[c] -= a * self.q[c]; self.z[c] = self.r[c] * self.di[c]; } }
            let r2 = self.dot4(&self.r, &self.z); let g = r2 / rz; rz = r2; sd = r2 + (g * g) * sd; for t in 0..self.blocks.len() { let b = self.blocks[t] as usize; for c in b..b + 4 { self.s[c] = self.z[c] + g * self.s[c]; } } it += 1; }
        for t in 0..self.blocks.len() { let b = self.blocks[t] as usize; for c in b..b + 4 { self.s[c] = 0.; } }
        it
    }
    /// Call 6. The pull, then the pressure: the water keeps its volume, and pushes the things and the ice as it is pushed.
    pub fn press(&mut self, dt: f32) {
        let (nx, sz) = (self.nx, self.sz); let st = [1, nx, sz]; let n = self.rows.len();
        for q in 0..n { for c in self.span(q) { for a in 0..3 { let (g, k, o) = match a { 0 => (&mut self.fu[c], self.gu[c], self.su[c]), 1 => (&mut self.fv[c], self.gv[c], self.sv[c]), _ => (&mut self.fw[c], self.gw[c], self.sw[c]) }; let w = g[1]; if w > 1e-5 { let d = k * dt; *g = [g[0] / w + d, d]; self.ma[a][c] = if o > 0. { 1. } else { 0. }; } else { *g = [0.; 2]; self.ma[a][c] = 0.; } } } }
        for t in 0..self.blocks.len() { let b = self.blocks[t] as usize; for c in b..b + 4 { self.r[c] = if self.ty[c] == 1 { ((((self.su[c] * self.fu[c][0] - self.su[c + 1] * self.fu[c + 1][0]) + self.sv[c] * self.fv[c][0]) - self.sv[c + nx] * self.fv[c + nx][0]) + self.sw[c] * self.fw[c][0]) - self.sw[c + sz] * self.fw[c + sz][0] } else { 0. }; } }
        for j in 0..self.jv.len() { let [c, d, b, _] = self.ji[j]; let m = &self.mv[b as usize]; let g = through(&self.jv[j], m.v, m.w); self.r[d as usize] -= g; self.r[c as usize] += g; }
        self.r[0] = 0.;
        self.it = self.solve(self.law[law::ITERS] as i32, self.law[law::TOL], true, true);
        for m in self.mv.iter_mut() { m.f = [0.; 4]; m.t = [0.; 4]; }
        for j in 0..self.jv.len() { let [c, d, b, _] = self.ji[j]; let v = self.jv[j]; let g = self.p[d as usize] - self.p[c as usize]; let m = &mut self.mv[b as usize]; for l in 0..4 { m.f[l] += v[l] * g; m.t[l] += v[4 + l] * g; } }
        for m in self.mv.iter_mut() { if m.on == 0 || m.fixed != 0 { continue; } let t = tab(&m.i, v3(m.t)); let k = m.v[3]; for l in 0..3 { m.v[l] += m.f[l] * k; m.w[l] += t[l]; } }
        for q in 0..n { for c in self.span(q) { for a in 0..3 { let d = c - st[a]; let near = self.ty[c] == 1 || self.ty[d] == 1; self.mb[a][c] = if near { 1. } else { 0. }; if !near { continue; } let (g, k) = match a { 0 => (&mut self.fu[c], self.kx[c]), 1 => (&mut self.fv[c], self.ky[c]), _ => (&mut self.fw[c], self.kz[c]) };
            if k > 0. { let e = k * (self.p[d] - self.p[c]); g[0] += e; g[1] += e; } else { g[1] -= g[0]; g[0] = 0.; } } } }
        // a face that a mover covers whole goes with it
        for j in 0..self.jv.len() { let [c, d, b, w] = self.ji[j]; if w & 4 == 0 { continue; } let a = (w & 3) as usize; let c = if c != 0 { c as usize } else { d as usize + st[a] }; let m = &self.mv[b as usize]; let q = sub(face_mid(c, a, nx, self.ny, sz), v3(m.p)); let u = m.v[a] + cross(v3(m.w), q)[a]; let g = match a { 0 => &mut self.fu[c], 1 => &mut self.fv[c], _ => &mut self.fw[c] }; let o = g[0] - g[1]; *g = [u, u - o]; }
    }
    /// Call 7. Parcels too close are moved apart and gaps closed, by a pressure of their own that gives no speed.
    pub fn volume(&mut self) {
        let (nx, sz) = (self.nx, self.sz); let st = [1, nx, sz]; let gain = self.law[law::VGAIN]; std::mem::swap(&mut self.p, &mut self.e);
        for t in 0..self.blocks.len() { let b = self.blocks[t] as usize; for c in b..b + 4 { self.r[c] = if self.ty[c] == 1 { let e = self.cc[c][0] - self.cc[c][2]; let deep = [c - 1, c + 1, c - nx, c + nx, c - sz, c + sz].iter().all(|&d| self.ty[d] != 0); gain * cl(e, if deep { -0.5 } else { 0. }, 0.5) } else { 0. }; } }
        let res = self.res; self.itv = self.solve(self.law[law::VITERS] as i32, 0.002, false, false); self.res = res;
        for q in 0..self.rows.len() { for c in self.span(q) { for a in 0..3 { let k = match a { 0 => self.kx[c], 1 => self.ky[c], _ => self.kz[c] }; self.du[a][c] = if k > 0. { cl(k * (self.e_or(c - st[a]) - self.e_or(c)), -0.25, 0.25) } else { 0. }; } } }
        for t in 0..self.blocks.len() { let b = self.blocks[t] as usize; for c in b..b + 4 { self.p[c] = 0.; } }
        std::mem::swap(&mut self.p, &mut self.e);
    }
    #[inline(always)] fn e_or(&self, c: usize) -> f32 { self.p[c] }
    /// Call 8. Speeds reach two cells out of the water, into the air and the walls, for the parcels at its edge.
    pub fn reach(&mut self, dt: f32) {
        let (nx, sz) = (self.nx, self.sz); let idt = 1. / dt; let rows = &self.rows;
        for a in 0..3 {
            let g = match a { 0 => &mut self.fu, 1 => &mut self.fv, _ => &mut self.fw }; let (ma, mb, mc, du) = (&self.ma[a], &self.mb[a], &mut self.mc[a], &mut self.du[a]);
            for round in 0..2 { for &[x, y] in rows { for c in x as usize..y as usize {
                let m: &[f32] = if round == 0 { mb } else { mc }; if m[c] != 0. { if round == 0 { mc[c] = 1.; } continue; } let nb = [c - 1, c + 1, c - nx, c + nx, c - sz, c + sz];
                let sum = |f: &dyn Fn(usize) -> f32| ((((f(nb[0]) + f(nb[1])) + f(nb[2])) + f(nb[3])) + f(nb[4])) + f(nb[5]); let s = sum(&|d| m[d]);
                if s > 0. { let k = 1. / s; let v = [sum(&|d| m[d] * g[d][0]) * k, sum(&|d| m[d] * g[d][1]) * k]; let e = sum(&|d| m[d] * du[d]) * k; g[c] = v; du[c] = e; if round == 0 { mc[c] = 1.; } } else if round == 0 { mc[c] = ma[c]; }
            } } }
            let vu = &mut self.vu[a]; for &[x, y] in rows { for c in x as usize..y as usize { vu[c] = g[c][0] + idt * du[c]; } }
        }
    }
    /// Call 10. The parcels take the change of speed and go with the water; a parcel alone flies. Solids turn them back.
    pub fn carry(&mut self, dt: f32) {
        use law::*; let (nx, sz) = (self.nx, self.sz); let (flip, froth, stir, calm, spray) = (self.law[FLIP], self.law[FROTH], self.law[STIR], self.law[CALM], self.law[SPRAY]); let hi = [nx as f32 - 2.01, self.ny as f32 - 2.01, self.nz as f32 - 2.01]; let mut vmax = 0f32; let hdt = 0.5 * dt;
        for i in 0..self.n {
            if self.pk[i] & 3 == STEAM || (self.pk[i] & 3 == ICE && self.pl[i] != 0) { continue; } let [x, y, z, mut a] = self.px[i]; let pv = self.pv[i]; let mut v = [pv[0], pv[1], pv[2]]; let s = seat(x, y, z); let (e, f) = (s.e, s.f); let c = s.h[0] + nx * s.h[1] + sz * s.h[2];
            let mut m = [0f32; 4]; { let (wx, wy, wz) = ([1. - f[0], f[0]], [1. - f[1], f[1]], [1. - f[2], f[2]]); for kk in 0..2 { for jj in 0..2 { let wyz = wy[jj] * wz[kk]; for ii in 0..2 { let w = wx[ii] * wyz; let b = self.cc[c + ii + nx * jj + sz * kk]; for l in 0..4 { m[l] += b[l] * w; } } } } }
            let nd = m[0] / mx(m[2], 0.05); let mut q; let mut hold = false;
            if nd < spray { v = add(v, mul(self.pull_at([x, y, z]), dt)); q = add([x, y, z], mul(v, dt)); }
            else {
                let (gu, gv, gw) = (get2(&self.fu, s.i[0] + nx * s.h[1] + sz * s.h[2], e[0], f[1], f[2], nx, sz), get2(&self.fv, s.h[0] + nx * s.i[1] + sz * s.h[2], f[0], e[1], f[2], nx, sz), get2(&self.fw, s.h[0] + nx * s.h[1] + sz * s.i[2], f[0], f[1], e[2], nx, sz));
                let pic = [gu[0], gv[0], gw[0]]; let own = add(v, [gu[1], gv[1], gw[1]]); let d = sub(own, pic); let blow = mx(len(d) - stir, 0.) * if nd < 0.95 { 1. } else { 0.25 };
                a = cl((a + ((froth * blow) * dt) * (1. - a)) - (a * calm) * dt, 0., 1.); v = add(mul(own, flip), mul(pic, 1. - flip));
                let h = [cl(x + hdt * pic[0], 2.01, hi[0]), cl(y + hdt * pic[1], 2.01, hi[1]), cl(z + hdt * pic[2], 2.01, hi[2])]; let s = seat(h[0], h[1], h[2]); let (e, f) = (s.e, s.f);
                q = [x + dt * get1(&self.vu[0], s.i[0] + nx * s.h[1] + sz * s.h[2], e[0], f[1], f[2], nx, sz), y + dt * get1(&self.vu[1], s.h[0] + nx * s.i[1] + sz * s.h[2], f[0], e[1], f[2], nx, sz), z + dt * get1(&self.vu[2], s.h[0] + nx * s.h[1] + sz * s.i[2], f[0], f[1], e[2], nx, sz)];
            }
            let c = self.cell([cl(q[0], 2.01, hi[0]), cl(q[1], 2.01, hi[1]), cl(q[2], 2.01, hi[2]), 0.]);
            for b in self.nm[c] { if b == 0 { continue; } let b = b as usize; let (g, k) = self.gap(b, q); let d = g - 0.1; if d < 0. { let w = self.way(b, q, k); q = add(q, mul(w, -d)); let r = dot(sub(v, self.mv[self.mv[b].root as usize].at(q)), w); if r < 0. { v = add(v, mul(w, -r)); } } }
            if self.cc[c][3] > 0.05 { self.off_ice(&mut q, &mut v, c, hi); }
            if self.wn[c] & 1 != 0 { let (mut g, mut k) = (1e9f32, 0); for (j, p) in self.world.iter().enumerate() { let d = part_gap(p, q); if d < g { g = d; k = j; } } let d = g - 0.05; if d < 0. { let w = part_way(&self.world[k], q); q = add(q, mul(w, -d)); hold = true; let r = dot(v, w); if r < 0. { v = add(v, mul(w, -r)); } } }
            for l in 0..3 { if q[l] < 2.01 { q[l] = 2.01; if self.shut(2 * l) { v[l] = mx(v[l], 0.); hold = true; } } if q[l] > hi[l] { q[l] = hi[l]; if self.shut(2 * l + 1) { v[l] = mn(v[l], 0.); hold = true; } } }
            // a thin film drags on what it lies on, and loose ice more; nothing is faster than the grid can follow
            if hold && (nd < spray || self.pk[i] & 3 == ICE) { v = mul(v, if self.pk[i] & 3 == ICE { 0.75 } else { 0.92 }); } let e = dot(v, v); if e > FASTEST * FASTEST { v = mul(v, FASTEST / e.sqrt()); }
            self.px[i] = [q[0], q[1], q[2], a]; self.pv[i] = [v[0], v[1], v[2], nd]; vmax = mx(vmax, dot(v, v));
        }
        self.vmax = vmax.sqrt(); if self.closed == 63 { return; }
        let mut i = 0; while i < self.n { let q = self.px[i]; let mut gone = false; if self.pk[i] & 3 != STEAM { for l in 0..3 { if (!self.shut(2 * l) && q[l] <= 2.02) || (!self.shut(2 * l + 1) && q[l] >= hi[l] - 0.01) { gone = true; } } } if gone { self.books.n_lost += 1; self.take(i); } else { i += 1; } }
    }
    /// Out of the ice: down the slope of its share, to where half a cell is ice.
    #[inline(always)]
    fn off_ice(&self, q: &mut [f32; 3], v: &mut [f32; 3], c: usize, hi: [f32; 3]) {
        let (nx, sz) = (self.nx, self.sz); let s = seat(cl(q[0], 2.01, hi[0]), cl(q[1], 2.01, hi[1]), cl(q[2], 2.01, hi[2])); let b = s.h[0] + nx * s.h[1] + sz * s.h[2]; let g = |i: usize, j: usize, k: usize| self.cc[b + i + nx * j + sz * k][3]; let l = |a: f32, b: f32, t: f32| a + (b - a) * t; let f = s.f;
        let (a, b, d, e) = (l(g(0, 0, 0), g(1, 0, 0), f[0]), l(g(0, 1, 0), g(1, 1, 0), f[0]), l(g(0, 0, 1), g(1, 0, 1), f[0]), l(g(0, 1, 1), g(1, 1, 1), f[0])); let (lo, up) = (l(a, b, f[1]), l(d, e, f[1])); let t = l(lo, up, f[2]); if t <= 0.55 { return; }
        let gz = up - lo; let gy = l(b - a, e - d, f[2]); let gx = l(l(g(1, 0, 0) - g(0, 0, 0), g(1, 1, 0) - g(0, 1, 0), f[1]), l(g(1, 0, 1) - g(0, 0, 1), g(1, 1, 1) - g(0, 1, 1), f[1]), f[2]); let r = len([gx, gy, gz]); if r <= 0.05 { return; }
        let w = mul([gx, gy, gz], -1. / r); let d = mn((t - 0.5) / mx(r, 0.4), 0.3); *q = add(*q, mul(w, d)); let lab = self.lc[c] as usize; let u = if lab != 0 { self.mv[lab].at(*q) } else { [0.; 3] }; let r = dot(sub(*v, u), w); if r < 0. { *v = add(*v, mul(w, -r)); }
    }
    /// What the picture and the game read of a parcel, in 8 bytes: place in 1/512 cell, and its kind, warmth, air and fullness.
    pub fn look(&self, out: &mut Vec<[u16; 4]>) {
        out.clear(); for i in 0..self.n { let p = self.px[i]; let kind = match self.pk[i] & 3 { ICE => if self.pl[i] == 0 { 3 } else { 1 }, STEAM => 2, _ => 0u16 }; let t = cl((self.pt[i] - 200.) * (31. / 220.), 0., 31.) as i32 as u16; let a = cl(p[3] * 31., 0., 31.) as i32 as u16; let f = cl(self.pv[i][3] * 12., 0., 15.) as i32 as u16;
            out.push([(p[0] * 512.) as i32 as u16, (p[1] * 512.) as i32 as u16, (p[2] * 512.) as i32 as u16, kind | t << 2 | a << 7 | f << 12]); }
    }
}
/// What goes through a covered face with a mover's speed and spin.
#[inline(always)] fn through(j: &[f32; 8], v: [f32; 4], w: [f32; 4]) -> f32 { ((j[0] * v[0] + j[4] * w[0]) + (j[1] * v[1] + j[5] * w[1])) + (j[2] * v[2] + j[6] * w[2]) }
#[inline(always)] fn face_mid(c: usize, a: usize, nx: usize, ny: usize, sz: usize) -> [f32; 3] { let mut x = [(c % nx) as f32 + 0.5, (c / nx % ny) as f32 + 0.5, (c / sz) as f32 + 0.5]; x[a] -= 0.5; x }
