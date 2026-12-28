// The law's miss at ice's own places, one table (notes/EIGHT.md, task 2): a kind a line, ice at rest, ice at 240 K
// and the liquid's control.
// usage: node table.mjs [--held | --kept] [--wasm FILE]
//   --held reads the places that briefs/EIGHT.md's choice 8 holds out alone, and --kept the rest alone
//   --wasm reads another module's law at the same places, kernel_s5s.wasm where none is named
// The miss is the solve less the law, times what a middle molecule meets of the kind: kJ/mol a molecule. The push is
// the slope of that sum in ln V, from a place at -2% and at +2% in volume, over the volume a molecule. It is the push
// that the solves add to the law's: a positive one presses the ice together. An error is the scatter over the
// places over the root of their count, and a sum's is its kinds' in quadrature.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as I from '../ice/ice9.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me), K = resolve(here, '..', '..');
const LNV = Math.log(1.02) - Math.log(0.98), sum = (v) => v.reduce((a, x) => a + x, 0.0);
const mean = (v) => sum(v) / v.length;
const sem = (v) => Math.sqrt(sum(v.map((x) => (x - mean(v)) ** 2)) / (v.length * (v.length - 1)));
export const KINDS = [['bond', 'a bond'], ['second', 'a second neighbour'], ['both', 'a triple, both bonds given'],
  ['none', 'a triple, both taken'], ['one', 'a triple, one given, one taken']];
export const SOURCES = [['rest', 'ice at rest'], ['i240', 'ice at 240 K'], ['l300', 'the liquid at 300 K']];
// choice 8: a place's key is the first byte of the SHA-256 of the JSON text of its first line's coordinates, the
// line at -2% where it is a twin's, and it is held out where the byte leaves 0 by 5
export const held = (x) => createHash('sha256').update(JSON.stringify(x)).digest()[0] % 5 === 0;
// The places that stand, { src, kind, held, miss, slope }, kJ/mol a place. A twin counts whether or not its place
// at rest stands, and the law is the module's own reading of each place
export async function placesOf(wasm = null) {
  const { places, meets } = await I.readings(join(here, '..', 'ice')), out = [];
  let own = (p) => p.law;
  if (wasm) {
    const G = await import(join(K, 'grow5s.mjs')), m = G.opened(new WebAssembly.Module(readFileSync(wasm)));
    const all = [...places.values()], two = all.filter((p) => p.x.length === 18), said = new Map();
    const three = all.filter((p) => p.x.length === 27), rows = (v) => v.map((p) => ({ c: p.x }));
    G.pairsBy(m, rows(two)).forEach((e, i) => said.set(two[i].id, I.lawOf(e)));
    G.thirdsBy(m, rows(three)).forEach((e, i) => said.set(three[i].id, I.lawOf(e)));
    own = (p) => said.get(p.id);
  }
  const miss = (p) => (p && p.solve !== null ? p.solve - own(p) : null);
  for (const p of places.values()) {
    if (p.strain) continue;
    const [m, q] = ['m', 'p'].map((s) => places.get(p.id.replace(/:0$/, `:${s}`))), [lo, hi] = [miss(m), miss(q)];
    const twin = lo !== null && hi !== null, flat = miss(p);
    if (flat === null && !twin) continue;
    out.push({ id: p.id, src: p.src, kind: p.kind, held: held(twin ? m.x : p.x), miss: flat, lo, hi,
      slope: twin ? (hi - lo) / LNV : null });
  }
  return { places: out, meets };
}
// the lines of one source: { n, miss, err, m, push, pushErr } a kind, times what a molecule meets, and the sum
export function linesOf(places, meets, src) {
  const met = meets[src], volume = met.volume, lines = KINDS.map(([kind, name]) => {
    const mine = places.filter((p) => p.src === src && p.kind === kind), M = met[kind];
    const e = mine.map((p) => p.miss).filter((x) => x !== null), s = mine.map((p) => p.slope)
      .filter((x) => x !== null);
    const on = volume ? (I.MPA * M) / volume : NaN;
    return { name, meets: M, n: e.length, miss: e.length ? M * mean(e) : NaN, err: e.length > 1 ? M * sem(e) : NaN,
      m: s.length, push: s.length ? on * mean(s) : NaN, pushErr: s.length > 1 ? on * sem(s) : NaN };
  });
  const all = (w, x) => { const v = lines.filter((l) => Number.isFinite(l[x])); return [sum(v.map((l) => l[w])),
    Math.sqrt(sum(v.map((l) => l[x] ** 2))), v.length]; };
  const [miss, err, kinds] = all('miss', 'err'), [push, pushErr, kindsPush] = all('push', 'pushErr');
  return { lines, total: { miss, err, kinds, push, pushErr, kindsPush } };
}
const pm = (x, e, d) => (!Number.isFinite(x) ? 'none' : `${x.toFixed(d)} ± `
  + `${Number.isFinite(e) ? e.toFixed(d) : 'one'}`);
export function told(places, meets, say = console.log) {
  say('| source | kind | a molecule meets | places | the miss, kJ/mol a molecule | strained places '
    + '| its push, MPa |');
  say('|---|---|---|---|---|---|---|');
  for (const [src, name] of SOURCES) {
    const { lines, total: t } = linesOf(places, meets, src);
    for (const l of lines) say(`| ${name} | ${l.name} | ${l.meets.toFixed(2)} | ${l.n} | ${pm(l.miss, l.err, 3)} `
      + `| ${l.m} | ${pm(l.push, l.pushErr, 0)} |`);
    say(`| **${name}** | **the sum**, ${t.kinds} kinds, ${t.kindsPush} in the push | | | `
      + `${pm(t.miss, t.err, 3)} | | `
      + `${t.kindsPush ? pm(t.push, t.pushErr, 0) : 'none'} |`);
  }
}
if (process.argv[1] === me) {
  const a = process.argv.slice(2), at = a.indexOf('--wasm');
  const { places, meets } = await placesOf(at < 0 ? null : resolve(a[at + 1]));
  told(places.filter((p) => (a.includes('--held') ? p.held : a.includes('--kept') ? !p.held : true)), meets);
}
