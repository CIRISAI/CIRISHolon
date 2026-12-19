#!/usr/bin/env node
// B16a CONE-WITHIN: makes the planted faults of section 8 from the files they bend, by exact replacement.
// Each replacement must find its text exactly once, or this script stops: a plant that changes nothing is no plant.
// Usage: node conformance/unify/b16a_runs/make_plants.mjs   (from the repository root)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..');
const plants = join(here, 'plants');
mkdirSync(plants, { recursive: true });
const lean = readFileSync(join(root, 'lean/CIRISHolon/ConeQuant.lean'), 'utf8');
const audit = readFileSync(join(root, 'lean/Audit/AxiomAudit.lean'), 'utf8');

function once(text, from, to, what) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`${what}: expected the text once, found it ${n} times`);
  return text.replace(from, () => to);
}

// G1: the false statement of N6 (coneBound / 2 in the conclusion) given cone_within's own tactic script.
{
  const start = lean.indexOf('theorem cone_within ');
  const end = lean.indexOf('\n/-! ## 4.');
  if (start < 0 || end < 0) throw new Error('G1: cone_within or the next section not found');
  const thm = lean.slice(start, end).trimEnd();
  let halved = once(thm, 'theorem cone_within ', 'theorem cone_within_halved ', 'G1 name');
  halved = once(halved, '(fun s => coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s)) := by',
    '(fun s => coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s) / 2) := by', 'G1 conclusion');
  const out = lean.slice(0, end) + '\n\n/-- THE PLANT (gate G1): N6\'s false statement with cone_within\'s own script. -/\n' +
    halved + '\n' + lean.slice(end);
  writeFileSync(join(plants, 'ConeQuantHalved.lean'), out);
}

// G4 (a): a forbidden binder.
writeFileSync(join(plants, 'G4_forbidden_binder.lean'),
  once(lean, '    (he : 0 < ZE) (hb : 0 < ZB) (ht : ∀ s, 0 < t s)\n    (cross : ∀ s, |crossResidual (x s) (t s) ZE ZB| ≤ eps s)\n    (axis : ∀ s, |D s 0 0 - x s / t s| ≤ da s)\n    (symm : ∀ s i j, |D s i j - D s j i| ≤ ds s)\n    (cyc : ∀ s i j, |D s (i+1) (j+1) - D s i j| ≤ dc s)\n    (refl : ∀ s (k : Fin 3 → ℝ), |quad (D s) ![-k 0, k 1, k 2] - quad (D s) k| ≤\n      dr s * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)) :\n    EffectiveConeWithin D (Real.sqrt (ZB / ZE))\n      (fun s => coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s)) := by\n  have pos',
    '    (he : 0 < ZE) (hb : 0 < ZB) (ht : ∀ s, 0 < t s) (h : EffectiveCone D c)\n    (cross : ∀ s, |crossResidual (x s) (t s) ZE ZB| ≤ eps s)\n    (axis : ∀ s, |D s 0 0 - x s / t s| ≤ da s)\n    (symm : ∀ s i j, |D s i j - D s j i| ≤ ds s)\n    (cyc : ∀ s i j, |D s (i+1) (j+1) - D s i j| ≤ dc s)\n    (refl : ∀ s (k : Fin 3 → ℝ), |quad (D s) ![-k 0, k 1, k 2] - quad (D s) k| ≤\n      dr s * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)) :\n    EffectiveConeWithin D (Real.sqrt (ZB / ZE))\n      (fun s => coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s)) := by\n  have pos',
    'G4a'));

// G4 (b): a constant of coneBound made larger.
writeFileSync(join(plants, 'G4_k3_constant.lean'),
  once(lean, 'def coneBound (c2 eps da ds dc dr : ℝ) : ℝ := max (c2 * eps + da + dc) ((dr + ds) / 2 + dc)',
    'def coneBound (c2 eps da ds dc dr : ℝ) : ℝ := max (2 * c2 * eps + da + dc) ((dr + ds) / 2 + dc)', 'G4b'));

// G4 (c): EffectiveConeWithin.common changed to < on a different expression.
writeFileSync(join(plants, 'G4_other_common.lean'),
  once(lean, '  common : ∀ s i j, |D s i j - (if i = j then c^2 else 0)| ≤ f s',
    '  common : ∀ s i j, |D s i j - c^2| < f s', 'G4c'));

// G0: the audit file with the planted_gap block deleted.
{
  const a = audit.indexOf('namespace CIRISHolon.AuditSelfTest\n\n/-- warning: declaration uses \'sorry\' -/');
  const b = audit.indexOf('assert_standard_axioms CIRISHolon.AuditSelfTest.planted_gap\n');
  if (a < 0 || b < 0) throw new Error('G0: the planted_gap block was not found');
  writeFileSync(join(plants, 'G0_AxiomAudit_no_planted_gap.lean.txt'),
    audit.slice(0, a) + audit.slice(b + 'assert_standard_axioms CIRISHolon.AuditSelfTest.planted_gap\n'.length));
}
console.log('plants written to conformance/unify/b16a_runs/plants/');
