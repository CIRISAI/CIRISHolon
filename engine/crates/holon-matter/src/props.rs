//! The committed property table: typed rows, a loader that refuses what it cannot trust, and
//! lookups that interpolate in temperature and never extrapolate.
//!
//! The pattern is `holon-render/src/bank.rs` (a curve is refused without producer, route, grid
//! rule and a weighed uncertainty) and the typed refusals of `holon-closure`: a refusal names
//! the row and the field, and nothing is stored in its place.
//!
//! ROW KINDS, so no consumer can mistake one for another:
//! * `measured`: produced by a bulk run of the core (`gen::measure`); carries its commit, N,
//!   steps, time step, seed, ensemble and a block-average uncertainty.
//! * `catalogue`: a number the MODEL's authors published (a melting point of mW), carried
//!   with its source; not measured here.
//! * `declared`: a number the program declares (an experimental melting or boiling point used
//!   to choose a state point) because the core has not measured it; not a model result.
//! Only `measured` rows are interpolated.
//!
//! Every reference value carries a status, either `verified at source` or
//! `from memory, unverified`. A session without network access can only write the second.

use crate::json::{self, Json};
use std::sync::OnceLock;

pub const SCHEMA: &str = "holon-matter/props_v1";
const TABLE_JSON: &str = include_str!("../data/props_v1.json");
const MANIFEST_JSON: &str = include_str!("../data/props_v1.manifest.json");
pub const STATUS_VERIFIED: &str = "verified at source";
pub const STATUS_MEMORY: &str = "from memory, unverified";

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kind {
    Measured,
    Catalogue,
    Declared,
}

impl Kind {
    pub fn as_str(&self) -> &'static str {
        match self {
            Kind::Measured => "measured",
            Kind::Catalogue => "catalogue",
            Kind::Declared => "declared",
        }
    }
    fn parse(s: &str) -> Option<Kind> {
        match s {
            "measured" => Some(Kind::Measured),
            "catalogue" => Some(Kind::Catalogue),
            "declared" => Some(Kind::Declared),
            _ => None,
        }
    }
}

/// A published or experimental number beside a row, with its source and how it was obtained.
#[derive(Clone, Debug, PartialEq)]
pub struct Reference {
    pub value: f64,
    pub unit: String,
    pub source: String,
    /// `STATUS_VERIFIED` or `STATUS_MEMORY`.
    pub status: String,
}

#[derive(Clone, Debug, PartialEq)]
pub struct Row {
    pub species: String,
    pub potential: String,
    pub parameter_set: String,
    pub property: String,
    pub kind: Kind,
    pub temp_k: f64,
    pub pressure_atm: f64,
    /// `liquid`, `solid` (ice is `solid` for water) or `transition`.
    pub phase: String,
    pub value: f64,
    pub unit: String,
    /// One standard error of the block means (measured), or the precision of the quoted digits.
    pub uncertainty: f64,
    pub n: u32,
    pub steps: u64,
    pub dt_fs: f64,
    pub seed: u64,
    pub ensemble: String,
    /// The generator's commit.
    pub commit: String,
    /// For a row computed from other rows (heat capacity, fusion enthalpy): which.
    pub derived_from: String,
    pub note: String,
    pub model: Option<Reference>,
    pub experiment: Option<Reference>,
}

/// Why the table declined a row, a lookup or itself. Every variant names what it refused.
#[derive(Clone, Debug, PartialEq)]
pub enum Refusal {
    Malformed(String),
    NoProvenance { row: String, field: &'static str },
    NoUncertainty { row: String },
    BadUncertainty { row: String, value: f64 },
    NonFinite { row: String, field: &'static str },
    DigestMismatch { expected: String, got: String },
    /// The temperature is outside the tabulated range; the table does not extrapolate.
    OutOfRange { species: String, property: String, phase: String, t_k: f64, lo: f64, hi: f64 },
    /// No measured row of that species, property and phase.
    NoRows { species: String, property: String, phase: String },
}

/// The answer to an interpolated lookup.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Reading {
    pub value: f64,
    /// The exact row's, or the larger of the two bracketing rows' (conservative).
    pub uncertainty: f64,
    pub lo_t: f64,
    pub hi_t: f64,
}

#[derive(Clone, Debug)]
pub struct Table {
    rows: Vec<Row>,
}

fn row_id(species: &str, property: &str, phase: &str, t: f64) -> String {
    format!("{species}/{property}/{phase}@{t}K")
}

impl Row {
    pub fn id(&self) -> String {
        let base = row_id(&self.species, &self.property, &self.phase, self.temp_k);
        if (self.pressure_atm - 1.0).abs() > 1e-9 { format!("{base}/{}atm", self.pressure_atm) } else { base }
    }

    /// The load-time gate. A row that fails is refused whole.
    pub fn validate(&self) -> Result<(), Refusal> {
        let row = self.id();
        for (field, v) in [("temp_k", self.temp_k), ("pressure_atm", self.pressure_atm), ("value", self.value), ("uncertainty", self.uncertainty)] {
            if !v.is_finite() {
                return Err(Refusal::NonFinite { row, field });
            }
        }
        if self.uncertainty <= 0.0 {
            return Err(Refusal::BadUncertainty { row, value: self.uncertainty });
        }
        let missing = |s: &str| s.trim().is_empty();
        if missing(&self.potential) {
            return Err(Refusal::NoProvenance { row, field: "potential" });
        }
        if missing(&self.parameter_set) {
            return Err(Refusal::NoProvenance { row, field: "parameter_set" });
        }
        match self.kind {
            Kind::Measured => {
                if missing(&self.commit) || self.commit == "unknown" {
                    return Err(Refusal::NoProvenance { row, field: "commit" });
                }
                if missing(&self.ensemble) {
                    return Err(Refusal::NoProvenance { row, field: "ensemble" });
                }
                if self.n == 0 {
                    return Err(Refusal::NoProvenance { row, field: "n" });
                }
                if self.steps == 0 {
                    return Err(Refusal::NoProvenance { row, field: "steps" });
                }
                if !(self.dt_fs.is_finite() && self.dt_fs > 0.0) {
                    return Err(Refusal::NoProvenance { row, field: "dt_fs" });
                }
            }
            Kind::Catalogue => {
                if self.model.as_ref().map_or(true, |m| missing(&m.source)) {
                    return Err(Refusal::NoProvenance { row, field: "model.source" });
                }
            }
            Kind::Declared => {
                let ok = self.model.as_ref().map_or(false, |m| !missing(&m.source)) || self.experiment.as_ref().map_or(false, |m| !missing(&m.source));
                if !ok {
                    return Err(Refusal::NoProvenance { row, field: "model.source or experiment.source" });
                }
            }
        }
        for (name, r) in [("model.value", &self.model), ("experiment.value", &self.experiment)] {
            if let Some(r) = r {
                if !r.value.is_finite() {
                    return Err(Refusal::NonFinite { row, field: if name == "model.value" { "model.value" } else { "experiment.value" } });
                }
                if r.status != STATUS_VERIFIED && r.status != STATUS_MEMORY {
                    return Err(Refusal::Malformed(format!("{row}: reference status must be '{STATUS_VERIFIED}' or '{STATUS_MEMORY}', got '{}'", r.status)));
                }
            }
        }
        Ok(())
    }

    /// This row as one line of JSON (the shard format and the table format).
    pub fn to_json(&self) -> String {
        let mut s = String::new();
        self.write(&mut s);
        s
    }

    fn write(&self, out: &mut String) {
        use json::quote as q;
        let rf = |r: &Option<Reference>| match r {
            None => "null".to_string(),
            Some(r) => format!("{{\"value\":{:?},\"unit\":{},\"source\":{},\"status\":{}}}", r.value, q(&r.unit), q(&r.source), q(&r.status)),
        };
        out.push_str(&format!(
            "{{\"species\":{},\"potential\":{},\"parameter_set\":{},\"property\":{},\"kind\":{},\"temp_k\":{:?},\"pressure_atm\":{:?},\"phase\":{},\"value\":{:?},\"unit\":{},\"uncertainty\":{:?},\"n\":{},\"steps\":{},\"dt_fs\":{:?},\"seed\":{},\"ensemble\":{},\"commit\":{},\"derived_from\":{},\"note\":{},\"model\":{},\"experiment\":{}}}",
            q(&self.species), q(&self.potential), q(&self.parameter_set), q(&self.property), q(self.kind.as_str()), self.temp_k, self.pressure_atm,
            q(&self.phase), self.value, q(&self.unit), self.uncertainty, self.n, self.steps, self.dt_fs, self.seed, q(&self.ensemble), q(&self.commit),
            q(&self.derived_from), q(&self.note), rf(&self.model), rf(&self.experiment)
        ));
    }
}

/// FNV-1a, 64 bit, as 16 hex digits. It detects corruption and hand edits; it is not a
/// cryptographic hash and the manifest does not claim it is.
pub fn digest_hex(bytes: &[u8]) -> String {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    for &b in bytes {
        h ^= b as u64;
        h = h.wrapping_mul(0x0100_0000_01b3);
    }
    format!("{h:016x}")
}

/// The manifest text for a table text: its schema, size and digest.
pub fn manifest_json(table_text: &str) -> String {
    format!(
        "{{\"schema\":\"{SCHEMA}\",\"table\":\"props_v1.json\",\"bytes\":{},\"digest\":\"fnv1a64:{}\"}}\n",
        table_text.len(),
        digest_hex(table_text.as_bytes())
    )
}

// ------------------------------------------------------------------ reading rows

fn field_str<'a>(o: &'a Json, k: &str) -> Option<&'a str> {
    o.get(k).and_then(|v| v.as_str())
}

/// A number field: absent is `None`; null and the strings NaN/inf read as NaN (refused by the caller).
fn field_num(o: &Json, k: &str) -> Result<Option<f64>, Refusal> {
    match o.get(k) {
        None => Ok(None),
        Some(Json::Num(v)) => Ok(Some(*v)),
        Some(Json::Null) => Ok(Some(f64::NAN)),
        Some(Json::Str(s)) if matches!(s.to_ascii_lowercase().as_str(), "nan" | "inf" | "-inf" | "infinity" | "-infinity") => Ok(Some(f64::NAN)),
        Some(_) => Err(Refusal::Malformed(format!("field '{k}' is not a number"))),
    }
}

fn count(o: &Json, k: &str) -> Result<u64, Refusal> {
    match field_num(o, k)? {
        None => Ok(0),
        Some(v) if v.is_finite() && v >= 0.0 && v.fract() == 0.0 && v <= 9.0e15 => Ok(v as u64),
        Some(_) => Err(Refusal::Malformed(format!("field '{k}' is not a count"))),
    }
}

fn reference(o: &Json, k: &str, row: &str) -> Result<Option<Reference>, Refusal> {
    match o.get(k) {
        None | Some(Json::Null) => Ok(None),
        Some(r @ Json::Obj(_)) => Ok(Some(Reference {
            value: field_num(r, "value")?.unwrap_or(f64::NAN),
            unit: field_str(r, "unit").unwrap_or("").to_string(),
            source: field_str(r, "source").unwrap_or("").to_string(),
            status: field_str(r, "status").unwrap_or("").to_string(),
        })),
        Some(_) => Err(Refusal::Malformed(format!("{row}: '{k}' is neither null nor an object"))),
    }
}

fn read_row(o: &Json) -> Result<Row, Refusal> {
    let need = |k: &str| -> Result<String, Refusal> {
        match field_str(o, k) {
            Some(s) if !s.trim().is_empty() => Ok(s.to_string()),
            _ => Err(Refusal::Malformed(format!("a row has no '{k}'"))),
        }
    };
    let (species, property, phase) = (need("species")?, need("property")?, need("phase")?);
    let kind_s = need("kind")?;
    let temp_k = field_num(o, "temp_k")?.unwrap_or(f64::NAN);
    let id = row_id(&species, &property, &phase, temp_k);
    let kind = Kind::parse(&kind_s).ok_or_else(|| Refusal::Malformed(format!("{id}: kind '{kind_s}' is not measured, catalogue or declared")))?;
    let value = match field_num(o, "value")? {
        None => return Err(Refusal::Malformed(format!("{id}: no 'value'"))),
        Some(v) => v,
    };
    if !value.is_finite() {
        return Err(Refusal::NonFinite { row: id, field: "value" });
    }
    let uncertainty = match field_num(o, "uncertainty")? {
        None => return Err(Refusal::NoUncertainty { row: id }),
        Some(u) if u.is_nan() && matches!(o.get("uncertainty"), Some(Json::Null)) => return Err(Refusal::NoUncertainty { row: id }),
        Some(u) => u,
    };
    let row = Row {
        species,
        potential: field_str(o, "potential").unwrap_or("").to_string(),
        parameter_set: field_str(o, "parameter_set").unwrap_or("").to_string(),
        property,
        kind,
        temp_k,
        pressure_atm: field_num(o, "pressure_atm")?.unwrap_or(f64::NAN),
        phase,
        value,
        unit: need("unit")?,
        uncertainty,
        n: count(o, "n")? as u32,
        steps: count(o, "steps")?,
        dt_fs: field_num(o, "dt_fs")?.unwrap_or(0.0),
        seed: count(o, "seed")?,
        ensemble: field_str(o, "ensemble").unwrap_or("").to_string(),
        commit: field_str(o, "commit").unwrap_or("").to_string(),
        derived_from: field_str(o, "derived_from").unwrap_or("").to_string(),
        note: field_str(o, "note").unwrap_or("").to_string(),
        model: reference(o, "model", &id)?,
        experiment: reference(o, "experiment", &id)?,
    };
    row.validate()?;
    Ok(row)
}

impl Table {
    pub fn from_rows(rows: Vec<Row>) -> Result<Table, Refusal> {
        for r in &rows {
            r.validate()?;
        }
        Ok(Table { rows })
    }

    /// Parse a table text. Any refused row refuses the table.
    pub fn parse(text: &str) -> Result<Table, Refusal> {
        let j = json::parse(text).map_err(|e| Refusal::Malformed(e))?;
        match j.get("schema").and_then(|s| s.as_str()) {
            Some(SCHEMA) => {}
            other => return Err(Refusal::Malformed(format!("schema must be '{SCHEMA}', got {other:?}"))),
        }
        let rows = j.get("rows").and_then(|r| r.as_array()).ok_or_else(|| Refusal::Malformed("no 'rows' array".into()))?;
        let mut out = Vec::with_capacity(rows.len());
        for r in rows {
            out.push(read_row(r)?);
        }
        Ok(Table { rows: out })
    }

    /// Parse a table text under its manifest: the digest must match the text.
    pub fn load_checked(text: &str, manifest: &str) -> Result<Table, Refusal> {
        let m = json::parse(manifest).map_err(|e| Refusal::Malformed(format!("manifest: {e}")))?;
        let expected = m
            .get("digest")
            .and_then(|d| d.as_str())
            .and_then(|d| d.strip_prefix("fnv1a64:"))
            .ok_or_else(|| Refusal::Malformed("manifest has no 'fnv1a64:' digest".into()))?
            .to_string();
        let got = digest_hex(text.as_bytes());
        if expected != got {
            return Err(Refusal::DigestMismatch { expected, got });
        }
        Table::parse(text)
    }

    /// The table compiled into the crate, checked against its manifest. Loaded once.
    pub fn embedded() -> Result<&'static Table, Refusal> {
        static T: OnceLock<Result<Table, Refusal>> = OnceLock::new();
        T.get_or_init(|| Table::load_checked(TABLE_JSON, MANIFEST_JSON)).as_ref().map_err(|e| e.clone())
    }

    pub fn rows(&self) -> &[Row] {
        &self.rows
    }

    /// The deterministic text of this table, in the order of the rows.
    pub fn to_json(&self) -> String {
        let mut s = format!("{{\"schema\":\"{SCHEMA}\",\"rows\":[\n");
        for (i, r) in self.rows.iter().enumerate() {
            r.write(&mut s);
            s.push_str(if i + 1 < self.rows.len() { ",\n" } else { "\n" });
        }
        s.push_str("]}\n");
        s
    }

    /// The measured row at exactly this temperature, if there is one.
    pub fn find(&self, species: &str, property: &str, phase: &str, t_k: f64) -> Option<&Row> {
        self.rows.iter().find(|r| r.kind == Kind::Measured && r.species == species && r.property == property && r.phase == phase && (r.pressure_atm - 1.0).abs() < 1e-9 && (r.temp_k - t_k).abs() < 1e-9)
    }

    /// A catalogue or declared row (a transition temperature), never a measurement.
    pub fn catalogue(&self, species: &str, property: &str) -> Result<&Row, Refusal> {
        self.rows
            .iter()
            .find(|r| r.kind != Kind::Measured && r.species == species && r.property == property)
            .ok_or_else(|| Refusal::NoRows { species: species.into(), property: property.into(), phase: "transition".into() })
    }

    /// Linear interpolation in temperature between measured rows of the same species,
    /// property and phase. Outside the tabulated range it refuses; it never extrapolates.
    pub fn interpolate(&self, species: &str, property: &str, phase: &str, t_k: f64) -> Result<Reading, Refusal> {
        if !t_k.is_finite() {
            return Err(Refusal::NonFinite { row: row_id(species, property, phase, t_k), field: "t_k" });
        }
        let mut v: Vec<&Row> = self.rows.iter().filter(|r| r.kind == Kind::Measured && r.species == species && r.property == property && r.phase == phase && (r.pressure_atm - 1.0).abs() < 1e-9).collect();
        if v.is_empty() {
            return Err(Refusal::NoRows { species: species.into(), property: property.into(), phase: phase.into() });
        }
        v.sort_by(|a, b| a.temp_k.partial_cmp(&b.temp_k).unwrap());
        let (lo, hi) = (v[0].temp_k, v[v.len() - 1].temp_k);
        if t_k < lo - 1e-9 || t_k > hi + 1e-9 {
            return Err(Refusal::OutOfRange { species: species.into(), property: property.into(), phase: phase.into(), t_k, lo, hi });
        }
        for r in &v {
            if (r.temp_k - t_k).abs() < 1e-9 {
                return Ok(Reading { value: r.value, uncertainty: r.uncertainty, lo_t: r.temp_k, hi_t: r.temp_k });
            }
        }
        let i = v.iter().position(|r| r.temp_k > t_k).unwrap();
        let (a, b) = (v[i - 1], v[i]);
        let f = (t_k - a.temp_k) / (b.temp_k - a.temp_k);
        Ok(Reading { value: a.value + f * (b.value - a.value), uncertainty: a.uncertainty.max(b.uncertainty), lo_t: a.temp_k, hi_t: b.temp_k })
    }
}

impl Table {
    /// The row of a transition property (`melting_point`, `boiling_point`, `fusion_enthalpy`),
    /// whatever its kind: the caller reads `kind` to know whether it was measured, catalogued
    /// or declared.
    pub fn transition(&self, species: &str, property: &str) -> Result<&Row, Refusal> {
        self.rows
            .iter()
            .find(|r| r.species == species && r.property == property && r.phase == "transition")
            .ok_or_else(|| Refusal::NoRows { species: species.into(), property: property.into(), phase: "transition".into() })
    }
}
