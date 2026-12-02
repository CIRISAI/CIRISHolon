//! The referee for S3 (`engine/kernel/SPEC_S3.md`): the nucleus, DECLARED. The table is drawn
//! from `holon_chem::elements`; every formula is written in exactly SPEC_S3's grouping.

use holon_chem::elements::{by_z, NUCLEI};
use holon_draw::{Instance, Kind};

/// The neutron mass in u, CODATA 2018.
pub const M_N: f64 = 1.00866491595;
/// The atomic mass constant in MeV, CODATA 2018 (931.49410242 MeV/c^2).
pub const U_MEV: f64 = 931.49410242;

/// Rows the ledger holds.
pub const LEDGER_ROWS: usize = 256;

#[derive(Clone, Copy, Debug)]
pub struct Row {
    pub z: i32,
    pub a: i32,
    pub spin_2: i32,
    pub flags: i32,
    pub mass_u: f64,
    pub radius_fm: f64,
}

/// The ten rows, in `NUCLEI`'s order.
pub fn rows() -> Vec<Row> {
    NUCLEI
        .iter()
        .map(|n| {
            let s = by_z(n.z).expect("species for z");
            assert_eq!(s.isotope, n.isotope, "isotope label of by_z({}) differs from NUCLEI", n.z);
            let digits: String = n.isotope.chars().take_while(|c| c.is_ascii_digit()).collect();
            let a: i32 = digits.parse().expect("A from the isotope label");
            Row { z: n.z as i32, a, spin_2: n.spin_2 as i32, flags: 1, mass_u: s.mass_u, radius_fm: n.charge_radius_fm }
        })
        .collect()
}

/// The 384 bytes of SPEC_S3 section 1.
pub fn table_bytes() -> Vec<u8> {
    let r = rows();
    let mut b = vec![0u8; 64 + 32 * r.len()];
    b[0..4].copy_from_slice(&(r.len() as i32).to_le_bytes());
    b[8..16].copy_from_slice(&M_N.to_le_bytes());
    b[16..24].copy_from_slice(&U_MEV.to_le_bytes());
    for (k, row) in r.iter().enumerate() {
        let o = 64 + 32 * k;
        b[o..o + 4].copy_from_slice(&row.z.to_le_bytes());
        b[o + 4..o + 8].copy_from_slice(&row.a.to_le_bytes());
        b[o + 8..o + 12].copy_from_slice(&row.spin_2.to_le_bytes());
        b[o + 12..o + 16].copy_from_slice(&row.flags.to_le_bytes());
        b[o + 16..o + 24].copy_from_slice(&row.mass_u.to_le_bytes());
        b[o + 24..o + 32].copy_from_slice(&row.radius_fm.to_le_bytes());
    }
    b
}

/// FNV-1a, 64-bit.
pub fn fnv_bytes(b: &[u8]) -> u64 {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    for &v in b {
        h = (h ^ v as u64).wrapping_mul(0x0000_0100_0000_01b3);
    }
    h
}

#[derive(Clone, Copy)]
struct LRow {
    t: i64,
    tier: i32,
    dir: i32,
    quantity: f64,
    price: f64,
}

pub struct Kernel3n {
    rows: Vec<Row>,
    m_h: f64,
    row3: i32,
    refusals3: i32,
    cpp3n: f64,
    t3n: i64,
    binding3: f64,
    ledger: Vec<LRow>,
    marks: Vec<u8>,
    mark_count: i32,
}

impl Kernel3n {
    pub fn new() -> Kernel3n {
        let rows = rows();
        let m_h = rows[0].mass_u;
        let mut k = Kernel3n {
            rows,
            m_h,
            row3: -1,
            refusals3: 0,
            cpp3n: 1.0,
            t3n: 0,
            binding3: 0.0,
            ledger: Vec::new(),
            marks: Vec::new(),
            mark_count: 0,
        };
        k.init();
        k
    }

    pub fn init(&mut self) {
        self.row3 = -1;
        self.refusals3 = 0;
        self.mark_count = 0;
        self.marks.clear();
        self.cpp3n = 1.0;
        self.t3n = 0;
        self.binding3 = 0.0;
        self.ledger.clear();
    }

    pub fn assemble(&mut self, z: i32, a: i32) -> i32 {
        let k = match self.rows.iter().position(|r| r.z == z && r.a == a) {
            Some(k) => k,
            None => {
                self.refusals3 += 1;
                return 0;
            }
        };
        self.row3 = k as i32;
        let r = self.rows[k];
        let binding = (((r.z as f64 * self.m_h) + ((r.a - r.z) as f64 * M_N)) - r.mass_u) * U_MEV;
        self.binding3 = binding;
        if self.ledger.len() < LEDGER_ROWS {
            self.ledger.push(LRow { t: self.t3n, tier: 3, dir: 1, quantity: binding, price: self.cpp3n });
        }
        1
    }

    pub fn set_view(&mut self, cpp: f64) {
        self.cpp3n = cpp;
    }

    pub fn frame(&mut self, n: i32) -> u32 {
        if self.row3 >= 0 && (4.0 * self.cpp3n) <= self.rows[self.row3 as usize].radius_fm {
            self.refusals3 += 1;
        }
        self.t3n += n as i64;
        self.write_marks();
        self.mark_count as u32
    }

    fn write_marks(&mut self) {
        self.marks.clear();
        self.mark_count = 0;
        if self.row3 < 0 {
            return;
        }
        let r = self.rows[self.row3 as usize];
        let rad = r.radius_fm as f32;
        let mut m = Instance::new(Kind::Sphere, [0.0, 0.0, 0.0], [rad, rad, rad]);
        m.aux = [r.mass_u as f32, r.z as f64 as f32, (r.spin_2 as f64 * 0.5) as f32];
        m.rgba = [255, 255, 255, 255];
        m.tag = 1;
        m.pin = true;
        m.pack_as(&mut self.marks, true);
        let n = self.marks.len();
        self.marks[n - 2] |= 4;
        self.mark_count = 1;
    }

    pub fn z(&self) -> i32 {
        if self.row3 < 0 { -1 } else { self.rows[self.row3 as usize].z }
    }
    pub fn a(&self) -> i32 {
        if self.row3 < 0 { -1 } else { self.rows[self.row3 as usize].a }
    }
    pub fn spin2(&self) -> i32 {
        if self.row3 < 0 { -1 } else { self.rows[self.row3 as usize].spin_2 }
    }
    pub fn mass(&self) -> f64 {
        if self.row3 < 0 { 0.0 } else { self.rows[self.row3 as usize].mass_u }
    }
    pub fn radius(&self) -> f64 {
        if self.row3 < 0 { 0.0 } else { self.rows[self.row3 as usize].radius_fm }
    }
    pub fn binding(&self) -> f64 {
        if self.row3 < 0 { 0.0 } else { self.binding3 }
    }
    pub fn binding_per_nucleon(&self) -> f64 {
        if self.row3 < 0 { 0.0 } else { self.binding3 / (self.rows[self.row3 as usize].a as f64) }
    }
    pub fn refusals(&self) -> i32 {
        self.refusals3
    }
    pub fn t(&self) -> i64 {
        self.t3n
    }
    pub fn marks_bytes(&self) -> &[u8] {
        &self.marks
    }
    pub fn marks_digest(&self) -> u64 {
        fnv_bytes(&self.marks)
    }
    pub fn mark_count(&self) -> i32 {
        self.mark_count
    }
    pub fn ledger_count(&self) -> usize {
        self.ledger.len()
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
}

impl Default for Kernel3n {
    fn default() -> Self {
        Kernel3n::new()
    }
}
