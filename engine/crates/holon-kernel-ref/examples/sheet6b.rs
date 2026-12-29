//! Makes the pressed sheet (tier S6b): the present water of the cube's sheet by its readings, the liquid, ice VI and
//! ice VII over it by readings of walks under pressure, `sheet6b.bin` in the format of S5p's reader, and
//! `sheet6b.json`, the water's functions and its own numbers with their errors.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example sheet6b -- <readings.json> <pressed.json>
//!     [--out DIR] [--draws 20] [--no-sheet]
//! ```
//!
//! **The present water's readings** are the file that `examples/sheet5v.rs` reads, and its head names each field. The
//! part of this program that reads them, chooses the form and forms the water's numbers is that program's own text,
//! line for line.
//!
//! **The pressed readings**, one JSON file. A pair `[x, dx]` is a value and its error. No reading is a number of real
//! water's.
//!
//! ```text
//! { "join": 212612418.98,             Pa: the end of the present walks
//!   "top":  7.5,                      GPa: the sheet's top
//!   "cold": 170,                      K: the coldest row that the sheet may begin at
//!   "liquid": [ {"T": 440, "p": 3.5, "rho": [1.35, 0.01]}, ... ],                      K, GPa, g/cm³
//!   "vi":  [ {"T": 300, "p": 1.5, "rho": [1.36, 0.01], "e": [-46.0, 0.1]}, ... ],      and kJ/mol
//!   "vii": [ {"T": 440, "p": 5.07, "rho": [1.65, 0.01], "e": [-38.0, 0.1]}, ... ],
//!   "ties": [ {"a": "vii", "b": "liquid", "T": [450, 15], "p": 5.07},                  where two phases balance
//!             {"a": "vi", "b": "vii", "T": 300, "p": 2.0, "dg": [0.1, 0.2]} ] }        g of a less g of b, kJ/mol
//! ```
//!
//! A tie holds any two phases, `steam`, `ih`, `liquid`, `vi` or `vii`, by the temperature where they balance or by
//! the step in `g`. A file without `vi` is a water without ice VI, and one without `vii` a water without ice VII. A
//! row of the liquid under the join is in no fit, and stands beside the present function in the table. An ice's row
//! with no `e` gives its volume alone.
//!
//! The sheet begins at `cold`, or at the whole kelvin over it from which steam beside ice is no thinner than the
//! reader holds. The functions stand sound over all of those rows. A file without `cold` begins where the present
//! sheet does. The present water is formed over its own region all the same. Its rows and its columns stand on the
//! new sheet, and the colder rows under them.
//!
//! An energy is a molecule's whole energy, its motion's with it, and 0 is molecules at rest far from each other.
//!
//! **What is written.** `sheet6b.json` holds every key of `sheet5v.json` under its name and with its value: `law`,
//! `draws`, the present names of `numbers`, `flow`, `readings`, `heat_of_boiling_from_the_slabs`, `fluid` and `ice`.
//! In `sheet` the sizes are the new file's, and the melting line's two fields the present laying's. In `region` the
//! coldest and the hottest row are the new sheet's. Its own keys stand beside them, in K, Pa, kg/m³ and J/kg where no
//! unit is named:
//!
//! | key | what it holds |
//! |---|---|
//! | `join`, `top` | the pressure where the present function gives way, and the sheet's top |
//! | `liquid_over` | the liquid's form over the join, and every form that was asked |
//! | `ices` | `vi` and `vii`: the middle and the numbers. An ice that the file has no row of is null |
//! | `lines` | the places where three phases meet, by name, with `T`, `p` and their errors |
//! | `ends` | the lines that leave by the top, in the same shape |
//! | `stands_nowhere` | the ices that have rows, and no place on the sheet |
//! | `line_tables` | each line at 131 temperatures: `T`, `p`, then `v`, `s` and `u` of both phases |
//! | `at_the_join` | the liquid at 40 temperatures: `T`, then `v`, `s`, `u` and the stiffness, twice |
//! | `pressed_readings` | each pressed reading beside the function, in its own errors |
//! | `pressed_draws` | how many draws of the pressed readings stood, and what is drawn in them |
//!
//! Each form of the liquid stands with its error on the rows left out and with the reason why it was turned away, and
//! beside them the least slope `dp/dρ` of the present function from the join to 8 GPa. An ice holds the names of the
//! numbers that its rows gave (`free`), its error on the rows left out, and the least pressure that it stands at. The
//! table at the join is by the present function first and then by the one over the join.
//!
//! Each phase's `g` is formed of these numbers by the table in `water5::fluid6b`'s head. A number that the water has
//! not is null: a density is told where its phase is the one that stands.
//!
//! **The errors.** The present readings are drawn again within their errors, 20 times, and the present numbers hold
//! the spread over those draws, as in `sheet5v.json`. The pressed readings are drawn 20 times on their own, over the
//! present water of the readings as they stand, and every fit of the pressed part is made again on them. A pressed
//! number holds the spread over the draws that have it. Its error has no part of the present function's in it.
use fluid5v::*;
use fluid6b::*;
use holon_kernel_ref::water5::{fluid5v, fluid6b};
use std::fmt::Write as _;
use std::rc::Rc;

// ------------------------------------------------------------------------------------------- the readings

#[derive(Clone, Debug)]
enum Json {
    Null,
    Bool(bool),
    Num(f64),
    Text(String),
    List(Vec<Json>),
    Map(Vec<(String, Json)>),
}

impl Json {
    /// The value that `s` starts with, and the text after it.
    fn scan(s: &str) -> (Json, &str) {
        let s = s.trim_start();
        let many = |open: &str, close: char| {
            let (mut out, mut s) = (vec![], s.strip_prefix(open).unwrap().trim_start());
            while !s.starts_with(close) {
                let (x, rest) = Json::scan(s);
                out.push(x);
                s = rest.trim_start().trim_start_matches([',', ':']).trim_start();
                assert!(!s.is_empty(), "the readings end inside a list");
            }
            (out, &s[1..])
        };
        match s.chars().next().expect("the readings end before a value") {
            '{' => {
                let (all, rest) = many("{", '}');
                (Json::Map(all.chunks(2).map(|x| (x[0].text().to_string(), x[1].clone())).collect()), rest)
            }
            '[' => {
                let (all, rest) = many("[", ']');
                (Json::List(all), rest)
            }
            '"' => {
                let end = 1 + s[1..].find('"').expect("a string has no end");
                (Json::Text(s[1..end].to_string()), &s[end + 1..])
            }
            _ => {
                let end = s.find(|c: char| ",:]}".contains(c) || c.is_whitespace()).unwrap_or(s.len());
                let x = match &s[..end] {
                    "null" => Json::Null,
                    "true" => Json::Bool(true),
                    "false" => Json::Bool(false),
                    w => Json::Num(w.parse().unwrap_or_else(|_| panic!("{w:?} is no number"))),
                };
                (x, &s[end..])
            }
        }
    }
    fn get(&self, key: &str) -> Option<&Json> {
        let Json::Map(m) = self else { panic!("no map holds {key:?}") };
        m.iter().find(|(k, _)| k == key).map(|x| &x.1).filter(|x| !matches!(x, Json::Null))
    }
    fn at(&self, key: &str) -> &Json {
        self.get(key).unwrap_or_else(|| panic!("the readings hold no {key:?}"))
    }
    fn list(&self) -> &[Json] {
        let Json::List(l) = self else { panic!("a list is due") };
        l
    }
    fn text(&self) -> &str {
        let Json::Text(t) = self else { panic!("a string is due") };
        t
    }
    fn num(&self) -> f64 {
        let Json::Num(x) = self else { panic!("a number is due, not {self:?}") };
        *x
    }
    /// A value and its error.
    fn pair(&self) -> Pair {
        let l = self.list();
        assert!(l.len() == 2 && l[1].num() >= 0.0, "a value and its error are due");
        [l[0].num(), l[1].num()]
    }
}

type Pair = [f64; 2];

#[derive(Clone)]
struct Place {
    t: f64,
    rho: Pair,
    p: Pair,
    e: Option<Pair>,
}
#[derive(Clone)]
struct Bulk {
    t: f64,
    rho: Pair,
    e: Pair,
    p: f64,
}
#[derive(Clone)]
struct Slab {
    t: f64,
    p: Pair,
    rho: Pair,
    join: bool,
}

/// The readings in the file's own units.
#[derive(Clone)]
struct Readings {
    t0: f64,
    mass: f64,
    places: Vec<Place>,
    bulk: Vec<Bulk>,
    slabs: Vec<Slab>,
    /// The pairs' second virial, K and cm³/mol.
    virial: Vec<(f64, Pair)>,
    ice_t: f64,
    ice_rho: Pair,
    ice_k: Pair,
    ice_e: Vec<(f64, Pair)>,
    share: f64,
    rise: Vec<(f64, Pair)>,
    melt: Pair,
    /// `kIce`, `kLiq`, `kVap`, `cIce`, `cLiq`, `cVap`.
    flow: [Option<Pair>; 6],
    /// What the nuclei's counts add to the fluid's `a/RT`.
    count: Vec<(Term, f64)>,
    /// The wider form tried first: its terms, its ridge and its smoothness.
    form: Option<(usize, f64, f64)>,
}
const FLOW: [&str; 6] = ["kIce", "kLiq", "kVap", "cIce", "cLiq", "cVap"];

impl Readings {
    fn of(j: &Json) -> Readings {
        let rows = |key: &str| j.at(key).list();
        let line = |l: &[Json], key: &str| -> Vec<(f64, Pair)> {
            l.iter().map(|q| (q.at("T").num(), q.at(key).pair())).collect()
        };
        let ice = j.at("R1");
        let mut ice_e = line(rows("R2"), "e");
        ice_e.sort_by(|a, b| a.0.total_cmp(&b.0));
        Readings {
            t0: j.at("T0").num(),
            mass: j.at("mass").num(),
            places: rows("W1")
                .iter()
                .map(|q| Place {
                    t: q.at("T").num(),
                    rho: q.at("rho").pair(),
                    p: q.at("p").pair(),
                    e: q.get("e").map(Json::pair),
                })
                .collect(),
            bulk: rows("R3")
                .iter()
                .map(|q| Bulk {
                    t: q.at("T").num(),
                    rho: q.at("rho").pair(),
                    e: q.at("e").pair(),
                    p: q.get("p").map_or(1.0, Json::num),
                })
                .collect(),
            slabs: rows("W2")
                .iter()
                .map(|q| Slab {
                    t: q.at("T").num(),
                    p: q.at("p").pair(),
                    rho: q.at("rhoL").pair(),
                    join: matches!(q.get("join"), Some(Json::Bool(true))),
                })
                .collect(),
            virial: j.get("B").map_or(vec![], |b| line(b.list(), "B")),
            ice_t: ice.at("T").num(),
            ice_rho: ice.at("rho").pair(),
            ice_k: ice.at("K").pair(),
            ice_e: ice_e.split_off(ice_e.len().checked_sub(2).expect("two energies of ice are due")),
            share: j.at("W4").at("share").num(),
            rise: line(j.at("W4").at("rows").list(), "rise"),
            melt: j.at("R7").pair(),
            flow: FLOW.map(|k| j.at("flow").get(k).map(Json::pair)),
            count: j.get("count").and_then(|c| c.get("fluid")).map_or(vec![], |f| {
                let term = |t: &Json| {
                    let l = t.list();
                    (l[0].num() as usize, l[1].num() as usize, l[2].num() as usize)
                };
                f.at("terms").list().iter().map(term).zip(f.at("d").list().iter().map(Json::num)).collect()
            }),
            form: j
                .get("form")
                .map(|f| (f.at("terms").num() as usize, f.at("ridge").num(), f.at("smooth").num()))
                .filter(|f| f.0 > TERMS),
        }
    }
    /// Every reading drawn again within its error.
    fn drawn(&self, d: &mut Draw) -> Readings {
        let mut r = self.clone();
        let mut move_it = |x: &mut Pair| x[0] += x[1] * d.normal();
        r.places
            .iter_mut()
            .for_each(|q| [&mut q.rho, &mut q.p].into_iter().chain(q.e.as_mut()).for_each(&mut move_it));
        r.virial.iter_mut().for_each(|q| move_it(&mut q.1));
        r.bulk.iter_mut().for_each(|q| [&mut q.rho, &mut q.e].into_iter().for_each(&mut move_it));
        r.slabs.iter_mut().for_each(|q| [&mut q.p, &mut q.rho].into_iter().for_each(&mut move_it));
        [&mut r.ice_rho, &mut r.ice_k, &mut r.melt].into_iter().for_each(&mut move_it);
        r.ice_e.iter_mut().chain(&mut r.rise).for_each(|q| move_it(&mut q.1));
        r.flow.iter_mut().flatten().for_each(&mut move_it);
        r
    }
}

/// The draws: the repository's generator, and a normal number as twelve of its fractions less 6.
struct Draw(u64);
impl Draw {
    fn normal(&mut self) -> f64 {
        let mut y = -6.0;
        for _ in 0..12 {
            self.0 = self.0.wrapping_mul(6_364_136_223_846_793_005).wrapping_add(1_442_695_040_888_963_407);
            y += (self.0 >> 11) as f64 / (1u64 << 53) as f64;
        }
        y
    }
}

/// The slope of the line through some values, each over its error, and the line's value at `t`.
fn line_through(q: &[(f64, Pair)], t: f64) -> (f64, f64) {
    let w = |x: &Pair| 1.0 / (x[1] * x[1]).max(1e-18 * x[0] * x[0]);
    let all: f64 = q.iter().map(|x| w(&x.1)).sum();
    let (mt, my) =
        (q.iter().map(|x| w(&x.1) * x.0).sum::<f64>() / all, q.iter().map(|x| w(&x.1) * x.1[0]).sum::<f64>() / all);
    let tt: f64 = q.iter().map(|x| w(&x.1) * (x.0 - mt) * (x.0 - mt)).sum();
    let ty: f64 = q.iter().map(|x| w(&x.1) * (x.0 - mt) * (x.1[0] - my)).sum();
    (ty / tt, my + ty / tt * (t - mt))
}

// ------------------------------------------------------------------------------------------- the water

/// What a water is asked to stand on: the region's ends, and whether the wider forms are taken with no trial of the
/// 20.
#[derive(Clone, Copy)]
struct Region {
    tmin: f64,
    tmax: f64,
    pmax: f64,
    wide: bool,
}
/// The two functions, the ridge and the smoothness asked, the error of the readings left out, and why the form that
/// the readings name was turned away, empty where it stands or none is named.
type Found = (Water, [f64; 2], f64, String);

/// Whether a form is on trial: a panic there is a refusal, and says nothing.
static TRIED: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
/// What `f` gives, or a refusal where a function that is no water asks a logarithm or an exponential past its reach.
fn refused<T>(f: impl FnOnce() -> Result<T, String>) -> Result<T, String> {
    TRIED.store(true, std::sync::atomic::Ordering::Relaxed);
    let out = std::panic::catch_unwind(std::panic::AssertUnwindSafe(f))
        .unwrap_or_else(|_| Err("the function leaves the reach of the logarithm".into()));
    TRIED.store(false, std::sync::atomic::Ordering::Relaxed);
    out
}
/// B6 and B7: the two functions from the readings, ice tied at R7's temperature. kJ/mol to J/kg is `1e6 / mass`. A
/// wider form is taken where `also` holds on its water.
fn water(r: &Readings, o: Region, also: &dyn Fn(&Water) -> Result<(), String>) -> Result<Found, String> {
    let pmax = o.pmax;
    let (rg, mole) = (GAS / r.mass * 1e3, 1e6 / r.mass);
    let mut q = vec![];
    for x in &r.places {
        q.push(Reading::Pressure {
            rho: 1e3 * x.rho[0],
            t: x.t,
            p: 1e6 * x.p[0],
            dp: (1e6 * x.p[1]).max(LEAST_DP),
            drho: 1e3 * x.rho[1],
        });
        if let Some(e) = x.e {
            q.push(Reading::Energy { rho: 1e3 * x.rho[0], t: x.t, u: mole * e[0], du: (mole * e[1]).max(1.0) });
        }
    }
    for (t, b) in &r.virial {
        q.push(Reading::Virial { t: *t, b: 1e-3 * b[0] / r.mass, db: 1e-3 * b[1].max(1e-3 * b[0].abs()) / r.mass });
    }
    for x in &r.bulk {
        let rho = 1e3 * x.rho[0];
        q.push(Reading::Pressure { rho, t: x.t, p: 1e6 * x.p, dp: LEAST_DP, drho: 1e3 * x.rho[1] });
        q.push(Reading::Energy { rho, t: x.t, u: mole * x.e[0], du: (mole * x.e[1]).max(1.0) });
    }
    for x in r.slabs.iter().filter(|x| x.join) {
        let (rho, p, dp) = (1e3 * x.rho[0], 1e6 * x.p[0], (1e6 * x.p[1]).max(LEAST_DP));
        q.push(Reading::Pressure { rho, t: x.t, p, dp, drho: 1e3 * x.rho[1] });
        q.push(Reading::Balance { rho, t: x.t, p, dp });
    }
    let tm = r.melt[0];
    let (c, e) = line_through(&r.ice_e, tm);
    let (grow, rise) = line_through(&r.rise, r.ice_t);
    let ice = Ice {
        tm,
        e: mole * e,
        c: mole * c,
        s: 0.0,
        v: 1e-3 / r.ice_rho[0],
        t1: r.ice_t,
        b: 3.0 * grow / rise / r.share,
        k: 1e9 * r.ice_k[0],
    };
    let mut read: Vec<(f64, f64)> = r.bulk.iter().map(|x| (x.t, 1e3 * x.rho[0])).collect();
    read.sort_by(|a, b| a.0.total_cmp(&b.0));
    // a wider form is for a water whose liquid is read over a wide span
    let wide = read.len() > 2 && read[read.len() - 1].0 > SPAN * read[0].0;
    let (mut why, mut held) = (String::new(), None);
    for ridge in if o.wide || r.form.is_some() { &[] } else { &RIDGES[..] }.iter().copied() {
        let one = fit(&q, &r.count, r.t0, rg, ridge).and_then(|f| Water::new(f, ice, pmax));
        match one.and_then(|w| w.whole().map(|_| w)) {
            Ok(w) => {
                let x = left_out(&q, &w.fluid, &r.count, ridge);
                if x <= HELD || !wide {
                    return Ok((w, [ridge, 0.0], x, String::new()));
                }
                why = format!("the 20 numbers miss the readings left out by {x:.1} of their errors");
                held = Some((w, [ridge, 0.0], x, String::new()));
                break;
            }
            Err(e) => why = e,
        }
    }
    if !wide {
        return Err(why);
    }
    let mut forms = fit_wide(&q, &r.count, r.t0, rg);
    if let Some((n, ridge, smooth)) = r.form {
        let all = n + r.count.len();
        let other = |x: &Judged| x.fluid.n.len() != all || (x.ridge / ridge - 1.0).abs() > 1e-9 || x.smooth != smooth;
        if forms.iter().all(other) {
            return Err(format!("no wider form has {n} numbers, the ridge {ridge:?} and the smoothness {smooth:?}"));
        }
        forms.sort_by_key(other);
    }
    let mut turned = String::new();
    for (k, f) in forms.into_iter().enumerate() {
        let w = refused(|| {
            let w = Water::beside(f.fluid, ice, pmax, read.clone())?;
            w.whole()?;
            w.sound(w.coldest(o.tmin)?, o.tmax)?;
            also(&w).map(|_| w)
        });
        match w {
            Ok(w) => return Ok((w, [f.ridge, f.smooth], f.left_out, turned)),
            Err(e) => {
                if k == 0 && r.form.is_some() {
                    turned = e.clone();
                }
                why = format!("{why}; {e}")
            }
        }
    }
    held.ok_or(why)
}
/// The most that the 20 numbers miss the readings left out by, in the readings' errors.
const HELD: f64 = 1.5;
/// The liquid's hottest reading over its coldest, past which a wider form is tried.
const SPAN: f64 = 1.5;
/// The ridges on the fit's columns, each of length 1. The least that leaves the fluid one dome is taken.
const RIDGES: [f64; 9] = [1e-4, 2e-4, 3e-4, 5e-4, 7e-4, 1e-3, 2e-3, 3e-3, 1e-2];
/// The least error of a pressure in the fit, Pa.
const LEAST_DP: f64 = 1e3;

/// The temperatures of the line's table: every 10 K from 200 K, or the same share of another water's `T0`. For a
/// wider form, every 25 K from 250 K.
fn line_at(t0: f64, wide: bool) -> Vec<f64> {
    if wide {
        return (0..18).map(|k| 250.0 + 25.0 * k as f64).collect();
    }
    (0..12).map(|k| (200.0 + 10.0 * k as f64) * if t0 > 400.0 || t0 < 280.0 { t0 / 310.0 } else { 1.0 }).collect()
}

/// The water's own numbers: a name, a unit and a value, `NaN` where the water has no such number.
fn numbers(r: &Readings, w: &Water, tmin: f64) -> Result<Vec<(String, &'static str, f64)>, String> {
    let mole = 1e6 / r.mass;
    let mut out: Vec<(String, &'static str, f64)> = vec![];
    let mut put = |name: &str, unit: &'static str, x: f64| out.push((name.to_string(), unit, x));
    let (t, p) = (w.ice.tm, w.pt);
    let (iso, wide) = (w.fluid.at(t), w.fluid.n.len() - r.count.len() > TERMS);
    let (s, l, ice) = (w.steam(p, t)?, w.liquid(p, t)?, 1.0 / w.ice.volume(p, t));
    put("critical temperature", "K", w.tc);
    put("critical pressure", "MPa", w.pc / 1e6);
    put("critical density", "g/cm3", w.rc / 1e3);
    put("triple temperature", "K", t);
    put("triple pressure", "MPa", p / 1e6);
    put("vapour at the triple point", "g/cm3", s / 1e3);
    put("liquid at the triple point", "g/cm3", l / 1e3);
    put("ice at the triple point", "g/cm3", ice / 1e3);
    let (melting, boiling) = (w.heat_of_melting()?, w.heat_of_boiling(t)?);
    put("heat of melting", "kJ/mol", melting / mole);
    put("heat of boiling at the triple point", "kJ/mol", boiling / mole);
    put("heat of sublimation at the triple point", "kJ/mol", (melting + boiling) / mole);
    put("melting line's slope at the triple point", "K/MPa", 1e6 * t * (1.0 / l - 1.0 / ice) / melting);
    for (name, at) in [("1 atm", 101_325.0), ("3 MPa", 3e6), ("18.5 MPa", 18.5e6)] {
        let q = w.steam_at(at, tmin)?;
        put(&format!("the liquid boils at {name}"), "K", q.filter(|x| x.1).map_or(f64::NAN, |x| x.0));
        put(&format!("ice goes to steam at {name}"), "K", q.filter(|x| !x.1).map_or(f64::NAN, |x| x.0));
        put(&format!("ice melts at {name}"), "K", w.melting_at(at)?.unwrap_or(f64::NAN));
    }
    let q = iso.slopes(l);
    put("liquid's heat at constant volume", "J/kg/K", q.cv);
    put("liquid's heat at constant pressure", "J/kg/K", q.cp);
    put("liquid's expansion", "1/K", q.expansion);
    put("liquid's stiffness", "GPa", q.stiffness / 1e9);
    put("sound in the liquid", "m/s", q.sound);
    let v = iso.slopes(s);
    put("vapour's heat at constant pressure", "J/kg/K", v.cp);
    put("sound in the vapour", "m/s", v.sound);
    put("ice's heat", "J/kg/K", w.ice.c);
    put("ice's expansion", "1/K", w.ice.b);
    put("ice's stiffness", "GPa", w.ice.k / 1e9);
    put("sound in ice", "m/s", (w.ice.k / ice).sqrt());
    if wide {
        // the liquid at one atmosphere, and at the pressure of the still cube
        for (at, name) in [(101_325.0, "1 atm"), (600.0 * 101_325.0, "600 atm")] {
            for t in [260.0, 280.0, 300.0, 350.0] {
                let has = at <= w.pmax && w.boil(t)? < at;
                let rho = if has { w.liquid(at, t)? } else { f64::NAN };
                let q = w.fluid.at(t).slopes(rho);
                for (what, unit, x) in [
                    ("density", "g/cm3", rho / 1e3),
                    ("heat at constant pressure", "J/kg/K", q.cp),
                    ("expansion", "1/K", q.expansion),
                    ("stiffness", "GPa", q.stiffness / 1e9),
                    ("sound", "m/s", if has { q.sound } else { f64::NAN }),
                ] {
                    put(&format!("liquid at {t} K and {name}: {what}"), unit, x);
                }
            }
        }
        let boils = w.steam_at(101_325.0, tmin)?.filter(|x| x.1).map(|x| w.heat_of_boiling(x.0)).transpose()?;
        put("heat of boiling at 1 atm", "kJ/mol", boils.map_or(f64::NAN, |x| x / mole));
    }
    // the liquid's own heat is the slope of its energies; over a wide range, of those up to 1.4 of the melting's K
    let near = |x: &&Bulk| !wide || x.t <= 1.4 * t || r.bulk.iter().filter(|x| x.t <= 1.4 * t).count() < 3;
    let bulk: Vec<(f64, Pair)> = r.bulk.iter().filter(near).map(|x| (x.t, x.e)).collect();
    let formed = [None, None, None, Some(w.ice.c), Some(mole * line_through(&bulk, t).0), Some(v.cp)];
    for (k, name) in FLOW.iter().enumerate() {
        let x =
            r.flow[k].map(|x| x[0]).or(formed[k]).ok_or(format!("the flow's {name} is not among the readings"))?;
        put(&format!("flow {name}"), if k < 3 { "W/m/K" } else { "J/kg/K" }, x);
    }
    for t in line_at(r.t0, wide) {
        let has = t < w.tc && w.boil(t).is_ok();
        let x = if has {
            [
                w.boil(t)? / 1e6,
                w.steam(w.boil(t)?, t)? / 1e3,
                w.liquid(w.boil(t)?, t)? / 1e3,
                w.heat_of_boiling(t)? / mole,
            ]
        } else {
            [f64::NAN; 4]
        };
        for (k, (name, unit)) in
            [("pressure", "MPa"), ("vapour", "g/cm3"), ("liquid", "g/cm3"), ("heat", "kJ/mol")].iter().enumerate()
        {
            put(&format!("line at {t} K: {name}"), unit, x[k]);
        }
    }
    Ok(out)
}

/// Each reading beside the function: what it is, `T`, `ρ`, the reading, its error, the function's.
fn beside(r: &Readings, w: &Water) -> Vec<(String, f64, f64, f64, f64, f64)> {
    let mole = 1e6 / r.mass;
    let mut out = vec![];
    for x in &r.places {
        let iso = w.fluid.at(x.t);
        let by = iso.slopes(1e3 * x.rho[0]).stiffness.abs() / 1e6 * x.rho[1] / x.rho[0];
        out.push((
            "W1 p, MPa".into(),
            x.t,
            x.rho[0],
            x.p[0],
            (x.p[1] * x.p[1] + by * by).sqrt(),
            iso.p(1e3 * x.rho[0]) / 1e6,
        ));
        if let Some(e) = x.e {
            out.push(("W1 e, kJ/mol".into(), x.t, x.rho[0], e[0], e[1], iso.u(1e3 * x.rho[0]) / mole));
        }
    }
    for (t, b) in &r.virial {
        let own = (w.fluid.at(*t).p(1e-5) / (1e-5 * w.fluid.rg * t) - 1.0) / 1e-5 * 1e3 * r.mass;
        out.push(("B, cm3/mol".into(), *t, 0.0, b[0], b[1].max(1e-3 * b[0].abs()), own));
    }
    for x in &r.bulk {
        let iso = w.fluid.at(x.t);
        out.push(("R3 e, kJ/mol".into(), x.t, x.rho[0], x.e[0], x.e[1], iso.u(1e3 * x.rho[0]) / mole));
        let own = w.liquid(1e6 * x.p, x.t).unwrap_or(f64::NAN) / 1e3;
        out.push(("R3 rho, g/cm3".into(), x.t, x.rho[0], x.rho[0], x.rho[1], own));
    }
    for x in &r.slabs {
        let p = if x.t < w.tc { w.boil(x.t).unwrap_or(f64::NAN) } else { f64::NAN };
        out.push((
            format!("W2 p, MPa{}", if x.join { ", in the fit" } else { "" }),
            x.t,
            x.rho[0],
            x.p[0],
            x.p[1],
            p / 1e6,
        ));
        let own = if p.is_nan() { p } else { w.liquid(p, x.t).unwrap_or(f64::NAN) / 1e3 };
        out.push(("W2 rho, g/cm3".into(), x.t, x.rho[0], x.rho[0], x.rho[1], own));
    }
    out
}

/// The heat of boiling by Clapeyron from the slabs' pressures alone, and the function's at the slabs' mean
/// temperature.
fn clapeyron(r: &Readings, w: &Water) -> Option<(f64, f64, f64)> {
    let q: Vec<(f64, Pair)> =
        r.slabs.iter().filter(|x| x.t < w.tc && x.p[0] > 0.0).map(|x| (1.0 / x.t, [ln(x.p[0]), x.p[1] / x.p[0]])).collect();
    if q.len() < 2 {
        return None;
    }
    let t = 1.0 / (q.iter().map(|x| x.0).sum::<f64>() / q.len() as f64);
    let (b, y) = line_through(&q, 1.0 / t);
    let p = 1e6 * exp(y);
    let (s, l) = (w.steam(p, t).ok()?, w.liquid(p, t).ok()?);
    Some((t, -b * p / t * (1.0 / s - 1.0 / l) * r.mass / 1e6, w.heat_of_boiling(t).ok()? * r.mass / 1e6))
}

// ------------------------------------------------------------------------------------------- the files

fn json(x: f64) -> String {
    if x.is_finite() {
        format!("{x:?}")
    } else {
        "null".into()
    }
}

// ------------------------------------------------------------------------------------------- the pressed readings

/// Each word of a tie and its phase.
const WORDS: [(&str, Phase); 5] =
    [("steam", Phase::Steam), ("ih", Phase::Ih), ("liquid", Phase::Liquid), ("vi", Phase::Vi), ("vii", Phase::Vii)];
fn word(x: Phase) -> &'static str {
    WORDS.iter().find(|q| q.1 == x).unwrap().0
}

/// The pressed readings in Pa, kg/m³ and J/kg.
fn walks(j: &Json, mass: f64) -> Walks {
    let mole = 1e6 / mass;
    let pair = |x: &Json, by: f64| x.pair().map(|x| by * x);
    let rows = |key: &str| {
        let row = |q: &Json| Row {
            t: q.at("T").num(),
            p: 1e9 * q.at("p").num(),
            rho: pair(q.at("rho"), 1e3),
            e: q.get("e").map(|e| pair(e, mole)),
        };
        j.get(key).map_or(vec![], |l| l.list().iter().map(row).collect::<Vec<_>>())
    };
    let phase = |w: &str| {
        WORDS.iter().find(|x| x.0 == w).unwrap_or_else(|| panic!("a tie names {w:?}, and no phase has that word")).1
    };
    let tie = |q: &Json| Tie {
        a: phase(q.at("a").text()),
        b: phase(q.at("b").text()),
        t: if q.get("dg").is_some() { [q.at("T").num(), 0.0] } else { q.at("T").pair() },
        p: 1e9 * q.at("p").num(),
        dg: q.get("dg").map(|x| pair(x, mole)),
    };
    Walks {
        join: j.at("join").num(),
        top: 1e9 * j.at("top").num(),
        cold: j.get("cold").map(Json::num),
        liquid: rows("liquid"),
        ices: [rows("vi"), rows("vii")],
        ties: j.get("ties").map_or(vec![], |l| l.list().iter().map(tie).collect()),
    }
}
/// Every pressed reading drawn again within its error.
fn redrawn(w: &Walks, d: &mut Draw) -> Walks {
    let mut w = w.clone();
    let mut move_it = |x: &mut [f64; 2]| x[0] += x[1] * d.normal();
    for r in w.liquid.iter_mut().chain(w.ices.iter_mut().flatten()) {
        [&mut r.rho].into_iter().chain(r.e.as_mut()).for_each(&mut move_it);
    }
    w.ties.iter_mut().for_each(|q| move_it(q.dg.as_mut().unwrap_or(&mut q.t)));
    w
}

// ------------------------------------------------------------------------------------------- the pressed numbers

/// The pressures that the melting is told at, GPa, and the places that the liquid is told at, K and GPa.
const MELTS: [f64; 8] = [0.5, 1.0, 1.5, 2.0, 3.0, 4.0, 5.0, 6.0];
const PLACES: [(f64, f64); 8] =
    [(300.0, 0.5), (300.0, 1.0), (350.0, 1.5), (400.0, 2.0), (450.0, 3.0), (500.0, 4.0), (560.0, 5.0), (620.0, 6.0)];

/// The numbers of the pressed water, by name, unit and value, `NaN` where it has no such number; and its events, by
/// name, `T` and `p`.
type Told = (Vec<(String, &'static str, f64)>, Vec<(String, f64, f64)>);

/// The phases of an event by the reader's numbers: `liquid + Ih + VI`.
fn named(e: &Event) -> String {
    let mut all: Vec<Phase> = [Some(e.a), Some(e.b), e.c].into_iter().flatten().collect();
    all.sort_by_key(|x| x.code());
    let short = |x: &Phase| x.name().trim_start_matches("the ").trim_start_matches("ice ").to_string();
    all.iter().map(short).collect::<Vec<_>>().join(" + ")
}
fn pressed(w: &Pressed, events: &[Event], [tmin, tmax]: [f64; 2], mole: f64) -> Told {
    let mut out = vec![];
    let mut put = |name: &str, unit: &'static str, x: f64| out.push((name.to_string(), unit, x));
    // the density of an ice where it is the phase that stands
    let stands = |x: Phase, t: f64, p: f64| {
        let at = w.at(t);
        let here = p <= w.top && at.best(p).is_some_and(|b| b.0 == x);
        at.state(x, p).filter(|_| here).map_or(f64::NAN, |q| 1e-3 / q.v)
    };
    // where the liquid gives way to an ice as an isobar cools: the ice, K and J/kg
    let rows: Vec<At> = (0..=60).map(|k| w.at(tmin + (tmax - tmin) * k as f64 / 60.0)).collect();
    let freezes = |p: f64| {
        let best = |a: &At| a.best(p).map(|x| x.0);
        let k = (1..rows.len()).rev().find(|&k| best(&rows[k - 1]) != Some(Phase::Liquid)).filter(|_| p < w.top)?;
        let x = best(&rows[k - 1])?;
        let g = |t: f64| {
            let a = w.at(t);
            let (i, l) = (a.state(x, p), a.state(Phase::Liquid, p));
            i.zip(l).map(|(i, l)| (i.g - l.g) / (w.water.fluid.rg * t)).ok_or("a phase has no state".to_string())
        };
        let t = root("melting at a pressure", g, rows[k - 1].t, rows[k].t).ok()?;
        let a = w.at(t);
        Some((x, t, t * (a.state(Phase::Liquid, p)?.s - a.state(x, p)?.s)))
    };
    // the pressure where one phase gives way to another on a row
    let turns = |a: Phase, b: Phase, t: f64| {
        let row = w.row(t).unwrap_or_default();
        row.windows(2).find(|q| q[0].0 == a && q[1].0 == b).map_or(f64::NAN, |q| q[1].1 / 1e9)
    };
    // the five that the page holds beside real water's
    put("ice VI at 300 K and 2.0 GPa: density", "g/cm3", stands(Phase::Vi, 300.0, 2e9));
    put("ice VII at 300 K and 5.066 GPa: density", "g/cm3", stands(Phase::Vii, 300.0, 5.066e9));
    let seven = freezes(5.066e9).filter(|x| x.0 == Phase::Vii);
    put("ice VII melts at 5.066 GPa", "K", seven.map_or(f64::NAN, |x| x.1));
    put("the liquid turns to ice VI at 305 K: pressure", "GPa", turns(Phase::Liquid, Phase::Vi, 305.0));
    put("ice VI turns to ice VII at 300 K: pressure", "GPa", turns(Phase::Vi, Phase::Vii, 300.0));
    for p in MELTS {
        let x = freezes(1e9 * p);
        put(&format!("the liquid freezes at {p} GPa"), "K", x.map_or(f64::NAN, |x| x.1));
        put(&format!("heat of melting at {p} GPa"), "kJ/mol", x.map_or(f64::NAN, |x| x.2 / mole));
    }
    for (t, p) in PLACES {
        let ([a, at, b], p1) = ([t - 0.5, t, t + 0.5].map(|t| w.at(t)), 1e9 * p);
        let here = p1 <= w.top && at.best(p1).is_some_and(|x| x.0 == Phase::Liquid);
        let v = |at: &At, p: f64| at.state(Phase::Liquid, p).filter(|_| here).map_or(f64::NAN, |q| q.v);
        let s = |at: &At| at.state(Phase::Liquid, p1).filter(|_| here).map_or(f64::NAN, |q| q.s);
        let name = format!("liquid at {t} K and {p} GPa");
        put(&format!("{name}: density"), "g/cm3", 1e-3 / v(&at, p1));
        put(&format!("{name}: heat at constant pressure"), "J/kg/K", t * (s(&b) - s(&a)));
        put(&format!("{name}: expansion"), "1/K", (v(&b, p1) - v(&a, p1)) / v(&at, p1));
        put(&format!("{name}: stiffness"), "GPa", 2e-3 * v(&at, p1) / (v(&at, p1 - 1e6) - v(&at, p1 + 1e6)));
    }
    for (x, i) in ICES.iter().zip(&w.ices) {
        let Some(i) = i else { continue };
        let name = format!("{} at {} K and {} GPa", x.name(), i.t, i.p / 1e9);
        put(&format!("{name}: density"), "g/cm3", 1e-3 / i.v0);
        put(&format!("{name}: heat at constant pressure"), "J/kg/K", i.c0);
        put(&format!("{name}: expansion"), "1/K", i.a1);
        put(&format!("{name}: stiffness"), "GPa", i.k0 / 1e9);
        put(&format!("{name}: energy"), "kJ/mol", i.state(i.p, i.t).map_or(f64::NAN, |q| q.u / mole));
    }
    (out, events.iter().map(|e| (named(e), e.t, e.p)).collect())
}

/// Each pressed reading beside the function: what it is, `T`, `p` in GPa, the reading, its error, the function's.
fn aside(w: &Pressed, r: &Walks, mole: f64) -> Vec<(String, f64, f64, f64, f64, f64)> {
    let mut out = vec![];
    let all = [(Phase::Liquid, &r.liquid), (Phase::Vi, &r.ices[0]), (Phase::Vii, &r.ices[1])];
    for (x, q) in all.into_iter().flat_map(|(x, l)| l.iter().map(move |q| (x, q))) {
        let own = w.at(q.t).state(x, q.p);
        let mut put = |what: &str, read: [f64; 2], y: f64| {
            out.push((format!("{} {what}", word(x)), q.t, q.p / 1e9, read[0], read[1], y));
        };
        put("rho, g/cm3", q.rho.map(|x| 1e-3 * x), own.map_or(f64::NAN, |s| 1e-3 / s.v));
        if let Some(e) = q.e {
            put("e, kJ/mol", e.map(|x| x / mole), own.map_or(f64::NAN, |s| s.u / mole));
        }
    }
    for q in &r.ties {
        let name = format!("tie {}, {}", word(q.a), word(q.b));
        let apart = |t: f64| {
            let at = w.at(t);
            at.state(q.a, q.p).zip(at.state(q.b, q.p)).map(|(a, b)| (a.g - b.g, a.s - b.s))
        };
        // the temperature where the two balance, by steps of the difference of their entropies
        let mut t = q.t[0];
        for _ in 0..50 {
            t += apart(t).map_or(f64::NAN, |(g, s)| g / s).clamp(-30.0, 30.0);
        }
        let g = apart(q.t[0]).map_or(f64::NAN, |x| x.0 / mole);
        out.push(match q.dg {
            Some(d) => (format!("{name}: g, kJ/mol"), q.t[0], q.p / 1e9, d[0] / mole, d[1] / mole, g),
            None => (format!("{name}: T, K"), q.t[0], q.p / 1e9, q.t[0], q.t[1], t),
        });
    }
    out
}

// ------------------------------------------------------------------------------------------- the tables

fn jsons(x: &[f64]) -> String {
    format!("[{}]", x.iter().map(|x| json(*x)).collect::<Vec<_>>().join(", "))
}
/// Twelve figures.
fn short(x: &[f64]) -> String {
    format!("[{}]", x.iter().map(|x| format!("{x:.11e}")).collect::<Vec<_>>().join(", "))
}
/// The steps of a line's table, and the temperatures of the table at the join.
const STEPS: usize = 130;
const JOINS: usize = 40;

/// The lines of a sheet: the two phases, and at equal steps between the line's ends `T`, `p` and both phases' `v`,
/// `s` and `u`.
fn tables(w: &Pressed, rungs: &[Rung]) -> Result<Vec<(Phase, Phase, Vec<[f64; 8]>)>, String> {
    let mut found: Vec<(Phase, Phase, Vec<(f64, f64)>)> = vec![];
    for r in rungs {
        // on the row of a meeting place one slot has no width, and the phases on its two sides meet there too
        let beside = r.slots.windows(2).map(|q| (q[0].0, q[1].0, q[0].2));
        let meet = r.slots.windows(3).filter(|q| q[1].1 == q[1].2).map(|q| (q[0].0, q[2].0, q[1].1));
        for (a, b, p) in beside.chain(meet).filter(|x| x.0 != Phase::Steam || r.t < w.water.tc) {
            match found.iter_mut().find(|x| x.0 == a && x.1 == b) {
                Some(x) => x.2.push((r.t, p)),
                None => found.push((a, b, vec![(r.t, p)])),
            }
        }
    }
    let mut out = vec![];
    for (a, b, places) in found.into_iter().filter(|x| x.2.len() > 1) {
        let (lo, hi) = (places[0].0, places[places.len() - 1].0);
        let mut table = vec![];
        for i in 0..=STEPS {
            let t = if i == STEPS { hi } else { lo + (hi - lo) * i as f64 / STEPS as f64 };
            let k = places.iter().skip(1).take(places.len() - 2).take_while(|x| x.0 < t).count();
            let ((t0, p0), (t1, p1)) = (places[k], places[k + 1]);
            let at = w.at(t);
            let p = at.balance(a, b, p0 + (p1 - p0) * (t - t0) / (t1 - t0))?;
            let none = |x: Phase| format!("at {t} K {} has no state on its line", x.name());
            let (x, y) = (at.state(a, p).ok_or_else(|| none(a))?, at.state(b, p).ok_or_else(|| none(b))?);
            table.push([t, p, x.v, x.s, x.u, y.v, y.s, y.u]);
        }
        out.push((a, b, table));
    }
    Ok(out)
}
/// The liquid at the join at one temperature: `T`, then the volume, the entropy, the energy and the stiffness by the
/// present function and by the one over the join. The second stiffness is of that function's own volumes, 20 and
/// 40 kPa over the join.
fn joined(w: &Pressed, t: f64) -> Option<[f64; 9]> {
    let (at, p, h) = (w.at(t), w.join, 2e4);
    let (under, over) = (at.state(Phase::Liquid, p)?, at.over(p)?);
    let k = w.water.fluid.at(t).slopes(1.0 / under.v).stiffness;
    let slope = (4.0 * at.over(p + h)?.v - at.over(p + 2.0 * h)?.v - 3.0 * over.v) / (2.0 * h);
    Some([t, under.v, under.s, under.u, k, over.v, over.s, over.u, -over.v / slope])
}
/// The spread of a number over the draws that have it, and how many have it.
fn spread(x: impl Iterator<Item = f64>) -> (f64, usize) {
    let x: Vec<f64> = x.filter(|x| x.is_finite()).collect();
    let m = x.iter().sum::<f64>() / x.len() as f64;
    let sum = x.iter().map(|y| (y - m) * (y - m)).sum::<f64>();
    (if x.len() < 2 { f64::NAN } else { (sum / (x.len() - 1) as f64).sqrt() }, x.len())
}
/// The list of a JSON file, an entry a line.
fn listed(x: impl Iterator<Item = String>) -> String {
    format!("[\n{}\n]", x.map(|x| format!("  {x}")).collect::<Vec<_>>().join(",\n"))
}
fn quoted(x: &[impl std::fmt::Debug]) -> String {
    x.iter().map(|x| format!("{x:?}")).collect::<Vec<_>>().join(", ")
}

fn main() {
    // a candidate that `refused` turns away says nothing
    let said = std::panic::take_hook();
    std::panic::set_hook(Box::new(move |x| {
        if !TRIED.load(std::sync::atomic::Ordering::Relaxed) {
            said(x)
        }
    }));
    let args: Vec<String> = std::env::args().skip(1).collect();
    let after = |flag: &str| args.iter().position(|a| a == flag).map(|i| args[i + 1].clone());
    let (Some(file), Some(over)) = (args.first(), args.get(1).filter(|a| !a.starts_with("--"))) else {
        println!("usage: sheet6b <readings.json> <pressed.json> [--out DIR] [--draws 20] [--no-sheet]");
        std::process::exit(2);
    };
    let refuse = |why: String| -> ! {
        println!("sheet6b: {why}");
        std::process::exit(1)
    };
    let read = |file: &str| std::fs::read_to_string(file).unwrap_or_else(|e| refuse(format!("{file}: {e}")));
    let j = Json::scan(&read(file)).0;
    let r = Readings::of(&j);
    let (q, mole) = (walks(&Json::scan(&read(over)).0, r.mass), 1e6 / r.mass);
    let region = |key: &str, x: f64| j.get("region").and_then(|q| q.get(key)).map_or(x, Json::num);
    let o = Laying { tmin: region("Tmin", 200.0), tmax: region("Tmax", 500.0), ..Laying::of(r.t0) };
    let near = Region { tmin: o.tmin, tmax: o.tmax, pmax: 1e6 * region("pmax", 60.0), wide: false };
    let folder = std::path::Path::new(over).parent().unwrap().to_str().unwrap().to_string();
    let out = after("--out").unwrap_or(folder);
    let draws: usize = after("--draws").map_or(20, |x| x.parse().unwrap());
    let no_sheet = args.iter().any(|a| a == "--no-sheet");

    // the present water, its form chosen as `sheet5v` chooses it: its own numbers and its sheet are the last trial
    let laid = std::cell::RefCell::new(None);
    let also = |w: &Water| {
        let tmin = w.coldest(o.tmin)?;
        numbers(&r, w, tmin)?;
        if !no_sheet {
            *laid.borrow_mut() = Some(fluid5v::lay(w, Laying { tmin, ..o.wider() })?);
        }
        Ok(())
    };
    let (w, [ridge, smooth], missed, turned) = water(&r, near, &also).unwrap_or_else(|e| refuse(e));
    if !turned.is_empty() {
        println!("the form that the readings name does not stand: {turned}");
    }
    let wide = w.fluid.n.len() - r.count.len() > TERMS;
    let o = Laying { tmin: w.coldest(o.tmin).unwrap_or_else(|e| refuse(e)), ..if wide { o.wider() } else { o } };
    let own = numbers(&r, &w, o.tmin).unwrap_or_else(|e| refuse(e));
    let (old, slabs) = (beside(&r, &w), clapeyron(&r, &w));

    // the pressed water, on the rows from its coldest one
    let present = Rc::new(w);
    let cold = q.cold.map_or(o.tmin, |t| t.min(o.tmin));
    let ends @ [cold, hot] = [present.coldest(cold).unwrap_or_else(|e| refuse(e)), o.tmax];
    let stood = refused(|| press(&present, &q, ends, true)).unwrap_or_else(|e| refuse(e));
    let w = &stood.water;
    let grid = |step: f64| -> Vec<f64> {
        let n = ((hot - cold) / step).ceil() as usize;
        (0..=n).map(|k| cold + (hot - cold) * k as f64 / n as f64).collect()
    };
    let sheet = (!no_sheet).then(|| {
        let old = laid.take().map_or_else(|| fluid5v::lay(&present, o), Ok).unwrap_or_else(|e| refuse(e));
        (fluid6b::lay(w, o, &old.rows, cold).unwrap_or_else(|e| refuse(e)), old)
    });
    let (events, rungs) = match &sheet {
        Some((s, _)) => (s.events.clone(), s.rungs.clone()),
        None => w.rungs(&grid(2.5)).unwrap_or_else(|e| refuse(e)),
    };
    let new = pressed(w, &events, ends, mole);

    // the draws: the present readings' as `sheet5v` makes them, and the pressed ones' from a seed of their own, over
    // the present water of the readings as they stand
    let (mut d, mut e) = (Draw(19), Draw(23));
    let (mut all, mut lost): (Vec<Vec<(String, &'static str, f64)>>, _) = (vec![], vec![]);
    let (mut told, mut fell): (Vec<Told>, _) = (vec![], vec![]);
    for _ in 0..draws {
        let (r, q) = (r.drawn(&mut d), redrawn(&q, &mut e));
        let one = water(&r, near, &|w| numbers(&r, w, o.tmin).map(|_| ()));
        match one.and_then(|w| numbers(&r, &w.0, o.tmin)) {
            Ok(x) => all.push(x),
            Err(e) => lost.push(e),
        }
        let one = refused(|| {
            let w = press(&present, &q, ends, false)?.water;
            Ok(pressed(&w, &w.events(&grid(5.0))?, ends, mole))
        });
        match one {
            Ok(x) => told.push(x),
            Err(e) => fell.push(e),
        }
    }

    let mut s = format!("{{\n\"law\": \"{}\",\n", j.at("law").text());
    if let Some((l, old)) = &sheet {
        let bytes = l.sheet.bytes();
        let at = format!("{out}/sheet6b.bin");
        std::fs::write(&at, &bytes).unwrap_or_else(|e| refuse(format!("{at}: {e}")));
        let (n, e, k, c) = (l.sheet.nodes.len(), l.sheet.elements.len(), l.rungs.len(), &l.columns);
        let (parted, [a, b, d], thick) = (l.parted.len(), c.ices, c.thick.len());
        let ([far, off], size) = (l.worst.map(|x| x.0), bytes.len());
        println!("sheet6b.bin: {n} nodes, {e} elements, {k} rows from {cold} to {hot} K, {size} bytes");
        println!("{parted} of the rows stand for a middle; {thick} densities of the liquid;");
        println!("    {a}, {b} and {d} steps in ices Ih, VI and VII");
        println!("the farthest middle is {far:.4} K off, and in the pressure {off:.3} of its bar");
        let turn = old.melt_turn.map_or("null".into(), |(t, p)| format!("[{t:?}, {:?}]", p / 1e6));
        let top = json(old.melt_top.unwrap_or(f64::NAN));
        let _ = write!(s, "\"sheet\": {{\"bytes\": {size}, \"nodes\": {n}, \"elements\": {e}, \"rows\": {k}, ");
        let _ = write!(s, "\"melting_leaves_by_the_top_at_K\": {top}, \"melting_turns_at_K_MPa\": {turn}, ");
        let _ = write!(s, "\"rows_for_a_middle\": {parted}, \"densities_of_the_liquid\": {thick}, ");
        let _ = write!(s, "\"steps_in_ices_Ih_VI_VII\": [{a}, {b}, {d}], \"farthest_middle_K\": {far:?}, ");
        let _ = writeln!(s, "\"farthest_middle_in_the_pressure_s_bar\": {off:?}}},");
    }
    let pmax = near.pmax / 1e6;
    let _ = writeln!(s, "\"region\": {{\"Tmin\": {cold:?}, \"Tmax\": {hot:?}, \"pmax\": {pmax:?}}},");
    let _ = writeln!(s, "\"join\": {:?},\n\"top\": {:?},", w.join, w.top);
    let _ = write!(s, "\"draws\": {{\"made\": {draws}, \"stood\": {}, ", all.len());
    let _ = writeln!(s, "\"lost\": [{}]}},", quoted(&lost));
    let of = "the pressed readings alone, over the present water of the readings as they stand";
    let _ = write!(s, "\"pressed_draws\": {{\"made\": {draws}, \"stood\": {}, \"of\": \"{of}\", ", told.len());
    let _ = writeln!(s, "\"lost\": [{}]}},", quoted(&fell));

    // the numbers: the present water's, then the pressed one's
    let by_name = |l: &[(String, &'static str, f64)], name: &str| {
        l.iter().find(|x| x.0 == name).map_or(f64::NAN, |x| x.2)
    };
    let mut lines = vec![];
    for (name, unit, x) in &own {
        let (dx, n) = spread(all.iter().map(|l| by_name(l, name)));
        lines.push((name, unit, *x, dx, n));
    }
    let many = lines.len();
    for (name, unit, x) in &new.0 {
        let (dx, n) = spread(told.iter().map(|l| by_name(&l.0, name)));
        lines.push((name, unit, *x, dx, n));
    }
    let number = |&(name, unit, x, dx, n): &(&String, &&str, f64, f64, usize)| {
        let (x, dx) = (json(x), json(dx));
        format!("  \"{name}\": {{\"value\": {x}, \"error\": {dx}, \"unit\": \"{unit}\", \"draws\": {n}}}")
    };
    let _ = writeln!(s, "\"numbers\": {{\n{}\n}},", lines.iter().map(number).collect::<Vec<_>>().join(",\n"));
    let flow: Vec<f64> = FLOW.iter().map(|k| by_name(&own, &format!("flow {k}"))).collect();
    let _ = writeln!(s, "\"flow\": {},", jsons(&flow));
    // the readings beside the functions, both waters'
    let side = |x: &(String, f64, f64, f64, f64, f64), by: &str| {
        let (what, t, y, x, dx, f) = x;
        let z = json((f - x) / dx);
        let head = format!("{{\"what\": \"{what}\", \"T\": {t:?}, \"{by}\": {y:?}");
        format!("{head}, \"read\": {x:?}, \"error\": {dx:?}, \"function\": {}, \"errors_apart\": {z}}}", json(*f))
    };
    let _ = writeln!(s, "\"readings\": {},", listed(old.iter().map(|x| side(x, "rho"))));
    let its = aside(w, &q, mole);
    let _ = writeln!(s, "\"pressed_readings\": {},", listed(its.iter().map(|x| side(x, "p"))));
    if let Some((t, c, f)) = slabs {
        let name = "heat_of_boiling_from_the_slabs";
        let _ = writeln!(s, "\"{name}\": {{\"T\": {t:?}, \"slabs\": {c:?}, \"function\": {f:?}}},");
    }

    // the functions
    let (f, i) = (&w.water.fluid, w.water.ice);
    let _ = write!(s, "\"fluid\": {{\"n\": {}, ", jsons(&f.n));
    if wide {
        let t: Vec<String> = f.terms.iter().map(|t| format!("[{}, {}, {}]", t.0, t.1, t.2)).collect();
        let _ = write!(s, "\"terms\": [{}], ", t.join(", "));
    }
    let _ = write!(s, "\"left_out\": {missed:?}, \"T0\": {:?}, \"ridge\": {ridge:?}, \"smooth\": {smooth:?}, ", f.t0);
    let _ = write!(s, "\"rho1\": {RHO_1:?}, \"Rg\": {:?}, \"Tc\": {:?}, ", f.rg, w.water.tc);
    let _ = writeln!(s, "\"rhoc\": {:?}, \"pc\": {:?}, \"pt\": {:?}}},", w.water.rc, w.water.pc, w.water.pt);
    let _ = write!(s, "\"ice\": {{\"tm\": {:?}, \"e\": {:?}, \"c\": {:?}, \"s\": {:?}, ", i.tm, i.e, i.c, i.s);
    let _ = writeln!(s, "\"v\": {:?}, \"t1\": {:?}, \"b\": {:?}, \"k\": {:?}}},", i.v, i.t1, i.b, i.k);
    let form = |x: &Tried| {
        let turned = if x.turned.is_empty() { "null".into() } else { format!("{:?}", x.turned) };
        let [a, b] = [0, 1].map(|k| jsons(&x.over.c[k]));
        format!("{{\"C2\": {a}, \"C3\": {b}, \"left_out\": {}, \"turned\": {turned}}}", json(x.left_out))
    };
    let taken = &stood.forms[stood.taken];
    // the present function's isotherms over the join, on the rows whose liquid reaches it
    let rises = stood.rises.iter().filter(|x| x.to > 0.0);
    let cold = rises.clone().map(|x| x.t).fold(f64::INFINITY, f64::min);
    let least = rises.min_by(|a, b| a.slope.total_cmp(&b.slope)).unwrap_or(&stood.rises[0]);
    let Rise { t, slope, rho, .. } = *least;
    let [a, b] = [0, 1].map(|k| jsons(&taken.over.c[k]));
    let _ = write!(s, "\"liquid_over\": {{\"P0\": {P0:?}, \"middle\": {MID:?}, \"C2\": {a}, \"C3\": {b}, ");
    let _ = writeln!(s, "\"left_out\": {},", json(taken.left_out));
    let _ = write!(s, " \"least_slope\": {{\"value\": {}, \"T\": {}, \"rho\": {}, ", json(slope), json(t), json(rho));
    let _ = writeln!(s, "\"from_K\": {}, \"to_Pa\": {:?}}},", json(cold), least.to);
    let _ = writeln!(s, " \"forms\": {}}},", listed(stood.forms.iter().map(form)));
    println!("the present function's least slope dp/dρ from the join to {} GPa, {cold} K and warmer:", SEEN / 1e9);
    println!("    {} kPa·m³/kg, at {t} K and {} kg/m³", tell(slope / 1e3), tell(rho));
    println!("the liquid over the join: C2 {a}, C3 {b};");
    println!("    the rows left out are missed by {} errors", tell(taken.left_out));
    let (mut ices, mut nowhere) = (vec![], vec![]);
    for ((x, i), key) in ICES.iter().zip(&stood.ices).zip(["vi", "vii"]) {
        let Some(f) = i else {
            ices.push(format!(" \"{key}\": null"));
            continue;
        };
        // where the ice stands at the least pressure
        let on = rungs.iter().flat_map(|r| r.slots.iter().filter(|s| s.0 == *x).map(|s| (s.1, r.t)));
        let least = on.min_by(|a, b| a.0.total_cmp(&b.0));
        let (i, mut o) = (&f.ice, format!(" \"{key}\": {{\"T\": {:?}, \"p\": {:?}, ", f.ice.t, f.ice.p));
        let _ = write!(o, "\"v0\": {:?}, \"a1\": {:?}, \"a2\": {:?}, \"k0\": {:?}, ", i.v0, i.a1, i.a2, i.k0);
        let _ = write!(o, "\"k1\": {:?}, \"gain\": {:?}, \"h0\": {:?}, \"c0\": {:?}, ", i.k1, i.gain, i.h0, i.c0);
        let _ = write!(o, "\"c1\": {:?}, \"s0\": {:?}, \"free\": [{}], ", i.c1, i.s0, quoted(&f.free));
        let _ = write!(o, "\"left_out\": {}, \"h0_error\": {:?}, ", json(f.left_out), f.dh);
        let from = least.map_or("null".into(), |(p, t)| format!("{{\"p\": {p:?}, \"T\": {t:?}}}"));
        let _ = write!(o, "\"stands_from\": {from}}}");
        ices.push(o);
        let free = if f.free.is_empty() { "no number".into() } else { f.free.join(", ") };
        let missed = tell(f.left_out);
        println!("{}: the rows give {free} beside the five; those left out are missed by {missed} errors", x.name());
        match least {
            None => {
                nowhere.push(x.name());
                println!("{} stands nowhere on the sheet", x.name());
            }
            Some((p, t)) => {
                let under = if p < w.join { ", under the join: the present water does not stand there" } else { "" };
                println!("{} stands from {} GPa, at {} K{under}", x.name(), tell(p / 1e9), tell(t));
            }
        }
    }
    let _ = writeln!(s, "\"ices\": {{\n{}\n}},", ices.join(",\n"));

    // the places of three phases, the lines' ends and the lines
    for (key, three) in [("lines", true), ("ends", false)] {
        let mut out = vec![];
        for (e, (name, t, p)) in events.iter().zip(&new.1).filter(|x| x.0.c.is_some() == three) {
            // a water that has two such places holds the nearer one
            let its = |l: &Told| {
                let near = |x: &&(String, f64, f64)| (x.1 - t).abs();
                let q = l.1.iter().filter(|x| x.0 == *name).min_by(|a, b| near(a).total_cmp(&near(b)));
                q.map_or([f64::NAN; 2], |x| [x.1, x.2 / 1e9])
            };
            let mut by = [0, 1].map(|k| spread(told.iter().map(|l| its(l)[k])));
            if *t == w.water.ice.tm {
                // the present water's own place holds that water's own errors
                by = [("triple temperature", 1.0), ("triple pressure", 1e-3)]
                    .map(|(name, of)| spread(all.iter().map(|l| of * by_name(l, name))));
            }
            let ([(dt, n), (dp, _)], p) = (by, p / 1e9);
            let how = if three { "" } else { "by the top: " };
            println!("{how}{name}: {} ± {} K, {} ± {} GPa", tell(*t), tell(dt), tell(p), tell(dp));
            let codes = [Some(e.a), Some(e.b), e.c].into_iter().flatten().map(|x| x.code() as f64);
            let codes: Vec<String> = codes.map(|x| x.to_string()).collect();
            let one = |x: f64, dx: f64, unit: &str| {
                format!("{{\"value\": {x:?}, \"error\": {}, \"unit\": \"{unit}\"}}", json(dx))
            };
            let (t, p) = (one(*t, dt, "K"), one(p, dp, "GPa"));
            let head = format!("{{\"name\": \"{name}\", \"phases\": [{}]", codes.join(", "));
            out.push(format!("{head}, \"T\": {t}, \"p\": {p}, \"draws\": {n}}}"));
        }
        let _ = writeln!(s, "\"{key}\": {},", listed(out.into_iter()));
    }
    let _ = writeln!(s, "\"stands_nowhere\": [{}],", quoted(&nowhere));
    let table = |(a, b, t): &(Phase, Phase, Vec<[f64; 8]>)| {
        let rows: Vec<String> = t.iter().map(|x| format!("  {}", short(x))).collect();
        format!("{{\"phases\": [{}, {}], \"at\": [\n{}]}}", a.code(), b.code(), rows.join(",\n"))
    };
    let lines_of = tables(w, &rungs).unwrap_or_else(|e| refuse(e));
    let _ = writeln!(s, "\"line_tables\": {},", listed(lines_of.iter().map(table)));
    let at = |k: usize| joined(w, cold + (hot - cold) * k as f64 / (JOINS - 1) as f64);
    let _ = writeln!(s, "\"at_the_join\": {}\n}}", listed((0..JOINS).filter_map(at).map(|x| jsons(&x))));

    for &(name, unit, x, dx, _) in &lines[many..] {
        println!("{name:<56}{:>12} ± {:<11}{unit}", tell(x), tell(dx));
    }
    let mut far = 0;
    for (what, t, p, x, dx, f) in &its {
        if !(((f - x) / dx).abs() <= if what.starts_with("tie") { 2.0 } else { 3.0 }) {
            far += 1;
            println!("too far: {what} at {t} K and {p} GPa: read {}, the function {}", tell(*x), tell(*f));
        }
    }
    println!("{} pressed readings, {far} of them too far from the functions;", its.len());
    println!("    {} of {draws} draws of them stood", told.len());
    let at = format!("{out}/sheet6b.json");
    std::fs::write(&at, s).unwrap_or_else(|e| refuse(format!("{at}: {e}")));
}

/// Five figures.
fn tell(x: f64) -> String {
    if !x.is_finite() {
        "none".into()
    } else if x != 0.0 && x.abs() < 1e-3 {
        format!("{x:.3e}")
    } else {
        format!("{x:.*}", (4 - x.abs().max(1.0).log10().floor() as i32).max(0) as usize)
    }
}
