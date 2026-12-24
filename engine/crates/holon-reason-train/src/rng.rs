//! The two random streams.
//!
//! **The scoring windows are NumPy's, bit for bit.** `origin_measure.py` draws its 400 windows with
//! `np.random.default_rng(20261208).choice(len(text) - T - 2, 400, replace=False)`. That is PCG64 (XSL-RR 128/64)
//! seeded through `SeedSequence`, and `Generator.choice` without replacement on a population over 10,000 with a
//! sample under a fiftieth of it, which is Floyd's algorithm on a hash set followed by a shuffle of the sample, both
//! drawing bounded integers by Lemire's method on 32-bit halves of the 64-bit outputs. All of it is ported here
//! ([`SeedSeq`], [`Pcg64`], [`choice_floyd`]) and the test `scoring_windows` checks the 400 starts against NumPy 2.5.3's.
//!
//! **The training stream is SplitMix64, not NumPy's.** `origin_train.py` draws its starting weights with
//! `rng.normal`, NumPy's ziggurat, whose tables and rejection loop consume a variable count of draws; this crate
//! does not reproduce them, so the windows that follow in the same stream cannot be NumPy's either. The stream here
//! is [`SplitMix64`] with the draws stated on each method. F1's bar is its score, not these bits.

/// SplitMix64 (Steele, Lea and Flood 2014), the same generator as `holon-kernel-ref`'s `reason::Mix`.
#[derive(Clone)]
pub struct SplitMix64(pub u64);

impl SplitMix64 {
    pub fn next(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }
    /// A standard normal by Box and Muller from two draws: `u1 = (d1 >> 11 + 1) 2^-53` in (0, 1],
    /// `u2 = (d2 >> 11) 2^-53` in [0, 1), `sqrt(-2 ln u1) cos(2 pi u2)`, in f64. The sine half is not kept.
    pub fn normal(&mut self) -> f64 {
        let u1 = ((self.next() >> 11) + 1) as f64 * (1.0 / 9_007_199_254_740_992.0);
        let u2 = (self.next() >> 11) as f64 * (1.0 / 9_007_199_254_740_992.0);
        (-2.0 * u1.ln()).sqrt() * (2.0 * std::f64::consts::PI * u2).cos()
    }
    /// A whole number in `[0, n)` from one draw: the high 64 bits of `draw * n` (bias under `n / 2^64`).
    pub fn below(&mut self, n: u64) -> u64 {
        ((self.next() as u128 * n as u128) >> 64) as u64
    }
}

/// The seed of a training stream: `seed * 2^32 + key`, `key` the byte sum of a name (`origin_train.py` seeds its
/// generator with `[seed, sum(condition.encode())]`; for the condition `full` the key is 435).
pub fn stream_seed(seed: u64, name: &str) -> u64 {
    (seed << 32) + name.bytes().map(|b| b as u64).sum::<u64>()
}

// ---------------------------------------------------------------- NumPy's SeedSequence and PCG64

const INIT_A: u32 = 0x43b0_d7e5;
const MULT_A: u32 = 0x931e_8875;
const INIT_B: u32 = 0x8b51_f9dd;
const MULT_B: u32 = 0x58f3_8ded;
const MIX_MULT_L: u32 = 0xca01_f9dd;
const MIX_MULT_R: u32 = 0x4973_f715;
const XSHIFT: u32 = 16;

/// NumPy's `SeedSequence` with no spawn key and a pool of four words.
pub struct SeedSeq {
    pool: [u32; 4],
}

impl SeedSeq {
    /// `entropy` as NumPy assembles it: each integer cut into 32-bit words, least significant first.
    pub fn new(entropy: &[u32]) -> SeedSeq {
        let mut hc = INIT_A;
        let mut hashmix = |v: u32| -> u32 {
            let mut v = v ^ hc;
            hc = hc.wrapping_mul(MULT_A);
            v = v.wrapping_mul(hc);
            v ^ (v >> XSHIFT)
        };
        let mix = |x: u32, y: u32| -> u32 {
            let r = MIX_MULT_L.wrapping_mul(x).wrapping_sub(MIX_MULT_R.wrapping_mul(y));
            r ^ (r >> XSHIFT)
        };
        let mut pool = [0u32; 4];
        for (i, p) in pool.iter_mut().enumerate() {
            *p = hashmix(if i < entropy.len() { entropy[i] } else { 0 });
        }
        for s in 0..4 {
            for d in 0..4 {
                if s != d {
                    let h = hashmix(pool[s]);
                    pool[d] = mix(pool[d], h);
                }
            }
        }
        for &e in entropy.iter().skip(4) {
            for d in 0..4 {
                let h = hashmix(e);
                pool[d] = mix(pool[d], h);
            }
        }
        SeedSeq { pool }
    }
    /// `generate_state(n, np.uint64)`: `2 n` 32-bit words, paired little-endian.
    pub fn generate_u64(&self, n: usize) -> Vec<u64> {
        let mut hc = INIT_B;
        let mut w = Vec::with_capacity(2 * n);
        for i in 0..2 * n {
            let mut v = self.pool[i % 4] ^ hc;
            hc = hc.wrapping_mul(MULT_B);
            v = v.wrapping_mul(hc);
            v ^= v >> XSHIFT;
            w.push(v);
        }
        (0..n).map(|i| w[2 * i] as u64 | ((w[2 * i + 1] as u64) << 32)).collect()
    }
}

const PCG_MULT: u128 = 0x2360_ed05_1fc6_5da4_4385_df64_9fcc_f645;

/// NumPy's `PCG64`: a 128-bit LCG with the XSL-RR output, and its 32-bit buffer.
pub struct Pcg64 {
    state: u128,
    inc: u128,
    has32: bool,
    buf32: u32,
}

impl Pcg64 {
    /// `np.random.default_rng(entropy)`'s bit generator.
    pub fn from_entropy(entropy: &[u32]) -> Pcg64 {
        let v = SeedSeq::new(entropy).generate_u64(4);
        let seed = ((v[0] as u128) << 64) | v[1] as u128;
        let inc = ((v[2] as u128) << 64) | v[3] as u128;
        let mut g = Pcg64 { state: 0, inc: (inc << 1) | 1, has32: false, buf32: 0 };
        g.step();
        g.state = g.state.wrapping_add(seed);
        g.step();
        g
    }
    fn step(&mut self) {
        self.state = self.state.wrapping_mul(PCG_MULT).wrapping_add(self.inc);
    }
    pub fn next_u64(&mut self) -> u64 {
        self.step();
        let hi = (self.state >> 64) as u64;
        let lo = self.state as u64;
        (hi ^ lo).rotate_right((hi >> 58) as u32)
    }
    pub fn next_u32(&mut self) -> u32 {
        if self.has32 {
            self.has32 = false;
            return self.buf32;
        }
        let n = self.next_u64();
        self.has32 = true;
        self.buf32 = (n >> 32) as u32;
        n as u32
    }
    /// `random_bounded_uint64(state, 0, rng, 0, 0)` for `rng < 2^32 - 1`: Lemire's method on 32 bits, `[0, rng]`.
    pub fn bounded_u32(&mut self, rng: u32) -> u32 {
        if rng == 0 {
            return 0;
        }
        if rng == u32::MAX {
            return self.next_u32();
        }
        let excl = rng + 1;
        let mut m = self.next_u32() as u64 * excl as u64;
        let mut left = m as u32;
        if left < excl {
            let threshold = (u32::MAX - rng) % excl;
            while left < threshold {
                m = self.next_u32() as u64 * excl as u64;
                left = m as u32;
            }
        }
        (m >> 32) as u32
    }
}

/// `Generator.choice(pop, size, replace=False)` for `pop > 10_000`, `size <= pop / 50` and `pop < 2^32`: Floyd's
/// algorithm on an open-addressed hash set, then the sample shuffled from its last place down to place 1.
pub fn choice_floyd(g: &mut Pcg64, pop: u64, size: usize) -> Vec<u64> {
    assert!(pop > 10_000 && (size as u64) <= pop / 50 && pop < (1u64 << 32));
    let set_size = (1.2 * size as f64) as u64;
    let mut mask = set_size;
    for s in [1, 2, 4, 8, 16, 32] {
        mask |= mask >> s;
    }
    let mut hash = vec![u64::MAX; (mask + 1) as usize];
    let mut idx = vec![0u64; size];
    for j in pop - size as u64..pop {
        let val = g.bounded_u32(j as u32) as u64;
        let mut loc = val & mask;
        while hash[loc as usize] != u64::MAX && hash[loc as usize] != val {
            loc = (loc + 1) & mask;
        }
        let out = (j - pop + size as u64) as usize;
        if hash[loc as usize] == u64::MAX {
            hash[loc as usize] = val;
            idx[out] = val;
        } else {
            loc = j & mask;
            while hash[loc as usize] != u64::MAX {
                loc = (loc + 1) & mask;
            }
            hash[loc as usize] = j;
            idx[out] = j;
        }
    }
    for i in (1..size).rev() {
        let j = g.bounded_u32(i as u32) as usize;
        idx.swap(i, j);
    }
    idx
}
