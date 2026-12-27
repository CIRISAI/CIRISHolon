//! Line hot (issue #552, `engine/kernel/water_runs/notes/HOT.md`, task 4): `examples/sheet5v.rs` with one reading
//! more, `critical`, the critical point that slabs read by the universal law
//! (`engine/kernel/water_runs/hot/read5h.mjs`). The fluid's function is held to it: its push there is the read one,
//! and its isotherm there has no slope and no curve. Every other line is that file's, and that file stands byte for
//! byte. The files it writes keep their names, `sheet5v.bin` and `sheet5v.json`.
//!
//! ```text
//!   "critical": {"T": [650, 3], "rho": [0.33, 0.01], "p": [24, 2]}     K, g/cm³, MPa; left out or read
//! ```
//!
//! **The errors of the hold.** A van der Waals fluid's isotherm at its critical density has the slope
//! `(9/4) (T − Tc)/T` of `RT`, and at its critical temperature the curve `(27/8) (ρ − ρc)/ρc` of `RT/ρc`. The
//! slope is held within the first at the critical temperature's error, the curve within the second at the critical
//! density's, and the push within its own error. In a draw the three are drawn again as every reading is.
//!
//! Makes the cube's sheet from the walk's readings (`engine/kernel/briefs/SHEET.md`, B6 to B8): the fluid's
//! numbers, ice tied to the fluid's line, `sheet5v.bin` in the format of S5p's reader, and `sheet5v.json`, the
//! water's own numbers with their errors.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example sheet5h -- <readings.json>
//!     [--out DIR] [--draws 20] [--no-sheet] [--wide]
//! ```
//!
//! **The readings**, one JSON file. A pair `[x, dx]` is a value and its error. No reading is a number of real
//! water's.
//!
//! ```text
//! { "law":  "law 3",                     the law's name, copied to the numbers
//!   "T0":   310,                         K, where a slab goes to one fluid
//!   "mass": 18.0,                        g/mol, the molecule's
//!   "W1": [ {"T": 500, "rho": [0.03, 0.0001], "p": [6.1, 0.1], "e": [5.2, 0.1]}, ... ],   g/cm³, MPa, kJ/mol; the
//!                                                                                    energy where it is read
//!   "B":  [ {"T": 500, "B": [-169, 2]}, ... ],               cm³/mol, the pairs' own second virial; left out or read
//!   "R3": [ {"T": 270, "rho": [0.72, 0.006], "e": [-20.1, 0.08], "p": 1.0}, ... ],   kJ/mol; without a p, 1 MPa
//!   "W2": [ {"T": 250, "p": [0.6, 0.1], "rhoL": [0.81, 0.01], "join": false}, ... ], slabs; "join": one of the fit's
//!   "R1": {"T": 60, "rho": [0.908, 0.002], "K": [12.9, 0.5]},                        ice at no pressure: g/cm³, GPa
//!   "R2": [ {"T": 160, "e": [-32.1, 0.02]}, {"T": 200, "e": [-30.1, 0.02]}, ... ],   ice's; the two warmest are read
//!   "W4": {"share": 1.9, "rows": [ {"T": 100, "rise": [7.93, 0.02]}, ... ]},         Å; `share`: held over free
//!   "R7": [250, 5],                      K, where ice's front stands
//!   "flow": {"kIce": [1.4, 0.2], "kLiq": [0.8, 0.1], "kVap": [0.043, 0.004],         W/m/K, R5's, R4's, W3's
//!            "cIce": null, "cLiq": null, "cVap": null},                              J/kg/K; null is formed here
//!   "count": {"fluid": {"terms": [[1, 1, 0], ...], "d": [0.1, ...]}},                what the nuclei's counts add to the
//!                                                                                    fluid's a/RT; left out or read
//!   "form": {"terms": 80, "ridge": 0.01, "smooth": 0.03},                            another sheet's; left out or read
//!   "region": {"Tmin": 200, "Tmax": 500, "pmax": 60} }                               K, K, MPa; these if left out
//! ```
//!
//! The coldest row stands higher than `Tmin` where steam on its line is thinner than the reader can hold, 1e-7 kg/m³.
//!
//! **The form.** The brief's 20 numbers stand where they hold the readings left out of the fit within 1.5 errors, and
//! for every water whose `R3` spans less than 1.5 times its coldest temperature. Another water takes one of the wider
//! forms of `fluid5v::WIDE`: the form and the ridge whose error on the readings left out is the least, of those that
//! leave the fluid one dome and one sound sheet. Where none does, the 20 stand if they can. `--wide` takes the wider
//! forms with no trial of the 20.
//!
//! **Readings in counts** hold what the count adds, and name the form of the classical sheet. That sum stands in the
//! fluid with its own numbers, the named form is tried first, and it is fitted to what the sum leaves of the readings.
//! The two sheets then differ by the count, and not by what two fits make of the same scatter.
//!
//! An energy is a molecule's whole energy, its motion's with it, and 0 is molecules at rest far from each other.
//!
//! **The numbers.** `numbers` holds each as `{value, error, unit, draws}`. The readings are drawn again within their
//! errors, 20 times, and `error` is the spread over the draws that have the number. `flow` holds `f_law`'s six in its
//! order. `readings` holds each reading beside the function, in its own errors. `fluid` and `ice` hold the two
//! functions.
#[allow(dead_code)]
mod fluid5h;
use fluid5h::*;
use std::fmt::Write as _;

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
    /// The critical point that slabs read: K, g/cm³, MPa.
    critical: Option<[Pair; 3]>,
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
            critical: j.get("critical").map(|c| ["T", "rho", "p"].map(|k| c.at(k).pair())),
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
        r.critical.iter_mut().flatten().for_each(&mut move_it);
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
    if let Some([t, rho, p]) = r.critical {
        let (at, d) = (1e3 * rho[0], rho[1] / rho[0]);
        q.push(Reading::Pressure { rho: at, t: t[0], p: 1e6 * p[0], dp: (1e6 * p[1]).max(LEAST_DP), drho: 0.0 });
        q.push(Reading::Flat {
            rho: at,
            t: t[0],
            ds: (2.25 * t[1] / t[0]).max(LEAST_FLAT),
            dc: (3.375 * RHO_1 / at * d).max(LEAST_FLAT),
        });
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
/// The least error of the held isotherm's slope and of its curve.
const LEAST_FLAT: f64 = 1e-4;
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
    if let Some([t, rho, p]) = r.critical {
        out.push(("critical T, K".into(), t[0], rho[0], t[0], t[1], w.tc));
        out.push(("critical rho, g/cm3".into(), t[0], rho[0], rho[0], rho[1], w.rc / 1e3));
        out.push(("critical p, MPa".into(), t[0], rho[0], p[0], p[1], w.pc / 1e6));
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
    let Some(file) = args.first().filter(|a| !a.starts_with("--")) else {
        println!("usage: sheet5h <readings.json> [--out DIR] [--draws 20] [--no-sheet] [--wide]");
        std::process::exit(2);
    };
    let refuse = |why: String| -> ! {
        println!("sheet5h: {why}");
        std::process::exit(1)
    };
    let text = std::fs::read_to_string(file).unwrap_or_else(|e| refuse(format!("{file}: {e}")));
    let j = Json::scan(&text).0;
    let r = Readings::of(&j);
    let region = |key: &str, x: f64| j.get("region").and_then(|q| q.get(key)).map_or(x, Json::num);
    let o = Laying { tmin: region("Tmin", 200.0), tmax: region("Tmax", 500.0), ..Laying::of(r.t0) };
    let pmax = 1e6 * region("pmax", 60.0);
    let out =
        after("--out").unwrap_or_else(|| std::path::Path::new(file).parent().unwrap().to_str().unwrap().to_string());
    let draws: usize = after("--draws").map_or(20, |x| x.parse().unwrap());

    let wide = args.iter().any(|a| a == "--wide");
    let near = Region { tmin: o.tmin, tmax: o.tmax, pmax, wide };
    let no_sheet = args.iter().any(|a| a == "--no-sheet");
    // its own numbers and the sheet itself are the last trial of a wider form
    let laid = std::cell::RefCell::new(None);
    let also = |w: &Water| {
        let tmin = w.coldest(o.tmin)?;
        numbers(&r, w, tmin)?;
        if !no_sheet {
            *laid.borrow_mut() = Some(lay(w, Laying { tmin, ..o.wider() })?);
        }
        Ok(())
    };
    let (w, [ridge, smooth], missed, turned) = water(&r, near, &also).unwrap_or_else(|e| refuse(e));
    if !turned.is_empty() {
        println!("the form that the readings name does not stand: {turned}");
    }
    let o = Laying { tmin: w.coldest(o.tmin).unwrap_or_else(|e| refuse(e)), ..o };
    let own = numbers(&r, &w, o.tmin).unwrap_or_else(|e| refuse(e));
    // the draws
    let (mut d, mut all, mut lost) = (Draw(19), vec![], vec![]);
    for _ in 0..draws {
        let q = r.drawn(&mut d);
        match water(&q, near, &|w| numbers(&q, w, o.tmin).map(|_| ())).and_then(|w| numbers(&q, &w.0, o.tmin)) {
            Ok(x) => all.push(x),
            Err(e) => lost.push(e),
        }
    }
    let spread = |k: usize| {
        // by the name, for a draw whose critical point stands lower has fewer places of the line
        let its = |q: &Vec<_>| q.iter().find(|x: &&(String, &str, f64)| x.0 == own[k].0).map(|x| x.2);
        let x: Vec<f64> = all.iter().filter_map(its).filter(|x| x.is_finite()).collect();
        let m = x.iter().sum::<f64>() / x.len() as f64;
        (
            if x.len() < 2 {
                f64::NAN
            } else {
                (x.iter().map(|y| (y - m) * (y - m)).sum::<f64>() / (x.len() - 1) as f64).sqrt()
            },
            x.len(),
        )
    };

    let mut s = format!("{{\n\"law\": \"{}\",\n", j.at("law").text());
    if !no_sheet {
        let sheet = laid.take().map_or_else(|| lay(&w, o), Ok).unwrap_or_else(|e| refuse(e));
        let bytes = sheet.bytes();
        let at = format!("{out}/sheet5v.bin");
        std::fs::write(&at, &bytes).unwrap_or_else(|e| refuse(format!("{at}: {e}")));
        let (n, e, k) = (sheet.nodes.len(), sheet.elements.len(), sheet.rows.len());
        println!(
            "sheet5v.bin: {n} nodes, {e} elements, {k} rows from {} to {} K, {} bytes",
            o.tmin,
            o.tmax,
            bytes.len()
        );
        let turn = sheet.melt_turn.map_or("null".into(), |(t, p)| format!("[{t:?}, {:?}]", p / 1e6));
        let top = json(sheet.melt_top.unwrap_or(f64::NAN));
        let _ = writeln!(s, "\"sheet\": {{\"bytes\": {}, \"nodes\": {n}, \"elements\": {e}, \"rows\": {k}, \"melting_leaves_by_the_top_at_K\": {top}, \"melting_turns_at_K_MPa\": {turn}}},", bytes.len());
    }
    let _ =
        writeln!(s, "\"region\": {{\"Tmin\": {:?}, \"Tmax\": {:?}, \"pmax\": {:?}}},", o.tmin, o.tmax, pmax / 1e6);
    let _ = writeln!(
        s,
        "\"draws\": {{\"made\": {draws}, \"stood\": {}, \"lost\": [{}]}},",
        all.len(),
        lost.iter().map(|e| format!("{e:?}")).collect::<Vec<_>>().join(", ")
    );
    s += "\"numbers\": {\n";
    for (k, (name, unit, x)) in own.iter().enumerate() {
        let (dx, n) = spread(k);
        let _ = writeln!(
            s,
            "  \"{name}\": {{\"value\": {}, \"error\": {}, \"unit\": \"{unit}\", \"draws\": {n}}}{}",
            json(*x),
            json(dx),
            if k + 1 < own.len() { "," } else { "" }
        );
        if !name.starts_with("line") || name.ends_with("pressure") {
            println!("{name:<44}{:>12} ± {:<11}{unit}", tell(*x), tell(dx));
        }
    }
    let flow: Vec<String> =
        FLOW.iter().map(|k| json(own.iter().find(|x| x.0 == format!("flow {k}")).unwrap().2)).collect();
    let _ = writeln!(s, "}},\n\"flow\": [{}],\n\"readings\": [", flow.join(", "));
    let side = beside(&r, &w);
    let mut far = 0;
    for (k, (what, t, rho, x, dx, f)) in side.iter().enumerate() {
        let z = (f - x) / dx;
        if z.abs() <= 3.0 {
        } else {
            far += 1;
            println!("over 3 errors: {what} at {t} K and {rho} g/cm3: read {}, the function {}", tell(*x), tell(*f));
        }
        let _ = writeln!(s, "  {{\"what\": \"{what}\", \"T\": {t:?}, \"rho\": {rho:?}, \"read\": {x:?}, \"error\": {dx:?}, \"function\": {}, \"errors_apart\": {}}}{}", json(*f), json(z), if k + 1 < side.len() { "," } else { "" });
    }
    println!("{} readings, {far} of them over 3 errors from the function, by {} numbers{}, the ridge {ridge:?} and the smoothness {smooth:?}; the readings left out are missed by {missed:.2} errors; {} of {draws} draws stood", side.len(), w.fluid.n.len() - r.count.len(), if r.count.is_empty() { String::new() } else { format!(" and the count's {}", r.count.len()) }, all.len());
    s += "],\n";
    if let Some((t, c, f)) = clapeyron(&r, &w) {
        println!(
            "the heat of boiling at {} K: {} kJ/mol by Clapeyron from the slabs, {} by the function",
            tell(t),
            tell(c),
            tell(f)
        );
        let _ = writeln!(
            s,
            "\"heat_of_boiling_from_the_slabs\": {{\"T\": {t:?}, \"slabs\": {c:?}, \"function\": {f:?}}},"
        );
    }
    let n: Vec<String> = w.fluid.n.iter().map(|x| format!("{x:?}")).collect();
    // a wider form names its terms, `[i, j, c]` each
    let terms = if w.fluid.n.len() > TERMS {
        let t: Vec<String> = w.fluid.terms.iter().map(|t| format!("[{}, {}, {}]", t.0, t.1, t.2)).collect();
        format!(" \"terms\": [{}],", t.join(", "))
    } else {
        String::new()
    };
    let _ = writeln!(s, "\"fluid\": {{\"n\": [{}],{terms} \"left_out\": {missed:?}, \"T0\": {:?}, \"ridge\": {ridge:?}, \"smooth\": {smooth:?}, \"rho1\": {RHO_1:?}, \"Rg\": {:?}, \"Tc\": {:?}, \"rhoc\": {:?}, \"pc\": {:?}, \"pt\": {:?}}},", n.join(", "), w.fluid.t0, w.fluid.rg, w.tc, w.rc, w.pc, w.pt);
    let i = w.ice;
    let _ = writeln!(s, "\"ice\": {{\"tm\": {:?}, \"e\": {:?}, \"c\": {:?}, \"s\": {:?}, \"v\": {:?}, \"t1\": {:?}, \"b\": {:?}, \"k\": {:?}}}\n}}", i.tm, i.e, i.c, i.s, i.v, i.t1, i.b, i.k);
    let at = format!("{out}/sheet5v.json");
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
