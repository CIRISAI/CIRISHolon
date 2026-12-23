import { readFileSync, writeFileSync } from 'node:fs';
const p = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake/stake/TRIPLE_CELL1_STAKE.md';
const once = (text, a, b) => { const n = text.split(a).length - 1; if (n !== 1) throw new Error(`anchor matched ${n} times: ${a.slice(0, 70)}`); return text.replace(a, () => b); };
let s = readFileSync(p, 'utf8');
s = once(s, "| MIRROR | `m` | the contact's shift is odd in the angle: -1 at first order, -0.786 with the even part of section 6; the contact is silent in this sector: 0; the shift is even in the angle: +1 | MIRROR `m < -0.393`; NONE `-0.393 <= m < 0.5`; SAME `m >= 0.5` |",
  "| MIRROR | `m` | the contact's shift is odd in the angle: -1 at first order, -0.786 and -0.690 by the two estimates of section 6; the contact is silent in this sector: 0; the shift is even in the angle: +1 | MIRROR `m < -0.345`; NONE `-0.345 <= m < 0.5`; SAME `m >= 0.5` |");
s = once(s, "- CELL's edge is `sqrt(2.3542e-3 x 1) = 0.0485`. MIRROR's edges are the middle of -0.786 and 0, and of 0 and 1.",
  "- A second estimate, from the explorer's q32 values at three charges (L = 16, beat 1: 2.6313e-3 at q = -1/3, 2.3542e-3 at q = 0, 2.0581e-3 at q = 2/3). In q32 the singlet projector acts on no pair, so the contact is `exp[-i theta q A (x) A]` and the angle -theta is the charge -q. A two-term form in q through those values gives the shift -1.9107e-4 at q = +1/3 and `m = -0.690`.\n- CELL's edge is `sqrt(2.3542e-3 x 1) = 0.0485`. MIRROR's edges are the middle of -0.690 and 0, and of 0 and 1.");
s = once(s, "DISSOLVES with `W3` near 2.14e-3; MIRROR with `m` near -0.79.", "DISSOLVES with `W3` between 2.14e-3 and 2.16e-3; MIRROR with `m` between -0.79 and -0.69.");
s = once(s, `"regions": [{"name": "MIRROR", "hi": -0.3930001}, {"name": "NONE", "lo": -0.393, "hi": 0.4999999}, {"name": "SAME", "lo": 0.5}],`, `"regions": [{"name": "MIRROR", "hi": -0.3450001}, {"name": "NONE", "lo": -0.345, "hi": 0.4999999}, {"name": "SAME", "lo": 0.5}],`);
s = once(s, `{"hypothesis": "the shift is odd in the angle", "label": "first order to the two-term estimate", "reads": [-1, -0.786], "expect": "MIRROR"},`, `{"hypothesis": "the shift is odd in the angle", "label": "first order to the lower of the two estimates", "reads": [-1, -0.690], "expect": "MIRROR"},`);
s = once(s, `{"hypothesis": "the travel takes the cell apart", "label": "free value less the odd part plus the even part", "reads": 0.0021364, "expect": "DISSOLVES"},`, `{"hypothesis": "the travel takes the cell apart", "label": "the free value with the contact's shift by the two estimates", "reads": [0.0021364, 0.0021631], "expect": "DISSOLVES"},`);
s = once(s, `   {"value": "-0.393", "source": "derived: -0.786 / 2"}`, `   {"value": "-0.690", "source": "derived: the two-term form in q through 2.6313e-3, 2.3542e-3 and 2.0581e-3, read at q = +1/3"},
   {"value": "2.0581e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "-0.345", "source": "derived: -0.690 / 2"}`);
writeFileSync(p, s);
