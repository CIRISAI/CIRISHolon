//! The checkout a directory is in: its commit and whether its tracked files under the directory are as committed.
//! `build.rs` reads it once, at build time, for the crate's own directory (or `HRT_GIT_DIR` when set at build time)
//! and bakes the answer into the binary as `HRT_COMMIT` and `HRT_COMMIT_CLEAN`; [`built`] reads those back. So the
//! commit a manifest names is the commit the binary was built from, whatever the checkout holds when it runs. This
//! file is std alone, because `build.rs` takes it in by path.

use std::path::Path;

/// `git rev-parse HEAD` in `dir`, and whether `git status --porcelain --untracked-files=no -- .` there prints
/// nothing; `None` when `dir` is in no checkout (or git is absent). Neither command writes the index.
pub fn checkout(dir: &Path) -> Option<(String, bool)> {
    let git = |args: &[&str]| -> Option<String> {
        let o = std::process::Command::new("git").arg("--no-optional-locks").arg("-C").arg(dir).args(args).output().ok()?;
        o.status.success().then(|| String::from_utf8_lossy(&o.stdout).trim().to_string())
    };
    let head = git(&["rev-parse", "HEAD"])?;
    if head.len() != 40 {
        return None;
    }
    let st = git(&["status", "--porcelain", "--untracked-files=no", "--", "."])?;
    Some((head, st.is_empty()))
}

/// The checkout the binary was built from, as `build.rs` baked it; `None` when it was built outside a checkout or
/// without `build.rs`.
#[allow(dead_code)]
pub fn built() -> Option<(String, bool)> {
    let head = option_env!("HRT_COMMIT").filter(|h| h.len() == 40)?;
    let clean = option_env!("HRT_COMMIT_CLEAN")? == "true";
    Some((head.to_string(), clean))
}

/// The directory `build.rs` read, when the binary was built with it.
#[allow(dead_code)]
pub const BUILT_DIR: Option<&str> = option_env!("HRT_GIT_DIR_BUILT");
