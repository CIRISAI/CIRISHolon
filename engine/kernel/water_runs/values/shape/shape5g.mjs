// Line shape (machine 21): where the molecules sit. A walk of walk5g.mjs with its lines as that host writes them,
// and beside them the three counts of neighbours at a distance, between molecules only: oxygen to oxygen, oxygen to
// hydrogen, hydrogen to hydrogen (water_runs/notes/VALUES.md, shape 1 and 2). No file of the tier is changed: this
// host imports the tier's modules, and its walk is walk5g.mjs's walk call for call but the frames it keeps.
// usage: node shape5g.mjs NAME KELVIN PS HOT [walk5g.mjs's flags] [--from ps] [--frame ps] [--windows a:b,c:d]
//          --out DIR
//   The lines go to DIR/NAME.txt, and `node walk5g.mjs read --out DIR` pools them. The counts go to DIR/NAME.g.json.
//   A frame is kept every --frame ps, 0.25, past --from ps, 10. --windows names parts of the walk in its stead, each
//   from a ps to b ps, and the counts of a part go to DIR/NAME.ga-b.json: one walk tells its first part and its
//   last. Under --mode classical a frame holds the molecules'
//   own places. Under --mode spread it holds the two sides' places as the walk lays them at the step that stands,
//   g_side(1, 1) and g_side(-1, 1), and the middles' places beside them.
//   A count of a kind a to b at a distance r: over the frames, each site a of a molecule whose oxygen stands in the
//   middle third of the slab's height counts the sites b of the other molecules in a shell of 0.02 angstrom, to
//   6 angstrom, by the nearest image along x and y. Each neighbour weighs one over the slab's own density of sites b
//   at its height; the sum is divided by the shell's volume and the sites counted from.
//   The liquid's density at a height is the walk's own mean over its frames, in layers of 1 angstrom from the slab's
//   middle height, by a line between two layers' middles. An ice's planes are layers of their own, so an ice's
//   density is one number a frame, that of its cells' rise (grow5u.mjs, crystal).
//   The slab's height and its middle are those of grow5u.mjs's middle: from the twentieth part of the oxygens'
//   heights to the last twentieth, over nine tenths. A molecule's third is told by its middle's oxygen in every set.
//   n is the plain count: the mean number of sites b of other molecules within r of a site a, with no weight.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from '../../../grow5s.mjs';
import * as U from '../../../grow5u.mjs';
import * as S from '../../../scripts5g.mjs';
import { readMaps } from '../../../scripts5u.mjs';
import { countOf } from '../../../walk5g.mjs';

const here = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..'), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const out = resolve(flag('--out', '.')), mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const R = 0.0083144626, MPA = 1660.53906717, HEAVY = 18.015 * 1.66053907, STRAIN = 0.002;
export const BIN = 0.02, REACH = 6.0, BINS = Math.round(REACH / BIN), LAYER = 1.0;
export const KINDS = { OO: [[0], [0]], OH: [[0], [1, 2]], HH: [[1, 2], [1, 2]] };

// ---- the counts of one set of frames ------------------------------------------------------------------------------
// frames: [{ side, r: the set's places, mid: the middles' places, rho: an ice's molecules an angstrom^3 or null }]
export function countsOf(frames, { fault = null } = {}) {
  const n = frames[0].r.length / 9, ice = frames[0].rho !== null;
  // the slab's middle height and its height, by the middles' oxygens
  const slabs = frames.map(({ mid }) => {
    const z = Float64Array.from({ length: n }, (_, i) => mid[(9 * i) + 2]).sort();
    const at = (t) => z[Math.round(t * (n - 1))];
    return { mid: 0.5 * (at(0.95) + at(0.05)), tall: (at(0.95) - at(0.05)) / 0.9 };
  });
  // the liquid's density of oxygens and of hydrogens by layers from the slab's middle, sites an angstrom^3
  const LAYERS = 160, layer = (z) => Math.floor(z / LAYER) + (LAYERS / 2);
  const dens = [new Float64Array(LAYERS), new Float64Array(LAYERS)];
  frames.forEach(({ r, side }, f) => {
    for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) {
      const k = layer(r[(9 * i) + (3 * a) + 2] - slabs[f].mid);
      if (k >= 0 && k < LAYERS) dens[a ? 1 : 0][k] += 1.0 / (frames.length * side * side * LAYER);
    }
  });
  const at = (which, z) => {
    const x = (z / LAYER) + (LAYERS / 2) - 0.5, k = Math.floor(x), t = x - k;
    return ((1 - t) * dens[which][k]) + (t * dens[which][k + 1]);
  };
  const got = {};
  for (const [kind, [from, to]] of Object.entries(KINDS)) {
    const sum = new Float64Array(BINS), plain = new Float64Array(BINS);
    let sites = 0;
    frames.forEach(({ r, mid, side, rho }, f) => {
      const third = fault === 'all' ? Infinity : slabs[f].tall / 6;
      for (let i = 0; i < n; i++) {
        if (Math.abs(mid[(9 * i) + 2] - slabs[f].mid) >= third) continue;
        sites += from.length;
        for (let j = 0; j < n; j++) {
          if (j === i && fault !== 'self') continue;
          const dz0 = r[(9 * j) + 2] - r[(9 * i) + 2];
          if (Math.abs(dz0) > REACH + 4.0) continue;
          for (const a of from) for (const b of to) {
            const [p, q] = [(9 * i) + (3 * a), (9 * j) + (3 * b)];
            let [dx, dy] = [r[q] - r[p], r[q + 1] - r[p + 1]];
            const dz = r[q + 2] - r[p + 2];
            if (fault !== 'image') { dx -= side * Math.round(dx / side); dy -= side * Math.round(dy / side); }
            const d = Math.sqrt((dx * dx) + (dy * dy) + (dz * dz)), k = Math.floor(d / BIN);
            if (k >= BINS || (j === i && a === b)) continue;
            const here = ice ? rho * (b ? 2 : 1) : at(b ? 1 : 0, r[q + 2] - slabs[f].mid);
            sum[k] += 1.0 / here; plain[k] += 1.0;
          }
        }
      }
    });
    let run = 0.0;
    got[kind] = { g: [], n: [] };
    for (let k = 0; k < BINS; k++) {
      const shell = (4.0 * Math.PI * ((((k + 1) * BIN) ** 3) - ((k * BIN) ** 3))) / 3.0;
      run += plain[k] / sites;
      got[kind].g.push(Number((sum[k] / (sites * shell)).toFixed(5)));
      got[kind].n.push(Number(run.toFixed(5)));
    }
    got[kind].sites = sites / frames.length;
  }
  // the density that the counts are divided by, in the middle third: molecules an angstrom^3, as g/cm3
  const inner = ice ? mean(frames.map((f) => f.rho)) : mean(slabs.map((s) => {
    const ks = [];
    for (let z = -s.tall / 6; z < s.tall / 6; z += 0.25) ks.push(at(0, z));
    return mean(ks);
  }));
  return { ...got, frames: frames.length, tall: mean(slabs.map((s) => s.tall)), density: inner * HEAVY };
}

// the molecules' mean of the springs' own counts, and the mean width a kind (walk5g.mjs, springsOf)
function springsOf(m, kelvin) {
  const { X } = m, n = X.m_n(), hbar = X.g_read(S.READ.action);
  const mass = [X.g_read(S.READ.mass), ...S.READ.moments.map((k) => X.g_read(k))], wide = [0, 0, 0, 0];
  let sum = 0.0;
  for (let q = 0; q < n; q++) {
    for (let k = 0; k < 4; k++) {
      const w = X.g_width(q, k);
      wide[k] += w / n;
      sum += (k === 0 ? 3.0 : 1.0) * countOf(w * w, mass[k], kelvin, hbar);
    }
  }
  return { wide, adds: sum / n };
}

// ---- one walk: walk5g.mjs's, and the frames -----------------------------------------------------------------------
function walk(name, kelvin, ps, hot) {
  const file = join(out, `${name}.txt`), ice = argv.includes('--ice'), every = Number(flag('--every', 2.5));
  if (existsSync(file) && readFileSync(file, 'utf8').includes('ended')) return;
  mkdirSync(out, { recursive: true });
  const wasm = flag('--wasm', join(here, 'kernel_s5g.wasm')), mapFile = flag('--map', null);
  const mod = new WebAssembly.Module(readFileSync(wasm)), map = mapFile ? readMaps(resolve(mapFile)) : null;
  const make = () => (map ? U.start(mod, 6, 0, map) : G.start(mod, 7)), m = make(), { X } = m;
  const cells = Math.round(Number(flag('--count', 600)) / 120), width = Number(flag('--side', 21.9));
  const [side, up] = ice ? [width, G.rise(width)] : G.MELT, tau = Number(flag('--tau', 5)) / 1000;
  const mode = flag('--mode', 'spread'), kind = Number(flag('--kind', 1)), given = flag('--widths', 'own');
  const widths = given === 'own' ? 'own' : given.split(',').map(Number), keep = Number(flag('--keep', 200));
  const hold = Number(flag('--hold', 1)), gap = Number(flag('--gap', 20));
  const seed = Number(flag('--seed', 1000 + Number(/_(\d+)$/.exec(name)?.[1] ?? 0)));
  const past = Number(flag('--from', 10)), each = Number(flag('--frame', 0.25));
  const wins = flag('--windows', `${past}:${ps}`).split(',').map((w) => w.split(':').map(Number));
  S.need(['spread', 'classical'].includes(mode), `--mode ${mode}`);
  G.column(m, cells, side, up);
  const bathed = (t, time, { tau: step, m: beat, j }) => {
    S.need(X.o_beat(step, beat, j) === 0, 'o_beat', m);
    X.m_set_bath(1, t, G.TAU); X.k_hold(1);
    S.need(X.k_steps(beat * Math.max(1, Math.round(time / (beat * step)))) === 0, 'k_steps', m);
  };
  if (ice) bathed(kelvin, 0.2 * hot, G.HOT);
  else { bathed(500.0, hot, G.HOT); bathed(Math.min(kelvin, 350.0), 1.0, G.HOT); }
  S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m);
  X.m_set_bath(1, kelvin, G.TAU); X.k_hold(1);
  S.spread(m, { kind, seed, widths, kelvin, keep, hold, every: gap, mode: mode === 'spread' ? 1 : 2 });
  const n = X.m_n(), chunk = Math.max(1, Math.round(0.05 / tau)), step = chunk * tau, base = X.g_base();
  const drawn = () => (X.m_temp() * (2.0 + ((X.m_e_test() - X.m_e_pot()) / X.m_e_kin()))) / 3.0;
  const cpu = () => { const q = process.cpuUsage(); return (q.user + q.system) / 1e6; };
  const twins = new Map();
  const pushOf = (rho) => {
    const e = [-STRAIN, STRAIN].map((s) => {
      if (!twins.has(s)) twins.set(s, G.column(make(), cells, side * (1 + s), up));
      const t = twins.get(s), sides = mode === 'spread' ? [1, -1] : [0];
      return mean(sides.map((sg) => {
        S.need(X.g_side(sg, 1 + s) === n, 'g_side', m);
        t.u8.set(m.u8.subarray(base + S.SIDE, base + S.SIDE + (72 * n)), S.R5);
        return G.passAt(t).X.m_e_pot() / n;
      }));
    });
    return (((2 * R * kelvin) - ((e[1] - e[0]) / (2 * STRAIN))) / (2 * (HEAVY / rho))) * MPA;
  };
  // the places of a side as the walk lays them at the step that stands
  const sideOf = (sg) => {
    S.need(X.g_side(sg, 1.0) === n, 'g_side', m);
    return new Float64Array(m.u8.slice(base + S.SIDE, base + S.SIDE + (72 * n)).buffer);
  };
  const parts = wins.map(() => ({ own: [], plus: [], minus: [], middles: [] })), often = Math.round(each / step);
  const law = map ? `law 6 of ${basename(mapFile)}` : 'law 7';
  writeFileSync(file, `${n} waters, ${law} on ${basename(wasm)}, ${mode}, ${kelvin} K, side ${side}, `
    + `${(1000 * tau).toFixed(1)} fs, ${kind === 1 ? 'coins' : 'three values'}, seed ${seed}, widths `
    + `${widths === 'own' ? `own over ${keep} steps` : widths.join(' ')}, four baths held over ${hold} ps, the gap `
    + `every ${gap} steps${ice ? ', the density by its cells' : ''}\n`);
  for (let q = 1; q <= Math.round(ps / every); q++) {
    const at = [], push = [], from = S.marks(m), [looks, sum] = [X.g_read(S.READ.looks), X.g_read(S.READ.gap)];
    for (let i = 1; i <= Math.round(every / step); i++) {
      S.need(X.k_steps(chunk) === 0, 'k_steps', m);
      const f = G.frameOf(m), rho = ice ? G.crystal(f, cells) : G.middle(f);
      at.push([rho, X.m_e_pot() / n, X.m_temp(), drawn()]);
      if (ice && i % 5 === 0) push.push(pushOf(rho));
      const now = ((q - 1) * every) + (i * step), inside = wins.map(([a, b]) => now > a + 1e-9 && now <= b + 1e-9);
      if (i % often === 0 && inside.some(Boolean)) {
        const one = { side: f.side, mid: f.r, rho: ice ? 120 / (f.side * f.side * G.cellOf(f, cells)) : null };
        const [plus, minus] = mode === 'classical' ? [null, null] : [sideOf(1), sideOf(-1)];
        parts.forEach((kept, w) => {
          if (!inside[w]) return;
          if (mode === 'classical') { kept.own.push({ ...one, r: f.r }); return; }
          kept.plus.push({ ...one, r: plus }); kept.minus.push({ ...one, r: minus });
          kept.middles.push({ ...one, r: f.r });
        });
      }
    }
    const [rho, e, t, own] = at[0].map((_, c) => mean(at.map((x) => x[c]))), heats = S.heats(m, from);
    const seen = X.g_read(S.READ.looks) - looks, apart = seen ? (X.g_read(S.READ.gap) - sum) / (seen * n) : NaN;
    const { wide, adds } = springsOf(m, kelvin);
    appendFileSync(file, `${(q * every).toFixed(1).padStart(6)} ps  ${rho.toFixed(4)} g/cm3  ${e.toFixed(3)} kJ/mol  `
      + `${t.toFixed(1)} K  places at ${own.toFixed(1)} K  heats ${heats.map((x) => x.toFixed(1)).join(' ')} K  `
      + `gap ${apart.toFixed(4)} kJ/mol  widths ${wide.map((x) => x.toFixed(4)).join(' ')}  springs `
      + `${adds.toFixed(4)} kJ/mol  ${push.length ? `push ${mean(push).toFixed(0)} MPa  ` : ''}`
      + `${cpu().toFixed(0)} s\n`);
  }
  // the counts: the two sides are two sets of frames of one count
  parts.forEach((kept, w) => {
    const sets = mode === 'classical' ? { own: countsOf(kept.own) }
      : { sides: countsOf([...kept.plus, ...kept.minus]), middles: countsOf(kept.middles) };
    const tag = argv.includes('--windows') ? `${wins[w][0]}-${wins[w][1]}` : '';
    writeFileSync(join(out, `${name}.g${tag}.json`), `${JSON.stringify({ name, mode, kelvin, ice, side, kind, seed,
      from: wins[w][0], to: wins[w][1], frame: each, bin: BIN, sets })}\n`);
  });
  appendFileSync(file, 'ended\n');
}
const me = fileURLToPath(import.meta.url);
if (process.argv[1] === me) {
  if (argv.length >= 4) walk(argv[0], ...argv.slice(1, 4).map(Number));
  else { console.log('usage: node shape5g.mjs NAME KELVIN PS HOT [flags] --out DIR'); process.exit(1); }
}
