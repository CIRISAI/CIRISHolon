//! R22, the set writer: a set for the reader at the net's stages and 128 positions.
//!
//! Stage `s` is the stream before write `s` as the forward pass holds it ([`Net::stream`]): stage 0 the embedding,
//! the last stage what the read-out sees (16 stages for a 15-write arm, 13 for v6's shape). Files, f32 little-endian
//! with no header: `stage_SS.f32`, `N x 128 x 192`; `logp.f32` as [`crate::logp`] writes it; `windows.win`, `N x 128`
//! bytes (what the net reads); `windows.ctx`, `N x 130` bytes (the byte before the window, its 128 bytes, the byte
//! after). Windows are `stride:START:STRIDE:COUNT` with `START >= 1`, and `N` is a multiple of 32, else refused.
//!
//! The manifest lists for each stage how many places the groups stand turned: the count of turns
//! ([`crate::beat::Shape::turn_after`]) before the stage, modulo 3 (three turns are the identity).

use crate::armio::{put_f32, W};
use crate::beat::{Shape, D, V};
use crate::beat::Net;
use crate::data::Text;
use crate::logp;
use crate::train::T;
use std::io::Write;
use std::path::Path;

/// How many places the groups stand turned at stage `s`.
pub fn turned(sh: &Shape, s: usize) -> usize {
    sh.turn_after[..s].iter().filter(|&&b| b).count() % 3
}

/// The stage file's name.
pub fn stage_name(s: usize) -> String {
    format!("stage_{s:02}.f32")
}

/// Checks a set's terms: `start >= 1`, `count` a multiple of 32, every stage on the net.
pub fn check(net: &Net, start: usize, count: usize, stages: &[usize]) -> Result<(), String> {
    if start < 1 {
        return Err("a set's windows start at byte 1 or later: windows.ctx holds the byte before".into());
    }
    if count == 0 || count % 32 != 0 {
        return Err(format!("a set holds a multiple of 32 windows, given {count}"));
    }
    let nw = net.shape.n_writes();
    if let Some(&s) = stages.iter().find(|&&s| s > nw) {
        return Err(format!("stage {s}: arm {} has stages 0 to {nw}", net.arm.tag()));
    }
    Ok(())
}

pub struct SetRun {
    pub n: usize,
    pub bits_logp: f64,
}

/// Writes the set into `dir`.
pub fn write(net: &mut Net, text: &Text, starts: &[usize], stages: &[usize], dir: &Path) -> std::io::Result<SetRun> {
    std::fs::create_dir_all(dir)?;
    let open = |name: &str| -> std::io::Result<std::io::BufWriter<std::fs::File>> {
        Ok(std::io::BufWriter::new(std::fs::File::create(dir.join(name))?))
    };
    let mut fs: Vec<_> = stages.iter().map(|&s| open(&stage_name(s))).collect::<Result<_, _>>()?;
    let mut fl = open("logp.f32")?;
    let mut fwin = open("windows.win")?;
    let mut fctx = open("windows.ctx")?;
    let mut lp = vec![0f32; T * V];
    let mut nl = 0.0f64;
    for &st in starts {
        let before = text.window(st - 1, 1)[0];
        let win = text.window(st, W);
        net.forward(win);
        for (f, &s) in fs.iter_mut().zip(stages) {
            let x = net.stream(s);
            debug_assert_eq!(x.len(), T * D);
            put_f32(f, x)?;
        }
        logp::rows(net, &mut lp);
        nl += logp::window_nats(win, &lp);
        put_f32(&mut fl, &lp)?;
        fwin.write_all(&win[..T])?;
        fctx.write_all(&[before])?;
        fctx.write_all(win)?;
    }
    for f in fs.iter_mut() {
        f.flush()?;
    }
    fl.flush()?;
    fwin.flush()?;
    fctx.flush()?;
    Ok(SetRun { n: starts.len(), bits_logp: nl / starts.len() as f64 / std::f64::consts::LN_2 })
}
