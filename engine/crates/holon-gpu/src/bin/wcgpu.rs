//! The WC lane (`engine/kernel/SPEC_WC.md` section 7): sections 1 and 2 on the graphics processor (kernels/wc.cu,
//! one thread per state over the structure-of-arrays flavour vectors), the host summing RENT and f . n in rising
//! index. `wcgpu pins <out.json>` runs the pin scripts of section 8 (`holon_kernel_ref::words_pins`) on the lane;
//! WCG7 holds when the file equals `kernel/pinswc.json` byte for byte. `wcgpu speed` reports beats a second.
//! Every record names the kernel's digest and the lane's.
use cudarc::driver::{CudaContext, CudaFunction, CudaSlice, CudaStream, LaunchConfig, PushKernelArg};
use cudarc::nvrtc::Ptx;
use holon_kernel_ref::words::{n_axis, nstate, table16, table2, table32, CORNERS};
use holon_kernel_ref::words_pins::{pins_json, WordsEngine};
use std::sync::Arc;

const PTX: &str = include_str!("../../kernels/wc.ptx");

struct Dev {
    stream: Arc<CudaStream>,
    settrig: CudaFunction,
    beatf: CudaFunction,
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
            k: stream.clone_htod(&kv).unwrap(),
            ex: stream.clone_htod(&ev).unwrap(),
            gt: stream.clone_htod(&g).unwrap(),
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
            carrier: -1, ns: 0, flags: 0, t_n: 1, t: 0, delta: 0.0, h: 0.0, a: 0.0, refusals: 0,
            mask: vec![0; MAXS], f: vec![[0.0; 3]; MAXS], bank: vec![[0.0; 3]; MAXS], rent: vec![0.0; MAXS],
            trig: vec![[(0.0, 0.0); 4]; MAXS], e: vec![1.0; MAXS], n: n_axis(),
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
            b.arg(&d.k).arg(&d.ex).arg(&d.gt).arg(&kind).arg(&ns).arg(&self.dmask).arg(&delta).arg(&h).arg(&mut self.dtrig).arg(&mut self.de);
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
    fn init(&mut self) {
        let d = self.d.clone();
        *self = GpuWords::new(d);
    }
    fn params(&mut self, delta: f64, h: f64, a: f64, flags: i32, t_n: i32) -> i32 {
        let ok = delta > 0.0 && delta < 1.0 && h > 0.0 && h < 1.0 && a >= 0.0 && a < 1.0 && (0..=1).contains(&flags) && (flags == 0 || t_n >= 1);
        if !ok {
            self.refusals += 1;
            return 0;
        }
        (self.delta, self.h, self.a, self.flags, self.t_n, self.t) = (delta, h, a, flags, t_n, 0);
        self.trig_all();
        1
    }
    fn set_carrier(&mut self, kind: i32) -> i32 {
        if !(0..=2).contains(&kind) {
            self.refusals += 1;
            return 0;
        }
        self.carrier = kind;
        self.ns = nstate(kind);
        self.t = 0;
        for i in 0..self.ns {
            self.f[i] = self.n;
            self.mask[i] = 1;
            self.rent[i] = 0.0;
        }
        self.upload_f();
        self.trig_all();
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
        let tf = self.t_n as f64;
        let (dl, ht, ht1) = if moving == 1 {
            let x = self.t as f64 / tf;
            let x1 = (self.t + 1) as f64 / tf;
            let h1 = if self.t + 1 >= self.t_n as i64 { 0.0 } else { 2.0 / tf * (1.5 - x1) };
            (2.0 / tf * (1.0 + x), 2.0 / tf * (1.5 - x), h1)
        } else {
            (0.0, 0.0, 0.0)
        };
        let s = self.d.stream.clone();
        let kind = self.carrier;
        let ns = self.ns as i32;
        let cfg = self.cfg();
        let d = self.d.clone();
        {
            let [f0, f1, f2] = &mut self.df;
            let mut b = s.launch_builder(&d.beatf);
            b.arg(&d.k).arg(&d.ex).arg(&d.gt).arg(&kind).arg(&ns).arg(&self.dmask).arg(&self.dtrig).arg(&self.de)
                .arg(f0).arg(f1).arg(f2).arg(&mut self.drent).arg(&a).arg(&moving).arg(&dl).arg(&ht).arg(&ht1);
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

fn sha256_file(p: &str) -> String {
    std::process::Command::new("sha256sum").arg(p).output().map(|o| String::from_utf8_lossy(&o.stdout).split_whitespace().next().unwrap_or("?").to_string()).unwrap_or_else(|_| "?".into())
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let kroot = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");
    let lane = std::env::current_exe().unwrap();
    eprintln!("wcgpu: kernel.wasm {}  lane {}  ptx {}", sha256_file(&format!("{}/kernel.wasm", kroot)), sha256_file(lane.to_str().unwrap()),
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
        _ => eprintln!("usage: wcgpu pins <out.json> | speed | stake"),
    }
}
