//! SPEC_S1X amendment 8 (kernel/SPEC_S1X_AMEND8.md): lane W's referee, in two modes.
//!
//! [`W`] holds lane W's header, its walk slot's two `OUT` records, `ROOTS`, `NETD1`, `NETD2`, the grid arrays, `FSCAN` and three
//! tables, and has one method per export of section 5. The walks are TS's kind-0 walk through [`crate::two_sector::Ts`] in the same
//! mode (`ts_params(p, kappa, 0.0, 0, 1, 1)`, `ts_net(2, 1)`), as the kernel calls TS's `$ts_walk_y`. `geomspace`, `interp_cubic`,
//! `kappa_of_n`, `fixed_points` and `a_at` are transcribed from the bound sources in their operation order, with no `mul_add`.
//! Platform mode takes Rust's `exp` and `ln`; kernel mode differs in the closed list only: (E) `exp` is `atom4::exp_k`, (L) `ln` is
//! `ripples_c::ln_fdlibm`.
//!
//! Plants compiled in by the environment variable `W_PLANT`: `WP7` (kernel mode's `ln` is Rust's), `WP8` (platform mode's first
//! Hermite coefficient re-associated).
use crate::two_sector::{Mode, Ts};

pub const PLANT: Option<&str> = option_env!("W_PLANT");
fn plant(p: &str) -> bool {
    PLANT == Some(p)
}

/// Frames a table holds.
pub const MAXW: usize = 1 << 19;
/// Grid points.
pub const NGMAX: usize = 1024;
/// Scan points.
pub const NSMAX: usize = 4096;
/// Roots.
pub const NRMAX: usize = 64;
/// What a refused f64 export returns.
pub const REFUSED: f64 = f64::NEG_INFINITY;

pub struct W {
    pub mode: Mode,
    pub ts: Vec<Ts>,
    // header, i32
    pub refusals: i32,
    pub nroots: i32,
    pub ng: i32,
    pub imax: i32,
    pub t: i32,
    pub grid_ok: i32,
    pub solve_ok: i32,
    pub ok: [i32; 3],
    pub m: [i32; 3],
    pub npts: i32,
    // header, f64
    pub p: f64,
    pub kappa: f64,
    pub lo: f64,
    pub hi: f64,
    pub decays: [f64; 3],
    pub label: [f64; 3],
    pub c: f64,
    pub y: f64,
    pub h: f64,
    pub d: f64,
    pub eta: f64,
    pub scale: f64,
    pub nlo: f64,
    pub nhi: f64,
    pub amax: f64,
    pub kstar: f64,
    pub nmax: f64,
    pub net: f64,
    pub aval: f64,
    // the walk slot's records
    pub out0: [f64; 16],
    pub out1: [f64; 16],
    pub roots: [[f64; 4]; NRMAX],
    pub netd1: [f64; NRMAX],
    pub netd2: [f64; NRMAX],
    pub lnk: Vec<f64>,
    pub kap: Vec<f64>,
    pub net1: Vec<f64>,
    pub net2: Vec<f64>,
    pub a: Vec<f64>,
    pub fscan: Vec<f64>,
}

impl W {
    pub fn new(mode: Mode) -> W {
        W { ts: (0..3).map(|_| Ts::new(mode)).collect(), ..W::new_shell(mode) }
    }

    // ------------------------------------------------------------------ the closed list
    /// Entry E.
    pub fn exp(&self, x: f64) -> f64 {
        match self.mode {
            Mode::Platform => x.exp(),
            Mode::Kernel => crate::atom4::exp_k(x),
        }
    }
    /// Entry L.
    pub fn ln(&self, x: f64) -> f64 {
        match self.mode {
            Mode::Platform => x.ln(),
            Mode::Kernel => {
                if plant("WP7") {
                    x.ln()
                } else {
                    holon_unify::ripples_c::ln_fdlibm(x)
                }
            }
        }
    }

    /// The host's write of table `t`'s arrays (bits), from frame 0.
    pub fn write_table(&mut self, t: usize, om: &[f64], sv: &[f64], h: &[f64]) {
        self.ts[t].write_tables(om, sv, h);
    }

    /// The header's 256 bytes as 32 little-endian words (section 4).
    pub fn header_words(&self) -> [u64; 32] {
        let mut b = [0u8; 256];
        let mut wi = |o: usize, v: i32| b[o..o + 4].copy_from_slice(&v.to_le_bytes());
        wi(0, self.refusals);
        wi(4, self.nroots);
        wi(8, self.ng);
        wi(12, self.imax);
        wi(16, self.t);
        wi(20, self.grid_ok);
        wi(24, self.solve_ok);
        for i in 0..3 {
            wi(28 + 4 * i, self.ok[i]);
            wi(40 + 4 * i, self.m[i]);
        }
        wi(52, self.npts);
        let f = [
            self.p, self.kappa, self.lo, self.hi, self.decays[0], self.decays[1], self.decays[2], self.label[0], self.label[1], self.label[2], self.c,
            self.y, self.h, self.d, self.eta, self.scale, self.nlo, self.nhi, self.amax, self.kstar, self.nmax, self.net, self.aval,
        ];
        for (i, v) in f.iter().enumerate() {
            b[64 + 8 * i..72 + 8 * i].copy_from_slice(&v.to_le_bytes());
        }
        let mut w = [0u64; 32];
        for i in 0..32 {
            w[i] = u64::from_le_bytes(b[8 * i..8 * i + 8].try_into().unwrap());
        }
        w
    }

    fn refuse_i(&mut self) -> i32 {
        self.refusals += 1;
        0
    }
    fn refuse_f(&mut self) -> f64 {
        self.refusals += 1;
        REFUSED
    }

    // ------------------------------------------------------------------ section 2's arithmetic
    /// `geomspace(a, b, n)` (2.3).
    pub fn geom(&self, a: f64, b: f64, n: usize) -> Vec<f64> {
        if n == 1 {
            return vec![a];
        }
        let (la, lb) = (self.ln(a), self.ln(b));
        let mut v: Vec<f64> = (0..n).map(|i| self.exp(la + (lb - la) * (i as f64) / ((n - 1) as f64))).collect();
        v[0] = a;
        v[n - 1] = b;
        v
    }
    /// `kappa_of_n` (2.4).
    pub fn kappa_of_n(&self, n: f64) -> f64 {
        self.c * self.y * self.y * (n / self.h).sqrt()
    }
    /// `n_of_a` (2.4).
    pub fn n_of_a(&self, a: f64) -> f64 {
        self.scale * self.d / self.eta * a.abs()
    }
    /// Section 2.2 on two nets.
    pub fn rich(&self, net1: f64, net2: f64) -> f64 {
        0.5 * (2.0 * (self.label[2] * net2) - self.label[1] * net1)
    }
    /// `interp_cubic(LNK, A, t)` on the first `ng` points.
    pub fn interp(&self, t: f64) -> f64 {
        let n = self.ng as usize;
        let (x, y) = (&self.lnk[..n], &self.a[..n]);
        let mut j = x.partition_point(|&v| v <= t);
        j = j.clamp(1, n - 1) - 1;
        let h = x[j + 1] - x[j];
        let u = (t - x[j]) / h;
        let der = |i: usize| -> f64 {
            if i == 0 {
                (-3.0 * y[0] + 4.0 * y[1] - y[2]) / (x[2] - x[0])
            } else if i == n - 1 {
                (3.0 * y[n - 1] - 4.0 * y[n - 2] + y[n - 3]) / (x[n - 1] - x[n - 3])
            } else {
                (y[i + 1] - y[i - 1]) / (x[i + 1] - x[i - 1])
            }
        };
        let (m0, m1) = (der(j) * h, der(j + 1) * h);
        let (u2, u3) = (u * u, u * u * u);
        let c0 = if self.mode == Mode::Platform && plant("WP8") { 2.0 * u3 - (3.0 * u2 - 1.0) } else { 2.0 * u3 - 3.0 * u2 + 1.0 };
        c0 * y[j] + (u3 - 2.0 * u2 + u) * m0 + (-2.0 * u3 + 3.0 * u2) * y[j + 1] + (u3 - u2) * m1
    }
    /// `a_at(kap)` (2.4).
    pub fn a_at(&self, kap: f64) -> f64 {
        let n = self.ng as usize;
        let t = self.ln(kap);
        if t < self.lnk[0] {
            self.a[0] * kap / self.exp(self.lnk[0])
        } else if t > self.lnk[n - 1] {
            self.a[n - 1] * self.exp(self.lnk[n - 1]) / kap
        } else {
            self.interp(t)
        }
    }
    /// `rhs(n)`.
    pub fn rhs(&self, n: f64) -> f64 {
        self.n_of_a(self.a_at(self.kappa_of_n(n)))
    }
    fn f(&self, n: f64) -> f64 {
        n - self.rhs(n)
    }

    // ------------------------------------------------------------------ the units of section 3
    /// Unit WALK on table `self.t` at `(self.p, self.kappa)`: `Ok(net)`, or `Err(())` on a non-finite net.
    fn walk(&mut self) -> Result<f64, ()> {
        let t = self.t as usize;
        let (p, kappa) = (self.p, self.kappa);
        let ts = &mut self.ts[t];
        ts.ts_params(p, kappa, 0.0, 0, 1, 1);
        let net = ts.ts_net(2, 1);
        if net.is_finite() {
            self.out0 = ts.out0;
            self.out1 = ts.out1;
            self.net = net;
            Ok(net)
        } else {
            self.out0 = [0.0; 16];
            self.out1 = [0.0; 16];
            self.net = 0.0;
            Err(())
        }
    }
    fn walk_at(&mut self, t: i32, kappa: f64) -> Result<f64, ()> {
        self.t = t;
        self.kappa = kappa;
        self.walk()
    }
    /// Unit GRID: `LNK`, `KAP`; `Err` unless `LNK` is strictly increasing.
    fn unit_grid(&mut self) -> Result<(), ()> {
        let n = self.ng as usize;
        let v = self.geom(self.lo, self.hi, n);
        for i in 0..n {
            self.lnk[i] = self.ln(v[i]);
        }
        for i in 0..n {
            self.kap[i] = self.exp(self.lnk[i]);
        }
        for i in 1..n {
            if !(self.lnk[i] > self.lnk[i - 1]) {
                return Err(());
            }
        }
        Ok(())
    }
    /// `A[i]` from `NET1`, `NET2`; `Err` unless every one is finite with `|A| <= 1e50`.
    fn combine(&mut self) -> Result<(), ()> {
        let n = self.ng as usize;
        for i in 0..n {
            self.a[i] = self.rich(self.net1[i], self.net2[i]);
        }
        for i in 0..n {
            if !(self.a[i].abs() <= 1e50) {
                return Err(());
            }
        }
        Ok(())
    }
    /// Unit SOLVE: `Ok(nroots)` or `Err(())` (the state as section 5 says).
    fn unit_solve(&mut self) -> Result<i32, ()> {
        self.combine()?;
        // 2.5
        let n = self.ng as usize;
        let (mut imax, mut amax) = (0usize, 0.0f64);
        for i in 0..n {
            if self.a[i].abs() > amax {
                imax = i;
                amax = self.a[i].abs();
            }
        }
        self.imax = imax as i32;
        self.amax = amax;
        self.kstar = self.exp(self.lnk[imax]);
        self.nmax = self.d / self.eta * amax;
        // 2.4's scan
        let np = self.npts as usize;
        let g = self.geom(self.nlo, self.nhi, np);
        for i in 0..np {
            self.fscan[i] = self.f(g[i]);
        }
        let mut roots: Vec<f64> = Vec::new();
        for i in 0..np - 1 {
            let (mut a, mut b) = (g[i], g[i + 1]);
            let (fa, fb) = (self.fscan[i], self.fscan[i + 1]);
            if fa == 0.0 {
                roots.push(a);
            } else if fa * fb < 0.0 {
                let mut fa = fa;
                for _ in 0..200 {
                    let mm = (a * b).sqrt();
                    let fm = self.f(mm);
                    if fa * fm <= 0.0 {
                        b = mm;
                    } else {
                        a = mm;
                        fa = fm;
                    }
                    if (b / a - 1.0).abs() < 1e-12 {
                        break;
                    }
                }
                roots.push((a * b).sqrt());
            }
            if roots.len() > NRMAX {
                return Err(());
            }
        }
        for (r, &x) in roots.iter().enumerate() {
            self.roots[r] = [x, self.kappa_of_n(x), 0.0, 0.0];
        }
        self.nroots = roots.len() as i32;
        Ok(self.nroots)
    }
    /// Unit TAIL.
    fn unit_tail(&mut self) {
        for r in 0..self.nroots as usize {
            let ad = self.rich(self.netd1[r], self.netd2[r]);
            self.roots[r][2] = ad;
            self.roots[r][3] = self.n_of_a(ad);
        }
    }

    // ------------------------------------------------------------------ section 5's exports
    /// `sxw_init()`: everything but the tables to zero.
    pub fn sxw_init(&mut self) {
        let ts = std::mem::take(&mut self.ts);
        *self = W { ts, ..W::new_shell(self.mode) };
    }
    fn new_shell(mode: Mode) -> W {
        W {
            mode,
            ts: Vec::new(),
            refusals: 0,
            nroots: 0,
            ng: 0,
            imax: 0,
            t: 0,
            grid_ok: 0,
            solve_ok: 0,
            ok: [0; 3],
            m: [0; 3],
            npts: 0,
            p: 0.0,
            kappa: 0.0,
            lo: 0.0,
            hi: 0.0,
            decays: [0.0; 3],
            label: [0.0; 3],
            c: 0.0,
            y: 0.0,
            h: 0.0,
            d: 0.0,
            eta: 0.0,
            scale: 0.0,
            nlo: 0.0,
            nhi: 0.0,
            amax: 0.0,
            kstar: 0.0,
            nmax: 0.0,
            net: 0.0,
            aval: 0.0,
            out0: [0.0; 16],
            out1: [0.0; 16],
            roots: [[0.0; 4]; NRMAX],
            netd1: [0.0; NRMAX],
            netd2: [0.0; NRMAX],
            lnk: vec![0.0; NGMAX],
            kap: vec![0.0; NGMAX],
            net1: vec![0.0; NGMAX],
            net2: vec![0.0; NGMAX],
            a: vec![0.0; NGMAX],
            fscan: vec![0.0; NSMAX],
        }
    }

    pub fn sxw_frames(&mut self, t: i32, m: i32, decays: f64, label: f64) -> i32 {
        if !(0..=2).contains(&t) {
            return self.refuse_i();
        }
        let tu = t as usize;
        let mut ok = (1..=MAXW as i64).contains(&(m as i64))
            && decays.is_finite()
            && decays > 0.0
            && label.is_finite()
            && label > 0.0
            && label <= (1u64 << 20) as f64;
        if ok {
            let ts = &self.ts[tu];
            for k in 0..m as usize {
                let (o, s, w) = (ts.om[k], ts.sv[k], ts.h[k]);
                let pos = |x: f64| !(x < 0.0) && !(x > 1e300) && x.is_finite();
                if !pos(o) || !pos(w) || !(s.is_finite() && !(s.abs() > 1e300)) {
                    ok = false;
                    break;
                }
            }
        }
        if !ok {
            self.ok[tu] = 0;
            return self.refuse_i();
        }
        self.ts[tu].ts_frames(m, decays);
        self.ok[tu] = 1;
        self.m[tu] = m;
        self.decays[tu] = decays;
        self.label[tu] = label;
        self.grid_ok = 0;
        self.solve_ok = 0;
        self.nroots = 0;
        1
    }

    fn pk_ok(p: f64, kappa: f64) -> bool {
        p >= 0.0 && p <= 1.0 && kappa >= 0.0 && kappa <= 1e300
    }

    pub fn sxw_net(&mut self, t: i32, p: f64, kappa: f64) -> f64 {
        if !(0..=2).contains(&t) || self.ok[t as usize] != 1 || !Self::pk_ok(p, kappa) {
            return self.refuse_f();
        }
        self.p = p;
        match self.walk_at(t, kappa) {
            Ok(n) => n,
            Err(()) => self.refuse_f(),
        }
    }

    pub fn sxw_aphys(&mut self, p: f64, kappa: f64) -> f64 {
        if self.ok[1] != 1 || self.ok[2] != 1 || !Self::pk_ok(p, kappa) {
            return self.refuse_f();
        }
        self.p = p;
        let n1 = match self.walk_at(1, kappa) {
            Ok(n) => n,
            Err(()) => return self.refuse_f(),
        };
        let n2 = match self.walk_at(2, kappa) {
            Ok(n) => n,
            Err(()) => return self.refuse_f(),
        };
        let v = self.rich(n1, n2);
        if !v.is_finite() {
            self.aval = 0.0;
            return self.refuse_f();
        }
        self.aval = v;
        v
    }

    pub fn sxw_grid(&mut self, p: f64, ng: i32, lo: f64, hi: f64) -> i32 {
        let inr = |x: f64| x >= 1e-100 && x <= 1e100;
        if self.ok[1] != 1 || self.ok[2] != 1 || !(p >= 0.0 && p <= 1.0) || !(4..=NGMAX as i32).contains(&ng) || !inr(lo) || !inr(hi) || !(lo < hi) {
            return self.refuse_i();
        }
        self.p = p;
        self.ng = ng;
        self.lo = lo;
        self.hi = hi;
        self.roots = [[0.0; 4]; NRMAX];
        self.netd1 = [0.0; NRMAX];
        self.netd2 = [0.0; NRMAX];
        self.fscan.iter_mut().for_each(|v| *v = 0.0);
        self.grid_ok = 0;
        self.solve_ok = 0;
        self.nroots = 0;
        if self.unit_grid().is_err() {
            return self.refuse_i();
        }
        for i in 0..ng as usize {
            let k = self.kap[i];
            match self.walk_at(1, k) {
                Ok(n) => self.net1[i] = n,
                Err(()) => return self.refuse_i(),
            }
            match self.walk_at(2, k) {
                Ok(n) => self.net2[i] = n,
                Err(()) => return self.refuse_i(),
            }
        }
        if self.combine().is_err() {
            return self.refuse_i();
        }
        self.grid_ok = 1;
        ng
    }

    #[allow(clippy::too_many_arguments)]
    pub fn sxw_solve(&mut self, c: f64, y: f64, h: f64, d: f64, eta: f64, scale: f64, nlo: f64, nhi: f64, npts: i32) -> i32 {
        let pos = |x: f64| x > 0.0 && x <= 1e300;
        let sc = |x: f64| x >= 1e-150 && x <= 1e150;
        let mut ok = self.grid_ok == 1 && pos(c) && pos(y) && pos(h) && pos(d) && pos(eta) && pos(scale);
        ok = ok && (d / eta) <= 1e50 && (scale * d / eta) <= 1e50;
        ok = ok && sc(nlo) && sc(nhi) && nlo < nhi && (2..=NSMAX as i32).contains(&npts);
        if ok {
            let k = |n: f64| c * y * y * (n / h).sqrt();
            ok = k(nlo) >= 1e-100 && k(nhi) <= 1e100;
        }
        if !ok {
            return self.refuse_i();
        }
        self.c = c;
        self.y = y;
        self.h = h;
        self.d = d;
        self.eta = eta;
        self.scale = scale;
        self.nlo = nlo;
        self.nhi = nhi;
        self.npts = npts;
        self.solve_ok = 0;
        self.nroots = 0;
        self.roots = [[0.0; 4]; NRMAX];
        self.netd1 = [0.0; NRMAX];
        self.netd2 = [0.0; NRMAX];
        match self.unit_solve() {
            Ok(n) => {
                self.solve_ok = 1;
                n
            }
            Err(()) => {
                self.nroots = 0;
                self.solve_ok = 0;
                self.roots = [[0.0; 4]; NRMAX];
                self.netd1 = [0.0; NRMAX];
                self.netd2 = [0.0; NRMAX];
                self.refuse_i()
            }
        }
    }

    pub fn sxw_direct(&mut self, p: f64) -> i32 {
        if self.solve_ok != 1 || self.ok[1] != 1 || self.ok[2] != 1 || p.to_bits() != self.p.to_bits() {
            return self.refuse_i();
        }
        for r in 0..self.nroots as usize {
            let k = self.roots[r][1];
            match self.walk_at(1, k) {
                Ok(n) => self.netd1[r] = n,
                Err(()) => return self.refuse_i(),
            }
            match self.walk_at(2, k) {
                Ok(n) => self.netd2[r] = n,
                Err(()) => return self.refuse_i(),
            }
        }
        self.unit_tail();
        self.nroots
    }

    pub fn sxw_rhs(&mut self, n: f64) -> f64 {
        if self.solve_ok != 1 || !(n >= self.nlo && n <= self.nhi) {
            return self.refuse_f();
        }
        self.rhs(n)
    }

    pub fn sxw_refusals(&self) -> i32 {
        self.refusals
    }

    /// `sxw_base(which)`: the kernel address (section 4), or refused.
    pub fn sxw_base(&mut self, which: i32) -> i32 {
        const HEADW: i32 = 0x4B60000;
        let off = match which {
            0 => 0,
            1 => 0x100,
            2 => 0x400,
            3 => 0xC00,
            4 => 0x1000,
            5 => 0x3000,
            6 => 0x5000,
            7 => 0x7000,
            8 => 0x9000,
            9 => 0xB000,
            10..=12 => 0x20000 + (which - 10) * 0xC00000,
            _ => return self.refuse_i(),
        };
        HEADW + off
    }
}
