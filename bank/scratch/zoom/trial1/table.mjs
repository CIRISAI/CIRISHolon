// trial: the 17 fluid logs in one table, read by the tree's own reader (check_runs.mjs, readLog)
import fs from 'node:fs';
const W = '/tmp/claude-0/s/584917408965/scratchpad/wt/page/';
const at = W + 'conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine/atoms/';
const { readLog, readList } = await import('file://' + at + 'check_runs.mjs');
const list = readList(fs.readFileSync(at + 'runs.list', 'utf8')).filter((e) => e.name.startsWith('f_'));
const half = (r) => { const w = r.wins.slice(r.wins.length >> 1).map((x) => x.P), k = Math.floor(w.length / 4), parts = [0, 1, 2, 3].map((i) => w.slice(i * k, (i + 1) * k).reduce((x, y) => x + y, 0) / k), m = parts.reduce((x, y) => x + y, 0) / 4;
  return [m, Math.sqrt(parts.reduce((x, y) => x + (y - m) ** 2, 0) / 3) / 2]; };
for (const e of list) { const g = readLog(fs.readFileSync(at + 'runs/' + e.name + '.txt', 'utf8'));
  const big = g.wins.map((w) => w.big), now = g.wins.map((w) => w.now), lo = Math.min(...g.wins.map((w) => w.lo)), hi = Math.max(...g.wins.map((w) => w.hi)), grp = g.wins.map((w) => w.groups);
  const h = g.wins.length >= 8 ? half(g) : [NaN, NaN], T2 = g.wins.slice(g.wins.length >> 1).map((w) => w.T), tm = T2.reduce((x, y) => x + y, 0) / T2.length;
  console.log([e.name.padEnd(12), e.start.phase.padEnd(5), `${e.start.T} K`, `${e.start.rho} kg/m3`.padEnd(10), `${g.start.molecules} mol`, `${e.ps} ps`.padEnd(6), `box ${g.start.box.join('x')}`.padEnd(24), `T ${g.end.T}`, `P ${g.end.P} atm (${g.end.ofIdeal} ideal ${g.start.ideal})`.padEnd(38),
    `P2 ${h[0].toFixed(1)}+-${h[1].toFixed(1)}`.padEnd(16), `T2 ${tm.toFixed(1)}`, `hb ${g.end.hbLo}..${g.end.hbHi}`, `parts ${lo}..${hi}`, `big ${Math.min(...big)}..${Math.max(...big)}%`, `now ${Math.min(...now)}..${Math.max(...now)}%`, `groups ${Math.min(...grp)}..${Math.max(...grp)}`].join(' | '));
}
