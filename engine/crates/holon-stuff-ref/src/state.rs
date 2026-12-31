//! What the kernel holds, and the calls that set a world up.

/// The largest grid, in cells, and the most parcels.
pub const NCMAX: usize = 196_608;
pub const NPMAX: usize = 98_304;
/// Movers: 0 is the world (it never moves), 1 to 24 are things, 25 to 63 are pieces of ice.
pub const NMOV: usize = 64;
pub const ICE0: usize = 25;
/// The most covered faces, meetings, pairs of meetings, still solids, shapes and parts of a shape.
pub const JMAX: usize = 32_768;
pub const HMAX: usize = 512;
pub const QMAX: usize = 128;
pub const WMAX: usize = 16;
pub const SMAX: usize = 16;
pub const SPARTS: usize = 8;
pub const TMAX: usize = 4;
pub const BMAX: usize = 8;
/// A piece of fewer parcels than these is slush, and one of fewer than those never breaks.
pub const SMALL: i32 = 12;
pub const TOUGH: i32 = 64;

/// What a parcel is.
pub const WATER: u8 = 1;
pub const ICE: u8 = 2;
pub const STEAM: u8 = 3;
/// A parcel's kind holds its state in its two low bits and its stuff above them. Stuff 0 is water.
pub const NST: usize = 16;
#[inline(always)] pub fn kind_of(state: u8, stuff: usize) -> u8 { state | (stuff as u8) << 2 }

/// The numbers of a stuff, by index (`w_stuff`). Stuff 0's are the law's own.
pub mod stuff {
    pub const W: usize = 0; // weight over water's
    pub const CI: usize = 1; // heat capacity of the solid, J/kg/K
    pub const CW: usize = 2; // of the liquid
    pub const CS: usize = 3; // of the gas
    pub const TM: usize = 4; // melting point, K
    pub const TB: usize = 5; // boiling point, K
    pub const LM: usize = 6; // heat of melting, J/kg
    pub const LV: usize = 7; // heat of boiling, J/kg
    pub const KINDLE: usize = 8; // it burns from this heat on, K (0: it never burns)
    pub const BURN: usize = 9; // heat of burning, J/kg
    pub const PACE: usize = 10; // the share of a burning parcel's chance to go in a second
    pub const KEEP: usize = 11; // the share of the fire's heat that stays in the cell
    pub const STRONG: usize = 12; // the blow that breaks a piece of it
    pub const FAST: usize = 13; // the blow under which it never breaks, cells a second
    pub const E: usize = 14; // bounce
    pub const MU: usize = 15; // friction
}
/// What a step reads of a stuff, made from its numbers.
#[derive(Clone, Copy, Debug, PartialEq, Default)]
pub struct Row { pub w: f32, pub vol: f32, pub ici: f32, pub icw: f32, pub ics: f32, pub tm: f32, pub lm: i32, pub lv: i32, pub hb: i32, pub kindle: f32, pub fire: i32, pub pace: f32, pub strong: f32, pub fast: f32, pub e: f32, pub mu: f32, pub top: i32, pub bot: i32, pub cap: [f32; 4] } // cap: heat for a kelvin as liquid, solid, gas, by the state's number

/// Heat is counted in 1/256 J/kg of one parcel. The liquid at its melting point holds none.
pub const HU: f32 = 256.0; // S8a's unit, and what `law::HEATU` holds at the start

/// The numbers of the law, by index (`w_law`). `N_` is a whole number held as f32.
pub mod law {
    pub const FLIP: usize = 0; // the share of a parcel's own speed that is kept
    pub const TOL: usize = 1; // the pressure stops at this spread, cells a second
    pub const ITERS: usize = 2; // and after this many rounds
    pub const VITERS: usize = 3; // rounds of the volume's own solve
    pub const VGAIN: usize = 4; // the share of the volume's error mended in a step
    pub const TM: usize = 5; // melting point, K
    pub const TB: usize = 6; // boiling point, K
    pub const CI: usize = 7; // heat capacity of ice, J/kg/K
    pub const CW: usize = 8; // of the liquid
    pub const CS: usize = 9; // of steam
    pub const LM: usize = 10; // heat of melting, J/kg
    pub const LV: usize = 11; // heat of boiling, J/kg
    pub const ICEV: usize = 12; // the volume of ice over the liquid's
    pub const UC: usize = 13; // heat between neighbouring cells, J/kg/K/s
    pub const MIX: usize = 14; // heat between parcels of one cell
    pub const UA: usize = 15; // heat to the air, an open side
    pub const TA: usize = 16; // the air, K
    pub const UT: usize = 17; // heat between a thing's skin and still water at it
    pub const UTI: usize = 18; // and ice at it, over still water's
    pub const STRONG: usize = 19; // the blow that breaks ice, cells of water times (cells a second) squared
    pub const FROTH: usize = 20; // how much air a blow beats in
    pub const STIR: usize = 21; // the blow that beats none, cells a second
    pub const CALM: usize = 22; // how fast air leaves, a second
    pub const SWELL: usize = 23; // the liquid's own swelling over (T - 277)^2
    pub const STEAMV: usize = 24; // a bubble's volume, parcels
    pub const RISE: usize = 25; // how fast a bubble climbs, cells a second
    pub const CLOUD: usize = 26; // how fast a cloud climbs
    pub const USW: usize = 27; // steam's heat to water, J/kg/K/s
    pub const USA: usize = 28; // steam's heat to air, J/kg/s
    pub const SPRAY: usize = 29; // a parcel with less water round it than this flies on its own
    pub const FAST: usize = 30; // the blow under which ice never breaks, cells a second
    pub const MUI: usize = 31; // ice's friction
    pub const EI: usize = 32; // ice's bounce
    pub const GLOW: usize = 33; // a hot thing's glow over still air's take, a K^3
    pub const HEATU: usize = 34; // heat is counted in one over this, J/kg of a parcel of water
    pub const HOT: usize = 35; // the hottest a parcel is laid, K
    pub const FLARE: usize = 36; // an open cell's glow over still air's take, a K^3. Over zero, a cell trades no more heat than its parcels hold for a kelvin
    pub const BOTH: usize = 37; // over zero: a piece breaks on a piece as on a thing
    pub const CEIL: usize = 38; // over zero: what a parcel holds over the heat of `HOT` goes to the air, and the air fills what it lacks at 20 K
    pub const COUNT: usize = 40;
}

/// A thing that moves, or a piece of ice. 384 bytes, the same in the kernel's memory.
#[repr(C)]
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Mover {
    pub p: [f32; 4],      // place; [3] the radius that holds it
    pub v: [f32; 4],      // speed; [3] one over its mass
    pub w: [f32; 4],      // spin; [3] its mass
    pub q: [f32; 4],      // turn (1, i, j, k)
    pub r: [[f32; 4]; 3], // the turn as rows
    pub i: [[f32; 4]; 3], // one over its inertia, in the world
    pub ib: [f32; 4],     // inertia about its own axes; [3] its scale
    pub s: [f32; 4],      // [0] the parcels that would cover its skin, [2] what a ball's soft skin adds, [3] one over its scale
    pub e: f32,           // bounce
    pub mu: f32,          // friction
    pub cap: f32,         // heat for a kelvin, in the parcels' unit
    pub air: f32,         // heat to still air for a kelvin and second
    pub heat: i64,
    pub bank: i64,        // heat gathered for steam at its skin
    pub on: i32,
    pub fixed: i32,       // it moves as it is told
    pub shape: i32,
    pub root: i32,        // the piece of ice it is frozen into, or itself
    pub np: i32,          // parcels of a piece
    pub anchor: i32,      // a piece fast to the floor
    pub wet: f32,         // the share of its skin under water
    pub fizz: f32,        // a thing: parcels of steam made in the last step. a piece: seconds till it breaks again
    pub f: [f32; 4],      // the push gathered
    pub t: [f32; 4],      // the turning gathered
    pub u: [i32; 4],      // parcels at its skin: ice, water; and the piece most of that ice belongs to, by vote
    pub g: [[f32; 4]; 4], // this step's turn as rows, and the new place
    pub h: [f32; 4],      // this step's turn
}
pub const MOVER0: Mover = Mover { p: [0.; 4], v: [0.; 4], w: [0.; 4], q: [1., 0., 0., 0.], r: [[1., 0., 0., 0.], [0., 1., 0., 0.], [0., 0., 1., 0.]], i: [[0.; 4]; 3], ib: [0.; 4], s: [0.; 4], e: 0., mu: 0., cap: 0., air: 0., heat: 0, bank: 0, on: 0, fixed: 0, shape: 0, root: 0, np: 0, anchor: 0, wet: 0., fizz: 0., f: [0.; 4], t: [0.; 4], u: [0; 4], g: [[0.; 4]; 4], h: [0.; 4] };

/// A still solid, or a part of a shape: 0 a ball (`a`, `r`), 1 a box (`a` middle, `b` half sides, `r` rounding),
/// 2 a half space (`a` a point of its skin, `b` the way out). 32 bytes.
#[repr(C)]
#[derive(Clone, Copy, Debug, PartialEq, Default)]
pub struct Part { pub a: [f32; 3], pub kind: i32, pub b: [f32; 3], pub r: f32 }

/// A shape: up to eight parts about its own middle of mass. 272 bytes.
#[repr(C)]
#[derive(Clone, Copy, Debug, PartialEq, Default)]
pub struct Shape { pub n: i32, pub pad: [i32; 3], pub p: [Part; SPARTS] }

/// Something held at a spot: heat given to the parcels inside `r` (taken, under zero). 32 bytes.
#[repr(C)]
#[derive(Clone, Copy, Debug, PartialEq, Default)]
pub struct Tool { pub p: [f32; 3], pub r: f32, pub q: f32, pub lo: i32, pub hi: i32, pub label: i32 }

/// A meeting of two movers (0 is the world). 80 bytes.
#[repr(C)]
#[derive(Clone, Copy, Debug, PartialEq, Default)]
pub struct Hit { pub c: [f32; 4], pub n: [f32; 4], pub jt: [f32; 4], pub jn: f32, pub vn0: f32, pub e: f32, pub mu: f32, pub a: i32, pub b: i32, pub pad: [i32; 2] } // c[3] the gap

/// Up to four corners of one meeting of a piece of ice. 96 bytes.
#[repr(C)]
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Pair { pub n: [f32; 4], pub x: [[f32; 4]; 4], pub a: i32, pub b: i32, pub k: i32, pub pad: i32 } // n[3] the gap; x[..][3] how far out the corner is

/// A blow that broke ice. 32 bytes.
#[repr(C)]
#[derive(Clone, Copy, Debug, PartialEq, Default)]
pub struct Blow { pub p: [f32; 3], pub e: f32, pub l: i32, pub by: i32, pub r: f32, pub n: i32 }

/// Where heat and parcels came from and went, in whole numbers.
#[repr(C)]
#[derive(Clone, Copy, Debug, PartialEq, Default)]
pub struct Books { pub put: i64, pub out: i64, pub air: i64, pub tool: i64, pub given: i64, pub n_put: i64, pub n_lost: i64, pub n_sky: i64, pub n_drain: i64, pub n_crack: i64, pub fire: i64, pub n_burn: i64 }

pub struct Splash {
    pub nx: usize, pub ny: usize, pub nz: usize, pub sz: usize, pub nc: usize,
    pub closed: i32, // bits: -x +x -y +y -z +z
    pub ppc: i32, pub v0: f32, pub rp: f32,
    pub law: [f32; law::COUNT],
    pub ici: f32, pub icw: f32, pub ics: f32, pub lm: i32, pub lv: i32, pub hb: i32, // the caloric line of water, made from the law
    pub st: [[f32; 16]; NST], pub sd: [Row; NST], pub tl: [[[i32; 2]; NST]; TMAX],   // the stuffs' numbers, what is made from them, and each tool's two heats by stuff
    pub pull: [f32; 4],                                                              // the pull, or its middle; [3] the planet's radius (0: an even pull)
    pub gs: f32,                                                                     // the pull at a planet's skin
    pub t: f64, pub dt: f32, pub frame: i32, pub rng: u32, pub pour: f32,
    // the parcels
    pub n: usize,
    pub px: Vec<[f32; 4]>, // place, and the air in it
    pub pv: Vec<[f32; 4]>, // speed, and how full its place is
    pub ph: Vec<i32>, pub pt: Vec<f32>, pub pk: Vec<u8>, pub pl: Vec<u8>,
    // the grid: a face belongs to the cell above it
    pub fu: Vec<[f32; 2]>, pub fv: Vec<[f32; 2]>, pub fw: Vec<[f32; 2]>, // speed times weight and the weight; from call 6 on the speed and its change
    pub cc: Vec<[f32; 4]>,                                              // volume, mass, open share, ice
    pub wu: Vec<f32>, pub wv: Vec<f32>, pub ww: Vec<f32>, pub wc: Vec<f32>, pub gu: Vec<f32>, pub gv: Vec<f32>, pub gw: Vec<f32>, pub wn: Vec<u8>, // the still world
    pub su: Vec<f32>, pub sv: Vec<f32>, pub sw: Vec<f32>, // solid shares of faces; after `mark`, open shares
    pub iu: Vec<f32>, pub iv: Vec<f32>, pub iw: Vec<f32>,
    pub ty: Vec<u8>, pub lc: Vec<u8>, pub ln: Vec<u8>, pub nm: Vec<[u8; 2]>,
    pub kx: Vec<f32>, pub ky: Vec<f32>, pub kz: Vec<f32>, pub ax: Vec<f32>, pub ay: Vec<f32>, pub az: Vec<f32>, pub dg: Vec<f32>, pub di: Vec<f32>,
    pub p: Vec<f32>, pub e: Vec<f32>, pub r: Vec<f32>, pub z: Vec<f32>, pub s: Vec<f32>, pub q: Vec<f32>,
    pub ma: [Vec<f32>; 3], pub mb: [Vec<f32>; 3], pub mc: [Vec<f32>; 3], pub du: [Vec<f32>; 3], pub vu: [Vec<f32>; 3],
    pub hq: Vec<i64>, pub hs: Vec<i32>, pub cn: Vec<i32>, pub ts: Vec<f32>, pub ex: Vec<i64>, pub up: Vec<i32>, pub un: Vec<i32>,
    /// Call 14's own: the heat for a kelvin of a cell's parcels, and how many of its sides are open to the air.
    pub hz: Vec<f32>, pub ho: Vec<i32>,
    // the stretch of each row that parcels touch, that is at work (two cells round them), that was or is at work, and that holds heat
    pub rl: Vec<u8>, pub rr: Vec<u8>, pub al: Vec<u8>, pub ar: Vec<u8>, pub ul: Vec<u8>, pub ur: Vec<u8>, pub hl: Vec<u8>, pub hr: Vec<u8>,
    pub rows: Vec<[u32; 2]>, pub blocks: Vec<u32>, // stretches at work: first cell and end
    pub jv: Vec<[f32; 8]>, pub ji: Vec<[u32; 4]>, // covered faces: arm for push and spin; cell above, cell below, mover, axis
    pub hits: Vec<Hit>, pub pairs: Vec<Pair>, pub blows: Vec<Blow>,
    pub mv: Vec<Mover>, pub world: Vec<Part>, pub shapes: Vec<Shape>, pub tools: [Tool; TMAX],
    pub nice: i32, pub nsteam: i32, pub hot: i32, pub cells: i32, pub it: i32, pub itv: i32, pub res: f32, pub vmax: f32, pub books: Books,
}

// ---- small sums, each in one fixed order
/// `pmax` and `pmin` of WebAssembly, so that signed zeros agree.
#[inline(always)] pub fn mx(a: f32, b: f32) -> f32 { if a < b { b } else { a } }
#[inline(always)] pub fn mn(a: f32, b: f32) -> f32 { if b < a { b } else { a } }
#[inline(always)] pub fn cl(x: f32, a: f32, b: f32) -> f32 { mn(mx(x, a), b) }
#[inline(always)] pub fn v3(a: [f32; 4]) -> [f32; 3] { [a[0], a[1], a[2]] }
#[inline(always)] pub fn sub(a: [f32; 3], b: [f32; 3]) -> [f32; 3] { [a[0] - b[0], a[1] - b[1], a[2] - b[2]] }
#[inline(always)] pub fn add(a: [f32; 3], b: [f32; 3]) -> [f32; 3] { [a[0] + b[0], a[1] + b[1], a[2] + b[2]] }
#[inline(always)] pub fn mul(a: [f32; 3], s: f32) -> [f32; 3] { [a[0] * s, a[1] * s, a[2] * s] }
#[inline(always)] pub fn dot(a: [f32; 3], b: [f32; 3]) -> f32 { (a[0] * b[0] + a[1] * b[1]) + a[2] * b[2] }
#[inline(always)] pub fn cross(a: [f32; 3], b: [f32; 3]) -> [f32; 3] { [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] }
#[inline(always)] pub fn len(a: [f32; 3]) -> f32 { dot(a, a).sqrt() }
/// `m` times `v`, for a table given as rows of a symmetric one (or, for a turn, the thing's own axes of a world arrow).
#[inline(always)] pub fn tab(m: &[[f32; 4]; 3], v: [f32; 3]) -> [f32; 3] { let f = |l: usize| (m[0][l] * v[0] + m[1][l] * v[1]) + m[2][l] * v[2]; [f(0), f(1), f(2)] }
/// A thing's own arrow in the world.
#[inline(always)] pub fn out(m: &[[f32; 4]; 3], v: [f32; 3]) -> [f32; 3] { let f = |a: usize| (m[a][0] * v[0] + m[a][1] * v[1]) + m[a][2] * v[2]; [f(0), f(1), f(2)] }
/// The share that a flat solid covers of a tent that reaches one cell to each side, its skin `d` from the tent's middle.
#[inline(always)] pub fn tent(d: f32) -> f32 { if d >= 1. { 0. } else if d >= 0. { let q = 1. - d; 0.5 * (q * q) } else if d >= -1. { let q = 1. + d; 1. - 0.5 * (q * q) } else { 1. } }

/// How far `x` is from the skin of a part (under zero inside).
#[inline(always)]
pub fn part_gap(p: &Part, x: [f32; 3]) -> f32 {
    let d = sub(x, p.a);
    match p.kind {
        0 => len(d) - p.r,
        1 => { let q = [(d[0].abs() - p.b[0]) + p.r, (d[1].abs() - p.b[1]) + p.r, (d[2].abs() - p.b[2]) + p.r]; let o = [mx(q[0], 0.), mx(q[1], 0.), mx(q[2], 0.)]; (len(o) + mn(mx(mx(q[0], q[1]), q[2]), 0.)) - p.r }
        _ => dot(d, p.b),
    }
}
/// The way out of a part at `x`.
pub fn part_way(p: &Part, x: [f32; 3]) -> [f32; 3] {
    let d = sub(x, p.a);
    match p.kind {
        0 => { let l = len(d); if l < 1e-6 { [0., 0., 1.] } else { mul(d, 1. / l) } }
        1 => {
            let g = |a: usize| if d[a] < 0. { -1. } else { 1. }; let s = [g(0), g(1), g(2)];
            let q = [(d[0].abs() - p.b[0]) + p.r, (d[1].abs() - p.b[1]) + p.r, (d[2].abs() - p.b[2]) + p.r];
            if q[0] <= 0. && q[1] <= 0. && q[2] <= 0. { if q[0] >= q[1] && q[0] >= q[2] { [s[0], 0., 0.] } else if q[1] >= q[2] { [0., s[1], 0.] } else { [0., 0., s[2]] } }
            else { let o = [mx(q[0], 0.), mx(q[1], 0.), mx(q[2], 0.)]; let l = 1. / len(o); [(o[0] * l) * s[0], (o[1] * l) * s[1], (o[2] * l) * s[2]] }
        }
        _ => p.b,
    }
}
/// The turn as rows.
pub fn rows_of(q: [f32; 4]) -> [[f32; 4]; 3] {
    let [w, x, y, z] = q; let (x2, y2, z2) = (x + x, y + y, z + z);
    [[1. - (y * y2 + z * z2), x * y2 - w * z2, x * z2 + w * y2, 0.], [x * y2 + w * z2, 1. - (x * x2 + z * z2), y * z2 - w * x2, 0.], [x * z2 - w * y2, y * z2 + w * x2, 1. - (x * x2 + y * y2), 0.]]
}

impl Mover {
    /// The speed of the point `x` of it.
    #[inline(always)] pub fn at(&self, x: [f32; 3]) -> [f32; 3] { add(v3(self.v), cross(v3(self.w), sub(x, v3(self.p)))) }
    /// Its turn's rows and its inertia in the world, from its turn.
    pub fn turn(&mut self) {
        self.r = rows_of(self.q); if self.fixed != 0 || self.w[3] <= 0. { self.v[3] = 0.; self.i = [[0.; 4]; 3]; return; }
        self.v[3] = 1. / self.w[3]; let k = [1. / self.ib[0], 1. / self.ib[1], 1. / self.ib[2]]; let r = self.r;
        for a in 0..3 { for b in 0..3 { self.i[a][b] = ((r[a][0] * r[b][0]) * k[0] + (r[a][1] * r[b][1]) * k[1]) + (r[a][2] * r[b][2]) * k[2]; } }
    }
}

impl Splash {
    /// An empty world of `nx` by `ny` by `nz` cells, two of them on every side a margin. `nx` is a multiple of 4.
    pub fn new(nx: usize, ny: usize, nz: usize, closed: i32, ppc: i32) -> Option<Splash> {
        let nc = nx * ny * nz; if nx % 4 != 0 || nx < 8 || ny < 8 || nz < 8 || nx > 128 || ny > 128 || nz > 128 || nc > NCMAX || (ppc != 4 && ppc != 8) { return None; }
        let f = || vec![0f32; nc]; let f2 = || vec![[0f32; 2]; nc]; let f3 = || [f(), f(), f()]; let b = || vec![0u8; nc]; let i = || vec![0i32; nc];
        let mut s = Splash { nx, ny, nz, sz: nx * ny, nc, closed, ppc, v0: 1. / ppc as f32, rp: if ppc == 8 { 0.25 } else { 0.315 }, law: [0.; law::COUNT], ici: 0., icw: 0., ics: 0., lm: 0, lv: 0, hb: 0, st: [[0.; 16]; NST], sd: [Row::default(); NST], tl: [[[0; 2]; NST]; TMAX], pull: [0., 0., -98., 0.], gs: 0., t: 0., dt: 0., frame: 0, rng: 0x2545_F491, pour: 0.,
            n: 0, px: vec![], pv: vec![], ph: vec![], pt: vec![], pk: vec![], pl: vec![], fu: f2(), fv: f2(), fw: f2(), cc: vec![[0.; 4]; nc], wu: f(), wv: f(), ww: f(), wc: f(), gu: f(), gv: f(), gw: f(), wn: b(), su: f(), sv: f(), sw: f(), iu: f(), iv: f(), iw: f(), ty: b(), lc: b(), ln: b(), nm: vec![[0; 2]; nc],
            kx: f(), ky: f(), kz: f(), ax: f(), ay: f(), az: f(), dg: f(), di: f(), p: f(), e: f(), r: f(), z: f(), s: f(), q: f(), ma: f3(), mb: f3(), mc: f3(), du: f3(), vu: f3(), hz: f(), ho: vec![0; nc], hq: vec![0; nc], hs: i(), cn: i(), ts: f(), ex: vec![0; nc], up: i(), un: i(), rl: vec![255; ny * nz], rr: vec![0; ny * nz], al: vec![255; ny * nz], ar: vec![0; ny * nz], ul: vec![255; ny * nz], ur: vec![0; ny * nz], hl: vec![255; ny * nz], hr: vec![0; ny * nz], rows: vec![], blocks: vec![], jv: vec![], ji: vec![], hits: vec![], pairs: vec![], blows: vec![],
            mv: vec![MOVER0; NMOV], world: vec![], shapes: vec![Shape::default(); SMAX], tools: [Tool::default(); TMAX], nice: 0, nsteam: 0, hot: 0, cells: 0, it: 0, itv: 0, res: 0., vmax: 0., books: Books::default() };
        use law::*; let l = &mut s.law; for (k, v) in [(FLIP, 0.97), (TOL, 0.03), (ITERS, 80.), (VITERS, 12.), (VGAIN, 0.5), (TM, 273.15), (TB, 373.12), (CI, 2050.), (CW, 4200.), (CS, 2000.), (LM, 333_400.), (LV, 2_256_500.), (ICEV, 1.0905), (UC, 800.), (MIX, 1200.), (UA, 8.), (TA, 293.), (UT, 600.), (UTI, 4.), (STRONG, 40_000.), (FROTH, 0.7), (STIR, 6.), (CALM, 1.2), (SWELL, 4e-6), (STEAMV, 3.), (RISE, 9.), (CLOUD, 12.), (USW, 9000.), (USA, 260_000.), (SPRAY, 0.3), (FAST, 25.), (MUI, 0.12), (EI, 0.1), (GLOW, 8e-9), (HEATU, HU), (HOT, 2000.)] { l[k] = v; }
        s.line(); for k in 1..NST { s.st[k] = s.st[0]; } s.line(); s.mv[0].on = 1; s.mv[0].fixed = 1; s.set_part(0, 0, Part { a: [0.; 3], kind: 0, b: [0.; 3], r: 1. }); s.set_part(1, 0, Part { a: [0.; 3], kind: 1, b: [1.; 3], r: 0.12 }); Some(s)
    }
    /// The caloric line from the law's numbers. Called when one of them is set.
    pub fn line(&mut self) {
        use law::*; let l = self.law; let hu = l[HEATU]; self.st[0] = [1., l[CI], l[CW], l[CS], l[TM], l[TB], l[LM], l[LV], 0., 0., 0., 0., l[STRONG], l[FAST], l[EI], l[MUI]];
        for k in 0..NST { let r = self.st[k]; let w = r[stuff::W]; let (ci, cw, cs) = (r[stuff::CI] * w, r[stuff::CW] * w, r[stuff::CS] * w);
            self.sd[k] = Row { w, vol: if k == 0 { l[ICEV] } else { 1. }, ici: 1. / (ci * hu), icw: 1. / (cw * hu), ics: 1. / (cs * hu), tm: r[stuff::TM], lm: ((r[stuff::LM] * w) * hu) as i32, lv: ((r[stuff::LV] * w) * hu) as i32, hb: (((r[stuff::TB] - r[stuff::TM]) * cw) * hu) as i32, kindle: r[stuff::KINDLE], fire: (((r[stuff::BURN] * w) * r[stuff::KEEP]) * hu) as i32, pace: r[stuff::PACE], strong: r[stuff::STRONG], fast: r[stuff::FAST], e: r[stuff::E], mu: r[stuff::MU], top: 0, bot: 0, cap: [0., cw * hu, ci * hu, cs * hu] }; self.sd[k].top = self.enth(l[HOT], k); self.sd[k].bot = self.enth(20., k); }
        let d = self.sd[0]; self.ici = d.ici; self.icw = d.icw; self.ics = d.ics; self.lm = d.lm; self.lv = d.lv; self.hb = d.hb;
    }
    /// A number of a stuff, 1 to 15. Water's are the law's.
    pub fn set_stuff(&mut self, s: usize, k: usize, v: f32) { if s >= 1 && s < NST && k < 16 { self.st[s][k] = v; self.line(); } }
    pub fn set_law(&mut self, k: usize, v: f32) { self.law[k] = v; self.line(); }
    #[inline(always)] pub fn rnd(&mut self) -> f32 { let mut r = self.rng; r ^= r << 13; r ^= r >> 17; r ^= r << 5; self.rng = r; (r >> 8) as f32 * (1. / 16_777_216.) }
    /// The pull at `x`: even, or to a planet's middle (growing with the distance inside it, falling with its square outside).
    #[inline(always)] pub fn pull_at(&self, x: [f32; 3]) -> [f32; 3] { let g = self.pull; if g[3] == 0. { return v3(g); } let d = sub(x, v3(g)); let r = mx(len(d), 1e-3); let a = if r < g[3] { (self.gs * r) / g[3] } else { ((self.gs * g[3]) * g[3]) / (r * r) }; mul(d, -a / r) }
    #[inline(always)] pub fn shut(&self, side: usize) -> bool { self.closed >> side & 1 != 0 }
    pub fn world_gap(&self, x: [f32; 3]) -> f32 { let mut m = 1e9f32; for p in &self.world { m = mn(m, part_gap(p, x)); } m }
    /// The still world: the solid share of each face and middle, and the pull at each face. Called once a world is set.
    pub fn lay(&mut self) {
        let (nx, ny, nz, sz) = (self.nx, self.ny, self.nz, self.sz); let n = [nx, ny, nz];
        for k in 0..nz { for j in 0..ny { for i in 0..nx {
            let c = i + nx * j + sz * k; let g = [i, j, k]; let o = [i as f32, j as f32, k as f32];
            let ghost = |s: &Splash, g: [usize; 3]| (0..3).any(|a| (g[a] < 2 && s.shut(2 * a)) || (g[a] >= n[a] - 2 && s.shut(2 * a + 1)));
            let here = ghost(self, g); let mut f = [0f32; 3];
            for a in 0..3 { let mut x = [o[0] + 0.5, o[1] + 0.5, o[2] + 0.5]; x[a] = o[a]; let mut b = g; let there = if b[a] > 0 { b[a] -= 1; ghost(self, b) } else { here }; f[a] = if here || there { 1. } else { cl(0.5 - self.world_gap(x), 0., 1.) }; }
            let x = [o[0] + 0.5, o[1] + 0.5, o[2] + 0.5]; let w = self.world_gap(x); let mut q = 1. - tent(w);
            for a in 0..3 { if self.shut(2 * a) { q *= 1. - tent(x[a] - 2.); } if self.shut(2 * a + 1) { q *= 1. - tent((n[a] as f32 - 2.) - x[a]); } }
            self.wu[c] = f[0]; self.wv[c] = f[1]; self.ww[c] = f[2]; self.wc[c] = 1. - q; self.wn[c] = (w < 2.5) as u8 | (here as u8) << 1;
        } } }
        self.haul();
    }
    /// The pull at each face. Called when the pull is set.
    pub fn haul(&mut self) { for k in 0..self.nz { for j in 0..self.ny { for i in 0..self.nx { let c = i + self.nx * j + self.sz * k; let o = [i as f32, j as f32, k as f32]; let g = |a: usize| { let mut x = [o[0] + 0.5, o[1] + 0.5, o[2] + 0.5]; x[a] = o[a]; self.pull_at(x)[a] }; let g = [g(0), g(1), g(2)]; self.gu[c] = g[0]; self.gv[c] = g[1]; self.gw[c] = g[2]; } } } }
    pub fn set_pull(&mut self, p: [f32; 4], gs: f32) { self.pull = p; self.gs = gs; self.haul(); }
    /// The heat of a parcel at `t`, held between 20 and 2000 K so that it stays far from the end of its 32 bits.
    pub fn enth(&self, t: f32, s: usize) -> i32 { let hu = self.law[law::HEATU]; let r = &self.st[s]; let d = &self.sd[s]; let w = r[stuff::W]; let t = cl(t, 20., self.law[law::HOT]); if t < r[stuff::TM] { -d.lm + (((t - r[stuff::TM]) * (r[stuff::CI] * w)) * hu) as i32 } else if t <= r[stuff::TB] { (((t - r[stuff::TM]) * (r[stuff::CW] * w)) * hu) as i32 } else { (d.hb + d.lv) + (((t - r[stuff::TB]) * (r[stuff::CS] * w)) * hu) as i32 } }
    /// The temperature of a parcel: three slopes and two flats, added.
    #[inline(always)] pub fn temp(&self, h: i32, s: usize) -> f32 { let d = &self.sd[s]; let a = (h + d.lm).min(0) as f32 * d.ici; let b = h.max(0).min(d.hb) as f32 * d.icw; let c = (h - d.hb - d.lv).max(0) as f32 * d.ics; ((d.tm + a) + b) + c }
    /// A kind is water, ice or steam. Ice of a piece has its name, 25 to 63, and all else the name 0. What is neither stops the call before it writes.
    fn known(kind: u8, label: usize) { let (k, s) = (kind & 3, (kind >> 2) as usize); assert!(s < NST && if label == 0 { (WATER..=STEAM).contains(&k) } else { k == ICE && (ICE0..NMOV).contains(&label) }, "kind {kind}, name {label}"); }
    /// One more parcel. Under zero: there is no room, or the place is outside.
    pub fn put(&mut self, kind: u8, label: u8, x: [f32; 3], v: [f32; 3], t: f32) -> i32 {
        Splash::known(kind, label as usize); let n = [self.nx, self.ny, self.nz]; if self.n >= NPMAX { return -1; } for a in 0..3 { if !(x[a] >= 2.01 && x[a] <= n[a] as f32 - 2.01) { return -2; } }
        let st = (kind >> 2) as usize; let h = self.enth(t, st); let t = self.temp(h, st); self.px.push([x[0], x[1], x[2], 0.]); self.pv.push([v[0], v[1], v[2], 1.]); self.ph.push(h); self.pt.push(t); self.pk.push(kind); self.pl.push(label); self.n += 1; self.books.put += h as i64; self.books.n_put += 1;
        if label != 0 { let m = &mut self.mv[label as usize]; if m.on == 0 { *m = MOVER0; m.on = 1; m.root = label as i32; m.shape = st as i32; m.e = self.sd[st].e; m.mu = self.sd[st].mu; } m.np += 1; }
        self.n as i32 - 1
    }
    /// Parcels on an even lattice wherever the brush (the last shape, its parts laid out in the world) reaches: clear of the
    /// still world and of things, water and steam only where no ice is. How many.
    pub fn fill(&mut self, kind: u8, label: u8, t: f32, jit: f32) -> i32 {
        const L8: [[f32; 3]; 8] = [[0.25, 0.25, 0.25], [0.75, 0.25, 0.25], [0.25, 0.75, 0.25], [0.75, 0.75, 0.25], [0.25, 0.25, 0.75], [0.75, 0.25, 0.75], [0.25, 0.75, 0.75], [0.75, 0.75, 0.75]]; const L4: [[f32; 3]; 4] = [[0.25, 0.25, 0.25], [0.75, 0.75, 0.25], [0.75, 0.25, 0.75], [0.25, 0.75, 0.75]];
        Splash::known(kind, label as usize); let Shape { n: np, p: ps, .. } = self.shapes[SMAX - 1]; let mut count = 0; self.un.fill(0); for i in 0..self.n { if self.pk[i] & 3 == ICE { let c = self.cell(self.px[i]); self.un[c] += 1; } }
        for k in 2..self.nz - 2 { for j in 2..self.ny - 2 { for i in 2..self.nx - 2 { let c = i + self.nx * j + self.sz * k; for m in 0..self.ppc as usize {
            let o = if self.ppc == 8 { L8[m] } else { L4[m] }; let x = [i as f32 + o[0], j as f32 + o[1], k as f32 + o[2]]; if !ps[..np as usize].iter().any(|p| part_gap(p, x) <= 0.) { continue; }
            let q = if jit > 0. { [x[0] + (self.rnd() - 0.5) * jit, x[1] + (self.rnd() - 0.5) * jit, x[2] + (self.rnd() - 0.5) * jit] } else { x }; if self.world_gap(q) < 0.1 || (kind & 3 != ICE && self.un[c] > 0) || (1..ICE0).any(|b| self.mv[b].on != 0 && self.gap(b, q).0 < 0.15) { continue; }
            if self.put(kind, label, q, [0.; 3], t) >= 0 { count += 1; }
        } } } }
        count
    }
    /// A piece of ice stands fast on the floor, or is let go.
    pub fn anchor(&mut self, b: usize, on: i32) { let m = &mut self.mv[b]; if b >= ICE0 && m.on != 0 { m.anchor = on; m.fixed = on; } }
    /// What is held at a spot: it gives `q` to the parcels inside `r`, between two temperatures. Ice that grows there has the name `label`.
    pub fn tool(&mut self, k: usize, p: [f32; 3], r: f32, q: f32, tlo: f32, thi: f32, label: i32) { Splash::known(ICE, label as usize); for s in 0..NST { self.tl[k][s] = [self.enth(tlo, s), self.enth(thi, s)]; } let [lo, hi] = self.tl[k][0]; self.tools[k] = Tool { p, r, q: cl(q, -4e7, 4e7), lo, hi, label }; }
    /// A parcel goes: the last one takes its place.
    pub fn take(&mut self, i: usize) { self.books.out += self.ph[i] as i64; self.px.swap_remove(i); self.pv.swap_remove(i); self.ph.swap_remove(i); self.pt.swap_remove(i); self.pk.swap_remove(i); self.pl.swap_remove(i); self.n -= 1; }
    /// A part of a shape. The host gives the parts about the shape's own middle of mass.
    pub fn set_part(&mut self, shape: usize, k: usize, p: Part) { let s = &mut self.shapes[shape]; s.p[k] = p; s.n = k as i32 + 1; }
    /// A thing: its shape and scale, the radius that holds the shape, its mass and inertia, the parcels that would cover
    /// its skin, its bounce and friction. Under zero: no room.
    pub fn thing(&mut self, shape: i32, scale: f32, hold: f32, mass: f32, ib: [f32; 3], skin: f32, e: f32, mu: f32, x: [f32; 3], v: [f32; 3]) -> i32 {
        for b in 1..ICE0 {
            if self.mv[b].on != 0 { continue; } let mut m = MOVER0; m.on = 1; m.root = b as i32; m.shape = shape; m.p = [x[0], x[1], x[2], hold * scale]; m.v = [v[0], v[1], v[2], 0.]; m.w[3] = mass; m.ib = [ib[0], ib[1], ib[2], scale]; m.s = [skin, 0., 0., 1. / scale]; m.e = e; m.mu = mu;
            // a ball's soft skin holds the ball's own volume: q^3 + q/4 = s^3
            let h = &self.shapes[shape as usize]; if h.n == 1 && h.p[0].kind == 0 { let s = scale * h.p[0].r; let mut q = s; for _ in 0..4 { q -= (((q * q) * q + 0.25 * q) - (s * s) * s) / ((3. * q) * q + 0.25); } m.s[2] = q - s; }
            m.turn(); self.mv[b] = m; return b as i32;
        }
        -1
    }
    /// Whether number `b` is a thing that is there. The world is 0 and ice 25 and up: what is asked of a thing they do not do.
    fn there(&self, b: usize) -> bool { self.mv[b].on != 0 && (1..ICE0).contains(&b) }
    /// A thing is held (it moves as it is told, whatever pushes it) or let go.
    pub fn drive(&mut self, b: usize, held: i32, v: [f32; 3], w: [f32; 3]) { if !self.there(b) { return; } let m = &mut self.mv[b]; m.fixed = held; m.root = b as i32; for a in 0..3 { m.v[a] = v[a]; m.w[a] = w[a]; } m.turn(); }
    /// A thing's heat: heat for a kelvin, its temperature, and what still air takes for a kelvin and second.
    pub fn warm_thing(&mut self, b: usize, cap: f32, t: f32, air: f32) { if !self.there(b) { return; } let m = &mut self.mv[b]; self.books.given -= m.heat + m.bank; m.cap = cap; m.air = air; m.heat = (cap as f64 * t as f64) as i64; m.bank = 0; self.books.given += m.heat; }
    /// A thing is turned: four numbers of length one.
    pub fn turn_thing(&mut self, b: usize, q: [f32; 4]) { if self.there(b) { self.mv[b].q = q; self.mv[b].turn(); } }
    /// A thing goes, and its heat with it; or a piece of ice loses its place, till its parcels are named again.
    pub fn drop_thing(&mut self, b: usize) { let m = &mut self.mv[b]; if m.on == 0 || b == 0 { return; } self.books.given -= m.heat + m.bank; *m = MOVER0; }
    #[inline(always)] pub fn thing_temp(m: &Mover) -> f32 { (m.heat as f64 / m.cap as f64) as f32 }
    /// All the heat there is, less all that came: zero.
    pub fn owed(&self) -> i64 { let mut s = 0i64; for i in 0..self.n { s += self.ph[i] as i64; } for c in 0..self.nc { s += self.hq[c]; } for m in &self.mv[1..ICE0] { if m.on != 0 { s += m.heat + m.bank; } } let b = &self.books; s - (((((b.put + b.given) + b.tool) + b.fire) - b.air) - b.out) }
    /// One step of `dt` seconds, in its order. A step that is not longer than nothing does nothing.
    pub fn step(&mut self, dt: f32) { for k in 0..STEPS { self.call(k, dt); } }
    /// The step's calls, one by one: the gate compares the memory after each.
    pub fn call(&mut self, k: usize, dt: f32) { if dt.is_nan() || dt <= 0. { return; } match k { 0 => self.pieces(dt), 1 => self.meet(), 2 => self.settle(dt), 3 => self.splat(), 4 => self.solids(), 5 => self.mark(), 6 => self.press(dt), 7 => self.volume(), 8 => self.reach(dt), 9 => self.settle(dt), 10 => self.carry(dt), 11 => self.go(dt), 12 => self.crack(), 13 => self.puffs(dt), 14 => self.warm(dt), 15 => self.change(dt), 16 => self.part(), 17 => self.tidy(dt), _ => {} } }
}
impl Splash {
    /// What a pin holds: the parcels, the movers, the heat in the cells and the books.
    pub fn bytes(&self) -> Vec<u8> { let mut o = self.bytes8a(); for v in [self.books.fire, self.books.n_burn] { o.extend_from_slice(&v.to_le_bytes()); } o }
    /// The same of what S8a holds: a world of water alone gives S8a's bytes.
    pub fn bytes8a(&self) -> Vec<u8> {
        let mut o = Vec::new(); for a in [&self.px, &self.pv] { for q in a.iter() { for v in q { o.extend_from_slice(&v.to_le_bytes()); } } } for h in &self.ph { o.extend_from_slice(&h.to_le_bytes()); } for t in &self.pt { o.extend_from_slice(&t.to_le_bytes()); } o.extend_from_slice(&self.pk); o.extend_from_slice(&self.pl);
        // SAFETY: a mover is 384 bytes of plain numbers without gaps (checked below).
        for m in &self.mv { o.extend_from_slice(unsafe { std::slice::from_raw_parts(m as *const Mover as *const u8, 384) }); } for h in &self.hq { o.extend_from_slice(&h.to_le_bytes()); }
        let b = &self.books; for v in [b.put, b.out, b.air, b.tool, b.given, b.n_put, b.n_lost, b.n_sky, b.n_drain, b.n_crack] { o.extend_from_slice(&v.to_le_bytes()); } o.extend_from_slice(&self.rng.to_le_bytes()); o
    }
}
const _: () = assert!(std::mem::size_of::<Mover>() == 384 && std::mem::size_of::<Hit>() == 80 && std::mem::size_of::<Pair>() == 96 && std::mem::size_of::<Blow>() == 32 && std::mem::size_of::<Part>() == 32 && std::mem::size_of::<Tool>() == 32 && std::mem::size_of::<Shape>() == 272);
/// The calls of a step.
pub const STEPS: usize = 18;
