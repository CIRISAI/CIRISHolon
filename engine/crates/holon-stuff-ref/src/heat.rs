//! Heat, counted in whole numbers: what one loses another gets, or an account does. Freezing, melting, boiling, steam.
use crate::state::*;

/// How much faster than still water a skin gives heat, over how far it is above the boil: fast while bubbles stir the
/// water, slow under a skin of steam (Leidenfrost), faster again when it glows; and fast when it is colder than ice, since
/// the water at it stops. Straight lines between the points.
pub const BOIL: [[f32; 2]; 12] = [[-1e9, 6.], [-130., 6.], [-100., 1.], [0., 1.], [10., 2.5], [30., 8.], [80., 3.], [160., 0.45], [400., 0.4], [900., 0.5], [1600., 0.8], [1e9, 0.8]];
pub fn boil(s: f32) -> f32 { let mut k = 1; while k < 11 && s >= BOIL[k][0] { k += 1; } let (a, b) = (BOIL[k - 1], BOIL[k]); a[1] + (b[1] - a[1]) * ((s - a[0]) / (b[0] - a[0])) }
/// The share of a hot skin's heat that goes straight to steam.
pub fn film(s: f32) -> f32 { cl((s - 60.) * (1. / 140.), 0., 1.) * 0.6 }
/// How deep a thing's heat reaches into the water round it, in cells.
pub const SKIN: f32 = 0.8;

impl Splash {
    /// Call 13. Steam: a bubble in water rises with it, a cloud climbs, and the die tosses its parcels apart. It leaves through
    /// the top, and through every other side that is open.
    pub fn puffs(&mut self, dt: f32) {
        if self.nsteam == 0 { return; } let hi = [self.nx as f32 - 2.01, self.ny as f32 - 2.01, self.nz as f32 - 2.01]; let (rise, cloud, big) = (self.law[law::RISE], self.law[law::CLOUD], self.law[law::STEAMV]); let mut i = 0;
        while i < self.n {
            if self.pk[i] & 3 != STEAM { i += 1; continue; } let x = v3(self.px[i]); let c = self.cell(self.px[i]); let wet = self.ty[c] == 1; let g = self.pull_at(x); let up = mul(g, -1. / mx(len(g), 1e-3)); let mut v = v3(self.pv[i]); let j = [self.rnd() - 0.5, self.rnd() - 0.5, self.rnd() - 0.5];
            let (want, rate, stir) = if wet { (add([self.fu[c][0], self.fv[c][0], self.fw[c][0]], mul(up, rise)), 12., 84.) } else { let h = if self.pull[3] > 0. { cl(1. - ((len(sub(x, v3(self.pull))) - self.pull[3]) - 4.) * (1. / 6.), -0.3, 1.) } else { 1. }; (mul(up, cloud * h), 2.5, 54.) };
            let k = mn(rate * dt, 1.); for a in 0..3 { v[a] = (v[a] + (want[a] - v[a]) * k) + (j[a] * stir) * dt; } let mut q = add(x, mul(v, dt)); let mut gone = false;
            for a in 0..3 { if q[a] < 2.01 { if self.shut(2 * a) { q[a] = 2.01; v[a] = v[a].abs() * 0.3; } else { gone = true; } } if q[a] > hi[a] { if self.shut(2 * a + 1) && a != 2 { q[a] = hi[a]; v[a] = -(v[a].abs() * 0.3); } else { gone = true; } } }
            if gone { self.books.n_sky += 1; self.take(i); continue; } self.px[i] = [q[0], q[1], q[2], if wet { big } else { 0. }]; self.pv[i] = [v[0], v[1], v[2], 0.]; i += 1;
        }
    }
    /// Call 14, on every second step and for two. Heat goes between cells, to the air, between the parcels of a cell, and through the skins of things.
    pub fn warm(&mut self, dt: f32) {
        if self.frame & 1 != 0 { return; } use law::*; let (nx, sz) = (self.nx, self.sz); let nr = self.ny * self.nz; let dt = dt + dt; let hu = self.law[HEATU]; let hdt = dt * hu; let most = (976_562.5 * hu) as i64; let flare = self.law[FLARE]; let ceil = self.law[CEIL] > 0.;
        for (k, t) in self.tools.into_iter().enumerate() { if t.r <= 0. { continue; } let r2 = t.r * t.r; for i in 0..self.n { let d = sub(v3(self.px[i]), t.p); let e = dot(d, d); if e > r2 { continue; } let q = ((t.q * (1. - 0.6 * (e / r2))) * hdt) as i32; let h = self.ph[i]; let [lo, hi] = self.tl[k][(self.pk[i] >> 2) as usize]; let n = if q < 0 { (h + q).max(lo.min(h)) } else { (h + q).min(hi.max(h)) }; self.ph[i] = n; self.books.tool += (n - h) as i64; } }
        for r in 0..nr { if self.hr[r] != 0 { let a = nx * r; for c in a + self.hl[r] as usize..a + self.hr[r] as usize { self.cn[c] = 0; self.ts[c] = 0.; self.hz[c] = 0.; } } } self.hl.fill(255); self.hr.fill(0);
        for i in 0..self.n { let t = self.temp(self.ph[i], (self.pk[i] >> 2) as usize); self.pt[i] = t; if self.pk[i] & 3 == STEAM { continue; } let (x, r) = self.seat_of(self.px[i]); let c = x + nx * r; self.cn[c] += 1; self.ts[c] += t; if flare > 0. { self.hz[c] += self.sd[(self.pk[i] >> 2) as usize].cap[(self.pk[i] & 3) as usize]; } self.hl[r] = self.hl[r].min(x as u8 & !3); self.hr[r] = self.hr[r].max((x as u8 | 3) + 1); }
        for r in 0..nr { for c in self.warm_span(r) { if self.cn[c] > 0 { self.ts[c] /= self.cn[c] as f32; } } }
        let (uc, ua, ta) = (self.law[UC] * hdt, self.law[UA] * hdt, self.law[TA]);
        for r in 0..nr { for c in self.warm_span(r) { if self.cn[c] == 0 { continue; } let t = self.ts[c]; let mut open = 0; for (s, d) in [(0, c - 1), (1, c + 1), (0, c - nx), (1, c + nx), (0, c - sz), (1, c + sz)] { if self.cn[d] == 0 { if self.ty[d] != 2 { open += 1; } } else if s == 1 { let k = if flare > 0. { uc / (1. + (6. * uc) / mn(self.hz[c], self.hz[d])) } else { uc }; let q = ((self.ts[d] - t) * k) as i32 as i64; self.hq[c] += q; self.hq[d] -= q; } } self.ho[c] = open; if open > 0 { let q = if flare > 0. { let w = (ua * (1. + flare * ((t * t) * t))) * open as f32; ((ta - t) * (w / (1. + w / self.hz[c]))) as i32 as i64 } else { (((ta - t) * ua) * open as f32) as i32 as i64 }; self.hq[c] += q; self.books.air -= q; } } }
        for r in 0..nr { for c in self.warm_span(r) { if self.cn[c] > 0 { let n = self.cn[c] as i64; let q = (self.hq[c] / n).clamp(-most, most); self.hs[c] = q as i32; self.hq[c] -= q * n; } } } // what a parcel cannot take at once waits in the cell
        let (mix, ut, uti, tbo, usw, usa) = (self.law[MIX] * hdt, self.law[UT] * hdt, self.law[UTI], self.law[TB], self.law[USW] * hdt, (self.law[USA] * hdt) as i32); self.hot = 0;
        let mut tb = [0f32; ICE0]; for b in 1..ICE0 { let m = &mut self.mv[b]; m.u = [0; 4]; m.fizz = 0.; if m.on != 0 && m.cap > 0. { tb[b] = Splash::thing_temp(m); } }
        for i in 0..self.n {
            let c = self.cell(self.px[i]); let t = self.pt[i];
            if self.pk[i] & 3 == STEAM { let wet = self.cn[c] > 0; let q = if wet { (((t - self.ts[c]) * usw) as i32).max(0) } else { usa }; self.ph[i] -= q; if wet { self.hq[c] += q as i64; } else { self.books.air += q as i64; } continue; }
            let q = ((self.ts[c] - t) * mix) as i32; self.hq[c] -= q as i64; let mut h = self.ph[i] + (self.hs[c] + q); let solid = self.pk[i] & 3 == ICE; let ice = self.pk[i] != WATER; // all but water takes a skin's heat as ice does
            for b in self.nm[c] { let b = b as usize; if b == 0 || self.mv[b].on == 0 { continue; } let d = self.gap(b, v3(self.px[i])).0; if d > SKIN { continue; }
                let m = &mut self.mv[b]; if solid { m.u[0] += 1; let l = self.pl[i] as i32; if l != 0 { if m.u[3] == 0 { m.u[2] = l; m.u[3] = 1; } else if m.u[2] == l { m.u[3] += 1; } else { m.u[3] -= 1; } } } else { m.u[1] += 1; }
                if m.cap <= 0. { continue; } let s = tb[b] - tbo; // it trades at its temperature of this moment, so that a light one cannot overshoot
                let w = ut * if ice { uti } else { boil(s) }; let q = ((Splash::thing_temp(m) - t) * (w / (1. + w / m.cap))) as i32; let k = if ice || s <= 60. { 0 } else { (q as f32 * film(s)) as i32 }; m.heat -= q as i64; m.bank += k as i64; h += q - k; }
            let d = &self.sd[(self.pk[i] >> 2) as usize]; if ceil { if h > d.top { self.books.air += (h - d.top) as i64; h = d.top; } else if h < d.bot { self.books.air -= (d.bot - h) as i64; h = d.bot; } } self.ph[i] = h; if h > d.hb { self.hot = 1; }
        }
        for b in 1..ICE0 { let m = &mut self.mv[b]; if m.on == 0 || m.cap <= 0. || m.air <= 0. { continue; } let t = tb[b]; let w = ((1. + self.law[GLOW] * ((t * t) * t)) * (1. - m.wet)) * (m.air * dt); let q = ((t - ta) * (w / (1. + w / m.cap))) as i64; m.heat -= q; self.books.air += q; }
    }
    /// The stretch of row `r` that holds heat.
    #[inline(always)] fn warm_span(&self, r: usize) -> std::ops::Range<usize> { let a = self.nx * r; if self.hr[r] == 0 { a..a } else { a + self.hl[r] as usize..a + self.hr[r] as usize } }
    #[inline(always)] fn seat_of(&self, x: [f32; 4]) -> (usize, usize) { (x[0] as i32 as usize, x[1] as i32 as usize + self.ny * x[2] as i32 as usize) }
    /// Call 15, with it. What changed enough to be something else: steam, ice, water.
    pub fn change(&mut self, dt: f32) {
        if self.frame & 1 != 0 { return; }
        let steam = self.law[law::STEAMV]; let row = |s: &Splash, i: usize| { let d = &s.sd[(s.pk[i] >> 2) as usize]; (d.hb, d.lv) };
        if self.hot != 0 {
            // a parcel that holds enough goes by itself; else a cell boils when what its parcels hold above the boil makes a whole parcel of steam: one goes, the others pay
            for r in 0..self.ny * self.nz { for c in self.warm_span(r) { self.ex[c] = 0; } }
            for i in 0..self.n { let (hb, lv) = row(self, i); if self.pk[i] & 3 == STEAM || self.ph[i] <= hb { continue; } let own = self.ph[i] - hb; if own >= lv { self.pk[i] |= STEAM; self.pl[i] = 0; self.px[i][3] = steam; } else { let c = self.cell(self.px[i]); self.ex[c] += own as i64; } }
            for i in 0..self.n { let (hb, lv) = row(self, i); if self.pk[i] & 3 == STEAM || self.ph[i] <= hb { continue; } let c = self.cell(self.px[i]); if self.ex[c] >= lv as i64 { self.ex[c] = -((lv - (self.ph[i] - hb)) as i64); self.ph[i] = hb + lv; self.pk[i] |= STEAM; self.pl[i] = 0; self.px[i][3] = steam; } }
            for i in 0..self.n { let (hb, _) = row(self, i); if self.pk[i] & 3 == STEAM || self.ph[i] <= hb { continue; } let c = self.cell(self.px[i]); let q = self.ex[c]; if q < 0 { let g = ((self.ph[i] - hb) as i64).min(-q); self.ph[i] -= g as i32; self.ex[c] = q + g; } }
        }
        for i in 0..self.n {
            let h = self.ph[i]; let st = self.pk[i] >> 2; let d = self.sd[st as usize]; let (lm, lv, hb) = (d.lm, d.lv, d.hb); let froze = -(lm / 10) * 9; let thaw = -(lm / 10);
            match self.pk[i] & 3 {
                STEAM => if h < hb + lv / 3 { self.pk[i] = kind_of(WATER, st as usize); self.px[i][3] = 0.; },
                WATER => {
                    if h < froze {
                        let c = self.cell(self.px[i]); let nx = self.nx; let mut l = self.lc[c] as usize; for d in [c - 1, c + 1, c - nx, c + nx, c - self.sz, c + self.sz] { if l == 0 { l = self.lc[d] as usize; } }
                        if l == 0 { for t in self.tools { if t.label != 0 && l == 0 { let d = sub(v3(self.px[i]), t.p); if dot(d, d) < (t.r * t.r) * 1.5 { l = t.label as usize; } } } }
                        // at a cold thing's skin it freezes on: the first of it is a piece that holds the thing
                        if l == 0 { for b in self.nm[c] { let b = b as usize; if b == 0 || l != 0 { continue; } let m = self.mv[b]; if m.on == 0 || m.fixed != 0 || m.cap <= 0. || Splash::thing_temp(&m) >= d.tm || self.gap(b, v3(self.px[i])).0 > SKIN { continue; } l = m.root as usize; if l < ICE0 { l = self.name(0, 0); if l != 0 { self.mv[b].root = l as i32; } } } }
                        if l != 0 { let m = &mut self.mv[l]; if m.on == 0 { *m = MOVER0; m.on = 1; m.root = l as i32; m.shape = st as i32; m.e = d.e; m.mu = d.mu; } m.np += 1; } self.pk[i] = kind_of(ICE, st as usize); self.pl[i] = l as u8; self.px[i][3] = 0.; continue;
                    }
                    if st != 0 { continue; } let c = self.cell(self.px[i]); for b in self.nm[c] { let b = b as usize; if b == 0 || self.mv[b].bank < (hb + lv - h) as i64 || self.pk[i] != WATER { continue; } if self.gap(b, v3(self.px[i])).0 > SKIN { continue; } let m = &mut self.mv[b]; m.bank -= (hb + lv - h) as i64; m.fizz += 1.; self.ph[i] = hb + lv; self.pk[i] = STEAM; self.px[i][3] = steam; }
                }
                _ => if h > thaw { self.pk[i] = kind_of(WATER, st as usize); self.pl[i] = 0; self.px[i][3] = 0.; },
            }
        }
        // fire: a parcel of a stuff that burns, at its kindling heat or over it, in a cell with an open side, goes at its stuff's
        // pace by the die. The share of its fire's heat that stays is the cell's, and its own heat leaves with it.
        if self.sd.iter().all(|d| d.kindle <= 0.) { return; } let dt = dt + dt; let mut i = 0;
        while i < self.n {
            let d = self.sd[(self.pk[i] >> 2) as usize]; if d.kindle <= 0. || self.pk[i] & 3 == STEAM || self.pt[i] < d.kindle { i += 1; continue; } let c = self.cell(self.px[i]); if self.ho[c] == 0 || self.rnd() >= d.pace * dt { i += 1; continue; }
            self.hq[c] += d.fire as i64; self.books.fire += d.fire as i64; self.books.n_burn += 1; self.take(i);
        }
    }
    /// Water poured in: `count` parcels round a spout of radius `r`, at temperature `t`. How many there was room for.
    pub fn pour(&mut self, count: i32, x: [f32; 3], r: f32, v: [f32; 3], t: f32) -> i32 { let mut k = 0; for _ in 0..count { let j = [self.rnd() * 2. - 1., self.rnd() * 2. - 1., self.rnd() * 2. - 1.]; if dot(j, j) > 1. { continue; } let q = add(x, mul(j, r)); if self.world_gap(q) < 0.1 { continue; } if self.put(WATER, 0, q, v, t) >= 0 { k += 1; } } k }
    /// Water let out: up to `count` parcels within `r` of a drain.
    pub fn drain(&mut self, count: i32, x: [f32; 3], r: f32) -> i32 { let (mut k, mut i) = (0, 0); while i < self.n && k < count { let d = sub(v3(self.px[i]), x); if self.pk[i] & 3 == WATER && dot(d, d) < r * r { self.books.n_drain += 1; self.take(i); k += 1; } else { i += 1; } } k }
}
