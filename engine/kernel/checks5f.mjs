// The scenes' tests (engine/kernel/briefs/FLOW.md, part 5, F4 to F10): what each scene must show, read from the
// flow's arrays at its records. A snapshot S is { label, time, ticks, pamb, V, acc, counts }: V a view for
// scenes5f.mjs with XL, PX, PY, PZ added; acc the 33 accounts by name, BigInt; counts [ticks, off, guards, isoFail, bad].
// A series is [time, x] after every tick of a wave scene. Each check returns [name, ok, what was read].
import { shares, layers, xCentre, weightLaw, sloshPeriod, periods } from './scenes5f.mjs';
import { ATM, G0 } from './scripts5f.mjs';
const at = (snaps, label) => { const s = snaps.find((x) => x.label === label); if (!s) throw new Error('no record ' + label); return s; };
const pc = (x) => (100 * x).toFixed(2) + '%';
const maxAbs = (A) => { let m = 0; for (const x of A) { const a = Math.abs(Number(x)); if (a > m) m = a; } return m; };
const wet = (V) => layers(V).filter((l) => l.wet);
const mass = (V) => { let m = 0n; for (const x of V.M) m += BigInt(x); return m; };
const rising = (a) => a.every((x, i) => i === 0 || x > a[i - 1]), falling = (a) => a.every((x, i) => i === 0 || x < a[i - 1]);
// nothing leaves, and what thin composites give up when they are emptied is under a millionth of the water
const kept = (S) => { const e = Number(S.acc.lostM) / Number(mass(S.V)); return ['all the water kept', S.acc.outM === 0n && Math.abs(e) <= 1e-6, `out ${S.acc.outM}, emptied ${e.toExponential(1)} of the water`]; };
const clean = (S) => ['a clean run', S.counts[1] === 0 && S.counts[3] === 0 && S.counts[4] === 0, `off ${S.counts[1]}, failed isobar reads ${S.counts[3]}, refused amounts ${S.counts[4]}`];
const onlyIce = (snaps, p) => { const seen = new Set(); for (const S of snaps) for (const k of Object.keys(shares(S.V).iceBy)) seen.add(+k); return [`the only ice is phase ${p}`, [...seen].every((k) => k === p) && seen.has(p), `phases ${[...seen].join(', ') || 'none'}`]; };
// top down: every wet layer above one that holds ice is ice; bottom up: every wet layer under one with no ice has none
const topDown = (V) => { const L = wet(V); return L.every((l, i) => !(l.ice > 1e-4) || L.slice(i + 1).every((u) => u.ice >= 0.99)); };
const fromBelow = (V) => { const L = wet(V); return L.every((l, i) => l.ice > 1e-4 || L.slice(0, i).every((u) => !(u.ice > 1e-4))); };
const wave = (n) => (snaps, series, env) => {
  const L = n * env.dx, H = 0.5 * n * env.dz, T0 = sloshPeriod(L, H, G0), bar = 0.5 * (Math.PI / n) ** 2;
  const p = periods(series, 8.0), mean = p.reduce((a, b) => a + b, 0) / p.length;
  const swing = (w) => { let a = 0; for (const [t, x] of series) if (t >= w && t < w + T0 && Math.abs(x) > a) a = Math.abs(x); return a; };
  const a1 = swing(8.0), a6 = swing(8.0 + 5 * T0), want = 0.5 / G0 * L * L / (12 * H) * (96 / Math.PI ** 4) * Math.sqrt(2 * (1 - Math.cos(2 * Math.PI * 8.0 / T0)));
  const S = snaps[snaps.length - 1], s = shares(S.V);
  return [
    ['five periods or more', p.length >= 5, `${p.length}`],
    ['the mean period is the wave theory\'s', Math.abs(mean / T0 - 1) <= bar, `${mean.toFixed(3)} s against ${T0.toFixed(3)} s: ${pc(mean / T0 - 1)}, bar ${pc(bar)}`],
    ['every period is the mean', p.every((x) => Math.abs(x / mean - 1) <= bar), `${Math.min(...p).toFixed(3)} s to ${Math.max(...p).toFixed(3)} s`],
    ['the first swing is the push\'s', Math.abs(a1 / want - 1) <= bar, `${a1.toFixed(3)} m against ${want.toFixed(3)} m: ${pc(a1 / want - 1)}`],
    ['the sixth swing is half the first or more', a6 >= 0.5 * a1, `${(a6 / a1).toFixed(3)}`],
    ['the water stays water at 300 K', s.ice === 0 && s.steam === 0 && Math.abs(s.tLow - 300) <= 1 && Math.abs(s.tHigh - 300) <= 1, `${s.tLow.toFixed(3)} K to ${s.tHigh.toFixed(3)} K`],
    kept(S), clean(S)];
};
export const CHECKS = {
  rest9: (snaps, series, env) => {
    const S = at(snaps, 'ticks 2000'), V = S.V, s = shares(V), w = weightLaw(V, S.pamb, G0);
    return [
      ['no level face holds momentum', maxAbs(V.PX) === 0 && maxAbs(V.PY) === 0, `${maxAbs(V.PX)}, ${maxAbs(V.PY)} units`],
      ['no z face holds more than 2 units', maxAbs(V.PZ) <= 2, `${maxAbs(V.PZ)} units`],
      ['a full composite\'s pressure is the weight above it', w <= 1e-10, w.toExponential(2)],
      ['the pool is at 300 K', Math.abs(s.tLow - 300) <= 1e-6 && Math.abs(s.tHigh - 300) <= 1e-6, `${(s.tLow - 300).toExponential(2)} K, ${(s.tHigh - 300).toExponential(2)} K`],
      kept(S), clean(S)];
  },
  wave9: wave(9), wave15: wave(15),
  freeze9: (snaps) => {
    const f = [30, 60, 90, 120].map((t) => at(snaps, 'until ' + t)), m = [150, 180, 210].map((t) => at(snaps, 'until ' + t));
    const fs = f.map((S) => shares(S.V)), ms = m.map((S) => shares(S.V)), last = m[2];
    return [
      ['the ice grows under the cold top', rising(fs.map((s) => s.ice)), fs.map((s) => pc(s.ice)).join(', ')],
      ['from the top down', f.slice(0, 3).every((S) => topDown(S.V)) && wet(f[0].V)[0].ice === 0, f.slice(0, 3).map((S) => wet(S.V).map((l) => (100 * l.ice).toFixed(0)).join('/')).join('  ')],
      ['all ice at 120 s', fs[3].ice >= 0.999, pc(fs[3].ice)],
      ['no colder than the face, no warmer than melting', fs[3].tLow >= 213.0 && fs[3].tHigh <= 273.16, `${fs[3].tLow.toFixed(2)} K to ${fs[3].tHigh.toFixed(2)} K`],
      ['the ice melts over the hot floor', falling([fs[3].ice, ...ms.map((s) => s.ice)]), ms.map((s) => pc(s.ice)).join(', ')],
      ['from below', m.slice(0, 2).every((S) => fromBelow(S.V)), m.slice(0, 2).map((S) => wet(S.V).map((l) => (100 * l.ice).toFixed(0)).join('/')).join('  ')],
      ['none at 210 s', ms[2].ice === 0, pc(ms[2].ice)],
      onlyIce(snaps.filter((S) => S.label.startsWith('until')), 2),
      ['no steam', [...fs, ...ms].every((s) => s.steam === 0), [...fs, ...ms].map((s) => s.steam.toExponential(1)).join(' ')],
      kept(last), clean(last)];
  },
  boil9: (snaps) => {
    const r = [90, 120, 150].map((t) => at(snaps, 'until ' + t)), rs = r.map((S) => shares(S.V)), last = r[2];
    const up = r.map((S) => layers(S.V).filter((l) => l.k >= 5 && l.steam > 1e-4).length);
    const lid = Number(last.acc.lidM) / Number(mass(last.V));
    return [
      ['steam forms and grows', rs[0].steam >= 0.001 && rising(rs.map((s) => s.steam)), rs.map((s) => pc(s.steam)).join(', ')],
      ['it stands above where the pool stood', up.every((x) => x >= 1), `layers with steam from the sixth up: ${up.join(', ')}`],
      ['the lid returns between 1% and 10% of the water', lid >= 0.01 && lid <= 0.10, pc(lid)],
      ['no ice', rs.every((s) => s.ice === 0), ''],
      ['no composite is warmer than the floor', rs.every((s) => s.tHigh <= 640.0), rs.map((s) => s.tHigh.toFixed(1)).join(', ')],
      kept(last), clean(last)];
  },
  triple9: (snaps) => {
    const a = at(snaps, 'until 90'), b = at(snaps, 'until 150'), La = layers(a.V), sb = shares(b.V); const V = b.V; let ice = 0, steam = 0, liq = 0, far = 0;
    for (let c = 0; c < V.ST.length; c++) { if (V.ST[c] === 0) continue; if (V.XI[c] > 0) ice++; if (V.XV[c] > 0.5) steam++; if (V.XI[c] === 0 && V.XV[c] === 0) liq++; const d = Math.abs(V.T[c] - 273.16); if (d > far) far = d; }
    return [
      ['the medium stands at 0.006 atmospheres', a.pamb === 0.006 * ATM && b.pamb === 0.006 * ATM, `${b.pamb} Pa`],
      ['at 90 s a layer holds ice in steam over a liquid pool', La.some((l) => l.wet && l.ice >= 0.2 && l.steam >= 0.5) && La.slice(0, 5).every((l) => l.wet && !(l.ice > 1e-4) && !(l.steam > 1e-4)), La.filter((l) => l.wet).map((l) => `${(100 * l.ice).toFixed(0)}i${(100 * l.steam).toFixed(0)}v`).join(' ')],
      ['at 150 s ice, water and steam are all in the box', ice > 0 && steam > 0 && liq > 0, `composites with ice ${ice}, mostly steam ${steam}, liquid alone ${liq}`],
      ['every composite within 0.2 K of 273.16 K', far <= 0.2, `${far.toFixed(3)} K`],
      kept(b), clean(b)];
  },
  ice6_9: (snaps) => {
    const r = [60, 90, 120, 150, 180, 210].map((t) => at(snaps, 'until ' + t)), rs = r.map((S) => shares(S.V)), last = r[5], s = rs[5];
    return [
      ['the medium stands at 12,000 atmospheres', last.pamb === 12000.0 * ATM, `${last.pamb} Pa`],
      ['the ice grows', rising(rs.map((x) => x.ice)), rs.map((x) => pc(x.ice)).join(', ')],
      ['all ice at 210 s', s.ice >= 0.999, pc(s.ice)],
      onlyIce(r, 4),
      ['within 1 K of the faces', Math.abs(s.tLow - 310) <= 1 && Math.abs(s.tHigh - 310) <= 1, `${s.tLow.toFixed(2)} K to ${s.tHigh.toFixed(2)} K`],
      kept(last), clean(last)];
  },
  ice7_9: (snaps) => {
    const r = [30, 60, 150].map((t) => at(snaps, 'until ' + t)), rs = r.map((S) => shares(S.V)), last = r[2], s = rs[2];
    return [
      ['the medium stands at 50,000 atmospheres', last.pamb === 50000.0 * ATM, `${last.pamb} Pa`],
      ['nine tenths ice at 60 s, all at 150 s', rs[1].ice >= 0.9 && s.ice >= 0.999, `${pc(rs[1].ice)}, ${pc(s.ice)}`],
      onlyIce(r.slice(1), 5),
      ['within 0.05 K of the faces', Math.abs(s.tLow - 450) <= 0.05 && Math.abs(s.tHigh - 450) <= 0.05, `${s.tLow.toFixed(3)} K to ${s.tHigh.toFixed(3)} K`],
      kept(last), clean(last)];
  },
  sc9: (snaps) => {
    const a = at(snaps, 'until 60'), b = at(snaps, 'until 90'), c = at(snaps, 'until 150'), sa = shares(a.V), sc = shares(c.V); const V = c.V; let one = 0, dl = Infinity, dh = 0;
    for (let q = 0; q < V.ST.length; q++) { if (V.XL[q] >= 1 - 1e-9) one++; const d = Number(V.M[q]) * 2 ** -40; if (d < dl) dl = d; if (d > dh) dh = d; }
    return [
      ['the medium stands at 260 atmospheres', c.pamb === 260.0 * ATM, `${c.pamb} Pa`],
      ['at 60 s steam stands over the liquid', sa.steam > 0, pc(sa.steam)],
      ['from 90 s the fluid fills every composite', shares(b.V).cells[2] === V.ST.length && sc.cells[2] === V.ST.length, `${shares(b.V).cells.join('/')}, ${sc.cells.join('/')}`],
      ['one phase in every composite', one === V.ST.length, `${one} of ${V.ST.length}`],
      ['within 5 K of the faces', Math.abs(sc.tLow - 665) <= 5 && Math.abs(sc.tHigh - 665) <= 5, `${sc.tLow.toFixed(2)} K to ${sc.tHigh.toFixed(2)} K; ${dl.toFixed(1)} to ${dh.toFixed(1)} kg/m3`],
      clean(c)];
  },
  pump: (snaps) => {
    const r = [12, 24, 36, 40].map((t) => at(snaps, 'until ' + t)), rs = r.map((S) => shares(S.V)), S36 = r[2], last = r[3];
    const lost = (S) => Number(S.acc.outM) / (Number(S.acc.outM) + Number(mass(S.V)));
    // the heat balance: what freezing and cooling a kilogram gives, over what a kilogram of vapour takes away
    const q = 4186 * (300 - 273.15) + 333.6e3 + 2100 * (273.15 - rs[2].tHigh), Lv = 2501e3 - 4186 * (300 - 273.15), want = q / (q + Lv), x36 = lost(S36);
    const faces = [0, 1, 2, 3, 4, 5].every((i) => last.acc['face' + i] === 0n);
    return [
      ['the medium stands at 300 Pa', last.pamb === 300.0, `${last.pamb} Pa`],
      ['the ice grows', rising(rs.slice(0, 3).map((x) => x.ice)), rs.map((x) => pc(x.ice)).join(', ')],
      ['all ice at 36 s, under the melting point', rs[2].ice >= 0.999 && rs[2].tHigh < 273.15, `${pc(rs[2].ice)}, ${rs[2].tLow.toFixed(2)} K to ${rs[2].tHigh.toFixed(2)} K`],
      ['no heat through any face: the vapour took it', faces && last.acc.outE > 0n && last.acc.lid === 0n, `faces ${faces ? 0 : 'not 0'}`],
      ['the water lost is the heat balance\'s', Math.abs(x36 / want - 1) <= 0.1, `${pc(x36)} at 36 s against ${pc(want)}; ${pc(lost(last))} at 40 s`],
      clean(last)];
  },
};
