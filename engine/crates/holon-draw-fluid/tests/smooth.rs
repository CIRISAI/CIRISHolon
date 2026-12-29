//! What the smooth picture holds to, each against a closed form or the engine's own trace.
use holon_draw_fluid::picture::{BUBBLE, HOLDS, LEVEL, TURNED};
use holon_draw_fluid::shape::{plane, under};
use holon_draw_fluid::{lies, Fluid, ATLAS, BUBBLES, FROTH, ICE, LANES, LIES, LIQUID, MIST, NF, THROWN, WARMTH};

fn number(h: u16) -> f32 {
    let (e, m) = ((h >> 10) & 31, (h & 1023) as f32 / 1024.0);
    if e == 0 { m / 16384.0 } else { (1.0 + m) * 2.0f32.powi(e as i32 - 15) }
}
fn at(sheet: &[u32], x: usize, y: usize, z: usize, k: usize) -> f32 {
    number((sheet[2 * (((z / 8) * NF + y) * ATLAS + (z % 8) * NF + x) + k / 2] >> (16 * (k % 2))) as u16)
}
/// The wet share at a place.
fn wet(f: &Fluid, x: usize, y: usize, z: usize) -> f32 {
    at(&f.phase, x, y, z, 0) + at(&f.phase, x, y, z, 1)
}
/// The share of cell c under the plane `o . x = d`, exactly.
fn share(n: usize, c: usize, o: [f32; 3], d: f32) -> f32 {
    let a = o.map(|x| (x.abs() as f64).max(1e-6));
    let l = a[0] + a[1] + a[2];
    let mid = [(c % n) as f32 + 0.5, ((c / n) % n) as f32 + 0.5, (c / (n * n)) as f32 + 0.5];
    let s = (d - o[0] * mid[0] - o[1] * mid[1] - o[2] * mid[2]) as f64;
    let x = s / l + 0.5;
    if x <= 0.0 { 0.0 } else if x >= 1.0 { 1.0 } else { under(a.map(|x| x / l), x).0 as f32 }
}
/// A cube of water at 300 K with these shares, drawn.
fn drawn(n: usize, deep: f32, fill: impl Fn(usize) -> f32, floor: impl Fn(usize) -> bool) -> Fluid {
    let mut f = Fluid::new(n, deep);
    let nc = n * n * n;
    for c in 0..nc {
        let s = fill(c);
        f.next[LIQUID * nc + c] = s;
        f.next[WARMTH * nc + c] = if s > 0.0 { 300.0 } else { 0.0 };
        f.next[LIES * nc + c] = lies(floor(c), 0);
    }
    f.put(0.0, 0.0);
    f.draw_now(false);
    f
}
/// Where the drawer sees the surface along an axis at a line of places, in cells from the cube's low side.
fn cross(f: &Fluid, axis: usize, p: usize, q: usize) -> Option<f32> {
    let w = |s: usize| match axis {
        0 => wet(f, s, p, q),
        1 => wet(f, q, s, p),
        _ => wet(f, p, q, s),
    };
    let scale = f.n as f32 / (NF as f32 - 1.0);
    (0..NF - 1).find(|&s| (w(s) >= LEVEL) != (w(s + 1) >= LEVEL)).map(|s| (s as f32 + (w(s) - LEVEL) / (w(s) - w(s + 1))) * scale)
}
/// The greatest and the root mean square distance of the drawn surface from a plane, in places of the picture.
fn off(f: &Fluid, o: [f32; 3], d: f32) -> (f32, f32) {
    let axis = (0..3).fold(0, |m, a| if o[a].abs() > o[m].abs() { a } else { m });
    let (b, c) = ((axis + 1) % 3, (axis + 2) % 3);
    let scale = f.n as f32 / (NF as f32 - 1.0);
    let (mut most, mut sum, mut count) = (0.0f32, 0.0, 0.0);
    for p in 0..NF {
        for q in 0..NF {
            let true_at = (d - o[b] * p as f32 * scale - o[c] * q as f32 * scale) / o[axis];
            // away from the floor and the lid the surface has fluid on one side and air on the other
            if true_at < 1.0 || true_at > f.n as f32 - 1.0 {
                continue;
            }
            let e = cross(f, axis, p, q).map_or(9.0, |s| (s - true_at) * o[axis].abs() / scale);
            most = most.max(e.abs());
            sum += e * e;
            count += 1.0;
        }
    }
    (most, (sum / count).sqrt())
}
/// The wet share between the places, as the drawer's shader blends it, `p` counted in places.
fn blend(f: &Fluid, p: [f32; 3]) -> f32 {
    let q = p.map(|x| x.clamp(0.0, NF as f32 - 1.0));
    let k = q.map(|x| (x as usize).min(NF - 2));
    let mut s = 0.0;
    for i in 0..8 {
        let o = [i & 1, (i >> 1) & 1, i >> 2];
        let w: f32 = (0..3).map(|a| { let u = q[a] - k[a] as f32; if o[a] == 1 { u } else { 1.0 - u } }).product();
        s += w * wet(f, k[0] + o[0], k[1] + o[1], k[2] + o[2]);
    }
    s
}
/// The greatest and the root mean square angle, in degrees, between the direction the drawer reads on the surface
/// (`fluidNormal`) and a plane's own.
fn turned(f: &Fluid, o: [f32; 3], d: f32) -> (f32, f32) {
    const E: f32 = 0.65;
    let axis = (0..3).fold(0, |m, a| if o[a].abs() > o[m].abs() { a } else { m });
    let (b, c) = ((axis + 1) % 3, (axis + 2) % 3);
    let scale = f.n as f32 / (NF as f32 - 1.0);
    let (mut most, mut sum, mut count) = (0.0f32, 0.0, 0.0);
    for i in 0..400 {
        let mut p = [0.0; 3];
        p[b] = 6.0 + (i as f32 * 0.618_034).fract() * 51.0;
        p[c] = 6.0 + (i as f32 * 0.414_214).fract() * 51.0;
        p[axis] = (d / scale - o[b] * p[b] - o[c] * p[c]) / o[axis];
        if p[axis] < 6.0 || p[axis] > 57.0 {
            continue;
        }
        let mut g = [0.0; 3];
        for a in 0..3 {
            let (mut u, mut v) = (p, p);
            u[a] += E;
            v[a] -= E;
            g[a] = blend(f, v) - blend(f, u);
        }
        let l = (g[0] * g[0] + g[1] * g[1] + g[2] * g[2]).sqrt();
        let cos = (g[0] * o[0] + g[1] * o[1] + g[2] * o[2]) / l;
        let turn = cos.min(1.0).acos().to_degrees();
        most = most.max(turn);
        sum += turn * turn;
        count += 1.0;
    }
    if count > 0.0 { (most, (sum / count).sqrt()) } else { (0.0, 0.0) }
}
/// Directions over the sphere, spread by the golden turn.
fn ways(count: usize) -> impl Iterator<Item = [f32; 3]> {
    (0..count).map(move |i| {
        let z = 1.0 - (2.0 * i as f32 + 1.0) / count as f32;
        let (r, a) = ((1.0 - z * z).sqrt(), 2.399_963_2 * i as f32);
        [r * a.cos(), r * a.sin(), z]
    })
}

#[test]
fn a_plane_leaves_its_cells_share_under_it() {
    for o in ways(60) {
        for i in 1..20 {
            let s = i as f32 / 20.0;
            let (d, _) = plane(o, s);
            let mid = 0.5 * (o[0] + o[1] + o[2]);
            assert!((share(1, 0, o, d + mid) - s).abs() < 2e-3, "{o:?} {s}: {}", share(1, 0, o, d + mid));
        }
    }
}

#[test]
fn a_leaning_plane_is_drawn_as_that_plane() {
    for n in [9usize, 15, 27] {
        let (mut most, mut worst, mut turns, mut turn) = (0.0f32, 0.0f32, 0.0f32, 0.0f32);
        for (i, o) in ways(40).enumerate() {
            let d = 0.5 * n as f32 * (o[0] + o[1] + o[2]) + 0.37 * (i % 7) as f32 - 1.0;
            let f = drawn(n, 100.0, |c| share(n, c, o, d), |_| false);
            let (m, r) = off(&f, o, d);
            most = most.max(m);
            worst = worst.max(r);
            assert!(r < 0.2, "{n} cells, direction {o:?}: {r:.3} places off, {m:.3} at most");
            let (m, r) = turned(&f, o, d);
            turns = turns.max(m);
            turn = turn.max(r);
        }
        println!("{n} cells a side: a plane stands {worst:.3} places off at worst (root mean square), {most:.3} at most; its direction is read {turn:.2} degrees off (root mean square), {turns:.2} at most");
        assert!(turn < 1.0, "{n}: {turn} degrees");
    }
}

#[test]
fn a_rising_pool_rises_evenly() {
    let n = 15;
    let mut last = 0.0;
    for i in 0..=60 {
        let h = 6.0 + i as f32 / 20.0;
        let f = drawn(n, 100.0, |c| (h - (c / (n * n)) as f32).clamp(0.0, 1.0), |c| c / (n * n) == h as usize);
        let s = cross(&f, 2, 31, 31).unwrap();
        assert!((s - h).abs() < 0.03, "a pool {h} cells deep is drawn {s} deep");
        assert!(s >= last - 1e-3, "at {h} it sinks");
        last = s;
    }
}

/// The share of cell c in a ball of radius `r` about `mid`, by 20 x 20 x 20 places in the cell.
fn ball(n: usize, r: f32, mid: [f32; 3], c: usize) -> f32 {
    let p = [(c % n) as f32, ((c / n) % n) as f32, (c / (n * n)) as f32];
    let mut s = 0;
    for q in 0..8000 {
        let u = [(q % 20) as f32, ((q / 20) % 20) as f32, (q / 400) as f32];
        let e: f32 = (0..3).map(|a| (p[a] + (u[a] + 0.5) / 20.0 - mid[a]).powi(2)).sum();
        s += (e < r * r) as u32;
    }
    s as f32 / 8000.0
}

#[test]
fn a_ball_keeps_its_volume_and_its_radius() {
    let (n, r) = (15usize, 4.3f32);
    let f = drawn(n, 100.0, |c| ball(n, r, [7.4, 7.7, 7.2], c), |_| false);
    let cell = (n as f32 / 63.0).powi(3);
    // the volume inside the seen surface: along each line of places up, from where it is entered to where it is left
    let mut v = 0.0;
    for q in 0..NF * NF {
        let w: Vec<f32> = (0..NF).map(|z| wet(&f, q % NF, q / NF, z)).collect();
        for z in 0..NF - 1 {
            let (a, b) = (w[z] - LEVEL, w[z + 1] - LEVEL);
            v += if a >= 0.0 && b >= 0.0 { 1.0 } else if a < 0.0 && b < 0.0 { 0.0 } else { a.max(b) / (a - b).abs() };
        }
    }
    let v = v * cell;
    let whole = 4.0 / 3.0 * std::f32::consts::PI * r.powi(3);
    println!("a ball of {whole:.1} cells is drawn with {v:.1}");
    assert!((v / whole - 1.0).abs() < 0.02, "{v} of {whole}");
}

#[test]
fn a_film_is_seen_and_a_dry_floor_is_not_wet() {
    let n = 15;
    let depth = |s: f32| drawn(n, 100.0, move |c| if c < n * n { s } else { 0.0 }, |c| c < n * n);
    assert_eq!(wet(&depth(0.0), 30, 30, 0), 0.0);
    // a cell is 4.2 places deep; a film of more than a metre is drawn half a place deep at least
    let mut last = 0.0;
    for (s, deep) in [(0.005, 0.25), (0.01, 0.5), (0.05, 0.5), (0.11, 0.5), (0.2, 0.84), (0.5, 2.1), (1.0, 4.2)] {
        let f = depth(s);
        let seen = cross(&f, 2, 30, 30).unwrap() * 4.2;
        println!("a film {s} of a cell deep is drawn {seen:.2} places deep");
        assert!((seen - deep).abs() < 0.06 && seen >= last - 1e-3, "{s}: {seen}, not {deep}");
        last = seen;
    }
}

#[test]
fn the_ices_edge_lies_where_its_share_puts_it() {
    let n = 15;
    let nc = n * n * n;
    for i in 1..10 {
        // ice from the floor up to the edge, water over it, the cube full
        let edge = 6.0 + i as f32 / 10.0;
        let mut f = Fluid::new(n, 100.0);
        for c in 0..nc {
            let s = (edge - (c / (n * n)) as f32).clamp(0.0, 1.0);
            f.next[ICE * nc + c] = s;
            f.next[LIQUID * nc + c] = 1.0 - s;
            f.next[WARMTH * nc + c] = 260.0 + s;
        }
        f.put(0.0, 0.0);
        f.draw_now(false);
        let ice = |z: usize| at(&f.phase, 31, 31, z, 1);
        let z = (0..NF - 1).find(|&z| ice(z) >= 0.5 && ice(z + 1) < 0.5).unwrap();
        let s = (z as f32 + (ice(z) - 0.5) / (ice(z) - ice(z + 1))) * n as f32 / 63.0;
        assert!((s - edge).abs() < 0.05, "the edge at {edge} is drawn at {s}");
        assert!(ice(z + 5) < 0.03 && ice(z - 5) > 0.97, "the edge is not sharp: {} {}", ice(z + 5), ice(z - 5));
        assert!((wet(&f, 31, 31, 40) - 1.0).abs() < 1e-3);
    }
}

#[test]
fn between_two_states_a_cell_never_leaves_them() {
    let n = 9;
    let nc = n * n * n;
    let mut f = Fluid::new(n, 100.0);
    let v = |t: f64, c: usize| (0.5 + 0.5 * (t * 0.9 + c as f64).sin()).clamp(0.0, 1.0) as f32;
    let times = [0.0, 0.3, 0.5, 1.2, 1.6, 2.4];
    for t in times {
        for c in 0..nc {
            f.next[LIQUID * nc + c] = v(t, c);
            f.next[MIST * nc + c] = 0.0;
        }
        f.put(t, t);
    }
    let mut most = 0.0f32;
    for i in 0..240 {
        let t = i as f64 * 0.01;
        assert!(f.cells_at(t));
        let k = times.iter().rposition(|x| *x <= t).unwrap().min(times.len() - 2);
        for c in 0..nc {
            let (a, b, x) = (v(times[k], c), v(times[k + 1], c), f.now[c]);
            assert!(x >= a.min(b) - 1e-5 && x <= a.max(b) + 1e-5, "cell {c} at {t}: {x} outside {a} to {b}");
            most = most.max((x - v(t, c)).abs());
        }
    }
    println!("a share that swings is drawn within {most:.3} of its own course");
    assert!(most < 0.08);
}

/// Runs the page's clock against the engine's own trace of the slosh: `slow` times slower than the machine it was
/// taken on. Gives, for each picture, the clock, the speed shown, and how far behind the engine the picture is.
fn play(pace: f64, slow: f64) -> Vec<(f64, f64, f64)> {
    let trace: Vec<(f64, f64)> = include_str!("slosh.txt").lines().map(|l| {
        let (a, b) = l.split_once(' ').unwrap();
        (a.parse::<f64>().unwrap() * slow, b.parse().unwrap())
    }).collect();
    let find = |x: f64, k: fn(&(f64, f64)) -> f64, v: fn(&(f64, f64)) -> f64| {
        let i = trace.partition_point(|p| k(p) <= x).clamp(1, trace.len() - 1);
        let (p, q) = (&trace[i - 1], &trace[i]);
        v(p) + (v(q) - v(p)) * ((x - k(p)) / (k(q) - k(p))).clamp(0.0, 1.0)
    };
    let mut f = Fluid::new(2, 100.0);
    f.put(0.0, 0.0);
    let (mut work, mut given, mut clock, mut out) = (0.0f64, 0.0f64, 0.0, Vec::new());
    let dt = 1.0 / 60.0;
    while given < trace[trace.len() - 1].1 - 1e-6 {
        clock += dt;
        let was = f.play.at;
        let now = f.tick(dt, pace);
        // the engine works until it stands at the goal
        let want = find(f.play.goal(), |p| p.1, |p| p.0);
        let end = if want > work { (work + dt).min(want) } else { work };
        let reach = find(end, |p| p.0, |p| p.1);
        while given + f.play.step() <= reach {
            given += f.play.step();
            f.put(given, find(given, |p| p.1, |p| p.0));
        }
        if end >= trace[trace.len() - 1].0 {
            break;
        }
        work = end;
        out.push((clock, (now - was) / dt, reach - now));
    }
    out
}
/// The least and the most speed after `from` seconds of the clock, and the greatest change over a tenth of a second.
fn evenness(run: &[(f64, f64, f64)], from: f64) -> (f64, f64, f64) {
    let v: Vec<f64> = run.iter().filter(|r| r.0 > from).map(|r| r.1).collect();
    let jump = v.windows(7).map(|w| (w[6] / w[0]).max(w[0] / w[6])).fold(1.0, f64::max);
    (v.iter().cloned().fold(f64::MAX, f64::min), v.iter().cloned().fold(0.0, f64::max), jump)
}

#[test]
fn the_slosh_runs_evenly() {
    // the engine itself, picture by picture, on the same trace
    let raw: Vec<f64> = {
        let t: Vec<(f64, f64)> = include_str!("slosh.txt").lines().map(|l| {
            let (a, b) = l.split_once(' ').unwrap();
            (a.parse().unwrap(), b.parse().unwrap())
        }).collect();
        t.windows(2).map(|w| (w[1].1 - w[0].1) / (w[1].0 - w[0].0)).collect()
    };
    println!("the engine: {:.1} to {:.1}", raw.iter().cloned().fold(f64::MAX, f64::min), raw.iter().cloned().fold(0.0, f64::max));
    let mut red = false;
    for (pace, slow, wide, jump) in [(5.0, 1.0, 1.05, 1.03), (20.0, 1.0, 2.6, 1.25), (f64::INFINITY, 1.0, 2.6, 1.25), (5.0, 3.0, 4.0, 1.25), (f64::INFINITY, 3.0, 4.0, 1.25)] {
        let run = play(pace, slow);
        let (lo, hi, j) = evenness(&run, 3.0);
        let late = run.iter().filter(|r| r.0 > 3.0).map(|r| r.2 / r.1).fold(0.0, f64::max);
        println!("pace {pace}, {slow} times slower: speed {lo:.2} to {hi:.2}, over a tenth of a second at most {:.1}%, behind {late:.2} s at most", 100.0 * (j - 1.0));
        red |= hi / lo >= wide || j >= jump || late > 1.2;
        assert!(hi <= pace * 1.0001, "the pace {pace} is passed: {hi}");
    }
    assert!(!red, "a bar is passed: the lines above");
}

#[test]
fn a_stop_comes_to_rest_at_the_engines_state() {
    let mut f = Fluid::new(2, 100.0);
    for i in 0..40 {
        f.put(i as f64 * 0.2, i as f64 * 0.02);
        f.tick(1.0 / 60.0, 5.0);
    }
    let mut last = f.play.speed;
    for i in 0..600 {
        f.tick(1.0 / 60.0, 5.0);
        if f.play.at == 39.0 * 0.2 {
            println!("it stands {:.2} s of the clock after the engine", i as f64 / 60.0);
            return;
        }
        assert!(f.play.speed <= last.max(5.0) + 1e-9);
        last = f.play.speed;
    }
    panic!("it never reaches the engine's state: {} of 7.8", f.play.at);
}

/// A state made of whole sixteenths and sixty-fourths and of powers of 4, so that every machine lays the same
/// numbers: a leaning pool with ice in its upper cells, bubbles in it, froth on it that holds up to 4 m of air, and
/// mist and thrown water over it. A third of the cells at its surface tell their white, and the rest say that their
/// water lies on their floor. `docs/water-cube/smoke-waters.mjs` lays the same.
fn laid(n: usize, k: usize) -> Vec<f32> {
    let nc = n * n * n;
    let mut o = vec![0.0f32; 8 * nc];
    for c in 0..nc {
        let (x, y, z) = (c % n, (c / n) % n, c / (n * n));
        let h = 5 * n + 3 * x + 2 * y + 4 * k;
        let s = h.saturating_sub(16 * z).min(16);
        let cold = if z + 2 >= h / 16 { (x + y + k) % 5 } else { 0 };
        o[ICE * nc + c] = (s * cold) as f32 / 64.0;
        o[LIQUID * nc + c] = (s * (4 - cold)) as f32 / 64.0;
        o[WARMTH * nc + c] = if s > 0 { (260 + (7 * x + 3 * y + 11 * z + k) % 64) as f32 } else { 0.0 };
        if s < 8 {
            o[MIST * nc + c] = ((x + z + k) % 9) as f32 / 8.0;
            o[THROWN * nc + c] = ((y * z + k) % 5) as f32 / 16.0;
        } else {
            o[BUBBLES * nc + c] = ((x * y + z) % 4) as f32 / 8.0;
        }
        let m = (x + 2 * y + k) % 8;
        o[FROTH * nc + c] = if m > 0 { (1u32 << (2 * m)) as f32 / 4096.0 } else { 0.0 };
        let floor = s > 0 && s < 16 && (x + y + z) % 3 > 0;
        o[LIES * nc + c] = lies(floor, if cold > 0 { ((x + y) % 7) as u32 } else { 0 });
    }
    o
}

/// The four parts of the white sheet: how white the air and the steam are, how white the water is, how much of the
/// surface froth covers, and the froth's body.
const AIR: usize = 0;
const WATER: usize = 1;
const COVER: usize = 2;
const BODY: usize = 3;

/// How white a layer is that is `by` times as deep as one that throws back the part `q` of the light: layers add as
/// q / (1 - q) does.
fn deeper(q: f32, by: f32) -> f32 {
    let w = by * q / (1.0 - q);
    w / (1.0 + w)
}

/// How white the steam and the water of [`boiling`] are, a cell of each.
const MISTED: f32 = 0.8;
const BUBBLED: f32 = 0.6;
/// A boiling pool whose surface is the plane `o . x = d`, drawn. Its water is a tenth steam, and the steam over it
/// holds a 500th of water. The cells beside the surface say that their water lies on their floor and tell no white,
/// by the engine's own rule. The `fault` planted: they tell that they are clear.
fn boiling(n: usize, o: [f32; 3], d: f32, fault: bool) -> Fluid {
    let mut f = Fluid::new(n, 1580.0 / n as f32);
    boil(&mut f, 0.0, o, d, fault);
    f.draw_now(false);
    f
}
/// Hands that pool over as the water's state at the time `t`.
fn boil(f: &mut Fluid, t: f64, o: [f32; 3], d: f32, fault: bool) {
    let n = f.n;
    let (nc, up) = (n * n * n, n * n);
    let dense: Vec<f32> = (0..nc).map(|c| 0.002 + 0.898 * share(n, c, o, d)).collect();
    f.next.fill(0.0);
    for c in 0..nc {
        let (s, z) = (dense[c], c / up);
        let beside = (z == n - 1 || dense[c + up] < 0.5) && (z == 0 || dense[c - up] >= 0.5);
        f.next[LIQUID * nc + c] = s;
        f.next[WARMTH * nc + c] = 373.0;
        f.next[LIES * nc + c] = lies(beside && !fault, 0);
        if !beside {
            let (lane, white) = if s < 0.5 { (MIST, MISTED) } else { (BUBBLES, BUBBLED) };
            f.next[lane * nc + c] = white;
        }
    }
    f.put(t, t);
}
/// The least white within two places of the drawn surface, against what the steam (`air`) and the water (`water`) are
/// away from it: the whiter of the two at a place, and each on its own side of the surface, off the floor and the
/// lid. The drawer reads each on its own side.
fn beside(f: &Fluid, air: f32, water: f32) -> (f32, f32) {
    let place = |p: usize| (p % NF, p / NF % NF, p / (NF * NF));
    let seen: Vec<bool> = (0..NF * NF * NF).map(place).map(|(x, y, z)| wet(f, x, y, z) >= LEVEL).collect();
    let ways = (0..125).map(|i| [i % 5 - 2, i / 5 % 5 - 2, i / 25 - 2]);
    let near: Vec<[i32; 3]> = ways.filter(|d| d.iter().map(|k| k * k).sum::<i32>() <= 4).collect();
    let (mut both, mut own) = (f32::MAX, f32::MAX);
    for p in 0..seen.len() {
        let (x, y, z) = place(p);
        let across = near.iter().any(|d| {
            let q = [x as i32 + d[0], y as i32 + d[1], z as i32 + d[2]];
            q.iter().all(|k| (0..NF as i32).contains(k)) && seen[((q[2] * 64 + q[1]) * 64 + q[0]) as usize] != seen[p]
        });
        if across {
            let (a, w) = (at(&f.over, x, y, z, AIR) / air, at(&f.over, x, y, z, WATER) / water);
            both = both.min(a.max(w));
            if z > 0 && z < NF - 1 {
                own = own.min(if seen[p] { w } else { a });
            }
        }
    }
    (both, own)
}

#[test]
fn no_dark_slit_parts_white_steam_from_white_water() {
    const BAR: f32 = 1.0 / 3.0;
    for n in [9usize, 15, 27] {
        let (air, water) = (deeper(MISTED, n as f32 / 63.0), deeper(BUBBLED, n as f32 / 63.0));
        let (mut both, mut own) = (f32::MAX, f32::MAX);
        for (i, lean) in [0.0f32, 0.0, 0.0, 12.0, 25.0, 45.0, 70.0].into_iter().enumerate() {
            let t = lean.to_radians();
            let o = [0.8 * t.sin(), 0.6 * t.sin(), t.cos()];
            let f = boiling(n, o, 0.5 * n as f32 * (o[0] + o[1] + o[2]) + 0.37 * i as f32 - 1.0, false);
            // away from the surface: on the lid at one corner, on the floor at the other
            let (a, w) = (at(&f.over, 63, 63, 63, AIR), at(&f.over, 0, 0, 0, WATER));
            let part = (a / air - 1.0).abs().max((w / water - 1.0).abs());
            assert!(part < 1e-3, "{n}, {lean}: {a} and {w}, not {air} and {water}");
            let (b, s) = beside(&f, air, water);
            both = both.min(b);
            own = own.min(s);
        }
        println!("{n} cells a side: beside the surface the whiter of steam and water reads {both:.3} of its white");
        println!("  each on its own side of the surface reads {own:.3} at least");
        assert!(both >= BAR && own >= BAR, "{n}: a dark slit: {both}, {own}");
        let (b, _) = beside(&boiling(n, [0.0, 0.0, 1.0], 0.5 * n as f32 + 0.3, true), air, water);
        assert!(b < BAR, "{n}: the planted slit reads {b}, and the check does not see it");
    }
}

#[test]
fn the_white_beside_a_surface_that_moves_stands() {
    const BAR: f32 = 1.0 / 3.0;
    let n = 15;
    let (air, water) = (deeper(MISTED, n as f32 / 63.0), deeper(BUBBLED, n as f32 / 63.0));
    // the least white beside the surface, each on its own side, at tenths of the way between two states: the surface
    // rises past the middle of a layer of cells
    let least = |lean: f32, by: f32, fault: bool| {
        let t = lean.to_radians();
        let o = [0.8 * t.sin(), 0.6 * t.sin(), t.cos()];
        let d = 0.5 * n as f32 * (o[0] + o[1] + o[2]) - 0.5 * by;
        let mut f = Fluid::new(n, 1580.0 / n as f32);
        for i in 0..4 {
            boil(&mut f, i as f64, o, d + if i > 1 { by } else { 0.0 }, fault && i > 1);
        }
        (0..=10).fold(f32::MAX, |m, i| {
            assert!(f.cells_at(1.0 + 0.1 * i as f64));
            f.draw(false);
            m.min(beside(&f, air, water).1)
        })
    };
    for (lean, by) in [(0.0, 1.0 / 7.0), (0.0, 1.0), (25.0, 0.5)] {
        let stands = least(lean, by, false);
        println!("leaning {lean} degrees, a rise of {by:.2} cells: the white beside the surface reads {stands:.3}");
        assert!(stands >= BAR, "a surface that moves is dark: {stands}");
        // the fault planted: in the state that comes, the cells beside the surface tell that they are clear
        let seen = least(lean, by, true);
        assert!(seen < BAR, "the planted fault reads {seen}, and the check does not see it");
    }
}

#[test]
fn where_nothing_is_white_the_white_sheet_is_empty() {
    let n = 15;
    let nc = n * n * n;
    let mut f = Fluid::new(n, 1580.0 / n as f32);
    // the picture at time k of a golden state with nothing white in it but what `spot` puts there: what the smoother
    // says it drew, and the words of the white sheet that are not 0
    let mut drawn = |k: usize, spot: Option<(usize, usize)>| {
        f.next.copy_from_slice(&laid(n, k % 4));
        f.next[MIST * nc..LIES * nc].fill(0.0);
        if let Some((lane, c)) = spot {
            f.next[lane * nc + c] = 1.0 / 512.0;
        }
        f.put(k as f64, k as f64);
        assert!(f.cells_at(k as f64));
        (f.draw(false), f.over.iter().filter(|w| **w != 0).count())
    };
    // the empty sheet is given once
    assert_eq!(drawn(0, None), (3, 0));
    assert_eq!(drawn(1, None), (1, 0));
    // the fault planted, in each of the four numbers in turn: one cell is a little white. The next picture is empty
    for (i, (lane, c)) in [(MIST, nc - 8), (THROWN, nc - 8), (FROTH, 7), (BUBBLES, 7)].into_iter().enumerate() {
        let (kind, some) = drawn(2 + 3 * i, Some((lane, c)));
        assert!(kind == 3 && some > 0, "one white cell of number {lane} is not seen: {kind}, {some}");
        assert_eq!(drawn(3 + 3 * i, None), (3, 0));
        assert_eq!(drawn(4 + 3 * i, None), (1, 0));
    }
}

/// The part of the surface that froth with `a` metres of air covers, and how deep it is, in places of the picture.
fn covers(a: f32) -> f32 {
    let w = 2.25 * TURNED / BUBBLE * a;
    w / (1.0 + w)
}
fn depth(a: f32) -> f32 {
    a / HOLDS * 63.0 / 1580.0
}
/// A flat pool `h` cells deep, drawn. The froth on its column (i, j) holds `air(i, j)` metres of air.
fn frothing(n: usize, h: f32, air: impl Fn(usize, usize) -> f32) -> Fluid {
    let nc = n * n * n;
    let mut f = Fluid::new(n, 1580.0 / n as f32);
    for c in 0..nc {
        let up = h - (c / (n * n)) as f32;
        f.next[LIQUID * nc + c] = up.clamp(0.0, 1.0);
        f.next[WARMTH * nc + c] = if up > 0.0 { 300.0 } else { 0.0 };
        f.next[FROTH * nc + c] = air(c % n, c / n % n);
        f.next[LIES * nc + c] = lies(up > 0.0 && up <= 1.0, 0);
    }
    f.put(0.0, 0.0);
    f.draw_now(false);
    f
}
/// How many of the cube's upright walls stand within a cell of a column of places.
fn walls(n: usize, x: usize, y: usize) -> usize {
    [x, y].iter().filter(|q| **q * n < 63 || (63 - **q) * n < 63).count()
}
/// How far the froth drawn stands from what `air` asks for, at the most: the part of the surface that it covers, and
/// its body, 1/2 at its depth under the drawn surface and 1/16 more a place up, from 0 to 1. Each place is held
/// between what the least and the most air of the nine columns about it ask for. The body is read to half a cell from
/// the surface, and not within a cell of the cube's four upright edges: few planes are near there, and the distance
/// is felt less far. Past two cells and two places from the surface no distance is known, and the body is 0.
fn froth_off(f: &Fluid, air: impl Fn(usize, usize) -> f32) -> (f32, f32) {
    let (n, half) = (f.n, 31.5 / f.n as f32);
    let (mut cover, mut body) = (0.0f32, 0.0f32);
    for (x, y) in (0..NF * NF).map(|p| (p % NF, p / NF)) {
        let near = |q: usize| { let i = (q * n / 63).min(n - 1); i.saturating_sub(1)..=(i + 1).min(n - 1) };
        let nine = || near(y).flat_map(|j| near(x).map(move |i| (i, j))).map(|(i, j)| air(i, j));
        let (lo, hi) = (nine().fold(f32::MAX, f32::min), nine().fold(0.0, f32::max));
        let top = cross(f, 2, x, y).unwrap() * 63.0 / n as f32;
        let out = |v: f32, a: f32, b: f32| (a - v).max(v - b).max(0.0);
        for z in 0..NF {
            cover = cover.max(out(at(&f.over, x, y, z, COVER), covers(lo), covers(hi)));
            if walls(n, x, y) < 2 && (z as f32 - top).abs() < half {
                let asks = |a: f32| (0.5 + (z as f32 - top + depth(a)) / 16.0).clamp(0.0, 1.0);
                body = body.max(out(at(&f.over, x, y, z, BODY), asks(lo), asks(hi)));
            }
            if (z as f32 - top).abs() > 4.0 * half + 2.0 {
                body = body.max(at(&f.over, x, y, z, BODY));
            }
        }
    }
    (cover, body)
}

#[test]
fn froth_covers_its_columns_and_lies_as_deep_as_its_air() {
    for n in [9usize, 15] {
        let (mut cover, mut body) = (0.0f32, 0.0f32);
        for (k, a) in [1e-4f32, 0.004, 0.06, 1.0, 5.0, 12.0].into_iter().enumerate() {
            let h = 0.45 * n as f32 + 0.3 * k as f32;
            // four columns by four at one wall: x for y lays them at another
            let patch = |i: usize, j: usize| if (n / 3..n / 3 + 4).contains(&i) && j + 4 >= n { a } else { 0.0 };
            let f = frothing(n, h, patch);
            let (c, b) = froth_off(&f, patch);
            cover = cover.max(c);
            body = body.max(b);
            // the faults planted: the patch laid x for y, and a twentieth of its air
            let turned = froth_off(&frothing(n, h, |i, j| patch(j, i)), patch);
            let thin = froth_off(&frothing(n, h, |i, j| 0.05 * patch(i, j)), patch);
            for (c, b) in [turned, thin] {
                assert!(c.max(b) > 0.01, "{n}: the check does not see a planted fault, {a} m: {turned:?}, {thin:?}");
            }
        }
        println!("{n} cells a side: froth covers {cover:.4} more or less than its air asks for at most");
        println!("  its body is off by {:.3} places at most", 16.0 * body);
        assert!(cover < 1e-3 && body < 0.05 / 16.0, "{n}: {cover}, {body}");
        // the deepest froth that the engine gives is a cell deep. Its lower edge lies where the distance to the
        // surface is felt less, and is drawn higher
        let (a, mut part) = (HOLDS * 1580.0 / n as f32, [f32::MAX; 3]);
        for k in 0..8 {
            let f = frothing(n, 0.5 * n as f32 + k as f32 / 8.0, |_, _| a);
            for (x, y) in (0..NF * NF).map(|p| (p % NF, p / NF)) {
                let body = |z: usize| at(&f.over, x, y, z, BODY);
                let top = cross(&f, 2, x, y).unwrap() * 63.0 / n as f32;
                let z = (0..top as usize).rev().find(|&z| body(z) < 0.5).unwrap();
                let edge = z as f32 + (0.5 - body(z)) / (body(z + 1) - body(z));
                let least = &mut part[walls(n, x, y)];
                *least = least.min((top - edge) / depth(a));
            }
        }
        let [middle, wall, corner] = part;
        println!("  froth a cell deep is drawn {middle:.2} of its depth at least");
        println!("  within a cell of a wall it is drawn {wall:.2} of it, and in a corner {corner:.2}");
    }
}

/// The word of the four numbers of a place as whole numbers: a half float of 0 and up counts its own steps.
fn steps(sheet: &[u32], x: usize, y: usize, z: usize) -> [i32; 4] {
    let p = 2 * (((z / 8) * NF + y) * ATLAS + (z % 8) * NF + x);
    [sheet[p] & 0xffff, sheet[p] >> 16, sheet[p + 1] & 0xffff, sheet[p + 1] >> 16].map(|k| k as i32)
}

#[test]
fn a_state_is_drawn_to_the_same_bits_again() {
    let n = 15;
    let nc = n * n * n;
    // the golden states, and after each the same with nothing white in it
    let states: Vec<Vec<f32>> = (0..8).map(|k| {
        let mut s = laid(n, k / 2);
        s[MIST * nc..LIES * nc].iter_mut().for_each(|v| *v *= (1 - k % 2) as f32);
        s
    }).collect();
    let draw = |f: &mut Fluid, t: f64, s: &[f32]| {
        f.next.copy_from_slice(s);
        f.put(t, t);
        assert!(f.cells_at(t));
        f.draw(false);
        f.over.clone()
    };
    let mut used = Fluid::new(n, 1580.0 / n as f32);
    for i in 0..16 {
        let (t, s) = (i as f64, &states[i % 8]);
        let white = draw(&mut Fluid::new(n, 1580.0 / n as f32), 0.0, s);
        assert!(draw(&mut used, t, s) == white, "state {} is drawn otherwise after the others", i % 8);
        // the fault planted: one number of one cell is off by a 256th
        let mut off = s.clone();
        off[MIST * nc + nc - 8] += 1.0 / 256.0;
        assert!(draw(&mut used, t + 0.5, &off) != white, "the bits do not tell a cell that is off");
    }
}

#[test]
fn x_for_y_turns_the_white() {
    let bits = |f: &Fluid, g: &Fluid, turn: bool| {
        // the places where one of the four numbers parts, and by how many steps of a half float at most. The body is
        // read where one of the two is 1/2 and up: froth has no body under that
        let (mut apart, mut most) = (0, 0);
        for p in 0..NF * NF * NF {
            let (x, y, z) = (p % NF, p / NF % NF, p / (NF * NF));
            let (i, j) = if turn { (y, x) } else { (x, y) };
            let (a, b) = (steps(&f.over, x, y, z), steps(&g.over, i, j, z));
            for k in 0..4 {
                if k < BODY || a[k].max(b[k]) >= 0x3800 {
                    apart += (a[k] != b[k]) as u32;
                    most = most.max((a[k] - b[k]).abs());
                }
            }
        }
        (apart, most)
    };
    for n in [9usize, 15, 27] {
        let mut told = (0, 0);
        for k in 0..4 {
            let (nc, state) = (n * n * n, laid(n, k));
            let mut other = vec![0.0f32; LANES * nc];
            for (c, v) in state.iter().enumerate() {
                let (x, y, rest) = (c % n, c / n % n, c / (n * n));
                // the ice's low and high side along x are 1 and 2, along y 3 and 4
                let side = |v: f32| {
                    let s = v as u32 / 2;
                    lies(v as u32 % 2 == 1, match s { 1 | 2 => s + 2, 3 | 4 => s - 2, s => s })
                };
                other[(rest * n + x) * n + y] = if c < LIES * nc { *v } else { side(*v) };
            }
            let [f, g] = [state, other].map(|s| {
                let mut f = Fluid::new(n, 1580.0 / n as f32);
                f.next.copy_from_slice(&s);
                f.put(0.0, 0.0);
                f.draw_now(false);
                f
            });
            let (apart, most) = bits(&f, &g, true);
            told = (told.0.max(apart), told.1.max(most));
            // the fault planted: a picture that takes x for y
            let (apart, most) = bits(&f, &g, false);
            assert!(apart > 10_000 && most > 100, "{n}, {k}: the check does not see x taken for y: {apart}, {most}");
        }
        let (apart, most) = told;
        println!("{n} cells a side, x for y: {apart} of the white sheet's 1,048,576 numbers part");
        println!("  they part by {most} step of a half float at most");
        assert!(most <= 1, "{n}: x for y parts by {most} steps");
    }
}

#[test]
fn a_state_that_stands_gives_one_white_at_every_time() {
    // in how many of 60 pictures the white sheet is not the first one's, where the state that comes at 1.2 s is off
    // by `by` in one cell
    let moves = |n: usize, by: f32| {
        let nc = n * n * n;
        let mut f = Fluid::new(n, 1580.0 / n as f32);
        for t in [0.0, 0.3, 0.5, 1.2, 1.6, 2.4] {
            f.next.copy_from_slice(&laid(n, 2));
            f.next[MIST * nc + nc - 8] += if t == 1.2 { by } else { 0.0 };
            f.put(t, t);
        }
        let mut first = Vec::new();
        (0..60).filter(|i| {
            assert!(f.cells_at(*i as f64 * 0.041));
            f.draw(false);
            if *i == 0 {
                first = f.over.clone();
            }
            f.over != first
        }).count()
    };
    for n in [9usize, 15] {
        assert_eq!(moves(n, 0.0), 0, "{n}: the white moves by itself");
        // the fault planted: the pictures from 0.5 to 1.6 s are 26 of the 60
        let seen = moves(n, 1.0 / 64.0);
        assert!(seen > 20 && seen < 28, "{n}: the check sees {seen} of the 26 pictures that move");
    }
}

#[test]
fn water_drawn_as_a_surface_is_no_spray() {
    // a cell of thrown water is `SPRAY` white. Where it is the rim of a ball of water, the picture draws the ball's
    // surface there. Where it lies in even spray, the picture draws no surface
    const SPRAY: f32 = 0.8;
    let n = 15usize;
    let nc = n * n * n;
    let white = |s: &dyn Fn(usize) -> f32| {
        let mut f = Fluid::new(n, 1580.0 / n as f32);
        for c in 0..nc {
            let s = s(c);
            f.next[LIQUID * nc + c] = s;
            f.next[WARMTH * nc + c] = if s > 0.0 { 300.0 } else { 0.0 };
            f.next[THROWN * nc + c] = if s > 0.0 && s < 0.5 { SPRAY } else { 0.0 };
        }
        f.put(0.0, 0.0);
        f.draw_now(false);
        // the mean of the air's white over the places that hold water and lie outside the drawn surface
        let (mut sum, mut count) = (0.0f64, 0.0f64);
        for (x, y, z) in (0..NF * NF * NF).map(|p| (p % NF, p / NF % NF, p / (NF * NF))) {
            let w = wet(&f, x, y, z);
            if w > 0.0 && w < LEVEL {
                sum += (at(&f.over, x, y, z, AIR) / deeper(SPRAY, n as f32 / 63.0)) as f64;
                count += 1.0;
            }
        }
        sum / count
    };
    let (ball, spray) = (white(&|c| ball(n, 4.3, [7.4, 7.7, 7.2], c)), white(&|_| 0.02));
    println!("the air's white beside a ball of water reads {ball:.3} of the spray's, and in even spray {spray:.3}");
    assert!(ball < 0.1, "a ball's rim is drawn as spray: {ball}");
    assert!((spray - 1.0).abs() < 1e-3, "even spray is not drawn: {spray}");
}

#[test]
fn the_pictures_are_the_ones_on_file() {
    // every number here comes from +, -, x, / and square roots of the machine's own floats, so the module in a browser
    // and this build give the same words; the page's check holds the module to the same file
    let mut got = String::new();
    for n in [9usize, 15] {
        let mut f = Fluid::new(n, 1580.0 / n as f32);
        for k in 0..4 {
            f.next.copy_from_slice(&laid(n, k));
            f.put(k as f64 * 0.25, k as f64 / 16.0);
        }
        for i in 1..=48 {
            let at = f.tick(1.0 / 64.0, 5.0);
            if i % 12 != 0 {
                continue;
            }
            let kind = f.draw_now(i == 48);
            let mut h = 0x811c_9dc5u32;
            for w in f.phase.iter().chain(f.over.iter()) {
                h = (h ^ w).wrapping_mul(0x0100_0193);
            }
            got += &format!("{n} {i} {at} {kind} {h:08x}\n");
        }
    }
    let file = include_str!("pictures.txt");
    assert!(got == file, "drawn:\n{got}on file:\n{file}");
}
