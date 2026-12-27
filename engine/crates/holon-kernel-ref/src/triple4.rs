//! The referee of three molecules solved together (`engine/kernel/briefs/THIRD.md`, Brief 16): the energies of each
//! alone, of each two and of the three, what the third adds to the sum of the pairs, and how far one molecule bends
//! in a field. Each energy is the mean field's and coupled cluster's with single and double excitations over it,
//! every electron in it. The kernel's text is these operations in this order.
//!
//! **The arithmetic** is `exact4.rs`'s: f64 add, sub, mul, div, sqrt and comparisons, each formula grouped by its
//! parentheses, nothing fused. Two routines hold nearly all of it. `prod` adds `a b` to a table: each number of the
//! table starts at what stands there and takes its terms one by one, the inner index rising. `cross` adds the
//! products of long rows: a row by a row runs in two lanes, the even places, the odd places, then the two added, and
//! that sum goes to the table. So the blocks, the tiles and the width in lanes are speed alone, and no bit hangs on
//! them. Every other sum adds its terms one by one in the order of its loop, but where `dot` stands.
//!
//! **The sizes.** A part is one side, two or three. It has `n` functions, `o` filled orbitals, `v = n - o` empty
//! ones. `i j k l` are filled, `a b c d` empty, both counted from 0. `st` and `sp` are `n` and `np = n (n + 1) / 2`
//! rounded up to even. Then `m = o v`, `oo = o o`, `vv = v v`, and `ms`, `os`, `vs` are the three rounded up to even.
//! A pair `(i a)` stands at `i v + a`, a pair `(k l)` at `k o + l`, a pair `(c d)` at `c v + d`, a pair `i >= j`
//! without order at `i (i + 1) / 2 + j`. An array `[ia][jb]` is `m` rows of `ms`, `[ki][lc]` is `oo` rows of `ms`,
//! `[cd][ab]` is `vv` rows of `vs`, and so on. A place past a row's last number holds 0.
//!
//! **The integrals** are `exact4.rs`'s over the functions of all sides at once, side 0's nuclei first. A part gathers
//! its own rows and columns. The attraction is laid once a side, the other sides' charges at 0.
//!
//! **The amplitudes.** `t_i^a` are the singles, `T[ia][jb] = t_ij^ab` the doubles, `(pq|rs)` the repulsion over the
//! part's orbitals. The equations are the closed-shell ones of Scuseria, Janssen and Schaefer (1988), written with
//! the singles in the integrals. A mark `'` on a filled orbital in the second place of a pair adds `t_i^c c`. A
//! repeated letter is summed, `t` before a bracket over its `l` and `d`, and `e` is an orbital's level. `lay_turn`
//! has them:
//!
//! ```text
//! Q[ia][jb] = t_ij^ba   U = 2T - Q   H = T - Q/2   tau[kl][ab] = t_kl^ab + t_k^a t_l^b
//! K[ia][jb] = (ia|jb)   K2[ia][jb] = (ib|ja)   L = 2K - K2
//! f_kc = t L            f_kj = t (2(kj|ld) - (kd|lj))           f_bc = t (2(bc|ld) - (bd|lc))
//! P_bc = f_bc - U[kb][ld] K[kc][ld]             q_kj = f_kj + t_j^c f_kc + K[kd][lc] U[jd][lc]
//! R_i^a = t (2(ia|ld) - (li|ad)) + t_i^c P_ac - t_k^a q_ki
//!         + U[ia][kc] f_kc + U[id][kc] (ad|kc) - U[ka][lc] (ki|lc) - (e_i - e_a) t_i^a
//! A[ki][lc] = (ki'|lc)                          E[ia][kc] = (ai'|kc) - t_l^a A[li][kc]
//! X[ia][kc] = (ki'|ac) - t_l^a A[ki][lc] - Q[ia][ld] K2[ld][kc] / 2, X0 the first two terms
//! Y[ia][kc] = 2E - X0 + H[ia][ld] L[ld][kc]     Z[ia][jb] = X[ia][kc] Q[kc][jb]
//! S[ia][jb] = E - K + Y[ia][kc] H[kc][jb] - Z[ia][jb] / 2 - Z[ja][ib]
//!             + (P_ac - t_k^a f_kc) T[ic][jb] - q_ki T[ka][jb] - t_l^a t_j^c (li|bc)
//! W[ij][kl] = (ki|lj) + t_i^c (kc|lj) + t_j^d (ki|ld) + tau[ij][cd] (kc|ld)
//! V[cd][ab] = (ac|bd) - t_k^a (kc|bd) - t_l^b (ac|ld)
//! R_ij^ab = K[ia][jb] + S[ia][jb] + S[jb][ia] + tau[ij][cd] V[cd][ab] + W[ij][kl] tau[kl][ab]
//!           - (e_i + e_j - e_a - e_b) t_ij^ab
//! energy  = the mean field's + tau[ij][ab] L[ia][jb]
//! ```
//!
//! A turn forms `R` and, where the squares of `R` sum to more than `2^-60`, adds `R` over the filled levels less the
//! empty ones to the amplitudes, which start at 0. So the first turn leaves `(ia|jb)` over that difference.
//!
//! **The stages** as `t_stage` digests them, each an array of little-endian f64, whole, from its first number. Stages
//! 0 and 1 are over all functions, `SP` their pairs rounded up to even. The others are the last part's: of `t_solve`
//! the last part with no empty side; of `t_bend` side 0 in the last field. In stages 6 to 12 the last turn's numbers
//! stand, the turn that found the residual small. A stage that the last solve did not reach has no bytes, so its
//! digest is the FNV's own start.
//!
//! - **0**, eight packed triangles of `SP`: overlap, kinetic energy, the attraction to side 0's nuclei, to side 1's,
//!   to side 2's, the moments of x, y and z about the origin.
//! - **1**, `NP` rows of `SP`: the repulsion over the functions, `exact4.rs`'s stage 3.
//! - **2**, `n` rows of `st`, an orbital a row, lowest first, over the part's functions; then a row of the levels.
//! - **3**, `np` rows of `sp`: `(pq|rs)`, a row a pair `rs`, a column a pair `pq`, in the order the two turns leave.
//! - **4**, one row of `ms`, the singles, then **5**, `m` rows of `ms`, the doubles.
//! - **6**, one row of `ms`, the singles' residual, then `m` rows of `ms`, the doubles'.
//! - **7**, `Y`; **8**, `X`; **9**, `Z`; **10**, `S`: `m` rows of `ms` each.
//! - **11**, `W`, a row a pair `i >= j`, `os` wide. **12**, the two ladders, `tau V + W tau`, the same rows, `vs`
//!   wide.
//!
//! **The memory** at the limits, in f64. Over the functions: `one`, 8 x 232; `e.two`, `two`, `mean`, `half` and
//! `over`, 231 x 232 each; `wide1` and `wide2`, 441 x 232 each. Of a part `n = o + v` is 21 at the most, and `v` is
//! 14 at the most, for lithium has 3.5 empty orbitals for 1.5 filled. The longest each array of `Amps` is, at the `o`
//! and `v` where it is so: `[ia][jb]` 12,100 at 10 and 11, and 110 more with the singles before it; `a`, `al`, `a1`,
//! `ad`, `ax` 20,480 at 16 and 5; `b`, `bl`, `d`, `bk`, `n1` 19,208 at 7 and 14; `vb`, `vl`, `n3` 38,416 there; `jl`,
//! `tau`, `kk` 12,200; `o2` and `w` 84,000 and `n2` 160,000 at 20 and 1; `la` 6,710; `den` and `neg` 110. Together
//! 6,935,504 bytes. Three waters have 15 and 6: `[ia][jb]` 8,100, `ad` 20,250, `w` 27,120, `n2` 50,850.

use crate::exact4::{bits, dot, jacobi, tri, turned, Exact4, Limits, CLOSE, PIVOT, PIN_X, PIN_Z};
use crate::nucleus3::fnv_bytes;

/// The limits: sides, nuclei of the three together, functions of the three together.
pub const SIDES: usize = 3;
pub const ATOMS: usize = 9;
pub const ORBITALS: usize = 21;
/// The pairs of functions at the limit, and their number rounded up to even.
const PAIRS: usize = 231;
const WIDE: usize = 232;
/// The sweeps of the mean field and the turns of the amplitudes a part takes at the most.
pub const SWEEPS: i32 = 100;
pub const TURNS: i32 = 100;
/// The seven parts, a bit a side: A, B, C, AB, AC, BC, ABC.
pub const PARTS: [usize; 7] = [1, 2, 4, 3, 5, 6, 7];
/// 2^-60, the squares of what is left where the mean field stops, its rotations stop and the amplitudes stop.
const M60: f64 = f64::from_bits(0x3c30_0000_0000_0000);
/// 2^-7, the field of `t_bend`, and 2^14, one over its square.
const FIELD: f64 = 0.0078125;
const FIELD2: f64 = 16384.0;
/// 1/3.
const I3: f64 = f64::from_bits(0x3fd5_5555_5555_5555);

// ------------------------------------------------------------------ the two routines

/// `c[i][j] += a[i][k] b[k][j]` for `m` rows and `n` columns, `k` from 0 to `count - 1`, one term after the other.
/// Row `i` of `c` starts at `i rc`, row `k` of `b` at `k rb`, and `a[i][k]` stands at `i ra + k ca`. Sixteen columns
/// a tile, for speed.
#[allow(clippy::too_many_arguments)]
#[inline(never)]
fn prod(
    c: &mut [f64],
    rc: usize,
    a: &[f64],
    ra: usize,
    ca: usize,
    b: &[f64],
    rb: usize,
    m: usize,
    count: usize,
    n: usize,
) {
    if (m == 0) || (count == 0) {
        return;
    }
    let mut j = 0;
    while (j + 16) <= n {
        for i in 0..m {
            let o = (i * rc) + j;
            let y: &mut [f64; 16] = (&mut c[o..o + 16]).try_into().expect("16");
            let mut s = *y;
            for k in 0..count {
                let x = a[(i * ra) + (k * ca)];
                let o = (k * rb) + j;
                let r: &[f64; 16] = (&b[o..o + 16]).try_into().expect("16");
                for w in 0..16 {
                    s[w] = s[w] + (x * r[w]);
                }
            }
            *y = s;
        }
        j += 16;
    }
    while (j + 2) <= n {
        for i in 0..m {
            let o = (i * rc) + j;
            let (mut s0, mut s1) = (c[o], c[o + 1]);
            for k in 0..count {
                let x = a[(i * ra) + (k * ca)];
                let r = &b[(k * rb) + j..((k * rb) + j) + 2];
                s0 = s0 + (x * r[0]);
                s1 = s1 + (x * r[1]);
            }
            c[o] = s0;
            c[o + 1] = s1;
        }
        j += 2;
    }
    if j < n {
        for i in 0..m {
            let mut s = c[(i * rc) + j];
            for k in 0..count {
                s = s + (a[(i * ra) + (k * ca)] * b[(k * rb) + j]);
            }
            c[(i * rc) + j] = s;
        }
    }
}

/// `c[i][j] += (row i of a) (row j of b)` for `m` rows of `a` and `n` rows of `b`, each `len` long, `len` even. The
/// product of two rows runs in two lanes from 0, as `dot`; then it goes to `c`. Four rows of `b` a turn, for speed.
#[allow(clippy::too_many_arguments)]
#[inline(never)]
fn cross(c: &mut [f64], rc: usize, a: &[f64], ra: usize, b: &[f64], rb: usize, m: usize, n: usize, len: usize) {
    for i in 0..m {
        let x = &a[i * ra..(i * ra) + len];
        let mut j = 0;
        while (j + 4) <= n {
            let r0 = &b[j * rb..(j * rb) + len];
            let r1 = &b[(j + 1) * rb..((j + 1) * rb) + len];
            let r2 = &b[(j + 2) * rb..((j + 2) * rb) + len];
            let r3 = &b[(j + 3) * rb..((j + 3) * rb) + len];
            let mut s = [0.0f64; 8];
            for k in 0..len / 2 {
                let (e, f) = (x[2 * k], x[(2 * k) + 1]);
                s[0] = s[0] + (e * r0[2 * k]);
                s[1] = s[1] + (f * r0[(2 * k) + 1]);
                s[2] = s[2] + (e * r1[2 * k]);
                s[3] = s[3] + (f * r1[(2 * k) + 1]);
                s[4] = s[4] + (e * r2[2 * k]);
                s[5] = s[5] + (f * r2[(2 * k) + 1]);
                s[6] = s[6] + (e * r3[2 * k]);
                s[7] = s[7] + (f * r3[(2 * k) + 1]);
            }
            let o = (i * rc) + j;
            c[o] = c[o] + (s[0] + s[1]);
            c[o + 1] = c[o + 1] + (s[2] + s[3]);
            c[o + 2] = c[o + 2] + (s[4] + s[5]);
            c[o + 3] = c[o + 3] + (s[6] + s[7]);
            j += 4;
        }
        while j < n {
            c[(i * rc) + j] = c[(i * rc) + j] + dot(x, &b[j * rb..(j * rb) + len]);
            j += 1;
        }
    }
}

/// The first `n` numbers of `y` at 0.
fn zero(y: &mut [f64], n: usize) {
    for k in 0..n {
        y[k] = 0.0;
    }
}

/// The first `n` numbers of `x` to `y`.
fn copy(y: &mut [f64], x: &[f64], n: usize) {
    y[..n].copy_from_slice(&x[..n]);
}

// ------------------------------------------------------------------ the solver

/// The readings.
#[derive(Clone, Copy, Debug, Default)]
pub struct Head {
    pub atoms: i32,
    pub electrons: i32,
    /// The functions of all sides.
    pub orbitals: i32,
    /// The mean field's sweeps and the amplitudes' turns, every part's together.
    pub sweeps: i32,
    pub turns: i32,
    pub refusals: i32,
    pub why: i32,
    /// A, B, C, AB, AC, BC, ABC, in hartree: the mean field's, and coupled cluster's.
    pub mean: [f64; 7],
    pub energy: [f64; 7],
    pub third: f64,
    pub alpha: [f64; 3],
    /// The largest residual a part ended with.
    pub resid: f64,
}

/// One side as `t_atom` leaves it.
#[derive(Clone, Copy, Default)]
struct Side {
    atoms: usize,
    electrons: i32,
    zs: [i32; ATOMS],
    at: [f64; 3 * ATOMS],
}

/// The sizes of a part.
#[derive(Clone, Copy, Default, Debug)]
struct Size {
    n: usize,
    st: usize,
    np: usize,
    sp: usize,
    o: usize,
    v: usize,
    m: usize,
    ms: usize,
    oo: usize,
    os: usize,
    vv: usize,
    vs: usize,
    /// The pairs `i >= j`.
    ot: usize,
}

impl Size {
    fn of(n: usize, o: usize) -> Size {
        let np = (n * (n + 1)) / 2;
        let v = n - o;
        let even = |k: usize| (k + 1) & !1;
        Size {
            n,
            st: even(n),
            np,
            sp: even(np),
            o,
            v,
            m: o * v,
            ms: even(o * v),
            oo: o * o,
            os: even(o * o),
            vv: v * v,
            vs: even(v * v),
            ot: (o * (o + 1)) / 2,
        }
    }

    /// The length of every array of `Amps`, in its order.
    fn lengths(&self) -> [usize; 37] {
        let s = self;
        let (ph, hh, pp) = (s.m * s.ms, s.oo * s.ms, s.vv * s.ms);
        [
            // k, k2, l, yl, jx
            ph, ph, ph, ph, ph,
            // a, al, a1, b, bl, d, bk, jl
            hh, hh, (s.v * s.o) * s.os, pp, pp, pp, s.o * (s.v * s.vv), s.oo * s.vs,
            // o2, kk, vb, den
            s.ot * s.os, s.vv * s.os, s.vv * s.vs, s.ms,
            // t, r, neg
            s.ms + ph, s.ms + ph, s.ms,
            // q, u, h, qh, tau
            ph, ph, ph, ph, s.oo * s.vs,
            // y, x, z, s
            ph, ph, ph, ph,
            // ad, ax, n1, n2, n3, w, vl, la
            hh, hh, (s.v * s.o) * s.vs, s.oo * s.os, s.vv * s.vv, s.ot * s.os, s.vv * s.vs, s.ot * s.vs,
        ]
    }
}

/// The integrals over a part's orbitals in the orders its turns read, the amplitudes, and what a turn forms.
#[derive(Default)]
struct Amps {
    /// `[ia][jb]`: `(ia|jb)`; `(ib|ja)`; `2(ia|jb) - (ib|ja)`; `2(ia|jb) - (ij|ab)`; `(ij|ab)`.
    k: Vec<f64>,
    k2: Vec<f64>,
    l: Vec<f64>,
    yl: Vec<f64>,
    jx: Vec<f64>,
    /// `[ki][lc]`: `(ki|lc)`; `2(ki|lc) - (kc|li)`. `[ci][kl]`, `os` wide: `(kc|li)`.
    a: Vec<f64>,
    al: Vec<f64>,
    a1: Vec<f64>,
    /// `[ab][kc]`: `(ab|kc)`; `2(ab|kc) - (ac|kb)`; `(bc|ka)`.
    b: Vec<f64>,
    bl: Vec<f64>,
    d: Vec<f64>,
    /// `[k][cdb]`: `(kc|bd)`. `[lj][ca]`: `(lj|ac)`.
    bk: Vec<f64>,
    jl: Vec<f64>,
    /// `[i>=j][kl]`: `(ki|lj)`. `[cd][kl]`: `(kc|ld)`. `[cd][ab]`: `(ac|bd)`.
    o2: Vec<f64>,
    kk: Vec<f64>,
    vb: Vec<f64>,
    /// The filled level less the empty one, a pair `(i a)`; -1 past them.
    den: Vec<f64>,
    /// The singles, then the doubles; their residuals; the singles times -1.
    t: Vec<f64>,
    r: Vec<f64>,
    neg: Vec<f64>,
    /// `Q`, `U`, `H`, `-Q/2`, `tau`.
    q: Vec<f64>,
    u: Vec<f64>,
    h: Vec<f64>,
    qh: Vec<f64>,
    tau: Vec<f64>,
    y: Vec<f64>,
    x: Vec<f64>,
    z: Vec<f64>,
    s: Vec<f64>,
    /// `A[ki][lc]`, and the same numbers as `[il][kc]`.
    ad: Vec<f64>,
    ax: Vec<f64>,
    /// `[bj][ca]`: `-t_l^b (lj|ac)`. `[ij][kl]`: `t_i^c (kc|lj)`.
    n1: Vec<f64>,
    n2: Vec<f64>,
    /// `[a][cdb]`: `-t_k^a (kc|bd)`.
    n3: Vec<f64>,
    w: Vec<f64>,
    vl: Vec<f64>,
    la: Vec<f64>,
}

impl Amps {
    /// Every array long enough for a part of these sizes. The kernel's stand at their longest.
    fn hold(&mut self, z: &Size) {
        let l = z.lengths();
        let all: [&mut Vec<f64>; 37] = [
            &mut self.k, &mut self.k2, &mut self.l, &mut self.yl, &mut self.jx, &mut self.a, &mut self.al,
            &mut self.a1, &mut self.b, &mut self.bl, &mut self.d, &mut self.bk, &mut self.jl, &mut self.o2,
            &mut self.kk, &mut self.vb, &mut self.den, &mut self.t, &mut self.r, &mut self.neg, &mut self.q,
            &mut self.u, &mut self.h, &mut self.qh, &mut self.tau, &mut self.y, &mut self.x, &mut self.z,
            &mut self.s, &mut self.ad, &mut self.ax, &mut self.n1, &mut self.n2, &mut self.n3, &mut self.w,
            &mut self.vl, &mut self.la,
        ];
        for (v, n) in all.into_iter().zip(l) {
            if v.len() < n {
                v.resize(n, 0.0);
            }
        }
    }
}

/// What a part's solve leaves: a refusal's code or 0, the sweeps, the turns, the two energies, the residual.
#[derive(Clone, Copy, Default)]
struct Out {
    why: i32,
    sweeps: i32,
    turns: i32,
    mean: f64,
    energy: f64,
    resid: f64,
}

pub struct Triple4 {
    pub head: Head,
    /// `exact4.rs`'s integrals, at 21 functions and 9 nuclei.
    e: Exact4,
    side: [Side; SIDES],
    /// The bytes of each stage as the last solve left them.
    len: [usize; 13],
    // the functions of all sides: their number, its pairs, those rounded up to even; a function's side, and the
    // electrons its atom alone has in it
    n: usize,
    np: usize,
    sp: usize,
    fside: [usize; ORBITALS],
    start: [f64; ORBITALS],
    /// Stage 0. Stage 1 is `e.two`.
    one: Vec<f64>,
    // the part in hand
    z: Size,
    /// The one-electron numbers, the repulsion and the mean field's matrix over the part's functions.
    h1: Vec<f64>,
    two: Vec<f64>,
    mean: Vec<f64>,
    /// Stage 2.
    orb: Vec<f64>,
    /// Two tables of a quarter's turn, the half-turned integrals, stage 3.
    wide1: Vec<f64>,
    wide2: Vec<f64>,
    half: Vec<f64>,
    over: Vec<f64>,
    m: Amps,
}

impl Default for Triple4 {
    fn default() -> Self {
        Self::new()
    }
}

impl Triple4 {
    pub fn new() -> Triple4 {
        let square = || vec![0.0f64; PAIRS * WIDE];
        let mut t = Triple4 {
            head: Head::default(),
            e: Exact4::with(Limits { atoms: ATOMS, orbitals: ORBITALS }),
            side: [Side::default(); SIDES],
            len: [0; 13],
            n: 0,
            np: 0,
            sp: 0,
            fside: [0; ORBITALS],
            start: [0.0; ORBITALS],
            one: vec![0.0; 8 * WIDE],
            z: Size::default(),
            h1: vec![0.0; WIDE],
            two: square(),
            mean: square(),
            orb: vec![0.0; (ORBITALS + 1) * (ORBITALS + 1)],
            wide1: vec![0.0; (ORBITALS * ORBITALS) * WIDE],
            wide2: vec![0.0; (ORBITALS * ORBITALS) * WIDE],
            half: square(),
            over: square(),
            m: Amps::default(),
        };
        t.init();
        t
    }

    /// `t_init`: no nuclei, every reading 0.
    pub fn init(&mut self) {
        self.head = Head::default();
        self.len = [0; 13];
        self.side = [Side::default(); SIDES];
        self.e.init();
    }

    fn refuse(&mut self, code: i32, ret: i32) -> i32 {
        self.head.refusals += 1;
        self.head.why = code;
        ret
    }

    /// `t_atom`: `p_atom`'s rules, for a nucleus of side 0, 1 or 2; it keeps clear of the nuclei of all three, and
    /// nine stand at the most.
    pub fn atom(&mut self, side: i32, z: i32, a: i32, x: f64, y: f64, w: f64) -> i32 {
        let (charge, electrons) = Exact4::count(z, a);
        if charge < 0 {
            return self.refuse(-charge, -1);
        }
        if (side < 0) || (side > 2) || (self.head.atoms as usize == ATOMS) {
            return self.refuse(3, -1);
        }
        if ((x - x) != 0.0) || ((y - y) != 0.0) || ((w - w) != 0.0) {
            return self.refuse(4, -1);
        }
        for t in 0..SIDES {
            for i in 0..self.side[t].atoms {
                let at = &self.side[t].at;
                let (dx, dy, dz) = (x - at[3 * i], y - at[(3 * i) + 1], w - at[(3 * i) + 2]);
                if (((dx * dx) + (dy * dy)) + (dz * dz)) < CLOSE {
                    return self.refuse(4, -1);
                }
            }
        }
        let me = &mut self.side[side as usize];
        let m = me.atoms;
        me.zs[m] = charge;
        me.at[3 * m] = x;
        me.at[(3 * m) + 1] = y;
        me.at[(3 * m) + 2] = w;
        me.atoms += 1;
        me.electrons += electrons;
        self.head.atoms += 1;
        self.head.electrons += electrons;
        m as i32
    }

    /// The code that refuses the sides `mask` names, or 0: 5 where they have no nucleus, 6 past 21 functions, 10
    /// where a side has an electron without its pair.
    fn check(&self, mask: usize) -> i32 {
        let (mut atoms, mut n, mut odd) = (0, 0, 0);
        for s in 0..SIDES {
            if ((mask >> s) & 1) == 0 {
                continue;
            }
            let side = &self.side[s];
            for i in 0..side.atoms {
                n += if side.zs[i] > 2 { 5 } else { 1 };
            }
            atoms += side.atoms;
            odd = odd | (side.electrons & 1);
        }
        if atoms == 0 {
            5
        } else if n > ORBITALS {
            6
        } else if odd == 1 {
            10
        } else {
            0
        }
    }

    /// Stages 0 and 1 over the functions of the sides `mask` names.
    fn lay_functions(&mut self, mask: usize) {
        for k in 0..13 {
            self.len[k] = 0;
        }
        // the nuclei, side by side, and their functions
        let mut m = 0;
        let mut n = 0;
        let mut first = [0usize; SIDES + 1];
        for s in 0..SIDES {
            if ((mask >> s) & 1) == 1 {
                for i in 0..self.side[s].atoms {
                    let z = self.side[s].zs[i];
                    self.e.zs[m] = z;
                    for c in 0..3 {
                        self.e.at[(3 * m) + c] = self.side[s].at[(3 * i) + c];
                    }
                    self.fside[n] = s;
                    self.start[n] = if z > 2 { 2.0 } else { z as f64 };
                    n += 1;
                    if z > 2 {
                        let e = z - 2;
                        self.fside[n] = s;
                        self.start[n] = if e > 2 { 2.0 } else { e as f64 };
                        for c in 1..4 {
                            self.fside[n + c] = s;
                            self.start[n + c] = if e > 2 { ((e - 2) as f64) * I3 } else { 0.0 };
                        }
                        n += 4;
                    }
                    m += 1;
                }
            }
            first[s + 1] = m;
        }
        self.e.head.atoms = m as i32;
        self.e.head.electrons = 0;
        self.e.lay_shells();
        self.e.lay_rows();
        self.n = n;
        self.np = self.e.np;
        self.sp = self.e.sp;
        let sp = self.sp;
        copy(&mut self.one, &self.e.one, 2 * sp);
        for b in 0..3 * sp {
            self.one[(5 * sp) + b] = self.e.one[(3 * sp) + b];
        }
        // the attraction to one side's nuclei at a time, the charges of the others at 0
        let mut zs = [0i32; ATOMS];
        zs[..m].copy_from_slice(&self.e.zs[..m]);
        for s in 0..SIDES {
            if first[s] == first[s + 1] {
                for b in 0..sp {
                    self.one[((2 + s) * sp) + b] = 0.0;
                }
                continue;
            }
            for i in 0..m {
                self.e.zs[i] = if (i >= first[s]) && (i < first[s + 1]) { zs[i] } else { 0 };
            }
            self.e.lay_pull();
            for b in 0..sp {
                self.one[((2 + s) * sp) + b] = self.e.one[(2 * sp) + b];
            }
        }
        self.e.zs[..m].copy_from_slice(&zs[..m]);
        self.len[0] = 8 * (8 * sp);
        self.e.lay_push();
        self.len[1] = 8 * (self.np * sp);
    }

    /// `t_solve`: the seven parts and the third. The readings are written once all stand, so a refused solve moves
    /// none.
    pub fn solve(&mut self) -> i32 {
        let why = self.check(7);
        if why != 0 {
            return self.refuse(why, 0);
        }
        self.lay_functions(7);
        let mut full = 0;
        for s in 0..SIDES {
            if self.side[s].atoms > 0 {
                full = full | (1 << s);
            }
        }
        // a part's energies by its bits; one with a side that has no nucleus is the part without that side
        let mut mean = [0.0f64; 8];
        let mut energy = [0.0f64; 8];
        let (mut sweeps, mut turns, mut resid) = (0, 0, 0.0f64);
        for k in 0..7 {
            let part = PARTS[k];
            let have = part & full;
            if have != part {
                mean[part] = mean[have];
                energy[part] = energy[have];
                continue;
            }
            let out = self.part(part, 0, 0.0);
            if out.why != 0 {
                return self.refuse(out.why, 0);
            }
            mean[part] = out.mean;
            energy[part] = out.energy;
            sweeps += out.sweeps;
            turns += out.turns;
            if out.resid > resid {
                resid = out.resid;
            }
        }
        let h = &mut self.head;
        for k in 0..7 {
            h.mean[k] = mean[PARTS[k]];
            h.energy[k] = energy[PARTS[k]];
        }
        let e = &h.energy;
        h.third = (((((e[6] - e[3]) - e[4]) - e[5]) + e[0]) + e[1]) + e[2];
        h.orbitals = self.n as i32;
        h.sweeps = sweeps;
        h.turns = turns;
        h.resid = resid;
        1
    }

    /// `t_bend`: side 0 at rest, then in a field of `2^-7` and of `-2^-7` along x, y and z.
    pub fn bend(&mut self) -> i32 {
        let why = self.check(1);
        if why != 0 {
            return self.refuse(why, 0);
        }
        self.lay_functions(1);
        let mut e = [0.0f64; 7];
        let (mut sweeps, mut turns, mut resid) = (0, 0, 0.0f64);
        for k in 0..7 {
            let out = if k == 0 {
                self.part(1, 0, 0.0)
            } else {
                self.part(1, (k - 1) / 2, if (k & 1) == 1 { FIELD } else { -FIELD })
            };
            if out.why != 0 {
                return self.refuse(out.why, 0);
            }
            e[k] = out.energy;
            sweeps += out.sweeps;
            turns += out.turns;
            if out.resid > resid {
                resid = out.resid;
            }
        }
        let h = &mut self.head;
        for x in 0..3 {
            h.alpha[x] = -(((e[(2 * x) + 1] + e[(2 * x) + 2]) - (2.0 * e[0])) * FIELD2);
        }
        h.sweeps = sweeps;
        h.turns = turns;
        h.resid = resid;
        1
    }

    /// One part: the sides `mask` names, in a field of strength `f` along the axis `axis`. An electron at `x` has the
    /// energy `f x` there, a nucleus of charge `Z` the energy `-Z f x`.
    fn part(&mut self, mask: usize, axis: usize, f: f64) -> Out {
        for k in 2..13 {
            self.len[k] = 0;
        }
        self.gather(mask, axis, f);
        // the nuclei, each with those before it
        let mut rep = 0.0;
        for s in 0..SIDES {
            if ((mask >> s) & 1) == 0 {
                continue;
            }
            for i in 0..self.side[s].atoms {
                let (zi, ai) = (self.side[s].zs[i], &self.side[s].at);
                for t in 0..=s {
                    if ((mask >> t) & 1) == 0 {
                        continue;
                    }
                    let end = if t == s { i } else { self.side[t].atoms };
                    for j in 0..end {
                        let (zj, aj) = (self.side[t].zs[j], &self.side[t].at);
                        let dx = ai[3 * i] - aj[3 * j];
                        let dy = ai[(3 * i) + 1] - aj[(3 * j) + 1];
                        let dz = ai[(3 * i) + 2] - aj[(3 * j) + 2];
                        rep = rep + (((zi * zj) as f64) / (((dx * dx) + (dy * dy)) + (dz * dz)).sqrt());
                    }
                }
                rep = rep - (((zi as f64) * f) * ai[(3 * i) + axis]);
            }
        }
        let mut out = Out::default();
        let (why, sweeps, e) = self.lay_orbitals();
        if why != 0 {
            out.why = why;
            return out;
        }
        out.sweeps = sweeps;
        out.mean = e + rep;
        if self.z.v == 0 {
            // no empty orbital: the mean field's energy is all, and no stage past 2 is laid
            out.energy = out.mean;
            return out;
        }
        self.lay_over();
        let mut m = std::mem::take(&mut self.m);
        m.hold(&self.z);
        self.lay_blocks(&mut m);
        let (turns, resid, e) = self.amplitudes(&mut m);
        self.m = m;
        if turns == 0 {
            out.why = 8;
            return out;
        }
        out.turns = turns;
        out.resid = resid;
        out.energy = out.mean + e;
        out
    }

    /// The part's own rows and columns: its one-electron numbers with the field in them, its overlap in `half`'s
    /// first row, its repulsion, and the mean field's matrix, twice where the second pair is of two functions.
    /// `orb`'s last row takes the electrons of each atom alone.
    fn gather(&mut self, mask: usize, axis: usize, f: f64) {
        let big = self.sp;
        let mut who = [0usize; ORBITALS];
        let mut n = 0;
        for g in 0..self.n {
            if ((mask >> self.fside[g]) & 1) == 1 {
                who[n] = g;
                n += 1;
            }
        }
        let mut electrons = 0;
        for s in 0..SIDES {
            if ((mask >> s) & 1) == 1 {
                electrons += self.side[s].electrons;
            }
        }
        let z = Size::of(n, (electrons / 2) as usize);
        self.z = z;
        let sp = z.sp;
        let mut place = [0usize; PAIRS];
        let mut b = 0;
        for i in 0..n {
            for j in 0..=i {
                place[b] = tri(who[i], who[j]);
                b += 1;
            }
        }
        for b in 0..z.np {
            let p = place[b];
            let mut h = self.one[big + p];
            for s in 0..SIDES {
                if ((mask >> s) & 1) == 1 {
                    h = h + self.one[((2 + s) * big) + p];
                }
            }
            self.h1[b] = h + (f * self.one[((5 + axis) * big) + p]);
            self.half[b] = self.one[p];
            for c in 0..z.np {
                self.two[(b * sp) + c] = self.e.two[(p * big) + place[c]];
            }
            if z.np < sp {
                self.two[(b * sp) + z.np] = 0.0;
            }
        }
        let mut a = 0;
        for i in 0..n {
            for j in 0..=i {
                let mut b = 0;
                for k in 0..n {
                    for l in 0..=k {
                        let g1 = self.two[(a * sp) + b];
                        let g2 = self.two[(tri(i, k) * sp) + tri(j, l)];
                        let g3 = self.two[(tri(i, l) * sp) + tri(j, k)];
                        let v = g1 - (0.25 * (g2 + g3));
                        self.mean[(a * sp) + b] = if k == l { v } else { v + v };
                        b += 1;
                    }
                }
                if b < sp {
                    self.mean[(a * sp) + b] = 0.0;
                }
                a += 1;
            }
        }
        for g in 0..n {
            self.orb[(n * z.st) + g] = self.start[who[g]];
        }
    }

    /// Stage 2: the mean field. A refusal's code or 0, the sweeps, the electrons' energy. Code 7 where the overlap
    /// has a pivot under 1e-8, code 8 where the sweeps do not settle.
    fn lay_orbitals(&mut self) -> (i32, i32, f64) {
        let z = self.z;
        let (n, st, np, sp) = (z.n, z.st, z.np, z.sp);
        const SQUARE: usize = (ORBITALS + 1) * ORBITALS;
        let mut d = [0.0f64; WIDE];
        for i in 0..n {
            d[tri(i, i)] = self.orb[(n * st) + i];
        }
        let c = &mut self.orb;
        zero(c, (n + 1) * st);
        // Cholesky's factor l of the overlap, its pivots inverted; the rows of c are the rows of l's inverse
        let mut l = [0.0f64; SQUARE];
        for i in 0..n {
            for j in 0..i {
                let mut s = self.half[tri(i, j)];
                for k in 0..j {
                    s = s - (l[(i * st) + k] * l[(j * st) + k]);
                }
                l[(i * st) + j] = s * l[(j * st) + j];
            }
            let mut p = self.half[tri(i, i)];
            for k in 0..i {
                p = p - (l[(i * st) + k] * l[(i * st) + k]);
            }
            if !(p >= PIVOT) {
                return (7, 0, 0.0);
            }
            let r = 1.0 / p.sqrt();
            l[(i * st) + i] = r;
            c[(i * st) + i] = 1.0;
            for k in 0..i {
                let x = l[(i * st) + k];
                for m in 0..st {
                    c[(i * st) + m] = c[(i * st) + m] - (x * c[(k * st) + m]);
                }
            }
            for m in 0..st {
                c[(i * st) + m] = c[(i * st) + m] * r;
            }
        }
        let mut f = [0.0f64; WIDE];
        let mut a = [0.0f64; SQUARE];
        let mut t = [0.0f64; SQUARE];
        let mut q = [0.0f64; SQUARE];
        for sweep in 0..SWEEPS {
            if sweep > 0 {
                // two electrons in each of the lowest orbitals
                for i in 0..n {
                    for j in 0..=i {
                        let mut s = 0.0;
                        for p in 0..z.o {
                            s = s + (c[(p * st) + i] * c[(p * st) + j]);
                        }
                        d[tri(i, j)] = s + s;
                    }
                }
            }
            // the mean field over the functions, then over the orbitals
            for b in 0..np {
                f[b] = self.h1[b] + dot(&self.mean[b * sp..(b + 1) * sp], &d);
            }
            for i in 0..n {
                for j in 0..=i {
                    q[(i * st) + j] = f[tri(i, j)];
                    q[(j * st) + i] = f[tri(i, j)];
                }
            }
            zero(&mut t, n * st);
            zero(&mut a, n * st);
            prod(&mut t, st, c, st, 1, &q, st, n, n, n);
            cross(&mut a, st, &t, st, c, st, n, n, st);
            for i in 0..n {
                for j in 0..i {
                    a[(j * st) + i] = a[(i * st) + j];
                }
            }
            // settled where the filled orbitals of this density no longer mix with the empty ones
            let mut off = 0.0;
            for i in 0..z.o {
                for b in z.o..n {
                    off = off + (a[(b * st) + i] * a[(b * st) + i]);
                }
            }
            jacobi(&mut a, &mut c[..n * st], n, st, M60);
            // the lowest first; the rows between move down one place, so that equal ones keep their order
            for i in 0..n {
                let mut best = i;
                for j in i + 1..n {
                    if a[(j * st) + j] < a[(best * st) + best] {
                        best = j;
                    }
                }
                while best > i {
                    let v = a[(best * st) + best];
                    a[(best * st) + best] = a[((best - 1) * st) + (best - 1)];
                    a[((best - 1) * st) + (best - 1)] = v;
                    for m in 0..st {
                        let v = c[(best * st) + m];
                        c[(best * st) + m] = c[((best - 1) * st) + m];
                        c[((best - 1) * st) + m] = v;
                    }
                    best -= 1;
                }
            }
            if (sweep > 0) && (off <= M60) {
                for i in 0..n {
                    c[(n * st) + i] = a[(i * st) + i];
                }
                self.len[2] = 8 * ((n + 1) * st);
                // half the density over the one-electron numbers and the mean field, a pair of two functions twice
                let mut e = 0.0;
                for i in 0..n {
                    for j in 0..=i {
                        let b = tri(i, j);
                        let x = d[b] * (self.h1[b] + f[b]);
                        e = e + (if i == j { 0.5 * x } else { x });
                    }
                }
                return (0, sweep + 1, e);
            }
        }
        (8, SWEEPS, 0.0)
    }

    /// Stage 3: the repulsion turned to the orbitals, a quarter at a time: the first pair, the table on its side,
    /// then the second pair the same way.
    fn lay_over(&mut self) {
        let z = self.z;
        let (n, st, np, sp) = (z.n, z.st, z.np, z.sp);
        for pass in 0..2 {
            // a row for each of the two functions in either order
            for i in 0..n {
                for j in 0..n {
                    let k = tri(i, j) * sp;
                    let o = ((i * n) + j) * sp;
                    if pass == 0 {
                        self.wide1[o..o + sp].copy_from_slice(&self.two[k..k + sp]);
                    } else {
                        self.wide1[o..o + sp].copy_from_slice(&self.half[k..k + sp]);
                    }
                }
            }
            zero(&mut self.wide2, (n * n) * sp);
            prod(&mut self.wide2, n * sp, &self.orb, st, 1, &self.wide1, n * sp, n, n, n * sp);
            zero(&mut self.over, np * sp);
            for p in 0..n {
                let k = tri(p, 0) * sp;
                prod(&mut self.over[k..], sp, &self.orb, st, 1, &self.wide2[(p * n) * sp..], sp, p + 1, n, sp);
            }
            if pass == 0 {
                // on its side
                zero(&mut self.half, np * sp);
                for a in 0..np {
                    for b in 0..np {
                        self.half[(b * sp) + a] = self.over[(a * sp) + b];
                    }
                }
            }
        }
        self.len[3] = 8 * (np * sp);
    }

    /// The integrals over the orbitals in the orders the turns read.
    fn lay_blocks(&self, m: &mut Amps) {
        let z = self.z;
        let (o, v, sp, ms, os, vs) = (z.o, z.v, z.sp, z.ms, z.os, z.vs);
        let t = &self.over;
        let level = &self.orb[z.n * z.st..];
        m.den[..ms].fill(-1.0);
        for i in 0..o {
            for a in 0..v {
                m.den[(i * v) + a] = level[i] - level[o + a];
            }
        }
        // [ia][jb]
        for i in 0..o {
            for a in 0..v {
                let r = ((i * v) + a) * ms;
                m.k[r + (ms - 1)] = 0.0;
                m.k2[r + (ms - 1)] = 0.0;
                m.l[r + (ms - 1)] = 0.0;
                m.yl[r + (ms - 1)] = 0.0;
                m.jx[r + (ms - 1)] = 0.0;
                for j in 0..o {
                    for b in 0..v {
                        let c = r + ((j * v) + b);
                        let x = pick(t, sp, i, o + a, j, o + b);
                        let y = pick(t, sp, i, o + b, j, o + a);
                        let w = pick(t, sp, i, j, o + a, o + b);
                        m.k[c] = x;
                        m.k2[c] = y;
                        m.l[c] = (x + x) - y;
                        m.yl[c] = (x + x) - w;
                        m.jx[c] = w;
                    }
                }
            }
        }
        // [ki][lc], and [ci][kl]
        for k in 0..o {
            for i in 0..o {
                let r = ((k * o) + i) * ms;
                m.a[r + (ms - 1)] = 0.0;
                m.al[r + (ms - 1)] = 0.0;
                for l in 0..o {
                    for c in 0..v {
                        let x = pick(t, sp, k, i, l, o + c);
                        let w = r + ((l * v) + c);
                        m.a[w] = x;
                        m.al[w] = (x + x) - pick(t, sp, l, i, k, o + c);
                    }
                }
            }
        }
        for c in 0..v {
            for i in 0..o {
                let r = ((c * o) + i) * os;
                m.a1[r + (os - 1)] = 0.0;
                for k in 0..o {
                    for l in 0..o {
                        m.a1[r + ((k * o) + l)] = pick(t, sp, l, i, k, o + c);
                    }
                }
            }
        }
        // [ab][kc], and [k][cdb]
        for a in 0..v {
            for b in 0..v {
                let r = ((a * v) + b) * ms;
                m.b[r + (ms - 1)] = 0.0;
                m.bl[r + (ms - 1)] = 0.0;
                m.d[r + (ms - 1)] = 0.0;
                for k in 0..o {
                    for c in 0..v {
                        let x = pick(t, sp, o + a, o + b, k, o + c);
                        let w = r + ((k * v) + c);
                        m.b[w] = x;
                        m.bl[w] = (x + x) - pick(t, sp, o + a, o + c, k, o + b);
                        m.d[w] = pick(t, sp, o + b, o + c, k, o + a);
                        m.bk[(((((k * v) + c) * v) + a) * v) + b] = x;
                    }
                }
            }
        }
        // [lj][ca]
        for l in 0..o {
            for j in 0..o {
                let r = ((l * o) + j) * vs;
                m.jl[r + (vs - 1)] = 0.0;
                for c in 0..v {
                    for a in 0..v {
                        m.jl[r + ((c * v) + a)] = pick(t, sp, l, j, o + a, o + c);
                    }
                }
            }
        }
        // [i>=j][kl], [cd][kl], [cd][ab]
        for i in 0..o {
            for j in 0..=i {
                let r = tri(i, j) * os;
                m.o2[r + (os - 1)] = 0.0;
                for k in 0..o {
                    for l in 0..o {
                        m.o2[r + ((k * o) + l)] = pick(t, sp, k, i, l, j);
                    }
                }
            }
        }
        for c in 0..v {
            for d in 0..v {
                let r = ((c * v) + d) * os;
                m.kk[r + (os - 1)] = 0.0;
                for k in 0..o {
                    for l in 0..o {
                        m.kk[r + ((k * o) + l)] = pick(t, sp, k, o + c, l, o + d);
                    }
                }
                let r = ((c * v) + d) * vs;
                m.vb[r + (vs - 1)] = 0.0;
                for a in 0..v {
                    for b in 0..v {
                        m.vb[r + ((a * v) + b)] = pick(t, sp, o + a, o + c, o + b, o + d);
                    }
                }
            }
        }
    }

    /// Stages 4 to 12: the amplitudes. The turns, 0 where they do not settle; the residual; what the amplitudes add
    /// to the mean field's energy.
    fn amplitudes(&mut self, m: &mut Amps) -> (i32, f64, f64) {
        let z = self.z;
        let ms = z.ms;
        let end = ms + (z.m * ms);
        self.len[4] = 8 * ms;
        self.len[5] = 8 * (z.m * ms);
        self.len[6] = 8 * end;
        for k in 7..11 {
            self.len[k] = 8 * (z.m * ms);
        }
        self.len[11] = 8 * (z.ot * z.os);
        self.len[12] = 8 * (z.ot * z.vs);
        zero(&mut m.t, end);
        for turn in 1..=TURNS {
            lay_turn(&z, m);
            let left = dot(&m.r[..ms], &m.r[..ms]) + dot(&m.r[ms..end], &m.r[ms..end]);
            if left <= M60 {
                // tau against 2(ia|jb) - (ib|ja), a row at a time
                let mut e = 0.0;
                let mut row = [0.0f64; 112];
                for i in 0..z.m {
                    let x = m.t[i];
                    for j in 0..ms {
                        row[j] = m.t[(ms + (i * ms)) + j] + (x * m.t[j]);
                    }
                    e = e + dot(&row[..ms], &m.l[i * ms..(i + 1) * ms]);
                }
                return (turn, left.sqrt(), e);
            }
            for i in 0..z.m {
                m.t[i] = m.t[i] + (m.r[i] / m.den[i]);
            }
            for i in 0..z.m {
                let o = ms + (i * ms);
                let x = m.den[i];
                for j in 0..ms {
                    m.t[o + j] = m.t[o + j] + (m.r[o + j] / (x + m.den[j]));
                }
            }
        }
        (0, 0.0, 0.0)
    }

    /// The bytes `t_stage` digests.
    pub fn numbers(&self, k: usize) -> &[f64] {
        let ms = self.z.ms;
        let a: &[f64] = match k {
            0 => &self.one,
            1 => &self.e.two,
            2 => &self.orb,
            3 => &self.over,
            4 => &self.m.t,
            5 => &self.m.t[ms.min(self.m.t.len())..],
            6 => &self.m.r,
            7 => &self.m.y,
            8 => &self.m.x,
            9 => &self.m.z,
            10 => &self.m.s,
            11 => &self.m.w,
            _ => &self.m.la,
        };
        &a[..self.len[k] / 8]
    }

    /// `t_stage`: the FNV-1a 64 of a stage's bytes.
    pub fn stage(&self, k: usize) -> u64 {
        let mut b = Vec::with_capacity(self.len[k]);
        for v in self.numbers(k) {
            b.extend_from_slice(&v.to_le_bytes());
        }
        fnv_bytes(&b)
    }

    /// For the test: the functions `n` and the filled orbitals `o` of the last part.
    pub fn last(&self) -> (usize, usize) {
        (self.z.n, self.z.o)
    }
}

/// `(pq|rs)`: stage 3's number at the row of `rs` and the column of `pq`.
#[inline(always)]
fn pick(over: &[f64], sp: usize, p: usize, q: usize, r: usize, s: usize) -> f64 {
    over[(tri(r, s) * sp) + tri(p, q)]
}

/// One turn: the residuals of the amplitudes in `m.t`, into `m.r`. The formulas are the head's, in the order they
/// run.
fn lay_turn(z: &Size, m: &mut Amps) {
    let (o, v, ms, os, vs) = (z.o, z.v, z.ms, z.os, z.vs);
    let (mm, oo, vv) = (z.m, z.oo, z.vv);
    let (t1, t2) = m.t.split_at(ms);

    // 1. the amplitudes in the other orders
    for i in 0..ms {
        m.neg[i] = -t1[i];
    }
    for i in 0..o {
        for a in 0..v {
            let r = ((i * v) + a) * ms;
            m.q[r + (ms - 1)] = 0.0;
            m.u[r + (ms - 1)] = 0.0;
            m.h[r + (ms - 1)] = 0.0;
            m.qh[r + (ms - 1)] = 0.0;
            for j in 0..o {
                for b in 0..v {
                    let c = r + ((j * v) + b);
                    let x = t2[c];
                    let y = t2[(((i * v) + b) * ms) + ((j * v) + a)];
                    m.q[c] = y;
                    m.u[c] = (x + x) - y;
                    m.h[c] = x - (0.5 * y);
                    m.qh[c] = -(0.5 * y);
                }
            }
        }
    }
    for k in 0..o {
        for l in 0..o {
            let r = ((k * o) + l) * vs;
            m.tau[r + (vs - 1)] = 0.0;
            for a in 0..v {
                let x = t1[(k * v) + a];
                for b in 0..v {
                    m.tau[r + ((a * v) + b)] = t2[(((k * v) + a) * ms) + ((l * v) + b)] + (x * t1[(l * v) + b]);
                }
            }
        }
    }

    // 2. the mean field with the singles in it: f_kc; f_kj; f_bc; the first term of the singles' residual
    let mut fov = [0.0f64; 112];
    let mut uf = [0.0f64; 112];
    let mut ub = [0.0f64; 112];
    let mut ua = [0.0f64; 112];
    let mut q = [0.0f64; 441];
    let mut p = [0.0f64; 441];
    let mut pp = [0.0f64; 441];
    cross(&mut fov, ms, t1, ms, &m.l, ms, 1, mm, ms);
    cross(&mut q, oo, t1, ms, &m.al, ms, 1, oo, ms);
    cross(&mut p, vv, t1, ms, &m.bl, ms, 1, vv, ms);
    zero(&mut m.r, ms);
    cross(&mut m.r, ms, t1, ms, &m.yl, ms, 1, mm, ms);

    // 3. q_kj and P_bc, the levels on their diagonals
    cross(&mut q, o, &m.k, v * ms, &m.u, v * ms, o, o, v * ms);
    for k in 0..o {
        for j in 0..o {
            let mut s = q[(k * o) + j];
            for c in 0..v {
                s = s + (fov[(k * v) + c] * t1[(j * v) + c]);
            }
            q[(k * o) + j] = s;
        }
    }
    for k in 0..o {
        cross(&mut pp, v, &m.u[(k * v) * ms..], ms, &m.k[(k * v) * ms..], ms, v, v, ms);
    }
    for b in 0..vv {
        p[b] = p[b] - pp[b];
    }

    // 4. the singles' residual. The levels are not in q and P yet: their part is -(e_i - e_a) t_i^a.
    cross(&mut uf, ms, &fov, ms, &m.u, ms, 1, mm, ms);
    cross(&mut ub, v, &m.u, v * ms, &m.b, v * ms, o, v, v * ms);
    for k in 0..o {
        cross(&mut ua, v, &m.a[(k * o) * ms..], ms, &m.u[(k * v) * ms..], ms, o, v, ms);
    }
    for i in 0..o {
        for a in 0..v {
            let w = (i * v) + a;
            let mut s = m.r[w];
            for c in 0..v {
                s = s + (t1[(i * v) + c] * p[(a * v) + c]);
            }
            for k in 0..o {
                s = s - (t1[(k * v) + a] * q[(k * o) + i]);
            }
            m.r[w] = (s + ((uf[w] + ub[w]) - ua[w])) - (m.den[w] * t1[w]);
        }
    }
    // P_bc takes its last term, and q its sign
    prod(&mut p, v, &m.neg, 1, v, &fov, v, v, o, v);
    for k in 0..oo {
        q[k] = -q[k];
    }

    // 5. A, and A on its side
    copy(&mut m.ad, &m.a, oo * ms);
    for k in 0..o {
        prod(&mut m.ad[(k * o) * ms..], ms, t1, v, 1, &m.k[(k * v) * ms..], ms, o, v, ms);
    }
    for i in 0..o {
        for l in 0..o {
            let r = ((i * o) + l) * ms;
            m.ax[r + (ms - 1)] = 0.0;
            for k in 0..o {
                for c in 0..v {
                    m.ax[r + ((k * v) + c)] = m.ad[(((k * o) + i) * ms) + ((l * v) + c)];
                }
            }
        }
    }

    // 6. E into y, X0 into x; then S starts at E - K, and Y at 2E - X0
    copy(&mut m.y, &m.k, mm * ms);
    prod(&mut m.y, v * ms, t1, v, 1, &m.b, v * ms, o, v, v * ms);
    copy(&mut m.x, &m.jx, mm * ms);
    prod(&mut m.x, v * ms, t1, v, 1, &m.d, v * ms, o, v, v * ms);
    for i in 0..o {
        prod(&mut m.y[(i * v) * ms..], ms, &m.neg, 1, v, &m.ad[i * ms..], o * ms, v, o, ms);
        prod(&mut m.x[(i * v) * ms..], ms, &m.neg, 1, v, &m.ax[(i * o) * ms..], ms, v, o, ms);
    }
    for c in 0..mm * ms {
        let e = m.y[c];
        m.s[c] = e - m.k[c];
        m.y[c] = (e + e) - m.x[c];
    }

    // 7. Y, X, Z, and the four products over a filled and an empty orbital
    prod(&mut m.y, ms, &m.h, ms, 1, &m.l, ms, mm, mm, ms);
    prod(&mut m.x, ms, &m.qh, ms, 1, &m.k2, ms, mm, mm, ms);
    zero(&mut m.z, mm * ms);
    prod(&mut m.z, ms, &m.x, ms, 1, &m.q, ms, mm, mm, ms);
    prod(&mut m.s, ms, &m.y, ms, 1, &m.h, ms, mm, mm, ms);

    // 8. the rest of S: P and q on the doubles, and the two singles about (lj|ac)
    for j in 0..o {
        prod(&mut m.s[(j * v) * ms..], ms, &p, v, 1, &t2[(j * v) * ms..], ms, v, v, ms);
    }
    prod(&mut m.s, v * ms, &q, 1, o, t2, v * ms, o, o, v * ms);
    zero(&mut m.n1, (v * o) * vs);
    prod(&mut m.n1, o * vs, &m.neg, 1, v, &m.jl, o * vs, v, o, o * vs);
    for j in 0..o {
        for b in 0..v {
            prod(&mut m.s[((j * v) + b) * ms..], v, t1, v, 1, &m.n1[((b * o) + j) * vs..], v, o, v, v);
        }
    }
    for i in 0..o {
        for a in 0..v {
            for j in 0..o {
                for b in 0..v {
                    let c = (((i * v) + a) * ms) + ((j * v) + b);
                    let e = (((j * v) + a) * ms) + ((i * v) + b);
                    m.s[c] = (m.s[c] - (0.5 * m.z[c])) - m.z[e];
                }
            }
        }
    }

    // 9. W and V
    zero(&mut m.n2, oo * os);
    prod(&mut m.n2, o * os, t1, v, 1, &m.a1, o * os, o, v, o * os);
    for i in 0..o {
        for j in 0..=i {
            let r = tri(i, j) * os;
            m.w[r + (os - 1)] = 0.0;
            for k in 0..o {
                for l in 0..o {
                    let c = r + ((k * o) + l);
                    let x = m.n2[(((i * o) + j) * os) + ((k * o) + l)];
                    let y = m.n2[(((j * o) + i) * os) + ((l * o) + k)];
                    m.w[c] = (m.o2[c] + x) + y;
                }
            }
        }
    }
    let v3 = v * vv;
    zero(&mut m.n3, v * v3);
    prod(&mut m.n3, v3, &m.neg, 1, v, &m.bk, v3, v, o, v3);
    for c in 0..v {
        for d in 0..v {
            let r = ((c * v) + d) * vs;
            m.vl[r + (vs - 1)] = 0.0;
            for a in 0..v {
                for b in 0..v {
                    let x = m.n3[(a * v3) + ((((c * v) + d) * v) + b)];
                    let y = m.n3[(b * v3) + ((((d * v) + c) * v) + a)];
                    let e = r + ((a * v) + b);
                    m.vl[e] = (m.vb[e] + x) + y;
                }
            }
        }
    }

    // 10. the ladders, for i >= j
    zero(&mut m.la, z.ot * vs);
    for i in 0..o {
        let r = tri(i, 0);
        let x = (i * o) * vs;
        prod(&mut m.w[r * os..], os, &m.tau[x..], vs, 1, &m.kk, os, i + 1, vv, os);
        prod(&mut m.la[r * vs..], vs, &m.tau[x..], vs, 1, &m.vl, vs, i + 1, vv, vs);
    }
    prod(&mut m.la, vs, &m.w, os, 1, &m.tau, vs, z.ot, oo, vs);

    // 11. the doubles' residual: (jb) up to (ia), and its mirror
    let r2 = &mut m.r[ms..];
    for i in 0..o {
        for a in 0..v {
            let x = (i * v) + a;
            r2[(x * ms) + (ms - 1)] = 0.0;
            for j in 0..=i {
                let r = tri(i, j) * vs;
                for b in 0..v {
                    let y = (j * v) + b;
                    if y > x {
                        break;
                    }
                    let s = m.k[(x * ms) + y] + (m.s[(x * ms) + y] + m.s[(y * ms) + x]);
                    // the levels' part, as in the singles
                    let e = (s + m.la[r + ((a * v) + b)]) - ((m.den[x] + m.den[y]) * t2[(x * ms) + y]);
                    r2[(x * ms) + y] = e;
                    r2[(y * ms) + x] = e;
                }
            }
        }
    }
}

// ------------------------------------------------------------------ the scripts and what `pin4t.rs` writes

/// One call of a script.
#[derive(Clone, Copy, Debug)]
pub enum Call {
    Init,
    Atom(At),
    Solve,
    Bend,
}

/// A nucleus of a script: its side, its charge, its count, where it stands.
pub type At = (i32, i32, i32, [f64; 3]);

/// Three waters by nine places, each water's oxygen first.
fn waters(at: [[f64; 3]; 9]) -> Vec<At> {
    let mut out = Vec::new();
    for k in 0..9 {
        let (z, a) = if (k % 3) == 0 { (8, 16) } else { (1, 1) };
        out.push(((k / 3) as i32, z, a, at[k]));
    }
    out
}

/// The scenes of the scripts, by script and name. Lengths are in bohr.
pub fn scenes() -> Vec<(&'static str, Vec<(&'static str, Vec<At>)>)> {
    let o = [0.0; 3];
    let h = |s: i32, x: f64, y: f64, z: f64| (s, 1, 1, [x, y, z]);
    let few = vec![
        (
            "H2 H2 H2",
            vec![
                h(0, 0.0, 0.0, 0.0),
                h(0, 0.0, 0.0, 1.4),
                h(1, 4.0, 0.0, 0.0),
                h(1, 4.5, 0.0, 1.25),
                h(2, 2.0, 3.5, 0.0),
                h(2, 2.0, 4.0, 1.25),
            ],
        ),
        // helium has no empty orbital, and side 2 no nucleus
        ("H2 He", vec![h(0, 0.0, 0.0, 0.0), h(0, 0.0, 0.0, 1.4), (1, 2, 4, [3.0, 0.0, 0.0])]),
    ];
    let mixed = [
        (0, 9, 19, o),
        h(0, 0.0, 0.0, 1.75),
        (1, 9, 19, [0.0, 0.0, 5.25]),
        h(1, 1.5, 0.0, 6.125),
        h(2, -4.5, 0.0, 2.0),
        h(2, -4.5, 1.4, 2.0),
    ];
    let two = vec![("as laid", mixed.to_vec()), ("turned", mixed.map(|(s, z, a, r)| (s, z, a, turned(r))).to_vec())];
    // three HF in a row, head to tail, as SEAM_RESULTS.md has them: the arm in bohr, the step in angstrom
    let row = |step: f64| {
        let d = step / 0.529177210903;
        let mut list = Vec::new();
        for k in 0..3 {
            let z = (k as f64) * d;
            list.push((k, 9, 19, [0.0, 0.0, z]));
            list.push(h(k, 0.0, 0.0, z + 1.8794379298));
        }
        list
    };
    let rows = vec![("HF 2.6", row(2.6)), ("HF 2.8", row(2.8)), ("HF 3.0", row(3.0)), ("HF 3.5", row(3.5))];
    let (x, z) = (PIN_X, PIN_Z);
    let wet = vec![
        (
            "ring",
            waters([
                o,
                [1.943574011, 0.0, 0.0],
                [-0.22870841640744038, -1.9300705677510936, 0.0],
                [5.480205761414734, 0.0, 0.0],
                [4.508418755914734, 1.683184467661216, 0.0],
                [7.266050112387556, 0.7669679852073937, 0.0],
                [2.740102880707367, 4.745997407351002, 0.0],
                [1.7683158752073669, 3.0628129396897856, 0.0],
                [1.1829669461419854, 5.909099989894702, 0.0],
            ]),
        ),
        (
            "row",
            waters([
                o,
                [0.0, 0.0, 1.943574011],
                [1.9300705677510936, 0.0, -0.22870841640744038],
                [0.0, 0.0, 5.480205761414734],
                [1.4529266448209102, 0.0, 6.771129500837044],
                [-1.4529266448209102, 0.0, 6.771129500837044],
                [4.096750072184687, 0.0, 9.120163732806438],
                [5.061785356060233, -1.4529266448209102, 9.977596530102717],
                [5.061785356060233, 1.4529266448209102, 9.977596530102717],
            ]),
        ),
        (
            "ice",
            waters([
                o,
                [0.0, -0.44711143133310516, -1.8914468811483685],
                [0.0, 1.9309190604251836, -0.221430617398215],
                [-4.289678302900498, -1.7873659595418734, 2.4766469229164945],
                [-5.742604947721408, -1.0319099825183458, 1.4298564148474213],
                [-2.8367516580795877, -1.031909982518346, 1.4298564148474218],
                [0.0, -1.7873659595418734, -4.953293845833002],
                [-1.4529266448209102, -1.0319099825183458, -6.000084353902075],
                [1.4529266448209102, -1.0319099825183458, -6.000084353902075],
            ]),
        ),
        // each 16 bohr past the last along their bisectors, the middle one a quarter turn about it
        (
            "far",
            waters([
                o,
                [x, 0.0, z],
                [-x, 0.0, z],
                [0.0, 0.0, 16.0],
                [0.0, x, z + 16.0],
                [0.0, -x, z + 16.0],
                [0.0, 0.0, 32.0],
                [x, 0.0, z + 32.0],
                [-x, 0.0, z + 32.0],
            ]),
        ),
    ];
    vec![("few", few), ("two", two), ("rows", rows), ("waters", wet)]
}

/// The six scripts of the brief's B8 for this module.
pub fn scripts() -> Vec<(&'static str, Vec<Call>)> {
    let mut out: Vec<(&'static str, Vec<Call>)> = Vec::new();
    for (name, list) in scenes() {
        let mut calls = Vec::new();
        for (_, m) in list {
            calls.push(Call::Init);
            calls.extend(m.into_iter().map(Call::Atom));
            calls.push(Call::Solve);
        }
        out.push((name, calls));
    }
    let at = |s: i32, z: i32, a: i32, x: f64, y: f64, w: f64| Call::Atom((s, z, a, [x, y, w]));
    let h = |s: i32, x: f64, y: f64, w: f64| Call::Atom((s, 1, 1, [x, y, w]));
    let (x, z) = (PIN_X, PIN_Z);
    // one water along its axes: x across its arms, y out of its plane, z along its bisector
    let water = vec![Call::Init, at(0, 8, 16, 0.0, 0.0, 0.0), h(0, x, 0.0, z), h(0, -x, 0.0, z), Call::Bend];
    out.push(("bent", water));
    let mut refuse = vec![
        // no nucleus, 5; one electron, 10; then hydrogen's pair stands alone, and what is refused after it moves no
        // reading
        Call::Init, Call::Solve, Call::Bend, h(0, 0.0, 0.0, 0.0), Call::Solve, Call::Bend, h(0, 0.0, 0.0, 1.4),
        Call::Solve, Call::Bend,
        // more charge than nucleons, 1; no row in the table, 2; no such side, 3; a place that is no number, an
        // endless one, one 1/128 of a bohr from a nucleus, 4
        at(0, 2, 1, 0.0, 0.0, 4.0), at(1, 0, 1, 0.0, 0.0, 4.0), at(2, 11, 23, 0.0, 0.0, 4.0), h(3, 0.0, 0.0, 4.0),
        h(-1, 0.0, 0.0, 4.0),
        h(1, f64::NAN, 0.0, 4.0), h(1, 0.0, f64::INFINITY, 4.0), h(2, 0.0078125, 0.0, 0.0),
        // four oxygens beside the pair are 22 functions, 6
        at(1, 8, 16, 0.0, 0.0, 6.0), at(1, 8, 16, 0.0, 0.0, 9.0), at(2, 8, 16, 0.0, 6.0, 6.0),
        at(2, 8, 16, 0.0, 6.0, 9.0), Call::Solve,
        // two of hydrogen's pairs across each other in 1/64 of a bohr, 7
        Call::Init, h(0, 0.0078125, 0.0, 0.0), h(0, -0.0078125, 0.0, 0.0), h(1, 0.0, 0.0078125, 0.0),
        h(1, 0.0, -0.0078125, 0.0), Call::Solve,
        // two beryllium atoms 3 bohr apart, whose turns do not settle, 8
        Call::Init, at(0, 4, 9, 0.0, 0.0, 0.0), at(1, 4, 9, 0.0, 0.0, 3.0), Call::Solve,
        // nine hydrogens are the limit, a tenth is refused, 3; the ninth is a side's odd electron, 10
        Call::Init,
    ];
    refuse.extend((0..10).map(|i| h(i / 4, 0.0, 0.0, 1.5 * (i as f64))));
    refuse.push(Call::Solve);
    out.push(("refuse", refuse));
    out
}

/// Run one call; `t_init` returns nothing, and its record says 0.
pub fn run(t: &mut Triple4, c: Call) -> i32 {
    match c {
        Call::Init => {
            t.init();
            0
        }
        Call::Atom((s, z, a, r)) => t.atom(s, z, a, r[0], r[1], r[2]),
        Call::Solve => t.solve(),
        Call::Bend => t.bend(),
    }
}

/// The record after a call that returned `ret`; `examples/pin4t.rs` names its fields.
pub fn record(t: &Triple4, ret: i32) -> String {
    let h = &t.head;
    let whole = [ret, h.atoms, h.electrons, h.orbitals, h.sweeps, h.turns, h.refusals, h.why];
    let mut out: Vec<String> = whole.iter().map(|v| v.to_string()).collect();
    out.extend(h.mean.iter().map(|&v| bits(v)));
    out.extend(h.energy.iter().map(|&v| bits(v)));
    out.push(bits(h.third));
    out.extend(h.alpha.iter().map(|&v| bits(v)));
    out.push(bits(h.resid));
    out.extend((0..13).map(|k| format!("\"0x{:016x}\"", t.stage(k))));
    format!("[{}]", out.join(","))
}

/// A call as `pins4t.json` gives it: the export, then its arguments, a whole number as it is and an f64 by its bits.
fn call_json(c: Call) -> String {
    match c {
        Call::Init => "[\"t_init\"]".to_string(),
        Call::Atom((s, z, a, r)) => format!("[\"t_atom\",{s},{z},{a},{},{},{}]", bits(r[0]), bits(r[1]), bits(r[2])),
        Call::Solve => "[\"t_solve\"]".to_string(),
        Call::Bend => "[\"t_bend\"]".to_string(),
    }
}

/// `engine/kernel/pins4t.json`.
pub fn pins_json() -> String {
    let all = scripts();
    let mut out = String::from("{\n");
    for (name, calls) in &all {
        let mut t = Triple4::new();
        let recs: Vec<String> = calls
            .iter()
            .map(|&c| {
                let ret = run(&mut t, c);
                record(&t, ret)
            })
            .collect();
        out.push_str(&format!("\"{}\":[\n{}\n],\n", name, recs.join(",\n")));
    }
    out.push_str("\"calls\":{\n");
    let lists: Vec<String> = all
        .iter()
        .map(|(name, calls)| {
            let list: Vec<String> = calls.iter().map(|&c| call_json(c)).collect();
            format!("\"{}\":[\n{}\n]", name, list.join(",\n"))
        })
        .collect();
    out.push_str(&lists.join(",\n"));
    out.push_str("\n}\n}\n");
    out
}
