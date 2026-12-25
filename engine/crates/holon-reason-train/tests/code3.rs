//! The three-unit code (`src/code3.rs`): the round trip over every value of three units and over every Unicode
//! scalar value, and each refusal.

use holon_reason_train::code3::{decode, decode_str, encode, encode_str, join, Refusal, MAX};

#[test]
fn every_value_round_trips_as_integers() {
    for c in 0..=MAX {
        let u = encode(c);
        assert!(u.iter().all(|&x| x < 128), "{c:#x}: a unit of 128 or more in {u:?}");
        // the units formed again here: the high, middle and low seven bits
        assert_eq!(u, [(c / 16384) as u8, ((c / 128) % 128) as u8, (c % 128) as u8], "{c:#x}");
        assert_eq!(join(u), Ok(c), "{c:#x}");
    }
}

#[test]
fn every_scalar_value_round_trips_through_the_strings() {
    let all: String = (0..=0x10_FFFFu32).filter_map(char::from_u32).collect();
    assert_eq!(all.chars().count(), 0x11_0000 - 0x800);
    let u = encode_str(&all);
    assert_eq!(u.len(), 3 * (0x11_0000 - 0x800));
    assert!(u.iter().all(|&x| x < 128));
    assert_eq!(decode_str(&u).as_deref(), Ok(all.as_str()));
}

#[test]
fn refusals() {
    for bad in 128..=255u8 {
        assert_eq!(join([0, bad, 0]), Err(Refusal::Unit(1)));
        assert_eq!(decode([bad, 0, 0]), Err(Refusal::Unit(0)));
        assert_eq!(decode_str(&[0, 0, 65, 0, 0, bad]), Err(Refusal::Unit(5)));
    }
    assert_eq!(decode_str(&[0, 0, 65, 0]), Err(Refusal::Length(4)));
    assert_eq!(decode_str(&[0, 0]), Err(Refusal::Length(2)));
    for v in [0x11_0000u32, 0x12_3456, MAX] {
        assert_eq!(decode(encode(v)), Err(Refusal::OverMax(v)));
    }
    for v in [0xD800u32, 0xDBFF, 0xDC00, 0xDFFF] {
        assert_eq!(decode(encode(v)), Err(Refusal::Surrogate(v)));
    }
    assert_eq!(decode(encode(0xD7FF)), Ok('\u{D7FF}'));
    assert_eq!(decode(encode(0xE000)), Ok('\u{E000}'));
    assert_eq!(decode(encode(0x10_FFFF)), Ok('\u{10FFFF}'));
}
