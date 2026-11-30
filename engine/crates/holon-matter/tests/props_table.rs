//! The property table: refusals, lookups, digest, referees, plants, regeneration and size
//! agreement. WRITTEN BEFORE `src/props.rs` and `src/gen.rs` exist (stage 1a of the cube
//! plan); it does not build until they do, and the referee tests need the committed table.
//!
//! Referee values are from memory and unverified (no network in the session that wrote
//! them): water 0.997 g/cm3 at 298 K (also what `mw_water`'s referee note records from
//! Molinero and Moore 2009, Table 1); silver 10.49 and gold 19.3 g/cm3 solid near room
//! temperature; liquid silver 9.32 and gold 17.31 g/cm3 at the melting point.

use holon_matter::gen::{measure, Phase, Species, Spec};
use holon_matter::props::{digest_hex, manifest_json, Kind, Reference, Refusal, Row, Table};

/// A good measured row, as the generator writes it. Tests damage copies of this text.
const GOOD: &str = r#"{"species":"water","potential":"stillinger_weber","parameter_set":"mW (Molinero and Moore 2009)","property":"density","kind":"measured","temp_k":300.0,"pressure_atm":1.0,"phase":"liquid","value":0.997,"unit":"g/cm3","uncertainty":0.0003,"n":512,"steps":40000,"dt_fs":5.0,"seed":1,"ensemble":"npt_berendsen","commit":"abc1234","derived_from":"","note":"","model":{"value":0.997,"unit":"g/cm3","source":"Molinero and Moore 2009, Table 1","status":"from memory, unverified"},"experiment":null}"#;

fn table_of(rows: &[String]) -> String {
    format!("{{\"schema\":\"holon-matter/props_v1\",\"rows\":[{}]}}", rows.join(","))
}
fn parse_one(row: &str) -> Result<Table, Refusal> {
    Table::parse(&table_of(&[row.to_string()]))
}
fn damaged(from: &str, to: &str) -> String {
    assert!(GOOD.contains(from), "the damage must hit the template: {from}");
    GOOD.replace(from, to)
}

// ------------------------------------------------------------- (a) refusals

#[test]
fn a_good_row_loads() {
    assert_eq!(parse_one(GOOD).unwrap().rows().len(), 1);
}

#[test]
fn a_row_with_no_commit_is_refused_as_no_provenance() {
    let r = parse_one(&damaged(r#""commit":"abc1234""#, r#""commit":"""#));
    assert!(matches!(r, Err(Refusal::NoProvenance { field: "commit", .. })), "{r:?}");
    let r = parse_one(&damaged(r#""commit":"abc1234","#, ""));
    assert!(matches!(r, Err(Refusal::NoProvenance { field: "commit", .. })), "{r:?}");
}

#[test]
fn a_measured_row_with_no_run_is_refused_as_no_provenance() {
    let r = parse_one(&damaged(r#""n":512"#, r#""n":0"#));
    assert!(matches!(r, Err(Refusal::NoProvenance { field: "n", .. })), "{r:?}");
    let r = parse_one(&damaged(r#""ensemble":"npt_berendsen""#, r#""ensemble":"""#));
    assert!(matches!(r, Err(Refusal::NoProvenance { field: "ensemble", .. })), "{r:?}");
}

#[test]
fn a_catalogue_row_must_name_its_source() {
    let cat = r#"{"species":"water","potential":"stillinger_weber","parameter_set":"mW","property":"melting_point","kind":"catalogue","temp_k":274.6,"pressure_atm":1.0,"phase":"transition","value":274.6,"unit":"K","uncertainty":0.05,"n":0,"steps":0,"dt_fs":0.0,"seed":0,"ensemble":"none","commit":"","derived_from":"","note":"","model":null,"experiment":null}"#;
    let r = parse_one(cat);
    assert!(matches!(r, Err(Refusal::NoProvenance { field: "model.source", .. })), "{r:?}");
    let ok = cat.replace(r#""model":null"#, r#""model":{"value":274.6,"unit":"K","source":"Molinero and Moore 2009","status":"from memory, unverified"}"#);
    assert!(parse_one(&ok).is_ok());
}

#[test]
fn a_row_with_no_uncertainty_is_refused_by_name() {
    let r = parse_one(&damaged(r#""uncertainty":0.0003,"#, ""));
    assert!(matches!(r, Err(Refusal::NoUncertainty { .. })), "{r:?}");
}

/// PLANT: an uncertainty set to zero must be refused at load. (It also makes (b) and (c)
/// meaningless, since agreement "within the sum of uncertainties" would demand identity.)
#[test]
fn plant_zero_uncertainty_is_refused_at_load() {
    let r = parse_one(&damaged(r#""uncertainty":0.0003"#, r#""uncertainty":0"#));
    assert!(matches!(r, Err(Refusal::BadUncertainty { .. })), "{r:?}");
    let r = parse_one(&damaged(r#""uncertainty":0.0003"#, r#""uncertainty":-0.1"#));
    assert!(matches!(r, Err(Refusal::BadUncertainty { .. })), "{r:?}");
    let r = parse_one(&damaged(r#""uncertainty":0.0003"#, r#""uncertainty":null"#));
    assert!(matches!(r, Err(Refusal::NoUncertainty { .. }) | Err(Refusal::NonFinite { .. })), "{r:?}");
}

/// PLANT: a non-finite value must be refused BY NAME (the field and the row).
#[test]
fn plant_non_finite_value_is_refused_by_name() {
    for bad in ["null", "1e999", r#""NaN""#, r#""inf""#] {
        let r = parse_one(&damaged(r#""value":0.997,"unit""#, &format!(r#""value":{bad},"unit""#)));
        match r {
            Err(Refusal::NonFinite { field, row }) => {
                assert_eq!(field, "value");
                assert!(row.contains("water") && row.contains("density"), "the row is named: {row}");
            }
            other => panic!("{bad}: {other:?}"),
        }
    }
    let r = parse_one(&damaged(r#""uncertainty":0.0003"#, r#""uncertainty":1e999"#));
    assert!(matches!(r, Err(Refusal::NonFinite { field: "uncertainty", .. })), "{r:?}");
}

#[test]
fn malformed_json_is_refused_not_panicked_on() {
    for bad in ["", "{", "[]", r#"{"schema":"x","rows":3}"#, r#"{"schema":"holon-matter/props_v1"}"#, r#"{"schema":"other","rows":[]}"#] {
        assert!(matches!(Table::parse(bad), Err(Refusal::Malformed(_))), "{bad:?}");
    }
}

// ------------------------------------------------------------- lookups

fn water_row(t: f64, v: f64, u: f64) -> String {
    GOOD.replace(r#""temp_k":300.0"#, &format!(r#""temp_k":{t:?}"#))
        .replace(r#""value":0.997,"unit""#, &format!(r#""value":{v:?},"unit""#))
        .replace(r#""uncertainty":0.0003"#, &format!(r#""uncertainty":{u:?}"#))
}

#[test]
fn lookup_interpolates_linearly_inside_and_refuses_outside() {
    let t = Table::parse(&table_of(&[water_row(280.0, 1.0, 0.001), water_row(300.0, 0.99, 0.003)])).unwrap();
    let mid = t.interpolate("water", "density", "liquid", 290.0).unwrap();
    assert!((mid.value - 0.995).abs() < 1e-12);
    assert!((mid.uncertainty - 0.003).abs() < 1e-12, "the larger bracket uncertainty: {}", mid.uncertainty);
    let at = t.interpolate("water", "density", "liquid", 280.0).unwrap();
    assert_eq!(at.value, 1.0);
    for t_k in [279.9, 300.1, 0.0] {
        match t.interpolate("water", "density", "liquid", t_k) {
            Err(Refusal::OutOfRange { lo, hi, .. }) => assert_eq!((lo, hi), (280.0, 300.0)),
            other => panic!("{t_k}: {other:?}"),
        }
    }
    assert!(matches!(t.interpolate("water", "density", "solid", 290.0), Err(Refusal::NoRows { .. })));
    assert!(matches!(t.interpolate("silver", "density", "liquid", 290.0), Err(Refusal::NoRows { .. })));
    assert!(t.interpolate("water", "density", "liquid", f64::NAN).is_err());
}

#[test]
fn a_single_row_answers_only_at_its_own_temperature() {
    let t = Table::parse(&table_of(&[water_row(300.0, 0.997, 0.001)])).unwrap();
    assert!(t.interpolate("water", "density", "liquid", 300.0).is_ok());
    assert!(matches!(t.interpolate("water", "density", "liquid", 301.0), Err(Refusal::OutOfRange { .. })));
}


// ------------------------------------------------------------- digest

#[test]
fn a_table_whose_hash_does_not_match_the_manifest_is_refused() {
    let text = table_of(&[GOOD.to_string()]);
    let manifest = manifest_json(&text);
    assert!(Table::load_checked(&text, &manifest).is_ok());
    // PLANT: one digit of one value changes; the manifest is the old one.
    let tampered = text.replace(r#""value":0.997,"unit""#, r#""value":0.998,"unit""#);
    match Table::load_checked(&tampered, &manifest) {
        Err(Refusal::DigestMismatch { expected, got }) => {
            assert_ne!(expected, got);
            assert_eq!(got, digest_hex(tampered.as_bytes()));
        }
        other => panic!("{other:?}"),
    }
}

#[test]
fn the_embedded_table_matches_its_manifest_and_every_row_is_provenanced() {
    let t = Table::embedded().expect("the committed table loads under its manifest");
    assert!(t.rows().len() >= 30, "rows: {}", t.rows().len());
    for r in t.rows() {
        assert!(r.uncertainty > 0.0 && r.value.is_finite(), "{} {}", r.species, r.property);
    }
}

// ------------------------------------------------------------- referees

fn within(v: f64, reference: f64, frac: f64) -> bool {
    ((v - reference) / reference).abs() < frac
}

/// The metal density referee. Returns the first failure by name.
fn metal_density_referee(t: &Table) -> Result<(), String> {
    for (sp, solid, liquid, t_liq) in [("silver", 10.49, 9.32, 1400.0), ("gold", 19.3, 17.31, 1500.0)] {
        let s = t.interpolate(sp, "density", "solid", 300.0).map_err(|e| format!("{e:?}"))?;
        if !within(s.value, solid, 0.05) {
            return Err(format!("{sp} solid density at 300 K is {:.3}, referee {solid} within 5 %", s.value));
        }
        let l = t.interpolate(sp, "density", "liquid", t_liq).map_err(|e| format!("{e:?}"))?;
        if !within(l.value, liquid, 0.08) {
            return Err(format!("{sp} liquid density at {t_liq} K is {:.3}, referee {liquid} within 8 %", l.value));
        }
    }
    Ok(())
}

#[test]
fn referee_water_liquid_density_at_300k_is_within_3_percent_of_0_997() {
    let d = Table::embedded().unwrap().interpolate("water", "density", "liquid", 300.0).unwrap();
    assert!(within(d.value, 0.997, 0.03), "{} +- {}", d.value, d.uncertainty);
}

#[test]
fn referee_metal_densities_solid_5_percent_liquid_8_percent() {
    metal_density_referee(&Table::embedded().unwrap()).unwrap();
}

/// PLANT: the silver and gold rows are swapped. The density referee MUST FAIL.
#[test]
fn plant_swapped_silver_and_gold_rows_fail_the_density_referee() {
    let t = Table::embedded().unwrap();
    let swapped: Vec<Row> = t
        .rows()
        .iter()
        .cloned()
        .map(|mut r| {
            if r.species == "silver" {
                r.species = "gold".into();
            } else if r.species == "gold" {
                r.species = "silver".into();
            }
            r
        })
        .collect();
    let bad = Table::from_rows(swapped).unwrap();
    let err = metal_density_referee(&bad).expect_err("the swapped table must not pass the referee");
    assert!(err.contains("density"), "{err}");
}

#[test]
fn referee_the_water_ice_is_lighter_than_the_liquid_and_the_liquid_has_its_maximum_below_300k() {
    let t = Table::embedded().unwrap();
    let ice = t.interpolate("water", "density", "solid", 270.0).unwrap().value;
    let liq = t.interpolate("water", "density", "liquid", 280.0).unwrap().value;
    assert!(ice < liq, "ice {ice} liquid {liq}");
    let d300 = t.interpolate("water", "density", "liquid", 300.0).unwrap().value;
    let d350 = t.interpolate("water", "density", "liquid", 350.0).unwrap().value;
    assert!(d350 < d300, "{d350} {d300}");
}

// ------------------------------------------------------------- (b) regeneration, (c) size

fn embedded_density_300() -> Row {
    Table::embedded().unwrap().find("water", "density", "liquid", 300.0).cloned().expect("the committed 300 K row")
}

/// (b) The committed row regenerates: the library function the generator uses is run again
/// with a DIFFERENT seed and a shorter measurement, and agrees within the SUM of the two
/// uncertainties. Release build only; about a minute or two (see the run note in the report).
#[test]
#[ignore = "runs molecular dynamics: run by name, in --release, through the scheduler"]
fn b_water_density_300k_n512_regenerates_within_summed_uncertainty() {
    let row = embedded_density_300();
    assert_eq!(row.n, 512);
    let mut spec = Spec::new(Species::Water, Phase::Liquid, 300.0, 4, row.seed + 1000);
    spec.measure_blocks = 5;
    let rows = measure(&spec, "test").unwrap();
    let new = rows.iter().find(|r| r.property == "density").unwrap();
    let gap = (new.value - row.value).abs();
    eprintln!("committed {} +- {}; regenerated {} +- {}; gap {gap}", row.value, row.uncertainty, new.value, new.uncertainty);
    assert!(gap <= row.uncertainty + new.uncertainty, "gap {gap} > {} + {}", row.uncertainty, new.uncertainty);
}

/// (c) N = 512 and N = 1,728 agree within summed uncertainty. The 512 value is the committed
/// row; the 1,728 value is computed here.
#[test]
#[ignore = "runs molecular dynamics at N = 1728: run by name, in --release, through the scheduler"]
fn c_water_density_300k_n512_and_n1728_agree_within_summed_uncertainty() {
    let row = embedded_density_300();
    let mut spec = Spec::new(Species::Water, Phase::Liquid, 300.0, 6, 7);
    spec.measure_blocks = 5;
    let rows = measure(&spec, "test").unwrap();
    let big = rows.iter().find(|r| r.property == "density").unwrap();
    assert_eq!(big.n, 1728);
    let gap = (big.value - row.value).abs();
    eprintln!("N=512 {} +- {}; N=1728 {} +- {}; gap {gap}", row.value, row.uncertainty, big.value, big.uncertainty);
    assert!(gap <= row.uncertainty + big.uncertainty);
}

// =====================================================================================
// THE MATERIALS TABLE v2: referees fixed BEFORE the rows are generated (2026-11-30).
//
// Reference values are from memory and unverified (no network): melting points Ag 1234.93,
// Au 1337.33, Cu 1357.77, Si 1687 K (the Stillinger-Weber model's own value is about 1691 K,
// Stillinger and Weber 1985); enthalpies of fusion kJ/mol Ag 11.3, Au 12.55, Cu 13.26,
// Si 50.2, ice 6.01; enthalpies of vaporisation at the boiling point kJ/mol Ag 258, Au 324,
// Cu 300, Si 359, water 40.65; bulk moduli GPa Ag 100, Au 170, Cu 140, Si 98, water 2.2;
// solid densities g/cm3 Cu 8.96, Si 2.33; at melting Cu 8.02, Si 2.57; Dulong-Petit
// 3R = 24.94 J/mol/K. Each band says how far a MODEL may sit from experiment before the
// row is called wrong; the Sutton-Chen sets are fitted to lattice constant, cohesive energy
// and bulk modulus at 0 K, NOT to melting or to the liquid, so those bands are wide.
// A band that fails is a finding about the model, reported with its gap, not loosened.
// =====================================================================================

const EV_KJ: f64 = 96.485_332;

fn tbl() -> &'static Table {
    Table::embedded().expect("the committed table loads under its manifest")
}

fn near(v: f64, reference: f64, frac: f64, what: &str) {
    assert!(((v - reference) / reference).abs() < frac, "{what}: {v} vs {reference} (band {frac})");
}

const MATERIALS: [&str; 5] = ["water", "silver", "gold", "copper", "silicon"];

#[test]
fn every_material_has_a_measured_melting_point_inside_its_band() {
    // (species, experiment or published model value, band as a fraction)
    for (sp, tm, band) in [("water", 274.6, 10.0 / 274.6), ("silicon", 1691.0, 0.05), ("silver", 1234.93, 0.25), ("gold", 1337.33, 0.25), ("copper", 1357.77, 0.25)] {
        let r = tbl().transition(sp, "melting_point").unwrap();
        assert_eq!(r.kind, Kind::Measured, "{sp}: the melting point is measured by direct coexistence, not declared");
        assert!(r.derived_from.is_empty() && r.n > 0 && r.steps > 0);
        near(r.value, tm, band, &format!("{sp} melting point"));
        assert!(r.uncertainty > 0.0);
    }
}

#[test]
fn boiling_points_are_not_measured_and_say_so() {
    for sp in MATERIALS {
        assert_eq!(tbl().transition(sp, "boiling_point").unwrap().kind, Kind::Declared, "{sp}");
    }
}

#[test]
fn solid_and_liquid_density_rows_exist_for_every_material_and_the_liquid_is_less_dense_except_water() {
    for sp in MATERIALS {
        let tm = tbl().transition(sp, "melting_point").unwrap().value;
        let s = tbl().interpolate(sp, "density", "solid", tm).unwrap().value;
        let l = tbl().interpolate(sp, "density", "liquid", tm).unwrap().value;
        if sp == "water" || sp == "silicon" {
            assert!(l > s, "{sp}: the liquid is denser than the solid, as it is in nature ({l} vs {s})");
        } else {
            assert!(l < s, "{sp}: {l} vs {s}");
        }
    }
}

#[test]
fn referee_copper_and_silicon_densities() {
    near(tbl().interpolate("copper", "density", "solid", 300.0).unwrap().value, 8.96, 0.05, "Cu solid 300 K");
    near(tbl().interpolate("silicon", "density", "solid", 300.0).unwrap().value, 2.33, 0.06, "Si solid 300 K");
    let tm = tbl().transition("copper", "melting_point").unwrap().value;
    near(tbl().interpolate("copper", "density", "liquid", tm).unwrap().value, 8.02, 0.08, "Cu liquid at melting");
    let tm = tbl().transition("silicon", "melting_point").unwrap().value;
    near(tbl().interpolate("silicon", "density", "liquid", tm).unwrap().value, 2.57, 0.10, "Si liquid at melting");
}

#[test]
fn referee_fusion_enthalpy() {
    let t = tbl();
    let kcal = |sp: &str| t.transition(sp, "fusion_enthalpy").unwrap();
    near(kcal("water").value, 1.436, 0.25, "ice fusion kcal/mol");
    for (sp, kj, band) in [("silver", 11.3, 0.40), ("gold", 12.55, 0.40), ("copper", 13.26, 0.40), ("silicon", 50.2, 0.40)] {
        near(t.transition(sp, "fusion_enthalpy").unwrap().value * EV_KJ, kj, band, &format!("{sp} fusion"));
    }
}

#[test]
fn referee_vaporisation_enthalpy_at_the_hottest_tabulated_liquid() {
    let t = tbl();
    // water interpolated at its experimental boiling point; metals at their hottest liquid row
    let w = t.interpolate("water", "vaporization_enthalpy", "liquid", 373.15).unwrap().value;
    near(w * 4.184, 40.65, 0.15, "water vaporisation kJ/mol at 373 K");
    for (sp, kj) in [("silver", 258.0), ("gold", 324.0), ("copper", 300.0), ("silicon", 359.0)] {
        let hot = t.rows().iter().filter(|r| r.species == sp && r.property == "vaporization_enthalpy").map(|r| r.temp_k).fold(0.0, f64::max);
        let v = t.interpolate(sp, "vaporization_enthalpy", "liquid", hot).unwrap().value;
        near(v * EV_KJ, kj, 0.25, &format!("{sp} vaporisation kJ/mol at {hot} K"));
    }
}

#[test]
fn referee_solid_heat_capacity_is_dulong_petit_for_the_metals() {
    for sp in ["silver", "gold", "copper"] {
        let cp = tbl().interpolate(sp, "heat_capacity", "solid", 400.0).unwrap().value;
        near(cp, 24.94, 0.15, &format!("{sp} solid Cp near 400 K, J/mol/K"));
    }
    near(tbl().interpolate("water", "heat_capacity", "liquid", 300.0).unwrap().value * 4.184, 75.3, 0.30, "liquid water Cp J/mol/K");
}

#[test]
fn referee_liquid_self_diffusion() {
    let d = |sp: &str, t: f64| tbl().interpolate(sp, "self_diffusion", "liquid", t).unwrap().value;
    let w = d("water", 300.0);
    assert!((1e-5..1.5e-4).contains(&w), "water D {w} cm2/s");
    for sp in ["silver", "gold", "copper"] {
        let tm = tbl().transition(sp, "melting_point").unwrap().value;
        let v = d(sp, tm);
        assert!((1e-5..1e-4).contains(&v), "{sp} D at melting {v} cm2/s");
    }
}

#[test]
fn referee_bulk_modulus() {
    near(tbl().interpolate("water", "bulk_modulus", "liquid", 300.0).unwrap().value, 2.2, 0.40, "water K GPa");
    for (sp, k) in [("silver", 100.0), ("gold", 170.0), ("copper", 140.0), ("silicon", 98.0)] {
        near(tbl().interpolate(sp, "bulk_modulus", "solid", 300.0).unwrap().value, k, 0.20, &format!("{sp} K GPa"));
    }
}

/// PLANT: a melting point replaced by the experimental number but marked measured is caught by
/// the provenance gate (a measured row needs its run); marked declared it loads and a consumer
/// asking for a measurement refuses it.
#[test]
fn plant_a_declared_melting_point_cannot_pass_as_measured() {
    let t = tbl();
    let mut r = t.transition("silver", "melting_point").unwrap().clone();
    r.steps = 0;
    assert!(matches!(r.validate(), Err(Refusal::NoProvenance { field: "steps", .. })));
    r.kind = Kind::Declared;
    r.model = None;
    r.experiment = Some(Reference { value: 1234.93, unit: "K".into(), source: "experiment".into(), status: "from memory, unverified".into() });
    assert!(r.validate().is_ok());
    assert!(r.kind != Kind::Measured);
}

/// PLANT: copper and gold swapped. The metals' density referee (solid 5 percent) must fail for
/// the swapped table: gold is 19.3 and copper 8.96.
#[test]
fn plant_swapped_copper_and_gold_fail_the_density_referee() {
    let swapped: Vec<Row> = tbl().rows().iter().cloned().map(|mut r| {
        if r.species == "copper" { r.species = "gold".into() } else if r.species == "gold" { r.species = "copper".into() }
        r
    }).collect();
    let bad = Table::from_rows(swapped).unwrap();
    let cu = bad.interpolate("copper", "density", "solid", 300.0).unwrap().value;
    assert!(((cu - 8.96) / 8.96).abs() >= 0.05, "the swap must be caught: {cu}");
}

/// The published value of a model sits BESIDE the measured one, in the row's `model`
/// reference, with its source; it is never a row of its own.
#[test]
fn the_published_mw_melting_point_sits_beside_the_measured_one() {
    let r = Table::embedded().unwrap().transition("water", "melting_point").unwrap();
    let m = r.model.as_ref().expect("the published mW value");
    assert!((m.value - 274.6).abs() < 1e-9 && m.source.contains("Molinero"));
}
