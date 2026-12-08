//! SPEC_S1X section 4: the host's one door to the bound functions. Every call the moved host makes to a function of section 2 comes here
//! and is answered by the backend chosen at start:
//! - `frozen`: the frozen crate itself (the instrument that ran);
//! - `platform`, `kernel`: the referee `walkx` in that mode;
//! - `table:<file>`: the kernel's (or the device's) reads, handed in as hexadecimal bits, keyed by the record that asked for them. A
//!   call whose record is not in the table is answered by the referee in kernel mode and written to the request file, so that the
//!   kernel computes it on the next pass; a run is a record of the kernel only when its pass has no such call.
//!
//! A call with a fault switch on is a plant of the campaign's own and always goes to the frozen crate.
use drift1_frozen::drift as fz;
use drift1_frozen::held_reads as fh;
use holon_kernel_ref::walkx::drift as wd;
use holon_kernel_ref::walkx::quat as wq;
use holon_kernel_ref::walkx::record::{self, Funcs, Walkx, NI, NO};
use holon_kernel_ref::walkx::trig::Mode;
use std::collections::HashMap;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Mutex, OnceLock};

pub type Q = [f64; 4];

pub enum Backend {
    Frozen,
    Walkx(Mode),
    Table(Table),
}

/// The kernel's reads: `(fn, inputs bits, LAMS bits) -> outputs`.
pub struct Table {
    pub map: HashMap<Key, [f64; NO]>,
    /// eigenphase by the bits of a quaternion the kernel returned (fns 1 and 2, `O4` of `O0..3`)
    pub omega: HashMap<[u64; 4], f64>,
    pub missing: Mutex<Vec<(u32, [f64; NI], Vec<f64>)>>,
    pub misses: AtomicUsize,
    pub hits: AtomicUsize,
}

#[derive(Clone, PartialEq, Eq, Hash, Debug)]
pub struct Key {
    pub f: u32,
    pub inp: [u64; NI],
    pub lams: Vec<u64>,
}

static BACKEND: OnceLock<Backend> = OnceLock::new();
pub fn set(b: Backend) {
    if BACKEND.set(b).is_err() {
        panic!("backend set twice");
    }
}
fn be() -> &'static Backend {
    BACKEND.get().expect("backend not set")
}
pub fn table() -> Option<&'static Table> {
    match be() {
        Backend::Table(t) => Some(t),
        _ => None,
    }
}

fn key(f: u32, inp: &[f64; NI], lams: &[f64]) -> Key {
    Key { f, inp: inp.map(|x| x.to_bits()), lams: lams.iter().map(|x| x.to_bits()).collect() }
}

/// One record through the table (or the referee in kernel mode on a miss, which is logged).
fn rec(f: u32, inp: [f64; NI], lams: &[f64]) -> [f64; NO] {
    let t = table().unwrap();
    let k = key(f, &inp, lams);
    if let Some(o) = t.map.get(&k) {
        t.hits.fetch_add(1, Ordering::Relaxed);
        return *o;
    }
    t.misses.fetch_add(1, Ordering::Relaxed);
    t.missing.lock().unwrap().push((f, inp, lams.to_vec()));
    // the record as the kernel would read it: LAMS is exactly this schedule, offset 0
    record::eval(Mode::Kernel, f, &inp, lams).unwrap()
}
fn base(k: [f64; 3]) -> [f64; NI] {
    let mut r = [0.0; NI];
    r[0] = k[0];
    r[1] = k[1];
    r[2] = k[2];
    r[3] = 1.0;
    r
}
fn refused(o: &[f64; NO]) {
    if o[NO - 1] != 0.0 {
        panic!("the kernel refused a record the host needs");
    }
}

pub fn beat(p: bool, k: [f64; 3]) -> Q {
    match be() {
        Backend::Frozen => fh::beat(p, k),
        Backend::Walkx(m) => wq::beat(*m, p, k),
        Backend::Table(_) => {
            let mut r = base(k);
            r[6] = if p { 1.0 } else { 0.0 };
            let o = rec(1, r, &[]);
            refused(&o);
            [o[0], o[1], o[2], o[3]]
        }
    }
}

pub fn omega_of(q: Q) -> f64 {
    match be() {
        Backend::Frozen => fh::omega_of(q),
        Backend::Walkx(m) => wq::omega_of(*m, q),
        Backend::Table(t) => match t.omega.get(&q.map(|x| x.to_bits())) {
            Some(w) => *w,
            None => {
                t.misses.fetch_add(1, Ordering::Relaxed);
                wq::omega_of(Mode::Kernel, q)
            }
        },
    }
}

pub fn beat_driven(k: [f64; 3], a: usize, lam: f64, fault: fz::Fault) -> Q {
    if fault != fz::Fault::NONE {
        return fz::beat_driven(k, a, lam, fault);
    }
    match be() {
        Backend::Frozen => fz::beat_driven(k, a, lam, fault),
        Backend::Walkx(m) => wd::beat_driven(*m, k, a, lam, wd::Fault::NONE),
        Backend::Table(_) => {
            let mut r = base(k);
            r[4] = a as f64;
            r[5] = lam;
            let o = rec(2, r, &[]);
            refused(&o);
            [o[0], o[1], o[2], o[3]]
        }
    }
}

fn jets_of(j: record::Jets) -> fz::OmegaJets {
    fz::OmegaJets { u0: j.u0, omega: j.omega, d1: j.d1, d2: j.d2, d3: j.d3, u1: j.u1, u2: j.u2 }
}

pub fn omega_jets(k: [f64; 3]) -> fz::OmegaJets {
    match be() {
        Backend::Frozen => fz::omega_jets(k),
        Backend::Walkx(m) => jets_of(Walkx(*m).omega_jets(k)),
        Backend::Table(_) => {
            let o = rec(4, base(k), &[]);
            refused(&o);
            let sym2 = [(0, 0), (0, 1), (0, 2), (1, 1), (1, 2), (2, 2)];
            let sym3 = [(0, 0, 0), (0, 0, 1), (0, 0, 2), (0, 1, 1), (0, 1, 2), (0, 2, 2), (1, 1, 1), (1, 1, 2), (1, 2, 2), (2, 2, 2)];
            let mut d2 = [[0.0; 3]; 3];
            let mut u2 = [[0.0; 3]; 3];
            let mut d3 = [[[0.0; 3]; 3]; 3];
            for (i, &(p, q)) in sym2.iter().enumerate() {
                d2[p][q] = o[5 + i];
                d2[q][p] = o[5 + i];
                u2[p][q] = o[24 + i];
                u2[q][p] = o[24 + i];
            }
            for (i, &(p, q, r)) in sym3.iter().enumerate() {
                for (x, y, z) in [(p, q, r), (p, r, q), (q, p, r), (q, r, p), (r, p, q), (r, q, p)] {
                    d3[x][y][z] = o[11 + i];
                }
            }
            fz::OmegaJets { omega: o[0], u0: o[1], d1: [o[2], o[3], o[4]], d2, d3, u1: [o[21], o[22], o[23]], u2 }
        }
    }
}

pub fn v_of(k: [f64; 3], fault: fz::Fault) -> [f64; 3] {
    if fault != fz::Fault::NONE {
        return fz::v_of(k, fault);
    }
    match be() {
        Backend::Frozen => fz::v_of(k, fault),
        Backend::Walkx(m) => wd::v_of(*m, k, wd::Fault::NONE),
        Backend::Table(_) => {
            let o = rec(5, base(k), &[]);
            refused(&o);
            [o[0], o[1], o[2]]
        }
    }
}

pub fn v_driven(k: [f64; 3], a: usize, lam: f64, fault: fz::Fault) -> [f64; 3] {
    if fault != fz::Fault::NONE {
        return fz::v_driven(k, a, lam, fault);
    }
    match be() {
        Backend::Frozen => fz::v_driven(k, a, lam, fault),
        Backend::Walkx(m) => wd::v_driven(*m, k, a, lam, wd::Fault::NONE),
        Backend::Table(_) => {
            let mut r = base(k);
            r[4] = a as f64;
            r[5] = lam;
            let o = rec(6, r, &[]);
            refused(&o);
            [o[0], o[1], o[2]]
        }
    }
}

pub fn c1c2(k: [f64; 3], a: usize, fault: fz::Fault) -> ([f64; 3], [f64; 3]) {
    if fault != fz::Fault::NONE {
        return fz::c1c2(k, a, fault);
    }
    match be() {
        Backend::Frozen => fz::c1c2(k, a, fault),
        Backend::Walkx(m) => wd::c1c2(*m, k, a, wd::Fault::NONE),
        Backend::Table(_) => {
            let mut r = base(k);
            r[4] = a as f64;
            let o = rec(7, r, &[]);
            refused(&o);
            ([o[0], o[1], o[2]], [o[3], o[4], o[5]])
        }
    }
}

pub fn adiabatic_disp(k: [f64; 3], a: usize, lam: &[f64]) -> [f64; 3] {
    match be() {
        Backend::Frozen => fz::adiabatic_disp(k, a, lam),
        Backend::Walkx(m) => wd::adiabatic_disp(*m, k, a, lam),
        Backend::Table(_) => {
            let mut r = base(k);
            r[4] = a as f64;
            r[9] = lam.len() as f64;
            let o = rec(8, r, lam);
            refused(&o);
            [o[0], o[1], o[2]]
        }
    }
}

pub fn exact_run(k: [f64; 3], a: usize, lam: &[f64], lam_start: f64, lam_end: f64, fault: fz::Fault) -> fz::Exact {
    if fault != fz::Fault::NONE {
        return fz::exact_run(k, a, lam, lam_start, lam_end, fault);
    }
    match be() {
        Backend::Frozen => fz::exact_run(k, a, lam, lam_start, lam_end, fault),
        Backend::Walkx(m) => {
            let e = wd::exact_run(*m, k, a, lam, lam_start, lam_end, wd::Fault::NONE);
            fz::Exact { d_tot: e.d_tot, p_minus: e.p_minus }
        }
        Backend::Table(_) => {
            let mut r = base(k);
            r[4] = a as f64;
            r[6] = lam_start;
            r[7] = lam_end;
            r[9] = lam.len() as f64;
            let o = rec(10, r, lam);
            refused(&o);
            fz::Exact { d_tot: [o[0], o[1], o[2]], p_minus: o[3] }
        }
    }
}

pub fn r_k(k: [f64; 3], a: usize, eps: f64, tau: usize, fault: fz::Fault) -> f64 {
    if fault != fz::Fault::NONE {
        return fz::r_k(k, a, eps, tau, fault);
    }
    match be() {
        Backend::Frozen => fz::r_k(k, a, eps, tau, fault),
        Backend::Walkx(m) => wd::r_k(*m, k, a, eps, tau, wd::Fault::NONE),
        Backend::Table(_) => {
            let mut r = base(k);
            r[4] = a as f64;
            r[5] = eps;
            r[6] = tau as f64;
            let o = rec(11, r, &[]);
            refused(&o);
            o[0]
        }
    }
}

pub fn r_k_lowest(k: [f64; 3], a: usize, eps: f64) -> f64 {
    match be() {
        Backend::Frozen => fz::r_k_lowest(k, a, eps),
        Backend::Walkx(m) => wd::r_k_lowest(*m, k, a, eps),
        Backend::Table(_) => {
            let mut r = base(k);
            r[4] = a as f64;
            r[5] = eps;
            let o = rec(12, r, &[]);
            refused(&o);
            o[0]
        }
    }
}

pub fn band_velocity(k: [f64; 3], a: usize, lam: f64, plus: bool) -> [f64; 3] {
    match be() {
        Backend::Frozen => fz::band_velocity(k, a, lam, plus),
        Backend::Walkx(m) => wd::band_velocity(*m, k, a, lam, plus),
        Backend::Table(_) => {
            let mut r = base(k);
            r[4] = a as f64;
            r[5] = lam;
            r[6] = if plus { 1.0 } else { 0.0 };
            let o = rec(13, r, &[]);
            refused(&o);
            [o[0], o[1], o[2]]
        }
    }
}

/// Load a table: lines `fn in0 .. in15 | lams.. | out0 ..`, every number as hexadecimal bits (trailing +0 outputs may be left out).
pub fn load_table(path: &str) -> Table {
    let mut map = HashMap::new();
    let mut omega = HashMap::new();
    if let Ok(text) = std::fs::read_to_string(path) {
        for line in text.lines() {
            let parts: Vec<&str> = line.split('|').collect();
            if parts.len() != 3 {
                continue;
            }
            let h = |s: &str| f64::from_bits(u64::from_str_radix(s, 16).expect("hex"));
            let head: Vec<&str> = parts[0].split_whitespace().collect();
            let f: u32 = head[0].parse().unwrap();
            let mut inp = [0.0; NI];
            for i in 0..NI {
                inp[i] = h(head[1 + i]);
            }
            let lams: Vec<f64> = parts[1].split_whitespace().map(h).collect();
            let outs: Vec<f64> = parts[2].split_whitespace().map(h).collect();
            // trailing +0 outputs may be left out
            let mut o = [0.0; NO];
            o[..outs.len().min(NO)].copy_from_slice(&outs[..outs.len().min(NO)]);
            if (f == 1 || f == 2) && o[NO - 1] == 0.0 {
                omega.insert([o[0], o[1], o[2], o[3]].map(|x| x.to_bits()), o[4]);
            }
            map.insert(key(f, &inp, &lams), o);
        }
    }
    Table { map, omega, missing: Mutex::new(Vec::new()), misses: AtomicUsize::new(0), hits: AtomicUsize::new(0) }
}

/// Write the requests the table could not answer: lines `fn in0 .. in15 | lams..`, deduplicated.
pub fn write_missing(path: &str) -> usize {
    let t = match table() {
        Some(t) => t,
        None => return 0,
    };
    let mut seen = std::collections::HashSet::new();
    let mut out = String::new();
    for (f, inp, lams) in t.missing.lock().unwrap().iter() {
        let k = key(*f, inp, lams);
        if !seen.insert(k) {
            continue;
        }
        out += &format!("{}", f);
        for x in inp {
            out += &format!(" {:016x}", x.to_bits());
        }
        out += " |";
        for x in lams {
            out += &format!(" {:016x}", x.to_bits());
        }
        out += "\n";
    }
    std::fs::write(path, out).unwrap();
    seen.len()
}
