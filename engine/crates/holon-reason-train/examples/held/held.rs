//! R48, KU's ablation: the budget's split between the two files (`KU_RESULTS.md`, "The ablation: the budget's split
//! between the two files"). Included by `#[path]` in `examples/kr.rs` (subcommand `held`) and in `tests/ku.rs`.
//!
//! KQ's cut ([`nprune::build_with_order`]) holds two files within the budget: the first, K's counts after the returns
//! at lengths 0 to `C`; the second, the uncut table's plain counts at lengths 0 to 3 (the top of a window's first
//! places). Counted on a longer text the second file grows (504,352 bytes on TinyStories-valid, 688,648 on four times
//! the text), and the first file gets what is left. The ablation holds the second file to another text's (the file
//! alone's), byte for byte, and cuts the first file of the counted text by the same order and the same exact scan
//! within the budget less the held file's bytes.
//!
//! [`build_held`] runs KQ's build unchanged with the budget `budget - held + own`, `own` the counted text's own second
//! file: KQ's scan stops at the first `m` with `first + own <= budget - held + own`, that is `first <= budget - held`,
//! the shortest prefix whose first file fits the part left. The second file and its discounts are then the held
//! table's ([`crate::nescape::Disc::of`] on its levels, as `nprune::cut_with` sets them). Nothing of `src/` changes.

use holon_reason_train::data::Text;
use holon_reason_train::nescape::Disc;
use holon_reason_train::nprune::{self, Built, PLAIN_MAX};
use holon_reason_train::ntable::{self, Mode, NTable};

/// The second file of a text counted to `c`: its plain counts at lengths 0 to `min(c, 3)`. Each level of
/// [`ntable::count`] is counted on its own, so the count to `min(c, 3)` is the count to `c` taken to `min(c, 3)`.
pub fn second_file(text: &Text, c: usize) -> NTable {
    ntable::count_mode(text, Mode::Whole, c.min(PLAIN_MAX))
}

/// The cut of `t` (order `C`) in `order` with the second file held to `held` (plain counts at lengths 0 to
/// `min(C, 3)`), the first file within `budget` less the held file's bytes. Refused: a held table of another order;
/// a held file over the budget.
pub fn build_held(t: &NTable, budget: usize, order: &[(u64, u8, u32, u32)], held: NTable) -> Result<Built, String> {
    let c = t.order();
    let pc = c.min(PLAIN_MAX);
    if held.order() != pc {
        return Err(format!("the held second file holds lengths 0 to {}, the cut's second file 0 to {pc}", held.order()));
    }
    let held_bytes = ntable::packed_size(&held, pc);
    if held_bytes > budget {
        return Err(format!("the held second file takes {held_bytes} bytes, over the budget of {budget}"));
    }
    let own = ntable::packed_size(&t.upto(pc), pc);
    let mut b = nprune::build_with_order(t, budget - held_bytes + own, order)?;
    if b.plain_bytes != own || b.first_bytes > budget - held_bytes {
        return Err(format!("the scan's first file {} bytes is over its part {}", b.first_bytes, budget - held_bytes));
    }
    b.kq.disc_plain = held.levels.iter().map(Disc::of).collect();
    b.kq.plain = held;
    b.plain_bytes = held_bytes;
    Ok(b)
}

/// Which of the windows `score[s .. s + len]` (each start in `starts`) occur whole in `text`. One pass over `text`:
/// a window's first eight bytes, as a key, pick the places compared whole.
pub fn found_whole(text: &[u8], score: &[u8], starts: &[usize], len: usize) -> Vec<bool> {
    assert!(len >= 8, "a window of at least 8 bytes");
    let key = |b: &[u8]| u64::from_le_bytes(b[..8].try_into().unwrap());
    let mut keys: Vec<(u64, usize)> = starts.iter().enumerate().map(|(i, &s)| (key(&score[s..s + len]), i)).collect();
    keys.sort_unstable();
    let mut found = vec![false; starts.len()];
    if text.len() < len {
        return found;
    }
    for p in 0..=text.len() - len {
        let k = key(&text[p..p + 8]);
        let at = keys.partition_point(|&(x, _)| x < k);
        for &(x, i) in &keys[at..] {
            if x != k {
                break;
            }
            if !found[i] && text[p..p + len] == score[starts[i]..starts[i] + len] {
                found[i] = true;
            }
        }
    }
    found
}
