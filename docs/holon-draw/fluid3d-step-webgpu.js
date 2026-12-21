// docs/holon-draw/fluid3d-step-webgpu.js: the water cube's step today, a 64³ multi-phase Navier-Stokes
// solver, the WGSL port of fluid3d.js's passes. It is the replaceable part of the WebGPU cube:
// fluid3d-webgpu.js takes any step of the same shape, and its header says what a step provides.
//
//   const step = await createNavierStokesStep(device, fields);   // fields: cube-fields-webgpu.js
//   step.reset(300);  step.advance(dt, params);  step.time        // and seedIce, addSlosh
//
// THE SAME AS fluid3d.js, ON PURPOSE: the fields and their channels (the drawn phase and air, and its
// own vel: u, v, w and density; press: pressure; div: divergence, which it adds to the store); the
// passes and their order in a step (velocity with its forces, divergence, 24 Jacobi sweeps that start
// from the last step's pressure, projection, phase, air); every constant; every boundary condition (no
// flow through the six glass walls, zero volume flux across them, fetches clamped to the edge voxel,
// sample points clamped to [0.5, 62.5]); the dt clamp [0.002, 0.055]; the gravity R^T g with the slosh
// and its decay; the start state of reset() and the crystal of seedIce(). Each WGSL pass below is a
// line-for-line port of the GLSL fragment shader of the same name in fluid3d.js, in f32, with the same
// order of operations.
//
// WHAT WEBGPU CHANGES: the passes are compute dispatches (workgroups of 4 × 4 × 4, one invocation a
// voxel) over the 3D textures of cube-fields-webgpu.js, where fluid3d.js draws fragment passes over an
// atlas of 8 × 8 slices. A step is one compute pass of 29 dispatches and one submit; a dispatch sees
// the writes of the one before it. advance()'s third argument { timestampWrites } goes to that compute
// pass, to time a step on the GPU.

import { N, FIELD_FORMAT, WGSL_SAMPLING, checkShaderModule } from './cube-fields-webgpu.js';

const WG = 4;
const GROUPS = N / WG;
const SAMPLING = WGSL_SAMPLING;

const COMMON = /* wgsl */ `
const N_F: f32 = 64.0;

struct Sim {
  gravity: vec3f, dt: f32,
  gravG: f32, rhoIce: f32, targetT: f32, boilT: f32,
  meltT: f32, solidOrder: f32, supercrit: f32, subId: f32,
  time: f32, liquidLevel: f32, steam: f32, initTemp: f32,
  seedPos: vec3f, radius: f32,
};
@group(0) @binding(0) var<uniform> U: Sim;
@group(0) @binding(1) var S: sampler;
`;

const ins = (names) => names.map((n, i) => `@group(0) @binding(${2 + i}) var ${n}: texture_3d<f32>;`).join('\n')
  + `\n@group(0) @binding(${2 + names.length}) var OUT: texture_storage_3d<${FIELD_FORMAT}, write>;\n`;

const ENTRY = `@compute @workgroup_size(${WG}, ${WG}, ${WG})\nfn main(@builtin(global_invocation_id) gid: vec3u) {\n  let p = vec3f(gid);\n`;

// 1. The start: water below z = 32 with a gentle swell, air above with a lapse of 10 K
const INIT_PHASE = { inputs: [], body: `
  let swell = 1.4 * sin(p.x * 0.14) * cos(p.y * 0.12);
  let water = clamp(32.0 + swell - p.z, 0.0, 1.0);
  let lapse = max(0.0, (p.z - 32.0) / 32.0) * 10.0;
  let T = U.initTemp - lapse;
  textureStore(OUT, vec3i(gid), vec4f(water, 0.0, 0.0, T));
}` };

const INIT_AIR = { inputs: [], body: `
  let air = step(32.0, p.z);
  let vap = air * 0.08 * exp(-(p.z - 32.0) * 0.12);
  textureStore(OUT, vec3i(gid), vec4f(vap, 0.0, 0.0, 0.0));
}` };

const INIT_ZERO = { inputs: [], body: `
  textureStore(OUT, vec3i(gid), vec4f(0.0));
}` };

// 2. A crystal seed at the surface (or on the floor when the ice is dense)
const SEED_ICE = { inputs: ['uPhase'], body: `
  var ph = fetch3D(uPhase, p);
  let d = length((p - U.seedPos) * vec3f(1.0, 1.0, 2.2));
  if (d < U.radius && ph.x > 0.15) {
    let k = ssGL(U.radius, 0.0, d);
    let freeze = min(ph.x, k * 0.92);
    ph.x -= freeze;
    ph.y += freeze;
    ph.z = 0.0;
  }
  textureStore(OUT, vec3i(gid), ph);
}` };

// 3. Velocity: MacCormack advection, gravity and shake, surface tension (the 0 G sphere),
//    the ice's buoyancy, boiling plumes, moist-air buoyancy, rigid-ice damping, the walls
const VEL_STEP = { inputs: ['uVel', 'uPhase', 'uAir'], pre: `
fn hash31(q: vec3f) -> f32 {
  var p = fract(q * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
fn heavyAt(p: vec3f) -> f32 {
  let v = fetch3D(uPhase, p);
  return v.x + v.y;
}
`, body: `
  let u0 = fetch3D(uVel, p).xyz;

  let pBack = p - U.dt * u0;
  let uHat = sample3D(uVel, pBack).xyz;
  let pFwd = pBack + U.dt * uHat;
  let uErr = sample3D(uVel, pFwd).xyz;
  var uAdv = uHat + 0.5 * (u0 - uErr);

  let uMin = min(u0, uHat);
  let uMax = max(u0, uHat);
  uAdv = clamp(uAdv, uMin - vec3f(0.5), uMax + vec3f(0.5));

  let ph = fetch3D(uPhase, p);
  let air = fetch3D(uAir, p);
  let phiW = ph.x;
  let phiI = ph.y;
  let dmg = ph.z;
  let T = ph.w;
  let vap = air.x;
  let cld = air.y + air.z;
  let phiAir = clamp(1.0 - phiW - phiI, 0.0, 1.0);

  let rho = phiW * 1.0 + phiI * U.rhoIce + phiAir * 0.012;

  let heavy = clamp(phiW + phiI, 0.0, 1.0);
  var force = vec3f(0.0);

  let gravScale = select(1.0, 0.08, U.supercrit > 0.5);
  force += heavy * U.gravity * gravScale;

  if (U.supercrit < 0.5) {
    let cR = heavyAt(p + vec3f(1.0, 0.0, 0.0));
    let cL = heavyAt(p - vec3f(1.0, 0.0, 0.0));
    let cU = heavyAt(p + vec3f(0.0, 1.0, 0.0));
    let cD = heavyAt(p - vec3f(0.0, 1.0, 0.0));
    let cF = heavyAt(p + vec3f(0.0, 0.0, 1.0));
    let cB = heavyAt(p - vec3f(0.0, 0.0, 1.0));
    let gradC = 0.5 * vec3f(cR - cL, cU - cD, cF - cB);
    let lapC = (cR + cL + cU + cD + cF + cB) - 6.0 * heavy;
    let zeroG = 1.0 - smoothstep(0.02, 0.25, U.gravG);
    let sigma = mix(1.4, 9.5, zeroG);
    force += sigma * lapC * gradC;
    if (zeroG > 0.01 && heavy > 0.05) {
      let toCenter = (vec3f(31.5, 31.5, 31.5) - p) / 31.5;
      let r = length(toCenter);
      let pull = zeroG * 14.0 * smoothstep(0.42, 0.95, r);
      force += heavy * toCenter * pull;
    }
  } else {
    let q = p * 0.14 + vec3f(U.time * 0.7, -U.time * 0.5, U.time * 0.6);
    let swirl = vec3f(
      sin(q.y * 2.1 + cos(q.z * 1.7)),
      cos(q.z * 1.9 + sin(q.x * 2.3)),
      sin(q.x * 2.0 + cos(q.y * 1.8)));
    force += swirl * 9.5 + (vec3f(31.5) - p) * 0.06;
  }

  let gMag = length(U.gravity);
  var gDir = vec3f(0.0, 0.0, -1.0);
  if (gMag > 1e-4) { gDir = U.gravity / gMag; }
  if (phiI > 0.01 && U.supercrit < 0.5 && gMag > 0.05) {
    let wAround = 0.25 * (
      fetch3D(uPhase, p + vec3f(1.0, 0.0, 0.0)).x + fetch3D(uPhase, p - vec3f(1.0, 0.0, 0.0)).x +
      fetch3D(uPhase, p + vec3f(0.0, 1.0, 0.0)).x + fetch3D(uPhase, p - vec3f(0.0, 1.0, 0.0)).x
    ) + 0.5 * phiW;
    let buoyScale = (U.rhoIce - 1.0) * 7.5 * clamp(wAround + 0.35, 0.0, 1.0);
    force += phiI * buoyScale * gDir * gMag;
  }

  if (U.supercrit < 0.5 && phiW > 0.25 && T > U.boilT && gMag > 0.05) {
    let superheat = clamp((T - U.boilT) / 55.0, 0.0, 2.5);
    let cell = floor(p * 0.25 + vec3f(0.0, 0.0, -U.time * 1.8));
    let n = hash31(cell);
    let plume = smoothstep(0.62, 0.95, n) * (0.65 + 0.7 * sin(p.x * 0.45 + U.time * 4.0) * cos(p.y * 0.45 - U.time * 3.5));
    let gUp = -gDir;
    force += phiW * gUp * gMag * (1.85 * superheat * (0.35 + plume));
    force.x += phiW * superheat * 4.5 * sin(p.z * 0.35 + p.y * 0.25 + U.time * 5.2);
    force.y += phiW * superheat * 4.5 * cos(p.z * 0.35 - p.x * 0.25 + U.time * 4.7);
  }

  if (phiAir > 0.1 && gMag > 0.05) {
    let gUp = -gDir;
    let tAmb = U.targetT - max(0.0, (p.z - 32.0) / 32.0) * 10.0;
    let dT = clamp((T - tAmb) * 0.04, -1.5, 2.5);
    let boilLift = max(0.0, (T - U.boilT) * 0.035) + vap * 2.4;
    let cloudWeight = cld * 0.65;
    force += phiAir * gUp * gMag * (0.30 * dT + 0.48 * boilLift - cloudWeight);
  }

  var uNew = uAdv + U.dt * force;

  let uLap = (
    fetch3D(uVel, p + vec3f(1.0, 0.0, 0.0)).xyz + fetch3D(uVel, p - vec3f(1.0, 0.0, 0.0)).xyz +
    fetch3D(uVel, p + vec3f(0.0, 1.0, 0.0)).xyz + fetch3D(uVel, p - vec3f(0.0, 1.0, 0.0)).xyz +
    fetch3D(uVel, p + vec3f(0.0, 0.0, 1.0)).xyz + fetch3D(uVel, p - vec3f(0.0, 0.0, 1.0)).xyz
  ) / 6.0;
  let intactIce = phiI * (1.0 - dmg);
  let visc = 0.015 + 0.42 * intactIce;
  uNew = mix(uNew, uLap, clamp(visc, 0.0, 0.55));
  uNew *= 1.0 / (1.0 + U.dt * (0.10 + 0.38 * intactIce));

  if (p.x < 1.0 || p.x > N_F - 2.0) { uNew.x = 0.0; }
  if (p.y < 1.0 || p.y > N_F - 2.0) { uNew.y = 0.0; }
  if (p.z < 1.0 || p.z > N_F - 2.0) { uNew.z = 0.0; }

  uNew = clamp(uNew, vec3f(-38.0), vec3f(38.0));
  textureStore(OUT, vec3i(gid), vec4f(uNew, rho));
}` };

// 4. Divergence of the velocity
const DIV = { inputs: ['uVel'], body: `
  let uR = fetch3D(uVel, p + vec3f(1.0, 0.0, 0.0)).x;
  let uL = fetch3D(uVel, p - vec3f(1.0, 0.0, 0.0)).x;
  let vU = fetch3D(uVel, p + vec3f(0.0, 1.0, 0.0)).y;
  let vD = fetch3D(uVel, p - vec3f(0.0, 1.0, 0.0)).y;
  let wF = fetch3D(uVel, p + vec3f(0.0, 0.0, 1.0)).z;
  let wB = fetch3D(uVel, p - vec3f(0.0, 0.0, 1.0)).z;
  let dv = 0.5 * ((uR - uL) + (vU - vD) + (wF - wB));
  textureStore(OUT, vec3i(gid), vec4f(dv, 0.0, 0.0, 0.0));
}` };

// 5. One Jacobi sweep of Laplacian(p) = div(u)
const JACOBI = { inputs: ['uPress', 'uDiv'], body: `
  let pR = fetch3D(uPress, p + vec3f(1.0, 0.0, 0.0)).x;
  let pL = fetch3D(uPress, p - vec3f(1.0, 0.0, 0.0)).x;
  let pU = fetch3D(uPress, p + vec3f(0.0, 1.0, 0.0)).x;
  let pD = fetch3D(uPress, p - vec3f(0.0, 1.0, 0.0)).x;
  let pF = fetch3D(uPress, p + vec3f(0.0, 0.0, 1.0)).x;
  let pB = fetch3D(uPress, p - vec3f(0.0, 0.0, 1.0)).x;
  let dv = fetch3D(uDiv, p).x;
  let pNew = (pR + pL + pU + pD + pF + pB - dv) / 6.0;
  textureStore(OUT, vec3i(gid), vec4f(pNew, 0.0, 0.0, 0.0));
}` };

// 6. Subtract the pressure gradient; no flow through the walls
const PROJECT = { inputs: ['uVel', 'uPress'], body: `
  let v = fetch3D(uVel, p);
  let pR = fetch3D(uPress, p + vec3f(1.0, 0.0, 0.0)).x;
  let pL = fetch3D(uPress, p - vec3f(1.0, 0.0, 0.0)).x;
  let pU = fetch3D(uPress, p + vec3f(0.0, 1.0, 0.0)).x;
  let pD = fetch3D(uPress, p - vec3f(0.0, 1.0, 0.0)).x;
  let pF = fetch3D(uPress, p + vec3f(0.0, 0.0, 1.0)).x;
  let pB = fetch3D(uPress, p - vec3f(0.0, 0.0, 1.0)).x;
  let gradP = 0.5 * vec3f(pR - pL, pU - pD, pF - pB);
  var uNew = v.xyz - gradP;
  if (p.x < 1.0 || p.x > N_F - 2.0) { uNew.x = 0.0; }
  if (p.y < 1.0 || p.y > N_F - 2.0) { uNew.y = 0.0; }
  if (p.z < 1.0 || p.z > N_F - 2.0) { uNew.z = 0.0; }
  textureStore(OUT, vec3i(gid), vec4f(uNew, v.w));
}` };

// 7. Water and ice: finite-volume fluxes with interface compression, freezing and melting,
//    damage, temperature, boiling and sublimation, rain, and the Rust world's liquid level
const PHASE_STEP = { inputs: ['uVel', 'uPhase', 'uAir'], pre: `
fn faceFlux(pA: vec3f, pB: vec3f, axis: i32, phiA: vec2f, phiB: vec2f, uA: vec3f, uB: vec3f) -> vec2f {
  if (any(pA < vec3f(0.0)) || any(pA > vec3f(N_F - 1.0)) ||
      any(pB < vec3f(0.0)) || any(pB > vec3f(N_F - 1.0))) { return vec2f(0.0); }

  var vel: f32;
  if (axis == 0) { vel = 0.5 * (uA.x + uB.x); }
  else if (axis == 1) { vel = 0.5 * (uA.y + uB.y); }
  else { vel = 0.5 * (uA.z + uB.z); }
  let c = clamp(vel * U.dt, -0.15, 0.15);
  var adv: vec2f;
  if (c >= 0.0) { adv = c * phiA; } else { adv = c * phiB; }

  if (U.supercrit > 0.5) {
    let diff = 0.135 * (phiA - phiB);
    return adv + diff;
  }

  let totA = clamp(phiA.x + phiA.y, 0.0, 1.0);
  let totB = clamp(phiB.x + phiB.y, 0.0, 1.0);
  let roomA = max(0.0, 1.0 - totA);
  let roomB = max(0.0, 1.0 - totB);
  let dTot = totB - totA;
  let kComp = clamp(0.10 * U.dt * 18.0, 0.0, 0.024);
  let compMag = kComp * sign(dTot) * min(totA * roomA + totB * roomB, 0.5);
  var comp: vec2f;
  if (compMag >= 0.0) { comp = compMag * roomB * phiA; } else { comp = compMag * roomA * phiB; }
  return adv + comp;
}
`, body: `
  let u0 = fetch3D(uVel, p).xyz;
  let ph0 = fetch3D(uPhase, p);

  let nR = fetch3D(uPhase, p + vec3f(1.0, 0.0, 0.0)); let uR = fetch3D(uVel, p + vec3f(1.0, 0.0, 0.0)).xyz;
  let nL = fetch3D(uPhase, p - vec3f(1.0, 0.0, 0.0)); let uL = fetch3D(uVel, p - vec3f(1.0, 0.0, 0.0)).xyz;
  let nU = fetch3D(uPhase, p + vec3f(0.0, 1.0, 0.0)); let uU = fetch3D(uVel, p + vec3f(0.0, 1.0, 0.0)).xyz;
  let nD = fetch3D(uPhase, p - vec3f(0.0, 1.0, 0.0)); let uD = fetch3D(uVel, p - vec3f(0.0, 1.0, 0.0)).xyz;
  let nF = fetch3D(uPhase, p + vec3f(0.0, 0.0, 1.0)); let uF = fetch3D(uVel, p + vec3f(0.0, 0.0, 1.0)).xyz;
  let nB = fetch3D(uPhase, p - vec3f(0.0, 0.0, 1.0)); let uB = fetch3D(uVel, p - vec3f(0.0, 0.0, 1.0)).xyz;

  var netFlux = vec2f(0.0);
  netFlux += faceFlux(p, p + vec3f(1.0, 0.0, 0.0), 0, ph0.xy, nR.xy, u0, uR);
  netFlux -= faceFlux(p - vec3f(1.0, 0.0, 0.0), p, 0, nL.xy, ph0.xy, uL, u0);
  netFlux += faceFlux(p, p + vec3f(0.0, 1.0, 0.0), 1, ph0.xy, nU.xy, u0, uU);
  netFlux -= faceFlux(p - vec3f(0.0, 1.0, 0.0), p, 1, nD.xy, ph0.xy, uD, u0);
  netFlux += faceFlux(p, p + vec3f(0.0, 0.0, 1.0), 2, ph0.xy, nF.xy, u0, uF);
  netFlux -= faceFlux(p - vec3f(0.0, 0.0, 1.0), p, 2, nB.xy, ph0.xy, uB, u0);

  let phiNew = clamp(ph0.xy - netFlux, vec2f(0.0), vec2f(1.0));
  var phiW = phiNew.x;
  var phiI = phiNew.y;
  let phiTot = phiW + phiI;
  if (phiTot > 1.0) {
    let inv = 1.0 / phiTot;
    phiW *= inv;
    phiI *= inv;
  }

  let phAdv = sample3D(uPhase, p - U.dt * u0);
  var dmg = clamp(phAdv.z, 0.0, 1.0);
  var T = clamp(phAdv.w, 150.0, 3500.0);

  let n0 = nR; let n1 = nL; let n2 = nU; let n3 = nD; let n4 = nF; let n5 = nB;

  let tLap = (n0.w + n1.w + n2.w + n3.w + n4.w + n5.w) / 6.0 - T;
  let onWall = (p.x < 2.0 || p.x > N_F - 3.0 || p.y < 2.0 || p.y > N_F - 3.0);
  let airFrac = clamp(1.0 - phiW - phiI, 0.0, 1.0);
  let lapseT = U.targetT - airFrac * max(0.0, (p.z - 28.0) / 36.0) * 14.0;
  let thermRate = select(0.32, 0.55, onWall);
  T += U.dt * (thermRate * (lapseT - T) + 2.2 * tLap);

  let strain = length(uR - uL) + length(uU - uD) + length(uF - uB);
  let maxNDmg = max(max(n0.z, n1.z), max(max(n2.z, n3.z), max(n4.z, n5.z)));
  if (phiI > 0.05) {
    let yieldStr = (1.6 + 1.8 * U.solidOrder) * (1.0 - 0.45 * maxNDmg);
    if (strain > yieldStr) {
      dmg = clamp(dmg + U.dt * 0.85 * (strain - yieldStr), 0.0, 1.0);
    } else if (T < U.meltT - 2.0 && strain < 0.4 * yieldStr) {
      dmg = clamp(dmg - U.dt * 0.25, 0.0, 1.0);
    }
  } else {
    dmg = 0.0;
  }

  let maxNIce = max(max(n0.y, n1.y), max(max(n2.y, n3.y), max(n4.y, n5.y)));
  let nearSurface = (airFrac > 0.05) || (1.0 - n4.x - n4.y > 0.15) || (1.0 - n5.x - n5.y > 0.15);
  let nearTP = (U.boilT <= U.meltT + 4.0);

  if (T < U.meltT && phiW > 0.02) {
    let sc = (U.meltT - T) / 28.0;
    var nuc = 0.0;
    if (phiI > 0.02 || maxNIce > 0.12 || sc > 1.25 || (nearTP && sc > 0.05)) { nuc = 1.0; }
    if (nuc > 0.5) {
      let aniso = 0.78 + 0.44 * fract(sin(dot(p.xy, vec2f(12.9898, 78.233))) * 43758.5453);
      var surfBoost = 0.35;
      if (nearSurface) { surfBoost = 2.4; } else if (U.rhoIce > 1.01) { surfBoost = 1.4; }
      let df = min(phiW, U.dt * 0.65 * sc * aniso * surfBoost * (0.35 + maxNIce));
      phiW -= df;
      phiI += df;
      T = min(U.meltT, T + df * 8.0);
    }
  } else if (T > U.meltT && phiI > 0.01) {
    let warm = (T - U.meltT) / 22.0;
    let liqContact = clamp(1.0 - (n0.y + n1.y + n2.y + n3.y + n4.y + n5.y) / 6.0, 0.1, 1.0);
    let edgeBoost = 0.30 + 1.25 * liqContact + 0.9 * dmg + select(0.0, 0.65, onWall);
    let dm = min(phiI, U.dt * 0.55 * warm * edgeBoost);
    phiI -= dm;
    phiW += dm;
    T = max(U.meltT, T - dm * 6.0);
  }

  let isDryIceSubl = (U.subId > 2.5 && U.subId < 3.5 && U.boilT <= U.meltT + 5.0);
  if (U.supercrit < 0.5 && nearSurface) {
    if (isDryIceSubl && phiI > 0.02 && T > U.meltT - 6.0) {
      let subl = min(phiI * 0.25, U.dt * 0.08 * max(0.15, (T - U.meltT + 8.0) / 30.0));
      phiI -= subl;
    } else if (phiW > 0.02 && T > U.boilT) {
      let sh = max(0.15, (T - U.boilT) / 60.0);
      let evap = min(phiW * 0.12, U.dt * 0.032 * sh);
      phiW -= evap;
      if (nearTP) {
        T = max(U.meltT - 3.5, T - evap * 24.0);
        if (T < U.meltT) {
          let ff = min(phiW, evap * 1.45);
          phiW -= ff;
          phiI += ff;
        }
      }
    }
  }

  let airUp = fetch3D(uAir, p + vec3f(0.0, 0.0, 1.0));
  let cldUp = airUp.y + airUp.z;
  if (U.supercrit < 0.5 && cldUp > 0.35 && phiW > 0.15 && phiW < 0.96 && T < U.boilT) {
    let rain = min(0.98 - phiW - phiI, U.dt * 0.035 * (cldUp - 0.30));
    phiW += max(0.0, rain);
  }

  if (p.z + 0.5 > U.liquidLevel * 34.0 && phiW > 0.0) {
    phiW -= phiW * min(1.0, U.dt * 3.0);
    if (phiW < 0.004) { phiW = 0.0; }
  }

  textureStore(OUT, vec3i(gid), vec4f(clamp(phiW, 0.0, 1.0), clamp(phiI, 0.0, 1.0), dmg, clamp(T, 20.0, 3500.0)));
}` };

// 8. Air: vapour, cumulus and cirrus, advected, mixed, condensed and rained out
const AIR_STEP = { inputs: ['uVel', 'uPhase', 'uAir'], body: `
  let u = fetch3D(uVel, p).xyz;

  let air0 = fetch3D(uAir, p);
  let pBack = p - U.dt * u;
  let airHat = sample3D(uAir, pBack);
  let airFwd = sample3D(uAir, pBack + U.dt * sample3D(uVel, pBack).xyz);
  let air = mix(airHat, airHat + 0.5 * (air0 - airFwd), 0.7);

  let ph = fetch3D(uPhase, p);
  let phBelow = fetch3D(uPhase, p - vec3f(0.0, 0.0, 1.0));
  let phiAir = clamp(1.0 - ph.x - ph.y, 0.0, 1.0);
  let T = ph.w;

  var vap = clamp(air.x, 0.0, 3.0) * phiAir;
  var cld = clamp(air.y, 0.0, 2.5) * phiAir;
  var cir = clamp(air.z, 0.0, 2.5) * phiAir;

  let vAvg = (
    fetch3D(uAir, p + vec3f(1.0, 0.0, 0.0)).x + fetch3D(uAir, p - vec3f(1.0, 0.0, 0.0)).x +
    fetch3D(uAir, p + vec3f(0.0, 1.0, 0.0)).x + fetch3D(uAir, p - vec3f(0.0, 1.0, 0.0)).x +
    fetch3D(uAir, p + vec3f(0.0, 0.0, 1.0)).x + fetch3D(uAir, p - vec3f(0.0, 0.0, 1.0)).x
  ) / 6.0;
  vap = mix(vap, vAvg * phiAir, 0.08);
  if (U.steam > 0.3 && phiAir > 0.2) { vap = mix(vap, U.steam, min(1.0, U.dt * 1.5)); }

  if (U.supercrit < 0.5 && phiAir > 0.35 && phBelow.x > 0.25) {
    let tSurf = phBelow.w;
    if (tSurf > U.boilT) {
      let sh = max(0.2, (tSurf - U.boilT) / 40.0);
      vap += U.dt * 1.45 * sh;
    } else if (tSurf > U.meltT + 12.0) {
      vap += U.dt * 0.14 * ((tSurf - U.meltT) / 70.0);
    }
  }

  let qSat = 0.055 * exp(clamp((T - U.meltT) * 0.028, -2.5, 3.0));
  if (U.supercrit < 0.5 && phiAir > 0.2) {
    if (vap > qSat && T < U.boilT) {
      let excess = vap - qSat;
      let cond = min(excess, U.dt * 1.15 * excess);
      vap -= cond;
      if (T < U.meltT) {
        cir += cond;
      } else {
        cld += cond;
      }
    } else {
      var deficit = max(qSat - vap, 0.0);
      if (T >= U.boilT) { deficit = 1.0; }
      let ev = min(cld + cir, U.dt * 0.35 * deficit);
      let tot = max(cld + cir, 1e-5);
      cld -= ev * (cld / tot);
      cir -= ev * (cir / tot);
      vap += ev;
    }
    if (cld > 0.45) {
      let precip = U.dt * 0.18 * (cld - 0.40);
      cld = max(0.0, cld - precip);
    }
  } else if (U.supercrit > 0.5) {
    cld *= 0.92;
    cir *= 0.92;
  }

  textureStore(OUT, vec3i(gid), vec4f(clamp(vap, 0.0, 3.0), clamp(cld, 0.0, 2.5), clamp(cir, 0.0, 2.5), 0.0));
}` };

const PASSES = {
  initPhase: INIT_PHASE, initAir: INIT_AIR, initZero: INIT_ZERO, seedIce: SEED_ICE,
  velStep: VEL_STEP, div: DIV, jacobi: JACOBI, project: PROJECT, phaseStep: PHASE_STEP, airStep: AIR_STEP,
};

export async function createNavierStokesStep(device, fields) {
  const BU = GPUBufferUsage, SS = GPUShaderStage;
  const vel = fields.add('vel'), press = fields.add('press'), div = fields.add('div');
  const phase = fields.get('phase'), air = fields.get('air');

  const simBuf = device.createBuffer({ label: 'fluid3d sim', size: 80, usage: BU.UNIFORM | BU.COPY_DST });
  const sim = new Float32Array(20);

  const layouts = new Map();
  const layout = (nIn) => {
    if (!layouts.has(nIn)) {
      const entries = [
        { binding: 0, visibility: SS.COMPUTE, buffer: { type: 'uniform' } },
        { binding: 1, visibility: SS.COMPUTE, sampler: { type: 'filtering' } },
      ];
      for (let i = 0; i < nIn; i++) entries.push({ binding: 2 + i, visibility: SS.COMPUTE, texture: { sampleType: 'float', viewDimension: '3d' } });
      entries.push({ binding: 2 + nIn, visibility: SS.COMPUTE, storageTexture: { access: 'write-only', format: FIELD_FORMAT, viewDimension: '3d' } });
      layouts.set(nIn, device.createBindGroupLayout({ entries }));
    }
    return layouts.get(nIn);
  };
  const passes = {};
  await Promise.all(Object.entries(PASSES).map(async ([name, def]) => {
    const code = COMMON + ins(def.inputs) + SAMPLING + (def.pre || '') + ENTRY + def.body;
    const module = device.createShaderModule({ label: 'fluid3d ' + name, code });
    await checkShaderModule(module, 'fluid3d ' + name);
    const bgl = layout(def.inputs.length);
    const pipeline = await device.createComputePipelineAsync({
      label: 'fluid3d ' + name,
      layout: device.createPipelineLayout({ bindGroupLayouts: [bgl] }),
      compute: { module, entryPoint: 'main' },
    });
    passes[name] = { pipeline, bgl };
  }));

  const bindGroups = new Map();
  const bindGroup = (name, inputs, out) => {
    const key = name + ':' + inputs.map((f) => f.id).join(',') + '>' + out.id;
    let bg = bindGroups.get(key);
    if (!bg) {
      const entries = [{ binding: 0, resource: { buffer: simBuf } }, { binding: 1, resource: fields.sampler }];
      inputs.forEach((f, i) => entries.push({ binding: 2 + i, resource: f.view }));
      entries.push({ binding: 2 + inputs.length, resource: out.view });
      bg = device.createBindGroup({ label: 'fluid3d ' + key, layout: passes[name].bgl, entries });
      bindGroups.set(key, bg);
    }
    return bg;
  };
  const dispatch = (pass, name, inputs, out) => {
    pass.setPipeline(passes[name].pipeline);
    pass.setBindGroup(0, bindGroup(name, inputs, out));
    pass.dispatchWorkgroups(GROUPS, GROUPS, GROUPS);
  };

  let simTime = 0;
  let sloshAcc = [0, 0, 0];

  const reset = (tempK = 300.0) => {
    sim.fill(0);
    sim[15] = tempK;
    device.queue.writeBuffer(simBuf, 0, sim);
    const enc = device.createCommandEncoder();
    const pass = enc.beginComputePass();
    dispatch(pass, 'initPhase', [], phase.a);
    dispatch(pass, 'initAir', [], air.a);
    dispatch(pass, 'initZero', [], vel.a);
    dispatch(pass, 'initZero', [], press.a);
    pass.end();
    device.queue.submit([enc.finish()]);
    simTime = 0;
    sloshAcc = [0, 0, 0];
  };

  const seedIce = (xNorm = 0.5, yNorm = 0.5, sinks = false) => {
    sim[16] = 6 + xNorm * (N - 12);
    sim[17] = 6 + yNorm * (N - 12);
    sim[18] = sinks ? 5.0 : 30.5;
    sim[19] = 7.5;
    device.queue.writeBuffer(simBuf, 0, sim);
    const enc = device.createCommandEncoder();
    const pass = enc.beginComputePass();
    dispatch(pass, 'seedIce', [phase.a], phase.b);
    pass.end();
    device.queue.submit([enc.finish()]);
    phase.swap();
  };

  const addSlosh = (ax, ay, az = 0) => {
    sloshAcc[0] = Math.max(-40, Math.min(40, sloshAcc[0] + ax));
    sloshAcc[1] = Math.max(-40, Math.min(40, sloshAcc[1] + ay));
    sloshAcc[2] = Math.max(-40, Math.min(40, sloshAcc[2] + az));
  };

  // One step: the one call that advances the fields
  const advance = (dtSec, params, opts) => {
    const dt = Math.min(0.055, Math.max(0.002, dtSec));
    simTime += dt;

    // g_local = R^T [0, 0, -gMag] with R = Ry(tiltX) Rx(tiltY), plus the slosh, as in fluid3d.js
    const gravG = params.gravG ?? 1.0;
    const gMag = 22.0 * gravG;
    const tx = (params.tiltXDeg ?? 0) * Math.PI / 180;
    const ty = (params.tiltYDeg ?? 0) * Math.PI / 180;
    sim[0] = gMag * Math.sin(tx) + sloshAcc[0];
    sim[1] = -gMag * Math.cos(tx) * Math.sin(ty) + sloshAcc[1];
    sim[2] = -gMag * Math.cos(tx) * Math.cos(ty) + sloshAcc[2];
    sim[3] = dt;
    sim[4] = gravG;
    sim[5] = params.rhoIce ?? 0.917;
    sim[6] = params.targetT ?? 300.0;
    sim[7] = params.boilT ?? 373.15;
    sim[8] = params.meltT ?? 273.16;
    sim[9] = params.solidOrder ?? 0.6;
    sim[10] = params.supercrit ? 1.0 : 0.0;
    sim[11] = params.subId ?? 0.0;
    sim[12] = simTime;
    sim[13] = params.liquidLevel ?? 1.0;
    sim[14] = params.steam ?? 0.0;
    device.queue.writeBuffer(simBuf, 0, sim);

    const enc = device.createCommandEncoder();
    const pass = enc.beginComputePass(opts && opts.timestampWrites ? { timestampWrites: opts.timestampWrites } : undefined);
    // 1) velocity with its forces
    dispatch(pass, 'velStep', [vel.a, phase.a, air.a], vel.b); vel.swap();
    // 2) divergence, 24 Jacobi sweeps, projection
    dispatch(pass, 'div', [vel.a], div.a);
    for (let it = 0; it < 24; ++it) { dispatch(pass, 'jacobi', [press.a, div.a], press.b); press.swap(); }
    dispatch(pass, 'project', [vel.a, press.a], vel.b); vel.swap();
    // 3) water, ice, damage, temperature
    dispatch(pass, 'phaseStep', [vel.a, phase.a, air.a], phase.b); phase.swap();
    // 4) vapour, cumulus, cirrus (reading the new phase, as fluid3d.js does)
    dispatch(pass, 'airStep', [vel.a, phase.a, air.a], air.b); air.swap();
    pass.end();
    device.queue.submit([enc.finish()]);

    const decay = Math.exp(-dt * 4.5);
    sloshAcc[0] *= decay;
    sloshAcc[1] *= decay;
    sloshAcc[2] *= decay;
  };

  const destroy = () => { simBuf.destroy(); bindGroups.clear(); };

  return { reset, seedIce, addSlosh, advance, get time() { return simTime; }, destroy };
}
