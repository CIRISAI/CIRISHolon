//! The three-unit code of U1 (`engine/kernel/briefs/REASON.md` part 6.2): a character `c` is written as three
//! symbols `c >> 14`, `(c >> 7) & 127` and `c & 127`, each under 128, so every character is three symbols and a
//! window that starts on a multiple of three starts on a character.
//!
//! Three units of seven bits hold every value up to `0x1FFFFF`; [`encode`] and [`join`] are each other's inverse on
//! all of them. A character is a Unicode scalar value: [`decode`] refuses a value over `0x10FFFF` and a surrogate,
//! and [`decode_str`] refuses a stream whose length is not a multiple of three. Every function refuses a unit of
//! 128 or more.

/// Why a stream of units is not a character or a text.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Refusal {
    /// A unit of 128 or more, at this place of the stream.
    Unit(usize),
    /// A stream whose length is not a multiple of three.
    Length(usize),
    /// A value over `0x10FFFF`.
    OverMax(u32),
    /// A surrogate, `0xD800 ..= 0xDFFF`.
    Surrogate(u32),
}

/// The largest value three units hold.
pub const MAX: u32 = 0x1F_FFFF;

/// The three units of a value up to [`MAX`].
pub fn encode(c: u32) -> [u8; 3] {
    assert!(c <= MAX, "{c:#x} is over three units");
    [(c >> 14) as u8, ((c >> 7) & 127) as u8, (c & 127) as u8]
}

/// The value of three units; refuses a unit of 128 or more.
pub fn join(u: [u8; 3]) -> Result<u32, Refusal> {
    for (i, &x) in u.iter().enumerate() {
        if x >= 128 {
            return Err(Refusal::Unit(i));
        }
    }
    Ok(((u[0] as u32) << 14) | ((u[1] as u32) << 7) | u[2] as u32)
}

/// The character of three units; refuses a unit of 128 or more, a value over `0x10FFFF` and a surrogate.
pub fn decode(u: [u8; 3]) -> Result<char, Refusal> {
    let v = join(u)?;
    if v > 0x10_FFFF {
        return Err(Refusal::OverMax(v));
    }
    if (0xD800..=0xDFFF).contains(&v) {
        return Err(Refusal::Surrogate(v));
    }
    Ok(char::from_u32(v).expect("a scalar value"))
}

/// A text as units, three a character.
pub fn encode_str(s: &str) -> Vec<u8> {
    let mut out = Vec::with_capacity(3 * s.len());
    for c in s.chars() {
        out.extend_from_slice(&encode(c as u32));
    }
    out
}

/// The text of a stream of units; refuses a length that is not a multiple of three, and every refusal of [`decode`]
/// (a unit's place is its place in the stream).
pub fn decode_str(u: &[u8]) -> Result<String, Refusal> {
    if u.len() % 3 != 0 {
        return Err(Refusal::Length(u.len()));
    }
    let mut s = String::with_capacity(u.len() / 3);
    for (k, t) in u.chunks_exact(3).enumerate() {
        match decode([t[0], t[1], t[2]]) {
            Ok(c) => s.push(c),
            Err(Refusal::Unit(i)) => return Err(Refusal::Unit(3 * k + i)),
            Err(e) => return Err(e),
        }
    }
    Ok(s)
}
