//! Campaign 138's run: the two-sector walk with the read made explicit as a reversible step of the system and a bath.
//! The toy's read damps the Bloch component of N along m = (x: c2, z: s2) by exp(-kappa h). Written as a joint unitary
//! U = exp(-i theta G), G = (mperp . sigma) x sigma_x, mperp = (x: s2, z: -c2), on N x |0><0|_bath, fresh bath each read,
//! with cos(2 theta) = exp(-kappa h). G is real symmetric and the bath state real, so both are fixed by Theta = K (CPT).
//! The antilepton's frame is Theta W^{-1} Theta^{-1} of the lepton's: built from U, not assumed. Compared with the toy's
//! net per decay (lepton ER, antilepton RE) at its three banked points over the frame ladder. Plant: G gains a T-odd part.
use holon_baryo::two_sector::*;
use holon_baryo::walk::*;
#[derive(Clone, Copy, Debug)]
struct Cx(f64, f64);
impl Cx {
    fn m(self, o: Cx) -> Cx { Cx(self.0 * o.0 - self.1 * o.1, self.0 * o.1 + self.1 * o.0) }
    fn a(self, o: Cx) -> Cx { Cx(self.0 + o.0, self.1 + o.1) }
    fn c(self) -> Cx { Cx(self.0, -self.1) }
}
type M4 = [[Cx; 4]; 4];
const Z: Cx = Cx(0.0, 0.0);
fn mm(a: &M4, b: &M4) -> M4 { let mut r = [[Z; 4]; 4]; for i in 0..4 { for j in 0..4 { for k in 0..4 { r[i][j] = r[i][j].a(a[i][k].m(b[k][j])); } } } r }
fn dag(a: &M4) -> M4 { let mut r = [[Z; 4]; 4]; for i in 0..4 { for j in 0..4 { r[i][j] = a[j][i].c(); } } r }
fn conj(a: &M4) -> M4 { let mut r = [[Z; 4]; 4]; for i in 0..4 { for j in 0..4 { r[i][j] = a[i][j].c(); } } r }
fn maxdiff(a: &M4, b: &M4) -> f64 { let mut d: f64 = 0.0; for i in 0..4 { for j in 0..4 { d = d.max((a[i][j].0 - b[i][j].0).abs()).max((a[i][j].1 - b[i][j].1).abs()); } } d }
/// U = cos(theta) 1 - i sin(theta) G for G^2 = 1 (G = (a sigma_x + b sigma_z + t sigma_y) x sigma_x, a^2+b^2+t^2 = 1).
fn read_unitary(s2: f64, c2: f64, t_odd: f64, theta: f64) -> M4 {
    let nrm = (1.0 + t_odd * t_odd).sqrt();
    let (a, b, t) = (s2 / nrm, -c2 / nrm, t_odd / nrm);
    // system 2x2: a sx + b sz + t sy
    let sys = [[Cx(b, 0.0), Cx(a, -t)], [Cx(a, t), Cx(-b, 0.0)]];
    let (cs, sn) = (theta.cos(), theta.sin());
    let mut u = [[Z; 4]; 4];
    for i in 0..2 { for j in 0..2 { for k in 0..2 { for l in 0..2 {
        let g = if k != l { sys[i][j] } else { Z }; // bath sigma_x
        let id = if i == j && k == l { Cx(cs, 0.0) } else { Z };
        u[2 * i + k][2 * j + l] = id.a(Cx(0.0, -sn).m(g));
    } } } }
    u
}
/// Apply U to N x |0><0| and trace the bath.
fn apply(u: &M4, n: &[[Cx; 2]; 2]) -> [[Cx; 2]; 2] {
    let mut rho = [[Z; 4]; 4];
    for i in 0..2 { for j in 0..2 { rho[2 * i][2 * j] = n[i][j]; } }
    let r = mm(&mm(u, &rho), &dag(u));
    let mut out = [[Z; 2]; 2];
    for i in 0..2 { for j in 0..2 { out[i][j] = r[2 * i][2 * j].a(r[2 * i + 1][2 * j + 1]); } }
    out
}
fn sector(t: &Ticks, p: f64, kappa: f64, read_first: bool, t_odd: f64, anti: bool) -> (f64, f64) {
    let s2 = 2.0 * (p * (1.0 - p)).sqrt();
    let c2 = 2.0 * p - 1.0;
    let eq = N_EQ_PER_FLAVOUR;
    let mut n = [[Cx(eq, 0.0), Z], [Z, Cx(eq, 0.0)]];
    let mut worst_id: f64 = 0.0;
    let m = t.h.len();
    for k in 0..m {
        let om = t.om[k];
        let theta = 0.5 * (-kappa * t.h[k]).exp().acos();
        let ul = read_unitary(s2, c2, t_odd, theta);
        // the antilepton's read: Theta U^{-1} Theta^{-1} = conj(U^+)
        let u = if anti { let ua = conj(&dag(&ul)); worst_id = worst_id.max(maxdiff(&ua, &ul)); ua } else { ul };
        let evolve = |n: &mut [[Cx; 2]; 2]| {
            n[0][0] = Cx(eq + (n[0][0].0 - eq) * (-om).exp() + t.sv[k], n[0][0].1);
            n[0][1] = Cx(n[0][1].0 * (-0.5 * om).exp(), n[0][1].1 * (-0.5 * om).exp());
            n[1][0] = n[0][1].c();
        };
        if read_first { n = apply(&u, &n); evolve(&mut n); } else { evolve(&mut n); n = apply(&u, &n); }
    }
    (n[0][0].0 + n[1][1].0 - 2.0 * eq, worst_id)
}
fn main() {
    let points = [(10.0, 0.5, 1.0), (30.0, 0.3, 3.0), (100.0, 0.15, 0.5)];
    println!("K p kappa n | toy net per decay (ER, RE) | dilated: lepton ER, antilepton = Theta W^-1 Theta^-1 | |diff| | |Theta U^-1 Theta^-1 - U| | plant (T-odd 0.3): net, |Theta U^-1 Theta^-1 - U|");
    let mut worst: f64 = 0.0;
    for &(kk, p, kap) in &points {
        let s = source(kk);
        for &nf in FRAME_LADDER.iter() {
            let tk = Ticks::new(&s, &edges_geo(nf, 0.0));
            let toy = two_sector_ticks(&tk, p, kap, Order::ER, Order::RE, true, true).net_per_decay;
            let (l, _) = sector(&tk, p, kap, false, 0.0, false);
            let (a, idn) = sector(&tk, p, kap, true, 0.0, true);
            let net = (l - a) / tk.decays;
            let (lp, _) = sector(&tk, p, kap, false, 0.3, false);
            let (ap, idp) = sector(&tk, p, kap, true, 0.3, true);
            let rel = (net - toy).abs() / toy.abs();
            worst = worst.max(rel);
            println!("{kk} {p} {kap} {nf} | {:.10e} | {:.10e} | rel {:.2e} | {:.1e} | {:.6e}, {:.2e}", toy, net, rel, idn, (lp - ap) / tk.decays, idp);
        }
    }
    println!("worst relative difference, dilated against toy: {:.2e}", worst);
}
