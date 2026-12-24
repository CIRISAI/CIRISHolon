// The flow's calls as brief 4 states them (engine/kernel/briefs/FLOW.md, part 4), on the whole-number reference flow5.mjs.
// The referee and the hand-written kernel are written from the brief; this file is the brief's calls run in JavaScript.
import { Flow5, EMPTY, SHARED, FULL } from './flow5.mjs';
const fin = (x) => x - x === 0, whole = (x) => Number.isInteger(x);
export const ACCOUNTS = ['outM', 'lostM', 'lidM', 'flow', 'ext', 'vdp', 'guard', 'face0', 'face1', 'face2', 'face3', 'face4', 'face5', 'lid', 'outE', 'lostE', 'dampE',
  'pw0', 'pw1', 'pw2', 'pw3', 'pw4', 'pw5', 'aw0', 'aw1', 'aw2', 'gp0', 'gp1', 'gp2', 'tp0', 'tp1', 'tp2', 'dp'];
export class FlowModel {
  constructor(ph, booted = true) { this.ph = ph; this.booted = booted; this.F = null; this.refusals = 0; this.why = 0; }
  refuse(code) { this.refusals++; this.why = code; return -2; }
  f_begin(nx, ny, nz, dx, dy, dz, pamb, g) {
    if (!this.booted) return this.refuse(1);
    for (const n of [nx, ny, nz]) if (!(whole(n) && n >= 1 && n <= 27)) return this.refuse(3);
    if (!(fin(dx) && dx > 0 && fin(dy) && dy > 0 && fin(dz) && dz > 0 && fin(pamb) && pamb > 0 && fin(g) && g >= 0)) return this.refuse(2);
    this.F = new Flow5(this.ph, nx, ny, nz, dx, dy, dz, { pamb, g, lid: 1 }); return 0;
  }
  f_guard(hot, cold) { const F = this.F; if (!F) return this.refuse(4); if (!(fin(hot) && hot >= 0 && fin(cold) && cold >= 0)) return this.refuse(2); F.guardHot = hot; F.guardCold = cold; return 0; }
  f_lid(mode) { const F = this.F; if (!F) return this.refuse(4); if (!(mode === 0 || mode === 1 || mode === 2)) return this.refuse(3); F.lid = mode; return 0; }
  f_heat(rate) { const F = this.F; if (!F) return this.refuse(4); if (!(fin(rate) && rate >= 0)) return this.refuse(2); F.heatRate = rate; return 0; }
  f_face(s, kind, T) { const F = this.F; if (!F) return this.refuse(4); if (!(whole(s) && s >= 0 && s <= 5 && (kind === 0 || kind === 1))) return this.refuse(3); if (kind === 1 && !(fin(T) && T > 0)) return this.refuse(2);
    F.faceKind[s] = kind; F.faceT[s] = kind ? T : 0; return 0; }
  f_push(gx, gy) { const F = this.F; if (!F) return this.refuse(4); if (!(fin(gx) && fin(gy))) return this.refuse(2); F.gx = gx; F.gy = gy; return 0; }
  f_pull(g) { const F = this.F; if (!F) return this.refuse(4); if (!(fin(g) && g >= 0)) return this.refuse(2); F.setG(g); return 0; }
  f_medium(p) { const F = this.F; if (!F) return this.refuse(4); if (!(fin(p) && p > 0)) return this.refuse(2); F.setPamb(p); return 0; }
  f_pool(T, h) { const F = this.F; if (!F) return this.refuse(4); if (!(fin(T) && T > 0 && fin(h))) return this.refuse(2);
    try { F.pool(T, h); } catch (e) { return this.refuse(5); } return 0; }
  f_settle(steps, speed) { const F = this.F; if (!F) return this.refuse(4); if (!(whole(steps) && steps >= 0)) return this.refuse(3); if (!(fin(speed) && speed > 0)) return this.refuse(2);
    const t = F.time, n = F.ticks; F.settle(F.cfl / (speed * F.kk), steps); F.time = t; F.ticks = n; return 0; }
  f_tick(dt) { const F = this.F; if (!F) return this.refuse(4); if (!(fin(dt) && dt > 0)) return this.refuse(2); F.step(dt); return 0; }
  f_ticks(n) { const F = this.F; if (!F) return this.refuse(4); if (!(whole(n) && n >= 0)) return this.refuse(3); for (let i = 0; i < n; i++) F.step(F.dtNow()); return n; }
  f_dt() { return this.F ? this.F.dtNow() : 0; }
  f_time() { return this.F ? this.F.time : 0; }
  f_count(i) { const F = this.F; if (!F) return 0n; return BigInt([F.ticks, F.off, F.guards, F.isoFail, F.bad | 0][i] ?? 0); }
  f_acc(i) { const F = this.F; if (!F) return 0n; const a = F.acc, l = [a.outM, a.lostM, a.lidM, a.flow, a.ext, a.vdp, a.guard, ...a.face, a.lid, a.outE, a.lostE, a.dampE, ...a.pw, ...a.aw, ...a.gp, ...a.tp, a.dp]; return l[i] ? l[i].v : 0n; }
  f_book(i) { const F = this.F; if (!F) return 0n; const b = F.books(); return [b.mass, b.energy, b.px, b.py, b.pz][i] ?? 0n; }
  f_digest() { return this.F ? this.F.digest() : 0n; }
  f_refusals() { return this.refusals; }
  f_why() { return this.why; }
}
