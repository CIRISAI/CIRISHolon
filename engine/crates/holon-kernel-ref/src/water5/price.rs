//! The price's referee (`engine/kernel/briefs/PRICE.md`): `q_alloc` and its readings on [`Mirror`].
//!
//! A child of `water5`, so that it reads `Mirror`'s own fields as `src_s5q/9h_price5.wat` reads the kernel's
//! memory. It writes one thing of the window's: every molecule's `afine`, the mark `m_alloc` writes. No function
//! of the step is changed here.
//!
//! Each composite the allocator can refine carries two energies of the motion its coarse carriage does not
//! carry: `ke`, all of it, which is what a hand-over books on the ledger, and `kt`, the part that is its member
//! molecules' translation. The price is `kt` in whole units of 2^-20 kJ/mol. `q_alloc` puts it where `m_alloc`
//! has `read = 1` and runs `Bits` on it under a budget of marks.
//!
//! Held the other way from the kernel's text: the candidates are a vector of structures, the order is the
//! library's sort on B6's comparison with its products in `i128`, and the spend is in `i128`.

use super::*;

/// A candidate's row at `$QROW5`, bytes.
pub const QROW_BYTES: usize = 64;
/// The price's words at `$QW5` that the digest reads: bytes 8 to 63.
pub const QWORDS_FROM: usize = 8;
pub const QWORDS_TO: usize = 64;
/// Units a kJ/mol: 2^20, so a unit is 2^-20 kJ/mol.
pub const QUNIT: f64 = 1048576.0;
/// The cap, 2^40 units (2^20 kJ/mol), as the double the comparison reads and as the whole number stored.
pub const QCAP_F: f64 = 1099511627776.0;
pub const QCAP: i64 = 1 << 40;

/// One candidate: a composite by its lowest member (B3).
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct QRow {
    pub first: i32,
    /// Its members.
    pub g: i32,
    pub dist: f64,
    /// Its sites.
    pub work: i64,
    pub read: i64,
    pub take: i32,
    pub held: i32,
    pub ke: f64,
    pub kt: f64,
    pub coarse: i32,
}

impl QRow {
    /// The row's 64 bytes as the kernel holds them.
    pub fn bytes(&self) -> [u8; QROW_BYTES] {
        let mut b = [0u8; QROW_BYTES];
        b[0..4].copy_from_slice(&self.first.to_le_bytes());
        b[4..8].copy_from_slice(&self.g.to_le_bytes());
        b[8..16].copy_from_slice(&self.dist.to_bits().to_le_bytes());
        b[16..24].copy_from_slice(&self.work.to_le_bytes());
        b[24..32].copy_from_slice(&self.read.to_le_bytes());
        b[32..36].copy_from_slice(&self.take.to_le_bytes());
        b[36..40].copy_from_slice(&self.held.to_le_bytes());
        b[40..48].copy_from_slice(&self.ke.to_bits().to_le_bytes());
        b[48..56].copy_from_slice(&self.kt.to_bits().to_le_bytes());
        b[56..60].copy_from_slice(&self.coarse.to_le_bytes());
        b
    }
}

/// The price's words (B2), its rows and its order.
#[derive(Clone, Debug, Default)]
pub struct Price {
    pub qrefusals: i32,
    pub qwhy: i32,
    pub qcalls: i64,
    pub qn: i32,
    pub qsel: i32,
    pub qbudget: i64,
    pub qspent: i64,
    pub qheld: i64,
    pub qover: i64,
    pub qtaken: i32,
    pub qcap: i32,
    pub rows: Vec<QRow>,
    pub order: Vec<i32>,
    /// A planted fault of the referee's own test (0: none). 1: a member's translation formed with its first
    /// site's mass. 2: the held clause left out of the order.
    pub plant: u32,
}

impl Price {
    pub fn new() -> Price {
        Price::default()
    }

    /// The 64 bytes at `$QW5`.
    pub fn words(&self) -> [u8; 64] {
        let mut b = [0u8; 64];
        b[0..4].copy_from_slice(&self.qrefusals.to_le_bytes());
        b[4..8].copy_from_slice(&self.qwhy.to_le_bytes());
        b[8..16].copy_from_slice(&self.qcalls.to_le_bytes());
        b[16..20].copy_from_slice(&self.qn.to_le_bytes());
        b[20..24].copy_from_slice(&self.qsel.to_le_bytes());
        b[24..32].copy_from_slice(&self.qbudget.to_le_bytes());
        b[32..40].copy_from_slice(&self.qspent.to_le_bytes());
        b[40..48].copy_from_slice(&self.qheld.to_le_bytes());
        b[48..56].copy_from_slice(&self.qover.to_le_bytes());
        b[56..60].copy_from_slice(&self.qtaken.to_le_bytes());
        b[60..64].copy_from_slice(&self.qcap.to_le_bytes());
        b
    }
}

/// FNV-1a 64 continued from `h` over `bytes`.
pub fn fnv_on(mut h: u64, bytes: &[u8]) -> u64 {
    for &b in bytes {
        h = (h ^ b as u64).wrapping_mul(0x0000_0100_0000_01b3);
    }
    h
}

/// FNV-1a 64's offset basis.
pub const FNV_BASIS: u64 = 0xcbf2_9ce4_8422_2325;

/// B6: is candidate `a` before candidate `b`? `held` first, then the read a mark (`Bits`), then the nearer, then
/// the lower index.
pub fn q_before(rows: &[QRow], a: usize, b: usize, held_clause: bool) -> bool {
    let (ra, rb) = (&rows[a], &rows[b]);
    if held_clause && ra.held != rb.held {
        return ra.held == 1;
    }
    let l = (ra.read as i128) * (rb.work as i128);
    let r = (rb.read as i128) * (ra.work as i128);
    if l != r {
        return l > r;
    }
    if ra.dist != rb.dist {
        return ra.dist < rb.dist;
    }
    a < b
}

impl Mirror {
    fn q_refuse(&mut self, code: i32) -> i32 {
        self.price.qrefusals += 1;
        self.price.qwhy = code;
        -1
    }

    /// B5: `ke` and `kt` of the composite with these members, ascending.
    fn q_energies(&self, members: &[usize], coarse: bool) -> (f64, f64) {
        let ground = self.rule5 == 3;
        let object = !coarse && !ground;
        let mut vc = [0.0f64; 3];
        if object {
            // the carriage's velocity as a hand-up at this state forms it
            let mut p = [0.0f64; 3];
            let mut mt = 0.0f64;
            for &q in members {
                for k in 0..self.nsites(q) {
                    let s = 3 * q + k;
                    let mk = self.mass(q, k);
                    for c in 0..3 {
                        p[c] = p[c] + (mk * self.v5[s][c]);
                    }
                    mt = mt + mk;
                }
            }
            vc = [p[0] / mt, p[1] / mt, p[2] / mt];
        }
        let mut ke = 0.0f64;
        let mut kt = 0.0f64;
        for &q in members {
            let mut qv = [0.0f64; 3];
            let mut mq = 0.0f64;
            for k in 0..self.nsites(q) {
                let s = 3 * q + k;
                let mk = self.mass(q, k);
                let v = self.v5[s];
                let b = self.relv5[s];
                let u = if object {
                    [v[0] - vc[0], v[1] - vc[1], v[2] - vc[2]]
                } else if !coarse {
                    v
                } else if !ground {
                    b
                } else {
                    [v[0] + b[0], v[1] + b[1], v[2] + b[2]]
                };
                ke = ke + (((0.5 * mk) * dot(u, u)) / ACCEL);
                for c in 0..3 {
                    qv[c] = qv[c] + (mk * u[c]);
                }
                mq = mq + mk;
            }
            if self.price.plant == 1 {
                mq = self.mass(q, 0);
            }
            let um = [qv[0] / mq, qv[1] / mq, qv[2] / mq];
            kt = kt + (((0.5 * mq) * dot(um, um)) / ACCEL);
        }
        (ke, kt)
    }

    /// `q_alloc(sel, budget) -> i32` (B4 to B8): the candidates priced, ordered and taken under a budget of
    /// marks; every member's `afine` written. `-1` on a refusal.
    pub fn q_alloc(&mut self, sel: i32, budget: i64) -> i32 {
        if sel != 0 && sel != 1 {
            return self.q_refuse(1);
        }
        if budget < 0 {
            return self.q_refuse(2);
        }
        if self.n5 == 0 {
            return self.q_refuse(3);
        }
        if self.framed5 != 0 && self.mode5 == 1 {
            return self.q_refuse(4);
        }
        if self.rule5 == 2 {
            return self.q_refuse(5);
        }
        let n = self.n5;
        let l = self.side5;
        let guard_on = self.rule5 >= 2 && self.guard5 > 0.0;
        let wide = self.fhalf + self.guard5;
        let mut rows: Vec<QRow> = Vec::new();
        let mut cap = 0i32;
        for m in 0..n {
            let members = self.composite(m);
            if members[0] != m {
                continue;
            }
            // the centre of mass and the distance as `m_alloc` forms them
            let rf = self.r5[3 * m];
            let mut sx = [0.0f64; 3];
            let mut mt_c = 0.0f64;
            let mut work = 0i64;
            for &q in &members {
                let ns = self.nsites(q);
                for k in 0..ns {
                    let rs = self.r5[3 * q + k];
                    let mk = self.mass(q, k);
                    let mut d = sub(rs, rf);
                    d[0] = d[0] - (l * mround(d[0] / l, &mut self.report));
                    d[1] = d[1] - (l * mround(d[1] / l, &mut self.report));
                    for c in 0..3 {
                        sx[c] = sx[c] + (mk * d[c]);
                    }
                    mt_c = mt_c + mk;
                }
                work += ns as i64;
            }
            let cm = [sx[0] / mt_c, sx[1] / mt_c, sx[2] / mt_c];
            let com = [rf[0] + cm[0], rf[1] + cm[1], rf[2] + cm[2]];
            let mut dd = sub(com, self.fc);
            dd[0] = dd[0] - (l * mround(dd[0] / l, &mut self.report));
            dd[1] = dd[1] - (l * mround(dd[1] / l, &mut self.report));
            let dist = (((dd[0] * dd[0]) + (dd[1] * dd[1])) + (dd[2] * dd[2])).sqrt();
            let coarse = self.mol[m].coarse != 0;
            let mut held = false;
            if !coarse && self.mol[m].grp < 0 {
                held = !(guard_on && self.beyond(m, wide));
            }
            let (ke, kt) = self.q_energies(&members, coarse);
            let read = if sel == 0 {
                1
            } else {
                let x = kt * QUNIT;
                if x < QCAP_F {
                    x as i64
                } else {
                    cap += 1;
                    QCAP
                }
            };
            rows.push(QRow {
                first: m as i32,
                g: members.len() as i32,
                dist,
                work,
                read,
                take: 0,
                held: held as i32,
                ke,
                kt,
                coarse: coarse as i32,
            });
        }
        // the order: the library's sort on B6's comparison
        let held_clause = self.price.plant != 2;
        let mut order: Vec<usize> = (0..rows.len()).collect();
        order.sort_by(|&a, &b| {
            if a == b {
                std::cmp::Ordering::Equal
            } else if q_before(&rows, a, b, held_clause) {
                std::cmp::Ordering::Less
            } else {
                std::cmp::Ordering::Greater
            }
        });
        // the spend
        let mut left = budget as i128;
        let mut spent = 0i128;
        let mut heldm = 0i128;
        let mut taken = 0i32;
        for &c in &order {
            let w = rows[c].work as i128;
            let take = if rows[c].held == 1 {
                heldm += w;
                true
            } else {
                w <= left
            };
            if take {
                rows[c].take = 1;
                spent += w;
                left -= w;
                taken += 1;
            }
        }
        // every member's afine <- its composite's take
        for r in &rows {
            for q in self.composite(r.first as usize) {
                self.mol[q].afine = r.take;
            }
        }
        let p = &mut self.price;
        p.qcalls += 1;
        p.qn = rows.len() as i32;
        p.qsel = sel;
        p.qbudget = budget;
        p.qspent = spent as i64;
        p.qheld = heldm as i64;
        p.qover = if heldm > budget as i128 { (heldm - budget as i128) as i64 } else { 0 };
        p.qtaken = taken;
        p.qcap = cap;
        p.order = order.iter().map(|&c| c as i32).collect();
        p.rows = rows;
        taken
    }

    /// `q_count() -> i32`: the candidates of the last call not refused.
    pub fn q_count(&self) -> i32 {
        self.price.qn
    }
    /// `q_spent() -> i64`, marks.
    pub fn q_spent(&self) -> i64 {
        self.price.qspent
    }
    /// `q_heldmarks() -> i64`: the marks of what the law keeps fine.
    pub fn q_heldmarks(&self) -> i64 {
        self.price.qheld
    }
    /// `q_over() -> i64`: the held marks above the budget, or 0.
    pub fn q_over(&self) -> i64 {
        self.price.qover
    }
    fn q_row(&self, i: i32) -> Option<&QRow> {
        if i >= 0 && i < self.price.qn {
            self.price.rows.get(i as usize)
        } else {
            None
        }
    }
    /// `q_read(i) -> i64`: candidate `i`'s price, or 0 outside the candidates.
    pub fn q_read(&self, i: i32) -> i64 {
        self.q_row(i).map_or(0, |r| r.read)
    }
    /// `q_energy(i) -> f64`: its `ke`, kJ/mol.
    pub fn q_energy(&self, i: i32) -> f64 {
        self.q_row(i).map_or(0.0, |r| r.ke)
    }
    /// `q_trans(i) -> f64`: its `kt`, kJ/mol.
    pub fn q_trans(&self, i: i32) -> f64 {
        self.q_row(i).map_or(0.0, |r| r.kt)
    }
    /// `q_take(i) -> i32`.
    pub fn q_take(&self, i: i32) -> i32 {
        self.q_row(i).map_or(0, |r| r.take)
    }
    /// `q_refusals() -> i32`.
    pub fn q_refusals(&self) -> i32 {
        self.price.qrefusals
    }
    /// `q_why() -> i32`: the code of the last refusal.
    pub fn q_why(&self) -> i32 {
        self.price.qwhy
    }
    /// `q_digest() -> i64` (B9): FNV-1a 64 over bytes 8 to 63 of the words, the rows and the order.
    pub fn q_digest(&self) -> u64 {
        let mut h = fnv_on(FNV_BASIS, &self.price.words()[QWORDS_FROM..QWORDS_TO]);
        for r in &self.price.rows {
            h = fnv_on(h, &r.bytes());
        }
        for &c in &self.price.order {
            h = fnv_on(h, &c.to_le_bytes());
        }
        h
    }

    /// The candidates and the order of the last call not refused.
    pub fn q_rows(&self) -> &[QRow] {
        &self.price.rows
    }
    pub fn q_order(&self) -> &[i32] {
        &self.price.order
    }
    /// RELV5, the banked velocities, `[0, 3n)`.
    pub fn q_relv5(&self) -> &[[f64; 3]] {
        &self.relv5
    }
    /// The host's write of `cap5` (B10): the bits of one word of V5.
    pub fn q_poke_v(&mut self, site: usize, axis: usize, bits: u64) {
        self.v5[site][axis] = f64::from_bits(bits);
    }
    /// The header words a gate reads beside a call: `rule5`, `guard5`, `fhalf`, `framed5`, `mode5`.
    pub fn q_law(&self) -> (i32, f64, f64, i32, i32) {
        (self.rule5, self.guard5, self.fhalf, self.framed5, self.mode5)
    }
}
