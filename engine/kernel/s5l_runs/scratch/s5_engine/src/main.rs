// Scratch for briefs/LAW.md (Brief 9), the estimate behind E0 (e): the engine's own `Sim` against B6's lines.
// (1) The record again: `Sim` built by `compare0_harvest.rs`'s `engine_dimer` calls, with its offset of (15, 15, 10)
//     bohr and the far term at 40 bohr, under the record's own law (`ct3/wall_ct3.json`, `r_cut` 0): the field's and
//     the five seam columns' near less far at 13 figures against `compare0/served.json`'s prints.
// (2) E0 (e): the same `Sim` with its six atoms at the table's own doubles, no offset, the seam's `r_cut` 14.0 and
//     its table off, one column alone or the five together: `e_seam` against B6's lines with the unit words 1.0 and
//     the host's exponential, by bits, on the 65 dimers, on `linear_R2.9` with its acceptor moved 2.00 to 14.00
//     bohr along z by 0.02, and at the two corners of the switch.
// The fixture's lines are `holon-render/tests/common/quartet.rs`'s (`banked_sim`, `scene`), restated because that
// file reads its water table by this package's own manifest directory.
use holon_chem::elements::{Species, HYDROGEN, OXYGEN};
use holon_chem::pair::{generate_pair_table, PairTable};
use holon_render::bank::Host;
use holon_render::field::water_charge_at_pin;
use holon_render::seam::{SeamModel, SeamPlant};
use holon_render::sim::{Boundary, Dims, Sim};
use holon_render::{load_pair_table, TABLE_OK};
use std::sync::OnceLock;

const ENGINE: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../../..");

struct Bank {
    hh: PairTable,
    oh: PairTable,
    oo: PairTable,
    trimer: Box<holon_chem::trimer::TrimerTable>,
    water: Box<holon_chem::water::WaterTable>,
}

fn banked() -> &'static Bank {
    static B: OnceLock<Bank> = OnceLock::new();
    B.get_or_init(|| Bank {
        hh: generate_pair_table(HYDROGEN, HYDROGEN, 48),
        oh: generate_pair_table(OXYGEN, HYDROGEN, 48),
        oo: generate_pair_table(OXYGEN, OXYGEN, 48),
        trimer: Box::new(holon_chem::trimer::generate().expect("the H3 table generates")),
        water: Box::new(
            holon_chem::water::from_text(
                &std::fs::read_to_string(format!("{ENGINE}/crates/holon-chem/tests/data/s2/s2_water_table.txt")).expect("the water table"),
            )
            .expect("the committed (O,H,H) table parses"),
        ),
    })
}

fn scene(species: &[Species], positions: &[[f64; 3]]) -> Box<Sim> {
    let b = banked();
    let mut s = Box::new(Sim::empty());
    assert_eq!(load_pair_table(&mut s, &b.hh, Host::Native), TABLE_OK);
    assert_eq!(load_pair_table(&mut s, &b.oh, Host::Native), TABLE_OK);
    assert_eq!(load_pair_table(&mut s, &b.oo, Host::Native), TABLE_OK);
    s.trimer = (*b.trimer).clone();
    s.water = (*b.water).clone();
    s.reset(species.len());
    for (i, sp) in species.iter().enumerate() {
        assert!(s.set_species(i, *sp));
    }
    for (i, c) in positions.iter().enumerate() {
        s.atoms[i].x = c[0];
        s.atoms[i].y = c[1];
        s.atoms[i].z = c[2];
        s.atoms[i].vx = 0.0;
        s.atoms[i].vy = 0.0;
        s.atoms[i].vz = 0.0;
    }
    s.many_body_order = 0;
    s
}

/// `compare0_harvest.rs`'s `engine_dimer`, its calls in its order; the offset is the caller's.
fn engine_dimer(pos: &[[f64; 3]; 6], seam: Option<SeamModel>, q: f64) -> Box<Sim> {
    let species = [OXYGEN, HYDROGEN, HYDROGEN, OXYGEN, HYDROGEN, HYDROGEN];
    let mut s = scene(&species, pos);
    s.dims = Dims::Three;
    s.boundary = Boundary::Open;
    s.width = 80.0;
    s.height = 30.0;
    s.depth = 30.0;
    s.sync_species();
    s.adopt_table_timescale();
    s.rebase();
    s.set_field(true, Some(q)).expect("open box admits the field");
    s.seam_plant = SeamPlant::None;
    s.set_seam(seam).expect("no acuity frame");
    s.refresh_pairs();
    s.compute_forces();
    s
}

// ---- the record's files, by a scanner of this file's own ---------------------------------------------------------
fn num_after(text: &str, key: &str) -> f64 {
    let at = text.find(&format!("\"{key}\":")).unwrap_or_else(|| panic!("no {key}")) + key.len() + 3;
    let rest = text[at..].trim_start();
    let end = rest.find(|c: char| !(c.is_ascii_digit() || c == '.' || c == '-' || c == '+' || c == 'e' || c == 'E')).unwrap();
    rest[..end].parse().unwrap()
}

fn nine(text: &str) -> [[f64; 3]; 3] {
    let mut out = [[0.0; 3]; 3];
    let mut k = 0;
    let mut cur = String::new();
    for ch in text.chars() {
        if ch.is_ascii_digit() || ch == '.' || ch == '-' || ch == '+' || ch == 'e' || ch == 'E' {
            cur.push(ch);
        } else if !cur.is_empty() {
            out[k / 3][k % 3] = cur.parse().unwrap();
            cur.clear();
            k += 1;
            if k == 9 {
                break;
            }
        }
    }
    assert_eq!(k, 9);
    out
}

struct Node {
    name: String,
    r: [[f64; 3]; 6],
    prints: [f64; 6], // served_field, wall_oo, wall_oh, wall_hh, contact_ho, contact_hh
}

fn nodes() -> Vec<Node> {
    let text = std::fs::read_to_string(format!("{ENGINE}/../conformance/water_observatory/compare0/served.json")).unwrap();
    let mut out = Vec::new();
    for part in text.split("{\"node\": \"").skip(1) {
        let name = part[..part.find('"').unwrap()].to_string();
        let d = nine(&part[part.find("\"donor_centers\":").unwrap() + 16..]);
        let a = nine(&part[part.find("\"acceptor_centers\":").unwrap() + 19..]);
        let keys = ["served_field", "wall_oo", "wall_oh", "wall_hh", "contact_ho", "contact_hh"];
        let mut prints = [0.0; 6];
        for (i, k) in keys.iter().enumerate() {
            prints[i] = num_after(part, k);
        }
        out.push(Node { name, r: [d[0], d[1], d[2], a[0], a[1], a[2]], prints });
    }
    out
}

// ---- B4 item 5 and B6, with the unit words 1.0 --------------------------------------------------------------------
#[derive(Clone, Copy)]
struct Row {
    p0: f64,
    p1: f64,
    p2: f64,
    p3: f64,
    p4: f64,
    p5: f64,
}

struct Words {
    wall: [[f64; 2]; 3],    // a, b of slots O-O, H-O, H-H
    contact: [[f64; 2]; 3], // p, c
}

fn rows(w: &Words, on: u32, rc: f64, band: f64) -> [Option<Row>; 3] {
    let (e, l) = (1.0f64, 1.0f64);
    let mut out = [None; 3];
    for s in 0..3 {
        let wall = on & (4 << s) != 0;
        let contact = s > 0 && on & (16 << s) != 0;
        if !wall && !contact {
            continue;
        }
        out[s] = Some(Row {
            p0: if wall { w.wall[s][0] * e } else { 0.0 },
            p1: w.wall[s][1] / l,
            p2: if contact { -(w.contact[s][0] * e) } else { 0.0 },
            p3: if contact { w.contact[s][1] / l } else { 0.0 },
            p4: (rc - band) * l,
            p5: rc * l,
        });
    }
    out
}

/// One pair of molecules in the pass's order, kind 5 alone: the energy, and how many site pairs took the band.
fn b6(r: &[[f64; 3]; 6], rows: &[Option<Row>; 3], rc: f64, ext: f64) -> (f64, u32) {
    let rc2 = rc * rc;
    let rmol = rc + (2.0 * ext);
    let rmol2 = rmol * rmol;
    let (ox, oy, oz) = (r[0][0] - r[3][0], r[0][1] - r[3][1], r[0][2] - r[3][2]);
    let (oox, ooy) = (ox - 0.0, oy - 0.0);
    let roo = ((oox * oox) + (ooy * ooy)) + (oz * oz);
    let mut ep = 0.0f64;
    let mut band = 0u32;
    if roo >= rmol2 {
        return (ep, band);
    }
    for a in 0..3 {
        for b in 0..3 {
            let (dx, dy, dz, r2);
            if a == 0 && b == 0 {
                dx = oox;
                dy = ooy;
                dz = oz;
                r2 = roo;
            } else {
                let x = (r[a][0] - r[3 + b][0]) - 0.0;
                let y = (r[a][1] - r[3 + b][1]) - 0.0;
                let z = r[a][2] - r[3 + b][2];
                dx = x;
                dy = y;
                dz = z;
                r2 = ((dx * dx) + (dy * dy)) + (dz * dz);
            }
            let _ = (dx, dy, dz);
            if r2 >= rc2 {
                continue;
            }
            let rs = r2.sqrt();
            let mut e = 0.0f64;
            if let Some(p) = rows[(a != 0) as usize + (b != 0) as usize] {
                // item 1
                let (sw, dsw);
                let mut third = false;
                if rs <= p.p4 {
                    sw = 1.0;
                    dsw = 0.0;
                } else if rs <= p.p5 {
                    let w = p.p5 - p.p4;
                    let x = (rs - p.p4) / w;
                    let x2 = x * x;
                    let x3 = x2 * x;
                    sw = ((1.0 - (10.0 * x3)) + ((15.0 * x3) * x)) - ((6.0 * x3) * x2);
                    dsw = ((((-30.0) * x2) + (60.0 * x3)) - ((30.0 * x3) * x)) / w;
                    band += 1;
                } else {
                    sw = 0.0;
                    dsw = 0.0;
                    third = true;
                }
                if third {
                    e = e + rs;
                } else if sw != 0.0 {
                    // items 3 to 5
                    let nb1 = -p.p1;
                    let t1 = p.p0 * (nb1 * rs).exp();
                    let (uu, du);
                    if p.p2 == 0.0 {
                        uu = t1;
                        du = nb1 * t1;
                    } else {
                        let nb2 = -p.p3;
                        let t2 = p.p2 * (nb2 * rs).exp();
                        uu = t1 + t2;
                        du = (nb1 * t1) + (nb2 * t2);
                    }
                    let (mut es, mut ds) = (uu, du);
                    if sw != 1.0 {
                        es = sw * uu;
                        ds = (dsw * uu) + (sw * du);
                    }
                    let _ = (ds, &mut ds);
                    e = e + es;
                    let _ = &mut es;
                }
            }
            ep = ep + e;
        }
    }
    (ep, band)
}

fn model(w: &Words, on: u32, r_cut: f64) -> SeamModel {
    SeamModel {
        a: if on & 4 != 0 { w.wall[0][0] } else { 0.0 },
        b: w.wall[0][1],
        a_oh: if on & 8 != 0 { w.wall[1][0] } else { 0.0 },
        b_oh: w.wall[1][1],
        a_hh: if on & 16 != 0 { w.wall[2][0] } else { 0.0 },
        b_hh: w.wall[2][1],
        p: if on & 32 != 0 { w.contact[1][0] } else { 0.0 },
        c: w.contact[1][1],
        p_hh: if on & 64 != 0 { w.contact[2][0] } else { 0.0 },
        c_hh: w.contact[2][1],
        r_cut,
        ct_table_on: false,
        ..SeamModel::NO_WALL
    }
}

fn fig13(x: f64) -> String {
    format!("{:.12e}", x)
}

fn main() {
    let t3 = std::fs::read_to_string(format!("{ENGINE}/../conformance/water_observatory/ct3/wall_ct3.json")).unwrap();
    let g = |k: &str| num_after(&t3, k);
    let w = Words {
        wall: [[g("a"), g("b")], [g("a_oh"), g("b_oh")], [g("a_hh"), g("b_hh")]],
        contact: [[0.0, 0.0], [g("p"), g("c")], [g("p_hh"), g("c_hh")]],
    };
    let q = water_charge_at_pin();
    println!("the charge: 0x{:016x}; the words: wall {:?} contact {:?}", q.to_bits(), w.wall, w.contact);
    let ns = nodes();
    println!("{} dimers; row 5 is {}; row 64 is {}", ns.len(), ns[5].name, ns[64].name);

    // (1) the record again
    let names = ["served_field", "wall_oo", "wall_oh", "wall_hh", "contact_ho", "contact_hh"];
    let ons = [0u32, 4, 8, 16, 32, 64];
    let mut same = [0usize; 6];
    let mut worst = [0.0f64; 6];
    let mut differ: [Vec<String>; 6] = Default::default();
    for n in &ns {
        for c in 0..6 {
            let m = if c == 0 { model(&w, 124, 0.0) } else { model(&w, ons[c], 0.0) };
            let mut near = n.r;
            let mut far = n.r;
            for i in 0..6 {
                near[i] = [n.r[i][0] + 15.0, n.r[i][1] + 15.0, n.r[i][2] + 10.0];
                // the harvest moves the acceptor's fragment 40 bohr along x, then adds the offset
                let fx = if i >= 3 { n.r[i][0] + 40.0 } else { n.r[i][0] };
                far[i] = [fx + 15.0, n.r[i][1] + 15.0, n.r[i][2] + 10.0];
            }
            let s = engine_dimer(&near, Some(m), q);
            let f = engine_dimer(&far, Some(m), q);
            let v = if c == 0 { s.e_field - f.e_field } else { s.e_seam - f.e_seam };
            if fig13(v) == fig13(n.prints[c]) {
                same[c] += 1;
            } else {
                // in units of the print's last figure
                let unit = 10f64.powi(n.prints[c].abs().log10().floor() as i32 - 12);
                differ[c].push(format!("{} ({:.3} of a unit)", n.name, (v - n.prints[c]).abs() / unit));
            }
            let d = ((v - n.prints[c]) / n.prints[c]).abs();
            if d > worst[c] {
                worst[c] = d;
            }
        }
    }
    println!("(1) the record again, the harvest's offset and far term, the record's law (r_cut 0), near less far at 13 figures:");
    for c in 0..6 {
        println!("    {:<12} the print's 13 figures on {} of {} rows; the largest relative difference {:.3e}; the rows that differ: {}", names[c], same[c], ns.len(), worst[c], differ[c].join(", "));
    }

    // (2) E0 (e): no offset, r_cut 14.0, by bits
    let ext = 1.9435738400f64;
    let offs = [121u32, 117, 109, 93, 61, 1];
    println!("(2) e_seam against B6's lines, no offset, r_cut 14.0, the unit words 1.0, the host's exponential, by bits:");
    for &off in &offs {
        let on = 125 & !off;
        let rws = rows(&w, on, 14.0, 2.0);
        let m = model(&w, on, 14.0);
        let mut eq = 0;
        let mut first = String::new();
        for n in &ns {
            let s = engine_dimer(&n.r, Some(m), q);
            let (e, _) = b6(&n.r, &rws, 14.0, ext);
            if s.e_seam.to_bits() == e.to_bits() {
                eq += 1;
            } else if first.is_empty() {
                first = format!("{}: engine 0x{:016x} lines 0x{:016x}", n.name, s.e_seam.to_bits(), e.to_bits());
            }
        }
        // the sweep: one Sim, its acceptor moved; every 50th placement also by a Sim built new
        let base = ns[5].r;
        let place = |sz: f64| {
            let mut r = base;
            for i in 3..6 {
                r[i] = [base[i][0] + 0.0, base[i][1] + 0.0, base[i][2] + sz];
            }
            r
        };
        let mut szs: Vec<f64> = (0..=600).map(|i| 2.0 + ((i as f64) * 0.02)).collect();
        szs.push(f64::from_bits(0x401a144533f99d33));
        szs.push(f64::from_bits(0x40210a2267a62fea));
        let mut moved = engine_dimer(&place(szs[0]), Some(m), q);
        let (mut eqs, mut inband, mut fresh_eq, mut fresh) = (0, 0, 0, 0);
        let mut zero_from = None;
        for (k, &sz) in szs.iter().enumerate() {
            let r = place(sz);
            for i in 0..6 {
                moved.set_position_3d(i, r[i][0], r[i][1], r[i][2]);
            }
            moved.refresh_pairs();
            moved.compute_forces();
            let (e, band) = b6(&r, &rws, 14.0, ext);
            if band > 0 {
                inband += 1;
            }
            if moved.e_seam.to_bits() == e.to_bits() {
                eqs += 1;
            } else if first.is_empty() {
                first = format!("sz {}: engine 0x{:016x} lines 0x{:016x}", sz, moved.e_seam.to_bits(), e.to_bits());
            }
            if k < 601 && e.to_bits() != 0 {
                zero_from = None;
            } else if k < 601 && zero_from.is_none() {
                zero_from = Some(sz);
            }
            if k % 50 == 0 || k >= 601 {
                fresh += 1;
                let s = engine_dimer(&r, Some(m), q);
                if s.e_seam.to_bits() == moved.e_seam.to_bits() {
                    fresh_eq += 1;
                }
            }
        }
        println!(
            "    off {:>3} (on {:>3}): the 65 dimers {} of {}; the 603 placements {} of {} ({} with a site pair in the band; +0.0 from sz {:?} on); a Sim built new equals the moved one at {} of {}{}",
            off, on, eq, ns.len(), eqs, szs.len(), inband, zero_from, fresh_eq, fresh,
            if first.is_empty() { String::new() } else { format!("; the first that differs: {first}") }
        );
    }
}
