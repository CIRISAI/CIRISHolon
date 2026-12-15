//! Lane L's referee driver (kernel/SPEC_OPENL.md section 5). usage: openl_ref <request file>
//! One request a line: `line np ring axis k0 k1 k2 n0 n1 n2` (reals as 16 hex digits of their bits; the subs are the `sub`
//! lines before it), `sub ax size`, `vec <file>`, `pure`, `walk`, `read sigma2 h`, `dump <file>`. Each request prints its
//! return and the refusal count; `dump` writes RHO's bytes.
use holon_kernel_ref::openl::OpenLine;
use std::io::Write;

fn hx(s: &str) -> f64 {
    f64::from_bits(u64::from_str_radix(s, 16).expect("hex bits"))
}

fn main() {
    let path = std::env::args().nth(1).expect("request file");
    let text = std::fs::read_to_string(&path).expect("read request file");
    let mut ol = OpenLine::new();
    let mut subs: Vec<(f64, f64)> = vec![];
    let out = std::io::stdout();
    let mut out = out.lock();
    for (ln, line) in text.lines().enumerate() {
        let w: Vec<&str> = line.split_whitespace().collect();
        if w.is_empty() {
            continue;
        }
        let r = match w[0] {
            "sub" => {
                subs.push((hx(w[1]), hx(w[2])));
                1
            }
            "line" => {
                let r = ol.line(&subs, w[1].parse().unwrap(), w[2].parse().unwrap(), w[3].parse().unwrap(), [hx(w[4]), hx(w[5]), hx(w[6])], [hx(w[7]), hx(w[8]), hx(w[9])]);
                subs.clear();
                r
            }
            "vec" => {
                let b = std::fs::read(w[1]).expect("vec file");
                assert_eq!(b.len(), 8 * ol.vec.len(), "vec length");
                for (i, c) in b.chunks(8).enumerate() {
                    ol.vec[i] = f64::from_le_bytes(c.try_into().unwrap());
                }
                1
            }
            "pure" => ol.pure(),
            "walk" => ol.walk(),
            "read" => ol.read(w[1].parse().unwrap(), hx(w[2])),
            "dump" => {
                std::fs::write(w[1], ol.rho_bytes()).expect("dump");
                1
            }
            x => panic!("line {}: unknown request {}", ln + 1, x),
        };
        writeln!(out, "{} {} {}", w[0], r, ol.refusals).unwrap();
    }
}
