//! SPEC_WC amendment 3's section "full" (`engine/kernel/SPEC_WC_AMEND3.md` sections 1, 2 and 4), generic over an engine: the
//! referee (`words::Words`, written by `examples/pinwc.rs` stage `a3`), the kernel (`kernel/gatewcc.mjs`, the same scripts in the
//! same order) and the lane (`holon-gpu`'s `wcgpu pinsc`) write the same text when they agree in every pinned bit (WB1 (full),
//! WB4 (full)).
//!
//! Kind 1's read on matrices with all nine entries nonzero: `bloch(A_k, e)` at three axes with `n1 != 0`, formed in platform mode
//! and handed to every engine as bits (`kernel/bmats_a3.json`). The header axis is amendment 1's script axis `37°` throughout.

use crate::words::{Trig, Words, CORNERS, GROUPING_COUNT, HALF16, PLANT_A3_REGROUP, TABLE};
use crate::words_pins::{hx, WordsEngine};
use crate::words_pins_a1::{beat_script, load_table, Rows, T_MOVE};
use crate::words_pins_a2::{flat, moving_script_k1, write18, write_b, WordsEngineA2, M3};
use holon_closure::one_read::bloch;

/// Section 1's held widths and moving width scales.
pub const H3: [f64; 2] = [0.03, 0.1];
pub const S3: [f64; 2] = [0.7, 1.3];
/// The header axis of every script (amendment 1's script axis `37°`).
pub const HEADER_D: f64 = 37.0;
const PLACES3: i32 = (1 << 0) | (1 << 5) | (1 << 10);
/// The moving cases, in order: HALF16 at `p` in `{0, 5, 10, 15}`, carrier 3 `{0}`, CORNERS `{0}`.
pub const MOVE_CASES3: [(i32, i32); 6] = [(HALF16, 1), (HALF16, 1 << 5), (HALF16, 1 << 10), (HALF16, 1 << 15), (TABLE, 1), (CORNERS, 1)];

/// Stage-a3 host plants (section 4): WB-P3b amendment 1's script axes `7, 22, 37` in place of `A1 .. A3`; WB-P13 on full, the
/// moving lists one beat late; WB-P8c, the pins written into `pinswcb.json` (a stage behaviour, read by WB5 (full)).
pub const PLANT_C3B_AXES: u32 = 31;
pub const PLANT_C13_LATE: u32 = 33;
pub const PLANT_C8C_OVERWRITE: u32 = 38;

/// Section 1's axes: `A1 = (0.48, 0.6, 0.64)`, `A2 = (2/7, -3/7, 6/7)`, `A3 = (1/9, 4/9, -8/9)`.
pub fn axes3() -> [[f64; 3]; 3] {
    [[0.48, 0.6, 0.64], [2.0 / 7.0, -3.0 / 7.0, 6.0 / 7.0], [1.0 / 9.0, 4.0 / 9.0, -8.0 / 9.0]]
}
pub const AXIS_NAMES: [&str; 3] = ["A1 (0.48, 0.6, 0.64)", "A2 (2/7, -3/7, 6/7)", "A3 (1/9, 4/9, -8/9)"];

/// The matrices of "full" (platform mode).
pub struct Bmats3 {
    pub plant: u32,
    pub axes: Vec<[f64; 3]>,
    /// `(axis index, h, B)`.
    pub stationary: Vec<(usize, f64, M3)>,
    /// `(axis index, s, [BM0 (9), BM1 (9)] before beat t for t in 0 .. T)`.
    pub moving: Vec<(usize, f64, Vec<[f64; 18]>)>,
}

/// The moving list at axis `n` and scale `s`: before beat `t`, `BM0 = bloch(n, exp(-ht(t)))`, `BM1 = bloch(n, exp(-ht1(t)))`, the
/// kernel's own `ht`, `ht1`, Rust's `exp` (`late` forms them at `t - 1`, WB-P13 on full).
pub fn moving_list(n: [f64; 3], s: f64, late: bool) -> Vec<[f64; 18]> {
    let mut w = Words::new(Trig::Platform);
    w.t_n = T_MOVE;
    w.ws = s;
    let mut v = Vec::new();
    for t in 0..T_MOVE as i64 {
        w.t = if late { t - 1 } else { t };
        let (ht, ht1) = w.moving_widths();
        let mut x = [0.0; 18];
        x[..9].copy_from_slice(&flat(&bloch(n, w.exp(-ht))));
        x[9..].copy_from_slice(&flat(&bloch(n, w.exp(-ht1))));
        v.push(x);
    }
    v
}

impl Bmats3 {
    pub fn form(rows: &Rows, plant: u32) -> Bmats3 {
        let axes: Vec<[f64; 3]> = if plant == PLANT_C3B_AXES {
            [7.0, 22.0, 37.0].iter().map(|d| { let (n0, n2) = rows.axis(*d); [n0, 0.0, n2] }).collect()
        } else {
            axes3().to_vec()
        };
        let plat = Words::new(Trig::Platform);
        let mut stationary = Vec::new();
        let mut moving = Vec::new();
        for (k, n) in axes.iter().enumerate() {
            for h in H3 {
                stationary.push((k, h, bloch(*n, plat.exp(-h))));
            }
            for s in S3 {
                moving.push((k, s, moving_list(*n, s, plant == PLANT_C13_LATE)));
            }
        }
        Bmats3 { plant, axes, stationary, moving }
    }

    pub fn to_json(&self) -> String {
        let a = |x: &[f64]| x.iter().map(|y| hx(*y)).collect::<Vec<_>>().join(",");
        let axes: Vec<String> = self.axes.iter().map(|n| format!("[{}]", a(n))).collect();
        let st: Vec<String> = self.stationary.iter().map(|(k, h, b)| format!("{{\"axis\":{},\"h\":{},\"b\":[{}]}}", k, hx(*h), a(&flat(b)))).collect();
        let mv: Vec<String> = self
            .moving
            .iter()
            .map(|(k, s, l)| format!("{{\"axis\":{},\"s\":{},\"list\":[{}]}}", k, hx(*s), l.iter().map(|x| format!("[{}]", a(x))).collect::<Vec<_>>().join(",")))
            .collect();
        format!(
            "{{\"spec\":\"SPEC_WC_AMEND3 bmats\",\"plant\":{},\"axes\":[{}],\"stationary\":[{}],\"moving\":[{}]}}\n",
            self.plant,
            axes.join(","),
            st.join(","),
            mv.join(",")
        )
    }

    /// Reads `to_json`'s text back, positionally (every hex token in order; the axis indices are 0, 0, 1, 1, 2, 2).
    pub fn from_json(s: &str) -> Bmats3 {
        let pl = s.find("\"plant\":").expect("bmats3: plant") + 8;
        let plant: u32 = s[pl..].split(|c: char| !c.is_ascii_digit()).next().unwrap().parse().unwrap();
        let mut toks = s.split("\"0x").skip(1).map(|t| f64::from_bits(u64::from_str_radix(&t[..16], 16).expect("hex")));
        let mut next = || toks.next().expect("bmats3: short");
        let mut axes = Vec::new();
        for _ in 0..3 {
            axes.push([next(), next(), next()]);
        }
        let mut stationary = Vec::new();
        for k in 0..3 {
            for _ in 0..H3.len() {
                let h = next();
                let mut b = [[0.0; 3]; 3];
                for r in b.iter_mut() {
                    for x in r.iter_mut() {
                        *x = next();
                    }
                }
                stationary.push((k, h, b));
            }
        }
        let mut moving = Vec::new();
        for k in 0..3 {
            for _ in 0..S3.len() {
                let sc = next();
                let mut v = Vec::new();
                for _ in 0..T_MOVE {
                    let mut x = [0.0; 18];
                    for y in x.iter_mut() {
                        *y = next();
                    }
                    v.push(x);
                }
                moving.push((k, sc, v));
            }
        }
        Bmats3 { plant, axes, stationary, moving }
    }

    /// Every matrix as nine entries: the stationary ones, then each list's `BM0`, `BM1` before every beat.
    pub fn all9(&self) -> Vec<[f64; 9]> {
        let mut v: Vec<[f64; 9]> = self.stationary.iter().map(|(_, _, b)| flat(b)).collect();
        for (_, _, l) in self.moving.iter() {
            for x in l.iter() {
                let mut a = [0.0; 9];
                a.copy_from_slice(&x[..9]);
                v.push(a);
                a.copy_from_slice(&x[9..]);
                v.push(a);
            }
        }
        v
    }
}

/// Section 2's setup, amendment 2's call order: `wc_init`, `wc_axis` (37°), the table (carrier 3), `wc_carrier`, `wc_params`,
/// `wc_reads`, `wc_wscale` if any, `wc_kind(1)`.
pub fn setup3<E: WordsEngineA2>(w: &mut E, rows: &Rows, carrier: i32, h: f64, moving: bool, mask: i32, s: f64) {
    let (n0, n2) = rows.axis(HEADER_D);
    w.init();
    assert_eq!(w.axis(n0, n2), 1);
    if carrier == TABLE {
        load_table(w, &rows.half_g, &(0..128).collect::<Vec<i32>>());
    }
    assert_eq!(w.set_carrier(carrier), 1);
    if moving {
        assert_eq!(w.params(0.02, 0.02, 0.01, 1, T_MOVE), 1);
    } else {
        assert_eq!(w.params(0.02, h, 0.01, 0, 1), 1);
    }
    assert_eq!(w.reads(0, w.nstate() as i32, mask), 1);
    if s != 1.0 {
        assert_eq!(w.wscale(s), 1);
    }
    assert_eq!(w.kind(1), 1);
}

fn cname(c: i32) -> &'static str {
    if c == TABLE {
        "3 (half128)"
    } else if c == CORNERS {
        "CORNERS"
    } else {
        "HALF16"
    }
}

/// One held run: the stationary matrix written once, then the beat script (digested).
pub fn held_run<E: WordsEngineA2>(w: &mut E, rows: &Rows, b: &M3, carrier: i32, h: f64, mask: i32) -> (Vec<String>, Vec<String>, String) {
    setup3(w, rows, carrier, h, false, mask, 1.0);
    write_b(w, b, None);
    beat_script(w, false, false)
}
/// One moving run: the eighteen entries before each of the 256 beats; CORNERS pinned in full with its sets.
pub fn moving_run<E: WordsEngineA2>(w: &mut E, rows: &Rows, list: &[[f64; 18]], carrier: i32, mask: i32, s: f64) -> Vec<String> {
    setup3(w, rows, carrier, 0.02, true, mask, s);
    let full = carrier == CORNERS;
    moving_script_k1(w, list, full, full)
}

/// `pinswcc.json`: the matrices in full, then the held and moving sections.
pub fn pins_a3_json<E: WordsEngineA2>(new: &dyn Fn() -> E, rows: &Rows, bm: &Bmats3) -> String {
    let mut js = String::from("{\"spec\":\"SPEC_WC_AMEND3\",\"trig\":\"kernel\"");
    js += &matrices_json(bm);
    js += &held_json(new, rows, bm);
    js += &moving_json(new, rows, bm);
    js += "}\n";
    js
}
pub fn matrices_json(bm: &Bmats3) -> String {
    let t = bm.to_json();
    let body = &t[t.find("\"axes\"").unwrap()..t.len() - 2];
    format!(",\"matrices\":{{{}}}", body)
}
pub fn held_json<E: WordsEngineA2>(new: &dyn Fn() -> E, rows: &Rows, bm: &Bmats3) -> String {
    let mut parts = Vec::new();
    for (k, h, b) in bm.stationary.iter() {
        for carrier in [HALF16, TABLE] {
            for mask in [1i32, PLACES3] {
                let mut w = new();
                let (r, rets, push) = held_run(&mut w, rows, b, carrier, *h, mask);
                parts.push(format!("{{\"axis\":{},\"h\":{},\"carrier\":{},\"mask\":{},\"rows\":[{}],\"returns\":[{}],\"push\":{}}}", k, hx(*h), carrier, mask, r.join(","), rets.join(","), push));
            }
        }
    }
    format!(",\"held\":[{}]", parts.join(","))
}
pub fn moving_json<E: WordsEngineA2>(new: &dyn Fn() -> E, rows: &Rows, bm: &Bmats3) -> String {
    let mut parts = Vec::new();
    for (k, s, list) in bm.moving.iter() {
        for (carrier, mask) in MOVE_CASES3 {
            let mut w = new();
            let r = moving_run(&mut w, rows, list, carrier, mask, *s);
            parts.push(format!("{{\"axis\":{},\"s\":{},\"carrier\":{},\"mask\":{},\"rows\":[{}]}}", k, hx(*s), carrier, mask, r.join(",")));
        }
    }
    format!(",\"moving\":[{}]", parts.join(","))
}

/// WB2 (full), EXACT: (i) every matrix equals `bloch(n, e)` re-formed from the file's axis bits and widths (platform mode, the
/// kernel's `ht` schedule); (ii) every matrix but `BM1 = I` before the last beat has nine nonzero entries; (iii) in each moving
/// list `BM1` before beat `t` equals `BM0` before beat `t + 1`, and `BM1` before beat `T - 1` is `I`.
pub fn wb2_full(bm: &Bmats3) -> [(bool, String); 3] {
    let plat = Words::new(Trig::Platform);
    let mut i_bad = 0usize;
    let mut n_i = 0usize;
    for (k, h, b) in bm.stationary.iter() {
        n_i += 1;
        if flat(&bloch(bm.axes[*k], plat.exp(-h))).iter().zip(flat(b).iter()).any(|(x, y)| x.to_bits() != y.to_bits()) {
            i_bad += 1;
        }
    }
    for (k, s, l) in bm.moving.iter() {
        let want = moving_list(bm.axes[*k], *s, false);
        for (x, y) in want.iter().zip(l.iter()) {
            n_i += 2;
            i_bad += (x[..9].iter().zip(y[..9].iter()).any(|(a, b)| a.to_bits() != b.to_bits())) as usize;
            i_bad += (x[9..].iter().zip(y[9..].iter()).any(|(a, b)| a.to_bits() != b.to_bits())) as usize;
        }
    }
    let all = bm.all9();
    let ident = [1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0];
    let n_ident_end = bm.moving.iter().filter(|(_, _, l)| l[T_MOVE as usize - 1][9..] == ident).count();
    let nine = all.iter().filter(|m| m.iter().all(|x| *x != 0.0)).count();
    let ok_ii = nine == all.len() - bm.moving.len() && n_ident_end == bm.moving.len();
    let mut sched_bad = Vec::new();
    for (k, s, l) in bm.moving.iter() {
        let chain = (0..T_MOVE as usize - 1).all(|t| l[t][9..].iter().zip(l[t + 1][..9].iter()).all(|(a, b)| a.to_bits() == b.to_bits()));
        let end = l[T_MOVE as usize - 1][9..].iter().zip(ident.iter()).all(|(a, b)| a.to_bits() == b.to_bits());
        if !(chain && end) {
            sched_bad.push(format!("axis {} s {}", k, s));
        }
    }
    [
        (i_bad == 0, format!("{} of {} matrices equal bloch(n, e) re-formed from the file's axis bits, h and s (platform mode, the kernel's ht schedule); {} differ", n_i - i_bad, n_i, i_bad)),
        (ok_ii, format!("{} of {} matrices with nine nonzero entries; {} lists end with BM1 = I (bar: {} of {}, the {} BM1 = I excepted)", nine, all.len(), n_ident_end, all.len() - bm.moving.len(), all.len(), bm.moving.len())),
        (
            sched_bad.is_empty(),
            format!("{} moving lists: BM1 before beat t equals BM0 before beat t + 1 for t < T - 1, BM1 before beat T - 1 is I{}", bm.moving.len(), if sched_bad.is_empty() { String::new() } else { format!("; fails at {}", sched_bad.join(", ")) }),
        ),
    ]
}

fn count_on() {
    GROUPING_COUNT.with(|c| c.set(Some([0; 4])));
}
fn count_off() -> [u64; 4] {
    GROUPING_COUNT.with(|c| {
        let v = c.get().unwrap_or([0; 4]);
        c.set(None);
        v
    })
}
fn referee(plant: u32) -> Words {
    let mut w = Words::new(Trig::Kernel);
    w.plant = plant;
    w
}

/// WB-P3's landing on the build's referee (section 4), in kernel mode: the per-run lines of the landing taken before the freeze
/// (`a3_landing.txt`, its lines `B. held`, `B. moving A..` and the totals), formed the same way.
pub fn landing(rows: &Rows, bm: &Bmats3) -> Vec<String> {
    let mut out = Vec::new();
    let (mut held_n, mut held_d, mut mov_n, mut mov_d) = (0u64, 0u64, 0u64, 0u64);
    let (mut held_pd, mut mov_pd, mut held_runs, mut mov_runs) = (0usize, 0usize, 0usize, 0usize);
    for (k, h, b) in bm.stationary.iter() {
        for carrier in [HALF16, TABLE] {
            for mask in [1i32, PLACES3] {
                count_on();
                let mut w = referee(0);
                let c = held_run(&mut w, rows, b, carrier, *h, mask);
                let v = count_off();
                let mut wp = referee(PLANT_A3_REGROUP);
                let p = held_run(&mut wp, rows, b, carrier, *h, mask);
                let differ = c != p;
                held_n += v[0];
                held_d += v[1];
                held_runs += 1;
                held_pd += differ as usize;
                out.push(format!("B. held   {} h {} carrier {} mask {}: {} applications, {} differ; planted pins differ: {}", AXIS_NAMES[*k], h, cname(carrier), mask, v[0], v[1], differ));
            }
        }
    }
    let (mut b1_n, mut b1_d, mut b1_runs) = (0u64, 0u64, 0usize);
    for (k, s, list) in bm.moving.iter() {
        for (carrier, mask) in MOVE_CASES3 {
            count_on();
            let mut w = referee(0);
            let c = moving_run(&mut w, rows, list, carrier, mask, *s);
            let v = count_off();
            let mut wp = referee(PLANT_A3_REGROUP);
            let p = moving_run(&mut wp, rows, list, carrier, mask, *s);
            let differ = c != p;
            mov_n += v[0];
            mov_d += v[1];
            b1_n += v[2];
            b1_d += v[3];
            mov_runs += 1;
            mov_pd += differ as usize;
            out.push(format!("B. moving {} s {} carrier {} mask {}: {} applications, {} differ (on BM1: {} of {}); planted pins differ: {}", AXIS_NAMES[*k], s, cname(carrier), mask, v[0], v[1], v[3], v[2], differ));
            if carrier == CORNERS {
                let a = odd_pins(&mut referee(0), rows, list, *s);
                let b = odd_pins(&mut referee(PLANT_A3_REGROUP), rows, list, *s);
                let n = a.iter().zip(b.iter()).filter(|(x, y)| x != y).count();
                b1_runs += (n > 0) as usize;
                out.push(format!("B. moving {} s {} CORNERS b = 1 states: {} of {} pinned FLAV entries differ, planted against unplanted", AXIS_NAMES[*k], s, n, a.len()));
            }
        }
    }
    out.push(format!("B. held total: {} applications, {} differ ({:.4} %); planted pins differ in {} of {} runs", held_n, held_d, 100.0 * held_d as f64 / held_n as f64, held_pd, held_runs));
    out.push(format!("B. moving total: {} applications, {} differ ({:.4} %); planted pins differ in {} of {} runs", mov_n, mov_d, 100.0 * mov_d as f64 / mov_n as f64, mov_pd, mov_runs));
    out.push(format!(
        "B. moving on BM1 (CORNERS' b = 1 states): {} applications, {} differ ({:.4} %); runs with a b = 1 pin that differs: {} of {}",
        b1_n,
        b1_d,
        100.0 * b1_d as f64 / b1_n.max(1) as f64,
        b1_runs,
        bm.moving.len()
    ));
    out
}
/// CORNERS mask `{0}` in the moving mode: the `b = 1` states' (odd `i`) FLAV bits at the pinned beats 1, 2, 10, 100, 256.
fn odd_pins(w: &mut Words, rows: &Rows, list: &[[f64; 18]], s: f64) -> Vec<u64> {
    setup3(w, rows, CORNERS, 0.02, true, 1, s);
    let mut v = Vec::new();
    for b in 1..=T_MOVE as usize {
        write18(w, &list[b - 1]);
        WordsEngine::beat(w, 0);
        if [1usize, 2, 10, 100, 256].contains(&b) {
            for i in (1..WordsEngine::nstate(w)).step_by(2) {
                for x in WordsEngine::f(w, i) {
                    v.push(x.to_bits());
                }
            }
        }
    }
    v
}

