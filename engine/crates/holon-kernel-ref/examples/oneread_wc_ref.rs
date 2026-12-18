//! ONE-READ-1's WC host, the referee's side (`conformance/omega/one_read1/RUN_PLAN.md`, section 6; the host is
//! `engine/kernel/oneread_wc.mjs`). Three subcommands, none of which reads a stake row:
//!
//! - `rows [--out kernel/oneread_wc_rows.json]`: the bits the host writes and cannot form itself. The axes, in platform mode as
//!   each row's referee harness forms them (SPEC_WC amendment 1, section 1: the kernel never forms an axis): the record's
//!   `chi_axis()` (G1, G5); the stake's grid angles `axis(d.to_radians(), 0)` as `one_read1 share` and `upkeep` form them (G6 (e),
//!   G7, R2, section 8); the diagonal's polar form; the dry points' axes `axis_bits(d)` (SPEC_WC amendment 1's script axes). And
//!   HELD108's `sigma_cyc` orbits from `held_charge::orbits` in the table's mode order.
//! - `replay --log <path>`: every call of the host's log, replayed on WC's referee (`words.rs`, `Words`, kernel mode) in order;
//!   every return compared bit for bit. Exit 1 if any differs.
//! - `rates --cols <path>`: the beat map's slowest rate per NODES45 state through the text-pinned `slowest_rate`
//!   (`words_nodes.rs`, SPEC_WC amendment 1, section 2) and the origin's `K = 2 |n^T D n| / (n . n)` in double-double
//!   (ONE-READ-1 amendment 2, section 1), from the kernel's columns. Pure arithmetic on the host's bits.
//! - `bmats --n0 x --n2 x (--h x | --moving T --s x)`: the matrices WC's kind 1 reads (SPEC_WC amendment 2, section 1), formed
//!   as `words_pins_a2::Bmats::form` forms them in kernel mode; the host writes them through `wc_bmat` and never forms one.
#![allow(clippy::needless_range_loop)]
#[path = "words_nodes.rs"]
mod words_nodes;

use holon_closure::held_charge::{held_list, orbits, sigma_cyc, Plant};
use holon_closure::held_reads::{chi_axis, M3};
use holon_kernel_ref::words::{axis_bits, Trig, Words};

fn arg(args: &[String], name: &str) -> Option<String> {
    args.iter().position(|a| a == name).map(|k| args[k + 1].clone())
}
fn hx(x: f64) -> String {
    format!("0x{:016x}", x.to_bits())
}
fn fx(s: &str) -> f64 {
    f64::from_bits(u64::from_str_radix(s.trim_start_matches("0x"), 16).expect("hex f64"))
}

/// `one_read1.rs`'s `axis(chi, phi)` at `phi = 0`, the form its `share` and `upkeep` harnesses use for the grid's angles.
fn axis_grid(d: f64) -> (f64, f64) {
    let chi = d.to_radians();
    let phi = 0.0f64;
    (chi.sin() * phi.cos(), chi.cos())
}

fn rows(out: &str) {
    let mut ax: Vec<String> = Vec::new();
    let mut put = |label: &str, role: &str, n0: f64, n2: f64| {
        ax.push(format!("{{\"label\":\"{}\",\"role\":\"{}\",\"n0\":\"{}\",\"n2\":\"{}\"}}", label, role, hx(n0), hx(n2)));
    };
    let r = chi_axis();
    put("record", "staked: G1, G5 (held_reads::chi_axis, the record's axis)", r[0], r[2]);
    for d in [0.0, 15.0, 30.0, 45.0, 60.0, 75.0, 90.0] {
        let (n0, n2) = axis_grid(d);
        put(&format!("grid{}", d), "staked: the grid (one_read1 axis(d.to_radians(), 0))", n0, n2);
    }
    // the diagonal (1,1,1)/sqrt 3 in its polar form (A2: the result depends on the axis through chi only): n2 its z bits,
    // n0 the norm of its x, y bits
    // ONE-READ-1 amendment 5, item 2: n2 = diag()[2]; n0 = sqrt(d0 d0 + d1 d1) from diag()'s own bits (platform mode)
    let dg = holon_closure::moving_read::diag();
    put("diag", "staked: G6 (e), the diagonal, polar form (amendment 5, item 2)", (dg[0] * dg[0] + dg[1] * dg[1]).sqrt(), dg[2]);
    for d in [22.0, 37.0, 67.0] {
        let (n0, n2) = axis_bits(d);
        put(&format!("dry{}", d), "dry: SPEC_WC amendment 1's script axis (axis_bits)", n0, n2);
    }
    let list = held_list(32, Plant::None, 4);
    let orbs = orbits(&list, sigma_cyc);
    let ob: Vec<String> = orbs
        .iter()
        .map(|o| format!("{{\"members\":[{}],\"open\":{}}}", o.members.iter().map(|m| m.to_string()).collect::<Vec<_>>().join(","), o.open))
        .collect();
    let kd = list.iter().flat_map(|h| h.k.to_vec()).collect::<Vec<f64>>();
    let mut hsh: u64 = 0xcbf29ce484222325;
    for v in kd {
        for b in v.to_bits().to_le_bytes() {
            hsh ^= b as u64;
            hsh = hsh.wrapping_mul(0x100000001b3);
        }
    }
    let s = format!(
        "{{\"spec\":\"ONE-READ-1 WC host rows\",\"held108_k_digest\":\"0x{:016x}\",\"axes\":[{}],\"held_orbits\":[{}]}}\n",
        hsh,
        ax.join(","),
        ob.join(",")
    );
    std::fs::write(out, s).expect("write rows");
    println!("rows: {} axes, {} HELD108 orbits ({} modes; k digest 0x{:016x}) -> {}", ax.len(), orbs.len(), list.len(), hsh, out);
}

/// One logged call: `name arg ... = ret`; f64 arguments and returns as `0x` hex bits, i32 as decimal, `-` for no return.
fn replay(path: &str) -> bool {
    let text = std::fs::read_to_string(path).expect("read the log");
    let mut w = Words::new(Trig::Kernel);
    let (mut n, mut bad) = (0usize, 0usize);
    let mut first: Vec<String> = Vec::new();
    for line in text.lines() {
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        let (lhs, want) = line.split_once(" = ").expect("a log line has ' = '");
        let mut it = lhs.split(' ');
        let name = it.next().unwrap();
        let a: Vec<&str> = it.collect();
        let i = |k: usize| -> i32 { a[k].parse().expect("i32") };
        let f = |k: usize| -> f64 { fx(a[k]) };
        let got: String = match name {
            "wc_init" => { w.init(); "-".into() }
            "wc_axis" => w.axis(f(0), f(1)).to_string(),
            "wc_table" => w.table(i(0), i(1)).to_string(),
            "wc_gtab" => w.gtab_set(i(0), i(1), f(2)).to_string(),
            "wc_mode" => w.mode_set(i(0), i(1)).to_string(),
            "wc_fset" => w.fset(i(0), f(1), f(2), f(3)).to_string(),
            "wc_flav" => hx(w.flav(i(0), i(1))),
            "wc_wscale" => w.wscale(f(0)).to_string(),
            "wc_carrier" => w.set_carrier(i(0)).to_string(),
            "wc_params" => w.params(f(0), f(1), f(2), i(3), i(4)).to_string(),
            "wc_reads" => w.reads(i(0), i(1), i(2)).to_string(),
            "wc_beat" => hx(w.beat(i(0))),
            "wc_rho" => hx(w.rho(i(0) as usize, i(1) as usize)),
            "wc_rent" => hx(w.rent_sum(i(0) as usize, i(1) as usize)),
            "wc_rent_set" => hx(w.rent_set(i(0))),
            "wc_rho_set" => hx(w.rho_set(i(0))),
            "wc_push" => { w.push(f(0)); "-".into() }
            "wc_save" => { w.save(); "-".into() }
            "wc_load" => { w.load(); "-".into() }
            "wc_refusals" => w.refusals.to_string(),
            "wc_kind" => w.kind(i(0)).to_string(),
            "wc_bmat" => w.bmat(i(0), i(1), f(2)).to_string(),
            _ => panic!("unknown call {}", name),
        };
        n += 1;
        if got != want {
            bad += 1;
            if first.len() < 5 {
                first.push(format!("call {}: {} -> kernel {}, referee {}", n, lhs, want, got));
            }
        }
    }
    println!("replay {}: {} calls on Words (kernel mode); {} returns differ in any bit", path, n, bad);
    for l in &first {
        println!("  {}", l);
    }
    bad == 0
}

type Dd = (f64, f64);
fn dd_two_sum(a: f64, b: f64) -> Dd {
    let s = a + b;
    let bb = s - a;
    (s, (a - (s - bb)) + (b - bb))
}
fn dd_add(a: Dd, b: Dd) -> Dd {
    let (s, e) = dd_two_sum(a.0, b.0);
    let e = e + a.1 + b.1;
    let hi = s + e;
    (hi, e - (hi - s))
}
fn dd_mul(a: Dd, b: Dd) -> Dd {
    let p = a.0 * b.0;
    let e = a.0.mul_add(b.0, -p) + a.0 * b.1 + a.1 * b.0;
    let hi = p + e;
    (hi, e - (hi - p))
}

/// The cols file: `{"n0":"0x..","n2":"0x..","cols":[["0x..", 9 entries], ... one per state]}` with `cols[i][3 j + q]` (column `j`,
/// component `q`), as `gatewca_ref`'s `node_columns` reads them.
fn rates(path: &str) {
    let s = std::fs::read_to_string(path).expect("read cols");
    let grab = |key: &str| -> String {
        let a = s.find(&format!("\"{}\":\"", key)).expect("key") + key.len() + 4;
        s[a..a + s[a..].find('"').unwrap()].to_string()
    };
    let (n0, n2) = (fx(&grab("n0")), fx(&grab("n2")));
    let body = &s[s.find("\"cols\":").unwrap()..];
    let hexes: Vec<f64> = body.split('"').filter(|t| t.starts_with("0x")).map(fx).collect();
    assert!(hexes.len() % 9 == 0, "cols: 9 entries a state");
    let n = [n0, 0.0, n2];
    let mut out = Vec::new();
    let mut k0 = 0.0;
    for (st, c) in hexes.chunks(9).enumerate() {
        let mut d: M3 = [[0.0; 3]; 3];
        for j in 0..3 {
            for q in 0..3 {
                d[q][j] = c[3 * j + q];
            }
            d[j][j] -= 1.0;
        }
        out.push(hx(words_nodes::rate(&d)));
        if st == 0 {
            let mut rq: Dd = (0.0, 0.0);
            for i in 0..3 {
                for j in 0..3 {
                    rq = dd_add(rq, dd_mul(dd_mul((n[i], 0.0), (n[j], 0.0)), (d[i][j], 0.0)));
                }
            }
            let nn = dd_add(dd_mul((n0, 0.0), (n0, 0.0)), dd_mul((n2, 0.0), (n2, 0.0)));
            k0 = 2.0 * ((rq.0 + rq.1) / (nn.0 + nn.1)).abs();
        }
    }
    println!("{{\"rates\":[{}],\"k0\":\"{}\"}}", out.iter().map(|x| format!("\"{}\"", x)).collect::<Vec<_>>().join(","), hx(k0));
}

/// HELD-CHARGE-1's shares with the width scaled by `s` on `share_modes`'s ladders (`one_read1.rs`'s `share_scaled`, term for term):
/// `F_k(p)` at places 1 to 14 for every held mode.
fn shares(ks: &[[f64; 3]], n: [f64; 3], s: f64) -> Vec<Vec<f64>> {
    use holon_closure::held_charge::{p_modes_scaled, Ladder};
    use holon_closure::held_reads::{richardson, NO_DRIVE};
    let places: Vec<f64> = (1..=14).map(|p| p as f64).collect();
    let lad = Ladder::staked();
    let mut ts: Vec<usize> = lad.t1.iter().chain(lad.t2.iter()).cloned().collect();
    ts.sort();
    ts.dedup();
    let mut all = vec![0.0];
    all.extend_from_slice(&places);
    all.push(15.0);
    let tabs: Vec<Vec<Vec<f64>>> = ts
        .iter()
        .map(|&t| {
            let p = p_modes_scaled(ks, &all, t, NO_DRIVE, n, s, 4);
            p.iter().map(|row| (1..all.len()).map(|i| t as f64 * (row[i] - row[0])).collect()).collect()
        })
        .collect();
    let at = |t: usize| ts.iter().position(|x| *x == t).unwrap();
    let np = places.len();
    let comb = |tl: &[usize], m: usize, pi: usize| -> f64 { richardson(&tl.iter().map(|&t| tabs[at(t)][m][pi]).collect::<Vec<f64>>()) };
    (0..ks.len()).map(|m| { let d15 = comb(&lad.t2, m, np); (0..np).map(|pi| comb(&lad.t2, m, pi) / d15).collect() }).collect()
}

/// ONE-READ-1 amendment 5, item 2: printed beside G6 (e), not a row. The referee's largest |F_full - F_polar| over HELD108 and places
/// 1 to 14, between the full axis and its polar form (`--full a,b,c`, decimal; the polar form is `(sqrt(a a + b b), 0, c)` from its
/// bits). `--diag` takes `moving_read::diag()` as the full axis. ONE-READ-1's staked G6 (e) point (the diagonal at s = 1) is refused
/// without --staked.
fn diagshare(args: &[String]) {
    let s: f64 = arg(args, "--s").expect("--s").parse().unwrap();
    let full: [f64; 3] = if args.iter().any(|a| a == "--diag") {
        if s == 1.0 && !args.iter().any(|a| a == "--staked") {
            eprintln!("oneread_wc_ref diagshare: the diagonal at s = 1 is G6 (e)'s staked point; refused without --staked");
            std::process::exit(3);
        }
        holon_closure::moving_read::diag()
    } else {
        let v: Vec<f64> = arg(args, "--full").expect("--full or --diag").split(',').map(|x| x.parse().unwrap()).collect();
        [v[0], v[1], v[2]]
    };
    let polar = [(full[0] * full[0] + full[1] * full[1]).sqrt(), 0.0, full[2]];
    let ks: Vec<[f64; 3]> = held_list(32, Plant::None, 4).iter().map(|h| h.k).collect();
    let (a, b) = (shares(&ks, full, s), shares(&ks, polar, s));
    let mut worst = 0.0f64;
    for m in 0..ks.len() {
        for pi in 0..14 {
            worst = worst.max((a[m][pi] - b[m][pi]).abs());
        }
    }
    println!("{{\"full\":[\"{}\",\"{}\",\"{}\"],\"polar\":[\"{}\",\"{}\"],\"s\":{},\"modes\":{},\"largest\":\"{}\",\"largest_dec\":{:e}}}",
        hx(full[0]), hx(full[1]), hx(full[2]), hx(polar[0]), hx(polar[2]), s, ks.len(), hx(worst), worst);
}

/// WC amendment 2, section 1: the matrices kind 1 reads, `one_read::bloch(n, e)` with `n = (n0, +0.0, n2)` from the host's axis
/// bits and `e` the kernel's `exp` (`Words`, kernel mode) as the kernel forms the width, the path of `words_pins_a2::Bmats::form`.
/// Stationary (`--h x`): `{"bm0": [9]}`, `e = exp(-h)`. Moving (`--moving T --s x`): `{"moving": [[18] per beat t in 0 .. T]}`,
/// `BM0 = bloch(n, exp(-ht(t)))`, `BM1 = bloch(n, exp(-ht1(t)))`, the widths after the scale (`Words::moving_widths`).
fn bmats(args: &[String]) {
    let n0 = fx(&arg(args, "--n0").expect("--n0"));
    let n2 = fx(&arg(args, "--n2").expect("--n2"));
    let n = [n0, 0.0, n2];
    let flat = |b: M3| b.iter().flat_map(|r| r.iter().map(|x| format!("\"{}\"", hx(*x)))).collect::<Vec<_>>().join(",");
    let mut w = Words::new(Trig::Kernel);
    if let Some(h) = arg(args, "--h") {
        let e = w.exp(-fx(&h));
        println!("{{\"bm0\":[{}]}}", flat(holon_closure::one_read::bloch(n, e)));
        return;
    }
    let t_n: i32 = arg(args, "--moving").expect("--h or --moving").parse().expect("T");
    w.t_n = t_n;
    w.ws = fx(&arg(args, "--s").expect("--s"));
    let mut v = Vec::new();
    for t in 0..t_n as i64 {
        w.t = t;
        let (ht, ht1) = w.moving_widths();
        let (b0, b1) = (holon_closure::one_read::bloch(n, w.exp(-ht)), holon_closure::one_read::bloch(n, w.exp(-ht1)));
        v.push(format!("[{},{}]", flat(b0), flat(b1)));
    }
    println!("{{\"moving\":[{}]}}", v.join(","));
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    match args.get(1).map(|s| s.as_str()) {
        Some("rows") => rows(&arg(&args, "--out").unwrap_or_else(|| format!("{}/../../kernel/oneread_wc_rows.json", env!("CARGO_MANIFEST_DIR")))),
        Some("replay") => {
            if !replay(&arg(&args, "--log").expect("--log")) {
                std::process::exit(1);
            }
        }
        Some("diagshare") => diagshare(&args),
        Some("rates") => rates(&arg(&args, "--cols").expect("--cols")),
        Some("bmats") => bmats(&args),
        _ => {
            eprintln!("usage: oneread_wc_ref rows [--out p] | replay --log p | rates --cols p | bmats --n0 x --n2 x (--h x | --moving T --s x)");
            std::process::exit(2);
        }
    }
}
