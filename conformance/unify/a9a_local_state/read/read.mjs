// The read of conformance/unify/A9A_LOCAL_STATE_STAKE_2.md (frozen at 2082dcf2), section 5, from the stake's words.
// It decides each instance theorem's standing (PROVED, REFUTED, NOT DECIDED) from the committed gate logs and the
// frozen file, and reads each rule's answers in the order the stake writes them (NOT-READ, CONTROL-BROKEN,
// NOT-DECIDED, then the rest; the first that holds is the answer). Nothing here is computed from the operators.
// Usage (from the repository root): node conformance/unify/a9a_local_state/read/read.mjs
import { readFileSync, existsSync } from 'node:fs';

const D = 'conformance/unify/a9a_local_state';
const rd = (p) => readFileSync(p, 'utf8');
const leanText = rd('lean/CIRISHolon/LocalState.lean');
const out = [];
const say = (s) => out.push(s);

// ---- gates, from their logs ----
const run1 = rd(`${D}/read/run1_lean.log`);
const g1 = { errors: (run1.match(/: error/g) || []).length, sorry: (run1.match(/declaration uses 'sorry'/g) || []).length,
  exit: (run1.match(/# exit (\d+)/) || [])[1] };
const pg1 = rd(`${D}/logs/pg1_draft.log`);
const pg1Sorry = (pg1.match(/declaration uses 'sorry'/g) || []).length;
const g2 = rd(`${D}/logs/g2_axioms_LocalState.log`);
const g2msgs = [...g2.matchAll(/'([^']+)' depends on axioms: \[([^\]]*)\]/g)];
const g2bad = g2msgs.filter((m) => m[2].split(',').map((s) => s.trim()).some((a) => !['propext', 'Classical.choice', 'Quot.sound'].includes(a)));
const pg2 = rd(`${D}/logs/g2_axioms_LocalStateDraft.log`);
const pg2Sorry = [...pg2.matchAll(/depends on axioms: \[([^\]]*)\]/g)].filter((m) => m[1].includes('sorryAx')).length;
const g3lean = rd(`${D}/read/g3_plants_amend1.log`);
const g3ok = /# exit 0/.test(g3lean) && !/error/.test(g3lean.replace(/^#.*$/gm, ''));
const g4 = rd(`${D}/logs/g4_sigcheck.log`), g4p = rd(`${D}/logs/g4_plants.log`);
const g4ok = /^G4: GREEN/m.test(g4) && /0 difference\(s\)/.test(g4) && /^PLANTS: all convicted/m.test(g4p);
const g5 = rd(`${D}/logs/g5_run3_gate.log`);
const g5ok = /VERDICT: GREEN/.test(g5) && /23 of 23 numeric plants convicted; P-M convicted/.test(g5);
const g6 = rd(`${D}/read/g6.log`), g6p = rd(`${D}/read/g6_plant_PN.log`);
const g6ok = /^G6: GREEN/m.test(g6) && /^G6: RED/m.test(g6p);
const gates = {
  'G1-local': g1.errors === 0 && g1.sorry === 0 && g1.exit === '0' && pg1Sorry === 31,
  'G2': g2msgs.length > 0 && g2bad.length === 0 && pg2Sorry >= 34,
  'G3': g3ok && g5ok, // Lean plants in LocalState.lean elaborate in run 1; amendment 1's Lean plants here; the numeric twins and P-HW, P-HSW by G5
  'G4': g4ok,
  'G5': g5ok,
  'G6': g6ok,
};
say(`gates: G1-local ${gates['G1-local'] ? 'green' : 'RED'} (run 1: errors ${g1.errors}, sorry ${g1.sorry}, exit ${g1.exit}; P-G1 draft sorry ${pg1Sorry}); G2 ${gates.G2 ? 'green' : 'RED'} (declarations ${g2msgs.length}, non-standard ${g2bad.length}; P-G2 sorryAx ${pg2Sorry}); G3 ${gates.G3 ? 'green' : 'RED'}; G4 ${gates.G4 ? 'green' : 'RED'}; G5 ${gates.G5 ? 'green' : 'RED'} (run 3, 3c4e4e93); G6 ${gates.G6 ? 'green' : 'RED'} (P-N refused: ${/^G6: RED/m.test(g6p)}); G1-CI not run (the push is the research lead's word; it confirms only)`);
const allGreen = Object.values(gates).every(Boolean);

// ---- standing of a theorem: PROVED if declared in the frozen file, the file has 0 errors and 0 sorry (run 1),
// its axioms are the standard three (G2), and its statement is the draft's token for token (G4: 0 differences,
// so no hypothesis was added). REFUTED would need a negation theorem; none is staked as such here. ----
function standing(name) {
  const declared = new RegExp(`^theorem ${name}[ \\n]`, 'm').test(leanText);
  const ax = g2msgs.find((m) => m[1].endsWith(`.${name}`));
  const stdAx = ax && !g2bad.includes(ax);
  if (declared && stdAx && gates['G1-local'] && gates.G4) return 'PROVED';
  return 'NOT DECIDED';
}
const T = (names) => Object.fromEntries(names.map((n) => [n, standing(n)]));
const classes = ['spin', 'walkOn', 'walkAll'];
// A theorem stated for every class, N and sign and proved as stated decides every instance it covers PROVED.
const st = T(['walker_kept_not_divisible', 'walker_kept_not_divisible_walk', 'walker_noread_divisible', 'walker_walk_is_lone',
  'site_kept_not_divisible', 'site_kept_not_divisible_walk', 'site_walk_not_lone', 'site_noread_divisible', 'siteOnly_kept_fixes_R',
  'walker_sector_record', 'site_sector_record', 'walker_joint_triple_sees', 'site_joint_triple_sees', 'joint_noread_blind',
  'joint_siteOnly_blind', 'table_fine', 'table_walk', 'table_readingB']);
for (const [k, v] of Object.entries(st)) say(`standing ${k}: ${v}`);
const all = (ns, s) => ns.every((n) => st[n] === s);
const anyNotDecided = (ns) => ns.some((n) => st[n] === 'NOT DECIDED');
const anyRefuted = (ns) => ns.some((n) => st[n] === 'REFUTED');

const reads = {};
for (const c of classes) {
  // READER-W
  const wI = ['walker_kept_not_divisible', 'walker_kept_not_divisible_walk'], wC = ['walker_noread_divisible', 'walker_walk_is_lone'];
  reads[`READER-W.${c}`] = !allGreen ? 'NOT-READ' : anyRefuted(wC) ? 'CONTROL-BROKEN' : anyNotDecided([...wI, ...wC]) ? 'NOT-DECIDED'
    : all(wI, 'PROVED') ? 'KEPT-NEEDED-PER-WALKER (lone, repeated)' : all(wI, 'REFUTED') ? 'KEPT-NOT-NEEDED-PER-WALKER (lone, repeated)'
    : 'KEPT-PARTIAL-PER-WALKER (lone, repeated)';
  // READER-S
  const kI = ['site_kept_not_divisible', 'site_kept_not_divisible_walk'], sI = ['site_walk_not_lone'], sC = ['site_noread_divisible', 'siteOnly_kept_fixes_R'];
  reads[`READER-S.${c}`] = !allGreen ? 'NOT-READ' : anyRefuted(sC) ? 'CONTROL-BROKEN' : anyNotDecided([...kI, ...sI, ...sC]) ? 'NOT-DECIDED'
    : all([...kI, ...sI], 'PROVED') ? 'KEPT-NEEDED-SET'
    : (all(sI, 'PROVED') && st.site_kept_not_divisible_walk === 'REFUTED') ? 'SET-SEEN-DIVISIBLE'
    : (all(kI, 'PROVED') && all(sI, 'REFUTED')) ? 'KEPT-NEEDED-LONE-ONLY'
    : all([...kI, ...sI], 'REFUTED') ? 'KEPT-NOT-NEEDED' : 'KEPT-PARTIAL';
  // JOINT
  const jW = ['walker_joint_triple_sees'], jS = ['site_joint_triple_sees'], jC = ['joint_noread_blind', 'joint_siteOnly_blind'];
  reads[`JOINT.${c}`] = !allGreen ? 'NOT-READ' : anyRefuted(jC) ? 'CONTROL-BROKEN' : anyNotDecided([...jW, ...jS, ...jC]) ? 'NOT-DECIDED'
    : all([...jW, ...jS], 'PROVED') ? 'JOINT-TRIPLE-SEES-BOTH' : (all(jW, 'PROVED') && all(jS, 'REFUTED')) ? 'JOINT-TRIPLE-SEES-WALKER-ONLY'
    : (all(jS, 'PROVED') && all(jW, 'REFUTED')) ? 'JOINT-TRIPLE-SEES-SITE-ONLY' : all([...jW, ...jS], 'REFUTED') ? 'JOINT-PAIRS-SUFFICE' : 'JOINT-PARTIAL';
}
{
  const cI = ['walker_sector_record', 'site_sector_record'];
  const ctl = [...['walker_noread_divisible', 'walker_walk_is_lone', 'site_noread_divisible', 'siteOnly_kept_fixes_R']];
  reads.CONTENT = !allGreen ? 'NOT-READ' : anyRefuted(ctl) ? 'CONTROL-BROKEN' : anyNotDecided(cI) ? 'NOT-DECIDED'
    : all(cI, 'PROVED') ? 'CONTENT-DIFFERS' : cI.some((n) => st[n] === 'REFUTED') ? 'CONTENT-REFUTED' : 'CONTENT-PARTIAL';
}
// OCC3: the N = 3 one-word rows, from the proved table theorems (read as text), under Q1 (a) and (b).
{
  const flat = leanText.replace(/\s+/g, ' ');
  const tri = (reader, sites) => {
    const r = { none: 'none', site: '\\(some \\.perSite\\)', walker: '\\(some \\.perWalker\\)' }[reader];
    const m = flat.match(new RegExp(`\\(jointCount \\.labelled ${r} ${sites} \\[3\\], jointCount \\.multiset ${r} ${sites} \\[3\\], jointCount \\.exclusion ${r} ${sites} \\[3\\]\\) = \\((\\d+), (\\d+), (\\d+)\\)`));
    return m.slice(1, 4).map(Number);
  };
  const b = flat.match(/\(exclModeCount 1 1, exclModeCount 1 2, exclModeCount 1 3, exclModeCount 3 3\) = \((\d+), (\d+), (\d+), (\d+)\)/);
  const cells = { fine: 1, walk: 3 };
  for (const reading of ['a', 'b']) {
    const E = {}; // E[cell][reader][rule]
    for (const [cell, s] of Object.entries(cells)) {
      E[cell] = { none: tri('none', s), site: tri('site', s), walker: tri('walker', s) };
      if (reading === 'b') E[cell].walker = [E[cell].walker[0], E[cell].walker[1], Number(cell === 'fine' ? b[3] : b[4])];
    }
    const z = (v) => v === 0;
    const vals = Object.values(E).flatMap((x) => Object.values(x).flat());
    let readerSplit = false, cellSplit = false;
    for (const cell of Object.keys(E)) for (let r = 0; r < 3; r++) {
      const zs = ['none', 'site', 'walker'].map((rd2) => z(E[cell][rd2][r]));
      if (zs.some(Boolean) && zs.some((x) => !x)) readerSplit = true;
    }
    for (const rd2 of ['none', 'site', 'walker']) for (let r = 0; r < 3; r++) {
      if (z(E.fine[rd2][r]) !== z(E.walk[rd2][r])) cellSplit = true;
    }
    const ans = vals.every(z) ? 'OCC3-VOID' : !vals.some(z) ? 'OCC3-LIVE' : readerSplit && cellSplit ? 'OCC3-SPLIT-BOTH'
      : readerSplit ? 'OCC3-SPLIT-BY-READER-ONLY' : cellSplit ? 'OCC3-SPLIT-BY-CELL-ONLY' : 'OCC3-SPLIT-BY-RULE-ONLY';
    say(`OCC3 (${reading}) entries labelled/multiset/exclusion: ${JSON.stringify(E)}; reader split ${readerSplit}, cell split ${cellSplit}`);
    reads[`OCC3.${reading}`] = allGreen ? ans : 'NOT-READ';
  }
}
// Instances per the stake's section 5 (one N, one sign and, on the walk's cell, one class). A theorem proved as
// stated (quantified over N in its range, the sign and the class) decides each of its instances PROVED.
const inst = {
  'READER-W': [['walker_kept_not_divisible', 6], ['walker_kept_not_divisible_walk', 6]],
  'READER-S': [['site_kept_not_divisible', 6], ['site_kept_not_divisible_walk', 6], ['site_walk_not_lone', 4]],
  'JOINT': [['walker_joint_triple_sees', 2], ['site_joint_triple_sees', 2]],
  'CONTENT': [['walker_sector_record', 6], ['site_sector_record', 6]],
};
for (const [rule, list] of Object.entries(inst)) {
  const n = list.reduce((s, [, k]) => s + k, 0);
  const p = list.reduce((s, [t, k]) => s + (st[t] === 'PROVED' ? k : 0), 0);
  say(`instances ${rule}${rule === 'CONTENT' ? '' : ' (each class)'}: ${p} PROVED, 0 REFUTED, ${n - p} NOT DECIDED, of ${n} (${list.map(([t, k]) => `${t} ${k}`).join(', ')})`);
}
for (const [k, v] of Object.entries(reads)) say(`rule.${k}: ${v}`);
console.log(out.join('\n'));
