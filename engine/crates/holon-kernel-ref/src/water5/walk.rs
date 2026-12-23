//! S5w, the window on the folded cube (`engine/SCAFFOLD.md` section 15.8, `engine/kernel/SPEC_S5.md`
//! Amendments 26 and 27): the `m_walk_*` functions on [`Mirror`].
//!
//! A child of `water5`, so that it reads and writes `Mirror`'s own fields as `src_s5w/9c_walk5.wat` reads and
//! writes the kernel's memory. No function of the step is changed here: a placement moves rows, rebuilds the
//! elements from `grp`, and closes a leg of the ledger.
//!
//! The referee holds the cube the other way from the kernel (Amendment 26 item 13). The kernel keeps a stack
//! that left the window only when it is not its generated form; this keeps every stack that left, generated or
//! not, and hands one back from that map without asking what it is. The test of the generated form serves the
//! refusals and three readings (`m_walk_touched`, `m_walk_bank`, `m_walk_bank_digest`) and nothing else.

use super::*;
use std::collections::BTreeMap;

/// `3^26`, the cube's stacks across, and `3^25`, its layers.
pub const POW3_26: i64 = 2_541_865_828_329;
pub const POW3_25: i64 = 847_288_609_443;
/// The bank's records, and the most molecules one holds.
pub const BANK_RECORDS: i32 = 256;
pub const STACK_MAX: usize = 32;
/// `fcz` of a frame that looks away.
pub const AWAY_Z: f64 = 1.0e6;
/// The window's columns: 9 × 9 stacks.
const COLUMNS: usize = 81;

/// A molecule's row (Amendment 26 item 1): its `R5`, `V5`, `RELV5` and `F5`, three sites each, and its `MOL5`
/// record. `name` is the referee's own: the molecule's index in scene 6 at the scene's start, `144·t + q`.
#[derive(Clone, Copy, Debug)]
pub struct WRow {
    pub r: [[f64; 3]; 3],
    pub v: [[f64; 3]; 3],
    pub relv: [[f64; 3]; 3],
    pub f: [[f64; 3]; 3],
    mol: Mol,
    pub name: u32,
}

/// A stack outside the window, as it left: its rows in the window's order, `closes5` then, and whether it was
/// its generated form (the kernel banks it only when it was not).
#[derive(Clone, Debug)]
struct WStack {
    rows: Vec<WRow>,
    closes: i64,
    generated: bool,
}

/// `walk5` @932 and what `$WALK5`, `$GEN5` and the bank hold (Amendment 26 items 2, 5 and 8).
#[derive(Clone, Debug)]
pub struct Walk {
    on: bool,
    focus: [i64; 3],
    gen_closes: i64,
    cz: f64,
    walk_work: f64,
    walk_jg: [f64; 3],
    legs: i32,
    cap: i32,
    wrefusals: i32,
    why: i32,
    /// `G_L` at index `L`, 3 to 27.
    g: Vec<u128>,
    /// The record: 1,296 rows in the window's order, each column's first row and count, each cell's homes.
    gen: Vec<WRow>,
    gen_first: Vec<usize>,
    gen_count: Vec<usize>,
    gen_cell: Vec<i32>,
    /// The referee's own: every stack that has left the window and is outside it now.
    cube: BTreeMap<[i64; 3], WStack>,
    /// The referee's own: each molecule's name, and whether it has stood in the window since the walk began.
    names: Vec<u32>,
    since: Vec<bool>,
    /// The referee's own, W0 (c): added to the x of every site of every arriving generated row.
    plant_x: f64,
}

impl Walk {
    pub(super) fn new() -> Walk {
        Walk {
            on: false,
            focus: [0; 3],
            gen_closes: 0,
            cz: 0.0,
            walk_work: 0.0,
            walk_jg: [0.0; 3],
            legs: 0,
            cap: 0,
            wrefusals: 0,
            why: 0,
            g: vec![0; 28],
            gen: Vec::new(),
            gen_first: vec![0; COLUMNS],
            gen_count: vec![0; COLUMNS],
            gen_cell: vec![0; CELLS_MESH],
            cube: BTreeMap::new(),
            names: vec![0; N_CAP],
            since: vec![false; N_CAP],
            plant_x: 0.0,
        }
    }

    /// `m_boot` and every init zero the header, `walk5` with it; nothing else of the walk is touched.
    pub(super) fn boot(&mut self) {
        self.on = false;
    }
}

/// `d(a, F) = ((a − (F mod 9) + 13) mod 9) − 4` (item 3): the offset, −4 to 4, of column index `a` from the
/// focus's on one axis.
fn offset(a: i64, f: i64) -> i64 {
    ((a - (f % 9) + 13) % 9) - 4
}

/// The stack column `c` holds under the focus `f` (item 3).
fn stack_of(c: usize, f: [i64; 3]) -> [i64; 3] {
    [f[0] + offset((c % 9) as i64, f[0]), f[1] + offset((c / 9) as i64, f[1]), f[2]]
}

/// The cube's interior (item 3).
fn interior(x: i64, y: i64, z: i64) -> bool {
    (4..=POW3_26 - 5).contains(&x) && (4..=POW3_26 - 5).contains(&y) && (0..=POW3_25 - 1).contains(&z)
}

fn pow3(k: u32) -> i64 {
    3i64.pow(k)
}

fn bits9(a: &[[f64; 3]; 3], b: &[[f64; 3]; 3]) -> bool {
    (0..3).all(|s| (0..3).all(|c| a[s][c].to_bits() == b[s][c].to_bits()))
}

/// `min(255, d + (now − then))` as i32: a molecule's closes in its cell, advanced.
fn advance(d: i32, now: i64, then: i64) -> i32 {
    ((d as i64) + (now - then)).min(255) as i32
}

impl Mirror {
    /// A fresh instance of the walk module (Amendment 26 item 1): the same text with `N_MAX` 1,440.
    pub fn new_walk(t: &Table5) -> Mirror {
        Mirror::with_n_max(t, N_WALK)
    }

    /// A refusal (item 5): `wrefusals + 1`, the code in `why`, and −1.
    fn wrefuse(&mut self, code: i32) -> i32 {
        self.walk.wrefusals += 1;
        self.walk.why = code;
        -1
    }

    /// A molecule's home (item 3): its element's cell, and its own when it is in no element.
    fn w_home(&self, m: usize) -> i32 {
        let g = self.mol[m].grp;
        let h = if g >= 0 { g } else { self.mol[m].cell };
        assert!(h >= 0, "molecule {m} has no cell: no frame has closed");
        h
    }

    fn w_col(&self, m: usize) -> usize {
        (self.w_home(m) % 81) as usize
    }

    /// The molecules of each column, ascending in memory.
    fn w_members(&self) -> Vec<Vec<usize>> {
        let mut out = vec![Vec::new(); COLUMNS];
        for m in 0..self.n5 {
            out[self.w_col(m)].push(m);
        }
        out
    }

    fn w_row(&self, m: usize) -> WRow {
        let g = |a: &Vec<[f64; 3]>| [a[3 * m], a[3 * m + 1], a[3 * m + 2]];
        WRow { r: g(&self.r5), v: g(&self.v5), relv: g(&self.relv5), f: g(&self.f5), mol: self.mol[m], name: self.walk.names[m] }
    }

    /// The window rebuilt from `rows` (item 7 c): `R5`, `V5`, `RELV5`, `F5` and `MOL5` of each row, `n5`, the
    /// elements from `grp`, `live5`, `DEG5` zeroed whole. The kernel also rebuilds `next` and an element's
    /// `first`, which this referee does not hold (it finds a composite by `grp`).
    fn w_install(&mut self, rows: &[WRow], since: &[bool]) {
        let n = rows.len();
        assert!(n <= self.n_max, "{n} molecules in a window of {}", self.n_max);
        for (m, row) in rows.iter().enumerate() {
            for k in 0..3 {
                self.r5[3 * m + k] = row.r[k];
                self.v5[3 * m + k] = row.v[k];
                self.relv5[3 * m + k] = row.relv[k];
                self.f5[3 * m + k] = row.f[k];
            }
            self.mol[m] = row.mol;
            self.mol[m].done = 0;
            self.walk.names[m] = row.name;
            self.walk.since[m] = since[m];
        }
        self.n5 = n;
        for e in self.elem.iter_mut() {
            *e = Elem::default();
        }
        let mut live = 0;
        for m in 0..n {
            let g = self.mol[m].grp;
            if g >= 0 {
                let e = &mut self.elem[g as usize];
                if e.alive == 0 {
                    e.alive = 1;
                    live += 1;
                }
                e.count += 1;
            }
        }
        self.live5 = live;
        for d in self.deg5.iter_mut() {
            *d = 0;
        }
        // the referee's own: the pair records are a leg's (item 13), and the shadow list is by index
        self.rr.rec.clear();
        let r_mol = self.r_mol();
        self.relist(r_mol);
    }

    /// The window put in order (item 4): columns ascending, a column's molecules in the order they had.
    fn w_order(&mut self) {
        let mut idx: Vec<usize> = (0..self.n5).collect();
        idx.sort_by_key(|&m| self.w_col(m));
        let rows: Vec<WRow> = idx.iter().map(|&m| self.w_row(m)).collect();
        let since: Vec<bool> = idx.iter().map(|&m| self.walk.since[m]).collect();
        self.w_install(&rows, &since);
    }

    /// Whether column `c`, holding `members`, is its generated form (item 7).
    fn w_generated(&self, c: usize, members: &[usize]) -> bool {
        let w = &self.walk;
        if members.len() != w.gen_count[c] {
            return false;
        }
        members.iter().enumerate().all(|(k, &m)| {
            let g = &w.gen[w.gen_first[c] + k];
            let row = self.w_row(m);
            bits9(&row.r, &g.r)
                && bits9(&row.v, &g.v)
                && bits9(&row.relv, &g.relv)
                && row.mol.grp == g.mol.grp
                && row.mol.cell == g.mol.cell
                && row.mol.dwell == advance(g.mol.dwell, self.closes5, w.gen_closes)
        })
    }

    /// `m_walk_begin(X, Y, Z) -> i32` (item 5).
    pub fn m_walk_begin(&mut self, x: i64, y: i64, z: i64) -> i32 {
        let ready = self.scene5 == 6
            && self.n5 == N_MESH
            && self.rule5 == 3
            && self.guard5 > 0.0
            && self.framed5 == 0
            && self.steps5 == 0
            && !self.walk.on;
        if !ready {
            return self.wrefuse(1);
        }
        if !interior(x, y, z) {
            return self.wrefuse(3);
        }
        // the generator: three frames of the scene's own motion, then one with the window looking away
        self.m_frame(3);
        let half = self.side5 / 12.0;
        self.m_set_frame(0.0, 0.0, AWAY_Z, half);
        self.m_frame(1);
        let n = self.n5;
        assert!((0..n).all(|m| self.mol[m].coarse != 0), "the generator leaves a fine molecule");
        assert!(self.steps5 == 32 && self.closes5 == 4, "the generator's clock: {} steps, {} closes", self.steps5, self.closes5);
        for m in 0..n {
            self.walk.names[m] = m as u32;
            self.walk.since[m] = true;
        }
        self.w_order();
        // the record
        let gen: Vec<WRow> = (0..n).map(|m| self.w_row(m)).collect();
        let members = self.w_members();
        let mut first = 0;
        for c in 0..COLUMNS {
            self.walk.gen_first[c] = first;
            self.walk.gen_count[c] = members[c].len();
            assert!(members[c].iter().enumerate().all(|(k, &m)| m == first + k), "column {c} is not in order");
            first += members[c].len();
        }
        let mut cells = vec![0i32; CELLS_MESH];
        for m in 0..n {
            cells[self.w_home(m) as usize] += 1;
        }
        self.walk.gen_cell = cells;
        self.walk.gen = gen;
        self.walk.gen_closes = self.closes5;
        let mut cz = 0.0f64;
        for m in 0..n {
            cz = cz + self.r5[3 * m][2];
        }
        self.walk.cz = cz / 1296.0;
        self.walk.focus = [x, y, z];
        self.walk.g[3] = 3888;
        for l in 3..27 {
            self.walk.g[l + 1] = 27 * self.walk.g[l];
        }
        self.walk.cube.clear();
        self.walk.cap = BANK_RECORDS;
        self.walk.legs = 0;
        self.walk.walk_work = 0.0;
        self.walk.walk_jg = [0.0; 3];
        self.work5 = 0.0;
        self.jg5 = [0.0; 3];
        self.epot5 = 0.0;
        self.ledger.clear();
        self.walk.on = true;
        // `r` is read over the passes after this returns (Amendment 28 item 2); the other readings run on
        self.reach_reset();
        1
    }

    /// `m_walk_look(ox, oy, cz, half) -> i32` (item 6).
    pub fn m_walk_look(&mut self, ox: f64, oy: f64, cz: f64, half: f64) -> i32 {
        if !self.walk.on {
            return self.wrefuse(1);
        }
        let e = self.side5 / 9.0;
        let ok = (0.0 <= ox && ox < e) && (0.0 <= oy && oy < e) && (0.0 < half && half <= self.side5 / 12.0);
        if !ok {
            return self.wrefuse(8);
        }
        let rx = (self.walk.focus[0] % 9) as f64;
        let ry = (self.walk.focus[1] % 9) as f64;
        self.m_set_frame((rx * e) + ox, (ry * e) + oy, cz, half);
        0
    }

    /// `m_walk_away() -> i32` (item 6): `fcz <- 1.0e6`.
    pub fn m_walk_away(&mut self) -> i32 {
        if !self.walk.on {
            return self.wrefuse(1);
        }
        self.fc[2] = AWAY_Z;
        0
    }

    /// `m_walk_cap(k) -> i32` (item 8).
    pub fn m_walk_cap(&mut self, k: i32) -> i32 {
        if !self.walk.on {
            return self.wrefuse(1);
        }
        if !((1..=BANK_RECORDS).contains(&k) && k >= self.m_walk_bank()) {
            return self.wrefuse(9);
        }
        self.walk.cap = k;
        0
    }

    /// `m_walk_place(X, Y, Z) -> i32` (item 7).
    pub fn m_walk_place(&mut self, x: i64, y: i64, z: i64) -> i32 {
        if !self.walk.on {
            return self.wrefuse(1);
        }
        if self.steps5 != 8 * self.closes5 {
            return self.wrefuse(2);
        }
        if !interior(x, y, z) {
            return self.wrefuse(3);
        }
        let old = self.walk.focus;
        let new = [x, y, z];
        let members = self.w_members();
        let changing: Vec<bool> = (0..COLUMNS).map(|c| stack_of(c, old) != stack_of(c, new)).collect();
        for c in 0..COLUMNS {
            if !changing[c] {
                continue;
            }
            for &m in &members[c] {
                if self.mol[m].coarse == 0 || self.mol[m].cprev == 0 || self.deg5[m] != 0 {
                    return self.wrefuse(4);
                }
            }
        }
        if (0..COLUMNS).any(|c| changing[c] && members[c].len() > STACK_MAX) {
            return self.wrefuse(6);
        }
        let generated: Vec<bool> = (0..COLUMNS).map(|c| self.w_generated(c, &members[c])).collect();
        let to_bank = (0..COLUMNS).filter(|&c| changing[c] && !generated[c]).count() as i32;
        if to_bank > self.walk.cap - self.m_walk_bank() {
            return self.wrefuse(5);
        }
        let mut new_n = 0usize;
        for c in 0..COLUMNS {
            new_n += if changing[c] {
                match self.walk.cube.get(&stack_of(c, new)) {
                    Some(s) => s.rows.len(),
                    None => self.walk.gen_count[c],
                }
            } else {
                members[c].len()
            };
        }
        if new_n > self.n_max {
            return self.wrefuse(7);
        }
        // (a) every stack that leaves goes to the cube (the kernel banks the ones not their generated form)
        for c in 0..COLUMNS {
            if changing[c] {
                let rows: Vec<WRow> = members[c].iter().map(|&m| self.w_row(m)).collect();
                let was = self.walk.cube.insert(stack_of(c, old), WStack { rows, closes: self.closes5, generated: generated[c] });
                assert!(was.is_none(), "a stack of the window was also outside it");
            }
        }
        // (b) the new window, columns ascending
        let mut rows: Vec<WRow> = Vec::with_capacity(new_n);
        let mut since: Vec<bool> = Vec::with_capacity(new_n);
        for c in 0..COLUMNS {
            if !changing[c] {
                for &m in &members[c] {
                    rows.push(self.w_row(m));
                    since.push(self.walk.since[m]);
                }
                continue;
            }
            let (src, then, first) = match self.walk.cube.remove(&stack_of(c, new)) {
                Some(s) => (s.rows, s.closes, false),
                None => {
                    let a = self.walk.gen_first[c];
                    (self.walk.gen[a..a + self.walk.gen_count[c]].to_vec(), self.walk.gen_closes, true)
                }
            };
            for mut row in src {
                if first && self.walk.plant_x != 0.0 {
                    for k in 0..3 {
                        row.r[k][0] = row.r[k][0] + self.walk.plant_x;
                    }
                }
                row.mol = Mol {
                    coarse: 1,
                    cprev: 1,
                    grp: row.mol.grp,
                    ins: 0,
                    cell: row.mol.cell,
                    dwell: advance(row.mol.dwell, self.closes5, then),
                    afine: 0,
                    done: 0,
                };
                rows.push(row);
                since.push(false);
            }
        }
        // (c) the window, its elements and DEG5
        self.w_install(&rows, &since);
        // (d) the leg closes
        self.walk.walk_work = self.walk.walk_work + self.work5;
        for a in 0..3 {
            self.walk.walk_jg[a] = self.walk.walk_jg[a] + self.jg5[a];
        }
        self.walk.legs += 1;
        self.work5 = 0.0;
        self.jg5 = [0.0; 3];
        self.epot5 = 0.0;
        // (e) the focus
        self.walk.focus = new;
        changing.iter().filter(|&&b| b).count() as i32
    }

    /// A composite's count (item 9), whole.
    fn w_count(&self, l: i32, j: i32) -> u128 {
        let f = self.walk.focus;
        if l == 1 {
            let (sx, sy, iz) = ((j % 3) as i64, ((j / 3) % 3) as i64, (j / 9) as i64);
            let (x, y) = (3 * (f[0] / 3) + sx, 3 * (f[1] / 3) + sy);
            let cell = (((iz * 9) + (y % 9)) * 9 + (x % 9)) as i32;
            return (0..self.n5).filter(|&m| self.w_home(m) == cell).count() as u128;
        }
        // the composite's stacks: lo <= (X, Y, Z) < hi
        let (lo, hi) = if l == 27 {
            ([0i64; 3], [POW3_26, POW3_26, POW3_25])
        } else {
            let (p, pz) = (pow3(l as u32), pow3(l as u32 - 1));
            let (w, wz) = (p / 3, pz / 3);
            let c = [3 * (f[0] / p) + (j % 3) as i64, 3 * (f[1] / p) + ((j / 3) % 3) as i64, 3 * (f[2] / pz) + (j / 9) as i64];
            ([c[0] * w, c[1] * w, c[2] * wz], [(c[0] + 1) * w, (c[1] + 1) * w, (c[2] + 1) * wz])
        };
        let inside = |s: [i64; 3]| (0..3).all(|a| lo[a] <= s[a] && s[a] < hi[a]);
        let col = |s: [i64; 3]| ((s[1] % 9) * 9 + (s[0] % 9)) as usize;
        let gen: u128 = if l >= 3 {
            self.walk.g[l as usize]
        } else {
            let mut g = 0u128;
            for sy in 0..3 {
                for sx in 0..3 {
                    g += self.walk.gen_count[col([lo[0] + sx, lo[1] + sy, lo[2]])] as u128;
                }
            }
            g
        };
        let mut d: i128 = 0;
        for (key, s) in &self.walk.cube {
            if inside(*key) {
                d += (s.rows.len() as i128) - (self.walk.gen_count[col(*key)] as i128);
            }
        }
        let members = self.w_members();
        for c in 0..COLUMNS {
            if inside(stack_of(c, f)) {
                d += (members[c].len() as i128) - (self.walk.gen_count[c] as i128);
            }
        }
        let total = (gen as i128) + d;
        assert!(total >= 0, "a composite of {total} molecules");
        total as u128
    }

    /// `m_walk_count(L, j, w) -> i64` (item 9): the low word (`w` 0) or the high (`w` 1).
    pub fn m_walk_count(&mut self, l: i32, j: i32, w: i32) -> i64 {
        if !self.walk.on {
            self.wrefuse(1);
            return 0;
        }
        let ok = (w == 0 || w == 1) && ((l == 1 && (0..36).contains(&j)) || ((2..=26).contains(&l) && (0..27).contains(&j)) || (l == 27 && j == 0));
        if !ok {
            self.wrefuse(9);
            return 0;
        }
        let v = self.w_count(l, j);
        if w == 0 {
            v as u64 as i64
        } else {
            (v >> 64) as u64 as i64
        }
    }

    /// `m_walk_digest() -> i64` (item 10): FNV-1a over each molecule's `R5`, `V5`, `RELV5`, `F5` and its
    /// `coarse`, `cprev`, `grp`, `cell` and `dwell`.
    pub fn m_walk_digest(&self) -> u64 {
        let mut b = Vec::with_capacity(308 * self.n5);
        for m in 0..self.n5 {
            for reg in [&self.r5, &self.v5, &self.relv5, &self.f5] {
                for k in 0..3 {
                    for c in 0..3 {
                        b.extend_from_slice(&reg[3 * m + k][c].to_le_bytes());
                    }
                }
            }
            let mo = &self.mol[m];
            for v in [mo.coarse, mo.cprev, mo.grp, mo.cell, mo.dwell] {
                b.extend_from_slice(&v.to_le_bytes());
            }
        }
        fnv_bytes(&b)
    }

    /// `m_walk_bank() -> i32`: the stacks outside the window that are not their generated form.
    pub fn m_walk_bank(&self) -> i32 {
        if !self.walk.on {
            return 0;
        }
        self.walk.cube.values().filter(|s| !s.generated).count() as i32
    }

    /// `m_walk_bank_digest() -> i64` (item 10): the wrapping sum over those stacks of FNV-1a over the address,
    /// the count and each member's first 288 bytes, `grp`, `cell` and its closes advanced to now.
    pub fn m_walk_bank_digest(&self) -> u64 {
        if !self.walk.on {
            return 0;
        }
        let mut sum = 0u64;
        for (key, s) in &self.walk.cube {
            if s.generated {
                continue;
            }
            let mut b = Vec::with_capacity(28 + 300 * s.rows.len());
            for a in key {
                b.extend_from_slice(&a.to_le_bytes());
            }
            b.extend_from_slice(&(s.rows.len() as i32).to_le_bytes());
            for row in &s.rows {
                for reg in [&row.r, &row.v, &row.relv, &row.f] {
                    for k in 0..3 {
                        for c in 0..3 {
                            b.extend_from_slice(&reg[k][c].to_le_bytes());
                        }
                    }
                }
                for v in [row.mol.grp, row.mol.cell, advance(row.mol.dwell, self.closes5, s.closes)] {
                    b.extend_from_slice(&v.to_le_bytes());
                }
            }
            sum = sum.wrapping_add(fnv_bytes(&b));
        }
        sum
    }

    /// `m_walk_touched() -> i32`: the window's columns that are not their generated form.
    pub fn m_walk_touched(&self) -> i32 {
        if !self.walk.on {
            return 0;
        }
        let members = self.w_members();
        (0..COLUMNS).filter(|&c| !self.w_generated(c, &members[c])).count() as i32
    }

    /// `m_walk_span(k) -> f64` (item 10): the extent on x (`k` 0) or y (1) of the molecules that are fine or
    /// took a pair term at the last pass, each placed by its stack's address.
    pub fn m_walk_span(&mut self, k: i32) -> f64 {
        if !self.walk.on || !(k == 0 || k == 1) {
            return 0.0;
        }
        let ax = k as usize;
        let l = self.side5;
        let e = l / 9.0;
        let f = self.walk.focus[ax];
        let (mut lo, mut hi, mut any) = (0.0f64, 0.0f64, false);
        for m in 0..self.n5 {
            if self.mol[m].coarse != 0 && self.deg5[m] == 0 {
                continue;
            }
            let o = self.r5[3 * m][ax];
            let u = o - (l * (o / l).floor());
            let a = self.cell_index(u / e).clamp(0, 8);
            let d = offset(a as i64, f);
            let p = ((d as f64) * e) + (u - ((a as f64) * e));
            if !any {
                lo = p;
                hi = p;
                any = true;
            } else {
                if p < lo {
                    lo = p;
                }
                if p > hi {
                    hi = p;
                }
            }
        }
        if any {
            hi - lo
        } else {
            0.0
        }
    }

    /// `m_walk_addr(c) -> i64`: the focus's `X`, `Y`, `Z`.
    pub fn m_walk_addr(&self, c: i32) -> i64 {
        if self.walk.on && (0..3).contains(&c) {
            self.walk.focus[c as usize]
        } else {
            0
        }
    }

    pub fn m_walk_legs(&self) -> i32 {
        if self.walk.on {
            self.walk.legs
        } else {
            0
        }
    }

    pub fn m_walk_work(&self) -> f64 {
        if self.walk.on {
            self.walk.walk_work
        } else {
            0.0
        }
    }

    pub fn m_walk_ground(&self, c: i32) -> f64 {
        if self.walk.on && (0..3).contains(&c) {
            self.walk.walk_jg[c as usize]
        } else {
            0.0
        }
    }

    pub fn m_walk_cz(&self) -> f64 {
        if self.walk.on {
            self.walk.cz
        } else {
            0.0
        }
    }

    /// `m_walk_refusals() -> i32` and `m_walk_why() -> i32`: from the instance's start, whatever boots it.
    pub fn m_walk_refusals(&self) -> i32 {
        self.walk.wrefusals
    }

    pub fn m_walk_why(&self) -> i32 {
        self.walk.why
    }

    // ---------------------------------------------------------- the referee's own (no kernel byte)

    /// Each molecule's name, `144·t + q` of scene 6 at its start, and whether it has stood in the window since
    /// the walk began.
    pub fn walk_names(&self) -> &[u32] {
        &self.walk.names[..self.n5]
    }

    pub fn walk_since(&self) -> &[bool] {
        &self.walk.since[..self.n5]
    }

    /// W0 (c): from here every arriving generated row stands `dx` further in x.
    pub fn walk_plant(&mut self, dx: f64) {
        self.walk.plant_x = dx;
    }

    /// The record's count of column `c`, and of cell `c`.
    pub fn walk_gen_count(&self, c: usize) -> usize {
        self.walk.gen_count[c]
    }

    pub fn walk_gen_cell(&self, c: usize) -> i32 {
        self.walk.gen_cell[c]
    }

    /// `G_L` for `L` 3 to 27.
    pub fn walk_g(&self, l: usize) -> u128 {
        self.walk.g[l]
    }

    /// The stacks the referee holds outside the window, and those of them the kernel banks.
    pub fn walk_outside(&self) -> usize {
        self.walk.cube.len()
    }

    /// The elements alive, and the molecules in one.
    pub fn walk_elements(&self) -> (i32, usize) {
        (self.live5, (0..self.n5).filter(|&m| self.mol[m].grp >= 0).count())
    }

    /// A molecule's column, `home mod 81`.
    pub fn walk_col(&self, m: usize) -> usize {
        self.w_col(m)
    }

    /// `R_MOL`, the reach inside which the kernel evaluates a pair.
    pub fn walk_r_mol(&self) -> f64 {
        self.r_mol()
    }
}
