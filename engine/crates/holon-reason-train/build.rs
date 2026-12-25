//! Bakes the checkout the crate is built from into the binary (R52's mend: a manifest's `commit` is the build's
//! commit, not the checkout's at run time). The directory is `HRT_GIT_DIR` when set at build time, else the crate's.
//! Sets `HRT_COMMIT` (40 hex, or empty outside a checkout), `HRT_COMMIT_CLEAN` (`true`, `false`, or empty) and
//! `HRT_GIT_DIR_BUILT`. The script runs again when the crate's files, the checkout's HEAD, its branch's ref or its
//! packed refs change, or when `HRT_GIT_DIR` changes.

#[path = "src/gitstate.rs"]
mod gitstate;

use std::path::{Path, PathBuf};

fn main() {
    println!("cargo:rerun-if-env-changed=HRT_GIT_DIR");
    let dir = std::env::var("HRT_GIT_DIR").unwrap_or_else(|_| std::env::var("CARGO_MANIFEST_DIR").unwrap());
    let dir = PathBuf::from(dir);
    // the crate's own files: an edit moves the clean flag
    println!("cargo:rerun-if-changed=.");
    if dir.as_path() != Path::new(&std::env::var("CARGO_MANIFEST_DIR").unwrap()) {
        println!("cargo:rerun-if-changed={}", dir.display());
    }
    let git = |args: &[&str]| -> Option<String> {
        let o = std::process::Command::new("git").arg("--no-optional-locks").arg("-C").arg(&dir).args(args).output().ok()?;
        o.status.success().then(|| String::from_utf8_lossy(&o.stdout).trim().to_string())
    };
    let mut watch: Vec<String> = vec!["HEAD".into(), "packed-refs".into()];
    if let Some(r) = git(&["symbolic-ref", "-q", "HEAD"]) {
        watch.push(r);
    }
    for w in watch {
        if let Some(p) = git(&["rev-parse", "--git-path", w.as_str()]) {
            let p = if Path::new(&p).is_absolute() { PathBuf::from(p) } else { dir.join(p) };
            if p.exists() {
                println!("cargo:rerun-if-changed={}", p.display());
            }
        }
    }
    let (head, clean) = match gitstate::checkout(&dir) {
        Some((h, c)) => (h, c.to_string()),
        None => (String::new(), String::new()),
    };
    println!("cargo:rustc-env=HRT_COMMIT={head}");
    println!("cargo:rustc-env=HRT_COMMIT_CLEAN={clean}");
    println!("cargo:rustc-env=HRT_GIT_DIR_BUILT={}", dir.display());
}
