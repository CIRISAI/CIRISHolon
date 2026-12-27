// trial: the runs check on the tree's lists and logs with the lead's fluid list and logs laid beside them.
//   node try.mjs [names to leave out, comma joined]
import fs from 'node:fs';
const S = '/tmp/claude-0/s/584917408965/scratchpad', W = S + '/wt/page/';
const at = W + 'conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine/atoms/';
const { checkRuns } = await import('file://' + at + 'check_runs.mjs');
const R = await import('file://' + W + 'docs/water-cube/cube-molecules.js');
const out = new Set((process.argv[2] || '').split(',').filter(Boolean));
const logs = {};
for (const d of [at + 'runs/', S + '/tmp/gap/page/runs/']) for (const f of fs.readdirSync(d)) if (f.endsWith('.txt') && !out.has(f.slice(0, -4))) logs[f.slice(0, -4)] = fs.readFileSync(d + f, 'utf8');
const fluid = fs.readFileSync(S + '/tmp/gap/page/fluid.list', 'utf8').split('\n').filter((l) => l && !out.has(l.split('|')[0])).join('\n') + '\n';
const lists = [fs.readFileSync(at + 'runs.list', 'utf8') + fluid, fs.readFileSync(at + 'runs_long.list', 'utf8')];
let bad = 0; for (const [ok, text] of checkRuns({ R, logs, lists, page: fs.readFileSync(W + 'docs/water-cube/index.html', 'utf8') })) { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${text}`); if (!ok) bad++; }
console.log(bad ? `${bad} line(s) fail` : 'all lines hold');
