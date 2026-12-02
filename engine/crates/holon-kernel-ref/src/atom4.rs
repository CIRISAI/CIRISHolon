//! The referee for S4 (`engine/kernel/SPEC_S4.md`): the atom. ACUITY-B's scene in the kernel.
//!
//! [`Mirror`] is the whole of SPEC_S4 sections 2 to 7 in Rust, with the exponential a parameter:
//! `Mirror::kernel()` uses [`exp_k`] (the kernel's own, table-driven), `Mirror::host()` uses
//! `f64::exp`. Every formula is written in exactly the SPEC's grouping and loop order, and no
//! `mul_add` is used anywhere. [`table_bytes`] is the generated segment of SPEC section 1.
//!
//! The scripts of SPEC section 9 are here too ([`run_acuity4`], [`run_fence4`], [`sweep_args`]),
//! so that `examples/pin4.rs` and `tests/kernel4_ref.rs` run the same ones.

use crate::nucleus3::{fnv_bytes, rows as nuc_rows};
use holon_chem::scalar::{Dd, Scalar};
use holon_draw::{Instance, Kind};
use holon_render::sim::{Boundary, Dims, Sim, M_H};
use std::sync::OnceLock;

/// Base of CURVE4 (two slots of `CURVE_SLOT` bytes).
pub const CURVE4_BASE: u32 = 0x1E3_0000;
/// Base of EXP4.
pub const EXP4_BASE: u32 = 0x1E3_4000;
/// Bytes of one curve slot.
pub const CURVE_SLOT: usize = 0x2000;
/// Bytes of CURVE4.
pub const CURVE_BYTES: usize = 2 * CURVE_SLOT;
/// Bytes of EXP4.
pub const EXP_BYTES: usize = 2112;
/// Rows the shared ledger holds; a post at this count traps.
pub const LEDGER_ROWS: usize = 256;
/// Bytes of one mark.
pub const MARK_BYTES: usize = 52;
/// Atoms of scene 0.
pub const N_MAX: usize = 64;
/// Rows of the composite layer.
pub const ROW_SLOTS: usize = 64;

const INV_BITS: u64 = 0x4067_1547_652b_82fe; // 0x1.71547652b82fep7
const LN2HI_BITS: u64 = 0x3f76_2e42_fefa_0000; // 0x1.62e42fefa0000p-8
const LN2LO_BITS: u64 = 0x3d0c_f79a_bc9e_3b3a; // 0x1.cf79abc9e3b3ap-47

fn put_i32(b: &mut [u8], o: usize, v: i32) {
    b[o..o + 4].copy_from_slice(&v.to_le_bytes());
}
fn put_f64(b: &mut [u8], o: usize, v: f64) {
    b[o..o + 8].copy_from_slice(&v.to_le_bytes());
}
fn get_i32(b: &[u8], o: usize) -> i32 {
    i32::from_le_bytes(b[o..o + 4].try_into().unwrap())
}
fn get_f64(b: &[u8], o: usize) -> f64 {
    f64::from_le_bytes(b[o..o + 8].try_into().unwrap())
}

// ------------------------------------------------------------------ EXP4 and exp_k

fn dd_pow(b: Dd, mut n: u32) -> Dd {
    let mut acc = Dd::ONE;
    let mut base = b;
    while n > 0 {
        if n & 1 == 1 {
            acc = acc * base;
        }
        n >>= 1;
        if n > 0 {
            base = base * base;
        }
    }
    acc
}

/// The 128 rows `(T_j, Tlo_j)` of `2^(j/128)` as a normalised double-double: `2^(1/128)` from seven
/// `Dd::sqrt` of 2, raised to `j` by `Dd` products (binary exponentiation, right to left).
pub fn exp_rows() -> Vec<(f64, f64)> {
    let mut b = Dd::from_f64(2.0);
    for _ in 0..7 {
        b = b.sqrt();
    }
    (0..128u32)
        .map(|j| {
            let p = dd_pow(b, j);
            (p.hi, p.lo)
        })
        .collect()
}

/// The 2112 bytes of EXP4 (SPEC_S4 section 1).
pub fn exp4_bytes() -> Vec<u8> {
    let mut b = vec![0u8; EXP_BYTES];
    put_f64(&mut b, 0, f64::from_bits(INV_BITS));
    put_f64(&mut b, 8, f64::from_bits(LN2HI_BITS));
    put_f64(&mut b, 16, f64::from_bits(LN2LO_BITS));
    put_f64(&mut b, 24, 0.5);
    put_f64(&mut b, 32, 1.0 / 6.0);
    put_f64(&mut b, 40, 1.0 / 24.0);
    put_f64(&mut b, 48, 1.0 / 120.0);
    for (j, (t, tlo)) in exp_rows().into_iter().enumerate() {
        put_f64(&mut b, 64 + 16 * j, t);
        put_f64(&mut b, 72 + 16 * j, tlo);
    }
    b
}

struct ExpTab {
    inv: f64,
    ln2hi: f64,
    ln2lo: f64,
    c2: f64,
    c3: f64,
    c4: f64,
    c5: f64,
    t: Vec<f64>,
    tlo: Vec<f64>,
}

fn exp_tab() -> &'static ExpTab {
    static TAB: OnceLock<ExpTab> = OnceLock::new();
    TAB.get_or_init(|| {
        let b = exp4_bytes();
        ExpTab {
            inv: get_f64(&b, 0),
            ln2hi: get_f64(&b, 8),
            ln2lo: get_f64(&b, 16),
            c2: get_f64(&b, 24),
            c3: get_f64(&b, 32),
            c4: get_f64(&b, 40),
            c5: get_f64(&b, 48),
            t: (0..128).map(|j| get_f64(&b, 64 + 16 * j)).collect(),
            tlo: (0..128).map(|j| get_f64(&b, 72 + 16 * j)).collect(),
        }
    })
}

/// The kernel's own exponential, SPEC_S4 section 3, read from EXP4's bytes. `x <= -708.0` gives `0.0`;
/// `x > 709.0` (and a NaN) panics, where the kernel executes `unreachable`.
pub fn exp_k(x: f64) -> f64 {
    if x <= -708.0 {
        return 0.0;
    }
    if x > 709.0 {
        panic!("exp_k: x > 709 (the kernel's a_exp executes unreachable)");
    }
    if x.is_nan() {
        panic!("exp_k: NaN (the kernel's a_exp traps at i64.trunc_f64_s)");
    }
    let t = exp_tab();
    let z = x * t.inv;
    let kd = z.round_ties_even();
    let ki = kd as i64;
    let r = (x - kd * t.ln2hi) - kd * t.ln2lo;
    let j = (ki & 127) as usize;
    let e = ki >> 7;
    let p = r + (r * r) * (t.c2 + r * (t.c3 + r * (t.c4 + r * t.c5)));
    let y = t.t[j] + ((t.t[j] * p) + t.tlo[j]);
    y * f64::from_bits(((e + 1023) as u64) << 52)
}

// ------------------------------------------------------------------ CURVE4

/// A `Sim` with curve `c` loaded and its clocks adopted at `n = 0`: slot 0 is the record's
/// `viewer/h2_potential.json` through `json::load_into`, slot 1 is `generate_table(sim, 0.6, 12.0, 192)`.
/// A `Sim` is large: call this on a thread with a big stack.
pub fn curve_sim(c: usize) -> Box<Sim> {
    let mut s = Box::new(Sim::empty());
    if c == 0 {
        let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../holon-render/viewer/h2_potential.json");
        let src = std::fs::read_to_string(path).expect("viewer/h2_potential.json readable");
        holon_render::json::load_into(s.table_mut(), &src).expect("the record's curve loads");
        s.adopt_table_timescale();
    } else {
        assert_eq!(holon_render::generate_table(&mut s, 0.6, 12.0, 192), 1, "generate_table");
    }
    s
}

/// `acuity_b.rs`'s `lattice(10.0)` over curve `c`: 64 atoms, box 40, the seeded velocities, `rebase`d.
pub fn lattice_sim(c: usize) -> Box<Sim> {
    const N_SIDE: usize = 4;
    let spacing = 10.0;
    let mut s = curve_sim(c);
    s.dims = Dims::Three;
    s.boundary = Boundary::Periodic;
    let edge = N_SIDE as f64 * spacing;
    s.width = edge;
    s.height = edge;
    s.depth = edge;
    let n = N_SIDE * N_SIDE * N_SIDE;
    s.resize_storage(n);
    let mut st: u64 = 0x5341_5421;
    let mut lcg = || {
        st = st.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((st >> 11) as f64) / ((1u64 << 53) as f64)
    };
    let (mut px, mut py, mut pz) = (0.0, 0.0, 0.0);
    for i in 0..n {
        let ix = i % N_SIDE;
        let iy = (i / N_SIDE) % N_SIDE;
        let iz = i / (N_SIDE * N_SIDE);
        s.atoms[i].x = (ix as f64 + 0.5) * spacing;
        s.atoms[i].y = (iy as f64 + 0.5) * spacing;
        s.atoms[i].z = (iz as f64 + 0.5) * spacing;
        s.atoms[i].vx = 2e-3 * (2.0 * lcg() - 1.0);
        s.atoms[i].vy = 2e-3 * (2.0 * lcg() - 1.0);
        s.atoms[i].vz = 2e-3 * (2.0 * lcg() - 1.0);
        px += s.atoms[i].vx;
        py += s.atoms[i].vy;
        pz += s.atoms[i].vz;
    }
    for i in 0..n {
        s.atoms[i].vx -= px / n as f64;
        s.atoms[i].vy -= py / n as f64;
        s.atoms[i].vz -= pz / n as f64;
    }
    s.sync_species();
    s.rebase();
    s
}

/// The 8192 bytes of one curve slot (SPEC_S4 section 1), read back from the loaded `PotentialTable`.
pub fn curve_slot_bytes(s: &Sim, declared: bool) -> Vec<u8> {
    let t = s.table();
    let k = t.knots();
    assert!(k <= 256, "a slot holds at most 256 knots");
    let mut b = vec![0u8; CURVE_SLOT];
    put_i32(&mut b, 0, k as i32);
    put_i32(&mut b, 4, declared as i32);
    put_f64(&mut b, 8, t.r_e);
    put_f64(&mut b, 16, t.d_e);
    put_f64(&mut b, 24, M_H);
    put_i32(&mut b, 32, 1);
    put_i32(&mut b, 36, 1);
    for i in 0..k {
        put_f64(&mut b, 128 + 8 * i, t.knot_r(i));
        put_f64(&mut b, 2176 + 8 * i, t.knot_u(i));
        put_f64(&mut b, 4224 + 8 * i, t.knot_d(i));
    }
    b
}

/// CURVE4's 16384 bytes (slot 0 then slot 1), built once on a thread with a large stack.
pub fn curve4_bytes() -> &'static [u8] {
    static CURVES: OnceLock<Vec<u8>> = OnceLock::new();
    CURVES.get_or_init(|| {
        std::thread::Builder::new()
            .stack_size(256 << 20)
            .spawn(|| {
                let mut out = Vec::with_capacity(CURVE_BYTES);
                for c in 0..2 {
                    let s = curve_sim(c);
                    out.extend_from_slice(&curve_slot_bytes(&s, c == 0));
                }
                out
            })
            .expect("spawn the table thread")
            .join()
            .expect("the table thread")
    })
}

/// The generated segment's bytes: CURVE4 (16384) followed by EXP4 (2112).
pub fn table_bytes() -> Vec<u8> {
    let mut b = curve4_bytes().to_vec();
    b.extend_from_slice(&exp4_bytes());
    b
}

#[derive(Clone)]
struct Curve {
    k: usize,
    flags: i32,
    r_e: f64,
    d_e: f64,
    m: f64,
    za: i32,
    zb: i32,
    r: Vec<f64>,
    e: Vec<f64>,
    d: Vec<f64>,
}

fn parse_curve(b: &[u8]) -> Curve {
    let k = get_i32(b, 0) as usize;
    Curve {
        k,
        flags: get_i32(b, 4),
        r_e: get_f64(b, 8),
        d_e: get_f64(b, 16),
        m: get_f64(b, 24),
        za: get_i32(b, 32),
        zb: get_i32(b, 36),
        r: (0..k).map(|i| get_f64(b, 128 + 8 * i)).collect(),
        e: (0..k).map(|i| get_f64(b, 2176 + 8 * i)).collect(),
        d: (0..k).map(|i| get_f64(b, 4224 + 8 * i)).collect(),
    }
}

// ------------------------------------------------------------------ the Mirror

#[derive(Clone, Copy)]
struct LRow {
    t: i64,
    tier: i32,
    dir: i32,
    quantity: f64,
    price: f64,
}

#[derive(Clone, Copy)]
struct Cand {
    e_prev: f64,
    defect: f64,
    row: i32,
    dwell_b: u8,
    dwell_u: u8,
    has_prev: bool,
}

impl Cand {
    fn empty() -> Cand {
        Cand { e_prev: 0.0, defect: 0.0, row: -1, dwell_b: 0, dwell_u: 0, has_prev: false }
    }
}

#[derive(Clone, Copy)]
struct Row {
    alive: bool,
    m0: usize,
    m1: usize,
    e_bond: f64,
    defect: f64,
    peak: f64,
    defect0: f64,
}

impl Row {
    fn empty() -> Row {
        Row { alive: false, m0: 0, m1: 0, e_bond: 0.0, defect: 0.0, peak: 0.0, defect0: 0.0 }
    }
}

/// A live composite row as the layer holds it.
#[derive(Clone, Copy, Debug)]
pub struct LiveRow {
    pub slot: usize,
    pub m0: usize,
    pub m1: usize,
    pub e_bond: f64,
    pub defect: f64,
    pub peak: f64,
    pub defect0: f64,
}

/// SPEC_S4 sections 2 to 7 in Rust, the exponential a parameter.
pub struct Mirror<E: Fn(f64) -> f64> {
    exp: E,
    curves: [Curve; 2],
    nuc: Vec<(i32, i32)>,
    // header
    n4: usize,
    curve4: usize,
    dt4: f64,
    m4: f64,
    l4: f64,
    steps4: i64,
    frame4: i64,
    framed4: bool,
    mark_count4: i32,
    live4: i32,
    fc: [f64; 3],
    fhalf: f64,
    e_kin4: f64,
    e_pair4: f64,
    work4: f64,
    fine4: i64,
    skip4: i64,
    trans4: i64,
    refusals4: i32,
    init_refusals4: i32,
    p0: [f64; 3],
    mom_peak4: f64,
    l0_4: f64,
    drift_peak4: f64,
    ref_peak4: f64,
    lo_a: f64,
    lo_b: f64,
    hi_a: f64,
    hi_b: f64,
    lo_lin: bool,
    hi_lin: bool,
    dt_ref4: f64,
    e_rel_max4: f64,
    k_env4: f64,
    // regions
    atoms: Vec<[f64; 6]>,
    apair: Vec<[f64; 3]>,
    relv: Vec<[f64; 3]>,
    coarse: Vec<bool>,
    coarse_prev: Vec<bool>,
    group: Vec<i32>,
    fine: Vec<bool>,
    pos0: Vec<[f64; 3]>,
    refpos: Vec<[f64; 3]>,
    pairs: Vec<(usize, usize)>,
    read: Vec<(f64, bool)>,
    r_out: Vec<f64>,
    cand: Vec<Cand>,
    rows: Vec<Row>,
    marks: Vec<u8>,
    ledger: Vec<LRow>,
}

impl Mirror<fn(f64) -> f64> {
    /// The mirror of the kernel: the exponential is [`exp_k`].
    pub fn kernel() -> Self {
        Self::with_exp(exp_k as fn(f64) -> f64)
    }
    /// The mirror of `Sim`: the exponential is the host's `f64::exp`.
    pub fn host() -> Self {
        Self::with_exp(f64::exp as fn(f64) -> f64)
    }
}

impl<E: Fn(f64) -> f64> Mirror<E> {
    /// The tables are [`curve4_bytes`]'s.
    pub fn with_exp(exp: E) -> Self {
        Self::with_tables(curve4_bytes(), exp)
    }

    /// `curve` is CURVE4's 16384 bytes.
    pub fn with_tables(curve: &[u8], exp: E) -> Self {
        assert_eq!(curve.len(), CURVE_BYTES);
        let curves = [parse_curve(&curve[..CURVE_SLOT]), parse_curve(&curve[CURVE_SLOT..])];
        let nuc = nuc_rows().iter().map(|r| (r.z, r.a)).collect();
        let mut m = Mirror {
            exp,
            curves,
            nuc,
            n4: 0,
            curve4: 0,
            dt4: 0.0,
            m4: 0.0,
            l4: 0.0,
            steps4: 0,
            frame4: 0,
            framed4: false,
            mark_count4: 0,
            live4: 0,
            fc: [0.0; 3],
            fhalf: 0.0,
            e_kin4: 0.0,
            e_pair4: 0.0,
            work4: 0.0,
            fine4: 0,
            skip4: 0,
            trans4: 0,
            refusals4: 0,
            init_refusals4: 0,
            p0: [0.0; 3],
            mom_peak4: 0.0,
            l0_4: 0.0,
            drift_peak4: 0.0,
            ref_peak4: 0.0,
            lo_a: 0.0,
            lo_b: 0.0,
            hi_a: 0.0,
            hi_b: 0.0,
            lo_lin: false,
            hi_lin: false,
            dt_ref4: 0.0,
            e_rel_max4: 0.0,
            k_env4: 0.0,
            atoms: Vec::new(),
            apair: Vec::new(),
            relv: Vec::new(),
            coarse: Vec::new(),
            coarse_prev: Vec::new(),
            group: Vec::new(),
            fine: Vec::new(),
            pos0: Vec::new(),
            refpos: vec![[0.0; 3]; N_MAX],
            pairs: Vec::new(),
            read: Vec::new(),
            r_out: Vec::new(),
            cand: Vec::new(),
            rows: vec![Row::empty(); ROW_SLOTS],
            marks: Vec::new(),
            ledger: Vec::new(),
        };
        m.a_boot();
        m
    }

    // ---------------------------------------------------------- boot and init

    /// Zero the S4 header and every S4 region, `n4 <- 0`, `ledger_count <- 0`.
    pub fn a_boot(&mut self) {
        self.clear_scene();
        self.init_refusals4 = 0;
        self.ref_peak4 = 0.0;
        self.refpos = vec![[0.0; 3]; N_MAX];
    }

    /// The header and every region but REF4, `init_refusals4` and `ref_peak4`.
    fn clear_scene(&mut self) {
        self.n4 = 0;
        self.curve4 = 0;
        self.dt4 = 0.0;
        self.m4 = 0.0;
        self.l4 = 0.0;
        self.steps4 = 0;
        self.frame4 = 0;
        self.framed4 = false;
        self.mark_count4 = 0;
        self.live4 = 0;
        self.fc = [0.0; 3];
        self.fhalf = 0.0;
        self.e_kin4 = 0.0;
        self.e_pair4 = 0.0;
        self.work4 = 0.0;
        self.fine4 = 0;
        self.skip4 = 0;
        self.trans4 = 0;
        self.refusals4 = 0;
        self.p0 = [0.0; 3];
        self.mom_peak4 = 0.0;
        self.l0_4 = 0.0;
        self.drift_peak4 = 0.0;
        self.lo_a = 0.0;
        self.lo_b = 0.0;
        self.hi_a = 0.0;
        self.hi_b = 0.0;
        self.lo_lin = false;
        self.hi_lin = false;
        self.dt_ref4 = 0.0;
        self.e_rel_max4 = 0.0;
        self.k_env4 = 0.0;
        self.atoms.clear();
        self.apair.clear();
        self.relv.clear();
        self.coarse.clear();
        self.coarse_prev.clear();
        self.group.clear();
        self.fine.clear();
        self.pos0.clear();
        self.pairs.clear();
        self.read.clear();
        self.r_out.clear();
        self.cand.clear();
        self.rows = vec![Row::empty(); ROW_SLOTS];
        self.marks.clear();
        self.ledger.clear();
    }

    /// `a_init(curve, z, a, scene)`: 1 on success, 0 when refused (`init_refusals4 + 1`, nothing else changes).
    pub fn a_init(&mut self, curve: i32, z: i32, a: i32, scene: i32) -> i32 {
        let refused = curve < 0
            || curve > 1
            || scene < 0
            || scene > 1
            || !self.nuc.iter().any(|&(nz, na)| nz == z && na == a)
            || self.curves[curve as usize].za != z
            || self.curves[curve as usize].zb != z;
        if refused {
            self.init_refusals4 += 1;
            return 0;
        }
        self.clear_scene();
        self.curve4 = curve as usize;
        self.m4 = self.curves[self.curve4].m;
        // the tails (build_extrapolations)
        {
            let c = &self.curves[self.curve4];
            let kn = c.k;
            let (a0, d0) = (c.e[0], c.d[0]);
            let lo_b = (-d0) / a0;
            let (an, dn) = (c.e[kn - 1], c.d[kn - 1]);
            let hi_b = (-dn) / an;
            if a0.abs() > 0.0 && lo_b > 0.0 && lo_b.is_finite() {
                self.lo_a = a0;
                self.lo_b = lo_b;
                self.lo_lin = false;
            } else {
                self.lo_lin = true;
            }
            if an.abs() > 0.0 && hi_b > 0.0 && hi_b.is_finite() {
                self.hi_a = an;
                self.hi_b = hi_b;
                self.hi_lin = false;
            } else {
                self.hi_lin = true;
            }
        }
        let mu0 = 0.5 * self.m4;
        let r_e = self.curves[self.curve4].r_e;
        let k_e = self.eval(r_e).2.abs();
        self.dt_ref4 = (core::f64::consts::TAU / (k_e / mu0).sqrt()) / 64.0;
        self.dt4 = self.dt_ref4;
        self.e_rel_max4 = f64::NEG_INFINITY;
        self.k_env4 = 0.0;
        // the scene
        if scene == 0 {
            self.n4 = 64;
            self.l4 = 40.0;
            let mut st: u64 = 0x5341_5421;
            let mut lcg = || {
                st = st.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
                ((st >> 11) as f64) / 9007199254740992.0
            };
            let (mut px, mut py, mut pz) = (0.0f64, 0.0f64, 0.0f64);
            let mut atoms: Vec<[f64; 6]> = Vec::with_capacity(64);
            for i in 0..64usize {
                let x = ((i % 4) as f64 + 0.5) * 10.0;
                let y = (((i / 4) % 4) as f64 + 0.5) * 10.0;
                let z = ((i / 16) as f64 + 0.5) * 10.0;
                let vx = 2e-3 * ((2.0 * lcg()) - 1.0);
                let vy = 2e-3 * ((2.0 * lcg()) - 1.0);
                let vz = 2e-3 * ((2.0 * lcg()) - 1.0);
                px = px + vx;
                py = py + vy;
                pz = pz + vz;
                atoms.push([x, y, z, vx, vy, vz]);
            }
            for at in atoms.iter_mut() {
                at[3] = at[3] - (px / 64.0);
                at[4] = at[4] - (py / 64.0);
                at[5] = at[5] - (pz / 64.0);
            }
            self.atoms = atoms;
        } else {
            self.n4 = 2;
            self.l4 = 40.0;
            self.atoms = vec![[19.25, 20.0, 20.0, 1e-3, 0.0, 0.0], [20.75, 20.0, 20.0, -1e-3, 0.0, 0.0]];
        }
        let n = self.n4;
        self.apair = vec![[0.0; 3]; n];
        self.relv = vec![[0.0; 3]; n];
        self.coarse = vec![false; n];
        self.coarse_prev = vec![false; n];
        self.group = vec![-1; n];
        self.fine = vec![false; n];
        self.pos0 = self.atoms.iter().map(|a| [a[0], a[1], a[2]]).collect();
        self.pairs.clear();
        for i in 0..n {
            for j in (i + 1)..n {
                self.pairs.push((i, j));
            }
        }
        self.cand = vec![Cand::empty(); self.pairs.len()];
        self.a_forces();
        self.e_kin4 = self.a_kin();
        self.l0_4 = (self.e_kin4 + self.e_pair4) - self.work4;
        self.p0 = self.a_mom();
        self.readings();
        self.a_envelope();
        1
    }

    /// Sets the box and `framed4`.
    pub fn a_set_frame(&mut self, cx: f64, cy: f64, cz: f64, half: f64) {
        self.fc = [cx, cy, cz];
        self.fhalf = half;
        self.framed4 = true;
    }

    fn inside(&self, p: [f64; 3]) -> bool {
        (p[0] - self.fc[0]).abs() <= self.fhalf
            && (p[1] - self.fc[1]).abs() <= self.fhalf
            && (p[2] - self.fc[2]).abs() <= self.fhalf
    }

    // ---------------------------------------------------------- the law

    /// `$a_eval(r) -> (U, S, C)` on the carried slot (SPEC_S4 section 3).
    pub fn eval(&self, r: f64) -> (f64, f64, f64) {
        let c = &self.curves[self.curve4];
        let kn = c.k;
        if r <= c.r[0] {
            let dr = r - c.r[0];
            if self.lo_lin {
                return (c.e[0] + c.d[0] * dr, c.d[0], 0.0);
            }
            let ex = (self.exp)((-self.lo_b) * dr);
            let v = self.lo_a * ex;
            return (v, (-self.lo_b) * v, (self.lo_b * self.lo_b) * v);
        }
        if r >= c.r[kn - 1] {
            let dr = r - c.r[kn - 1];
            if self.hi_lin {
                return (c.e[kn - 1] + c.d[kn - 1] * dr, c.d[kn - 1], 0.0);
            }
            let ex = (self.exp)((-self.hi_b) * dr);
            let v = self.hi_a * ex;
            return (v, (-self.hi_b) * v, (self.hi_b * self.hi_b) * v);
        }
        let mut lo = 0usize;
        let mut hi = kn - 1;
        while hi - lo > 1 {
            let mid = (lo + hi) / 2;
            if r < c.r[mid] {
                hi = mid;
            } else {
                lo = mid;
            }
        }
        let i = lo;
        let h = c.r[i + 1] - c.r[i];
        let t = (r - c.r[i]) / h;
        let t2 = t * t;
        let t3 = t2 * t;
        let (e0, e1) = (c.e[i], c.e[i + 1]);
        let (d0, d1) = (c.d[i], c.d[i + 1]);
        let h00 = ((2.0 * t3) - (3.0 * t2)) + 1.0;
        let h10 = (t3 - (2.0 * t2)) + t;
        let h01 = ((-2.0) * t3) + (3.0 * t2);
        let h11 = t3 - t2;
        let u = (((h00 * e0) + ((h10 * h) * d0)) + (h01 * e1)) + ((h11 * h) * d1);
        let g00 = (6.0 * t2) - (6.0 * t);
        let g10 = ((3.0 * t2) - (4.0 * t)) + 1.0;
        let g01 = ((-6.0) * t2) + (6.0 * t);
        let g11 = (3.0 * t2) - (2.0 * t);
        let s = ((((g00 * e0) + (g01 * e1)) / h) + (g10 * d0)) + (g11 * d1);
        let c00 = (12.0 * t) - 6.0;
        let c10 = (6.0 * t) - 4.0;
        let c01 = ((-12.0) * t) + 6.0;
        let c11 = (6.0 * t) - 2.0;
        let cv = (((c00 * e0) + (c01 * e1)) / (h * h)) + (((c10 * d0) + (c11 * d1)) / h);
        (u, s, cv)
    }

    fn delta1(&self, a: f64, b: f64) -> f64 {
        let d = b - a;
        let q = d / self.l4;
        let t = q.trunc();
        let s = q - t;
        let rq = if s >= 0.5 {
            t + 1.0
        } else if s <= -0.5 {
            t - 1.0
        } else {
            t
        };
        d - self.l4 * rq
    }

    /// `$a_delta` on all three axes.
    pub fn delta(&self, a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
        [self.delta1(a[0], b[0]), self.delta1(a[1], b[1]), self.delta1(a[2], b[2])]
    }

    fn wrap1(&self, mut x: f64) -> f64 {
        while x >= self.l4 {
            x = x - self.l4;
        }
        while x < 0.0 {
            x = x + self.l4;
        }
        x
    }

    /// `$a_kin`.
    fn a_kin(&self) -> f64 {
        let mut e = 0.0;
        for a in &self.atoms {
            e = e + (0.5 * self.m4) * (((a[3] * a[3]) + (a[4] * a[4])) + (a[5] * a[5]));
        }
        e
    }

    /// `$a_mom`.
    fn a_mom(&self) -> [f64; 3] {
        let mut p = [0.0f64; 3];
        for a in &self.atoms {
            p[0] = p[0] + self.m4 * a[3];
            p[1] = p[1] + self.m4 * a[4];
            p[2] = p[2] + self.m4 * a[5];
        }
        p
    }

    fn pos(&self, i: usize) -> [f64; 3] {
        [self.atoms[i][0], self.atoms[i][1], self.atoms[i][2]]
    }

    fn ledger_post(&mut self, dir: i32, quantity: f64, price: f64) {
        if self.ledger.len() >= LEDGER_ROWS {
            panic!("ledger_post at ledger_count = 256 (the kernel executes unreachable)");
        }
        self.ledger.push(LRow { t: self.steps4, tier: 4, dir, quantity, price });
    }

    // ---------------------------------------------------------- the step

    fn kick(&mut self) {
        let hk = (0.5 * self.dt4) / self.m4;
        let n = self.n4;
        for i in 0..n {
            if self.framed4 && self.coarse[i] {
                continue;
            }
            for ax in 0..3 {
                self.atoms[i][3 + ax] = self.atoms[i][3 + ax] + hk * (self.apair[i][ax] + 0.0);
            }
        }
        if !self.framed4 {
            return;
        }
        let mut done = vec![false; n];
        for i in 0..n {
            if !self.coarse[i] || done[i] {
                continue;
            }
            let members: Vec<usize> = if self.group[i] < 0 {
                vec![i]
            } else {
                (0..n).filter(|&m| self.group[m] == self.group[i] && self.coarse[m]).collect()
            };
            let mut f = [0.0f64; 3];
            let mut mt = 0.0f64;
            for &m in &members {
                f[0] = f[0] + (self.apair[m][0] + 0.0);
                f[1] = f[1] + (self.apair[m][1] + 0.0);
                f[2] = f[2] + (self.apair[m][2] + 0.0);
                mt = mt + self.m4;
            }
            let h = (0.5 * self.dt4) / mt;
            let a = [h * f[0], h * f[1], h * f[2]];
            for &m in &members {
                for ax in 0..3 {
                    self.atoms[m][3 + ax] = self.atoms[m][3 + ax] + a[ax];
                }
                done[m] = true;
            }
        }
    }

    fn a_step(&mut self) {
        if self.framed4 {
            self.a_refresh();
        }
        self.kick();
        let dt = self.dt4;
        let n = self.n4;
        for i in 0..n {
            for ax in 0..3 {
                self.atoms[i][ax] = self.atoms[i][ax] + dt * self.atoms[i][3 + ax];
            }
        }
        for i in 0..n {
            for ax in 0..3 {
                self.atoms[i][ax] = self.wrap1(self.atoms[i][ax]);
            }
        }
        self.a_forces();
        self.kick();
        self.e_kin4 = self.a_kin();
        self.steps4 += 1;
        let drift = (((self.e_kin4 + self.e_pair4) - self.work4) - self.l0_4).abs();
        self.drift_peak4 = self.drift_peak4.max(drift);
    }

    fn pair_r(&self, d: [f64; 3]) -> f64 {
        (((d[0] * d[0]) + (d[1] * d[1])) + (d[2] * d[2])).sqrt().max(1e-9)
    }

    fn a_forces(&mut self) {
        for a in self.apair.iter_mut() {
            *a = [0.0; 3];
        }
        self.e_pair4 = 0.0;
        let framed = self.framed4;
        let (mut pe_in, mut pe_out) = (0.0f64, 0.0f64);
        let mut cnt_io: i64 = 0;
        for k in 0..self.pairs.len() {
            let (i, j) = self.pairs[k];
            let d = self.delta(self.pos(i), self.pos(j));
            let r = self.pair_r(d);
            let mut accumulate = true;
            if framed {
                let now = self.coarse[i] && self.coarse[j];
                let was = self.coarse_prev[i] && self.coarse_prev[j];
                if now && was {
                    self.skip4 += 1;
                    continue;
                } else if now && !was {
                    pe_out = pe_out + self.eval(r).0;
                    self.skip4 += 1;
                    cnt_io += 1;
                    continue;
                } else if !now && was {
                    cnt_io += 1;
                    self.fine4 += 1;
                    let u = self.accumulate(i, j, d, r);
                    pe_in = pe_in + u;
                    accumulate = false;
                } else {
                    self.fine4 += 1;
                }
            }
            if accumulate {
                self.accumulate(i, j, d, r);
            }
        }
        if framed {
            self.work4 = self.work4 + (pe_in - pe_out);
            if cnt_io > 0 {
                self.ledger_post(3, pe_in - pe_out, cnt_io as f64);
            }
            self.coarse_prev = self.coarse.clone();
        }
    }

    /// Accumulate one pair; returns `U`.
    fn accumulate(&mut self, i: usize, j: usize, d: [f64; 3], r: f64) -> f64 {
        let (u, s, _) = self.eval(r);
        self.e_pair4 = self.e_pair4 + u;
        let g = s / r;
        let f = [g * d[0], g * d[1], g * d[2]];
        for ax in 0..3 {
            self.apair[i][ax] = self.apair[i][ax] + f[ax];
        }
        for ax in 0..3 {
            self.apair[j][ax] = self.apair[j][ax] - f[ax];
        }
        u
    }

    /// Coarsen and refine, closed or refused.
    fn a_refresh(&mut self) {
        let n = self.n4;
        for i in 0..n {
            self.fine[i] = self.inside(self.pos(i));
            self.group[i] = -1;
        }
        for s in 0..ROW_SLOTS {
            if !self.rows[s].alive {
                continue;
            }
            let (m0, m1) = (self.rows[s].m0, self.rows[s].m1);
            self.group[m0] = s as i32;
            self.group[m1] = s as i32;
            let (f0, f1) = (self.fine[m0], self.fine[m1]);
            if f0 != f1 {
                self.refusals4 += 1;
            }
            if f0 || f1 {
                self.fine[m0] = true;
                self.fine[m1] = true;
            }
        }
        let before = self.e_kin4 + self.e_pair4;
        let mut done = vec![false; n];
        let (mut tc, mut tf) = (0i64, 0i64);
        for i in 0..n {
            if done[i] {
                continue;
            }
            let gc = !self.fine[i] && !self.coarse[i];
            let gf = self.fine[i] && self.coarse[i];
            if !(gc || gf) {
                done[i] = true;
                continue;
            }
            let members: Vec<usize> = if self.group[i] < 0 {
                vec![i]
            } else {
                let row = self.rows[self.group[i] as usize];
                vec![row.m0, row.m1]
            };
            if gc {
                let mut p = [0.0f64; 3];
                let mut mt = 0.0f64;
                for &m in &members {
                    p[0] = p[0] + self.m4 * self.atoms[m][3];
                    p[1] = p[1] + self.m4 * self.atoms[m][4];
                    p[2] = p[2] + self.m4 * self.atoms[m][5];
                    mt = mt + self.m4;
                }
                let vc = [p[0] / mt, p[1] / mt, p[2] / mt];
                for &m in &members {
                    for ax in 0..3 {
                        self.relv[m][ax] = self.atoms[m][3 + ax] - vc[ax];
                        self.atoms[m][3 + ax] = vc[ax];
                    }
                    self.coarse[m] = true;
                    done[m] = true;
                    tc += 1;
                }
            } else {
                for &m in &members {
                    for ax in 0..3 {
                        self.atoms[m][3 + ax] = self.atoms[m][3 + ax] + self.relv[m][ax];
                        self.relv[m][ax] = 0.0;
                    }
                    self.coarse[m] = false;
                    done[m] = true;
                    tf += 1;
                }
            }
        }
        if tc + tf > 0 {
            self.e_kin4 = self.a_kin();
            let de = (self.e_kin4 + self.e_pair4) - before;
            self.work4 = self.work4 + de;
            self.trans4 += tc + tf;
            let dir = if tf == 0 {
                1
            } else if tc == 0 {
                2
            } else {
                4
            };
            self.ledger_post(dir, de, (tc + tf) as f64);
        }
    }

    // ---------------------------------------------------------- the frame

    /// The outer turning point (`table.rs:520`).
    fn outer(&self, e_rel: f64, l2: f64, mu: f64, r: f64) -> f64 {
        if e_rel >= 0.0 {
            return f64::INFINITY;
        }
        let ueff = |rho: f64| self.eval(rho).0 + l2 / (((2.0 * mu) * rho) * rho);
        let mut lo = r.max(self.curves[self.curve4].r[0]);
        if ueff(lo) > e_rel {
            return lo;
        }
        let mut hi = 2.0 * lo;
        let mut found = false;
        for _ in 0..64 {
            if hi > 200.0 {
                break;
            }
            if ueff(hi) > e_rel {
                found = true;
                break;
            }
            lo = hi;
            hi = hi * 1.5;
        }
        if !found {
            return f64::INFINITY;
        }
        for _ in 0..80 {
            let mid = 0.5 * (lo + hi);
            if ueff(mid) > e_rel {
                hi = mid;
            } else {
                lo = mid;
            }
        }
        0.5 * (lo + hi)
    }

    /// The pair readings of `$a_close` (also taken at init).
    fn readings(&mut self) {
        let mu = (self.m4 * self.m4) / (self.m4 + self.m4);
        self.read.clear();
        self.r_out.clear();
        for k in 0..self.pairs.len() {
            let (i, j) = self.pairs[k];
            let d = self.delta(self.pos(i), self.pos(j));
            let r = self.pair_r(d);
            let w = [
                self.atoms[j][3] - self.atoms[i][3],
                self.atoms[j][4] - self.atoms[i][4],
                self.atoms[j][5] - self.atoms[i][5],
            ];
            let ke = (0.5 * mu) * (((w[0] * w[0]) + (w[1] * w[1])) + (w[2] * w[2]));
            let e_rel = ke + self.eval(r).0;
            let lx = mu * ((d[1] * w[2]) - (d[2] * w[1]));
            let ly = mu * ((d[2] * w[0]) - (d[0] * w[2]));
            let lz = mu * ((d[0] * w[1]) - (d[1] * w[0]));
            let l2 = ((lx * lx) + (ly * ly)) + (lz * lz);
            let r_out = self.outer(e_rel, l2, mu, r);
            self.read.push((e_rel, e_rel < 0.0 && r < r_out));
            self.r_out.push(r_out);
        }
    }

    /// The inner turning point (`table.rs:446`).
    fn inner(&self, e: f64) -> f64 {
        let c = &self.curves[self.curve4];
        let hi = c.r_e.max(c.r[0]);
        let mut lo = hi;
        for _ in 0..200 {
            let nx = lo * 0.9;
            if nx < 1e-4 {
                return nx;
            }
            if self.eval(nx).0 > e {
                lo = nx;
                break;
            }
            lo = nx;
        }
        let mut a = lo;
        let mut b = hi;
        for _ in 0..80 {
            let mid = 0.5 * (a + b);
            if self.eval(mid).0 > e {
                a = mid;
            } else {
                b = mid;
            }
        }
        0.5 * (a + b)
    }

    /// `$a_envelope`: the curvature envelope and the dt refinement (`table.rs:494`, `clock.rs:214-270`).
    fn a_envelope(&mut self) {
        let mut e = self.e_rel_max4;
        for p in &self.read {
            if p.0 > e {
                e = p.0;
            }
        }
        if e <= self.e_rel_max4 && self.k_env4 > 0.0 {
            return;
        }
        self.e_rel_max4 = e;
        let r_in = self.inner(e);
        let mut k = self.eval(r_in).2.abs();
        let kn = self.curves[self.curve4].k;
        for i in 0..kn {
            let ri = self.curves[self.curve4].r[i];
            if ri >= r_in {
                k = k.max(self.eval(ri).2.abs());
                if i > 0 {
                    k = k.max(self.eval(ri - 1e-9).2.abs());
                }
            }
        }
        self.k_env4 = k;
        let mu0 = 0.5 * self.m4;
        let omega = (k / mu0).sqrt();
        self.dt4 = self.dt_ref4;
        if omega > 0.0 {
            for _ in 0..20 {
                if omega * self.dt4 <= core::f64::consts::TAU / 64.0 {
                    break;
                }
                self.dt4 = self.dt4 * 0.5;
            }
        }
    }

    /// `$a_close`: one per frame.
    fn a_close(&mut self) {
        self.frame4 += 1;
        self.readings();
        self.a_envelope();
        let m = self.a_mom();
        let q = [m[0] - self.p0[0], m[1] - self.p0[1], m[2] - self.p0[2]];
        let res = (((q[0] * q[0]) + (q[1] * q[1])) + (q[2] * q[2])).sqrt();
        self.mom_peak4 = self.mom_peak4.max(res);
        self.layer();
    }

    /// `HolonLayer::step_boundary` on the complete list.
    fn layer(&mut self) {
        let np = self.pairs.len();
        let n = self.n4;
        let dabs = self.curves[self.curve4].d_e.abs();
        let scale = if dabs > 0.0 { dabs } else { 1.0 };
        // (1) defect and dwell
        for k in 0..np {
            let (e, bonded) = self.read[k];
            let c = &mut self.cand[k];
            c.defect = if c.has_prev { (e - c.e_prev).abs() / scale } else { f64::INFINITY };
            c.e_prev = e;
            c.has_prev = true;
            if bonded {
                c.dwell_b = c.dwell_b.saturating_add(1);
                c.dwell_u = 0;
            } else {
                c.dwell_u = c.dwell_u.saturating_add(1);
                c.dwell_b = 0;
            }
        }
        // (2) rows follow their pair, and dissolve
        for k in 0..np {
            let row = self.cand[k].row;
            if row < 0 {
                continue;
            }
            let rs = row as usize;
            let defect = self.cand[k].defect;
            {
                let r = &mut self.rows[rs];
                r.e_bond = self.read[k].0;
                r.defect = defect;
                if defect.is_finite() && defect > r.peak {
                    r.peak = defect;
                }
            }
            if self.cand[k].dwell_u >= 3 {
                self.rows[rs].alive = false;
                self.cand[k].row = -1;
                self.live4 -= 1;
            }
        }
        // (3) form rows, most bound first
        let mut taken = vec![false; n];
        for k in 0..np {
            if self.cand[k].row >= 0 {
                let (i, j) = self.pairs[k];
                taken[i] = true;
                taken[j] = true;
            }
        }
        let mut elig: Vec<usize> = Vec::new();
        for k in 0..np {
            let (i, j) = self.pairs[k];
            let c = &self.cand[k];
            if c.row >= 0 || !self.read[k].1 || taken[i] || taken[j] {
                continue;
            }
            if c.dwell_b < 3 {
                continue;
            }
            if !(c.defect.is_finite() && c.defect <= 1e-2) {
                continue;
            }
            elig.push(k);
        }
        let ne = elig.len();
        for a in 0..ne {
            let mut best = a;
            for b in (a + 1)..ne {
                if self.read[elig[b]].0 < self.read[elig[best]].0 {
                    best = b;
                }
            }
            elig.swap(a, best);
        }
        for idx in 0..ne {
            let k = elig[idx];
            let (i, j) = self.pairs[k];
            if taken[i] || taken[j] {
                continue;
            }
            let slot = (0..ROW_SLOTS).find(|&s| !self.rows[s].alive).expect("a free row slot");
            let d = self.cand[k].defect;
            self.rows[slot] =
                Row { alive: true, m0: i, m1: j, e_bond: self.read[k].0, defect: d, peak: d, defect0: d };
            self.cand[k].row = slot as i32;
            taken[i] = true;
            taken[j] = true;
            self.live4 += 1;
        }
    }

    /// `a_frame(nf)`: `nf` times 64 substeps and a close, then the marks; returns the mark count.
    pub fn a_frame(&mut self, nf: i32) -> i32 {
        if self.n4 == 0 {
            return 0;
        }
        for _ in 0..nf {
            for _ in 0..64 {
                self.a_step();
            }
            self.a_close();
        }
        self.a_marks();
        self.mark_count4
    }

    /// `a_snapshot()`: positions to REF4, `ref_peak4 <- a_peak`.
    pub fn a_snapshot(&mut self) {
        for i in 0..self.n4 {
            self.refpos[i] = self.pos(i);
        }
        self.ref_peak4 = self.a_peak();
    }

    // ---------------------------------------------------------- marks

    fn flags_or_declared(&self, buf: &mut Vec<u8>) {
        if self.curves[self.curve4].flags & 1 != 0 {
            let n = buf.len();
            buf[n - 2] |= 4;
        }
    }

    fn a_marks(&mut self) {
        self.marks.clear();
        self.mark_count4 = 0;
        let n = self.n4;
        let c = 0.5 * self.l4;
        let mut marks: Vec<u8> = Vec::with_capacity(128 * MARK_BYTES);
        let mut count = 0i32;
        // fine atoms, untagged
        for i in 0..n {
            if self.coarse[i] {
                continue;
            }
            let a = self.atoms[i];
            let mut m = Instance::new(
                Kind::Sphere,
                [(a[0] - c) as f32, (a[1] - c) as f32, (a[2] - c) as f32],
                [0.5, 0.5, 0.5],
            );
            m.aux = [a[3] as f32, a[4] as f32, a[5] as f32];
            m.rgba = [255, 255, 255, 255];
            m.tag = 0;
            m.pack_as(&mut marks, false);
            self.flags_or_declared(&mut marks);
            count += 1;
        }
        // one tagged mark per composite, by its lowest member
        let mut row_of: Vec<i32> = vec![-1; n];
        let mut is_m1 = vec![false; n];
        for s in 0..ROW_SLOTS {
            if self.rows[s].alive {
                row_of[self.rows[s].m0] = s as i32;
                is_m1[self.rows[s].m1] = true;
            }
        }
        for i in 0..n {
            if is_m1[i] {
                continue;
            }
            let (q, size, aux) = if row_of[i] < 0 {
                (self.pos(i), 1.0f32, [1.0f32, 0.0, 0.0])
            } else {
                let row = self.rows[row_of[i] as usize];
                let p0 = self.pos(row.m0);
                let d = self.delta(p0, self.pos(row.m1));
                (
                    [p0[0] + 0.5 * d[0], p0[1] + 0.5 * d[1], p0[2] + 0.5 * d[2]],
                    2.0f32,
                    [2.0f32, row.defect as f32, 0.0],
                )
            };
            let mut m = Instance::new(
                Kind::Sphere,
                [(q[0] - c) as f32, (q[1] - c) as f32, (q[2] - c) as f32],
                [size, size, size],
            );
            m.aux = aux;
            m.rgba = [255, 255, 255, 255];
            m.tag = 1 + i as u32;
            m.pin = true;
            m.pack_as(&mut marks, self.coarse[i]);
            self.flags_or_declared(&mut marks);
            count += 1;
        }
        assert!(count as usize <= 128);
        self.marks = marks;
        self.mark_count4 = count;
    }

    // ---------------------------------------------------------- exports

    pub fn a_exp(&self, x: f64) -> f64 {
        (self.exp)(x)
    }
    /// Max over live rows of `peak`, from 0.0, slot order.
    pub fn a_peak(&self) -> f64 {
        let mut p = 0.0f64;
        for r in &self.rows {
            if r.alive {
                p = p.max(r.peak);
            }
        }
        p
    }
    /// The observed atoms' rms against REF4.
    pub fn a_rms(&self) -> f64 {
        let mut sq = 0.0f64;
        let mut count = 0usize;
        for i in 0..self.n4 {
            if self.inside(self.pos0[i]) {
                let d = self.delta(self.refpos[i], self.pos(i));
                sq = sq + (((d[0] * d[0]) + (d[1] * d[1])) + (d[2] * d[2]));
                count += 1;
            }
        }
        (sq / (count as f64)).sqrt()
    }
    pub fn a_ref_peak(&self) -> f64 {
        self.ref_peak4
    }
    pub fn a_dt(&self) -> f64 {
        if self.n4 == 0 { 0.0 } else { self.dt4 }
    }
    /// The carried slot's own `d_e` (signed, as stored).
    pub fn a_d_e(&self) -> f64 {
        if self.n4 == 0 { 0.0 } else { self.curves[self.curve4].d_e }
    }
    pub fn a_e_kin(&self) -> f64 {
        self.e_kin4
    }
    pub fn a_e_pair(&self) -> f64 {
        self.e_pair4
    }
    pub fn a_work(&self) -> f64 {
        self.work4
    }
    pub fn a_drift_peak(&self) -> f64 {
        self.drift_peak4
    }
    pub fn a_mom_peak(&self) -> f64 {
        self.mom_peak4
    }
    /// `sim.rs:1647`.
    pub fn a_mom_bound(&self) -> f64 {
        if self.n4 == 0 {
            return 0.0;
        }
        let mut s = 0.0f64;
        for a in &self.atoms {
            s = s + self.m4 * ((a[3] * a[3] + a[4] * a[4]) + a[5] * a[5]).sqrt();
        }
        ((8.0 * (self.steps4.max(1) as f64)) * 2.220446049250313e-16) * s.max(1e-12)
    }
    pub fn a_n(&self) -> i32 {
        self.n4 as i32
    }
    pub fn a_live(&self) -> i32 {
        self.live4
    }
    pub fn a_refusals(&self) -> i32 {
        self.refusals4
    }
    pub fn a_init_refusals(&self) -> i32 {
        self.init_refusals4
    }
    pub fn a_steps(&self) -> i64 {
        self.steps4
    }
    pub fn a_fine(&self) -> i64 {
        self.fine4
    }
    pub fn a_skip(&self) -> i64 {
        self.skip4
    }
    pub fn a_transitions(&self) -> i64 {
        self.trans4
    }
    /// FNV-1a over ATOMS4 `[0, n4 * 48)`.
    pub fn a_atoms_digest(&self) -> u64 {
        fnv_bytes(&self.atoms_bytes())
    }
    /// FNV-1a over MARKS4 `[0, mark_count4 * 52)`.
    pub fn a_marks_digest(&self) -> u64 {
        fnv_bytes(&self.marks)
    }

    // ---------------------------------------------------------- readers for the gates

    pub fn atoms_bytes(&self) -> Vec<u8> {
        let mut out = Vec::with_capacity(self.n4 * 48);
        for a in &self.atoms {
            for v in a {
                out.extend_from_slice(&v.to_le_bytes());
            }
        }
        out
    }
    /// `[x, y, z, vx, vy, vz]` of atom `i`.
    pub fn atom(&self, i: usize) -> [f64; 6] {
        self.atoms[i]
    }
    pub fn is_coarse(&self, i: usize) -> bool {
        self.coarse[i]
    }
    pub fn marks_bytes(&self) -> &[u8] {
        &self.marks
    }
    pub fn mark_count(&self) -> i32 {
        self.mark_count4
    }
    pub fn frames(&self) -> i64 {
        self.frame4
    }
    pub fn e_rel_max(&self) -> f64 {
        self.e_rel_max4
    }
    pub fn k_env(&self) -> f64 {
        self.k_env4
    }
    /// The pair readings of the last close: `(e_rel, bonded, r_outer)` in pair order.
    pub fn reading(&self, k: usize) -> (f64, bool, f64) {
        (self.read[k].0, self.read[k].1, self.r_out[k])
    }
    pub fn pair_count(&self) -> usize {
        self.pairs.len()
    }
    pub fn live_rows(&self) -> Vec<LiveRow> {
        self.rows
            .iter()
            .enumerate()
            .filter(|(_, r)| r.alive)
            .map(|(s, r)| LiveRow {
                slot: s,
                m0: r.m0,
                m1: r.m1,
                e_bond: r.e_bond,
                defect: r.defect,
                peak: r.peak,
                defect0: r.defect0,
            })
            .collect()
    }
    pub fn ledger_count(&self) -> i32 {
        self.ledger.len() as i32
    }
    /// 32 bytes a row, little-endian: `t` i64, `tier` i32, `dir` i32, `quantity` f64, `price` f64.
    pub fn ledger_bytes(&self) -> Vec<u8> {
        let mut out = Vec::with_capacity(self.ledger.len() * 32);
        for r in &self.ledger {
            out.extend_from_slice(&r.t.to_le_bytes());
            out.extend_from_slice(&r.tier.to_le_bytes());
            out.extend_from_slice(&r.dir.to_le_bytes());
            out.extend_from_slice(&r.quantity.to_le_bytes());
            out.extend_from_slice(&r.price.to_le_bytes());
        }
        out
    }
    /// `(t, tier, dir, quantity, price)` of ledger row `k`.
    pub fn ledger_row(&self, k: usize) -> (i64, i32, i32, f64, f64) {
        let r = self.ledger[k];
        (r.t, r.tier, r.dir, r.quantity, r.price)
    }
}

// ------------------------------------------------------------------ the scripts (SPEC_S4 section 9)

/// What is pinned after one `a_frame`.
#[derive(Clone, Debug)]
pub struct FrameRec {
    pub ret: i32,
    pub dt: f64,
    pub atoms: u64,
    pub e_kin: f64,
    pub e_pair: f64,
    pub work: f64,
    pub drift_peak: f64,
    pub mom_peak: f64,
    pub mom_bound: f64,
    pub live: i32,
    pub fine: i64,
    pub skip: i64,
    pub transitions: i64,
    pub refusals: i32,
    pub marks: u64,
    pub count: i32,
    pub ledger_count: i32,
}

pub fn frame_rec<E: Fn(f64) -> f64>(m: &Mirror<E>, ret: i32) -> FrameRec {
    FrameRec {
        ret,
        dt: m.a_dt(),
        atoms: m.a_atoms_digest(),
        e_kin: m.a_e_kin(),
        e_pair: m.a_e_pair(),
        work: m.a_work(),
        drift_peak: m.a_drift_peak(),
        mom_peak: m.a_mom_peak(),
        mom_bound: m.a_mom_bound(),
        live: m.a_live(),
        fine: m.a_fine(),
        skip: m.a_skip(),
        transitions: m.a_transitions(),
        refusals: m.a_refusals(),
        marks: m.a_marks_digest(),
        count: m.mark_count(),
        ledger_count: m.ledger_count(),
    }
}

/// The result of `acuity4(c)`.
#[derive(Clone, Debug)]
pub struct Acuity4 {
    pub init_ret: [i32; 2],
    pub snapshot_ref_peak: f64,
    /// 64 records: `[0, 32)` the unframed run, `[32, 64)` the framed run.
    pub frames: Vec<FrameRec>,
    pub rms: f64,
    pub peak: f64,
    pub ref_peak: f64,
    pub d_e: f64,
    pub ledger_count: i32,
    pub ledger: Vec<u8>,
}

/// ACUITY-B's readings in the log's own formats.
#[derive(Clone, Debug)]
pub struct Reading {
    pub rms: String,
    pub peak_full: String,
    pub peak_framed: String,
    pub defect_diff: String,
    pub work: String,
    pub drift: String,
    pub mom_residual: String,
    pub mom_bound: String,
    pub fine: i64,
    pub skip: i64,
    pub transitions: i64,
}

impl Acuity4 {
    pub fn reading(&self) -> Reading {
        let last = self.frames.last().expect("frames");
        let d_e = self.d_e.abs();
        Reading {
            rms: format!("{:.4}", self.rms),
            peak_full: format!("{:.4e}", self.ref_peak),
            peak_framed: format!("{:.4e}", self.peak),
            defect_diff: format!("{:.4}", (self.peak - self.ref_peak).abs() / d_e),
            work: format!("{:+.6e}", last.work),
            drift: format!("{:.3e}", last.drift_peak),
            mom_residual: format!("{:.3e}", last.mom_peak),
            mom_bound: format!("{:.3e}", last.mom_bound),
            fine: last.fine,
            skip: last.skip,
            transitions: last.transitions,
        }
    }
    /// The G1 to G4 lines of `acuity_b.rs`, from this run.
    pub fn log_lines(&self) -> String {
        let r = self.reading();
        format!(
            "G1 momentum: residual {} vs bound {}\nG2 ledger:   drift {}; work.acuity {}\nG3 observed: rms deviation {} bohr; row defect peak full {} framed {} -> |diff|/D_e {}\nG4 work:     pairs fine {} skipped {} examined {}; transitions {}",
            r.mom_residual,
            r.mom_bound,
            r.drift,
            r.work,
            r.rms,
            r.peak_full,
            r.peak_framed,
            r.defect_diff,
            r.fine,
            r.skip,
            r.fine + r.skip,
            r.transitions
        )
    }
}

/// `acuity4(c)`: `a_boot`; `a_init(c,1,1,0)`; 32 x `a_frame(1)`; `a_snapshot`; `a_init(c,1,1,0)`;
/// `a_set_frame(20,20,20,10)`; 32 x `a_frame(1)`.
pub fn run_acuity4<E: Fn(f64) -> f64>(m: &mut Mirror<E>, c: i32) -> Acuity4 {
    m.a_boot();
    let i0 = m.a_init(c, 1, 1, 0);
    let mut frames = Vec::with_capacity(64);
    for _ in 0..32 {
        let r = m.a_frame(1);
        frames.push(frame_rec(m, r));
    }
    m.a_snapshot();
    let snapshot_ref_peak = m.a_ref_peak();
    let i1 = m.a_init(c, 1, 1, 0);
    m.a_set_frame(20.0, 20.0, 20.0, 10.0);
    for _ in 0..32 {
        let r = m.a_frame(1);
        frames.push(frame_rec(m, r));
    }
    Acuity4 {
        init_ret: [i0, i1],
        snapshot_ref_peak,
        frames,
        rms: m.a_rms(),
        peak: m.a_peak(),
        ref_peak: m.a_ref_peak(),
        d_e: m.a_d_e(),
        ledger_count: m.ledger_count(),
        ledger: m.ledger_bytes(),
    }
}

/// What is pinned after one call of `fence4` that returns.
#[derive(Clone, Debug)]
pub struct FenceRec {
    pub ret: i32,
    pub n: i32,
    pub live: i32,
    pub init_refusals: i32,
    pub refusals: i32,
    pub fine: i64,
    pub skip: i64,
    pub transitions: i64,
    pub ledger_count: i32,
    pub atoms: u64,
    pub marks: u64,
    pub count: i32,
}

pub fn fence_rec<E: Fn(f64) -> f64>(m: &Mirror<E>, ret: i32) -> FenceRec {
    FenceRec {
        ret,
        n: m.a_n(),
        live: m.a_live(),
        init_refusals: m.a_init_refusals(),
        refusals: m.a_refusals(),
        fine: m.a_fine(),
        skip: m.a_skip(),
        transitions: m.a_transitions(),
        ledger_count: m.ledger_count(),
        atoms: m.a_atoms_digest(),
        marks: m.a_marks_digest(),
        count: m.mark_count(),
    }
}

/// `fence4`: eight records (four `a_init`s, four `a_frame`s) and the ledger at the end.
pub fn run_fence4<E: Fn(f64) -> f64>(m: &mut Mirror<E>) -> (Vec<FenceRec>, Vec<u8>) {
    let mut recs = Vec::with_capacity(8);
    m.a_boot();
    for &(z, a) in &[(1, 2), (2, 4), (92, 238), (1, 1)] {
        let r = m.a_init(0, z, a, 1);
        recs.push(fence_rec(m, r));
    }
    let r = m.a_frame(3);
    recs.push(fence_rec(m, r));
    m.a_set_frame(19.25, 20.0, 20.0, 0.5);
    let r = m.a_frame(1);
    recs.push(fence_rec(m, r));
    m.a_set_frame(0.0, 0.0, 0.0, 0.5);
    let r = m.a_frame(1);
    recs.push(fence_rec(m, r));
    m.a_set_frame(0.0, 0.0, 0.0, f64::INFINITY);
    let r = m.a_frame(1);
    recs.push(fence_rec(m, r));
    (recs, m.ledger_bytes())
}

/// `sweep4`'s arguments: `-700 + k * 0.172119140625` for `k = 0..=4096`, then `-708.0`, `-707.5`, `708.9`, `709.0`.
pub fn sweep_args() -> Vec<f64> {
    let mut v: Vec<f64> = (0..=4096u32).map(|k| -700.0 + (k as f64) * 0.172119140625).collect();
    v.extend_from_slice(&[-708.0, -707.5, 708.9, 709.0]);
    v
}

/// The argument whose `a_exp` must trap.
pub const TRAP_ARG: f64 = 709.5;

/// The distance in units in the last place between two positive finite doubles.
pub fn ulp_diff(a: f64, b: f64) -> u64 {
    (a.to_bits() as i64 - b.to_bits() as i64).unsigned_abs()
}
