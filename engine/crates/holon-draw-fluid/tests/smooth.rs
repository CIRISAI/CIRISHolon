//! What the smooth picture holds to, each against a closed form or the engine's own trace.
use holon_draw_fluid::picture::LEVEL;
use holon_draw_fluid::shape::{plane, under};
use holon_draw_fluid::{lies, Fluid, ATLAS, CLOUD, HAZE, ICE, LIES, LIQUID, NF, STEAM, WARMTH};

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

#[test]
fn a_ball_keeps_its_volume_and_its_radius() {
    let (n, r) = (15usize, 4.3f32);
    let mid = [7.4f32, 7.7, 7.2];
    // each cell's share by 20 x 20 x 20 places in it
    let fill = |c: usize| {
        let p = [(c % n) as f32, ((c / n) % n) as f32, (c / (n * n)) as f32];
        let mut s = 0;
        for q in 0..8000 {
            let u = [(q % 20) as f32, ((q / 20) % 20) as f32, (q / 400) as f32];
            let e: f32 = (0..3).map(|a| (p[a] + (u[a] + 0.5) / 20.0 - mid[a]).powi(2)).sum();
            s += (e < r * r) as u32;
        }
        s as f32 / 8000.0
    };
    let f = drawn(n, 100.0, fill, |_| false);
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
            f.next[HAZE * nc + c] = 0.0;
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

/// A state made of whole sixteenths and sixty-fourths, so that every machine lays the same numbers: a leaning pool with
/// ice in its upper cells, steam in it and haze and cloud over it. `docs/water-cube/smoke-waters.mjs` lays the same.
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
        if s == 0 {
            o[HAZE * nc + c] = ((x + z + k) % 9) as f32 / 8.0;
            o[CLOUD * nc + c] = ((y * z + k) % 5) as f32 / 16.0;
        } else {
            o[STEAM * nc + c] = ((x * y + z) % 4) as f32 / 8.0;
        }
        o[LIES * nc + c] = lies(s > 0 && s < 16, if cold > 0 { ((x + y) % 7) as u32 } else { 0 });
    }
    o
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
