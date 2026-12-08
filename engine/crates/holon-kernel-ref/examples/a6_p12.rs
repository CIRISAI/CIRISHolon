//! SPEC_S1X amendment 6, XA-P12's landing on the referee in kernel mode (section 8, step 5): the akread script with `sxr_kread`
//! forming `s_n` from the base axis, done by the referee as `Call::Axis(n0)` just before each `sxr_kread` (the kread reads the axis
//! from the block and nothing after it in the script reads the axis); the kread line's `pinrho` against the clean one.
#[path = "common/ascript.rs"]
mod ascript;
use holon_kernel_ref::walkr::record::{run, Call, Res};
use holon_kernel_ref::walkr::Mode;

fn main() {
    let clean = ascript::akread_script();
    let mut planted = Vec::new();
    for c in &clean {
        if matches!(c, Call::Kread(..)) {
            planted.push(Call::Axis(ascript::n0()));
        }
        planted.push(c.clone());
    }
    let rc = run(Mode::Kernel, &clean);
    let rp = run(Mode::Kernel, &planted);
    let pick = |s: &[Call], r: &[(Res, i32)]| -> Vec<u64> {
        let mut v = Vec::new();
        for i in 1..s.len() {
            if matches!(s[i - 1], Call::Kread(..)) {
                if let Res::D(d) = r[i].0 {
                    v.push(d);
                }
            }
        }
        v
    };
    let (a, b) = (pick(&clean, &rc), pick(&planted, &rp));
    for (i, (x, y)) in a.iter().zip(&b).enumerate() {
        println!("XA-P12 landing, direction {}: the kread line's pinrho {:016x} clean, {:016x} planted: {}", ["A", "B"][i], x, y, if x != y { "nonzero" } else { "ZERO" });
    }
}
