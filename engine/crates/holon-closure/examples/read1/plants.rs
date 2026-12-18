//! Stake section 14: the 54 plants. Each is a named fault (`Plant(n)`, the stake's number) switched on in the code path the stake names, and each is run
//! against the gates that must convict it: CONVICTED when every named gate turns red, NOT CAUGHT otherwise (B0: an instrument fault). Plants 01 and 02
//! live in `tools/read1_inventory.mjs` (options `--plant 01`, `--plant 02`).
use crate::gates;
use crate::Ctx;
use holon_closure::read::Plant;

/// `(id, the planted fault, the gates that convict it)`.
pub const PLANTS: [(u16, &str, &[&str]); 54] = [
    (1, "a stub file containing `(-h).exp()` placed under engine/ outside the table", &["G-INV"]),
    (2, "the dial3.rs row removed from the table", &["G-INV"]),
    (3, "K1 = sqrt((1 + e)/2) sigma_n", &["G-K"]),
    (4, "the dilation's V rotated by beta = arccos e instead of 2 arccos e", &["G-D", "G-DIL3"]),
    (5, "the dilation with a complex V (phase 0.1)", &["G-D"]),
    (6, "a rotation by 1e-3 about n in the matrix used for E", &["G-SA"]),
    (7, "the Cayley width written (1 - h)/(1 + h)", &["G-R3"]),
    (8, "the Cayley form used in the schedule but gated as exp", &["G-R4b"]),
    (9, "p_modes_strength default s = 1.0000001", &["G-R4a"]),
    (10, "strength scaled on mode index s_k = 1 + idx/4096 while labelled sigma-invariant", &["G-A3"]),
    (11, "a single-axis vertex labelled isotropic", &["G-T1", "G-SIGMA"]),
    (12, "the vertex scaled as (1 + g)^2", &["G-T1"]),
    (13, "the partner's two branches given the same g (no sign)", &["G-A4"]),
    (14, "rho reported from Re Z instead of arg Z", &["G-A4"]),
    (15, "the ramp made 2 beats and labelled 16", &["G-RAMP"]),
    (16, "the two edge patterns of the 108 (24 edge) left in the ensemble", &["G-B2"]),
    (17, "C3's width taken from the frame period instead of the beat period", &["G-C3"]),
    (18, "the coin read after the shift instead of before", &["G-COIN-ORDER", "G-M"]),
    (19, "p_modes_strength ignoring the place argument (place 0 used)", &["G-PLACE"]),
    (20, "C2's switch applied at the beat edge while labelled place p", &["G-A6"]),
    (21, "the partner polarisation m = 0.3 while labelled 0", &["G-A2"]),
    (22, "one read of the C1F run given N_r = 2", &["G-GAMMA1"]),
    (23, "the partner prepared in u_-", &["G-PREP"]),
    (24, "the partner prepared in an equal superposition of the bands", &["G-PREP"]),
    (25, "N counted without the ramp phase (N_eff = N)", &["G-A4", "G-RAMP"]),
    (26, "a(g) dropped (phase-only e reported)", &["G-AG"]),
    (27, "C5's partner phase taken as omega of the frame, not of the beat", &["G-OMEGA", "G-REC"]),
    (28, "pair phases random while labelled aligned", &["G-PREP5"]),
    (29, "z_s and z_o exchanged for the period-3 A", &["G-FORM"]),
    (30, "the spinor overlap c_AB set to 1", &["G-CAB"]),
    (31, "B ranging over the other class only", &["G-W84"]),
    (32, "a single-mode state evolved with a non-unitary step (a read of h = 0.02 inside the beat)", &["G-A8"]),
    (33, "the window taken as 5 beats where 6 is staked", &["G-REC"]),
    (34, "the C5b dilation with reader states unnormalised", &["G-DIL-C5"]),
    (35, "the planted parity triple built with an AND instead of XOR", &["G-PAR"]),
    (36, "share_ipf iterates only two of the three pair marginals", &["G-IPF", "G-CAP"]),
    (37, "the lock family built as (1 - mu) parity + mu uniform", &["G-LOCK"]),
    (38, "e taken as 1 - mu instead of sqrt(1 - mu^2)", &["G-E"]),
    (39, "a projective read labelled weak in the record triple", &["G-REC3", "G-A13"]),
    (40, "the class XOR computed from the frame period instead of the beat period", &["G-OMEGA"]),
    (41, "the word's parity taken odd", &["G-WORD"]),
    (42, "the member charges read at place 7 instead of the words", &["G-ORBIT"]),
    (43, "a rule with zero reads reported as pass", &["G-NZ"]),
    (44, "the rho bar set to 1e-3 (above s_min = 1.27e-4)", &["G-BAR"]),
    (45, "n_g replaced by the diagonal axis while labelled generic", &["G-FREE"]),
    (46, "C1Fz with a negative weight allowed", &["G-WPOS"]),
    (47, "C0 with h = 0.02 (1 + 0.01 N)", &["G-C0"]),
    (48, "widths x 1.2 on period-6 modes", &["G-Q"]),
    (49, "the coin replaced by the non-unitary [[a, b], [b, a]]", &["G-COIN"]),
    (50, "C5a with a different pattern's branch as partner", &["G-C5C1"]),
    (51, "h_b in base 2", &["G-HB"]),
    (52, "IPF started from a non-uniform state and not run to convergence", &["G-CAP"]),
    (53, "a non-chain triple passed to share_chain as a chain", &["G-A13"]),
    (54, "rho not applied in CAL-1's planted series", &["G-CAL"]),
];

/// Run one plant: every named gate under `Plant(n)`; returns `(convicted, per-gate lines)`.
pub fn run_one(ctx: &Ctx, id: u16, gates_named: &[&str]) -> (bool, Vec<String>) {
    let mut lines = Vec::new();
    let mut all_red = true;
    for name in gates_named {
        match gates::by_name(name) {
            Some(f) => {
                let o = f(ctx, Plant(id));
                lines.push(format!("  {} {} ({})", name, if o.ok { "stayed GREEN" } else { "RED" }, o.detail));
                all_red &= !o.ok;
            }
            None => {
                lines.push(format!("  {} no such gate", name));
                all_red = false;
            }
        }
    }
    (all_red, lines)
}

pub fn run(ctx: &Ctx, which: &str) -> i32 {
    let mut missed = 0;
    let mut n = 0;
    for (id, what, gs) in PLANTS.iter() {
        if which != "all" && which.parse::<u16>().ok() != Some(*id) {
            continue;
        }
        n += 1;
        let (ok, lines) = run_one(ctx, *id, gs);
        println!("PLANT {:02} {} (gates {}): {}", id, what, gs.join(", "), if ok { "CONVICTED" } else { "NOT CAUGHT" });
        for l in lines {
            println!("{}", l);
        }
        if !ok {
            missed += 1;
        }
    }
    if n == 0 {
        println!("no such plant");
        return 2;
    }
    println!("PLANTS {} run, {} not caught{}", n, missed, if ctx.staked() { "" } else { " (lattice is not 32: the gates that compare banked values, or count 84 and 42 + 42, only bite at the staked lattice)" });
    if missed == 0 {
        0
    } else {
        1
    }
}
