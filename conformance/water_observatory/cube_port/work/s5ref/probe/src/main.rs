const SIGMA: f64 = 3.150_61;
const RC: f64 = 6.0;
const HOH_DEG: f64 = 104.52;
fn main() {
    let half = (0.5 * HOH_DEG).to_radians();
    let q = SIGMA / RC;
    let x2 = q * q; let x4 = x2 * x2;
    println!("half {:016x} sin {:016x} cos {:016x}", half.to_bits(), half.sin().to_bits(), half.cos().to_bits());
    println!("powi6 {:016x} chain6 {:016x}", q.powi(6).to_bits(), (x2 * x4).to_bits());
    println!("powi12 {:016x} chain12 {:016x}", q.powi(12).to_bits(), (x4 * (x4 * x4)).to_bits());
    let bb = std::hint::black_box(q);
    println!("rt powi6 {:016x} rt powi12 {:016x}", bb.powi(6).to_bits(), bb.powi(12).to_bits());
    let s = 0.5f64 * 1.6; let r = 7.9144f64 + 1.6;
    println!("skin2 powi {:016x} mul {:016x}; lim powi {:016x} mul {:016x}", (0.5f64*1.6).powi(2).to_bits(), (s*s).to_bits(), (7.9144f64+1.6).powi(2).to_bits(), (r*r).to_bits());
    println!("debug_assertions {}", cfg!(debug_assertions));
}
