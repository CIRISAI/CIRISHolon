//! The picture of the cells on 64 x 64 x 64 places.
//!
//! Where a surface parts water and air, a place is wet by its distance to that surface ([`crate::shape`]): the share
//! passes [`LEVEL`], at which the drawer sees a surface, exactly there. Away from any surface (inside, in spray, in a
//! fluid with no surface) a place holds the shares of the cells around it, on straight lines between their middles.
//! The edge between ice and liquid is drawn by the same rule from the liquid's part of the wet share, one half at the
//! edge. Everything else runs on straight lines.
use crate::shape::{far, pieces, splat, Field, Film, Piece, FOURS, NN, WIDE};
use crate::{ATLAS, CLOUD, FLOOR, FROST, HAZE, ICE, LIQUID, NF, SIDE, STEAM, WARMTH};

/// The wet share at which the drawer sees the surface (`cube-draw.js`).
pub const LEVEL: f32 = 0.22;
/// The share falls from that level to 0 on a straight line over this many places of the picture, and the line goes on
/// for [`INNER_EVEN`] places inside. The drawer blends eight places and reads the surface's direction 0.65 of a place
/// to each side: what it reads lies on the straight line, so a plane is drawn without a ripple.
const EVEN: f32 = 2.4;
const INNER_EVEN: f32 = 1.6;
/// Deeper in, the share rises by this much a place until it is full.
const RISE: f32 = 0.6;
/// The edge between ice and liquid goes from one to the other over this many places.
const PLACES: f32 = 1.5;
/// A film on the floor of more than a metre is drawn this many places deep at least: a line of sight finds it.
const SEEN: f32 = 0.5;
/// The distance rules where its weights pass this sum: up to a cell from the surface.
const RULE: f32 = 0.5;
/// The haze of vapour under which the drawer shows nothing, where there is no cloud and no steam.
const UNSEEN: f32 = 0.15;

type Row = [f32; NF];

/// A field of the cells at the picture's places along x: a row for each row of cells.
#[derive(Default)]
struct Wide(Vec<Row>);

/// A surface's distance, in places of the picture, and how far it rules, at the picture's places along x: a row for each
/// row of [`NN`] places, and whether the row feels the surface at all.
#[derive(Default)]
struct Edge {
    far: Vec<Row>,
    rule: Vec<Row>,
    any: Vec<bool>,
}

pub struct Work {
    n: usize,
    share: Vec<f32>,
    part: Vec<f32>,
    inner: Vec<f32>,
    warm: Vec<f32>,
    index: Vec<i32>,
    pub water: Vec<Piece>,
    pub ice: Vec<Piece>,
    field: Field,
    wide: [Wide; 8],
    edge: [Edge; 2],
    /// The two cells beside each place, and how far it stands from the first toward the second.
    lo: [usize; NF],
    hi: [usize; NF],
    to: Row,
}

/// Which of the wide fields is which.
const SHARE: usize = 0;
const PART: usize = 1;
const INNER: usize = 2;
const WARM: usize = 3;

impl Work {
    pub fn new(n: usize) -> Work {
        let (mut lo, mut hi, mut to) = ([0; NF], [0; NF], [0.0; NF]);
        for q in 0..NF {
            let u = (q as f32 / (NF as f32 - 1.0) * n as f32 - 0.5).clamp(0.0, n as f32 - 1.0);
            lo[q] = u as usize;
            hi[q] = (lo[q] + 1).min(n - 1);
            to[q] = u - lo[q] as f32;
        }
        Work {
            n,
            share: Vec::new(),
            part: Vec::new(),
            inner: Vec::new(),
            warm: Vec::new(),
            index: Vec::new(),
            water: Vec::new(),
            ice: Vec::new(),
            field: Field::default(),
            wide: Default::default(),
            edge: Default::default(),
            lo,
            hi,
            to,
        }
    }

    /// Draws the cells, each `deep` metres deep. Gives whether the picture of the air holds anything; where it does
    /// not and `had` is false, it is left as it stands.
    pub fn draw(&mut self, cells: &[f32], deep: f32, one: bool, had: bool, phase: &mut [u32], over: &mut [u32]) -> bool {
        let n = self.n;
        let nc = n * n * n;
        let lane = |k: usize| &cells[k * nc..(k + 1) * nc];
        let (liquid, ice, warm, floor) = (lane(LIQUID), lane(ICE), lane(WARMTH), lane(FLOOR));
        self.share.clear();
        self.share.extend(liquid.iter().zip(ice).map(|(l, i)| (l + i).min(1.0)));

        // the surface between water and air
        let apart = 2.0 * n as f32 / (NF as f32 - 1.0);
        self.water.clear();
        if !one {
            let film = Film { least: SEEN * 0.5 * apart, from: 1.0 / deep };
            pieces(&self.share, n, |c| [0.0, 0.0, floor[c]], Some(film), &mut self.index, &mut self.water);
        }
        let wet = !self.water.is_empty();
        if wet {
            splat(&self.water, apart, &mut self.field);
            self.edge[0].take(&self.field, apart);
        }

        // the share inside, past the surface: a boiling pool is full of steam up to its surface
        let bulk = |c: usize| self.share[c] >= 0.5 && self.index.get(c).is_none_or(|&i| i < 0);
        let airy = wet && (0..nc).any(|c| self.share[c] < 0.999 && bulk(c));
        if airy {
            self.inner.clear();
            self.inner.extend((0..nc).map(|c| if bulk(c) { self.share[c] } else { -1.0 }));
            spread(&mut self.inner, n, 1.0, 2);
        }

        // the liquid's part of the wet share, and the edge of the ice
        let (mut some, mut all) = (false, true);
        for c in 0..nc {
            let d = liquid[c] + ice[c];
            some |= d > 0.0 && ice[c] > 1e-3 * d;
            all &= d <= 0.0 || liquid[c] <= 1e-3 * d;
        }
        let mixed = some && !all;
        self.ice.clear();
        if mixed {
            self.part.clear();
            self.part.extend((0..nc).map(|c| if liquid[c] + ice[c] > 0.0 { liquid[c] / (liquid[c] + ice[c]) } else { -1.0 }));
            spread(&mut self.part, n, 1.0, 2);
            let side = [lane(SIDE), lane(SIDE + 1), lane(SIDE + 2)];
            pieces(&self.part, n, |c| side.map(|v| v[c]), None, &mut self.index, &mut self.ice);
            if !self.ice.is_empty() {
                splat(&self.ice, apart, &mut self.field);
                self.edge[1].take(&self.field, apart);
            }
        }
        let sharp = mixed && !self.ice.is_empty();

        self.warm.clear();
        self.warm.extend(warm.iter().map(|t| if *t > 0.0 { *t } else { -1.0 }));
        spread(&mut self.warm, n, 0.0, 2);

        // the picture of the air
        let most = |k: usize| lane(k).iter().fold(0.0f32, |m, x| if *x > m { *x } else { m });
        let has = [HAZE, CLOUD, FROST, STEAM].map(most);
        let air = has[0] > UNSEEN || has[1] > 0.0 || has[2] > 0.0 || has[3] > 0.0;

        // the fields the rows are mixed from, at the picture's places along x
        let mut give = |k: usize, f: &[f32]| widen(f, n, &self.lo, &self.hi, &self.to, &mut self.wide[k].0);
        give(SHARE, &self.share);
        give(WARM, &self.warm);
        if airy {
            give(INNER, &self.inner);
        }
        if mixed {
            give(PART, &self.part);
        }
        if air {
            for (k, f) in [HAZE, CLOUD, FROST, STEAM].into_iter().enumerate() {
                if has[k] > 0.0 {
                    give(4 + k, lane(f));
                }
            }
        }

        let zero = [0.0f32; NF];
        let even = [if all && some { 0.0f32 } else { 1.0 }; NF];
        for z in 0..NF {
            let (k0, k1, fz) = (self.lo[z], self.hi[z], self.to[z]);
            for y in 0..NF {
                let (j0, j1, fy) = (self.lo[y], self.hi[y], self.to[y]);
                let at = [k0 * n + j0, k0 * n + j1, k1 * n + j0, k1 * n + j1];
                let by = [(1.0 - fz) * (1.0 - fy), (1.0 - fz) * fy, fz * (1.0 - fy), fz * fy];
                let mix = |k: usize| {
                    let f = &self.wide[k].0;
                    four([&f[at[0]], &f[at[1]], &f[at[2]], &f[at[3]]], by)
                };
                let base = ((z / 8) * NF + y) * ATLAS + (z % 8) * NF;
                let to = &mut phase[2 * base..2 * (base + NF)];

                // the wet share
                let mut wetness = mix(SHARE);
                if wet {
                    if let Some((far, rule)) = self.edge[0].row(z, y) {
                        let inside = if airy { mix(INNER) } else { [1.0; NF] };
                        for x in 0..NF {
                            let near = LEVEL - LEVEL / EVEN * far[x];
                            let near = if near > 0.0 { near } else { 0.0 };
                            let deep = -INNER_EVEN - far[x];
                            let h = near + if deep > 0.0 { RISE * deep } else { 0.0 };
                            let h = if h < inside[x] { h } else { inside[x] };
                            wetness[x] += rule[x] * (h - wetness[x]);
                        }
                    }
                }
                if wetness == zero && !air && !had {
                    // nothing wet: the liquid's part reads 1, as an empty place's always has
                    for o in to.chunks_exact_mut(2) {
                        o.copy_from_slice(&[0, ONE]);
                    }
                    continue;
                }
                let mut part = even;
                if mixed {
                    part = mix(PART);
                    if sharp {
                        if let Some((far, rule)) = self.edge[1].row(z, y) {
                            for x in 0..NF {
                                part[x] += rule[x] * (unit(0.5 - far[x] / PLACES) - part[x]);
                            }
                        }
                    }
                }
                let warm = mix(WARM);
                let (mut a, mut b) = (zero, zero);
                for x in 0..NF {
                    a[x] = wetness[x] * part[x];
                    b[x] = wetness[x] * (1.0 - part[x]);
                }
                pack(to, &a, &b, &part, &warm);

                if air || had {
                    let to = &mut over[2 * base..2 * (base + NF)];
                    if !air {
                        to.fill(0);
                        continue;
                    }
                    let get = |k: usize| if has[k] > 0.0 { mix(4 + k) } else { zero };
                    let (mut h, mut c, mut f, mut s) = (get(0), get(1), get(2), get(3));
                    for x in 0..NF {
                        let dry = 1.0 - wetness[x];
                        let v = h[x] * dry;
                        h[x] = 0.30 * unit(8.0 * v) + 0.35 * v;
                        c[x] *= 0.35 * dry;
                        f[x] *= 0.35 * dry;
                        s[x] *= wetness[x];
                    }
                    pack(to, &h, &c, &f, &s);
                }
            }
        }
        air
    }
}

impl Edge {
    /// The rows from the sums.
    fn take(&mut self, field: &Field, apart: f32) {
        self.far.resize(NN * NN, [0.0; NF]);
        self.rule.resize(NN * NN, [0.0; NF]);
        self.any.clear();
        self.any.extend_from_slice(&field.any);
        for r in 0..NN * NN {
            if !self.any[r] {
                self.rule[r] = [0.0; NF];
                continue;
            }
            let [w, mut to] = far(&field.rows[r]);
            let (w, to) = (w.as_flattened(), to.as_flattened_mut());
            let mut rule = [0.0f32; FOURS * WIDE];
            for i in 0..FOURS * WIDE {
                to[i] *= 2.0 / apart;
                rule[i] = unit(w[i] * (1.0 / RULE));
            }
            // where no plane is near along the row, the nearest place that feels one lends its distance
            lend(w, to);
            halves(to, &mut self.far[r]);
            halves(&rule, &mut self.rule[r]);
        }
    }

    /// The two along a row of the picture, or none where the surface is not felt.
    fn row(&self, z: usize, y: usize) -> Option<(Row, Row)> {
        let (z0, z1) = (z / 2, z / 2 + z % 2);
        let (y0, y1) = (y / 2, y / 2 + y % 2);
        let at = [z0 * NN + y0, z0 * NN + y1, z1 * NN + y0, z1 * NN + y1];
        if !at.iter().any(|&r| self.any[r]) {
            return None;
        }
        // a row that does not feel the surface gives no distance: the others' is taken
        let by = at.map(|r| if self.any[r] { 0.25f32 } else { 0.0 });
        let all = by[0] + by[1] + by[2] + by[3];
        let of = |v: &[Row], by: [f32; 4]| four([&v[at[0]], &v[at[1]], &v[at[2]], &v[at[3]]], by);
        Some((of(&self.far, by.map(|b| b / all)), of(&self.rule, [0.25; 4])))
    }
}

#[inline]
fn unit(x: f32) -> f32 {
    let x = if x > 0.0 { x } else { 0.0 };
    if x < 1.0 { x } else { 1.0 }
}

#[inline]
fn four(v: [&Row; 4], by: [f32; 4]) -> Row {
    let mut o = [0.0; NF];
    for x in 0..NF {
        o[x] = by[0] * v[0][x] + by[1] * v[1][x] + by[2] * v[2][x] + by[3] * v[3][x];
    }
    o
}

/// Places without weight take the value of the place beside them that has some.
fn lend(w: &[f32], a: &mut [f32]) {
    for i in 1..NN {
        if w[i] <= 0.0 && w[i - 1] > 0.0 {
            a[i] = a[i - 1];
        }
    }
    for i in (0..NN - 1).rev() {
        if w[i] <= 0.0 && w[i + 1] > 0.0 {
            a[i] = a[i + 1];
        }
    }
}

/// Every second place holds a value, and the one between holds the mean of its two.
fn halves(v: &[f32], o: &mut Row) {
    let v = &v[..NN];
    for i in 0..NN - 1 {
        o[2 * i] = v[i];
        o[2 * i + 1] = 0.5 * (v[i] + v[i + 1]);
    }
}

fn widen(f: &[f32], n: usize, lo: &[usize; NF], hi: &[usize; NF], to: &Row, out: &mut Vec<Row>) {
    out.resize(n * n, [0.0; NF]);
    for (row, o) in f.chunks_exact(n).zip(out.iter_mut()) {
        for x in 0..NF {
            let a = row[lo[x]];
            o[x] = a + to[x] * (row[hi[x]] - a);
        }
    }
}

/// Fills the cells that hold no value (under 0) from the mean of the 26 around them that do, `times` over, and what
/// is left with `rest`.
fn spread(f: &mut [f32], n: usize, rest: f32, times: usize) {
    let mut found = Vec::new();
    for _ in 0..times {
        found.clear();
        for c in 0..f.len() {
            if f[c] >= 0.0 {
                continue;
            }
            let (x, y, z) = (c % n, (c / n) % n, c / (n * n));
            let (mut s, mut m) = (0.0, 0.0);
            for k in z.saturating_sub(1)..=(z + 1).min(n - 1) {
                for j in y.saturating_sub(1)..=(y + 1).min(n - 1) {
                    for v in &f[(k * n + j) * n + x.saturating_sub(1)..=(k * n + j) * n + (x + 1).min(n - 1)] {
                        if *v >= 0.0 {
                            s += v;
                            m += 1.0;
                        }
                    }
                }
            }
            if m > 0.0 {
                found.push((c, s / m));
            }
        }
        for &(c, v) in &found {
            f[c] = v;
        }
    }
    for v in f.iter_mut().filter(|v| **v < 0.0) {
        *v = rest;
    }
}

/// 1 as a half float.
const ONE: u32 = 0x3c00;

/// A number of 0 and up, under 65,504, as a half float: the scaling lets the float's own rounding range fall on the
/// half float's, small numbers included.
#[inline]
fn half(x: f32) -> u32 {
    const DOWN: f32 = 1.0 / (1u128 << 112) as f32;
    ((x * DOWN).to_bits() + 0x1000) >> 13
}

/// Four rows, place by place, as half floats: two to a word, the first in the low half.
fn pack(to: &mut [u32], a: &Row, b: &Row, c: &Row, d: &Row) {
    let to = &mut to[..2 * NF];
    for x in 0..NF {
        to[2 * x] = half(a[x]) | half(b[x]) << 16;
        to[2 * x + 1] = half(c[x]) | half(d[x]) << 16;
    }
}
