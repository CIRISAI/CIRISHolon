//! SHA-256 (FIPS 180-4), for the pins.
pub fn sha256(d: &[u8]) -> String {
    let mut h: [u32; 8] = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]; let mut k = [0u32; 64]; let mut c = 0; let mut n = 2u32;
    while c < 64 { if (2..n).take_while(|p| p * p <= n).all(|p| n % p != 0) { let r = (n as f64).cbrt(); let mut f = ((r - r.floor()) * 4294967296.) as u64; let _ = &mut f; k[c] = f as u32; c += 1; } n += 1; }
    let mut m = d.to_vec(); m.push(0x80); while m.len() % 64 != 56 { m.push(0); } m.extend_from_slice(&((d.len() as u64) * 8).to_be_bytes());
    for b in m.chunks(64) {
        let mut w = [0u32; 64]; for i in 0..16 { w[i] = u32::from_be_bytes([b[4 * i], b[4 * i + 1], b[4 * i + 2], b[4 * i + 3]]); } for i in 16..64 { let (a, b) = (w[i - 15], w[i - 2]); w[i] = w[i - 16].wrapping_add(a.rotate_right(7) ^ a.rotate_right(18) ^ (a >> 3)).wrapping_add(w[i - 7]).wrapping_add(b.rotate_right(17) ^ b.rotate_right(19) ^ (b >> 10)); }
        let mut s = h; for i in 0..64 { let t = s[7].wrapping_add(s[4].rotate_right(6) ^ s[4].rotate_right(11) ^ s[4].rotate_right(25)).wrapping_add((s[4] & s[5]) ^ (!s[4] & s[6])).wrapping_add(k[i]).wrapping_add(w[i]); let u = (s[0].rotate_right(2) ^ s[0].rotate_right(13) ^ s[0].rotate_right(22)).wrapping_add((s[0] & s[1]) ^ (s[0] & s[2]) ^ (s[1] & s[2])); s = [t.wrapping_add(u), s[0], s[1], s[2], s[3].wrapping_add(t), s[4], s[5], s[6]]; } for i in 0..8 { h[i] = h[i].wrapping_add(s[i]); }
    }
    h.iter().map(|x| format!("{x:08x}")).collect()
}
#[cfg(test)]
mod tests { #[test] fn abc() { assert_eq!(super::sha256(b"abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"); } }
