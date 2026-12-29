//! The surface between a full side and an empty side of a grid of shares.
//!
//! A cell holds a share of fluid, and not where in the cell it lies. Drawn as it stands, a leaning surface is a
//! stair. The surface is rebuilt as the volume-of-fluid methods do it:
//!
//! 1. [`pieces`]: each cell that the surface crosses gets a plane that leaves exactly its share under it. The plane's
//!    direction comes from the shares around it, and is then fitted twice to the places of the planes around it, so
//!    that a leaning plane comes back as that plane, at the walls too.
//! 2. [`splat`] and [`far`]: the distance to the surface at a place is formed from the planes near it, weighed by
//!    nearness: moving least squares on points with directions, by the rule that is right on a plane and on a ball.
//!
//! Scheufler and Roenby, arXiv 1801.05382, for planes and a distance from shares; Kolluri, Provably good moving least
//! squares, 2008, and Alexa and others, Computing and rendering point set surfaces, 2003, for the two means that
//! [`far`] halves; Scardovelli and Zaleski, J. Comput. Phys. 164, 228 (2000), for the share under a plane.

/// Less than this share is no fluid to the surface.
const LEAST: f32 = 0.004;
/// How far a plane is felt, in cells.
pub const REACH: f32 = 2.0;
/// Places along a side of the grid the distance is formed on: every second place of the picture.
pub const NN: usize = 33;

/// One cell's plane: a place on it, its direction out of the fluid, and its weight.
#[derive(Clone, Copy, Debug, Default)]
pub struct Piece {
    pub at: [f32; 3],
    pub out: [f32; 3],
    pub weight: f32,
    cell: u32,
    /// The part of the weight that does not change with the direction: 1 where a coherent body of water ends here.
    pub sure: f32,
}

/// How a film on the floor is drawn: at least `least` cells deep once it holds `from` cells.
#[derive(Clone, Copy, Debug)]
pub struct Film {
    pub least: f32,
    pub from: f32,
}

/// The share of a unit cube under `m . y = a`, for `m` positive with sum 1, and its slope in `a`.
pub fn under(m: [f64; 3], a: f64) -> (f64, f64) {
    let up = |x: f64| if x > 0.0 { x } else { 0.0 };
    let (mut v, mut s) = (up(a) * up(a) * up(a), up(a) * up(a));
    for k in m {
        let (p, q) = (up(a - 1.0 + k), up(a - k));
        v += p * p * p - q * q * q;
        s += p * p - q * q;
    }
    let w = 1.0 / (6.0 * m[0] * m[1] * m[2]);
    (v * w, 3.0 * s * w)
}

/// The plane of direction `n` (length 1) that leaves `share` of the cell under it: its distance from the cell's
/// middle along `n`, and its area in the cell.
pub fn plane(n: [f32; 3], share: f32) -> (f32, f32) {
    let a = n.map(|x| (x.abs() as f64).max(1e-3));
    let l = a[0] + a[1] + a[2];
    let m = a.map(|x| x / l);
    let over = share > 0.5;
    let f = (if over { 1.0 - share } else { share }) as f64;
    // the share grows ever faster up to one half, so Newton's steps from one half come down on the answer
    let mut x = 0.5;
    for _ in 0..9 {
        let (v, s) = under(m, x);
        if s < 1e-9 {
            break;
        }
        let step = (v - f) / s;
        x = (x - step).max(0.0);
        if step < 1e-6 {
            break;
        }
    }
    let area = under(m, x.max(0.02)).1 / l;
    ((l * if over { 0.5 - x } else { x - 0.5 }) as f32, area as f32)
}

fn ramp(x: f32, a: f32, b: f32) -> f32 {
    let t = ((x - a) / (b - a)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}
fn dot(a: [f32; 3], b: [f32; 3]) -> f32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

/// The planes of the surface of `share` (n cells a side, x fastest, z up). `lean(c)` is the side on which cell c's
/// empty part lies, of length 1 at most, for a cell whose neighbours' shares do not say it: a film on the floor has
/// it above.
pub fn pieces(share: &[f32], n: usize, lean: impl Fn(usize) -> [f32; 3], film: Option<Film>, index: &mut Vec<i32>, out: &mut Vec<Piece>) {
    out.clear();
    index.clear();
    index.resize(n * n * n, -1);
    let full = 1.0 - LEAST;
    for c in 0..n * n * n {
        let f = share[c];
        if f < LEAST {
            continue;
        }
        let p = [c % n, (c / n) % n, c / (n * n)];
        let step = [1, n, n * n];
        if f > full && (0..3).all(|a| (p[a] == 0 || share[c - step[a]] > full) && (p[a] == n - 1 || share[c + step[a]] > full)) {
            continue;
        }
        // the slope of the shares: over the cell's 26 neighbours, those beside it weighed 2, 4 on the axis
        let mut g = [0.0f32; 3];
        for a in 0..3 {
            let (b, d) = ((a + 1) % 3, (a + 2) % 3);
            let (lo, hi) = (if p[a] > 0 { step[a] } else { 0 }, if p[a] < n - 1 { step[a] } else { 0 });
            let mut s = 0.0;
            for (u, wu) in [(-1i32, 0.25f32), (0, 0.5), (1, 0.25)] {
                for (v, wv) in [(-1i32, 0.25f32), (0, 0.5), (1, 0.25)] {
                    let q = |x: usize, by: i32| ((x as i32 + by).clamp(0, n as i32 - 1) - x as i32) * 1;
                    let o = (c as i32 + q(p[b], u) * step[b] as i32 + q(p[d], v) * step[d] as i32) as usize;
                    s += wu * wv * (share[o + hi] - share[o - lo]);
                }
            }
            g[a] = -s / if lo > 0 && hi > 0 { 2.0 } else { 1.0 };
        }
        let mut size = dot(g, g).sqrt();
        if size < 0.25 {
            let e = lean(c);
            for a in 0..3 {
                g[a] += e[a] * (0.25 - size);
            }
            size = dot(g, g).sqrt();
        }
        let clear = ramp(size, 0.12, 0.24);
        if clear <= 0.0 {
            continue;
        }
        let o = g.map(|x| x / size);
        // the shares before and behind the surface, each axis by its part of the direction
        let (mut front, mut back) = (0.0, 0.0);
        for a in 0..3 {
            let lo = if p[a] > 0 { Some(share[c - step[a]]) } else { None };
            let hi = if p[a] < n - 1 { Some(share[c + step[a]]) } else { None };
            let (ahead, behind) = if o[a] > 0.0 { (hi, lo) } else { (lo, hi) };
            front += o[a] * o[a] * ahead.unwrap_or(0.0);
            back += o[a] * o[a] * behind.unwrap_or(1.0);
        }
        let sure = clear * ramp(back, 0.2, 0.7) * (1.0 - ramp(f, 0.9, 1.0) * ramp(front, 0.0, 0.15));
        if sure <= 0.0 {
            continue;
        }
        index[c] = out.len() as i32;
        out.push(Piece { out: o, cell: c as u32, sure, ..Piece::default() });
    }
    set(share, n, None, out);
    for turn in 0..2 {
        fit(n, index, out);
        set(share, n, if turn == 1 { film } else { None }, out);
    }
}

/// Each plane's place and weight from its direction and its cell's share. A film that lies flat on the floor is drawn
/// no thinner than `film` says.
fn set(share: &[f32], n: usize, film: Option<Film>, out: &mut [Piece]) {
    for p in out {
        let c = p.cell as usize;
        let (s, area) = plane(p.out, share[c]);
        let mid = [(c % n) as f32 + 0.5, ((c / n) % n) as f32 + 0.5, (c / (n * n)) as f32 + 0.5];
        p.at = [mid[0] + s * p.out[0], mid[1] + s * p.out[1], mid[2] + s * p.out[2]];
        p.weight = p.sure * area;
        if let (Some(film), true) = (film, c < n * n && p.out[2] > 0.9) {
            p.at[2] = p.at[2].max(film.least * (p.at[2] / film.from).min(1.0));
        }
    }
}

/// Each plane's direction, fitted to the places of the planes in the 26 cells around it.
fn fit(n: usize, index: &[i32], out: &mut [Piece]) {
    let old: Vec<Piece> = out.to_vec();
    for p in out.iter_mut() {
        let c = p.cell as usize;
        let k = [c % n, (c / n) % n, c / (n * n)];
        let o = p.out;
        // two directions across it
        let least = (0..3).fold(0, |m, a| if o[a].abs() < o[m].abs() { a } else { m });
        let mut u = [0.0f32; 3];
        u[least] = 1.0;
        let d = o[least];
        let mut u = [u[0] - d * o[0], u[1] - d * o[1], u[2] - d * o[2]];
        let l = dot(u, u).sqrt();
        u = u.map(|x| x / l);
        let v = [o[1] * u[2] - o[2] * u[1], o[2] * u[0] - o[0] * u[2], o[0] * u[1] - o[1] * u[0]];
        let (mut aa, mut ab, mut bb, mut ac, mut bc, mut all) = (0.0f32, 0.0f32, 0.0f32, 0.0f32, 0.0f32, 0.0f32);
        for z in k[2].saturating_sub(1)..=(k[2] + 1).min(n - 1) {
            for y in k[1].saturating_sub(1)..=(k[1] + 1).min(n - 1) {
                for x in k[0].saturating_sub(1)..=(k[0] + 1).min(n - 1) {
                    let i = index[(z * n + y) * n + x];
                    if i < 0 {
                        continue;
                    }
                    let q = &old[i as usize];
                    let t = [q.at[0] - p.at[0], q.at[1] - p.at[1], q.at[2] - p.at[2]];
                    let near = (1.0 - dot(t, t) / 9.0).max(0.0);
                    let w = q.weight * near * dot(o, q.out).max(0.0);
                    let (a, b, h) = (dot(t, u), dot(t, v), dot(t, o));
                    aa += w * a * a;
                    ab += w * a * b;
                    bb += w * b * b;
                    ac += w * a * h;
                    bc += w * b * h;
                    all += w;
                }
            }
        }
        let hold = 0.01 * all + 1e-4;
        let (aa, bb) = (aa + hold, bb + hold);
        let det = aa * bb - ab * ab;
        let s = ((ac * bb - bc * ab) / det).clamp(-1.0, 1.0);
        let t = ((bc * aa - ac * ab) / det).clamp(-1.0, 1.0);
        let m = [o[0] - s * u[0] - t * v[0], o[1] - s * u[1] - t * v[1], o[2] - s * u[2] - t * v[2]];
        let l = dot(m, m).sqrt();
        p.out = m.map(|x| x / l);
    }
}

/// Four places side by side: the width of the browser's vector lanes.
pub const WIDE: usize = 4;
pub type Four = [f32; WIDE];
/// Fours in a row of [`NN`] places.
pub const FOURS: usize = NN.div_ceil(WIDE);
/// The sums over the planes near a place, for a row of places in fours: the weights; the weighed distances over each
/// plane; the weighed directions; and the weighed ways from the planes' places.
pub type Sums = [[Four; 8]; FOURS];

/// The sums on the grid of [`NN`] places a side, a row for each y and z, and which rows feel the surface.
#[derive(Default)]
pub struct Field {
    pub rows: Vec<Sums>,
    pub any: Vec<bool>,
}

#[inline(always)]
fn add(to: &mut Four, k: &Four, by: f32) {
    for i in 0..WIDE {
        to[i] += k[i] * by;
    }
}

/// Sums the planes. `apart` is the distance between two places of the grid, in cells.
pub fn splat(pieces: &[Piece], apart: f32, field: &mut Field) {
    const NONE: Sums = [[[0.0; WIDE]; 8]; FOURS];
    field.rows.resize(NN * NN, NONE);
    field.any.clear();
    field.any.resize(NN * NN, false);
    let inv = 1.0 / (REACH * REACH);
    for p in pieces {
        let span = |x: f32| {
            let lo = ((x - REACH) / apart).ceil().max(0.0) as usize;
            let hi = ((x + REACH) / apart).floor().min(NN as f32 - 1.0);
            (lo, if hi < 0.0 { 0 } else { hi as usize + 1 })
        };
        let ((x0, x1), (y0, y1), (z0, z1)) = (span(p.at[0]), span(p.at[1]), span(p.at[2]));
        if x0 >= x1 {
            continue;
        }
        let mut dx = [[0.0f32; WIDE]; FOURS];
        for (x, v) in dx.as_flattened_mut().iter_mut().enumerate() {
            *v = x as f32 * apart - p.at[0];
        }
        let (f0, f1) = (x0 / WIDE, x1.div_ceil(WIDE));
        for z in z0..z1 {
            let ez = z as f32 * apart - p.at[2];
            for y in y0..y1 {
                let ey = y as f32 * apart - p.at[1];
                let rest = 1.0 - (ez * ez + ey * ey) * inv;
                if rest <= 0.0 {
                    continue;
                }
                let base = ez * p.out[2] + ey * p.out[1];
                let r = z * NN + y;
                let row = &mut field.rows[r];
                if !field.any[r] {
                    field.any[r] = true;
                    *row = NONE;
                }
                for (four, dx) in row[f0..f1].iter_mut().zip(&dx[f0..f1]) {
                    let (mut k, mut kx) = ([0.0f32; WIDE], [0.0f32; WIDE]);
                    for i in 0..WIDE {
                        let q = rest - dx[i] * dx[i] * inv;
                        let q = if q > 0.0 { q } else { 0.0 };
                        k[i] = p.weight * q * q * q;
                        kx[i] = k[i] * dx[i];
                    }
                    let [w, d, nx, ny, nz, ax, ay, az] = four;
                    add(w, &k, 1.0);
                    add(d, &k, base);
                    add(d, &kx, p.out[0]);
                    add(nx, &k, p.out[0]);
                    add(ny, &k, p.out[1]);
                    add(nz, &k, p.out[2]);
                    add(ax, &kx, 1.0);
                    add(ay, &k, ey);
                    add(az, &k, ez);
                }
            }
        }
    }
}

/// From a row's sums: the weights, and the distance to the surface in cells. The mean of the distances over the planes
/// stands too far out on a ball, for each plane touches it from outside; the way from the planes' mean place along
/// their mean direction stands as much too far in. Half of each is right on a plane and on a ball.
pub fn far(row: &Sums) -> [[Four; FOURS]; 2] {
    let mut o = [[[0.0f32; WIDE]; FOURS]; 2];
    for (f, [w, d, nx, ny, nz, ax, ay, az]) in row.iter().enumerate() {
        for i in 0..WIDE {
            let l = (nx[i] * nx[i] + ny[i] * ny[i] + nz[i] * nz[i]).sqrt() + 1e-12;
            let along = (nx[i] * ax[i] + ny[i] * ay[i] + nz[i] * az[i]) / l;
            o[0][f][i] = w[i];
            o[1][f][i] = 0.5 * (d[i] + along) / (w[i] + 1e-12);
        }
    }
    o
}
