# Reformat the vendored T5 JSON (conformance/baryo/t5/) into Rust constant tables for the tests.
# Pure reformatting: no model is run and no number is computed. Usage:
#   python3 -I gen_t5_record.py <path to conformance/baryo/t5> <output .rs>
import json, sys, pathlib
T = pathlib.Path(sys.argv[1]); OUT = pathlib.Path(sys.argv[2])
arms = json.load(open(T/'arms.json')); pred = json.load(open(T/'predictions.json')); post = json.load(open(T/'posthoc_overshoot.json'))
g2 = json.load(open(T/'gauge2.json'))
r = lambda x: repr(float(x))
L = []
L.append("// GENERATED 2026-11-23 by tests/data/gen_t5_record.py from the vendored record. Do not edit by hand.")
L.append("// Regenerate: python3 -I engine/crates/holon-baryo/tests/data/gen_t5_record.py conformance/baryo/t5 engine/crates/holon-baryo/tests/data/t5_record.rs")
L.append("// Source files, all under conformance/baryo/t5/ (sha256 of each in PROVENANCE.md there):")
L.append("//   arms.json (the same numbers are printed in arms.log: A1 rows on lines 1-12, curves on")
L.append("//   lines 13-27, phantom curves on lines 28-31), predictions.json (printed in predict.log,")
L.append("//   rows on lines 1-15, slopes on lines 16-18), posthoc_overshoot.json, gauge2.json.")
L.append("// Every float is Python's shortest round-trip repr of the JSON value: full precision, not")
L.append("// the rounded figures of RESULTS.md. Nothing here was computed in this repository.")
L.append("#![allow(dead_code)]")
L.append("")
L.append("pub struct A1Row { pub k: f64, pub p: f64, pub deps: f64, pub slope: f64, pub s1: f64, pub ratio: f64 }")
L.append("/// arms.json key \"A1\"; arms.log lines 1-12, in this order.")
L.append("pub const A1: [A1Row; %d] = [" % len(arms['A1']))
for x in arms['A1']:
    L.append("    A1Row { k: %s, p: %s, deps: %s, slope: %s, s1: %s, ratio: %s }," % (r(x['K']), r(x['p']), r(x['deps']), r(x['slope']), r(x['S1']), r(x['ratio'])))
L.append("];"); L.append("")
L.append("pub struct PredRow { pub p: f64, pub k: f64, pub tr0: f64, pub tr_inf: f64, pub s1: f64, pub kappa0: f64, pub kappa_half_pred: f64, pub kappa90_pred: f64, pub bdr_edge: f64 }")
L.append("/// predictions.json key \"rows\"; predict.log lines 1-15, in this order.")
L.append("pub const PRED: [PredRow; %d] = [" % len(pred['rows']))
for x in pred['rows']:
    L.append("    PredRow { p: %s, k: %s, tr0: %s, tr_inf: %s, s1: %s, kappa0: %s, kappa_half_pred: %s, kappa90_pred: %s, bdr_edge: %s }," % tuple(r(x[k]) for k in ('p','K','Tr0','Tr_inf','S1','kappa0','kappa_half_pred','kappa90_pred','bdr_fully_flavoured_edge')))
L.append("];"); L.append("")
L.append("/// predictions.json keys slope_pred_p0.5, slope_pred_p0.3, slope_pred_p0.15; predict.log lines 16-18.")
L.append("pub const SLOPE_PRED: [(f64, f64); 3] = [(0.5, %s), (0.3, %s), (0.15, %s)];" % (r(pred['slope_pred_p0.5']), r(pred['slope_pred_p0.3']), r(pred['slope_pred_p0.15'])))
L.append("")
L.append("pub struct CurveRow { pub k: f64, pub p: f64, pub deps: f64, pub tr0: f64, pub tr_inf: f64, pub kappa_half: f64, pub kappa90: f64, pub min_step: f64, pub fmin: f64, pub fmax: f64, pub monotone: bool, pub in_range: bool, pub f: [f64; 61] }")
def curve(x, ph):
    f = ", ".join(r(v) for v in x['f']); assert len(x['f']) == 61
    kh = r(x['kappa_half']) if not ph else "f64::NAN"; k9 = r(x['kappa90']) if not ph else "f64::NAN"
    return "    CurveRow { k: %s, p: %s, deps: %s, tr0: %s, tr_inf: %s, kappa_half: %s, kappa90: %s, min_step: %s, fmin: %s, fmax: %s, monotone: %s, in_range: %s,\n      f: [%s] }," % (
        r(x['K']), r(x['p']), r(x.get('deps', 0.0)), r(x['Tr0']), r(x['Tr_inf']), kh, k9, r(x['min_step']), r(x['fmin']), r(x['fmax']), str(x['monotone']).lower(), str(x['in_range']).lower(), f)
L.append("/// arms.json key \"curves\" (delta-epsilon = 0); arms.log lines 13-27, in this order.")
L.append("pub const CURVES: [CurveRow; %d] = [" % len(arms['curves']))
for x in arms['curves']: L.append(curve(x, False))
L.append("];"); L.append("")
L.append("/// arms.json key \"phantom\" (delta-epsilon = 0.3, unstaked in T5); arms.log lines 28-31. No kappa_half or kappa90 was banked for these (NaN here).")
L.append("pub const PHANTOM: [CurveRow; %d] = [" % len(arms['phantom']))
for x in arms['phantom']: L.append(curve(x, True))
L.append("];"); L.append("")
L.append("pub struct PeakRow { pub p: f64, pub k: f64, pub kappa_peak: f64, pub fmax: f64, pub tr_peak_over_tr_inf: f64, pub tr_peak_over_tr0: f64 }")
L.append("/// posthoc_overshoot.json (POST-HOC in T5, not staked there), in file order.")
L.append("pub const PEAKS: [PeakRow; %d] = [" % len(post))
for x in post:
    L.append("    PeakRow { p: %s, k: %s, kappa_peak: %s, fmax: %s, tr_peak_over_tr_inf: %s, tr_peak_over_tr0: %s }," % tuple(r(x[k]) for k in ('p','K','kappa_peak','fmax','Tr_peak_over_Tr_inf','Tr_peak_over_Tr0')))
L.append("];"); L.append("")
L.append("/// gauge2.json: the two posability plants' midpoints at p = 0.5, K = 10 and K = 100, and their fitted slopes.")
L.append("pub const WSCALED_KAPPA_HALF: [f64; 2] = [%s, %s];" % (r(g2['rows'][0]['kappa_half']), r(g2['rows'][1]['kappa_half'])))
L.append("pub const WSCALED_SLOPE: f64 = %s;" % r(g2['wscaled_slope']))
L.append("pub const KSCALED_KAPPA_HALF: [f64; 2] = [%s, %s];" % (r(g2['kscaled_kappa_half'][0]), r(g2['kscaled_kappa_half'][1])))
L.append("pub const KSCALED_SLOPE: f64 = %s;" % r(g2['kscaled_slope']))
OUT.write_text("\n".join(L) + "\n")
print(len(L), 'lines')
