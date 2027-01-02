//! JOIN-RATE-2's store (amendment 3): every finished integral is written to a file as it comes, so a run that is stopped goes on from
//! its last one. `JR2_STORE` names the file; without it nothing is kept and every integral is computed.
//!
//! A value is found again only under the exact bits of all it was computed from: the integral's own arguments and faults, the outer
//! rule's level, the inner rule's tolerance, budget and depth, the LPM start's bound, and what the machine's own `exp`, `ln` and their
//! like return. With it come back the four counters of its own evaluation, so a line that prints them is the same line. The thread count is not in the key: the nodes are summed in their own
//! order. One line a value, closed by a mark and written in one call; a line cut short by a stop is passed over and its value computed
//! again. The file belongs to one build: the run's script names it by the program's own digest.
use crate::join_rate2::{BUDGET, BUDGET_HITS, CEILING, DEPTH, INNER_EREL, OUTER, PANELS, START_BOUND, ZEROED};
use std::collections::HashMap;
use std::io::{Read, Write};
use std::path::PathBuf;
use std::sync::atomic::Ordering::Relaxed;
use std::sync::{Mutex, OnceLock};

/// What is kept of one integral: its two values (the second `0.0` where there is one) and its four counters.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Kept {
    pub v: [f64; 2],
    pub n: [u64; 4],
}

/// The values of one file.
pub struct Store {
    path: PathBuf,
    kept: HashMap<String, Kept>,
}

/// The line of one value.
fn line(key: &str, k: &Kept) -> String {
    format!("{key}|{:016x} {:016x}|{} {} {} {}|.\n", k.v[0].to_bits(), k.v[1].to_bits(), k.n[0], k.n[1], k.n[2], k.n[3])
}
/// The value of one line, `None` where the line is not whole.
fn parse(l: &str) -> Option<(String, Kept)> {
    let f: Vec<&str> = l.split('|').collect();
    if f.len() != 4 || f[3] != "." || f[0].is_empty() {
        return None;
    }
    let bits: Vec<&str> = f[1].split(' ').collect();
    let n: Option<Vec<u64>> = f[2].split(' ').map(|x| x.parse().ok()).collect();
    let n = n?;
    if bits.len() != 2 || bits.iter().any(|b| b.len() != 16) || n.len() != 4 {
        return None;
    }
    let v = |b: &str| u64::from_str_radix(b, 16).ok().map(f64::from_bits);
    Some((f[0].to_string(), Kept { v: [v(bits[0])?, v(bits[1])?], n: [n[0], n[1], n[2], n[3]] }))
}
impl Store {
    /// The store in the file at `path`, made if there is none. Of two lines under one key the first stands.
    pub fn open(path: PathBuf) -> std::io::Result<Store> {
        let mut text = vec![];
        if path.exists() {
            std::fs::File::open(&path)?.read_to_end(&mut text)?;
        }
        if !text.is_empty() && *text.last().unwrap() != b'\n' {
            // a stop in the middle of a line: close it, so that the next value starts a line of its own
            std::fs::OpenOptions::new().append(true).open(&path)?.write_all(b"\n")?;
        }
        let mut kept = HashMap::new();
        for l in String::from_utf8_lossy(&text).split('\n') {
            if let Some((k, v)) = parse(l) {
                kept.entry(k).or_insert(v);
            }
        }
        Ok(Store { path, kept })
    }
    pub fn get(&self, key: &str) -> Option<Kept> {
        self.kept.get(key).copied()
    }
    /// Written to the file first, then held.
    pub fn put(&mut self, key: &str, k: Kept) -> std::io::Result<()> {
        assert!(!key.contains('|') && !key.contains('\n'), "a key holds no mark");
        let mut f = std::fs::OpenOptions::new().create(true).append(true).open(&self.path)?;
        f.write_all(line(key, &k).as_bytes())?;
        f.sync_data()?;
        self.kept.insert(key.to_string(), k);
        Ok(())
    }
    pub fn len(&self) -> usize {
        self.kept.len()
    }
    pub fn is_empty(&self) -> bool {
        self.kept.is_empty()
    }
}

/// The run's store: not looked for yet, or looked for (`None` inside where `JR2_STORE` is not set).
static STORE: Mutex<Option<Option<Store>>> = Mutex::new(None);

/// What the functions the integrals call return at 2,048 fixed points each, as one number (FNV-1a over the bits). The system's library
/// picks its code by the processor, and another choice returns another last bit.
pub fn functions() -> u64 {
    static F: OnceLock<u64> = OnceLock::new();
    *F.get_or_init(|| {
        let mut h = 0xcbf2_9ce4_8422_2325u64;
        for i in 1..=2048u32 {
            let x = i as f64 / 64.0;
            let y = i as f64 / 8192.0;
            for v in [x.exp(), (-x).exp(), y.exp(), (-y).exp(), y.exp_m1(), x.ln(), y.ln(), y.ln_1p(), (-y).ln_1p(), x.sinh(), x.cosh(), y.tanh(), x.cos()] {
                for b in v.to_bits().to_le_bytes() {
                    h = (h ^ b as u64).wrapping_mul(0x0000_0100_0000_01b3);
                }
            }
        }
        h
    })
}

/// The settings every integral is computed under, by their bits.
pub fn settings() -> String {
    let level = OUTER.lock().unwrap().0;
    let erel = INNER_EREL.lock().unwrap().to_bits();
    let start = START_BOUND.lock().unwrap().to_bits();
    format!("L{level} E{erel:016x} B{} D{} S{start:016x} M{:016x}", BUDGET.load(Relaxed), DEPTH.load(Relaxed), functions())
}
fn counts() -> [u64; 4] {
    [PANELS.load(Relaxed), BUDGET_HITS.load(Relaxed), ZEROED.load(Relaxed), CEILING.load(Relaxed)]
}
/// The value kept under `key` and the present settings, or the one `f` computes, which is then kept. The integrals are taken one after
/// another, so the counters' change over `f` is its own.
pub fn keep(key: &str, f: impl FnOnce() -> [f64; 2]) -> [f64; 2] {
    let mut store = STORE.lock().unwrap();
    let st = store.get_or_insert_with(|| {
        std::env::var_os("JR2_STORE").map(|p| Store::open(PathBuf::from(p)).expect("JR2_STORE is not a file that can be read and written"))
    });
    let Some(st) = st else {
        drop(store);
        return f();
    };
    let key = format!("{key} {}", settings());
    if let Some(k) = st.get(&key) {
        for (c, n) in [&PANELS, &BUDGET_HITS, &ZEROED, &CEILING].into_iter().zip(k.n) {
            c.fetch_add(n, Relaxed);
        }
        return k.v;
    }
    let before = counts();
    let v = f();
    let after = counts();
    let n = [after[0] - before[0], after[1] - before[1], after[2] - before[2], after[3] - before[3]];
    st.put(&key, Kept { v, n }).expect("the store cannot be written");
    v
}

#[cfg(test)]
mod tests {
    use super::*;
    fn file(name: &str) -> PathBuf {
        let p = std::env::temp_dir().join(format!("jr2_store_{}_{name}", std::process::id()));
        let _ = std::fs::remove_file(&p);
        p
    }
    const A: Kept = Kept { v: [-1.5e-300, 0.1], n: [7, 0, 3, 1] };
    const B: Kept = Kept { v: [f64::NAN, -0.0], n: [1, 2, 3, 4] };

    #[test]
    fn values_come_back_bit_for_bit() {
        let p = file("bits");
        let mut s = Store::open(p.clone()).unwrap();
        s.put("a 1", A).unwrap();
        s.put("b 2", B).unwrap();
        let t = Store::open(p.clone()).unwrap();
        assert_eq!(t.len(), 2);
        assert_eq!(t.get("a 1").unwrap(), A);
        let b = t.get("b 2").unwrap();
        assert_eq!((b.v[0].to_bits(), b.v[1].to_bits(), b.n), (B.v[0].to_bits(), B.v[1].to_bits(), B.n));
        assert!(t.get("a 2").is_none() && t.get("a").is_none());
        std::fs::remove_file(p).unwrap();
    }
    /// Every cut of the last line, byte by byte: the first value stands, the cut one is never read as another, and the next line is whole.
    #[test]
    fn a_line_cut_short_is_passed_over() {
        let p = file("cut");
        let (l1, l2) = (line("a 1", &A), line("b 2", &B));
        for n in 0..l2.len() {
            std::fs::write(&p, format!("{l1}{}", &l2[..n])).unwrap();
            let mut s = Store::open(p.clone()).unwrap();
            assert_eq!(s.get("a 1").unwrap(), A);
            // the whole text without its line end is whole
            assert_eq!(s.get("b 2").is_some(), n == l2.len() - 1, "cut at {n}");
            s.put("c 3", A).unwrap();
            let t = Store::open(p.clone()).unwrap();
            assert_eq!(t.get("c 3").unwrap(), A, "cut at {n}");
            assert_eq!(t.get("a 1").unwrap(), A);
        }
        std::fs::remove_file(p).unwrap();
    }
    #[test]
    fn of_two_lines_the_first_stands() {
        let p = file("two");
        std::fs::write(&p, format!("{}{}", line("a 1", &A), line("a 1", &Kept { v: [2.0, 2.0], n: [0; 4] }))).unwrap();
        assert_eq!(Store::open(p.clone()).unwrap().get("a 1").unwrap(), A);
        std::fs::remove_file(p).unwrap();
    }
}
