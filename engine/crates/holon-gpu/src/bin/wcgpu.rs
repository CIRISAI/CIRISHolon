//! The WC lane (`engine/kernel/SPEC_WC.md` section 7): sections 1 and 2 on the graphics processor (kernels/wc.cu,
//! one thread per state over the structure-of-arrays flavour vectors), the host summing RENT and f . n in rising
//! index. `wcgpu pins <out.json>` runs the pin scripts of section 8 (`holon_kernel_ref::words_pins`) on the lane;
//! WCG7 holds when the file equals `kernel/pinswc.json` byte for byte. `wcgpu speed` reports beats a second.
//! Every record names the kernel's digest and the lane's.
use cudarc::driver::{CudaContext, CudaFunction, CudaModule, CudaSlice, CudaStream, LaunchConfig, PushKernelArg};
use cudarc::nvrtc::Ptx;
use holon_kernel_ref::words::{n_axis, nstate, table16, table2, table32, CORNERS, TABLE, TAB_MODES, UNIT_BAR};
use holon_kernel_ref::words_pins::{pins_json, WordsEngine};
use holon_kernel_ref::words_pins_a1::{pins_a1_json, Rows, WordsEngineA1};
use holon_kernel_ref::words_pins_a2::{pins_a2_json, Bmats, WordsEngineA2};
use std::sync::Arc;

const PTX: &str = include_str!("../../kernels/wc.ptx");

struct Dev {
    stream: Arc<CudaStream>,
    module: Arc<CudaModule>,
    settrig: CudaFunction,
    beatf: CudaFunction,
    clearf: CudaFunction,
    k: CudaSlice<f64>,
    ex: CudaSlice<f64>,
    gt: CudaSlice<f64>,
}

impl Dev {
    fn new() -> Dev {
        let ctx = CudaContext::new(0).expect("CUDA context");
        let stream = ctx.new_stream().expect("stream");
        let module = ctx.load_module(Ptx::from_src(PTX)).expect("wc.ptx");
        let c = |n: &str| holon_kernel_ref::loop1::constant(n);
        let n = n_axis();
        let kv: Vec<f64> = vec![
            c("INVPIO2"), c("PIO2_1"), c("PIO2_1T"), c("S1"), c("S2"), c("S3"), c("S4"), c("S5"), c("S6"),
            c("C1"), c("C2"), c("C3"), c("C4"), c("C5"), c("C6"), n[0], n[2],
        ];
        let eb = holon_kernel_ref::atom4::exp4_bytes();
        let ev: Vec<f64> = (0..eb.len() / 8).map(|j| f64::from_le_bytes(eb[8 * j..8 * j + 8].try_into().unwrap())).collect();
        let mut g: Vec<f64> = Vec::new();
        for r in table16() { g.extend_from_slice(&r); }
        for r in table2() { g.extend_from_slice(&r); }
        for r in table32() { g.extend_from_slice(&r); }
        Dev {
            settrig: module.load_function("wc_settrig").expect("wc_settrig"),
            beatf: module.load_function("wc_beat").expect("wc_beat"),
            clearf: module.load_function("wc_axis_clear").expect("wc_axis_clear"),
            k: stream.clone_htod(&kv).unwrap(),
            ex: stream.clone_htod(&ev).unwrap(),
            gt: stream.clone_htod(&g).unwrap(),
            module,
            stream,
        }
    }
}

struct GpuWords {
    d: Arc<Dev>,
    carrier: i32,
    ns: usize,
    flags: i32,
    t_n: i32,
    t: i64,
    delta: f64,
    h: f64,
    a: f64,
    refusals: i32,
    mask: Vec<i32>,
    f: Vec<[f64; 3]>,
    bank: Vec<[f64; 3]>,
    rent: Vec<f64>,
    trig: Vec<[(f64, f64); 4]>,
    e: Vec<f64>,
    n: [f64; 3],
    // amendment 1 (SPEC_WC_AMEND1.md, WA5): the header's new fields, GTAB and MTAB mirrored on the host, META's mode on the device
    ws: f64,
    gcount: i32,
    mcount: i32,
    tab_nmodes: i32,
    tab_nstate: i32,
    gtab: Vec<f64>,
    mtab: Vec<i32>,
    mode: Vec<i32>,
    dmode: CudaSlice<i32>,
    // amendment 2 (SPEC_WC_AMEND2.md, B7): rkind, bcount and BM0, BM1 on the host, passed at every launch
    rkind: i32,
    bcount: i32,
    bm: [f64; 18],
    dmask: CudaSlice<i32>,
    dtrig: CudaSlice<f64>,
    de: CudaSlice<f64>,
    df: [CudaSlice<f64>; 3],
    drent: CudaSlice<f64>,
}

const MAXS: usize = 4096;

impl GpuWords {
    fn new(d: Arc<Dev>) -> GpuWords {
        let s = d.stream.clone();
        GpuWords {
            carrier: -1, ns: 0, flags: 0, t_n: 0, t: 0, delta: 0.0, h: 0.0, a: 0.0, refusals: 0,
            mask: vec![0; MAXS], f: vec![[0.0; 3]; MAXS], bank: vec![[0.0; 3]; MAXS], rent: vec![0.0; MAXS],
            trig: vec![[(0.0, 0.0); 4]; MAXS], e: vec![1.0; MAXS], n: n_axis(),
            ws: 1.0, gcount: 0, mcount: 0, tab_nmodes: 0, tab_nstate: 0,
            gtab: vec![0.0; 15 * TAB_MODES], mtab: vec![0; MAXS], mode: vec![0; MAXS],
            dmode: s.alloc_zeros::<i32>(MAXS).unwrap(),
            rkind: 0, bcount: 0, bm: [0.0; 18],
            dmask: s.alloc_zeros::<i32>(MAXS).unwrap(),
            dtrig: s.alloc_zeros::<f64>(8 * MAXS).unwrap(),
            de: s.alloc_zeros::<f64>(MAXS).unwrap(),
            df: [s.alloc_zeros::<f64>(MAXS).unwrap(), s.alloc_zeros::<f64>(MAXS).unwrap(), s.alloc_zeros::<f64>(MAXS).unwrap()],
            drent: s.alloc_zeros::<f64>(MAXS).unwrap(),
            d,
        }
    }
    fn cfg(&self) -> LaunchConfig {
        let n = self.ns.max(1) as u32;
        LaunchConfig { grid_dim: (n.div_ceil(128), 1, 1), block_dim: (128, 1, 1), shared_mem_bytes: 0 }
    }
    fn upload_f(&mut self) {
        let s = self.d.stream.clone();
        for q in 0..3 {
            let v: Vec<f64> = (0..MAXS).map(|i| self.f[i][q]).collect();
            s.memcpy_htod(&v, &mut self.df[q]).unwrap();
        }
    }
    fn trig_all(&mut self) {
        if self.ns == 0 {
            return;
        }
        let s = self.d.stream.clone();
        s.memcpy_htod(&self.mask, &mut self.dmask).unwrap();
        let kind = self.carrier;
        let ns = self.ns as i32;
        let (delta, h, cfg) = (self.delta, self.h, self.cfg());
        let d = self.d.clone();
        {
            let mut b = s.launch_builder(&d.settrig);
            b.arg(&d.k).arg(&d.ex).arg(&d.gt).arg(&self.dmode).arg(&kind).arg(&ns).arg(&self.dmask).arg(&delta).arg(&h).arg(&mut self.dtrig).arg(&mut self.de);
            unsafe { b.launch(cfg).expect("wc_settrig") };
        }
        let mut tr = vec![0.0f64; 8 * MAXS];
        s.memcpy_dtoh(&self.dtrig, &mut tr).unwrap();
        s.memcpy_dtoh(&self.de, &mut self.e).unwrap();
        s.synchronize().unwrap();
        for i in 0..self.ns {
            for k in 0..4 {
                self.trig[i][k] = (tr[8 * i + 2 * k], tr[8 * i + 2 * k + 1]);
            }
        }
    }
    fn dot(&self, f: &[f64; 3]) -> f64 {
        f[0] * self.n[0] + f[1] * self.n[1] + f[2] * self.n[2]
    }
}

impl WordsEngine for GpuWords {
    /// `wc_init` (amendment 1, section 4): the header's fields reset, the record's axis bits and `s = 1.0`; every other
    /// memory (FLAV, BANK, RENT, TRIG, META, GTAB, MTAB) is kept, as the kernel keeps it.
    fn init(&mut self) {
        (self.carrier, self.ns, self.flags, self.t_n, self.t) = (-1, 0, 0, 0, 0);
        (self.delta, self.h, self.a, self.refusals) = (0.0, 0.0, 0.0, 0);
        self.n = n_axis();
        self.ws = 1.0;
        (self.gcount, self.mcount, self.tab_nmodes, self.tab_nstate) = (0, 0, 0, 0);
        // amendment 2: header bytes 0x68 .. 0x6F zeroed; BM0 and BM1 kept
        (self.rkind, self.bcount) = (0, 0);
    }
    fn params(&mut self, delta: f64, h: f64, a: f64, flags: i32, t_n: i32) -> i32 {
        let ok = delta > 0.0 && delta < 1.0 && h > 0.0 && h < 1.0 && a >= 0.0 && a < 1.0 && (0..=1).contains(&flags) && (flags == 0 || t_n >= 1);
        if !ok {
            self.refusals += 1;
            return 0;
        }
        (self.delta, self.h, self.a, self.flags, self.t_n, self.t) = (delta, h, a, flags, t_n, 0);
        self.trig_all();
        self.bcount = 0;
        1
    }
    fn set_carrier(&mut self, kind: i32) -> i32 {
        if !(0..=3).contains(&kind) {
            self.refusals += 1;
            return 0;
        }
        if kind == TABLE && (self.tab_nmodes == 0 || self.gcount != 15 * self.tab_nmodes || self.mcount != self.tab_nstate) {
            self.refusals += 1;
            return 0;
        }
        self.carrier = kind;
        self.ns = if kind == TABLE { self.tab_nstate as usize } else { nstate(kind) };
        self.t = 0;
        for i in 0..self.ns {
            self.mode[i] = match kind {
                TABLE => self.mtab[i],
                CORNERS => (i >> 1) as i32,
                _ => i as i32,
            };
            self.f[i] = self.n;
            self.mask[i] = 1;
            self.rent[i] = 0.0;
        }
        let s = self.d.stream.clone();
        s.memcpy_htod(&self.mode, &mut self.dmode).unwrap();
        if kind == TABLE {
            // GTAB into constant memory: every row the table holds, read by every thread
            let mut sym = self.d.module.get_global("wc_gtab", &s).expect("wc_gtab");
            let mut v = unsafe { sym.transmute_mut::<f64>(15 * TAB_MODES).expect("wc_gtab size") };
            s.memcpy_htod(&self.gtab, &mut v).unwrap();
        }
        s.synchronize().unwrap();
        self.upload_f();
        self.trig_all();
        self.bcount = 0;
        1
    }
    fn reads(&mut self, lo: i32, hi: i32, mask: i32) -> i32 {
        let cnt = (mask & 0xFFFF).count_ones();
        if self.carrier < 0 || lo < 0 || hi as usize > self.ns || lo >= hi || mask & !0xFFFF != 0 || cnt == 0 || cnt > 3 {
            self.refusals += 1;
            return 0;
        }
        for i in lo as usize..hi as usize {
            self.mask[i] = mask;
        }
        self.trig_all();
        1
    }
    fn beat(&mut self, pump: i32) -> f64 {
        let a = if pump == 1 { self.a } else { 0.0 };
        let moving = self.flags & 1;
        // amendment 2: kind 1 needs its matrices; a refused beat changes nothing
        if self.rkind == 1 && (if moving == 1 { self.bcount != 18 || self.t >= self.t_n as i64 } else { self.bcount < 9 }) {
            self.refusals += 1;
            return 0.0;
        }
        let (rk, bm) = (self.rkind, self.bm);
        let tf = self.t_n as f64;
        let (dl, ht, ht1) = if moving == 1 {
            let x = self.t as f64 / tf;
            let x1 = (self.t + 1) as f64 / tf;
            let h1 = if self.t + 1 >= self.t_n as i64 { 0.0 } else { 2.0 / tf * (1.5 - x1) };
            (2.0 / tf * (1.0 + x), 2.0 / tf * (1.5 - x), h1)
        } else {
            (0.0, 0.0, 0.0)
        };
        let (n0, n2, ws) = (self.n[0], self.n[2], self.ws);
        let s = self.d.stream.clone();
        let kind = self.carrier;
        let ns = self.ns as i32;
        let cfg = self.cfg();
        let d = self.d.clone();
        {
            let [f0, f1, f2] = &mut self.df;
            let mut b = s.launch_builder(&d.beatf);
            b.arg(&d.k).arg(&d.ex).arg(&d.gt).arg(&self.dmode).arg(&kind).arg(&ns).arg(&self.dmask).arg(&self.dtrig).arg(&self.de)
                .arg(f0).arg(f1).arg(f2).arg(&mut self.drent).arg(&a).arg(&moving).arg(&dl).arg(&ht).arg(&ht1)
                .arg(&rk);
            for x in bm.iter() {
                b.arg(x);
            }
            b.arg(&n0).arg(&n2).arg(&ws);
            unsafe { b.launch(cfg).expect("wc_beat") };
        }
        let mut v = vec![0.0f64; MAXS];
        for q in 0..3 {
            s.memcpy_dtoh(&self.df[q], &mut v).unwrap();
            s.synchronize().unwrap();
            for i in 0..self.ns {
                self.f[i][q] = v[i];
            }
        }
        s.memcpy_dtoh(&self.drent, &mut self.rent).unwrap();
        s.synchronize().unwrap();
        self.t += 1;
        if self.rkind == 1 && moving == 1 {
            self.bcount = 0;
        }
        let mut total = 0.0;
        for i in 0..self.ns {
            total += self.rent[i];
        }
        total
    }
    fn rho(&self, lo: usize, hi: usize) -> f64 {
        let mut s = 0.0;
        for i in lo..hi {
            s += self.dot(&self.f[i]);
        }
        s / (hi - lo) as f64
    }
    fn rent_sum(&self, lo: usize, hi: usize) -> f64 {
        let mut s = 0.0;
        for i in lo..hi {
            s += self.rent[i];
        }
        s
    }
    fn rent_set(&mut self, bits: i32) -> f64 {
        if self.carrier != CORNERS {
            self.refusals += 1;
            return 0.0;
        }
        let mut s = 0.0;
        for i in 0..16 {
            if bits >> i & 1 == 1 {
                s += self.rent[i];
            }
        }
        s
    }
    fn rho_set(&mut self, bits: i32) -> f64 {
        if self.carrier != CORNERS || bits & 0xFFFF == 0 {
            self.refusals += 1;
            return 0.0;
        }
        let mut s = 0.0;
        for i in 0..16 {
            if bits >> i & 1 == 1 {
                s += self.dot(&self.f[i]);
            }
        }
        s
    }
    fn push(&mut self, eps: f64) {
        for i in 0..self.ns {
            for q in 0..3 {
                self.f[i][q] += eps * self.n[q];
            }
        }
        self.upload_f();
    }
    fn save(&mut self) {
        for i in 0..self.ns {
            self.bank[i] = self.f[i];
        }
    }
    fn load(&mut self) {
        for i in 0..self.ns {
            self.f[i] = self.bank[i];
        }
        self.upload_f();
    }
    fn refusals(&self) -> i32 { self.refusals }
    fn nstate(&self) -> usize { self.ns }
    fn f(&self, i: usize) -> [f64; 3] { self.f[i] }
    fn rent(&self, i: usize) -> f64 { self.rent[i] }
    fn trig(&self, i: usize) -> [(f64, f64); 4] { self.trig[i] }
    fn e(&self, i: usize) -> f64 { self.e[i] }
}

/// Amendment 1's exports on the lane (SPEC_WC_AMEND1.md, WA5): refusals and counters are host logic mirrored from the kernel;
/// `wc_axis`' clears are per-thread stores to each thread's own slot; `wc_fset` and `wc_flav` are single-element copies.
impl WordsEngineA1 for GpuWords {
    fn axis(&mut self, n0: f64, n2: f64) -> i32 {
        let fin = |x: f64| x.abs() < f64::INFINITY;
        if !fin(n0) || !fin(n2) || n0 < 0.0 || n0 > 1.0 || n2.abs() > 1.0 || ((n0 * n0 + n2 * n2) - 1.0).abs() > UNIT_BAR {
            self.refusals += 1;
            return 0;
        }
        self.n = [n0, 0.0, n2];
        let ns = self.ns as i32;
        if ns > 0 {
            let s = self.d.stream.clone();
            let (cfg, d) = (self.cfg(), self.d.clone());
            {
                let [f0, f1, f2] = &mut self.df;
                let mut b = s.launch_builder(&d.clearf);
                b.arg(&ns).arg(&n0).arg(&n2).arg(f0).arg(f1).arg(f2).arg(&mut self.drent);
                unsafe { b.launch(cfg).expect("wc_axis_clear") };
            }
            s.synchronize().unwrap();
        }
        for i in 0..self.ns {
            self.f[i] = self.n;
            self.bank[i] = self.n;
            self.rent[i] = 0.0;
        }
        self.t = 0;
        self.bcount = 0;
        1
    }
    fn table(&mut self, nmodes: i32, nstate: i32) -> i32 {
        if !(1..=TAB_MODES as i32).contains(&nmodes) || !(1..=MAXS as i32).contains(&nstate) {
            self.refusals += 1;
            return 0;
        }
        (self.tab_nmodes, self.tab_nstate, self.gcount, self.mcount) = (nmodes, nstate, 0, 0);
        if self.carrier == TABLE {
            self.ns = 0;
        }
        1
    }
    fn gtab(&mut self, m: i32, s_idx: i32, g: f64) -> i32 {
        if self.tab_nmodes == 0 || m < 0 || m >= self.tab_nmodes || !(0..15).contains(&s_idx) || m * 15 + s_idx != self.gcount
            || !(g.abs() < f64::INFINITY) || g < 0.0 || g > 2.0
        {
            self.refusals += 1;
            return 0;
        }
        self.gtab[(m * 15 + s_idx) as usize] = g;
        self.gcount += 1;
        1
    }
    fn mode(&mut self, i: i32, m: i32) -> i32 {
        if self.tab_nmodes == 0 || i != self.mcount || i < 0 || i >= self.tab_nstate || m < 0 || m >= self.tab_nmodes {
            self.refusals += 1;
            return 0;
        }
        self.mtab[i as usize] = m;
        self.mcount += 1;
        1
    }
    fn wscale(&mut self, s: f64) -> i32 {
        if !(s.abs() < f64::INFINITY) || s <= 0.0 || s > 4.0 {
            self.refusals += 1;
            return 0;
        }
        self.ws = s;
        self.bcount = 0;
        1
    }
    fn fset(&mut self, i: i32, f0: f64, f1: f64, f2: f64) -> i32 {
        let fin = |x: f64| x.abs() < f64::INFINITY;
        if i < 0 || i as usize >= self.ns || !fin(f0) || !fin(f1) || !fin(f2) {
            self.refusals += 1;
            return 0;
        }
        let iu = i as usize;
        self.f[iu] = [f0, f1, f2];
        let s = self.d.stream.clone();
        for (q, v) in [f0, f1, f2].into_iter().enumerate() {
            let mut one = self.df[q].slice_mut(iu..iu + 1);
            s.memcpy_htod(&[v], &mut one).unwrap();
        }
        s.synchronize().unwrap();
        1
    }
    fn flav(&mut self, i: i32, q: i32) -> f64 {
        if i < 0 || i as usize >= self.ns || !(0..3).contains(&q) {
            self.refusals += 1;
            return 0.0;
        }
        let iu = i as usize;
        let s = self.d.stream.clone();
        let mut v = [0.0f64];
        s.memcpy_dtoh(&self.df[q as usize].slice(iu..iu + 1), &mut v).unwrap();
        s.synchronize().unwrap();
        v[0]
    }
    fn header(&self) -> Vec<u8> {
        let mut b = vec![0u8; 0x68];
        let put = |b: &mut Vec<u8>, at: usize, x: &[u8]| b[at..at + x.len()].copy_from_slice(x);
        put(&mut b, 0, &self.carrier.max(0).to_le_bytes());
        put(&mut b, 4, &(self.ns as i32).to_le_bytes());
        put(&mut b, 8, &self.flags.to_le_bytes());
        put(&mut b, 12, &self.t_n.to_le_bytes());
        put(&mut b, 16, &self.t.to_le_bytes());
        put(&mut b, 24, &self.delta.to_le_bytes());
        put(&mut b, 32, &self.h.to_le_bytes());
        put(&mut b, 40, &self.a.to_le_bytes());
        put(&mut b, 48, &self.refusals.to_le_bytes());
        put(&mut b, 64, &self.n[0].to_le_bytes());
        put(&mut b, 72, &self.n[2].to_le_bytes());
        put(&mut b, 80, &self.gcount.to_le_bytes());
        put(&mut b, 84, &self.mcount.to_le_bytes());
        put(&mut b, 88, &self.ws.to_le_bytes());
        put(&mut b, 96, &self.tab_nmodes.to_le_bytes());
        put(&mut b, 100, &self.tab_nstate.to_le_bytes());
        b
    }
}

/// Amendment 2's exports on the lane: host logic mirrored from the kernel (B7).
impl WordsEngineA2 for GpuWords {
    fn kind(&mut self, k: i32) -> i32 {
        if !(0..=1).contains(&k) {
            self.refusals += 1;
            return 0;
        }
        (self.rkind, self.bcount) = (k, 0);
        1
    }
    fn bmat(&mut self, slot: i32, q: i32, x: f64) -> i32 {
        if self.rkind != 1 || !(0..=1).contains(&slot) || !(0..=8).contains(&q) || slot * 9 + q != self.bcount || !(x.abs() < f64::INFINITY) || x.abs() > 1.0 {
            self.refusals += 1;
            return 0;
        }
        self.bm[(slot * 9 + q) as usize] = x;
        self.bcount += 1;
        1
    }
    fn t_now(&self) -> i64 { self.t }
    fn bcount(&self) -> i32 { self.bcount }
    fn header_a2(&self) -> Vec<u8> {
        let mut b = self.header();
        b.extend_from_slice(&self.rkind.to_le_bytes());
        b.extend_from_slice(&self.bcount.to_le_bytes());
        for x in self.bm.iter() {
            b.extend_from_slice(&x.to_le_bytes());
        }
        b
    }
}

fn sha256_file(
p: &str) -> String {
    std::process::Command::new("sha256sum").arg(p).output().map(|o| String::from_utf8_lossy(&o.stdout).split_whitespace().next().unwrap_or("?").to_string()).unwrap_or_else(|_| "?".into())
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let kroot = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");
    let lane = std::env::current_exe().unwrap();
    eprintln!("wcgpu: kernel_wc.wasm {}  lane {}  ptx {}", sha256_file(&format!("{}/kernel_wc.wasm", kroot)), sha256_file(lane.to_str().unwrap()),
        sha256_file(concat!(env!("CARGO_MANIFEST_DIR"), "/kernels/wc.ptx")));
    let d = Arc::new(Dev::new());
    match args.get(1).map(|s| s.as_str()) {
        Some("pins") => {
            let out = args.get(2).cloned().unwrap_or_else(|| "pinswc_lane.json".into());
            let js = pins_json(&|| GpuWords::new(d.clone()));
            std::fs::write(&out, &js).expect("write");
            let want = std::fs::read_to_string(format!("{}/pinswc.json", kroot)).expect("pinswc.json");
            let same = want == js;
            println!("WCG7: {} (lane pins {} bytes against kernel/pinswc.json {} bytes; equal byte for byte: {})", if same { "PASS" } else { "FAIL" }, js.len(), want.len(), same);
            std::process::exit(if same { 0 } else { 1 });
        }
        Some("pinsa1") => {
            // WA5 (SPEC_WC_AMEND1.md): amendment 1's pin scripts on the lane, from the rows the referee formed
            let out = args.get(2).cloned().unwrap_or_else(|| "pinswca_lane.json".into());
            let rows = Rows::from_json(&std::fs::read_to_string(format!("{}/wca_rows.json", kroot)).expect("wca_rows.json"));
            let js = pins_a1_json(&|| GpuWords::new(d.clone()), &rows);
            std::fs::write(&out, &js).expect("write");
            let want = std::fs::read_to_string(format!("{}/pinswca.json", kroot)).expect("pinswca.json");
            let same = want == js;
            let first = want.bytes().zip(js.bytes()).position(|(a, b)| a != b);
            println!("WA5: {} (lane pins {} bytes against kernel/pinswca.json {} bytes; equal byte for byte: {}{})", if same { "PASS" } else { "FAIL" }, js.len(), want.len(), same,
                first.map(|p| format!("; first difference at byte {}: lane …{}… pins …{}…", p, &js[p.saturating_sub(60)..(p + 60).min(js.len())], &want[p.saturating_sub(60)..(p + 60).min(want.len())])).unwrap_or_default());
            std::process::exit(if same { 0 } else { 1 });
        }
        Some("pinsb") => {
            // WB4 (SPEC_WC_AMEND2.md): section 5's pin scripts on the lane, from the referee's matrices
            let out = args.get(2).cloned().unwrap_or_else(|| "pinswcb_lane.json".into());
            let rows = Rows::from_json(&std::fs::read_to_string(format!("{}/wca_rows.json", kroot)).expect("wca_rows.json"));
            let bm = Bmats::from_json(&std::fs::read_to_string(format!("{}/bmats_a2.json", kroot)).expect("bmats_a2.json"));
            let js = pins_a2_json(&|| GpuWords::new(d.clone()), &rows, &bm, true);
            std::fs::write(&out, &js).expect("write");
            let want = std::fs::read_to_string(format!("{}/pinswcb.json", kroot)).expect("pinswcb.json");
            let same = want == js;
            let first = want.bytes().zip(js.bytes()).position(|(a, b)| a != b);
            println!("WB4: {} (lane pins {} bytes against kernel/pinswcb.json {} bytes; equal byte for byte: {}{})", if same { "PASS" } else { "FAIL" }, js.len(), want.len(), same,
                first.map(|p| format!("; first difference at byte {}: lane …{}… pins …{}…", p, &js[p.saturating_sub(60)..(p + 60).min(js.len())], &want[p.saturating_sub(60)..(p + 60).min(want.len())])).unwrap_or_default());
            std::process::exit(if same { 0 } else { 1 });
        }
        Some("pinsc") => {
            // WB4 (full) (SPEC_WC_AMEND3.md section 3): the section "full" on the lane, from the referee's matrices
            let out = args.get(2).cloned().unwrap_or_else(|| "pinswcc_lane.json".into());
            let rows = Rows::from_json(&std::fs::read_to_string(format!("{}/wca_rows.json", kroot)).expect("wca_rows.json"));
            let bm = holon_kernel_ref::words_pins_a3::Bmats3::from_json(&std::fs::read_to_string(format!("{}/bmats_a3.json", kroot)).expect("bmats_a3.json"));
            let js = holon_kernel_ref::words_pins_a3::pins_a3_json(&|| GpuWords::new(d.clone()), &rows, &bm);
            std::fs::write(&out, &js).expect("write");
            let want = std::fs::read_to_string(format!("{}/pinswcc.json", kroot)).expect("pinswcc.json");
            let same = want == js;
            let first = want.bytes().zip(js.bytes()).position(|(a, b)| a != b);
            println!("WB4full: {} (lane pins {} bytes against kernel/pinswcc.json {} bytes; equal byte for byte: {}{})", if same { "PASS" } else { "FAIL" }, js.len(), want.len(), same,
                first.map(|p| format!("; first difference at byte {}: lane …{}… pins …{}…", p, &js[p.saturating_sub(60)..(p + 60).min(js.len())], &want[p.saturating_sub(60)..(p + 60).min(want.len())])).unwrap_or_default());
            std::process::exit(if same { 0 } else { 1 });
        }
        Some("speed") => {
            let mut w = GpuWords::new(d.clone());
            w.params(0.02, 0.02, 0.01, 0, 1);
            w.set_carrier(0);
            for _ in 0..50 { w.beat(1); }
            let t0 = std::time::Instant::now();
            for _ in 0..500 { w.beat(1); }
            println!("WCG8 lane (reported): {:.1} us per beat (HALF16, mask {{0}}, with the per-beat download the host sums need)", t0.elapsed().as_secs_f64() / 500.0 * 1e6);
        }
        Some("stake") => {
            // WORD-COST-1's runs A (own place) and S ({0,5,10}) on CORNERS: RENT per state at held beat 4,000, as hex
            let own = [0usize, 0, 5, 10, 10, 5, 0, 0];
            for (name, s3) in [("A", false), ("S", true)] {
                let mut w = GpuWords::new(d.clone());
                w.params(0.02, 0.02, 0.01, 0, 1);
                w.set_carrier(CORNERS);
                for i in 0..16 {
                    let m = if s3 { 1 | (1 << 5) | (1 << 10) } else { 1 << own[i / 2] };
                    w.reads(i as i32, i as i32 + 1, m);
                }
                for _ in 0..4000 { w.beat(1); }
                let r: Vec<String> = (0..16).map(|i| format!("0x{:016x}", w.rent[i].to_bits())).collect();
                println!("lane run {}: {}", name, r.join(" "));
            }
        }
        _ => eprintln!("usage: wcgpu pins <out.json> | pinsa1 <out.json> | pinsb <out.json> | pinsc <out.json> | speed | stake"),
    }
}
