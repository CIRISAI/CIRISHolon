// docs/holon-draw/fluid3d-webgpu.js: the water cube's 64³ fluid on WebGPU, the sibling of
// ./fluid3d.js, with the same methods and the same meaning.
//
//   const fluid = await createFluid3DWebGPU(device, { context, format });
//   each frame:  fluid.step(dt, params);  fluid.render(W, H, invVP, camPos, params);
//
// THE SAME AS fluid3d.js, ON PURPOSE: the 64 × 64 × 64 grid; the fields and their channels
// (velocity u, v, w and density; pressure; divergence; phase: water, ice, damage, temperature;
// air: vapour, cumulus, cirrus); the passes and their order in a step (velocity with its
// forces, divergence, 24 Jacobi sweeps that start from the last step's pressure, projection,
// phase, air); every constant; every boundary condition (no flow through the six glass walls,
// zero volume flux across them, fetches clamped to the edge voxel, sample points clamped to
// [0.5, 62.5]); the dt clamp [0.002, 0.055]; the gravity R^T g with the slosh and its decay;
// the start state of reset() and the crystal of seedIce(); the raymarcher. Each WGSL pass
// below is a line-for-line port of the GLSL fragment shader of the same name in fluid3d.js,
// in f32, with the same order of operations.
//
// STORAGE: 3D textures, rgba16float, two of each field (ping-pong), written by compute passes
// with textureStore and read with textureLoad and the sampler's bilinear filter. Why:
//   - rgba16float is what fluid3d.js stores (RGBA16F), so both backends hold the same 16-bit
//     numbers and a parity test measures the solver, not a change of format.
//   - rgba16float is filterable and writable as a storage texture in core WebGPU, so the
//     passes need no optional feature. rgba32float needs 'float32-filterable' to be sampled;
//     a storage buffer gives no filtering, so every trilinear sample of the advection and of
//     the raymarcher (96 steps a pixel) would be eight loads and a lerp written by hand.
//
// WHAT WEBGPU CHANGES, AND HOW:
//   - The atlas. fluid3d.js packs the 64 z-slices into one 512 × 512 texture (8 × 8 tiles of
//     64 × 64) because a WebGL2 fragment pass writes a 2D target. A compute pass writes the 3D
//     texture directly: voxel (x, y, z) is texel (x, y, z), one invocation each, in
//     workgroups of 4 × 4 × 4. fragTo3D is gone; fetch3D is textureLoad at the clamped voxel;
//     sample3D samples slice z0 and slice z1, each at its texel centre in z, with the same
//     bilinear filter in x and y, and mixes the two by fz in f32: the arithmetic of the atlas
//     version, where the hardware filters within a tile and the shader lerps across tiles.
//   - Passes are compute dispatches. A step is one compute pass of 29 dispatches (velocity,
//     divergence, 24 Jacobi, projection, phase, air) and one submit; a dispatch sees the
//     writes of the one before it. The raymarcher is a render pass.
//   - Readback is asynchronous in WebGPU. measureDropCost, measureAllDropCosts and readStats
//     return Promises of what fluid3d.js returns. readField(name) (not in fluid3d.js) returns
//     a Promise of one field, a Float32Array of 64³ × 4 numbers, x fastest, then y, then z.
//   - gl_FragCoord counts rows from the bottom, a WebGPU fragment position from the top. The
//     raymarcher turns the position into GL's (y' = height - y) before its per-pixel jitter
//     hash, so each pixel takes the jitter it takes in WebGL.
//   - Four smoothstep calls in fluid3d.js have edge0 > edge1. They are written out as the
//     formula GLSL evaluates, t = clamp((x - e0) / (e1 - e0), 0, 1), t * t * (3 - 2 t)
//     (ssGL below), so they do not rest on how a backend treats reversed edges.
//   - render() draws into options.context's current texture, or into a GPUTexture given as a
//     sixth argument. step() takes an optional third argument { timestampWrites } for the
//     compute pass, to time a step on the GPU.

const N = 64;
const WG = 4;
const GROUPS = N / WG;
const FIELD_FORMAT = 'rgba16float';
const FIELD_BYTES_PER_ROW = N * 8;
const FIELD_BYTES = N * N * N * 8;
const PROBE_N = 64;
const SLOT = 256;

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

// fetch3D, sample3D and the reversed-edge smoothstep, shared by the compute passes and the
// raymarcher (which declares its own sampler S at binding 1).
const SAMPLING = /* wgsl */ `
// Fetch exact integer voxel clamped to [0, 63]^3
fn fetch3D(t: texture_3d<f32>, p: vec3f) -> vec4f {
  let c = clamp(floor(p + 0.5), vec3f(0.0), vec3f(N_F - 1.0));
  return textureLoad(t, vec3i(c), 0);
}

// Hardware bilinear in x and y on slices z0 and z1, linear in z by hand, at continuous p
fn sample3D(t: texture_3d<f32>, p: vec3f) -> vec4f {
  let c = clamp(p, vec3f(0.5), vec3f(N_F - 1.5));
  let z0 = floor(c.z);
  let z1 = min(z0 + 1.0, N_F - 1.0);
  let fz = c.z - z0;
  let xy = (c.xy + 0.5) / N_F;
  let a = textureSampleLevel(t, S, vec3f(xy, (z0 + 0.5) / N_F), 0.0);
  let b = textureSampleLevel(t, S, vec3f(xy, (z1 + 0.5) / N_F), 0.0);
  return mix(a, b, fz);
}

fn ssGL(e0: f32, e1: f32, x: f32) -> f32 {
  let t = clamp((x - e0) / (e1 - e0), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}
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

// 9. The volumetric raymarcher (port of RAYMARCH_FS)
const RAYMARCH = /* wgsl */ `
const N_F: f32 = 64.0;

struct Ray {
  invVP: mat4x4f,
  camPos: vec3f, time: f32,
  rhoIce: f32, boilT: f32, supercrit: f32, subId: f32,
  dropSector: f32, height: f32, pad0: f32, pad1: f32,
};
@group(0) @binding(0) var<uniform> R: Ray;
@group(0) @binding(1) var S: sampler;
@group(0) @binding(2) var uPhase: texture_3d<f32>;
@group(0) @binding(3) var uAir: texture_3d<f32>;
${SAMPLING}

struct VOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f };

@vertex fn vs(@builtin(vertex_index) i: u32) -> VOut {
  var POS = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  let q = POS[i];
  var o: VOut;
  o.uv = 0.5 * q + 0.5;
  o.pos = vec4f(q, 0.0, 1.0);
  return o;
}

fn blackbodyGlow(T: f32) -> vec3f {
  let x = clamp((T - 850.0) / 1400.0, 0.0, 1.45);
  if (x <= 0.001) { return vec3f(0.0); }
  let c = vec3f(
    smoothstep(0.0, 0.35, x) * 1.45,
    smoothstep(0.18, 0.78, x) * 0.96,
    smoothstep(0.55, 1.35, x) * 0.68);
  return c * (0.28 + 1.25 * x * x);
}

const BOX_MIN = vec3f(-5.0, -5.0, 0.0);
const BOX_MAX = vec3f(5.0, 5.0, 10.0);
const SUN_DIR = normalize(vec3f(0.52, 0.36, 0.77));
const RIM_DIR = normalize(vec3f(-0.68, -0.42, 0.60));

fn intersectBox(ro: vec3f, rd: vec3f) -> vec2f {
  let invR = 1.0 / rd;
  let t0 = (BOX_MIN - ro) * invR;
  let t1 = (BOX_MAX - ro) * invR;
  let tmin = min(t0, t1);
  let tmax = max(t0, t1);
  let tNear = max(max(tmin.x, tmin.y), tmin.z);
  let tFar = min(min(tmax.x, tmax.y), tmax.z);
  return vec2f(tNear, tFar);
}

fn worldToVoxel(w: vec3f) -> vec3f {
  let uvw = (w - BOX_MIN) / (BOX_MAX - BOX_MIN);
  return uvw * (N_F - 1.0);
}

fn skyColor(rd: vec3f) -> vec3f {
  let h = clamp(rd.z * 0.5 + 0.5, 0.0, 1.0);
  let zenith = vec3f(0.035, 0.075, 0.145);
  let horiz = vec3f(0.11, 0.20, 0.31);
  let nadir = vec3f(0.025, 0.045, 0.075);
  var col = mix(nadir, horiz, smoothstep(0.0, 0.5, h));
  col = mix(col, zenith, smoothstep(0.48, 1.0, h));
  let softbox = smoothstep(0.74, 0.94, rd.z) * ssGL(0.45, 0.05, abs(rd.x - 0.15));
  col += vec3f(0.32, 0.42, 0.54) * softbox;
  let sun = max(dot(rd, SUN_DIR), 0.0);
  col += vec3f(1.0, 0.94, 0.84) * (0.26 * pow(sun, 14.0) + 1.85 * pow(sun, 220.0));
  let rim = max(dot(rd, RIM_DIR), 0.0);
  col += vec3f(0.35, 0.72, 1.0) * 0.22 * pow(rim, 10.0);
  return col;
}

fn hgPhase(cosTheta: f32, g: f32) -> f32 {
  let g2 = g * g;
  return (1.0 - g2) / (4.0 * 3.1415926 * pow(max(0.05, 1.0 + g2 - 2.0 * g * cosTheta), 1.5));
}

fn cloudSunTrans(pVox: vec3f) -> f32 {
  var od = 0.0;
  for (var i = 1; i <= 4; i++) {
    let sp = pVox + SUN_DIR * (f32(i) * 2.4);
    if (any(sp < vec3f(0.0)) || any(sp > vec3f(N_F - 1.0))) { break; }
    let a = sample3D(uAir, sp);
    od += (a.y + 0.65 * a.z) * 0.55;
  }
  return exp(-od * 1.45);
}

fn condensedAt(p: vec3f, iceW: f32) -> f32 {
  let s = sample3D(uPhase, p);
  return s.x + iceW * s.y;
}

fn fluidNormal(pVox: vec3f) -> vec3f {
  let e = 1.65;
  let iceW = select(1.0, 0.0, R.dropSector > 0.5 && R.dropSector < 1.5);
  let gx = condensedAt(pVox + vec3f(e, 0.0, 0.0), iceW) - condensedAt(pVox - vec3f(e, 0.0, 0.0), iceW);
  let gy = condensedAt(pVox + vec3f(0.0, e, 0.0), iceW) - condensedAt(pVox - vec3f(0.0, e, 0.0), iceW);
  let gz = condensedAt(pVox + vec3f(0.0, 0.0, e), iceW) - condensedAt(pVox - vec3f(0.0, 0.0, e), iceW);
  let g = -vec3f(gx, gy, gz);
  let l = length(g);
  if (l > 1e-4) { return g / l; }
  return vec3f(0.0, 0.0, 1.0);
}

fn caustics(xy: vec2f, t: f32) -> f32 {
  let p = xy * 1.45;
  let c1 = sin(p.x * 2.1 + t * 1.3 + cos(p.y * 1.9 - t * 0.9));
  let c2 = cos(p.x * 1.7 - t * 1.1 + sin(p.y * 2.3 + t * 1.2));
  let c3 = sin((p.x + p.y) * 1.5 - t * 0.8);
  return pow(max(0.0, 1.0 - abs(c1 + c2 + 0.35 * c3) * 0.58), 3.2);
}

fn boxFaceNormal(p: vec3f) -> vec3f {
  let c = (p - vec3f(0.0, 0.0, 5.0)) / vec3f(5.0, 5.0, 5.0);
  let a = abs(c);
  if (a.x > a.y && a.x > a.z) { return vec3f(sign(c.x), 0.0, 0.0); }
  if (a.y > a.z) { return vec3f(0.0, sign(c.y), 0.0); }
  return vec3f(0.0, 0.0, sign(c.z));
}

@fragment fn fs(v: VOut) -> @location(0) vec4f {
  // gl_FragCoord.xy: rows counted from the bottom of the target
  let fragGL = vec2f(v.pos.x, R.height - v.pos.y);

  let pNear = R.invVP * vec4f(v.uv * 2.0 - 1.0, -1.0, 1.0);
  let pFar = R.invVP * vec4f(v.uv * 2.0 - 1.0, 1.0, 1.0);
  let ro = pNear.xyz / pNear.w;
  let rd = normalize(pFar.xyz / pFar.w - ro);

  var bg = skyColor(rd);
  if (rd.z < -0.001) {
    let tg = (-0.05 - ro.z) / rd.z;
    if (tg > 0.0) {
      let gp = ro + rd * tg;
      let r = length(gp.xy);
      let grid = smoothstep(0.965, 1.0, max(abs(sin(gp.x * 1.57)), abs(sin(gp.y * 1.57))));
      var floorCol = vec3f(0.025, 0.042, 0.068) + vec3f(0.045, 0.095, 0.145) * grid * exp(-r * 0.065);
      let dBox = abs(gp.xy) - vec2f(5.15);
      let boxDist = length(max(dBox, vec2f(0.0)));
      floorCol *= mix(0.28, 1.0, smoothstep(0.0, 3.8, boxDist));
      let halo = exp(-boxDist * 0.55) * (0.45 + 0.55 * caustics(gp.xy * 0.8, R.time));
      let haloTint = select(vec3f(0.06, 0.24, 0.38), vec3f(0.45, 0.18, 0.05), R.subId > 3.5);
      floorCol += haloTint * halo * 0.35;
      bg = mix(bg, floorCol, exp(-tg * 0.014));
    }
  }

  let hit = intersectBox(ro, rd);
  if (hit.x > hit.y || hit.y < 0.0) {
    return vec4f(bg, 1.0);
  }

  let tStart = max(hit.x, 0.0);
  let tEnd = hit.y;
  let span = tEnd - tStart;

  let jitter = fract(sin(dot(fragGL, vec2f(12.9898, 78.233))) * 43758.5453);
  const STEPS: i32 = 96;
  let dt = span / f32(STEPS);

  var accum = vec3f(0.0);
  var trans = 1.0;

  let entryP = ro + rd * tStart;
  if (hit.x > 0.0) {
    let gN = boxFaceNormal(entryP);
    let gFres = 0.025 + 0.22 * pow(1.0 - max(dot(gN, -rd), 0.0), 4.0);
    accum += skyColor(reflect(rd, gN)) * gFres * 0.38;
    trans *= (1.0 - gFres * 0.18);
  }

  var hitSurface = false;
  var marchPos = ro + rd * (tStart + jitter * dt);
  var marchDir = rd;
  let cosSun = dot(rd, SUN_DIR);
  let hg = 0.65 * hgPhase(cosSun, 0.62) + 0.35 * hgPhase(cosSun, -0.25);
  let densityShift = clamp((R.rhoIce - 1.0) * 1.8, 0.0, 1.0);
  let isMetal = (R.subId > 3.5) || (R.subId > 0.5 && R.subId < 1.5);

  for (var i = 0; i < STEPS; i++) {
    if (trans < 0.012) { break; }
    let wPos = marchPos;
    marchPos += marchDir * dt;
    if (any(wPos < BOX_MIN - vec3f(0.05)) || any(wPos > BOX_MAX + vec3f(0.05))) { break; }
    let pVox = worldToVoxel(wPos);

    let ph = sample3D(uPhase, pVox);
    let air = sample3D(uAir, pVox);
    let phiW = ph.x;
    let phiI = select(ph.y, 0.0, R.dropSector > 0.5 && R.dropSector < 1.5);
    let dmg = ph.z;
    let T = ph.w;
    let cld = select(air.y, 0.0, R.dropSector > 1.5);
    let cir = select(air.z, 0.0, R.dropSector > 1.5);
    let vap = select(air.x, 0.0, R.dropSector > 1.5);

    // 1) Clouds, steam and cirrus
    let cloudDens = cld * 1.4 + cir * 0.9 + max(0.0, vap - 0.30) * 0.28;
    if (cloudDens > 0.015) {
      let sigma = cloudDens * 1.75;
      let sunT = cloudSunTrans(pVox);
      let cTint = mix(vec3f(0.98, 0.99, 1.0), vec3f(0.76, 0.90, 1.0), clamp(cir / max(cloudDens, 1e-4), 0.0, 1.0));
      let direct = vec3f(1.20, 1.12, 1.00) * sunT * (0.45 + 1.85 * hg);
      let ambient = vec3f(0.30, 0.42, 0.58) * (0.55 + 0.45 * (wPos.z / 10.0));
      let cLight = cTint * (direct + ambient);
      let alpha = 1.0 - exp(-sigma * dt);
      accum += trans * alpha * cLight;
      trans *= (1.0 - alpha);
    }

    // 2) Above the critical point: opalescence, no meniscus
    if (R.supercrit > 0.5) {
      let op = clamp(phiW + phiI, 0.0, 1.0);
      if (op > 0.04) {
        let turb = 0.55 + 0.45 * sin(wPos.x * 1.7 + R.time * 2.1 + cos(wPos.z * 1.9 - R.time * 1.6))
                                * cos(wPos.y * 1.8 - R.time * 1.8);
        let scCol = mix(vec3f(0.18, 0.58, 0.72), vec3f(0.68, 0.84, 0.98), turb * 0.75)
                  + vec3f(0.32, 0.22, 0.55) * pow(turb, 3.0) * (0.4 + 0.6 * hg);
        let alphaS = 1.0 - exp(-op * (0.38 + 0.35 * turb) * dt);
        accum += trans * alphaS * scCol;
        trans *= (1.0 - alphaS);
      }
      continue;
    }

    // 3) Water, ice and molten matter
    let condensed = phiW + phiI;
    if (condensed > 0.22) {
      if (!hitSurface) {
        hitSurface = true;
        var Nn = fluidNormal(pVox);
        if (dot(Nn, marchDir) > 0.0) { Nn = -Nn; }
        let ndv = clamp(dot(Nn, -marchDir), 0.0, 1.0);
        let iceFrac = clamp(phiI / max(condensed, 1e-4), 0.0, 1.0);

        var F0 = vec3f(0.024);
        if (R.subId > 4.5) { F0 = vec3f(0.95, 0.76, 0.32); }
        else if (R.subId > 3.5) { F0 = vec3f(0.62, 0.56, 0.52); }
        else if (R.subId > 0.5 && R.subId < 1.5) { F0 = vec3f(0.45, 0.50, 0.58); }
        let fresnel = F0 + (vec3f(1.0) - F0) * pow(1.0 - ndv, 5.0);
        let reflDir = reflect(marchDir, Nn);
        let reflCol = skyColor(reflDir);
        let Hs = normalize(SUN_DIR - marchDir);
        let Hrim = normalize(RIM_DIR - marchDir);
        let spec = pow(max(dot(Nn, Hs), 0.0), 180.0) * (1.0 - 0.65 * iceFrac);
        let rimSpec = pow(max(dot(Nn, Hrim), 0.0), 48.0) * 0.45;
        let reflW = fresnel * mix(0.95, 0.38, iceFrac);
        accum += trans * (reflCol * reflW + vec3f(1.0, 0.96, 0.90) * spec * 1.65 + vec3f(0.55, 0.85, 1.0) * rimSpec);
        trans *= (1.0 - dot(reflW, vec3f(0.3333)) * 0.62);

        if (!isMetal && iceFrac < 0.35) {
          let refr = refract(marchDir, Nn, 1.0 / 1.333);
          if (length(refr) > 0.01) { marchDir = normalize(mix(marchDir, refr, 0.75)); }
        }
      }

      if (phiI > 0.06) {
        let intact = 1.0 - dmg;
        var crack = 0.0;
        if (dmg > 0.16 && dmg < 0.86) { crack = 1.0 - min(1.0, abs(dmg - 0.5) * 3.0); }
        let facet = 0.5 + 0.5 * sin(wPos.x * 5.2 + wPos.y * 4.7) * cos(wPos.z * 5.5 - wPos.x * 3.1);
        var iceBase = mix(vec3f(0.58, 0.86, 0.98), vec3f(0.92, 0.98, 1.0), intact);
        var sss = vec3f(0.08, 0.34, 0.52);
        if (R.rhoIce > 1.01) {
          iceBase = mix(vec3f(0.36, 0.54, 0.96), vec3f(0.98, 0.76, 0.38), densityShift);
          sss = vec3f(0.28, 0.20, 0.06) * densityShift;
        }
        iceBase = iceBase * (0.90 + 0.22 * facet) * (1.0 - 0.58 * crack);
        let Ni = fluidNormal(pVox);
        let ndl = clamp(dot(Ni, SUN_DIR) * 0.55 + 0.45, 0.25, 1.0);
        let sigmaI = phiI * mix(1.5, 3.8, intact);
        let alphaI = 1.0 - exp(-sigmaI * dt);
        accum += trans * alphaI * (iceBase * (0.45 + 0.78 * ndl) + sss * (1.0 - ndl) * 0.55);
        trans *= (1.0 - alphaI);
      }

      if (phiW > 0.06) {
        var absorb = vec3f(0.40, 0.125, 0.058);
        if (R.subId > 3.5) { absorb = vec3f(0.92, 0.98, 1.15); }
        else if (R.subId > 1.5) { absorb = vec3f(0.14, 0.11, 0.09); }
        else if (R.subId > 0.5) { absorb = vec3f(0.58, 0.62, 0.74); }
        var scatter = vec3f(0.03, 0.30, 0.56);
        if (R.subId > 4.5) { scatter = vec3f(0.96, 0.76, 0.26); }
        else if (R.subId > 3.5) { scatter = vec3f(0.78, 0.34, 0.14); }
        else if (R.subId > 2.5) { scatter = vec3f(0.62, 0.72, 0.80); }
        else if (R.subId > 1.5) { scatter = vec3f(0.32, 0.56, 0.82); }
        else if (R.subId > 0.5) { scatter = vec3f(0.54, 0.52, 0.62); }
        let sunDepth = exp(-(10.0 - wPos.z) * 0.11);
        let stepTrans = exp(-absorb * phiW * dt * 1.42);
        let glow = blackbodyGlow(T) * (1.0 - stepTrans);

        var bubbleLight = vec3f(0.0);
        if (T > R.boilT && !isMetal) {
          let sh = clamp((T - R.boilT) / 60.0, 0.0, 1.5);
          let bp = wPos * vec3f(2.8, 2.8, 2.2) - vec3f(0.0, 0.0, R.time * 7.5);
          let b1 = sin(bp.x) * sin(bp.y) * sin(bp.z);
          let b2 = cos(bp.x * 1.7 + 1.1) * cos(bp.y * 1.6 - 0.7) * sin(bp.z * 1.5 - R.time * 3.0);
          let bub = smoothstep(0.66, 0.92, max(b1, b2)) * sh * phiW;
          bubbleLight = vec3f(0.85, 0.94, 1.0) * bub * 0.48 * dt;
        }

        let inScatter = scatter * sunDepth * (1.0 - stepTrans) + glow + bubbleLight;
        accum += trans * inScatter;
        trans *= dot(stepTrans, vec3f(0.3333));
      }
    }
  }

  let exitP = ro + rd * tEnd;
  var exitCol = bg;
  if (exitP.z < 0.08 && abs(exitP.x) < 4.98 && abs(exitP.y) < 4.98) {
    let c = caustics(exitP.xy, R.time);
    exitCol = vec3f(0.04, 0.13, 0.24) + vec3f(0.26, 0.62, 0.82) * c * 0.85;
  }
  var col = accum + trans * exitCol;

  let dE = min(abs(entryP - BOX_MIN), abs(entryP - BOX_MAX));
  let edge1 = min(max(dE.x, dE.y), min(max(dE.y, dE.z), max(dE.x, dE.z)));
  let dX = min(abs(exitP - BOX_MIN), abs(exitP - BOX_MAX));
  let edge2 = min(max(dX.x, dX.y), min(max(dX.y, dX.z), max(dX.x, dX.z)));
  let wire = ssGL(0.070, 0.010, edge1) * 0.75 + ssGL(0.065, 0.012, edge2) * 0.26;
  col = mix(col, vec3f(0.76, 0.92, 1.0), clamp(wire, 0.0, 0.88));

  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, vec3f(0.0), vec3f(1.0)), vec3f(1.0 / 2.2));
  return vec4f(col, 1.0);
}
`;

let HALF = null;
const halfToFloat = (h) => {
  if (!HALF) {
    HALF = new Float32Array(65536);
    for (let i = 0; i < 65536; i++) {
      const s = i & 0x8000 ? -1 : 1, e = (i >> 10) & 31, m = i & 1023;
      HALF[i] = e === 0 ? s * m * 2 ** -24 : e === 31 ? (m ? NaN : s * Infinity) : s * (1 + m / 1024) * 2 ** (e - 15);
    }
  }
  const out = new Float32Array(h.length);
  for (let i = 0; i < h.length; i++) out[i] = HALF[h[i]];
  return out;
};

const checkModule = async (module, label) => {
  const info = await module.getCompilationInfo();
  const errors = info.messages.filter((m) => m.type === 'error');
  if (errors.length) {
    throw new Error(`fluid3d-webgpu: ${label} does not compile: ` + errors.map((m) => `${m.lineNum}:${m.linePos} ${m.message}`).join('; '));
  }
};

export async function createFluid3DWebGPU(device, options = {}) {
  const context = options.context || null;
  const format = options.format || (typeof navigator !== 'undefined' && navigator.gpu ? navigator.gpu.getPreferredCanvasFormat() : 'bgra8unorm');
  const TU = GPUTextureUsage, BU = GPUBufferUsage, SS = GPUShaderStage;

  // ---- fields: two 3D textures each ----
  let texIds = 0;
  const field = (label) => {
    const texture = device.createTexture({
      label, size: [N, N, N], dimension: '3d', format: FIELD_FORMAT,
      usage: TU.TEXTURE_BINDING | TU.STORAGE_BINDING | TU.COPY_SRC | TU.COPY_DST,
    });
    return { texture, view: texture.createView({ dimension: '3d' }), id: ++texIds };
  };
  const pingPong = (label) => ({ a: field(label + '.a'), b: field(label + '.b'), swap() { const t = this.a; this.a = this.b; this.b = t; } });
  const vel = pingPong('vel'), press = pingPong('press'), div = pingPong('div'), phase = pingPong('phase'), air = pingPong('air');
  const FIELDS = { vel, press, div, phase, air };

  const sampler = device.createSampler({
    magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'nearest',
    addressModeU: 'clamp-to-edge', addressModeV: 'clamp-to-edge', addressModeW: 'clamp-to-edge',
  });
  const simBuf = device.createBuffer({ label: 'fluid3d sim', size: 80, usage: BU.UNIFORM | BU.COPY_DST });
  const sim = new Float32Array(20);
  const rayBuf = device.createBuffer({ label: 'fluid3d ray', size: SLOT * 4, usage: BU.UNIFORM | BU.COPY_DST });

  // ---- compute pipelines ----
  const computeLayouts = new Map();
  const computeLayout = (nIn) => {
    if (!computeLayouts.has(nIn)) {
      const entries = [
        { binding: 0, visibility: SS.COMPUTE, buffer: { type: 'uniform' } },
        { binding: 1, visibility: SS.COMPUTE, sampler: { type: 'filtering' } },
      ];
      for (let i = 0; i < nIn; i++) entries.push({ binding: 2 + i, visibility: SS.COMPUTE, texture: { sampleType: 'float', viewDimension: '3d' } });
      entries.push({ binding: 2 + nIn, visibility: SS.COMPUTE, storageTexture: { access: 'write-only', format: FIELD_FORMAT, viewDimension: '3d' } });
      computeLayouts.set(nIn, device.createBindGroupLayout({ entries }));
    }
    return computeLayouts.get(nIn);
  };
  const passes = {};
  await Promise.all(Object.entries(PASSES).map(async ([name, def]) => {
    const code = COMMON + ins(def.inputs) + SAMPLING + (def.pre || '') + ENTRY + def.body;
    const module = device.createShaderModule({ label: 'fluid3d ' + name, code });
    await checkModule(module, name);
    const bgl = computeLayout(def.inputs.length);
    const pipeline = await device.createComputePipelineAsync({
      label: 'fluid3d ' + name,
      layout: device.createPipelineLayout({ bindGroupLayouts: [bgl] }),
      compute: { module, entryPoint: 'main' },
    });
    passes[name] = { pipeline, bgl, nIn: def.inputs.length };
  }));

  // ---- the raymarcher ----
  const rayBgl = device.createBindGroupLayout({
    entries: [
      { binding: 0, visibility: SS.FRAGMENT, buffer: { type: 'uniform' } },
      { binding: 1, visibility: SS.FRAGMENT, sampler: { type: 'filtering' } },
      { binding: 2, visibility: SS.FRAGMENT, texture: { sampleType: 'float', viewDimension: '3d' } },
      { binding: 3, visibility: SS.FRAGMENT, texture: { sampleType: 'float', viewDimension: '3d' } },
    ],
  });
  const rayModule = device.createShaderModule({ label: 'fluid3d raymarch', code: RAYMARCH });
  await checkModule(rayModule, 'raymarch');
  const rayLayout = device.createPipelineLayout({ bindGroupLayouts: [rayBgl] });
  const rayPipelines = new Map();
  const rayPipeline = async (fmt) => {
    if (!rayPipelines.has(fmt)) {
      rayPipelines.set(fmt, await device.createRenderPipelineAsync({
        label: 'fluid3d raymarch ' + fmt,
        layout: rayLayout,
        vertex: { module: rayModule, entryPoint: 'vs' },
        fragment: { module: rayModule, entryPoint: 'fs', targets: [{ format: fmt }] },
        primitive: { topology: 'triangle-list' },
      }));
    }
    return rayPipelines.get(fmt);
  };
  await rayPipeline(format);
  await rayPipeline('rgba8unorm');

  // ---- bind groups, made once per combination of textures ----
  const bindGroups = new Map();
  const computeBindGroup = (name, inputs, out) => {
    const key = name + ':' + inputs.map((f) => f.id).join(',') + '>' + out.id;
    let bg = bindGroups.get(key);
    if (!bg) {
      const entries = [{ binding: 0, resource: { buffer: simBuf } }, { binding: 1, resource: sampler }];
      inputs.forEach((f, i) => entries.push({ binding: 2 + i, resource: f.view }));
      entries.push({ binding: 2 + inputs.length, resource: out.view });
      bg = device.createBindGroup({ label: 'fluid3d ' + key, layout: passes[name].bgl, entries });
      bindGroups.set(key, bg);
    }
    return bg;
  };
  const rayBindGroup = (slot) => {
    const key = 'ray' + slot + ':' + phase.a.id + ',' + air.a.id;
    let bg = bindGroups.get(key);
    if (!bg) {
      bg = device.createBindGroup({
        label: 'fluid3d ' + key, layout: rayBgl,
        entries: [
          { binding: 0, resource: { buffer: rayBuf, offset: slot * SLOT, size: 112 } },
          { binding: 1, resource: sampler },
          { binding: 2, resource: phase.a.view },
          { binding: 3, resource: air.a.view },
        ],
      });
      bindGroups.set(key, bg);
    }
    return bg;
  };

  const dispatch = (pass, name, inputs, out) => {
    pass.setPipeline(passes[name].pipeline);
    pass.setBindGroup(0, computeBindGroup(name, inputs, out));
    pass.dispatchWorkgroups(GROUPS, GROUPS, GROUPS);
  };
  const runOne = (name, inputs, out) => {
    const enc = device.createCommandEncoder();
    const pass = enc.beginComputePass();
    dispatch(pass, name, inputs, out);
    pass.end();
    device.queue.submit([enc.finish()]);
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
    const sx = 6 + xNorm * (N - 12);
    const sy = 6 + yNorm * (N - 12);
    const sz = sinks ? 5.0 : 30.5;
    sim[16] = sx; sim[17] = sy; sim[18] = sz; sim[19] = 7.5;
    device.queue.writeBuffer(simBuf, 0, sim);
    runOne('seedIce', [phase.a], phase.b);
    phase.swap();
  };

  const addSlosh = (ax, ay, az = 0) => {
    sloshAcc[0] = Math.max(-40, Math.min(40, sloshAcc[0] + ax));
    sloshAcc[1] = Math.max(-40, Math.min(40, sloshAcc[1] + ay));
    sloshAcc[2] = Math.max(-40, Math.min(40, sloshAcc[2] + az));
  };

  const step = (dtSec, params, opts) => {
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

  const ray = new Float32Array(28);
  const writeRay = (slot, invVP, camPos, params, dropSector, height) => {
    ray.set(invVP, 0);
    ray[16] = camPos[0]; ray[17] = camPos[1]; ray[18] = camPos[2];
    ray[19] = simTime;
    ray[20] = params.rhoIce ?? 0.917;
    ray[21] = params.boilT ?? 373.15;
    ray[22] = params.supercrit ? 1.0 : 0.0;
    ray[23] = params.subId ?? 0.0;
    ray[24] = dropSector;
    ray[25] = height;
    ray[26] = 0; ray[27] = 0;
    device.queue.writeBuffer(rayBuf, slot * SLOT, ray);
  };
  const encodeRay = (enc, slot, view, fmt, x, y, w, h) => {
    const pass = enc.beginRenderPass({ colorAttachments: [{ view, loadOp: 'clear', clearValue: [0, 0, 0, 1], storeOp: 'store' }] });
    pass.setPipeline(rayPipelines.get(fmt));
    pass.setBindGroup(0, rayBindGroup(slot));
    pass.setViewport(x, y, w, h, 0, 1);
    pass.draw(3);
    pass.end();
  };

  // Draws into the canvas (options.context) or into `target`, a GPUTexture, over the GL viewport
  // (0, 0, W, H): the bottom-left W × H pixels of the target, as gl.viewport(0, 0, W, H) gives.
  const render = (W, H, invVP, camPos, params, target) => {
    const tex = target || (context && context.getCurrentTexture());
    if (!tex) throw new Error('fluid3d-webgpu: render() needs options.context or a target texture');
    const fmt = tex.format;
    if (!rayPipelines.has(fmt)) throw new Error(`fluid3d-webgpu: no raymarch pipeline for format ${fmt}`);
    const w = Math.min(W, tex.width), h = Math.min(H, tex.height);
    writeRay(0, invVP, camPos, params, 0.0, tex.height);
    const enc = device.createCommandEncoder();
    encodeRay(enc, 0, tex.createView(), fmt, 0, tex.height - h, w, h);
    device.queue.submit([enc.finish()]);
  };

  // ---- Rule 18 probe: the raymarch at 64 × 64, with and without a sector ----
  const probeTex = device.createTexture({ label: 'fluid3d probe', size: [PROBE_N, PROBE_N], format: 'rgba8unorm', usage: TU.RENDER_ATTACHMENT | TU.COPY_SRC });
  const probeView = probeTex.createView();
  const PROBE_BYTES = PROBE_N * PROBE_N * 4;

  const diffProbes = (A, B, sector) => {
    let sumSq = 0;
    let maxD = 0;
    const nPx = PROBE_N * PROBE_N;
    for (let i = 0; i < nPx * 4; i += 4) {
      const dr = (A[i] - B[i]) / 255.0;
      const dg = (A[i + 1] - B[i + 1]) / 255.0;
      const db = (A[i + 2] - B[i + 2]) / 255.0;
      const d2 = (dr * dr + dg * dg + db * db) / 3.0;
      sumSq += d2;
      const d = Math.sqrt(d2);
      if (d > maxD) maxD = d;
    }
    return { rmsPx: Math.sqrt(sumSq / nPx), maxPx: maxD, sector };
  };

  // Renders the probe once per entry of `sectors` (slots 1..3) and reads the pixels back.
  const probe = async (invVP, camPos, params, sectors) => {
    const buf = device.createBuffer({ size: PROBE_BYTES * sectors.length, usage: BU.MAP_READ | BU.COPY_DST });
    sectors.forEach((s, k) => writeRay(1 + k, invVP, camPos, params, s, PROBE_N));
    const enc = device.createCommandEncoder();
    sectors.forEach((s, k) => {
      encodeRay(enc, 1 + k, probeView, 'rgba8unorm', 0, 0, PROBE_N, PROBE_N);
      enc.copyTextureToBuffer({ texture: probeTex }, { buffer: buf, offset: k * PROBE_BYTES, bytesPerRow: PROBE_N * 4 }, [PROBE_N, PROBE_N]);
    });
    device.queue.submit([enc.finish()]);
    await buf.mapAsync(GPUMapMode.READ);
    const all = new Uint8Array(buf.getMappedRange().slice(0));
    buf.unmap();
    buf.destroy();
    return sectors.map((_, k) => all.subarray(k * PROBE_BYTES, (k + 1) * PROBE_BYTES));
  };

  const measureDropCost = async (invVP, camPos, params, sector = 1) => {
    const [A, B] = await probe(invVP, camPos, params, [0.0, sector]);
    return diffProbes(A, B, sector);
  };

  // One baseline for both the ice (1) and the cloud (2) sectors: three renders
  const measureAllDropCosts = async (invVP, camPos, params) => {
    const [A, B1, B2] = await probe(invVP, camPos, params, [0.0, 1.0, 2.0]);
    return { ice: diffProbes(A, B1, 1), cloud: diffProbes(A, B2, 2) };
  };

  // ---- readback ----
  const readField = async (name) => {
    const f = FIELDS[name];
    if (!f) throw new Error(`fluid3d-webgpu: no field ${name} (vel, press, div, phase, air)`);
    const buf = device.createBuffer({ size: FIELD_BYTES, usage: BU.MAP_READ | BU.COPY_DST });
    const enc = device.createCommandEncoder();
    enc.copyTextureToBuffer({ texture: f.a.texture }, { buffer: buf, bytesPerRow: FIELD_BYTES_PER_ROW, rowsPerImage: N }, [N, N, N]);
    device.queue.submit([enc.finish()]);
    await buf.mapAsync(GPUMapMode.READ);
    const h = new Uint16Array(buf.getMappedRange().slice(0));
    buf.unmap();
    buf.destroy();
    return halfToFloat(h);
  };

  // The statistics of fluid3d.js's readStats, from the phase field
  const readStats = async () => {
    const buf = await readField('phase');
    let sumW = 0, sumI = 0, sumWZ = 0, sumIZ = 0, sumTop = 0, sumMid = 0, sumR2 = 0;
    const totalVox = N * N * N;
    for (let z = 0; z < N; z++) {
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          const idx = ((z * N + y) * N + x) * 4;
          const pw = buf[idx], pi = buf[idx + 1];
          const tot = pw + pi;
          sumW += pw; sumI += pi;
          sumWZ += pw * z; sumIZ += pi * z;
          if (z >= 44) sumTop += tot;
          if (x >= 16 && x < 48 && y >= 16 && y < 48 && z >= 16 && z < 48) sumMid += tot;
          const dx = x - 31.5, dy = y - 31.5, dz = z - 31.5;
          sumR2 += tot * (dx * dx + dy * dy + dz * dz);
        }
      }
    }
    const tot = sumW + sumI;
    return {
      waterFrac: sumW / totalVox,
      iceFrac: sumI / totalVox,
      totalFrac: tot / totalVox,
      waterMeanZ: sumW > 1e-3 ? sumWZ / sumW : 0,
      iceMeanZ: sumI > 1e-3 ? sumIZ / sumI : 0,
      topThirdFrac: sumTop / (N * N * 20),
      coreBallFrac: sumMid / (32 * 32 * 32),
      rmsRadius: tot > 1e-3 ? Math.sqrt(sumR2 / tot) : 0,
    };
  };

  const destroy = () => {
    for (const f of Object.values(FIELDS)) { f.a.texture.destroy(); f.b.texture.destroy(); }
    simBuf.destroy(); rayBuf.destroy(); probeTex.destroy();
    bindGroups.clear();
  };

  reset(300.0);
  return {
    N,
    voxels: N * N * N,
    useFloat: true,
    backend: 'webgpu',
    reset,
    seedIce,
    addSlosh,
    step,
    render,
    measureDropCost,
    measureAllDropCosts,
    readStats,
    readField,
    get simTime() { return simTime; },
    destroy,
  };
}
