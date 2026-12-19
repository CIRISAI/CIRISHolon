//! ARRAY-DRIVE-1 amendment 4: the twin of the medium M, on the CPU, deterministic.
//! The same ossicles, coupling, noise generator and slab as kernels/array_medium.cu, stepped in lockstep (every
//! ossicle reads its neighbours' values from the previous update), with the chip's timing term off (twin 0).
//! Two runs from the same seeds, one kicked and one not; the difference between them is the disturbance, exactly.
//!
//! usage: array-medium1-twin <arm> <kappa> <noise> <theta_deg> <samples> <kick> <kick_at> <seed> [thresholds...]
//! prints, for each chain position, the first sample at which |x_kicked - x_unkicked| passes each threshold.
#[derive(Clone, Copy)]
struct Osc { x: f32, y: f32, z: f32 }
fn lorenz(o: &mut Osc, rho: f32, dt: f32) {
    let (sg, bt) = (10.0f32, 8.0f32 / 3.0);
    let f = |x: f32, y: f32, z: f32| (sg * (y - x), x * (rho - z) - y, x * y - bt * z);
    let (k1x, k1y, k1z) = f(o.x, o.y, o.z);
    let (k2x, k2y, k2z) = f(o.x + 0.5 * dt * k1x, o.y + 0.5 * dt * k1y, o.z + 0.5 * dt * k1z);
    let (k3x, k3y, k3z) = f(o.x + 0.5 * dt * k2x, o.y + 0.5 * dt * k2y, o.z + 0.5 * dt * k2z);
    let (k4x, k4y, k4z) = f(o.x + dt * k3x, o.y + dt * k3y, o.z + dt * k3z);
    o.x += dt * (k1x + 2.0 * k2x + 2.0 * k3x + k4x) / 6.0;
    o.y += dt * (k1y + 2.0 * k2y + 2.0 * k3y + k4y) / 6.0;
    o.z += dt * (k1z + 2.0 * k2z + 2.0 * k3z + k4z) / 6.0;
}
fn xs(s: &mut u32) -> u32 { *s ^= *s << 13; *s ^= *s >> 17; *s ^= *s << 5; *s }
fn unif(s: &mut u32) -> f32 { (xs(s) >> 8) as f32 * (1.0 / 16777216.0) - 0.5 }
struct Net { a: Vec<Osc>, b: Vec<Osc>, c: Vec<Osc>, rng: Vec<u32>, x: Vec<f32> }
fn init(n: usize, seed: u32) -> Net {
    let mut net = Net { a: vec![], b: vec![], c: vec![], rng: vec![], x: vec![] };
    for p in 0..n {
        let sm = (2 * p) as u32;
        let mut r = seed.wrapping_mul(2654435761).wrapping_add(sm.wrapping_mul(40503)).wrapping_add(12345);
        for _ in 0..8 { xs(&mut r); }
        let a = Osc { x: 1.0 + unif(&mut r), y: 1.0 + unif(&mut r), z: 20.0 + unif(&mut r) };
        let b = Osc { x: -1.0 + unif(&mut r), y: 1.0 + unif(&mut r), z: 22.0 + unif(&mut r) };
        let c = Osc { x: 1.0 + unif(&mut r), y: -1.0 + unif(&mut r), z: 24.0 + unif(&mut r) };
        net.x.push(a.x);
        net.a.push(a); net.b.push(b); net.c.push(c); net.rng.push(r);
    }
    net
}
fn main() {
    let a: Vec<String> = std::env::args().collect();
    if a.len() < 9 { eprintln!("usage: array-medium1-twin <arm> <kappa> <noise> <theta_deg> <samples> <kick> <kick_at> <seed> [thresholds]"); std::process::exit(2); }
    let arm = a[1].as_str();
    let f = |i: usize| a[i].parse::<f32>().unwrap();
    let (kappa, noise, theta, samples, kick, kick_at) = (f(2), f(3), f(4).to_radians(), a[5].parse::<usize>().unwrap(), f(6), a[7].parse::<usize>().unwrap());
    let seed: u32 = a[8].parse().unwrap();
    let th: Vec<f32> = if a.len() > 9 { a[9..].iter().map(|s| s.parse().unwrap()).collect() } else { vec![1e-6, 1e-3, 1e-1] };
    let n = 38usize;
    let rho0: f32 = std::env::var("ARRAY_MEDIUM_RHO0").ok().and_then(|s| s.parse().ok()).unwrap_or(28.0);
    let in_set = |p: usize| match arm { "s" => (14..=21).contains(&p), "n" => (16..=19).contains(&p), "w" => p == 14 || p == 15 || p == 20 || p == 21, "f" => (30..=37).contains(&p), _ => false };
    let ticks: Vec<usize> = (0..n).map(|p| if in_set(p) { 2 } else { 1 }).collect();
    let (dt, eps) = (0.025f32, 0.003f32);
    let (cab, cbc, cca) = (eps * theta.cos(), eps * theta.sin(), eps / 1.618_034f32);
    let mut nets = [init(n, seed), init(n, seed)];
    let mut first = vec![vec![usize::MAX; th.len()]; n];
    for s in 0..samples {
        for (k, net) in nets.iter_mut().enumerate() {
            let maxt = 2;
            for sub in 0..maxt {
                let xprev = net.x.clone();
                for p in 0..n {
                    if sub >= ticks[p] { continue; }
                    let (l, r) = (if p == 0 { 0 } else { p - 1 }, if p + 1 == n { p } else { p + 1 });
                    let rho = rho0;
                    lorenz(&mut net.a[p], rho, dt); lorenz(&mut net.b[p], rho, dt); lorenz(&mut net.c[p], rho, dt);
                    let (ax, bx, cx) = (net.a[p].x, net.b[p].x, net.c[p].x);
                    net.a[p].x += cab * (bx - ax) + cca * (cx - ax);
                    net.b[p].x += cab * (ax - bx) + cbc * (cx - bx);
                    net.c[p].x += cbc * (bx - cx) + cca * (ax - cx);
                    net.a[p].x += kappa * (xprev[l] + xprev[r] - 2.0 * net.a[p].x);
                    let mut rg = net.rng[p];
                    net.a[p].x += noise * unif(&mut rg); net.b[p].x += noise * unif(&mut rg); net.c[p].x += noise * unif(&mut rg);
                    net.rng[p] = rg;
                    net.x[p] = net.a[p].x;
                }
            }
            if k == 0 && s == kick_at { net.a[0].x += kick; net.a[1].x += kick; net.x[0] = net.a[0].x; net.x[1] = net.a[1].x; }
        }
        if s >= kick_at {
            for p in 0..n {
                let d = (nets[0].x[p] - nets[1].x[p]).abs();
                for (j, &t) in th.iter().enumerate() { if first[p][j] == usize::MAX && d > t { first[p][j] = s - kick_at; } }
            }
        }
    }
    println!("arm {arm} kappa {kappa} noise {noise} theta_deg {} samples {samples} kick {kick}; thresholds {:?}", a[4], th);
    for p in 0..n {
        let v: Vec<String> = first[p].iter().map(|&x| if x == usize::MAX { "-".into() } else { x.to_string() }).collect();
        println!("{p} {} {}", ticks[p], v.join(" "));
    }
}
