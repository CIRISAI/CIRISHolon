//! Writes `engine/kernel/pins4a.json`, the scripts of `kernel/briefs/NITROGEN.md` (B3) run on the two referees,
//! `lim4.rs` within `S4A` and `wide4.rs` within `S4K`, and the two tables, `src_s4a/98b_table4a.wat` and
//! `src_s4k/98b_table4k.wat`. `engine/kernel/PINS4A_SHAPE.md` says what stands in them.
//!
//! With `--table` it writes the tables alone. `--to DIR` writes into another folder. `--print` runs the scripts,
//! prints what stands after each solve and writes nothing.

use holon_kernel_ref::{lim4, wide4};

type Job<'a> = Box<dyn FnOnce() -> String + Send + 'a>;

/// The jobs four at a time, each one's answer in its place.
fn side_by_side(jobs: Vec<Job>) -> Vec<String> {
    let many = jobs.len();
    let list = std::sync::Mutex::new(jobs.into_iter().enumerate().collect::<Vec<_>>());
    let done = std::sync::Mutex::new(vec![String::new(); many]);
    std::thread::scope(|s| {
        for _ in 0..4 {
            s.spawn(|| loop {
                // the last script, the whole place, is the longest and goes first
                let Some((i, job)) = list.lock().unwrap().pop() else { return };
                let said = job();
                done.lock().unwrap()[i] = said;
            });
        }
    });
    done.into_inner().unwrap()
}

fn told(name: &str, call: &str, why: Option<i32>, functions: i32, level: &[[f64; 4]; 7], start: f64) {
    match why {
        Some(code) => println!("{name} {call}: refused, code {code}"),
        None => println!("{name} {call}: {functions} functions, {:.2} s, {level:.10?}", wide4::clock() - start),
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let has = |name: &str| args.iter().position(|a| a == name);
    let (a, k) = (lim4::scripts_a(), wide4::scripts_k());
    if has("--print").is_some() {
        for (name, calls) in &a {
            let mut r = lim4::Lim4::within(lim4::S4A);
            for &c in calls {
                let (start, was) = (wide4::clock(), r.head.refusals);
                let ret = lim4::run(&mut r, c);
                let why = (r.head.refusals > was).then_some(r.head.why);
                if why.is_some() || (ret == 1 && !matches!(c, lim4::Call::Atom(..))) {
                    told(&format!("s4a {name}"), &format!("{c:?}"), why, r.head.functions, &r.head.level, start);
                }
            }
        }
        for (name, calls) in &k {
            let mut r = wide4::Wide4::within(wide4::S4K);
            for &c in calls {
                let (start, was) = (wide4::clock(), r.head.refusals);
                let ret = wide4::run(&mut r, c);
                let why = (r.head.refusals > was).then_some(r.head.why);
                if why.is_some() || (ret == 1 && !matches!(c, wide4::Call::Atom(..))) {
                    told(&format!("s4k {name}"), &format!("{c:?}"), why, r.head.functions, &r.head.level, start);
                }
            }
        }
        return;
    }
    let kernel = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel").to_string();
    let to = has("--to").map_or(kernel, |i| args[i + 1].clone());
    for (dir, name, table) in
        [("src_s4a", "98b_table4a.wat", lim4::table_wat_a()), ("src_s4k", "98b_table4k.wat", wide4::table_wat_k())]
    {
        std::fs::create_dir_all(format!("{to}/{dir}")).expect("make the folder");
        std::fs::write(format!("{to}/{dir}/{name}"), &table).expect("write the table");
        println!("wrote {to}/{dir}/{name}, {} bytes", table.len());
    }
    if has("--table").is_some() {
        return;
    }
    fn timed(name: String, f: impl FnOnce() -> String) -> String {
        let start = wide4::clock();
        let said = f();
        println!("{name}: {:.1} s", wide4::clock() - start);
        said
    }
    let mut jobs: Vec<Job> = Vec::new();
    for (name, calls) in &a {
        jobs.push(Box::new(move || timed(format!("s4a {name}"), || lim4::records_in(lim4::S4A, calls))));
    }
    for (name, calls) in &k {
        jobs.push(Box::new(move || timed(format!("s4k {name}"), || wide4::records_in(wide4::S4K, calls))));
    }
    // the two whole places first
    let last = jobs.remove(a.len() - 1);
    jobs.push(last);
    let mut done = side_by_side(jobs);
    let place = done.pop().expect("the whole place");
    done.insert(a.len() - 1, place);
    let (of_a, of_k) = done.split_at(a.len());
    let pins = format!("{{\"s4a\":{},\"s4k\":{}}}\n", lim4::pins_of(&a, of_a), wide4::pins_of(&k, of_k));
    std::fs::write(format!("{to}/pins4a.json"), &pins).expect("write pins4a.json");
    println!("wrote {to}/pins4a.json, {} bytes", pins.len());
}
