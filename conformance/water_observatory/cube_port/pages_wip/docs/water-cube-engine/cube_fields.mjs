// Scratch (not for the repository): what the page draws, filled from the engine's cells.
// The page's raymarcher reads two fields of 64 x 64 x 64 voxels over the cube, x fastest, then y, then z (z is up):
//   phase  r liquid by volume, g ice by volume, b the ice's damage (here: the liquid mixed into icy cells), a temperature in K
//   air    r vapour haze (drawn where it passes 0.30), g a cloud of drops, b a cloud of ice crystals, a vapour inside liquid
// A cell at the water's surface is drawn with its dense part lying in its lower share, so the surface sits where the
// cell's fill puts it and not at a cell boundary.
// A partly frozen cell says how much ice it holds, not where the ice is. Where such a cell stands alone between a
// neighbour that is all ice and one that is all liquid, it holds the edge of the ice: the picture puts its ice
// against the icy neighbour (cdir below), so that the edge sits inside the cell where the cell's share of ice puts
// it. Where partly frozen cells lie side by side (slush), the picture leaves the ice spread, as the engine holds it.
// The page's zoom reads the same choice (walk_worker_tail.js hands it on).
export const NF = 64;
// a cell is partly frozen between these two shares of ice; under the first it is all liquid, over the second all ice
export const MUSH_LO = 0.001, MUSH_HI = 0.999;
const EMPTY = 0, UNDER = 1, FULL = 2;

export function makeFields(nx, ny, nz) {
  const NC = nx * ny * nz, NP = nx * ny * NF;
  const B = { nx, ny, nz, phase: new Float32Array(NF * NF * NF * 4), air: new Float32Array(NF * NF * NF * 4),
    cd: new Float32Array(NC), clf: new Float32Array(NC), cdir: new Int8Array(NC), clay: new Uint8Array(NC), cfilm: new Uint8Array(NC), csa: new Float32Array(NC), chz: new Float32Array(NC), chi: new Float32Array(NC), cbub: new Float32Array(NC),
    pw: new Float32Array(NP), pi: new Float32Array(NP), pd: new Float32Array(NP), pt: new Float32Array(NP), pv: new Float32Array(NP), pc: new Float32Array(NP), pk: new Float32Array(NP), pb: new Float32Array(NP),
    x0: new Int32Array(NF), x1: new Int32Array(NF), xf: new Float32Array(NF), y0: new Int32Array(NF), y1: new Int32Array(NF), yf: new Float32Array(NF) };
  const taps = (n, a0, a1, af) => { for (let q = 0; q < NF; q++) { let u = q / (NF - 1) * n - 0.5; if (u < 0) u = 0; if (u > n - 1) u = n - 1; const f = Math.floor(u); a0[q] = f; a1[q] = Math.min(n - 1, f + 1); af[q] = u - f; } };
  taps(nx, B.x0, B.x1, B.xf); taps(ny, B.y0, B.y1, B.yf);
  return B;
}

// S: the engine's cells { nx, ny, nz, V, g, M, T, FL, FI, FV, PHI, XV, XI, ST, SET, ICE }
export function fill(S, B) { profiles(S, B); return spread(B); }
// the same, written straight into the WebGL2 page's two 512 x 512 pictures (slice z is tile (z mod 8, z div 8))
export function fillAtlas(S, B, phaseAtlas, airAtlas) {
  profiles(S, B);
  const { nx, pw, pi, pd, pt, pv, pc, pk, pb, x0, x1, xf, y0, y1, yf } = B, AT = NF * 8;
  for (let z = 0; z < NF; z++) {
    const tx = (z % 8) * NF, ty = ((z / 8) | 0) * NF;
    for (let y = 0; y < NF; y++) {
      let o = ((ty + y) * AT + tx) * 4; const fy = yf[y], ya = y0[y] * nx, yb = y1[y] * nx;
      for (let x = 0; x < NF; x++, o += 4) {
        const fx = xf[x], w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
        const a = (ya + x0[x]) * NF + z, b = (ya + x1[x]) * NF + z, c = (yb + x0[x]) * NF + z, d = (yb + x1[x]) * NF + z;
        phaseAtlas[o] = w00 * pw[a] + w10 * pw[b] + w01 * pw[c] + w11 * pw[d];
        phaseAtlas[o + 1] = w00 * pi[a] + w10 * pi[b] + w01 * pi[c] + w11 * pi[d];
        phaseAtlas[o + 2] = w00 * pd[a] + w10 * pd[b] + w01 * pd[c] + w11 * pd[d];
        let ts = 0, tw = 0; { const t0 = pt[a], t1 = pt[b], t2 = pt[c], t3 = pt[d]; if (t0 > 0) { ts += w00 * t0; tw += w00; } if (t1 > 0) { ts += w10 * t1; tw += w10; } if (t2 > 0) { ts += w01 * t2; tw += w01; } if (t3 > 0) { ts += w11 * t3; tw += w11; } }
        phaseAtlas[o + 3] = tw > 0 ? ts / tw : 0;
        airAtlas[o] = w00 * pv[a] + w10 * pv[b] + w01 * pv[c] + w11 * pv[d];
        airAtlas[o + 1] = w00 * pc[a] + w10 * pc[b] + w01 * pc[c] + w11 * pc[d];
        airAtlas[o + 2] = w00 * pk[a] + w10 * pk[b] + w01 * pk[c] + w11 * pk[d];
        airAtlas[o + 3] = w00 * pb[a] + w10 * pb[b] + w01 * pb[c] + w11 * pb[d];
      }
    }
  }
}
// each cell's dense share (cd) and whether that dense part lies in the cell's lower share (clay), then each column at
// the page's 64 heights. The page's zoom reads cd and clay too (walk_worker_tail.js, cells).
export function profiles(S, B) {
  const { nx, ny, nz } = B, SZ = nx * ny, { M, T, FL, FI, FV, PHI, XV, XI, ST, SET, ICE } = S, V = S.V, grav = S.g > 0;
  const { cd, clf, cdir, clay, cfilm, csa, chz, chi, cbub } = B, dzm = S.dz || 0;
  // each cell: its dense share, the liquid's part of that, whether the dense part lies in the lower share, and what its vapour space shows
  for (let c = 0; c < SZ * nz; c++) {
    const st = ST[c];
    cfilm[c] = 0;
    if (st === EMPTY) { cd[c] = 0; clf[c] = 1; clay[c] = 0; csa[c] = 0; chz[c] = 0; chi[c] = 0; cbub[c] = 0; continue; }
    const fl = FL[c] < 1 ? FL[c] : 1, fi = FI[c] < 1 ? FI[c] : 1; let d = fl + fi; if (d > 1) d = 1;
    cd[c] = d; clf[c] = d > 0 ? fl / (fl + fi) : 1;
    const k = (c / SZ) | 0, up = c + SZ, dn = c - SZ;
    let lay = 0;
    if (st === UNDER) lay = SET[c] ? 1 : 0;
    else if (grav && FV[c] > 0.02 && d > 0) {
      const above = k === nz - 1 || ST[up] === EMPTY || (FL[up] + FI[up]) < 0.5;
      const below = k === 0 || (ST[dn] === FULL && (FL[dn] + FI[dn]) >= 0.5);
      lay = above && below ? 1 : 0;
    }
    clay[c] = lay;
    // a film on the dry floor thinner than the page's voxels can show (more than a metre of water) is drawn as a thin sheet
    if (lay && st === UNDER && k === 0 && d * dzm > 1) cfilm[c] = 1;
    const rho = M[c] / V, rv = rho * XV[c], rdrop = rho * (1 - XV[c] - XI[c]), rice = rho * XI[c];
    csa[c] = FV[c] > 0 ? Math.min(1, 0.3 * Math.log10(1 + 10 * rv)) : 0;
    let hz = 0, hi = 0;
    if (st === FULL && !lay && FV[c] > 0.5) { const s = Math.min(1, (FV[c] - 0.5) / 0.3); hz = s * Math.min(1, 0.3 * Math.log10(1 + 1000 * rdrop)); hi = s * Math.min(1, 0.3 * Math.log10(1 + 1000 * rice)); }
    if (st === UNDER && !lay && d < 0.22) hz = Math.max(hz, Math.min(0.5, 2.5 * d));         // spray
    chz[c] = hz; chi[c] = hi;
    cbub[c] = st === FULL && !lay && d >= 0.5 ? FV[c] : 0;
  }
  // Where the ice is inside each partly frozen cell (cdir): 0 where it is left spread evenly; else the axis (1 x, 2 y,
  // 3 z), plus where the ice is at the cell's high side and minus where it is at the low side. The ice is given a
  // side where, along one axis, one neighbour is all ice and the other all liquid: against the icy one. Up and down
  // is looked at first, then deep, then across. A cell with a face of the cube (or, upward, the water's surface) on
  // one side: with all ice on its other side its ice joins that ice; with all liquid on its other side its ice is at
  // the face, save at the water's surface, where only ordinary ice (the sheet's phase 2, which floats) is put at the top.
  const wet = (c) => ST[c] !== EMPTY && cd[c] > 0, allIce = (c) => 1 - clf[c] >= MUSH_HI, allLiq = (c) => 1 - clf[c] <= MUSH_LO;
  for (let c = 0; c < SZ * nz; c++) {
    cdir[c] = 0; if (!wet(c)) continue;
    const x = 1 - clf[c]; if (!(x > MUSH_LO && x < MUSH_HI)) continue;
    const i = c % nx, j = ((c / nx) | 0) % ny, k = (c / SZ) | 0;
    let dir = 0;
    for (let ax = 3; ax >= 1 && !dir; ax--) {
      const q = ax === 3 ? k : ax === 2 ? j : i, n = ax === 3 ? nz : ax === 2 ? ny : nx, st = ax === 3 ? SZ : ax === 2 ? nx : 1;
      const lo = q > 0 && wet(c - st) ? c - st : -1, hi = q < n - 1 && wet(c + st) ? c + st : -1;
      if (lo >= 0 && hi >= 0) { if (allIce(hi) && allLiq(lo)) dir = ax; else if (allIce(lo) && allLiq(hi)) dir = -ax; }
      else if (hi < 0 && lo >= 0 && (q === n - 1 || ax === 3)) {           // the cube's high face, or the water's surface
        if (allIce(lo)) dir = -ax; else if (allLiq(lo) && (ax !== 3 || !ICE || ICE[c] === 2)) dir = ax;
      } else if (lo < 0 && hi >= 0 && q === 0) {                           // the cube's low face (the floor, for up and down)
        if (allIce(hi)) dir = ax; else if (allLiq(hi)) dir = -ax;
      }
    }
    cdir[c] = dir;
  }
  // a cell whose ice has a place up the column: no water, all ice, all liquid, or partly frozen with its ice at the top or the bottom
  const placed = (c) => { if (ST[c] === EMPTY) return true; const x = 1 - clf[c]; return x <= MUSH_LO || x >= MUSH_HI || cdir[c] === 3 || cdir[c] === -3; };
  // each column at the page's 64 heights
  const { pw, pi, pd, pt, pv, pc, pk, pb } = B;
  for (let q = 0; q < SZ; q++) for (let z = 0; z < NF; z++) {
    let lo = (z - 0.5) / (NF - 1) * nz, hi = (z + 0.5) / (NF - 1) * nz; if (lo < 0) lo = 0; if (hi > nz) hi = nz; const th = hi - lo;
    let dn = 0, va = 0, cl = 0, ci = 0, bu = 0, lq = 0;
    const k0 = Math.floor(lo), k1 = Math.min(nz - 1, Math.ceil(hi) - 1);
    for (let k = k0; k <= k1; k++) {
      const c = k * SZ + q, a = lo > k ? lo : k, b = hi < k + 1 ? hi : k + 1, ov = b - a; if (!(ov > 0)) continue;
      const d = cd[c]; let od;
      if (clay[c]) { const t = k + d; od = (b < t ? b : t) - a; if (od < 0) od = 0; if (cfilm[c] && od > 0 && od < 0.3 * th) od = Math.min(ov, 0.3 * th); } else od = ov * d;
      dn += od; bu += od * cbub[c];
      // the liquid's part of that dense share, with the cell's ice at the top or the bottom of its dense part where cdir says so
      if (od > 0) {
        const x = 1 - clf[c], dir = cdir[c];
        if (dir === 3 || dir === -3) {
          const top = clay[c] ? d : 1, den = clay[c] ? 1 : d, edge = k + top * (dir === 3 ? 1 - x : x);   // the edge of the ice, up the column
          const la = dir === 3 ? a : (a > edge ? a : edge), lb = dir === 3 ? (b < edge ? b : edge) : (b < k + top ? b : k + top);
          if (lb > la) lq += (lb - la) * den;
        } else lq += od * clf[c];
      }
      const os = ov - od; va += os * csa[c]; cl += os * chz[c]; ci += os * chi[c];
    }
    const o = q * NF + z;
    // The liquid's part of the dense share. Where the two cells whose middles the height lies between both have their
    // ice placed up the column, it is what was added up above: the edge of the ice sits where the cell's share puts
    // it. Otherwise it runs as a straight line between the middles of the cells that hold water.
    let lf = 1; { const zc = z / (NF - 1) * nz - 0.5; let ka = Math.floor(zc), kb = ka + 1; const f = zc - ka; if (ka < 0) ka = 0; if (kb > nz - 1) kb = nz - 1;
      const ea = ST[ka * SZ + q] !== EMPTY, eb = ST[kb * SZ + q] !== EMPTY;
      if (placed(ka * SZ + q) && placed(kb * SZ + q)) lf = dn > 0 ? lq / dn : (ea ? clf[ka * SZ + q] : eb ? clf[kb * SZ + q] : 1);
      else lf = ea && eb ? clf[ka * SZ + q] * (1 - f) + clf[kb * SZ + q] * f : ea ? clf[ka * SZ + q] : eb ? clf[kb * SZ + q] : 1; }
    const dd = dn / th;
    pw[o] = dd * lf; pi[o] = dd * (1 - lf); pd[o] = lf; pv[o] = 0.30 * (va > 0 ? 1 : 0) + 0.35 * va / th; pc[o] = 0.35 * cl / th; pk[o] = 0.35 * ci / th; pb[o] = bu / th;
    let kc = Math.floor(z / (NF - 1) * nz); if (kc > nz - 1) kc = nz - 1; let tt = T[kc * SZ + q];
    if (ST[kc * SZ + q] === EMPTY) { tt = 0; for (let k = kc - 1; k >= 0; k--) if (ST[k * SZ + q] !== EMPTY) { tt = T[k * SZ + q]; break; } }
    pt[o] = tt;
  }
}
function spread(B) {
  // between columns: straight lines
  const { nx, pw, pi, pd, pt, pv, pc, pk, pb, phase, air, x0, x1, xf, y0, y1, yf } = B;
  for (let y = 0; y < NF; y++) for (let x = 0; x < NF; x++) {
    const fx = xf[x], fy = yf[y], w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
    const a = (y0[y] * nx + x0[x]) * NF, b = (y0[y] * nx + x1[x]) * NF, c = (y1[y] * nx + x0[x]) * NF, d = (y1[y] * nx + x1[x]) * NF;
    for (let z = 0; z < NF; z++) {
      const o = ((z * NF + y) * NF + x) * 4;
      phase[o] = w00 * pw[a + z] + w10 * pw[b + z] + w01 * pw[c + z] + w11 * pw[d + z];
      phase[o + 1] = w00 * pi[a + z] + w10 * pi[b + z] + w01 * pi[c + z] + w11 * pi[d + z];
      phase[o + 2] = w00 * pd[a + z] + w10 * pd[b + z] + w01 * pd[c + z] + w11 * pd[d + z];
      // temperature: of the columns that hold water there
      let ts = 0, tw = 0; { const t0 = pt[a + z], t1 = pt[b + z], t2 = pt[c + z], t3 = pt[d + z]; if (t0 > 0) { ts += w00 * t0; tw += w00; } if (t1 > 0) { ts += w10 * t1; tw += w10; } if (t2 > 0) { ts += w01 * t2; tw += w01; } if (t3 > 0) { ts += w11 * t3; tw += w11; } }
      phase[o + 3] = tw > 0 ? ts / tw : 0;
      air[o] = w00 * pv[a + z] + w10 * pv[b + z] + w01 * pv[c + z] + w11 * pv[d + z];
      air[o + 1] = w00 * pc[a + z] + w10 * pc[b + z] + w01 * pc[c + z] + w11 * pc[d + z];
      air[o + 2] = w00 * pk[a + z] + w10 * pk[b + z] + w01 * pk[c + z] + w11 * pk[d + z];
      air[o + 3] = w00 * pb[a + z] + w10 * pb[b + z] + w01 * pb[c + z] + w11 * pb[d + z];
    }
  }
  return B;
}

// The WebGL2 page packs the 64 slices of a field as 8 x 8 tiles of one 512 x 512 picture: slice z is tile (z mod 8, z div 8).
export function toAtlas(field, atlas) {
  const AT = NF * 8;
  for (let z = 0; z < NF; z++) { const tx = (z % 8) * NF, ty = ((z / 8) | 0) * NF;
    for (let y = 0; y < NF; y++) { const src = ((z * NF + y) * NF) * 4; atlas.set(field.subarray(src, src + NF * 4), ((ty + y) * AT + tx) * 4); } }
  return atlas;
}
