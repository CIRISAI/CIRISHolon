//! The exact-integer arm of S1 (SPEC_S1 section 4): the three-axis walk in i32 on a 32^3
//! lattice (centre 16) with the `0.5` factors dropped, so a stored integer is the amplitude
//! times `2^(4t)`. Per site `[u_re, u_im, d_re, d_im]`; site `(x, y, z)` is `x + 32 (y + 32 z)`.

pub const XL: usize = 32;
pub const XN: usize = XL * XL * XL;
const STRIDE: [usize; 3] = [1, 32, 1024];

pub struct Exact3 {
    pub cells: Vec<[i32; 4]>,
    scratch: Vec<[i32; 4]>,
    pub t: u32,
}

impl Exact3 {
    pub fn new() -> Self {
        let mut e = Exact3 { cells: vec![[0; 4]; XN], scratch: vec![[0; 4]; XN], t: 0 };
        e.init();
        e
    }

    pub fn init(&mut self) {
        for c in self.cells.iter_mut() {
            *c = [0; 4];
        }
        for c in self.scratch.iter_mut() {
            *c = [0; 4];
        }
        self.cells[16 + 32 * (16 + 32 * 16)] = [1, 0, 0, 0];
        self.t = 0;
    }

    fn sub(&mut self, axis: usize, n: usize) {
        let s = STRIDE[axis];
        let sh = 5 * axis;
        for i in 0..XN {
            let c = (i >> sh) & 31;
            let base = i - c * s;
            let m = self.cells[base + ((c + 32 - n) & 31) * s];
            let p = self.cells[base + ((c + n) & 31) * s];
            let o = match axis {
                0 => {
                    let mut o = [0i32; 4];
                    for j in 0..2 {
                        let t1 = m[j].wrapping_add(m[j + 2]);
                        let t2 = p[j].wrapping_sub(p[j + 2]);
                        o[j] = t1.wrapping_add(t2);
                        o[j + 2] = t1.wrapping_sub(t2);
                    }
                    o
                }
                1 => {
                    let p_re = m[0].wrapping_add(m[3]);
                    let p_im = m[1].wrapping_sub(m[2]);
                    let q_re = p[0].wrapping_sub(p[3]);
                    let q_im = p[1].wrapping_add(p[2]);
                    [
                        p_re.wrapping_add(q_re),
                        p_im.wrapping_add(q_im),
                        q_im.wrapping_sub(p_im),
                        p_re.wrapping_sub(q_re),
                    ]
                }
                _ => [m[0], m[1], p[2], p[3]],
            };
            self.scratch[i] = o;
        }
        std::mem::swap(&mut self.cells, &mut self.scratch);
    }

    /// One frame (does nothing once `t >= 7`).
    pub fn step(&mut self) {
        if self.t >= 7 {
            return;
        }
        self.sub(0, 1);
        self.sub(1, 1);
        self.sub(2, 2);
        self.sub(1, 1);
        self.sub(0, 1);
        self.t += 1;
    }

    /// The sum of the four squares of every site, each widened to i64 first. `2^(8t)`.
    pub fn norm(&self) -> i64 {
        let mut s: i64 = 0;
        for c in &self.cells {
            for &v in c.iter() {
                s = s.wrapping_add((v as i64) * (v as i64));
            }
        }
        s
    }

    pub fn t(&self) -> u32 {
        self.t
    }

    /// FNV-1a 64 over the 524 288 bytes of the cells (i32 little-endian, site order).
    pub fn digest(&self) -> u64 {
        let mut h: u64 = 0xcbf2_9ce4_8422_2325;
        for c in &self.cells {
            for v in c.iter() {
                for b in v.to_le_bytes() {
                    h = (h ^ b as u64).wrapping_mul(0x0000_0100_0000_01b3);
                }
            }
        }
        h
    }

    /// All 131 072 integers, site order, four per site.
    pub fn cells_i32(&self) -> Vec<i32> {
        self.cells.iter().flat_map(|c| c.iter().copied()).collect()
    }
}

impl Default for Exact3 {
    fn default() -> Self {
        Self::new()
    }
}
