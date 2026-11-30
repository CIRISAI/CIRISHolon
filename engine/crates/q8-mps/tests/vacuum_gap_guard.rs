//! VACUUM-GAP-1: the reserve guard's admission condition, every combination, and ONE process-level
//! refusal. Written BEFORE the code (`q8_mps::campaign::{Run, guard_admits}` do not exist when this file is first
//! committed). Every point here is OFF the staked points (x = 3, or x = 7 at an N not on the run list),
//! so nothing a stake reads can be computed by these tests.
use q8_mps::campaign::{guard_admits, Run};

const BOTH: &str = "P12 FIRE\nP3 FIRE\n";

fn listed() -> Run<'static> {
    Run { mode: "gap", n: 54, x: 7.0, mu: 0.0, alpha: 0.0, chi: 32, coulomb: 1.0, sweeps: 14 }
}

#[test]
fn a_listed_run_is_admitted_only_with_the_flag_and_both_plant_lines() {
    let r = listed();
    assert!(guard_admits(Some("1"), BOTH, &r));
    assert!(!guard_admits(None, BOTH, &r), "no flag");
    assert!(!guard_admits(Some("0"), BOTH, &r), "flag not 1");
    assert!(!guard_admits(Some("1"), "", &r), "no verdict file");
    assert!(!guard_admits(Some("1"), "P12 FIRE\n", &r), "P3 line missing");
    assert!(!guard_admits(Some("1"), "P3 FIRE\n", &r), "P12 line missing");
    assert!(!guard_admits(Some("1"), "P12 FIRE\nP3 SILENT\n", &r), "P3 silent");
    assert!(!guard_admits(Some("1"), "P12 SILENT\nP3 FIRE\n", &r), "P12 silent");
    assert!(guard_admits(Some("1"), "G0 MET\nP12 FIRE\n  P3 FIRE  \n", &r), "extra lines and padding are fine");
}

#[test]
fn an_unlisted_run_inside_the_reserve_is_refused_whatever_the_flag_and_file() {
    let mut r = listed();
    r.n = 58;
    assert!(!guard_admits(Some("1"), BOTH, &r), "N off the list");
    let mut r = listed();
    r.x = 3.0;
    assert!(!guard_admits(Some("1"), BOTH, &r), "x off the list");
    let mut r = listed();
    r.sweeps = 3;
    assert!(!guard_admits(Some("1"), BOTH, &r), "sweeps not pinned");
}

#[test]
fn points_outside_the_reserve_and_the_banked_gate_points_pass_without_a_flag() {
    let free = Run { mode: "gap", n: 98, x: 49.0, mu: 0.25, alpha: 0.0, chi: 32, coulomb: 1.0, sweeps: 14 };
    assert!(guard_admits(None, "", &free), "x = 49 is outside the reserve");
    let low = Run { x: 0.5, ..free };
    assert!(guard_admits(None, "", &low));
    // the banked gate points (x = 4, 9, 16 at mu = 0, alpha = 0, Coulomb on, gap mode) for ANY N, chi, sweeps
    for x in [4.0, 9.0, 16.0] {
        let g = Run { mode: "gap", n: 44, x, mu: 0.0, alpha: 0.0, chi: 48, coulomb: 1.0, sweeps: 7 };
        assert!(guard_admits(None, "", &g), "gate point x = {x}");
    }
    // but not a gate coupling at another mass, or in response mode
    let g = Run { mode: "gap", n: 44, x: 4.0, mu: -0.25, alpha: 0.0, chi: 32, coulomb: 1.0, sweeps: 14 };
    assert!(!guard_admits(None, BOTH, &g));
    let g = Run { mode: "response", n: 44, x: 4.0, mu: 0.0, alpha: 0.0, chi: 32, coulomb: 1.0, sweeps: 14 };
    assert!(!guard_admits(None, BOTH, &g));
}

/// The one process-level test: the built example, run on a REFUSED point (x = 3, inside the reserve, not staked,
/// no flag), exits 3, says REFUSED on stderr, prints nothing on stdout, and returns at once (the refusal precedes
/// the chain's construction). Needs the example built: run with `--examples` (the README says so).
#[test]
fn the_built_example_refuses_a_reserved_point_and_computes_nothing() {
    let exe = std::env::current_exe().expect("test exe");
    let example = exe.parent().and_then(|d| d.parent()).expect("target dir").join("examples").join("vacuum_gap1");
    assert!(example.exists(), "build the example first: cargo test --release -p q8-mps --examples --test vacuum_gap_guard ({})", example.display());
    let t = std::time::Instant::now();
    let out = std::process::Command::new(&example)
        .args(["gap", "20", "3", "0", "0", "16", "1"])
        .env_remove("VG1_STAKED_RUN")
        .env_remove("VG1_PLANTS_VERDICT")
        .output()
        .expect("run the example");
    assert_eq!(out.status.code(), Some(3), "exit code");
    let err = String::from_utf8_lossy(&out.stderr);
    assert!(err.contains("REFUSED") && err.contains("x = 3"), "stderr: {err}");
    assert!(out.stdout.is_empty(), "nothing computed, nothing printed");
    assert!(t.elapsed().as_secs_f64() < 5.0, "a refusal is instant");
}
