//! HAND-5's matrix-level gates (`holon-unify`'s example `hand5_checks`, included whole) on HAND-8's forms
//! (`conformance/unify/HAND8_STAKE.md` section 3: G-W0 to G-W9 on each read form). Every carrier takes the form's mass `m`, `m1_a`,
//! `m2_a` from `mass8` with the instrument's own hop list (`hand1::build_list(0)`) and `sincos` (`loop1`), the functions G-M0 pins bit
//! for bit to the kernel; G-W3's Ward weighting is `Mass8::m1_ward`. Form 0 is HAND-5's carrier, every bit as frozen.
//!
//! `cargo run --release -p holon-kernel-ref --example hand5_checks_forms -- <points dir> --form 0|3|5 [strengths]`

#[path = "../../holon-unify/examples/hand5_checks.rs"]
#[allow(dead_code)]
mod checks;

use holon_kernel_ref::mass8::Mass8;
use holon_kernel_ref::{hand1, loop1};
use holon_unify::hand5::{Carrier, FormMass};
use std::rc::Rc;

struct Form8 {
    form: i32,
    lam: f64,
    hops: Vec<(usize, f64)>,
}

impl Form8 {
    fn m8(&self) -> Mass8<'_> {
        Mass8 { form: self.form, lam: self.lam, plant_pm0: false, list: &self.hops, sincos: loop1::sincos }
    }
}

impl FormMass for Form8 {
    fn m(&self, k: [f64; 3]) -> f64 {
        self.m8().m(k)
    }
    fn m1(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        self.m8().m1(a, l, p)
    }
    fn m2(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        self.m8().m2(a, l, p)
    }
    fn m1_ward(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        self.m8().m1_ward(a, l, p)
    }
}

fn main() {
    let (dir, form, lams) = checks::parse_args();
    let hops: Vec<(usize, f64)> = hand1::build_list(0).0.iter().map(|s| (s.axis, s.alpha)).collect();
    let mk = move |lam: f64, pl, rev, both| {
        let c = Carrier::new(lam, pl, rev, both);
        if form == 0 {
            c
        } else {
            c.with_form(Rc::new(Form8 { form, lam, hops: hops.clone() }))
        }
    };
    checks::run(&dir, &lams, form, &mk);
}
