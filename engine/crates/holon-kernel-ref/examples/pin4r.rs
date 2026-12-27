//! `kernel/pins4r.json` (`engine/kernel/briefs/PULLS.md`, brief 32, B10; `kernel/PINS4R_SHAPE.md`): the scripts of
//! what pulls an arm, the record of numbers they lay, and what the referee answers.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin4r              # writes kernel/pins4r.json
//! cargo run --release -p holon-kernel-ref --example pin4r -- --print   # every script, and nothing written
//! ```
//!
//! The rows are S4d's 120 pairs with their own solves by CCSD(T) and S5u's two maps, all in the tree. The numbers are
//! `src_s4r/9n_pulls4.wat`'s where it stands. Where it does not, they are one least square a kind on those rows
//! ([`rough`]).
//! `tests/kernel4r_ref.rs` takes this file as a module. It refuses to run without `--release`.

use holon_kernel_ref::arms4::{self, Arms};
use holon_kernel_ref::nucleus3::fnv_bytes;
use holon_kernel_ref::water5::fit5u::Lines;
use holon_kernel_ref::water5::form5::{self, Form, OWN, PULLS, ROW};
use holon_kernel_ref::water5::pull4::{self, Pulls, AT_FNV, HEAD, RECORD};
use holon_kernel_ref::water5x::parse_map_wat;
use std::collections::HashMap;
use std::time::Instant;

pub const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");
pub const KJ: f64 = form5::KJ;
/// Second order's rest at the limit of `NEXT.md` less its rest by `ARMS.md`'s rule, from S4h's 39 solves, and the
/// rigid water's charge, as `s4r_runs/rows4r.json` has them.
pub const REST: [f64; 3] = [-0.00477336271711537, -0.00477336271711537, 0.005706959870797279];
pub const CHARGE: f64 = 0.5835823079676306;
/// The field of S4d's solves of a lone water in one.
pub const FIELD: f64 = 1.0 / 256.0;
/// The kinds that the script `formed` forms whole, and its rows.
pub const FORMED: [usize; 11] = [4, 9, 11, 14, 16, 17, 18, 19, 20, 21, OWN];
pub const ROWS2: usize = 240;
pub const ROWS3: usize = 300;

// ------------------------------------------------------------------------------------------- what the tree holds

fn read(path: &str) -> String {
    std::fs::read_to_string(format!("{KERNEL}/{path}")).unwrap_or_else(|e| panic!("read {path}: {e}"))
}
fn unhex(s: &str) -> f64 {
    f64::from_bits(u64::from_str_radix(s.trim().trim_matches('"').trim_start_matches("0x"), 16).expect("bits"))
}
/// The text of a value in one line of JSON, from its key to the comma or the bracket that ends it.
fn value<'a>(line: &'a str, key: &str) -> &'a str {
    let from = line.find(&format!("\"{key}\":")).unwrap_or_else(|| panic!("no {key}")) + key.len() + 3;
    let rest = line[from..].trim_start();
    let end = match rest.as_bytes()[0] {
        b'[' => {
            let mut deep = 0;
            rest.find(|c| {
                deep += (c == '[') as i32 - (c == ']') as i32;
                deep == 0
            })
            .map(|i| i + 1)
        }
        _ => rest.find([',', '}']),
    };
    rest[..end.expect("an end")].trim_matches('"')
}

/// The solves of S4d by their part, body and place: a solve's levels, the field, second order and on.
fn solves(prefix: &str) -> HashMap<(String, usize, String), Vec<f64>> {
    let mut names: Vec<_> = std::fs::read_dir(format!("{KERNEL}/s4d_runs"))
        .expect("s4d_runs")
        .map(|f| f.expect("a file").file_name().into_string().expect("a name"))
        .filter(|n| n.starts_with(prefix) && n.ends_with(".jsonl"))
        .collect();
    names.sort();
    let mut o = HashMap::new();
    for n in names {
        for l in read(&format!("s4d_runs/{n}")).lines().filter(|l| l.contains("\"why\":0")) {
            let part = value(l, "part").to_string();
            let levels = value(l, "level").split(']').next().expect("a row").trim_start_matches('[');
            let key = (part, value(l, "i").parse().expect("a body"), value(l, "place").to_string());
            o.insert(key, levels.split(',').map(unhex).collect());
        }
    }
    o
}

/// The lone water of `arms4.rs` on S4d's solves as `run4d.mjs` lays them, the 196 places of its surface at the limit
/// of their space, and its solves in a field by CCSD(T): axis, sign, move.
pub fn lone() -> (Arms, [[[f64; 7]; 2]; 3]) {
    let e = solves("lone_");
    let at = |part: &str, place: String| e[&(part.to_string(), 0, place)][3];
    let limit = |place: String| {
        let v = &e[&("lone".to_string(), 0, place.clone())];
        let w = &e[&("wide".to_string(), 0, place)];
        ((v[3] - v[1]) + w[1]) + ((8.0 / 19.0) * ((w[1] - w[0]) - (v[1] - v[0])))
    };
    let mut a = Arms::new();
    let arm: Vec<f64> = {
        let text = read("s4d_runs/lone_1of1.jsonl");
        value(text.lines().next().expect("a line"), "arm").trim_matches(['[', ']']).split(',').map(unhex).collect()
    };
    assert_eq!(a.init(arm[0], arm[1]), 1);
    for kind in 0..3 {
        for i in 0..arms4::LISTS[kind] {
            let place = format!("{kind}.{i}");
            let v = if kind == 2 && i < 196 { limit(place) } else { at("lone", place) };
            assert_eq!(a.put(kind as i32, i as i32, v), 1);
        }
        if kind < 2 {
            for k in 0..=kind as i32 {
                if kind == 1 {
                    assert_eq!(a.curve(k), 1);
                }
            }
        }
    }
    assert_eq!(a.lone(), 1);
    let field = std::array::from_fn(|x| {
        [-1, 1].map(|s| std::array::from_fn(|n| at("field", format!("{x}.{s}.{n}"))))
    });
    (a, field)
}

/// A pair of S4d: its coordinates, its thirteen energies, and `e` of both waters (part 2 of `pull4.rs`).
#[derive(Clone, Debug)]
pub struct Pair {
    pub x: [f64; 18],
    pub all: [f64; 13],
    pub e: [[f64; 6]; 2],
}

pub fn pairs(a: &Arms) -> Vec<Pair> {
    let e = solves("pairs_");
    let text = read("s4d_runs/places4d.json");
    let text = &text[text.find("\"pairs\"").expect("pairs")..text.find("\"thirds\"").expect("thirds")];
    let own = |k: usize| a.m[(arms4::EN + arms4::STARTS[2]) + 196 + k];
    text.split("\"src\"")
        .skip(1)
        .zip(text.split("\"i\":").skip(1))
        .map(|(p, i)| {
            let i: usize = i.split(',').next().expect("a number").trim().parse().expect("a pair");
            let p = format!("{{\"src\"{p}");
            let list = |key: &str| value(&p, key).trim_matches(['[', ']']).split(',').map(str::to_string);
            let x: Vec<f64> = list("c").map(|v| v.trim().parse().expect("a place")).collect();
            let rest: Vec<f64> = list("e").map(|v| unhex(&v)).collect();
            let all: [f64; 13] =
                std::array::from_fn(|k| if k == 0 { rest[2] } else { e[&("pairs".into(), i, k.to_string())][3] });
            let gain = |w: usize, k: usize| {
                let lone = own([1, 2, 1, 2, 3, 4][k]) - own(0);
                (all[(1 + (6 * w)) + k] - all[0]) - lone
            };
            let e = std::array::from_fn(|w| std::array::from_fn(|k| gain(w, k)));
            Pair { x: x.try_into().expect("18"), all, e }
        })
        .collect()
}

/// The two waters of 18 coordinates exchanged.
pub fn exchanged(x: &[f64]) -> Vec<f64> {
    [&x[9..18], &x[0..9]].concat()
}

/// The rows of the stream 4: a pair makes two, ten units after one another.
pub fn stream(p: &[Pair], n: usize) -> Vec<u8> {
    let mut o = vec![0u8; ROW * n];
    for i in 0..n {
        let (b, r) = (i / 20, i % 20);
        let (p, w) = (&p[(10 * b) + (r % 10)], r / 10);
        let x = if w == 0 { p.x.to_vec() } else { exchanged(&p.x) };
        for (k, v) in x.iter().chain(&p.e[w]).enumerate() {
            o[(ROW * i) + (8 * k)..][..8].copy_from_slice(&v.to_le_bytes());
        }
    }
    o
}

/// S5u's two maps, `$YMAP5` and `$ZMAP5`.
pub struct Maps {
    pub two: Vec<u8>,
    pub three: Vec<u8>,
}

/// What the scripts stand on.
pub struct Laid {
    pub arms: Arms,
    pub field: [[[f64; 7]; 2]; 3],
    pub pairs: Vec<Pair>,
    pub maps: Maps,
    pub numbers: Vec<u8>,
    pub own: bool,
}

fn word(b: &[u8], k: usize) -> f64 {
    f64::from_le_bytes(b[8 * k..][..8].try_into().expect("eight bytes"))
}

/// The room of the head, 648 words (part 11): S4d's states about the moved rest, the held water by the calls.
pub fn head(map: &[u8], a: &Arms, field: &[[[f64; 7]; 2]; 3], rest: [f64; 3]) -> (Vec<u8>, [f64; 8]) {
    let lay = |held: [f64; 4], rigid: [f64; 4]| {
        let mut b = map[..128].to_vec();
        let mut put = |x: f64| b.extend(x.to_le_bytes());
        (0..10).for_each(|k| put(a.m[arms4::LN + k]));
        put(a.m[arms4::CV + 10]);
        put(a.m[arms4::CV + 128 + 10]);
        rest.iter().for_each(|&x| put(x));
        (0..2).for_each(|_| put(1.0));
        held.iter().chain(&rigid).for_each(|&x| put(x));
        (41..48).for_each(|_| put(0.0));
        (0..600).for_each(|k| put(a.m[arms4::XK + k]));
        b
    };
    let bare = a.m[(arms4::EN + arms4::STARTS[2]) + 196];
    let ff = FIELD * FIELD;
    let bend: [f64; 3] = std::array::from_fn(|x| -((field[x][0][0] + field[x][1][0]) - (2.0 * bare)) / ff);
    let rigid = [CHARGE, bend[0], bend[1], bend[2]];
    let mut b = lay(rigid, rigid);
    b.resize(RECORD, 0);
    let p = Pulls::read(&b);
    let mu: [f64; 7] = std::array::from_fn(|n| (field[2][0][n] - field[2][1][n]) / (2.0 * FIELD));
    let dipole = p.held([mu[0], mu[1], mu[2], mu[5], mu[6]]);
    let mut held = [(CHARGE * dipole) / mu[0], 0.0, 0.0, 0.0];
    for x in 0..3 {
        let [m, q] = [0, 1].map(|s| p.answer(&pull4::pulled(&b, moves(a, &field[x][s]))).expect("a level").0);
        held[1 + x] = bend[x] - ((m + q) / ff);
    }
    (lay(held, rigid), [held[0], held[1], held[2], held[3], rigid[0], rigid[1], rigid[2], rigid[3]])
}

/// What a lone water in a field gains at its six moves past its own.
pub fn moves(a: &Arms, e: &[f64; 7]) -> [f64; 6] {
    let own = |k: usize| a.m[(arms4::EN + arms4::STARTS[2]) + 196 + k];
    std::array::from_fn(|k| (e[1 + k] - e[0]) - (own([1, 2, 1, 2, 3, 4][k]) - own(0)))
}

/// Every kind by one least square on the pins' rows, each row of one weight, the ridge 1e-3 times the rows.
fn rough(head: &[u8], rows: &[u8], thirds: &[u8]) -> Vec<u8> {
    let mut rec = head.to_vec();
    rec.resize(RECORD, 0);
    rec[..4].fill(0);
    let l = Lines::read(&rec);
    let line = |b: &[u8], i: usize, n: usize| -> Vec<f64> { (0..n).map(|k| word(&b[ROW * i..], k)).collect() };
    let two: Vec<([Vec<f64>; 2], [f64; 6])> = (0..ROWS2)
        .map(|i| {
            let v = line(rows, i, 24);
            let mut z = pull4::blank();
            pull4::columns(&l, &v[..18], &mut z);
            (z, std::array::from_fn(|t| pull4::target(&rec, std::array::from_fn(|k| v[18 + k]), t)))
        })
        .collect();
    for kind in (PULLS..PULLS + 18).chain([OWN]) {
        let w = form5::nums(kind);
        let mut block = Vec::new();
        let n = if kind == OWN {
            for i in 0..ROWS3 {
                let mut z = vec![0.0; w];
                form5::triple(&l, &line(thirds, i, 27), &mut z);
                block.extend(z);
                block.push(word(&thirds[ROW * i..], 27));
            }
            ROWS3
        } else {
            let (p, t) = ((kind - PULLS) / 6, (kind - PULLS) % 6);
            for (z, y) in &two {
                block.extend(&z[t / 4][..w]);
                // the parts are a whole, a tenth of it and a twentieth
                block.push(y[t] * [1.0, 0.1, 0.05][p]);
            }
            ROWS2
        };
        let s: Vec<f64> = (0..w)
            .map(|j| block.iter().skip(j).step_by(w + 1).fold(0.0f64, |s, z| s + (z * z)))
            .map(|d| if d == 0.0 { 1.0 } else { 1.0 / (d / (n as f64)).sqrt() })
            .collect();
        for z in block.chunks_exact_mut(w + 1) {
            z.iter_mut().zip(&s).for_each(|(z, s)| *z = *z * s);
        }
        let (mut a, mut g) = (vec![0.0; w * w], vec![0.0; w]);
        form5::join(w, &block, &mut a, &mut g);
        let x = form5::solve(w, &a, &g, 1e-3 * (n as f64)).expect("a factor");
        let x: Vec<f64> = x.iter().zip(&s).map(|(x, s)| x * s).collect();
        pull4::lay(&mut rec, kind, &x);
    }
    rec
}

impl Laid {
    pub fn read() -> Laid {
        let (arms, field) = lone();
        let pairs = pairs(&arms);
        let map = |f: &str| parse_map_wat(&read(&format!("src_s5u/{f}")));
        let maps = Maps { two: map("9r_map5u.wat"), three: map("9u_map5u.wat") };
        let own = std::fs::read_to_string(format!("{KERNEL}/src_s4r/9n_pulls4.wat")).map(|t| parse_map_wat(&t));
        let (numbers, own) = match own {
            Ok(b) if b.len() == RECORD => (b, true),
            _ => {
                let (h, _) = head(&maps.three, &arms, &field, REST);
                (rough(&h, &stream(&pairs, ROWS2), &form5::pinned(form5::THIRDS, ROWS3, &maps.three)), false)
            }
        };
        Laid { arms, field, pairs, maps, numbers, own }
    }
    /// The rows of a stream.
    pub fn rows(&self, kind: usize, n: usize) -> Vec<u8> {
        match kind {
            PULLS => stream(&self.pairs, n),
            OWN => form5::pinned(form5::THIRDS, n, &self.maps.three),
            _ => form5::pinned(form5::PAIRS, n, &self.maps.two),
        }
    }
}

// ------------------------------------------------------------------------------------------- the scripts

pub fn bits(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}
fn list(v: &[f64]) -> String {
    format!("[{}]", v.iter().map(|&x| bits(x)).collect::<Vec<_>>().join(", "))
}
/// The digest of `r_columns` (the shape's).
pub fn digest(z: &[Vec<f64>; 2]) -> u64 {
    let b: Vec<u8> = z.iter().flatten().flat_map(|x| x.to_le_bytes()).collect();
    fnv_bytes(&b)
}

/// A script: the referee, and the steps as they are said.
pub struct Script<'a> {
    at: &'a Laid,
    pub f: Form,
    pub steps: Vec<String>,
}

impl Script<'_> {
    fn new(at: &Laid) -> Script<'_> {
        Script { at, f: Form::new([0.0; 6]), steps: Vec::new() }
    }
    fn say(&mut self, name: &str, args: String, answer: String) {
        self.steps.push(format!("[\"{name}\", [{args}], {answer}]"));
    }
    fn act(&mut self, name: &str, args: String) {
        self.say(name, args, "null".into());
    }
    fn numbers(&mut self) {
        self.f.pulls = self.at.numbers.clone();
        self.act("@numbers", String::new());
    }
    fn number(&mut self, i: usize, x: f64) {
        self.f.pulls[8 * i..][..8].copy_from_slice(&x.to_le_bytes());
        self.act("@number", format!("{i}, {}", bits(x)));
    }
    fn room(&mut self, kind: usize, n: usize) {
        let b = self.at.rows(kind, n);
        self.f.room[..b.len()].copy_from_slice(&b);
        self.act("@room", format!("{kind}, {n}"));
    }
    fn head(&mut self) {
        self.f.room[..8 * HEAD].copy_from_slice(&self.at.numbers[..8 * HEAD]);
        self.act("@head", String::new());
    }
    fn put(&mut self, at: usize, v: &[f64]) {
        for (k, x) in v.iter().enumerate() {
            self.f.room[at + (8 * k)..][..8].copy_from_slice(&x.to_le_bytes());
        }
        self.act("@put", format!("{at}, {}", list(v)));
    }
    fn flag(&mut self, at: usize, x: i32) {
        self.f.room[at..][..4].copy_from_slice(&x.to_le_bytes());
        self.act("@flag", format!("{at}, {x}"));
    }
    fn said(&mut self, k: usize, n: usize) {
        let v: Vec<f64> = (0..n).map(|i| word(&self.f.room[ROW * i..], k)).collect();
        self.say("@read", format!("{k}, {n}"), list(&v));
    }
    /// A call of whole numbers, by its name.
    fn call(&mut self, name: &str, x: &[i32]) -> f64 {
        let f = &mut self.f;
        let args = x.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(", ");
        let whole = match name {
            "s_head" => f.s_head(),
            "s_open" => f.s_open(x[0], x[1]),
            "s_sum" => f.s_sum(x[0]),
            "s_close" => f.s_close(),
            "s_read" => f.s_read(x[0]),
            "s_form" => f.s_form(),
            "s_reason" => f.why,
            "r_head" => f.r_head(),
            "r_words" => f.r_words(x[0]),
            "r_own" => f.r_own(x[0]),
            "r_moved" => f.r_moved(x[0]),
            "r_columns" => {
                let d = f.r_columns(x[0], x[1], x[2]).map_or("0".into(), |z| format!("\"0x{:016x}\"", digest(&z)));
                self.say(name, args, d);
                return 0.0;
            }
            _ => {
                let v = match name {
                    "r_share" => f.r_share(x[0], x[1]),
                    "r_pull" => f.r_pull(x[0], x[1], x[2]),
                    "r_said" => f.r_said(x[0]),
                    "r_third" => f.r_third(x[0]),
                    "r_number" => f.r_number(x[0]),
                    "s_left" => f.s_left(x[0]),
                    _ => panic!("no call {name}"),
                };
                self.say(name, args, bits(v));
                return v;
            }
        };
        self.say(name, args, whole.to_string());
        whole as f64
    }
    fn hash(&mut self) {
        let h = self.f.r_hash();
        self.say("r_hash", String::new(), format!("\"0x{h:016x}\""));
    }
    fn answer(&mut self, v: [f64; 6]) -> f64 {
        let a = self.f.r_answer(v);
        self.say("r_answer", list(&v).trim_matches(['[', ']']).into(), bits(a));
        a
    }
    fn held(&mut self, v: [f64; 5]) -> f64 {
        let a = self.f.r_held(v);
        self.say("r_held", list(&v).trim_matches(['[', ']']).into(), bits(a));
        a
    }
    /// A call that is refused, or not, and its code.
    fn asked(&mut self, name: &str, x: &[i32]) {
        self.call(name, x);
        self.call("s_reason", &[]);
    }
    fn json(&self, more: &str) -> String {
        format!("{{\"steps\": [{}], \"refused\": {}{more}}}", self.steps.join(",\n  "), self.f.refused)
    }
}

/// The pull of six energies, as `r_answer` takes it.
fn flat(p: &pull4::Pull) -> [f64; 6] {
    [p.g[0], p.g[1], p.g[2], p.c[0], p.c[1], p.c[2]]
}

/// The scripts by name, and their JSON.
pub fn scripts(at: &Laid) -> Vec<(&'static str, String)> {
    let mut out = Vec::new();
    // a row's oxygen of the second water moved `by` along `x`, with its hydrogens
    let away = |s: &mut Script, i: usize, w: usize, by: f64| {
        let v: Vec<f64> = (0..9)
            .map(|k| word(&s.f.room[ROW * i..], (9 * w) + k) + if k % 3 == 0 { by } else { 0.0 })
            .collect();
        s.put((ROW * i) + (72 * w), &v);
    };

    let mut s = Script::new(at);
    s.numbers();
    s.room(PULLS, 40);
    for i in [0, 3, 6, 9, 10, 13, 16, 19, 25, 39] {
        s.call("r_columns", &[i, 0, 0]);
    }
    away(&mut s, 1, 1, 40.0);
    s.call("r_columns", &[1, 0, 0]);
    s.call("r_columns", &[1, 1, 0]);
    s.room(OWN, 4);
    for w in 0..3 {
        s.call("r_columns", &[3, w, 0]);
        s.call("r_columns", &[3, w, 1]);
    }
    out.push(("columns", s.json("")));

    let mut s = Script::new(at);
    s.numbers();
    let pulls: Vec<[f64; 6]> =
        (0..30).map(|i| flat(&pull4::pulled(&at.numbers, at.pairs[4 * i].e[i % 2]))).collect();
    for v in &pulls {
        s.answer(*v);
        for k in 6..9 {
            s.call("r_said", &[k]);
        }
    }
    s.answer([0.0; 6]);
    s.answer([f64::NAN, 0.0, 0.0, 0.0, 0.0, 0.0]);
    s.call("s_reason", &[]);
    let del: Vec<f64> = (0..3).map(|k| word(&at.numbers, pull4::DEL + k)).collect();
    (0..3).for_each(|k| s.number(pull4::DEL + k, 0.0));
    for v in &pulls[..10] {
        s.answer(*v);
    }
    (0..3).for_each(|k| s.number(pull4::DEL + k, del[k]));
    s.room(3, 12);
    for (i, w) in [(0, 0), (0, 1), (5, 0), (11, 1)] {
        s.call("r_pull", &[i, w, 0]);
        for k in 0..10 {
            s.call("r_said", &[k]);
        }
    }
    s.room(OWN, 2);
    for w in 0..3 {
        for j in 0..3 {
            s.call("r_pull", &[1, w, j]);
        }
        s.call("r_said", &[6]);
    }
    out.push(("answers", s.json("")));

    let mut s = Script::new(at);
    s.numbers();
    let mu: [f64; 7] = std::array::from_fn(|n| (at.field[2][0][n] - at.field[2][1][n]) / (2.0 * FIELD));
    s.held([mu[0], mu[1], mu[2], mu[5], mu[6]]);
    for side in at.field.iter().flatten() {
        s.answer(flat(&pull4::pulled(&at.numbers, moves(&at.arms, side))));
    }
    s.held([1.0, 1.0, 1.0, 1.0, 1.0]);
    out.push(("held", s.json("")));

    let mut s = Script::new(at);
    s.numbers();
    s.room(3, 60);
    for (i, by) in [(1, 16.0), (20, 24.0), (21, 40.0), (59, 113.0)] {
        away(&mut s, i, 1, by);
        s.put((ROW * i) + 216, &[0.0]);
    }
    // two pairs on the two sides of 14 bohr
    for (i, r) in [(30, 13.75), (31, 14.25)] {
        let d: Vec<f64> = (0..3).map(|k| word(&s.f.room[ROW * i..], 9 + k) - word(&s.f.room[ROW * i..], k)).collect();
        away(&mut s, i, 1, ((r * r) - (d[1] * d[1]) - (d[2] * d[2])).sqrt() - d[0]);
        s.put((ROW * i) + 216, &[0.0]);
    }
    s.put((ROW * 2) + 216, &[30.0 / KJ]);
    s.call("r_words", &[60]);
    s.said(28, 60);
    s.room(OWN, 40);
    away(&mut s, 39, 2, 113.0);
    s.call("r_words", &[40]);
    s.said(28, 40);
    for i in [0, 7, 39] {
        s.call("r_third", &[i]);
    }
    s.room(OWN, 12);
    for i in 0..6 {
        // the gains of a third, a fifth of what three pairs gain
        let t: Vec<f64> = (0..3).flat_map(|w| at.pairs[(7 * i) + w].e[w % 2].map(|e| 0.2 * e)).collect();
        s.put(ROW * ((2 * i) + 1), &t);
    }
    s.call("r_own", &[12]);
    s.said(27, 12);
    out.push(("words", s.json("")));

    let mut s = Script::new(at);
    s.head();
    s.call("r_head", &[]);
    s.room(OWN, 60);
    s.call("r_share", &[0, 60]);
    s.hash();
    s.call("r_share", &[1, 36]);
    s.call("r_number", &[31]);
    s.call("r_number", &[32]);
    s.call("r_moved", &[10]);
    s.said(27, 12);
    let hash = format!(", \"hash\": \"0x{:016x}\"", s.f.r_hash());
    out.push(("share", s.json(&hash)));

    out.push(("refuse", refusals(at)));
    out.push(("formed", formed(at)));
    out
}

/// The calls that are refused, with their codes.
fn refusals(at: &Laid) -> String {
    let mut s = Script::new(at);
    let zero = [0.0; 6];
    s.numbers();
    // rows past the room's and places past their lists, before anything else is read
    for (name, x) in [
        ("r_words", vec![2049]),
        ("r_words", vec![-1]),
        ("r_own", vec![3]),
        ("r_own", vec![2050]),
        ("r_moved", vec![2049]),
        ("r_share", vec![0, 2049]),
        ("r_share", vec![2, 4]),
        ("r_pull", vec![2048, 0, 0]),
        ("r_pull", vec![0, 2, 0]),
        ("r_pull", vec![0, 0, 1]),
        ("r_columns", vec![0, 0, 2]),
        ("r_columns", vec![-1, 0, 0]),
        ("r_said", vec![10]),
        ("r_third", vec![2048]),
        ("r_number", vec![9872]),
        ("s_left", vec![1472]),
        // a kind without `r_head`, and with S5s's head
        ("s_open", vec![4, 0]),
    ] {
        s.asked(name, &x);
    }
    s.head();
    s.call("s_head", &[]);
    s.asked("s_open", &[4, 0]);
    // a triple's row without its own form, a pull without one part, a number changed under its digest
    s.room(OWN, 2);
    let all = i32::from_le_bytes(at.numbers[..4].try_into().expect("four bytes"));
    let bit = |k: usize| f64::from_bits((word(&at.numbers, 0).to_bits() & !0xFFFF_FFFF) | (all & !(1 << k)) as u64);
    s.number(0, bit(OWN));
    s.asked("r_words", &[2]);
    s.asked("r_third", &[0]);
    s.number(0, bit(7));
    s.asked("r_words", &[0]);
    s.asked("r_own", &[2]);
    s.asked("r_pull", &[0, 0, 0]);
    s.number(0, word(&at.numbers, 0));
    s.number(700, 1.0);
    s.asked("r_words", &[1]);
    s.asked("r_own", &[2]);
    s.numbers();
    s.asked("r_words", &[1]);
    // no square, no head
    s.room(OWN, 2);
    s.put(216, &[0.0]);
    s.asked("r_share", &[0, 1]);
    s.asked("r_share", &[0, 0]);
    s.number(pull4::LEVELS, 0.0);
    s.asked("r_share", &[0, 2]);
    s.asked("r_moved", &[2]);
    s.asked("r_columns", &[0, 0, 0]);
    s.answer(zero);
    s.call("s_reason", &[]);
    s.held([0.0; 5]);
    s.call("s_reason", &[]);
    // the order of a forming: S5s's kinds under `r_head`, kinds past the last, a pass before its own, too few rows
    s.head();
    s.call("r_head", &[]);
    for x in [[0, 0], [3, 0], [23, 0], [4, 1], [16, 4]] {
        s.asked("s_open", &x);
    }
    s.asked("r_words", &[0]);
    s.asked("s_open", &[16, 0]);
    s.room(PULLS, 24);
    s.asked("s_sum", &[2049]);
    s.asked("s_sum", &[10]);
    s.asked("s_close", &[]);
    s.asked("s_sum", &[14]);
    s.asked("s_close", &[]);
    s.asked("s_form", &[]);
    s.asked("s_read", &[10]);
    s.asked("s_open", &[16, 1]);
    s.flag(244, 8);
    s.asked("s_read", &[10]);
    s.json("")
}

/// The script `formed`.
fn formed(at: &Laid) -> String {
    let mut s = Script::new(at);
    s.head();
    s.call("r_head", &[]);
    s.hash();
    for k in FORMED {
        let n = if k == OWN { ROWS3 } else { ROWS2 };
        s.room(if k == OWN { OWN } else { PULLS }, n);
        for p in 0..form5::PASSES as i32 {
            for (name, x) in [
                ("s_open", vec![k as i32, p]),
                ("s_sum", vec![n as i32]),
                ("s_close", vec![]),
                ("s_read", vec![n as i32]),
            ] {
                assert_eq!(s.call(name, &x), 0.0, "{name} of kind {k}, pass {p}: code {}", s.f.why);
            }
        }
        assert_eq!(s.call("s_form", &[]), 0.0, "s_form of kind {k}: code {}", s.f.why);
        s.hash();
    }
    s.asked("s_open", &[16, 0]);
    let left: Vec<String> =
        FORMED.iter().map(|&k| format!("\"{k}\": {}", list(&s.f.left[64 * k..][..64]))).collect();
    let more = format!(",\n \"hash\": \"0x{:016x}\", \"left\": {{{}}}", s.f.r_hash(), left.join(",\n  "));
    s.json(&more)
}

/// `pins4r.json`'s text.
pub fn pins_json(at: &Laid) -> String {
    let numbers: String = at.numbers.iter().map(|b| format!("{b:02x}")).collect();
    let pulls: Vec<String> =
        at.pairs.iter().map(|p| list(&[&p.x[..], &p.e[0][..], &p.e[1][..]].concat())).collect();
    let scripts: Vec<String> = scripts(at).into_iter().map(|(n, s)| format!("\"{n}\": {s}")).collect();
    format!(
        "{{\n\"tier\": \"S4r\", \"brief\": \"engine/kernel/briefs/PULLS.md\",\n\"own\": {}, \"numbers\": \"{numbers}\",\n\
         \"pulls\": [{}],\n\"scripts\": {{{}}}\n}}\n",
        at.own,
        pulls.join(",\n "),
        scripts.join(",\n ")
    )
}

#[allow(dead_code)]
fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin4r runs under --release only");
        std::process::exit(1);
    }
    let t = Instant::now();
    let at = Laid::read();
    let whose = if at.own { "the module's own" } else { "the pins' own" };
    println!("{} pairs; the numbers are {whose}", at.pairs.len());
    let v: Vec<String> = (33..41).map(|k| format!("{:.5}", word(&at.numbers, k))).collect();
    println!("the held water's charge and bendings, then the rigid one's: {}", v.join(", "));
    println!("the digest {:016x}", word(&at.numbers, AT_FNV).to_bits());
    let text = pins_json(&at);
    println!("{} bytes in {:.0} s", text.len(), t.elapsed().as_secs_f64());
    if !std::env::args().any(|a| a == "--print") {
        std::fs::write(format!("{KERNEL}/pins4r.json"), text).expect("write pins4r.json");
        println!("pins4r.json is written");
    }
}
