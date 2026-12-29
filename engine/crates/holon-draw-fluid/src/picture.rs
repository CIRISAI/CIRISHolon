//! The picture of the cells on 64 x 64 x 64 places.
//!
//! Where a surface parts water and air, a place is wet by its distance to that surface ([`crate::shape`]): the share
//! passes [`LEVEL`], at which the drawer sees a surface, exactly there. Away from any surface (inside, in spray, in a
//! fluid with no surface) a place holds the shares of the cells around it, on straight lines between their middles.
//! The edge between ice and liquid is drawn by the same rule from the liquid's part of the wet share, one half at the
//! edge. Everything else runs on straight lines.
use crate::shape::{far, pieces, splat, Field, Film, Piece, FOURS, NN, WIDE};
use crate::{ATLAS, BUBBLES, FLOOR, FROTH, ICE, LIQUID, MIST, NF, SIDE, THROWN, WARMTH};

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
/// How many cells the white of the air goes down, and the white of the water up, past the last cell that tells it: the
/// band of cells with the surface in it is up to three deep, and the picture reads one cell on.
const BAND: usize = 4;
/// Less white than this in every cell is no white.
const UNSEEN: f32 = 1e-3;
/// The engine's numbers of froth (`beat-engine.js`): the part of the light a bubble turns back, a bubble's size in m,
/// and the air's share of froth.
pub const TURNED: f32 = 0.15;
pub const BUBBLE: f32 = 2e-3;
pub const HOLDS: f32 = 0.05;
/// How many places up and down from the froth's lower edge the picture tells apart.
const DEEP: f32 = 8.0;
/// How white a metre of air is in bubbles: 3/4 of 3 TURNED / BUBBLE.
const FOAM: f32 = 2.25 * TURNED / BUBBLE;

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
    /// How white the air is and how white the water is, a cell.
    in_air: Vec<f32>,
    in_water: Vec<f32>,
    /// How much of the surface froth covers, and how deep it lies in places of the picture: a row for each y.
    cover: Vec<Row>,
    under: Vec<Row>,
    index: Vec<i32>,
    pub water: Vec<Piece>,
    pub ice: Vec<Piece>,
    field: Field,
    wide: [Wide; 6],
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
const AIR: usize = 4;
const WATER: usize = 5;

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
            in_air: Vec::new(),
            in_water: Vec::new(),
            cover: Vec::new(),
            under: Vec::new(),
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

    /// Draws the cells, each `deep` metres deep. Gives whether the picture of the white holds anything; where it does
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

        // the white of the air: mist and thrown water together. A cell that is more than half water tells nothing of its
        // air, and a cell with the water's surface in it tells nothing of either side: there the air is as white as
        // beside it. The white of the water, in the same way, is told by the cells that are more than half water and
        // have no surface in them. So each goes up to the surface between them. What the picture draws as a surface is
        // no spray.
        let (mist, thrown, bubbles) = (lane(MIST), lane(THROWN), lane(BUBBLES));
        let any = |f: &[f32]| f.iter().any(|x| *x > UNSEEN);
        let airs = any(mist) || any(thrown);
        if airs {
            self.in_air.clear();
            self.in_air.extend((0..nc).map(|c| {
                if self.share[c] >= 0.5 || floor[c] > 0.5 {
                    return -1.0;
                }
                let sure = match self.index.get(c) {
                    Some(&i) if wet && i >= 0 => self.water[i as usize].sure,
                    _ => 0.0,
                };
                1.0 - (1.0 - mist[c]) * (1.0 - thrown[c] * (1.0 - sure))
            }));
            spread(&mut self.in_air, n, 0.0, BAND);
        }
        let foams = any(bubbles);
        if foams {
            self.in_water.clear();
            let within = |c: usize| self.share[c] >= 0.5 && floor[c] < 0.5;
            self.in_water.extend((0..nc).map(|c| if within(c) { bubbles[c] } else { -1.0 }));
            spread(&mut self.in_water, n, 0.0, BAND);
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

        // the froth of each column
        let froth = &lane(FROTH)[..n * n];
        let frothy = froth.iter().any(|h| FOAM * h > UNSEEN);
        let air = airs || foams || frothy;
        // a metre of depth in places of the picture, up and down
        let metre = (NF as f32 - 1.0) / (n as f32 * deep);
        if frothy {
            round(froth, n, |h| FOAM * h / (1.0 + FOAM * h), &mut self.cover);
            round(froth, n, |h| h / HOLDS * metre, &mut self.under);
        }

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
        if airs {
            give(AIR, &self.in_air);
        }
        if foams {
            give(WATER, &self.in_water);
        }

        // a place of the picture against a cell
        let place = n as f32 / (NF as f32 - 1.0);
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
                // the froth: 1/2 at its lower edge, and 1 / (2 DEEP) more for each place up from there
                let mut foam = [0.0f32; NF];
                if wet {
                    if let Some((far, rule)) = self.edge[0].row(z, y) {
                        if frothy {
                            for x in 0..NF {
                                foam[x] = rule[x] * unit(0.5 + (self.under[y][x] + far[x]) * (0.5 / DEEP));
                            }
                        }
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
                    let mut a = if airs { mix(AIR) } else { zero };
                    let mut b = if foams { mix(WATER) } else { zero };
                    let cover = if frothy { &self.cover[y] } else { &zero };
                    for x in 0..NF {
                        a[x] = thick(a[x], place);
                        b[x] = thick(b[x], place);
                    }
                    pack(to, &a, &b, cover, &foam);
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

/// How white a layer is that is `by` times as deep as one of whiteness `q`.
#[inline]
fn thick(q: f32, by: f32) -> f32 {
    q * by / (1.0 - q + q * by)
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

/// A field on the columns of the cube, `of` it, at the picture's places: the mean of nine columns on a round bell
/// (the quadratic spline), which keeps the field's sum and shows no edge of a column.
fn round(f: &[f32], n: usize, of: impl Fn(f32) -> f32, out: &mut Vec<Row>) {
    let near = |q: usize| {
        let u = q as f32 / (NF as f32 - 1.0) * n as f32 - 0.5;
        let i = (u + 0.5).max(0.0) as usize;
        let i = i.min(n - 1);
        let t = u - i as f32;
        ([i.saturating_sub(1), i, (i + 1).min(n - 1)], [0.5 * (0.5 - t) * (0.5 - t), 0.75 - t * t, 0.5 * (0.5 + t) * (0.5 + t)])
    };
    out.clear();
    out.resize(NF, [0.0; NF]);
    for (y, row) in out.iter_mut().enumerate() {
        let (js, bj) = near(y);
        for (x, o) in row.iter_mut().enumerate() {
            let (is, bi) = near(x);
            for a in 0..3 {
                for b in 0..3 {
                    *o += bj[a] * bi[b] * of(f[js[a] * n + is[b]]);
                }
            }
        }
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
