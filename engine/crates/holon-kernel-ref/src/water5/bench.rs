//! The bench's referee (`engine/kernel/briefs/BENCH.md`, brief 8): the `k_*` functions on [`Mirror`]. The reach of a
//! hydrogen and the step are the fields `oh5` and `dt5` of the law laid (`engine/kernel/briefs/LAW.md`, B5), law 0's
//! from `new` on.
//!
//! A child of `water5`, so that it reads and writes `Mirror`'s own fields as `src_s5k/9i_bench5.wat` reads and
//! writes the kernel's memory. No function of the step is changed here: `k_steps` calls the step and then, on
//! the velocities it left, takes the mean velocity out, resets its zones and fills its bins.
//!
//! The ice table (B3) is made here in whole numbers: the bonds of ordinary ice's cell of eight, the hydrogens
//! laid by closed rounds on the lattice closed in all three directions, turned at chance, and turned again
//! until their lean is gone. The kernel carries the table's bytes and checks their hash.

use super::*;
use std::sync::OnceLock;

/// The ice table's bytes at `$KICE5`, and `$KICE5` in `kernel_s5k.wasm` (`src_s5k/00_memory.wat`).
pub const KICE_BYTES: usize = 4096;
pub const KICE_BASE: u32 = 0x49B_2000;
/// The lattice the codes are made on: cells along `a`, `b` and `c` (5, 10 and 3), eight molecules a cell.
pub const ICE_A: usize = 5;
pub const ICE_B: usize = 10;
pub const ICE_C: usize = 3;
pub const ICE_MOLS: usize = 8 * ICE_A * ICE_B * ICE_C;
/// A type's place in its cell: twice its fraction of `a`, six times that of `b`, sixteen times that of `c`.
pub const X2: [i32; 8] = [0, 0, 1, 1, 1, 1, 0, 0];
pub const Y6: [i32; 8] = [2, 2, 1, 1, 5, 5, 4, 4];
pub const Z16: [i32; 8] = [1, 7, 9, 15, 1, 7, 9, 15];
/// The generator's seed, the turns at chance and the most turns against the lean.
pub const ICE_SEED: u64 = 0x6265_6E63_686B;
pub const ICE_TURNS: usize = 20_000;
pub const ICE_LEAN_TURNS: usize = 200_000;
/// The bench's scene number.
pub const SCENE_COLUMN: i32 = 7;
/// The words' bytes at `$KB5` that `k_digest` reads, and the bins' bytes at `$KBIN5`.
pub const KB_BYTES: usize = 320;
pub const KBIN_BYTES: usize = 64 * 24;

/// The splitmix64 stream of `water5.rs`'s `Splitmix`, read as its 64 bits.
struct Sm(u64);
impl Sm {
    fn next(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }
    /// A choice among `n`: the value modulo `n`.
    fn below(&mut self, n: usize) -> usize {
        (self.next() % (n as u64)) as usize
    }
}

/// A bond of a type: the bonded molecule is of type `t` in the cell `(i + di, j + dj, l + dl)`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Bond {
    pub di: i32,
    pub dj: i32,
    pub dl: i32,
    pub t: usize,
}

impl Bond {
    /// The bond's vector from a molecule of type `from`, in whole numbers of `(a/2, b/6, c/16)`.
    pub fn vector(&self, from: usize) -> [i32; 3] {
        [
            2 * self.di + X2[self.t] - X2[from],
            6 * self.dj + Y6[self.t] - Y6[from],
            16 * self.dl + Z16[self.t] - Z16[from],
        ]
    }
}

/// `24·dx² + 8·dy² + dz²`: 96 times a squared length in units of `a²`.
pub fn len96(v: [i32; 3]) -> i64 {
    let (x, y, z) = (v[0] as i64, v[1] as i64, v[2] as i64);
    24 * x * x + 8 * y * y + z * z
}

/// B3 (a): each type's four bonds, those of squared length 36, ordered by `(dj, dl, di, t')` ascending.
pub fn ice_bonds() -> [[Bond; 4]; 8] {
    let mut out = [[Bond { di: 0, dj: 0, dl: 0, t: 0 }; 4]; 8];
    for (t, row) in out.iter_mut().enumerate() {
        let mut found: Vec<Bond> = Vec::new();
        for dj in -1..=1 {
            for dl in -1..=1 {
                for di in -1..=1 {
                    for t2 in 0..8 {
                        let b = Bond { di, dj, dl, t: t2 };
                        if len96(b.vector(t)) == 36 {
                            found.push(b);
                        }
                    }
                }
            }
        }
        assert_eq!(found.len(), 4, "type {t} has {} bonds of squared length 36", found.len());
        row.copy_from_slice(&found);
    }
    out
}

/// A molecule's index on the closed lattice: `m = 120·j + 8·(5·l + i) + t`.
pub fn ice_index(i: usize, j: usize, l: usize, t: usize) -> usize {
    120 * j + 8 * (5 * l + i) + t
}

/// A molecule's cell and type from its index: `(i, j, l, t)`.
pub fn ice_place(m: usize) -> (usize, usize, usize, usize) {
    let t = m % 8;
    let cell = (m / 8) % 15;
    (cell % 5, m / 120, cell / 5, t)
}

/// The ice as the referee makes it: the bonds, every molecule's four neighbours on the closed lattice with the
/// bond that leads back, which of its bonds carry its hydrogens, and the lean left.
#[derive(Clone, Debug)]
pub struct Ice {
    pub bonds: [[Bond; 4]; 8],
    /// `nb[m][k]`: the molecule at the end of bond `k` of `m`, and that molecule's bond back to `m`.
    pub nb: Vec<[(usize, usize); 4]>,
    /// `out[m][k]`: `m` gives a hydrogen along its bond `k`.
    pub out: Vec<[bool; 4]>,
    /// The sum of every hydrogen's bond vector, in whole numbers of `(a/2, b/6, c/16)`.
    pub lean: [i64; 3],
    /// The turns of (d) that were kept.
    pub lean_kept: usize,
}

impl Ice {
    fn lean_of(&self) -> [i64; 3] {
        let mut d = [0i64; 3];
        for m in 0..ICE_MOLS {
            let t = m % 8;
            for k in 0..4 {
                if self.out[m][k] {
                    let v = self.bonds[t][k].vector(t);
                    for c in 0..3 {
                        d[c] += v[c] as i64;
                    }
                }
            }
        }
        d
    }

    /// B3 (c): from `m0` follow a hydrogen drawn by the generator until the walk meets itself. Returns the
    /// closed part as `(molecule, bond)` pairs in the walk's order.
    fn closed_part(&self, rng: &mut Sm, m0: usize) -> Vec<(usize, usize)> {
        let mut at = vec![usize::MAX; ICE_MOLS];
        let mut path: Vec<(usize, usize)> = Vec::new();
        let mut cur = m0;
        at[cur] = 0;
        loop {
            let outs: Vec<usize> = (0..4).filter(|&k| self.out[cur][k]).collect();
            assert_eq!(outs.len(), 2, "molecule {cur} gives {} hydrogens", outs.len());
            let k = outs[rng.below(2)];
            path.push((cur, k));
            let next = self.nb[cur][k].0;
            if at[next] != usize::MAX {
                return path.split_off(at[next]);
            }
            at[next] = path.len();
            cur = next;
        }
    }

    fn turn(&mut self, part: &[(usize, usize)]) {
        for &(m, k) in part {
            let (n, back) = self.nb[m][k];
            self.out[m][k] = false;
            self.out[n][back] = true;
        }
    }

    /// The table of B3.
    pub fn make() -> Ice {
        let bonds = ice_bonds();
        let mut nb = vec![[(0usize, 0usize); 4]; ICE_MOLS];
        for (m, row) in nb.iter_mut().enumerate() {
            let (i, j, l, t) = ice_place(m);
            for k in 0..4 {
                let b = bonds[t][k];
                let i2 = (i as i32 + b.di).rem_euclid(ICE_A as i32) as usize;
                let j2 = (j as i32 + b.dj).rem_euclid(ICE_B as i32) as usize;
                let l2 = (l as i32 + b.dl).rem_euclid(ICE_C as i32) as usize;
                let back = (0..4)
                    .find(|&q| {
                        let r = bonds[b.t][q];
                        r.di == -b.di && r.dj == -b.dj && r.dl == -b.dl && r.t == t
                    })
                    .expect("a bond has its way back");
                row[k] = (ice_index(i2, j2, l2, b.t), back);
            }
        }
        let mut ice = Ice { bonds, nb, out: vec![[false; 4]; ICE_MOLS], lean: [0; 3], lean_kept: 0 };
        let mut rng = Sm(ICE_SEED);
        // (b) rounds
        let mut taken = vec![[false; 4]; ICE_MOLS];
        for start in 0..ICE_MOLS {
            while taken[start].iter().any(|x| !x) {
                let mut cur = start;
                loop {
                    let free: Vec<usize> = (0..4).filter(|&k| !taken[cur][k]).collect();
                    if free.is_empty() {
                        assert_eq!(cur, start, "a round ends away from its start");
                        break;
                    }
                    let k = free[rng.below(free.len())];
                    let (n, back) = ice.nb[cur][k];
                    taken[cur][k] = true;
                    taken[n][back] = true;
                    ice.out[cur][k] = true;
                    ice.out[n][back] = false;
                    cur = n;
                }
            }
        }
        // (c) turns at chance
        for _ in 0..ICE_TURNS {
            let m0 = rng.below(ICE_MOLS);
            let part = ice.closed_part(&mut rng, m0);
            ice.turn(&part);
        }
        // (d) turns kept only when the lean falls
        let cost = |d: [i64; 3]| 24 * d[0] * d[0] + 8 * d[1] * d[1] + d[2] * d[2];
        let mut lean = ice.lean_of();
        for _ in 0..ICE_LEAN_TURNS {
            if cost(lean) == 0 {
                break;
            }
            let m0 = rng.below(ICE_MOLS);
            let part = ice.closed_part(&mut rng, m0);
            let mut next = lean;
            for &(m, k) in &part {
                let v = ice.bonds[m % 8][k].vector(m % 8);
                for c in 0..3 {
                    next[c] -= 2 * v[c] as i64;
                }
            }
            if cost(next) < cost(lean) {
                ice.turn(&part);
                lean = next;
                ice.lean_kept += 1;
            }
        }
        assert_eq!(lean, ice.lean_of(), "the lean carried is the lean summed");
        ice.lean = lean;
        ice
    }

    /// The 4,096 bytes of `$KICE5`: the bonds, then a code a molecule.
    pub fn bytes(&self) -> Vec<u8> {
        let mut b = vec![0u8; KICE_BYTES];
        for t in 0..8 {
            for k in 0..4 {
                let o = 16 * t + 4 * k;
                let bd = self.bonds[t][k];
                b[o] = bd.di as i8 as u8;
                b[o + 1] = bd.dj as i8 as u8;
                b[o + 2] = bd.dl as i8 as u8;
                b[o + 3] = bd.t as u8;
            }
        }
        for m in 0..ICE_MOLS {
            let outs: Vec<usize> = (0..4).filter(|&k| self.out[m][k]).collect();
            assert_eq!(outs.len(), 2);
            b[128 + m] = (outs[0] + 4 * outs[1]) as u8;
        }
        b
    }
}

/// The ice, made once.
pub fn ice() -> &'static Ice {
    static ICE: OnceLock<Ice> = OnceLock::new();
    ICE.get_or_init(Ice::make)
}

/// `$KICE5`'s bytes.
pub fn ice_table() -> &'static Vec<u8> {
    static T: OnceLock<Vec<u8>> = OnceLock::new();
    T.get_or_init(|| ice().bytes())
}

/// `9j_table5k.wat`: the table as one data segment at `$KICE5`'s address, 32 bytes a line.
pub fn ice_table_wat(bytes: &[u8]) -> String {
    assert_eq!(bytes.len(), KICE_BYTES);
    let used = 128 + ICE_MOLS;
    let mut s = String::new();
    s.push_str(";; 9j_table5k.wat: the bench's ice table (engine/kernel/briefs/BENCH.md, B3), written by\n");
    s.push_str(";; `cargo run --release -p holon-kernel-ref --example pin5k`. Do not edit: the bytes are the referee's.\n");
    s.push_str(";; Bytes 0 to 127: each type's four bonds (di, dj, dl, t'). Bytes 128 to 1,327: a code a molecule,\n");
    s.push_str(";; k1 + 4 k2, the two bonds its hydrogens lie on. The rest of the 4,096 bytes are zero.\n");
    s.push_str(&format!("(data (i32.const 0x{KICE_BASE:X})\n"));
    for row in bytes[..used].chunks(32) {
        s.push_str("  \"");
        for b in row {
            s.push_str(&format!("\\{b:02x}"));
        }
        s.push_str("\"\n");
    }
    s.push_str(")\n");
    s
}

/// A zone (B2): 64 bytes of `$KB5`.
#[derive(Clone, Copy, Debug, Default)]
pub struct Zone {
    pub on: i32,
    /// Members at the last step.
    pub n: i32,
    pub dof: i32,
    pub lo: f64,
    pub hi: f64,
    pub t0: f64,
    pub tau: f64,
    pub heat: f64,
    /// The zone's temperature before the last reset.
    pub tz: f64,
}

/// A bin (B1): 24 bytes of `$KBIN5`.
#[derive(Clone, Copy, Debug, Default)]
pub struct Bin {
    pub n: i64,
    pub dof: i64,
    pub ke: f64,
}

/// The bench's words and bins (B2), and the table.
#[derive(Clone, Debug)]
pub struct Bench {
    pub krefusals: i32,
    pub kwhy: i32,
    pub khold: i32,
    pub knb: i32,
    pub kcount: i64,
    pub kheld: f64,
    pub kblo: f64,
    pub kbw: f64,
    pub zones: [Zone; 4],
    pub bins: [Bin; 64],
    /// `$KICE5`: a table, as CONST5 is (no call clears it; the gate writes a byte of it in `refuse`).
    pub ice: Vec<u8>,
    /// A planted fault of the referee's own test (`tests/kernel5k_ref.rs`; 0: none). 1: a molecule's code read
    /// from the next molecule. 2: the heat counted with `lambda - 1.0`. 3: a bin's freedoms counted as 3.
    /// 4: the hold's mean velocity over the oxygens' mass alone. 5: a zone's temperature over six freedoms too
    /// many. 6: a zone's count one too many. 7: the hydrogens laid at 1.01 of their reach and stored unshaken.
    /// 8: a zone's `tau` refused only at or under 0.0.
    pub plant: u32,
}

impl Bench {
    pub fn new() -> Bench {
        Bench {
            krefusals: 0,
            kwhy: 0,
            khold: 0,
            knb: 0,
            kcount: 0,
            kheld: 0.0,
            kblo: 0.0,
            kbw: 0.0,
            zones: [Zone::default(); 4],
            bins: [Bin::default(); 64],
            ice: ice_table().clone(),
            plant: 0,
        }
    }

    /// `$KB5`'s first 320 bytes as the kernel holds them.
    pub fn words(&self) -> Vec<u8> {
        let mut b = vec![0u8; KB_BYTES];
        b[0..4].copy_from_slice(&self.krefusals.to_le_bytes());
        b[4..8].copy_from_slice(&self.kwhy.to_le_bytes());
        b[8..12].copy_from_slice(&self.khold.to_le_bytes());
        b[12..16].copy_from_slice(&self.knb.to_le_bytes());
        b[16..24].copy_from_slice(&self.kcount.to_le_bytes());
        b[24..32].copy_from_slice(&self.kheld.to_le_bytes());
        b[32..40].copy_from_slice(&self.kblo.to_le_bytes());
        b[40..48].copy_from_slice(&self.kbw.to_le_bytes());
        for (i, z) in self.zones.iter().enumerate() {
            let o = 64 + 64 * i;
            b[o..o + 4].copy_from_slice(&z.on.to_le_bytes());
            b[o + 4..o + 8].copy_from_slice(&z.n.to_le_bytes());
            b[o + 8..o + 12].copy_from_slice(&z.dof.to_le_bytes());
            b[o + 16..o + 24].copy_from_slice(&z.lo.to_le_bytes());
            b[o + 24..o + 32].copy_from_slice(&z.hi.to_le_bytes());
            b[o + 32..o + 40].copy_from_slice(&z.t0.to_le_bytes());
            b[o + 40..o + 48].copy_from_slice(&z.tau.to_le_bytes());
            b[o + 48..o + 56].copy_from_slice(&z.heat.to_le_bytes());
            b[o + 56..o + 64].copy_from_slice(&z.tz.to_le_bytes());
        }
        b
    }

    /// `$KBIN5`'s 1,536 bytes.
    pub fn bin_bytes(&self) -> Vec<u8> {
        let mut b = Vec::with_capacity(KBIN_BYTES);
        for x in &self.bins {
            b.extend_from_slice(&x.n.to_le_bytes());
            b.extend_from_slice(&x.dof.to_le_bytes());
            b.extend_from_slice(&x.ke.to_le_bytes());
        }
        b
    }
}

impl Default for Bench {
    fn default() -> Bench {
        Bench::new()
    }
}

impl Mirror {
    /// A refusal (B9): `krefusals + 1`, the code in `kwhy`, and −1.
    fn krefuse(&mut self, code: i32) -> i32 {
        self.bench.krefusals += 1;
        self.bench.kwhy = code;
        -1
    }

    /// `k_reset()`: `$KB5` and `$KBIN5` zeroed.
    pub fn k_reset(&mut self) {
        let b = &mut self.bench;
        b.krefusals = 0;
        b.kwhy = 0;
        b.khold = 0;
        b.knb = 0;
        b.kcount = 0;
        b.kheld = 0.0;
        b.kblo = 0.0;
        b.kbw = 0.0;
        b.zones = [Zone::default(); 4];
        b.bins = [Bin::default(); 64];
    }

    /// The gate's write of a byte into `$KICE5` (`refuse`'s broken table).
    pub fn write_kice(&mut self, off: usize, v: u8) {
        self.bench.ice[off] = v;
    }

    /// `k_column(nz, side, rise, head, fnv) -> i32` (B4): the ice column of `120·nz` molecules, laid as S5's
    /// `start` lays a scene.
    pub fn k_column(&mut self, nz: i32, side: f64, rise: f64, head: f64, fnv: u64) -> i32 {
        let code = if !(1..=10).contains(&nz) || self.n_max < 120 * (nz as usize) {
            1
        } else if self.table_refused() || self.type_refused(0) {
            6
        } else if !(side >= 2.0 * (self.row_of(COULOMB_SF).p[1] + (2.0 * self.ext_of(&[0]))) && side <= 1.0e6) {
            2
        } else if !(rise > 0.0 && rise <= 1.0e6) {
            3
        } else if !(head >= 10.0 && head <= 1.0e6) {
            4
        } else if fnv_bytes(&self.bench.ice) != fnv {
            5
        } else {
            0
        };
        if code != 0 {
            self.krefuse(code);
            self.init_refusals5 += 1;
            return 0;
        }
        self.zero_scene_state();
        let n = 120 * (nz as usize);
        self.scene5 = SCENE_COLUMN;
        self.side5 = side;
        self.floor5 = 0.0 - head;
        self.ceil5 = ((nz as f64) * rise) + head;
        self.n5 = n;
        for m in 0..n {
            self.mtype[m] = 0;
        }
        self.ext5 = self.ext_of(&[0]);
        let (sinh, cosh) = (self.sinh(), self.cosh());
        let plant = self.bench.plant;
        for m in 0..n {
            let t = m % 8;
            let cell = (m / 8) % 15;
            let (i, l, j) = ((cell % 5) as i32, (cell / 5) as i32, (m / 120) as i32);
            let o = [
                (((2 * i + X2[t]) as f64) * side) / 10.0,
                (((16 * l + Z16[t]) as f64) * side) / 48.0,
                (((6 * j + Y6[t]) as f64) * rise) / 6.0,
            ];
            let code = self.bench.ice[128 + if plant == 1 { (m + 1) % n } else { m }] as usize;
            let ks = [code & 3, (code >> 2) & 3];
            let mut u = [[0.0f64; 3]; 2];
            for (q, &k) in ks.iter().enumerate() {
                let b = 16 * t + 4 * k;
                let di = self.bench.ice[b] as i8 as i32;
                let dj = self.bench.ice[b + 1] as i8 as i32;
                let dl = self.bench.ice[b + 2] as i8 as i32;
                let t2 = self.bench.ice[b + 3] as usize;
                let d = [
                    (((2 * di + X2[t2] - X2[t]) as f64) * side) / 10.0,
                    (((16 * dl + Z16[t2] - Z16[t]) as f64) * side) / 48.0,
                    (((6 * dj + Y6[t2] - Y6[t]) as f64) * rise) / 6.0,
                ];
                let len = dot(d, d).sqrt();
                u[q] = [d[0] / len, d[1] / len, d[2] / len];
            }
            let s = [u[0][0] + u[1][0], u[0][1] + u[1][1], u[0][2] + u[1][2]];
            let sl = dot(s, s).sqrt();
            let b = [s[0] / sl, s[1] / sl, s[2] / sl];
            let w = sub(u[0], u[1]);
            let wl = dot(w, w).sqrt();
            let p = [w[0] / wl, w[1] / wl, w[2] / wl];
            let reach = if plant == 7 { self.oh5 * 1.01 } else { self.oh5 };
            let mut q = [o; 3];
            for c in 0..3 {
                q[1][c] = (o[c] + (b[c] * (reach * cosh))) + (p[c] * (reach * sinh));
                q[2][c] = (o[c] + (b[c] * (reach * cosh))) - (p[c] * (reach * sinh));
            }
            let mut r = q;
            let (cons, mass) = self.shake_row(m);
            if plant != 7 {
                shake(&mut r, &q, &cons, &mass, &mut self.report);
            }
            for k in 0..3 {
                self.r5[3 * m + k] = r[k];
                self.v5[3 * m + k] = [0.0; 3];
            }
        }
        let r_mol = self.r_mol();
        self.relist(r_mol);
        let _ = self.forces();
        let bath = self.row_of(BATH);
        self.bath_on5 = 1;
        self.bath_t0 = bath.p[0];
        self.bath_tau = bath.p[1];
        self.ekin5 = self.ekin();
        self.kb5 = self.ekin5;
        self.elf5 = self.epot5 + (0.5 * (self.kb5 + self.ekin5));
        self.l0_5 = self.elf5;
        self.p0 = self.momentum();
        for m in 0..n {
            self.mol[m].cell = -1;
            self.mol[m].grp = -1;
        }
        1
    }

    /// `k_zone(i, on, lo, hi, t0, tau) -> i32` (B5).
    pub fn k_zone(&mut self, i: i32, on: i32, lo: f64, hi: f64, t0: f64, tau: f64) -> i32 {
        if !(0..=3).contains(&i) {
            return self.krefuse(7);
        }
        if on != 0 {
            if !(hi > lo) {
                return self.krefuse(8);
            }
            if !(t0 > 0.0 && t0 <= 1.0e6) {
                return self.krefuse(9);
            }
            let least = if self.bench.plant == 8 { f64::MIN_POSITIVE } else { self.dt5 };
            if !(tau >= least) {
                return self.krefuse(10);
            }
        }
        self.bench.zones[i as usize] =
            Zone { on: (on != 0) as i32, n: 0, dof: 0, lo, hi, t0, tau, heat: 0.0, tz: 0.0 };
        0
    }

    /// `k_bins(nb, lo, hi) -> i32` (B6).
    pub fn k_bins(&mut self, nb: i32, lo: f64, hi: f64) -> i32 {
        if !(0..=64).contains(&nb) {
            return self.krefuse(11);
        }
        if nb > 0 && !(hi > lo) {
            return self.krefuse(12);
        }
        self.bench.knb = nb;
        self.bench.kblo = lo;
        self.bench.kbw = if nb > 0 { (hi - lo) / (nb as f64) } else { 0.0 };
        self.bench.bins = [Bin::default(); 64];
        0
    }

    /// `k_hold(on)`.
    pub fn k_hold(&mut self, on: i32) {
        self.bench.khold = (on != 0) as i32;
    }

    /// A molecule's kinetic energy in the zone's form: its sites' `((0.5·mass)·dot(v, v))/ACCEL` from 0.0.
    fn ke_mol(&self, m: usize) -> f64 {
        let mut e = 0.0f64;
        for k in 0..self.nsites(m) {
            let v = self.v5[3 * m + k];
            e = e + (((0.5 * self.mass(m, k)) * dot(v, v)) / ACCEL);
        }
        e
    }

    /// `k_steps(n) -> i32` (B7).
    pub fn k_steps(&mut self, n: i32) -> i32 {
        if self.framed5 != 0 {
            return self.krefuse(13);
        }
        if self.n5 == 0 {
            return 0;
        }
        let plant = self.bench.plant;
        for _ in 0..n {
            // 1.
            self.step(self.dt5);
            let nm = self.n5;
            // 2. the hold
            if self.bench.khold != 0 {
                let before = self.ekin();
                let p = self.momentum();
                let mut mt = 0.0f64;
                for m in 0..nm {
                    mt = mt + if plant == 4 { self.mass(m, 0) } else { self.mtot(m) };
                }
                let vc = [p[0] / mt, p[1] / mt, p[2] / mt];
                for m in 0..nm {
                    for k in 0..self.nsites(m) {
                        for c in 0..3 {
                            self.v5[3 * m + k][c] = self.v5[3 * m + k][c] - vc[c];
                        }
                    }
                }
                self.ekin5 = self.ekin();
                self.bench.kheld = self.bench.kheld + (self.ekin5 - before);
            }
            // 3. the zones
            let mut any = false;
            for i in 0..4 {
                let z = self.bench.zones[i];
                if z.on == 0 {
                    continue;
                }
                any = true;
                let inside = |me: &Mirror, m: usize| {
                    let h = me.r5[3 * m][2];
                    h >= z.lo && h < z.hi
                };
                let mut ke = 0.0f64;
                let mut dof = 0i32;
                let mut members = 0i32;
                for m in 0..nm {
                    if !inside(self, m) {
                        continue;
                    }
                    for k in 0..self.nsites(m) {
                        let v = self.v5[3 * m + k];
                        ke = ke + (((0.5 * self.mass(m, k)) * dot(v, v)) / ACCEL);
                    }
                    dof += 3 * (self.nsites(m) as i32) - (self.ncons(m) as i32);
                    members += 1;
                }
                let mut tz = 0.0f64;
                if dof > 0 {
                    tz = (2.0 * ke) / (K_B * ((dof + if plant == 5 { 6 } else { 0 }) as f64));
                    let t = fmax(tz, 1.0, &mut self.report);
                    let arg = 1.0 + ((self.dt5 / z.tau) * ((z.t0 / t) - 1.0));
                    let lambda = fmax(arg, 0.0, &mut self.report).sqrt();
                    for m in 0..nm {
                        if !inside(self, m) {
                            continue;
                        }
                        for k in 0..self.nsites(m) {
                            for c in 0..3 {
                                self.v5[3 * m + k][c] = self.v5[3 * m + k][c] * lambda;
                            }
                        }
                    }
                    let gain = if plant == 2 { ke * (lambda - 1.0) } else { ke * ((lambda * lambda) - 1.0) };
                    self.bench.zones[i].heat = z.heat + gain;
                }
                self.bench.zones[i].n = members + (plant == 6) as i32;
                self.bench.zones[i].dof = dof;
                self.bench.zones[i].tz = tz;
            }
            if any {
                self.ekin5 = self.ekin();
            }
            // 4. the bins
            if self.bench.knb > 0 {
                let (lo, bw, nb) = (self.bench.kblo, self.bench.kbw, self.bench.knb);
                for m in 0..nm {
                    let q = (self.r5[3 * m][2] - lo) / bw;
                    if q >= 0.0 && q < (nb as f64) {
                        let b = q as i32 as usize;
                        let kem = self.ke_mol(m);
                        let d = 3 * (self.nsites(m) as i64) - (self.ncons(m) as i64);
                        let bin = &mut self.bench.bins[b];
                        bin.n += 1;
                        bin.dof += if plant == 3 { 3 } else { d };
                        bin.ke = bin.ke + kem;
                    }
                }
            }
            // 5.
            self.bench.kcount += 1;
        }
        0
    }

    // ---------------------------------------------------------- the readings (B8)

    pub fn k_heat(&self, i: i32) -> f64 {
        if (0..=3).contains(&i) {
            self.bench.zones[i as usize].heat
        } else {
            0.0
        }
    }
    pub fn k_zone_n(&self, i: i32) -> i32 {
        if (0..=3).contains(&i) {
            self.bench.zones[i as usize].n
        } else {
            0
        }
    }
    pub fn k_zone_t(&self, i: i32) -> f64 {
        if (0..=3).contains(&i) {
            self.bench.zones[i as usize].tz
        } else {
            0.0
        }
    }
    pub fn k_held(&self) -> f64 {
        self.bench.kheld
    }
    pub fn k_count(&self) -> i64 {
        self.bench.kcount
    }
    pub fn k_refusals(&self) -> i32 {
        self.bench.krefusals
    }
    pub fn k_why(&self) -> i32 {
        self.bench.kwhy
    }
    /// FNV-1a 64 of `$KB5`'s bytes 8 to 319 and `$KBIN5`'s 1,536.
    pub fn k_digest(&self) -> u64 {
        let mut b = self.bench.words()[8..].to_vec();
        b.extend_from_slice(&self.bench.bin_bytes());
        fnv_bytes(&b)
    }

    // ---------------------------------------------------------- readers for the gate and the test

    /// The header's `scene5`.
    pub fn scene5(&self) -> i32 {
        self.scene5
    }
}
