// protocol.mjs: G-RD12(a) read by a protocol, and the premise that time follows counted lines.
//
// usage (run bar.mjs first; it builds build/control.wasm, build/plant.wasm and their counted copies):
//   node protocol.mjs gate [processes=3] [n=9]  the read, for the control and for P-RD12
//   node protocol.mjs one control|plant [n=9]   one process's read (gate runs this in fresh processes)
//   node protocol.mjs premise [n=9]             nanoseconds per counted line on each path and each class
//   node protocol.mjs legacy [runs=1]           the prototype's read: best of 5 of fd_beat(20), then of rd_hop(300)
//   node protocol.mjs stress control|plant      slow placements found by a scan, and the read from one of them
//
// The read. In each of three fresh processes (each draws its own stack and heap addresses): G-RD12's
// fixture, two pairs taken and dropped (the engine's second tier compiles the hot functions meanwhile),
// then n = 9 pairs. Pair i times fd_beat(20) then rd_hop(300) when i is even, the other order when i is
// odd, both calls below the same placement place(i, 9) (the nine pairs sit 455 bytes apart over one
// 4096-byte period of the stack); its ratio is t(rd_hop) / t(fd_beat). The process's read is the median of
// its nine ratios; the gate's read is the median of the three processes' reads, and GREEN when it is at most
// the bar. The load average before each process and the share of CPU time busy and stolen by the host
// during it (/proc/stat) are printed with each process's read.
import { readFileSync } from 'node:fs';
import { loadavg, cpus } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fixture, BEATS, HOPS_N, SIDE } from './state.mjs';
import { HOPS } from './count.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const counts = JSON.parse(readFileSync(join(HERE, 'counts.json'), 'utf8'));
const BAR = counts.bar;
const load = async (p) => (await WebAssembly.instantiate(readFileSync(p), {})).instance.exports;
const now = () => process.hrtime.bigint();
const ms = (a, b) => Number(b - a) / 1e6;
const median = (xs) => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const stat = () => { const f = readFileSync('/proc/stat', 'utf8').split('\n')[0].trim().split(/\s+/).slice(1).map(Number); return { total: f.reduce((a, b) => a + b, 0), idle: f[3] + f[4], steal: f[7] ?? 0 }; };
const env = () => `load average ${loadavg().map((x) => x.toFixed(2)).join(' ')} on ${cpus().length} cores`;
const span = (a, b) => { const t = b.total - a.total; return `busy ${(100 * (1 - (b.idle - a.idle) / t)).toFixed(1)} %, stolen ${(100 * (b.steal - a.steal) / t).toFixed(2)} % of all cores' time`; };

// one pair; order 0: A then B; order 1: B then A
const pair = (A, B, order) => { let ta, tb; if (order === 0) { let t = now(); A(); ta = ms(t, now()); t = now(); B(); tb = ms(t, now()); } else { let t = now(); B(); tb = ms(t, now()); t = now(); A(); ta = ms(t, now()); } return [ta, tb]; };
// placement: at(k, f) runs f below k pushed arguments, so every frame f makes sits 8k bytes deeper on the
// stack than at k = 0. PERIOD arguments are 4096 bytes. Pair i of n runs at placement place(i, n): the n
// pairs sit at n placements spread evenly over one 4096-byte period (`stress` shows why).
function under(f) { return f(); }
const at = (k, f) => Reflect.apply(under, null, [f, ...new Array(k).fill(0)]);
const PERIOD = 512;
const place = (i, n) => Math.round((i * PERIOD) / n) % PERIOD;
function read(A, B, n, drop = 2, placeOf = (i) => place(i, n)) {
  const first = [];
  for (let i = 0; i < drop; i++) first.push(at(place(2 * i + 1, 2 * n), () => pair(A, B, i % 2)));
  const ta = [], tb = [], r = [];
  for (let i = 0; i < n; i++) { const [a, b] = at(placeOf(i), () => pair(A, B, i % 2)); ta.push(a); tb.push(b); r.push(b / a); }
  if (process.env.PAIRS) console.log(`    pairs: ${first.map(([x, y]) => `(${x.toFixed(1)}/${y.toFixed(1)})`).join(" ")} ${ta.map((x, i) => `${x.toFixed(1)}/${tb[i].toFixed(1)}=${r[i].toFixed(3)}`).join(" ")}`);
  return { first, ta, tb, r, med: median(r), mta: median(ta), mtb: median(tb) };
}

// the counted lines of a call sequence, on the counted copy of the module
async function linesOf(icPath, setup, call) {
  const e = await load(icPath);
  setup(e);
  const keys = Object.keys(e).filter((k) => k.startsWith('__ic_'));
  for (const k of keys) e[k].value = 0n;
  call(e);
  let n = 0n; for (const k of keys) n += e[k].value;
  return Number(n);
}

const mode = process.argv[2] ?? 'gate';
const C = join(HERE, 'build/control.wasm'), P = join(HERE, 'build/plant.wasm');
const Cic = join(HERE, 'build/control.ic.wasm'), Pic = join(HERE, 'build/plant.ic.wasm');

if (mode === 'one') {
  const tag = process.argv[3] ?? 'control', n = +(process.argv[4] ?? 9);
  const e = await load(tag === 'control' ? C : P); fixture(e);
  const l0 = loadavg(), s0 = stat();
  const x = read(() => e.fd_beat(BEATS), () => e.rd_hop(HOPS_N), n);
  const s1 = stat(), t = s1.total - s0.total;
  console.log(JSON.stringify({ tag, n, read: x.med, r: x.r, fd: x.mta, rd: x.mtb, first: x.first, load: l0, busy: 100 * (1 - (s1.idle - s0.idle) / t), stolen: (100 * (s1.steal - s0.steal)) / t }));
}

if (mode === 'gate') {
  const procs = +(process.argv[3] ?? 3), n = +(process.argv[4] ?? 9);
  const { spawnSync } = await import('node:child_process');
  console.log(`G-RD12(a) by the protocol: ${procs} fresh processes; in each, 2 pairs dropped, then ${n} interleaved pairs at ${n} stack placements over 4096 bytes, median of t(rd_hop(${HOPS_N})) / t(fd_beat(${BEATS})); the read is the median over the processes; bar ${BAR.toFixed(4)} on ${cpus().length} cores`);
  for (const tag of ['control', 'plant']) {
    const reads = [];
    for (let k = 0; k < procs; k++) {
      const c = spawnSync(process.execPath, [fileURLToPath(import.meta.url), 'one', tag, String(n)], { encoding: 'utf8' });
      if (c.status !== 0) throw new Error(c.stderr);
      const o = JSON.parse(c.stdout.trim().split('\n').pop());
      reads.push(o.read);
      console.log(`  ${tag === 'control' ? 'control' : 'P-RD12 '} process ${k + 1}: read ${o.read.toFixed(3)}; pairs ${o.r.map((v) => v.toFixed(2)).join(' ')}; median ms fd_beat ${o.fd.toFixed(1)}, rd_hop ${o.rd.toFixed(1)}; load average before ${o.load.map((v) => v.toFixed(2)).join(' ')}; busy ${o.busy.toFixed(1)} %, stolen ${o.stolen.toFixed(2)} % of all cores' time`);
    }
    const m = median(reads);
    console.log(`  ${tag === 'control' ? 'control' : 'P-RD12 '} read ${m.toFixed(3)} -> ${m <= BAR ? 'GREEN' : 'RED'}${tag === 'plant' ? (m > BAR ? ' (plant caught)' : ' (plant missed)') : ''}`);
  }
}

if (mode === 'legacy') {
  const runs = +(process.argv[3] ?? 1);
  const best5 = (fn) => { let b = Infinity; for (let r = 0; r < 5; r++) { const t = now(); fn(); b = Math.min(b, ms(t, now())); } return b; };
  for (let k = 0; k < runs; k++) for (const [tag, path] of [['control', C], ['P-RD12', P]]) {
    const e = await load(path); fixture(e);
    const l0 = env(), s0 = stat();
    const a = best5(() => e.fd_beat(BEATS)), b = best5(() => e.rd_hop(HOPS_N));
    console.log(`  legacy run ${k + 1} ${tag.padEnd(7)} ${(b / a).toFixed(3)} (fd_beat ${a.toFixed(1)} ms, rd_hop ${b.toFixed(1)} ms); before: ${l0}; during: ${span(s0, stat())}`);
  }
}

// stress: one pair (fd_beat(20), rd_hop(300)) at each of 256 placements 16 bytes apart, one 4096-byte period,
// called as the read calls them; where one path runs over 1.3 times its median, two more pairs are timed
// there; where that path stays slow in all three, the read is taken twice from that placement: nine pairs
// all there (one call site, as the prototype's gate), and nine pairs there and at eight more placements
// spread over the period (the protocol).
if (mode === 'stress') {
  const tag = process.argv[3] ?? 'control';
  const e = await load(tag === 'control' ? C : P); fixture(e);
  const fd = () => e.fd_beat(BEATS), rd = () => e.rd_hop(HOPS_N);
  console.log(`stress ${tag}: before: ${env()}`);
  const s0 = stat();
  for (let w = 0; w < 2; w++) at(0, () => pair(fd, rd, w % 2));
  const S = [];
  for (let k = 0; k < PERIOD; k += 2) S.push([k, at(k, () => pair(fd, rd, (k / 2) % 2))]);
  const mf = median(S.map(([, [a]]) => a)), mr = median(S.map(([, [, b]]) => b));
  const cand = [];
  for (const [k, [a, b]] of S) { if (a > 1.3 * mf) cand.push(['fd_beat', 0, mf, k, a]); if (b > 1.3 * mr) cand.push(['rd_hop', 1, mr, k, b]); }
  const kept = [];
  for (const [p, j, m, k, x] of cand) { const y = [at(k, () => pair(fd, rd, 0))[j], at(k, () => pair(fd, rd, 1))[j]]; if (y.every((v) => v > 1.3 * m)) kept.push([p, k, [x, ...y]]); }
  console.log(`  scan: medians fd_beat ${mf.toFixed(1)} ms, rd_hop ${mr.toFixed(1)} ms; calls over 1.3 times their path's median: ${cand.length} of ${2 * S.length}; placements where one path stays slow in three pairs: ${kept.length} of ${S.length}: ${kept.map(([p, k, y]) => `${p} at ${8 * k} bytes (${y.map((v) => v.toFixed(0)).join('/')} ms)`).join(', ') || 'none'}; during: ${span(s0, stat())}`);
  for (const [p, k] of kept.slice(0, 3)) {
    const fixed = read(fd, rd, 9, 0, () => k), spread = read(fd, rd, 9, 0, (i) => (k + place(i, 9)) % PERIOD);
    console.log(`  from ${p}'s slow placement ${8 * k} bytes: nine pairs there read ${fixed.med.toFixed(3)} (${fixed.r.map((v) => v.toFixed(2)).join(' ')}); nine pairs spread read ${spread.med.toFixed(3)} (${spread.r.map((v) => v.toFixed(2)).join(' ')})`);
  }
  console.log(`  after: ${env()}`);
}

if (mode === 'premise') {
  const n = +(process.argv[3] ?? 9);
  const fdCall = (e) => e.fd_beat(BEATS), rdCall = (e) => e.rd_hop(HOPS_N);
  const shifts = (e) => { for (let b = 0; b < BEATS; b++) for (const [a, w] of HOPS) e.rd_shift(0, a, w, 0); };
  const pulses = (e) => { for (let k = 0; k < 120; k++) e.rd_encounter(0, 0); };
  const N = {
    fd: await linesOf(Cic, fixture, fdCall), rd: await linesOf(Cic, fixture, rdCall),
    pfd: await linesOf(Pic, fixture, fdCall), prd: await linesOf(Pic, fixture, rdCall),
    sh: await linesOf(Cic, fixture, shifts), pu: await linesOf(Cic, fixture, pulses),
  };
  if (N.fd !== counts.N_fd || N.rd !== counts.N_rd || N.prd !== counts.N_rdP) throw new Error('the counted copies disagree with counts.json');
  console.log(`premise: nanoseconds per counted line, side ${SIDE}, ${n} interleaved pairs after 2 dropped, medians; lines from the counted copies`);
  console.log(`  lines: fd_beat(20) ${N.fd}, rd_hop(300) ${N.rd}, P-RD12 rd_hop(300) ${N.prd}; 300 bare shifts (20 beats of rd_shift) ${N.sh}, 120 bare pulses (rd_encounter) ${N.pu}`);
  const e = await load(C); fixture(e);
  console.log(`  before: ${env()}`);
  let s0 = stat();
  const c = read(() => fdCall(e), () => rdCall(e), n);
  console.log(`  control: median ns a line: fd_beat ${(1e6 * c.mta / N.fd).toFixed(4)}, rd_hop ${(1e6 * c.mtb / N.rd).toFixed(4)}; read ${c.med.toFixed(4)}; time a counted line on rd_hop's path over fd_beat's, read / R_c = ${(c.med / (N.rd / N.fd)).toFixed(4)}; first two pairs (dropped) ms ${c.first.map(([a, b]) => `${a.toFixed(1)}/${b.toFixed(1)}`).join(', ')}; during: ${span(s0, stat())}`);
  const p = await load(P); fixture(p);
  s0 = stat();
  const q = read(() => fdCall(p), () => rdCall(p), n);
  console.log(`  P-RD12: median ns a line: fd_beat ${(1e6 * q.mta / N.pfd).toFixed(4)}, rd_hop ${(1e6 * q.mtb / N.prd).toFixed(4)}; read ${q.med.toFixed(4)} against ${counts.Rp.toFixed(4)} counted; time a counted line on rd_hop's path over fd_beat's, read / R_p = ${(q.med / (N.prd / N.pfd)).toFixed(4)}; first two pairs (dropped) ms ${q.first.map(([a, b]) => `${a.toFixed(1)}/${b.toFixed(1)}`).join(', ')}; during: ${span(s0, stat())}`);
  const e2 = await load(C); fixture(e2);
  s0 = stat();
  const k = read(() => shifts(e2), () => pulses(e2), n);
  const tsh = k.mta / N.sh, tpu = k.mtb / N.pu;
  console.log(`  classes: a shift line ${(1e6 * tsh).toFixed(4)} ns, a pulse line ${(1e6 * tpu).toFixed(4)} ns; pulse over shift ${(tpu / tsh).toFixed(4)}; 300 shifts ${k.mta.toFixed(1)} ms, 120 pulses ${k.mtb.toFixed(1)} ms; during: ${span(s0, stat())}`);
  // the plant's ratio in time from the two classes: the beat's work is 15 shifts and 6 pulses; P-RD12 adds 30 pulses
  const T300 = k.mta, Tp = k.mtb / 120;
  console.log(`  P-RD12's ratio from the classes' times: (T(300 shifts) + 720 T(pulse)) / (T(300 shifts) + 120 T(pulse)) = ${((T300 + 720 * Tp) / (T300 + 120 * Tp)).toFixed(4)}; from counted lines ${counts.Rp.toFixed(4)}`);
  console.log(`  after: ${env()}`);
}
