// scratch: framed5 on two modules, per frame (state digest, live, marks digest, transitions, ledger count), and E from
// the ledger's refresh rows (dir 1, 2, 4) against the dir-3 rows.
import fs from 'node:fs';
const run = (path) => {
  const X = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(path)), {}).exports;
  const d = new DataView(X.memory.buffer);
  const fnv1 = d.getBigUint64(0x1E60000 + 40, true);
  const per = [];
  const rec = () => per.push([X.m_state_digest().toString(16), X.m_live(), X.m_marks_digest().toString(16), Number(X.m_transitions()), d.getInt32(60, true)].join(' '));
  X.m_init(1, fnv1); X.m_set_bath(0, 300.0, 0.5);
  for (let k = 0; k < 16; k++) { X.m_frame(1); rec(); }
  X.m_init(1, fnv1);
  const side = X.m_side(); let cz = 0.0;
  for (let i = 0; i < X.m_n(); i++) cz = cz + d.getFloat64(0x1E70000 + 24 * (3 * i) + 16, true);
  cz = cz / 144.0;
  X.m_set_frame(0.5 * side, 0.5 * side, cz, 0.25 * side);
  for (let k = 0; k < 16; k++) { X.m_frame(1); rec(); }
  const n = d.getInt32(60, true), rows = [];
  for (let k = 0; k < n; k++) { const o = 0x10000 + 32 * k; rows.push([Number(d.getBigInt64(o, true)), d.getInt32(o + 12, true)]); }
  const refresh = rows.filter(([, dir]) => dir !== 3), dir3 = rows.filter(([, dir]) => dir === 3);
  return { per, n, E: new Set(refresh.map(([t]) => t)).size, refreshRows: refresh.length, dir3: dir3.length, dir3steps: new Set(dir3.map(([t]) => t)).size };
};
const a = run(process.argv[2]), b = run(process.argv[3]);
let same = 0; const diff = [];
for (let k = 0; k < 32; k++) { if (a.per[k] === b.per[k]) same++; else diff.push(k + 1); }
console.log(`framed5 per frame (state, live, marks, transitions, ledger_count): ${same} of 32 frames equal; differ at ${diff.join(',') || 'none'}`);
for (const [nm, r] of [['A', a], ['B', b]]) console.log(`${nm}: ledger_count ${r.n}; refresh rows ${r.refreshRows} at ${r.E} distinct steps; dir-3 rows ${r.dir3} at ${r.dir3steps} steps; 2 E = ${2 * r.E}`);
