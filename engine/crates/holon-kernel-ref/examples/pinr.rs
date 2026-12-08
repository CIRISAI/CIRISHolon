//! SPEC_S1X amendment 2 (lane R): writes `kernel/pinsr.json`, section 6's scripts with every f64 the host writes as bits and the
//! referee's results in kernel mode, one per call. `gater.mjs` replays the calls on the kernel and compares.
//! usage: pinr [--kernel-dir <path>] [--scripts trig,block,read,refuse]
use holon_kernel_ref::walkr::record::{block_script, read_script, refuse_script, run, trig_script, Call, Res};
use holon_kernel_ref::walkr::{Mode, C};
use holon_kernel_ref::walkx::trig;
use std::fmt::Write as _;

fn hx(x: f64) -> String {
    format!("{:x}", x.to_bits())
}
fn cv(v: &[C]) -> String {
    v.iter().map(|c| format!("{} {}", hx(c.re), hx(c.im))).collect::<Vec<_>>().join(" ")
}
pub fn call_json(c: &Call) -> String {
    match c {
        Call::Subs(list, n) => format!("[\"subs\",{},\"{}\"]", n, list.iter().map(|(a, s)| format!("{} {}", hx(*a), hx(*s))).collect::<Vec<_>>().join(" ")),
        Call::Block(l, k, p, ax) => format!("[\"block\",{},\"{} {} {}\",{},\"{} {} {}\"]", l, hx(k[0]), hx(k[1]), hx(k[2]), p, hx(ax[0]), hx(ax[1]), hx(ax[2])),
        Call::Vec(v) => format!("[\"vec\",\"{}\"]", cv(v)),
        Call::Pure => "[\"pure\"]".into(),
        Call::RhoSet(r) => format!("[\"rhoset\",\"{}\"]", cv(r)),
        Call::Walk => "[\"walk\"]".into(),
        Call::Read(ch, s, h) => format!("[\"read\",{},{},\"{}\"]", ch, s, hx(*h)),
        Call::Fid => "[\"fid\"]".into(),
        Call::Deriv(ch, s) => format!("[\"deriv\",{},{}]", ch, s),
        Call::FidOut => "[\"fidout\"]".into(),
        Call::Branch(i, s, h) => format!("[\"branch\",{},{},\"{}\"]", i, s, hx(*h)),
        Call::PinRho => "[\"pinrho\"]".into(),
        Call::PinOut => "[\"pinout\"]".into(),
        Call::PinBq => "[\"pinbq\"]".into(),
        Call::PinPhi => "[\"pinphi\"]".into(),
        Call::PinVec => "[\"pinvec\"]".into(),
        Call::Exp(x) => format!("[\"exp\",\"{}\"]", hx(*x)),
        Call::Sin(x) => format!("[\"sin\",\"{}\"]", hx(*x)),
        Call::Cos(x) => format!("[\"cos\",\"{}\"]", hx(*x)),
    }
}
pub fn res_json(r: &Res) -> String {
    match r {
        Res::I(i) => format!("{}", i),
        Res::F(b) | Res::D(b) => format!("\"{:x}\"", b),
        Res::Bits(v) => format!("\"{}\"", v.iter().map(|b| format!("{:x}", b)).collect::<Vec<_>>().join(" ")),
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let kdir = args.iter().position(|a| a == "--kernel-dir").map(|i| args[i + 1].clone()).unwrap_or_else(|| concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel").to_string());
    if trig::PLANT.is_some() && !args.iter().any(|a| a == "--kernel-dir") {
        eprintln!("pinr: refusing to write the kernel's pins from a planted referee");
        std::process::exit(2);
    }
    let want: Vec<String> = args.iter().position(|a| a == "--scripts").map(|i| args[i + 1].split(',').map(String::from).collect()).unwrap_or_else(|| vec!["trig".into(), "block".into(), "read".into(), "refuse".into()]);
    let mut j = String::from("{\n \"scripts\": [\n");
    let all: Vec<(&str, Vec<Call>)> = vec![("trig", trig_script()), ("block", block_script()), ("read", read_script()), ("refuse", refuse_script())];
    let chosen: Vec<_> = all.into_iter().filter(|(n, _)| want.iter().any(|w| w == n)).collect();
    let k = chosen.len();
    for (si, (name, calls)) in chosen.iter().enumerate() {
        let res = run(Mode::Kernel, calls);
        writeln!(j, "  {{\"name\": \"{}\", \"calls\": [", name).unwrap();
        let n = calls.len();
        for (i, (c, (r, rf))) in calls.iter().zip(res.iter()).enumerate() {
            writeln!(j, "   [{}, {}, {}]{}", call_json(c), res_json(r), rf, if i + 1 < n { "," } else { "" }).unwrap();
        }
        writeln!(j, "  ]}}{}", if si + 1 < k { "," } else { "" }).unwrap();
    }
    j += " ]\n}\n";
    std::fs::write(format!("{}/pinsr.json", kdir), &j).unwrap();
    eprintln!("pinr: wrote {}/pinsr.json ({} bytes; scripts {:?})", kdir, j.len(), want);
}
