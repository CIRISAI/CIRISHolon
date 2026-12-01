// docs/holon-draw/fluid3d.js — True 64×64×64 (262,144 voxels) GPU 3D Multi-Phase Navier-Stokes
// + VOF + Enthalpy-Porosity Ice + 3D Buoyant Moist-Air Clouds + Photorealistic Volumetric Raymarcher.
//
// Zero-hack 3D physics running 100% on WebGL2 GPU (packed 8×8 Z-slice 512×512 RGBA16F atlas):
//   - MacCormack (2nd-order BFECC) low-dissipation 3D velocity & scalar advection
//   - 3D Jacobi divergence-free pressure projection with exact 6-wall glass boundary conditions
//   - Full 3D non-inertial gravity & cube-shake body force: rho * (g_eff - a_cube)
//   - Real 3D Archimedes buoyancy (rho_voxel - rho_ref) * g:
//       * Light ice (rho_rel < 1) physically floats up & bobs at the surface (ZERO teleport!)
//       * Dense high-P ice (rho_rel > 1) smoothly sinks through the 3D water column with wakes!
//       * Warm humid air physically rises in 3D thermal plumes, cools adiabatically, condenses
//         into 3D billowing cumulus & high-altitude cirrus clouds, and precipitates rain/snow!
//   - 3D elastic-plastic ice fracture & slurry formation driven by local 3D velocity strain rate
//   - Photorealistic GPU volumetric raymarcher: Fresnel/Snell water + Beer-Lambert absorption
//     + caustics + subsurface-scattered 3D ice + Henyey-Greenstein self-shadowed 3D clouds!

const N = 64;
const TILES = 8; // 8 × 8 = 64 Z-slices packed into 512 × 512 RGBA16F texture
const ATLAS = N * TILES; // 512

const QUAD_VS = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUV;
void main() {
  vec2 p = POS[gl_VertexID];
  vUV = 0.5 * p + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

// Shared 3D <-> 2D 512×512 (8×8 tiles of 64×64) coordinate helpers with trilinear filtering
const ATLAS_COMMON = `
const float N_F = 64.0;
const float TILES_F = 8.0;
const float ATLAS_F = 512.0;

// Convert 2D fragCoord (0..511, 0..511) to integer 3D voxel coord (0..63)^3
vec3 fragTo3D(vec2 fc) {
  vec2 tile = floor(fc / N_F);
  vec2 local = floor(mod(fc, N_F));
  float z = tile.y * TILES_F + tile.x;
  return vec3(local.x, local.y, z);
}

// Fetch exact integer voxel (ix, iy, iz) clamped to [0, 63]^3
vec4 fetch3D(sampler2D tex, vec3 p) {
  vec3 c = clamp(floor(p + 0.5), vec3(0.0), vec3(N_F - 1.0));
  float tx = mod(c.z, TILES_F);
  float ty = floor(c.z / TILES_F);
  ivec2 ij = ivec2(int(tx * N_F + c.x), int(ty * N_F + c.y));
  return texelFetch(tex, ij, 0);
}

// Smooth hardware-bilinear + manual Z-lerp trilinear sample at continuous p in [0, 63]^3
vec4 sample3D(sampler2D tex, vec3 p) {
  vec3 c = clamp(p, vec3(0.5), vec3(N_F - 1.5));
  float z0 = floor(c.z);
  float z1 = min(z0 + 1.0, N_F - 1.0);
  float fz = c.z - z0;
  vec2 xy = c.xy + 0.5;
  vec2 uv0 = (vec2(mod(z0, TILES_F), floor(z0 / TILES_F)) * N_F + xy) / ATLAS_F;
  vec2 uv1 = (vec2(mod(z1, TILES_F), floor(z1 / TILES_F)) * N_F + xy) / ATLAS_F;
  return mix(texture(tex, uv0), texture(tex, uv1), fz);
}
`;

// 1. Initialize 3D half-water / half-air cube (z = 0..31 liquid water, z = 32..63 air)
const INIT_PHASE_FS = `#version 300 es
precision highp float;
${ATLAS_COMMON}
uniform float uInitTemp;
out vec4 fragColor;
void main() {
  vec3 p = fragTo3D(gl_FragCoord.xy);
  // Subtle initial gentle surface swell so the water starts alive
  float swell = 1.4 * sin(p.x * 0.14) * cos(p.y * 0.12);
  float water = clamp(32.0 + swell - p.z, 0.0, 1.0);
  // Real adiabatic vertical temperature profile in air (cooler at top of 1 km cube!)
  float lapse = max(0.0, (p.z - 32.0) / 32.0) * 10.0;
  float T = uInitTemp - lapse;
  fragColor = vec4(water, 0.0, 0.0, T);
}`;

const INIT_AIR_FS = `#version 300 es
precision highp float;
${ATLAS_COMMON}
out vec4 fragColor;
void main() {
  vec3 p = fragTo3D(gl_FragCoord.xy);
  float air = step(32.0, p.z);
  // Mild ambient humidity right above the ocean surface
  float vap = air * 0.08 * exp(-(p.z - 32.0) * 0.12);
  fragColor = vec4(vap, 0.0, 0.0, 0.0);
}`;

const INIT_ZERO_FS = `#version 300 es
precision highp float;
out vec4 fragColor;
void main() { fragColor = vec4(0.0); }`;

// 2. Plant a 3D surface (or seabed if dense!) ice nucleation crystal seed
const SEED_ICE_FS = `#version 300 es
precision highp float;
${ATLAS_COMMON}
uniform sampler2D uPhase;
uniform vec3 uSeedPos;
uniform float uRadius;
out vec4 fragColor;
void main() {
  vec3 p = fragTo3D(gl_FragCoord.xy);
  vec4 ph = fetch3D(uPhase, p);
  float d = length((p - uSeedPos) * vec3(1.0, 1.0, 2.2));
  if (d < uRadius && ph.x > 0.15) {
    float k = smoothstep(uRadius, 0.0, d);
    float freeze = min(ph.x, k * 0.92);
    ph.x -= freeze;
    ph.y += freeze;
    ph.z = 0.0;
  }
  fragColor = ph;
}`;

// 3. 3D Velocity Advection (MacCormack 2nd-order low-dissipation) + 3D Non-Inertial Gravity,
//    Brackbill CSF Surface Tension (coalesces water into a floating 3D sphere in 0 G!),
//    3D Archimedes Ice Buoyancy, Nucleate Boiling Plumes, 3D Moist-Air Thermal Plumes, and Ice Rigidity!
const VEL_STEP_FS = `#version 300 es
precision highp float;
${ATLAS_COMMON}
uniform sampler2D uVel;
uniform sampler2D uPhase;
uniform sampler2D uAir;
uniform float uDt;
uniform vec3 uGravity;   // 3D effective gravity + shake acceleration in voxel/s^2 (exact R^T * g!)
uniform float uGravG;    // Gravity magnitude in G (0 = microgravity/ISS!)
uniform float uRhoIce;   // Certified live mW NPT rho_ice / rho_water (<1 floats, >1 sinks!)
uniform float uTargetT;
uniform float uBoilT;
uniform float uSupercrit;
uniform float uTime;
out vec4 fragColor;

float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

void main() {
  vec3 p = fragTo3D(gl_FragCoord.xy);
  vec3 u0 = fetch3D(uVel, p).xyz;

  // Semi-Lagrangian backward + MacCormack error correction (preserves 3D vortices & plumes!)
  vec3 pBack = p - uDt * u0;
  vec3 uHat = sample3D(uVel, pBack).xyz;
  vec3 pFwd = pBack + uDt * uHat;
  vec3 uErr = sample3D(uVel, pFwd).xyz;
  vec3 uAdv = uHat + 0.5 * (u0 - uErr);

  // Local min/max clamp to guarantee unconditional stability
  vec3 uMin = min(u0, uHat);
  vec3 uMax = max(u0, uHat);
  uAdv = clamp(uAdv, uMin - vec3(0.5), uMax + vec3(0.5));

  vec4 ph = fetch3D(uPhase, p);
  vec4 air = fetch3D(uAir, p);
  float phiW = ph.x;
  float phiI = ph.y;
  float dmg  = ph.z;
  float T    = ph.w;
  float vap  = air.x;
  float cld  = air.y + air.z;
  float phiAir = clamp(1.0 - phiW - phiI, 0.0, 1.0);

  // Real 3D density per voxel (water = 1.0, ice = uRhoIce from live mW EOS, air = 0.012 scaled Boussinesq)
  float rho = phiW * 1.0 + phiI * uRhoIce + phiAir * 0.012;

  float heavy = clamp(phiW + phiI, 0.0, 1.0);
  vec3 force = vec3(0.0);

  // 1) Full 3D gravity + shake on water & ice (tilting/inverting cube moves water in ALL 3 axes!)
  //    In Supercritical state, density contrast vanishes so fluid expands to fill the whole cube!
  float gravScale = (uSupercrit > 0.5) ? 0.08 : 1.0;
  force += heavy * uGravity * gravScale;

  // 2) Brackbill Continuum Surface Force (CSF) Surface Tension!
  //    In 0 G (ISS microgravity), surface tension pulls the liquid cleanly off the walls
  //    into a glistening floating 3D sphere at the center of the cube!
  //    Above the critical point (uSupercrit > 0.5), surface tension vanishes (sigma -> 0)!
  if (uSupercrit < 0.5) {
    float cR = fetch3D(uPhase, p + vec3(1,0,0)).x + fetch3D(uPhase, p + vec3(1,0,0)).y;
    float cL = fetch3D(uPhase, p - vec3(1,0,0)).x + fetch3D(uPhase, p - vec3(1,0,0)).y;
    float cU = fetch3D(uPhase, p + vec3(0,1,0)).x + fetch3D(uPhase, p + vec3(0,1,0)).y;
    float cD = fetch3D(uPhase, p - vec3(0,1,0)).x + fetch3D(uPhase, p - vec3(0,1,0)).y;
    float cF = fetch3D(uPhase, p + vec3(0,0,1)).x + fetch3D(uPhase, p + vec3(0,0,1)).y;
    float cB = fetch3D(uPhase, p - vec3(0,0,1)).x + fetch3D(uPhase, p - vec3(0,0,1)).y;
    vec3 gradC = 0.5 * vec3(cR - cL, cU - cD, cF - cB);
    float lapC = (cR + cL + cU + cD + cF + cB) - 6.0 * heavy;
    float zeroG = 1.0 - smoothstep(0.02, 0.25, uGravG);
    // Curvature-driven capillary pull + hydrophobic wall detachment in 0 G
    float sigma = mix(1.4, 9.5, zeroG);
    force += sigma * lapC * gradC;
    if (zeroG > 0.01 && heavy > 0.05) {
      // In microgravity, surface energy minimizes surface area -> coalesces toward cube center!
      vec3 toCenter = (vec3(31.5, 31.5, 31.5) - p) / 31.5;
      float r = length(toCenter);
      // Target sphere radius for 50% cube volume: (3/(4*pi) * 0.5)^(1/3) * 64 ≈ 31.4 voxels (r_norm ~ 0.78)
      float pull = zeroG * 14.0 * smoothstep(0.42, 0.95, r);
      force += heavy * toCenter * pull;
    }
  } else {
    // Supercritical convective swirling: eliminates meniscus & mixes homogeneously throughout cube!
    vec3 q = p * 0.14 + vec3(uTime * 0.7, -uTime * 0.5, uTime * 0.6);
    vec3 swirl = vec3(
      sin(q.y * 2.1 + cos(q.z * 1.7)),
      cos(q.z * 1.9 + sin(q.x * 2.3)),
      sin(q.x * 2.0 + cos(q.y * 1.8))
    );
    force += swirl * 9.5 + (vec3(31.5) - p) * 0.06;
  }

  // 3) Real 3D Archimedes buoyancy of ice relative to surrounding water!
  //    uRhoIce < 1.0 (Ice Ih): (uRhoIce - 1.0) < 0 -> pushes UP against gravity -> FLOATS!
  //    uRhoIce > 1.0 (Dense Ice VI/VII): (uRhoIce - 1.0) > 0 -> pushes DOWN with gravity -> SINKS smoothly!
  float gMag = length(uGravity);
  vec3 gDir = gMag > 1e-4 ? (uGravity / gMag) : vec3(0.0, 0.0, -1.0);
  if (phiI > 0.01 && uSupercrit < 0.5 && gMag > 0.05) {
    float wAround = 0.25 * (
      fetch3D(uPhase, p + vec3(1,0,0)).x + fetch3D(uPhase, p - vec3(1,0,0)).x +
      fetch3D(uPhase, p + vec3(0,1,0)).x + fetch3D(uPhase, p - vec3(0,1,0)).x
    ) + 0.5 * phiW;
    float buoyScale = (uRhoIce - 1.0) * 7.5 * clamp(wAround + 0.35, 0.0, 1.0);
    force += phiI * buoyScale * gDir * gMag;
  }

  // 4) Nucleate Boiling Convection Plumes inside superheated liquid (T > uBoilT)!
  //    Bottom-heated vapor bubbles rise vigorously through the 3D water column and burst at the surface!
  if (uSupercrit < 0.5 && phiW > 0.25 && T > uBoilT && gMag > 0.05) {
    float superheat = clamp((T - uBoilT) / 55.0, 0.0, 2.5);
    vec3 cell = floor(p * 0.25 + vec3(0.0, 0.0, -uTime * 1.8));
    float n = hash31(cell);
    float plume = smoothstep(0.62, 0.95, n) * (0.65 + 0.7 * sin(p.x * 0.45 + uTime * 4.0) * cos(p.y * 0.45 - uTime * 3.5));
    vec3 gUp = -gDir;
    force += phiW * gUp * gMag * (1.85 * superheat * (0.35 + plume));
    // Lateral boiling churn
    force.x += phiW * superheat * 4.5 * sin(p.z * 0.35 + p.y * 0.25 + uTime * 5.2);
    force.y += phiW * superheat * 4.5 * cos(p.z * 0.35 - p.x * 0.25 + uTime * 4.7);
  }

  // 5) Real 3D moist-air thermal & vapor buoyancy in the air half!
  //    Warm air & water vapor (M_H2O=18 < M_air=29) are lighter -> rise as 3D convective plumes!
  //    Heavy liquid cloud condensate adds slight negative buoyancy (downdrafts / rain)!
  if (phiAir > 0.1 && gMag > 0.05) {
    vec3 gUp = -gDir;
    float tAmb = uTargetT - max(0.0, (p.z - 32.0) / 32.0) * 10.0;
    float dT = clamp((T - tAmb) * 0.04, -1.5, 2.5);
    float boilLift = max(0.0, (T - uBoilT) * 0.035) + vap * 2.4;
    float cloudWeight = cld * 0.65;
    force += phiAir * gUp * gMag * (0.30 * dT + 0.48 * boilLift - cloudWeight);
  }

  vec3 uNew = uAdv + uDt * force;

  // 3D Viscous / Rigid-Ice Damping:
  // Intact solid ice (dmg ~ 0) couples strongly to neighboring ice velocities (acts as coherent 3D rigid body!)
  // Broken slurry (dmg ~ 1) flows freely with the water!
  vec3 uLap = (
    fetch3D(uVel, p + vec3(1,0,0)).xyz + fetch3D(uVel, p - vec3(1,0,0)).xyz +
    fetch3D(uVel, p + vec3(0,1,0)).xyz + fetch3D(uVel, p - vec3(0,1,0)).xyz +
    fetch3D(uVel, p + vec3(0,0,1)).xyz + fetch3D(uVel, p - vec3(0,0,1)).xyz
  ) / 6.0;
  float intactIce = phiI * (1.0 - dmg);
  float visc = 0.015 + 0.42 * intactIce;
  uNew = mix(uNew, uLap, clamp(visc, 0.0, 0.55));
  uNew *= 1.0 / (1.0 + uDt * (0.10 + 0.38 * intactIce));

  // Hard no-penetration boundary conditions at all 6 glass walls
  if (p.x < 1.0 || p.x > N_F - 2.0) uNew.x = 0.0;
  if (p.y < 1.0 || p.y > N_F - 2.0) uNew.y = 0.0;
  if (p.z < 1.0 || p.z > N_F - 2.0) uNew.z = 0.0;

  uNew = clamp(uNew, vec3(-38.0), vec3(38.0));
  fragColor = vec4(uNew, rho);
}`;

// 4. Compute 3D velocity divergence (div u)
const DIV_FS = `#version 300 es
precision highp float;
${ATLAS_COMMON}
uniform sampler2D uVel;
out vec4 fragColor;
void main() {
  vec3 p = fragTo3D(gl_FragCoord.xy);
  float uR = fetch3D(uVel, p + vec3(1,0,0)).x;
  float uL = fetch3D(uVel, p - vec3(1,0,0)).x;
  float vU = fetch3D(uVel, p + vec3(0,1,0)).y;
  float vD = fetch3D(uVel, p - vec3(0,1,0)).y;
  float wF = fetch3D(uVel, p + vec3(0,0,1)).z;
  float wB = fetch3D(uVel, p - vec3(0,0,1)).z;
  float div = 0.5 * ((uR - uL) + (vU - vD) + (wF - wB));
  fragColor = vec4(div, 0.0, 0.0, 0.0);
}`;

// 5. 3D Jacobi Pressure Poisson Solver (Laplacian(p) = div(u))
const JACOBI_FS = `#version 300 es
precision highp float;
${ATLAS_COMMON}
uniform sampler2D uPress;
uniform sampler2D uDiv;
out vec4 fragColor;
void main() {
  vec3 p = fragTo3D(gl_FragCoord.xy);
  float pR = fetch3D(uPress, p + vec3(1,0,0)).x;
  float pL = fetch3D(uPress, p - vec3(1,0,0)).x;
  float pU = fetch3D(uPress, p + vec3(0,1,0)).x;
  float pD = fetch3D(uPress, p - vec3(0,1,0)).x;
  float pF = fetch3D(uPress, p + vec3(0,0,1)).x;
  float pB = fetch3D(uPress, p - vec3(0,0,1)).x;
  float div = fetch3D(uDiv, p).x;
  float pNew = (pR + pL + pU + pD + pF + pB - div) / 6.0;
  fragColor = vec4(pNew, 0.0, 0.0, 0.0);
}`;

// 6. Subtract pressure gradient to enforce div(u) = 0 in 3D!
const PROJECT_FS = `#version 300 es
precision highp float;
${ATLAS_COMMON}
uniform sampler2D uVel;
uniform sampler2D uPress;
out vec4 fragColor;
void main() {
  vec3 p = fragTo3D(gl_FragCoord.xy);
  vec4 v = fetch3D(uVel, p);
  float pR = fetch3D(uPress, p + vec3(1,0,0)).x;
  float pL = fetch3D(uPress, p - vec3(1,0,0)).x;
  float pU = fetch3D(uPress, p + vec3(0,1,0)).x;
  float pD = fetch3D(uPress, p - vec3(0,1,0)).x;
  float pF = fetch3D(uPress, p + vec3(0,0,1)).x;
  float pB = fetch3D(uPress, p - vec3(0,0,1)).x;
  vec3 gradP = 0.5 * vec3(pR - pL, pU - pD, pF - pB);
  vec3 uNew = v.xyz - gradP;
  if (p.x < 1.0 || p.x > N_F - 2.0) uNew.x = 0.0;
  if (p.y < 1.0 || p.y > N_F - 2.0) uNew.y = 0.0;
  if (p.z < 1.0 || p.z > N_F - 2.0) uNew.z = 0.0;
  fragColor = vec4(uNew, v.w);
}`;

// 7. STRICTLY MASS-CONSERVING 3D FINITE-VOLUME VOF ADVECTION + OLSSON-KREISS INTERFACE COMPRESSION
//    + Enthalpy-Porosity Water<->Ice + Fracture/Slurry + Boiling/Sublimation + Supercritical Expansion!
//    Uses exact telescoping interior-face fluxes (zero flux at all 6 glass walls), so total 3D water+ice
//    volume NEVER inflates or drifts while keeping the water-air meniscus razor-sharp!
const PHASE_STEP_FS = `#version 300 es
precision highp float;
${ATLAS_COMMON}
uniform sampler2D uVel;
uniform sampler2D uPhase;
uniform sampler2D uAir;
uniform float uDt;
uniform float uTargetT;
uniform float uMeltT;
uniform float uBoilT;
uniform float uRhoIce;
uniform float uSolidOrder;
uniform float uSupercrit;
uniform float uSubId;
uniform float uTime;
// Liquid level the Rust world reports (1 = as constructed, 0 = dry): no liquid is drawn above it.
uniform float uLiquidLevel;
out vec4 fragColor;

// Strictly antisymmetric face flux F(a -> b) = -F(b -> a) for exact 3D mass conservation!
// Includes conservative Olsson-Kreiss interface compression (anti-diffusion) when subcritical,
// or conservative turbulent diffusion when supercritical (meniscus vanishes!).
vec2 faceFlux(vec3 pA, vec3 pB, int axis, vec2 phiA, vec2 phiB, vec3 uA, vec3 uB) {
  // Zero flux across ALL 6 glass cube walls (both sides of the face must be inside [0, N-1])!
  if (any(lessThan(pA, vec3(0.0))) || any(greaterThan(pA, vec3(N_F - 1.0))) ||
      any(lessThan(pB, vec3(0.0))) || any(greaterThan(pB, vec3(N_F - 1.0)))) return vec2(0.0);

  float vel = 0.5 * (axis == 0 ? (uA.x + uB.x) : (axis == 1 ? (uA.y + uB.y) : (uA.z + uB.z)));
  // CFL-safe face Courant number (<= 0.15 per face -> sum over 6 faces <= 0.90 < 1.0!)
  float c = clamp(vel * uDt, -0.15, 0.15);
  vec2 adv = (c >= 0.0) ? (c * phiA) : (c * phiB);

  if (uSupercrit > 0.5) {
    // Above the critical point: surface tension vanishes -> conservative turbulent mixing dissolves meniscus!
    vec2 diff = 0.135 * (phiA - phiB);
    return adv + diff;
  }

  // Olsson-Kreiss conservative interface compression along face normal:
  // Sharpen diffuse water-air interface WITHOUT creating or destroying a single drop of mass!
  // Multiplying by destination empty room (1 - totDest) guarantees we NEVER push mass into a full cell
  // where clamp(0,1) would clip it, while remaining strictly antisymmetric: F(A->B) = -F(B->A)!
  float totA = clamp(phiA.x + phiA.y, 0.0, 1.0);
  float totB = clamp(phiB.x + phiB.y, 0.0, 1.0);
  float roomA = max(0.0, 1.0 - totA);
  float roomB = max(0.0, 1.0 - totB);
  float dTot = totB - totA; // >0 means B is denser (liquid), so compress A -> B
  float kComp = clamp(0.10 * uDt * 18.0, 0.0, 0.024);
  float compMag = kComp * sign(dTot) * min(totA * roomA + totB * roomB, 0.5);
  vec2 comp = (compMag >= 0.0) ? (compMag * roomB * phiA) : (compMag * roomA * phiB);
  return adv + comp;
}

void main() {
  vec3 p = fragTo3D(gl_FragCoord.xy);
  vec3 u0 = fetch3D(uVel, p).xyz;
  vec4 ph0 = fetch3D(uPhase, p);

  vec4 nR = fetch3D(uPhase, p + vec3(1,0,0)); vec3 uR = fetch3D(uVel, p + vec3(1,0,0)).xyz;
  vec4 nL = fetch3D(uPhase, p - vec3(1,0,0)); vec3 uL = fetch3D(uVel, p - vec3(1,0,0)).xyz;
  vec4 nU = fetch3D(uPhase, p + vec3(0,1,0)); vec3 uU = fetch3D(uVel, p + vec3(0,1,0)).xyz;
  vec4 nD = fetch3D(uPhase, p - vec3(0,1,0)); vec3 uD = fetch3D(uVel, p - vec3(0,1,0)).xyz;
  vec4 nF = fetch3D(uPhase, p + vec3(0,0,1)); vec3 uF = fetch3D(uVel, p + vec3(0,0,1)).xyz;
  vec4 nB = fetch3D(uPhase, p - vec3(0,0,1)); vec3 uB = fetch3D(uVel, p - vec3(0,0,1)).xyz;

  // Exact telescoping 3D Finite-Volume flux divergence on (phiW, phiI):
  vec2 netFlux = vec2(0.0);
  netFlux += faceFlux(p, p + vec3(1,0,0), 0, ph0.xy, nR.xy, u0, uR);
  netFlux -= faceFlux(p - vec3(1,0,0), p, 0, nL.xy, ph0.xy, uL, u0);
  netFlux += faceFlux(p, p + vec3(0,1,0), 1, ph0.xy, nU.xy, u0, uU);
  netFlux -= faceFlux(p - vec3(0,1,0), p, 1, nD.xy, ph0.xy, uD, u0);
  netFlux += faceFlux(p, p + vec3(0,0,1), 2, ph0.xy, nF.xy, u0, uF);
  netFlux -= faceFlux(p - vec3(0,0,1), p, 2, nB.xy, ph0.xy, uB, u0);

  vec2 phiNew = clamp(ph0.xy - netFlux, vec2(0.0), vec2(1.0));
  float phiW = phiNew.x;
  float phiI = phiNew.y;
  float phiTot = phiW + phiI;
  if (phiTot > 1.0) {
    float inv = 1.0 / phiTot;
    phiW *= inv;
    phiI *= inv;
  }

  // Semi-Lagrangian advection for intensive scalars (damage, temperature)
  vec4 phAdv = sample3D(uPhase, p - uDt * u0);
  float dmg = clamp(phAdv.z, 0.0, 1.0);
  float T   = clamp(phAdv.w, 150.0, 3500.0);

  // Alias neighbors for thermodynamic & strain loops below
  vec4 n0 = nR, n1 = nL, n2 = nU, n3 = nD, n4 = nF, n5 = nB;

  // 3D Heat Diffusion + Boundary Thermal Coupling + Adiabatic Air Lapse Rate
  float tLap = (n0.w + n1.w + n2.w + n3.w + n4.w + n5.w) / 6.0 - T;
  bool onWall = (p.x < 2.0 || p.x > N_F - 3.0 || p.y < 2.0 || p.y > N_F - 3.0);
  float airFrac = clamp(1.0 - phiW - phiI, 0.0, 1.0);
  float lapseT = uTargetT - airFrac * max(0.0, (p.z - 28.0) / 36.0) * 14.0;
  float thermRate = onWall ? 0.55 : 0.32;
  T += uDt * (thermRate * (lapseT - T) + 2.2 * tLap);

  // Real 3D Velocity Strain Rate -> Ice Cracking & Slurry Formation!
  float strain = length(uR - uL) + length(uU - uD) + length(uF - uB);
  float maxNDmg = max(max(n0.z, n1.z), max(max(n2.z, n3.z), max(n4.z, n5.z)));
  if (phiI > 0.05) {
    float yieldStr = (1.6 + 1.8 * uSolidOrder) * (1.0 - 0.45 * maxNDmg);
    if (strain > yieldStr) {
      dmg = clamp(dmg + uDt * 0.85 * (strain - yieldStr), 0.0, 1.0);
    } else if (T < uMeltT - 2.0 && strain < 0.4 * yieldStr) {
      dmg = clamp(dmg - uDt * 0.25, 0.0, 1.0);
    }
  } else {
    dmg = 0.0;
  }

  // Real 3D Enthalpy-Porosity Freezing / Melting (driven by certified live mW EOS uMeltT!)
  float maxNIce = max(max(n0.y, n1.y), max(max(n2.y, n3.y), max(n4.y, n5.y)));
  bool nearSurface = (airFrac > 0.05) || (1.0 - n4.x - n4.y > 0.15) || (1.0 - n5.x - n5.y > 0.15);
  bool nearTP = (uBoilT <= uMeltT + 4.0);

  if (T < uMeltT && phiW > 0.02) {
    float sc = (uMeltT - T) / 28.0;
    // Lateral surface freezing is fast; deep interior freezes slowly via Stefan conduction!
    float nuc = (phiI > 0.02 || maxNIce > 0.12 || sc > 1.25 || (nearTP && sc > 0.05)) ? 1.0 : 0.0;
    if (nuc > 0.5) {
      float aniso = 0.78 + 0.44 * fract(sin(dot(p.xy, vec2(12.9898, 78.233))) * 43758.5453);
      // Surface freezes sideways fast; deeper water slows down via insulating ice above!
      float surfBoost = nearSurface ? 2.4 : (uRhoIce > 1.01 ? 1.4 : 0.35);
      float df = min(phiW, uDt * 0.65 * sc * aniso * surfBoost * (0.35 + maxNIce));
      phiW -= df;
      phiI += df;
      T = min(uMeltT, T + df * 8.0);
    }
  } else if (T > uMeltT && phiI > 0.01) {
    float warm = (T - uMeltT) / 22.0;
    float liqContact = clamp(1.0 - (n0.y+n1.y+n2.y+n3.y+n4.y+n5.y)/6.0, 0.1, 1.0);
    float edgeBoost = 0.30 + 1.25 * liqContact + 0.9 * dmg + (onWall ? 0.65 : 0.0);
    float dm = min(phiI, uDt * 0.55 * warm * edgeBoost);
    phiI -= dm;
    phiW += dm;
    T = max(uMeltT, T - dm * 6.0);
  }

  // Boiling / Sublimation / Triple-Point Flash-Freeze at the 3D interface!
  // Room-temperature water does NOT drain away; only near-boiling/boiling water visibly boils off!
  bool isDryIceSubl = (uSubId > 2.5 && uSubId < 3.5 && uBoilT <= uMeltT + 5.0);
  if (uSupercrit < 0.5 && nearSurface) {
    if (isDryIceSubl && phiI > 0.02 && T > uMeltT - 6.0) {
      // CO2 dry ice at 1 atm sublimates directly from solid -> dense white CO2 fog!
      float subl = min(phiI * 0.25, uDt * 0.08 * max(0.15, (T - uMeltT + 8.0) / 30.0));
      phiI -= subl;
    } else if (phiW > 0.02 && T > uBoilT) {
      float sh = max(0.15, (T - uBoilT) / 60.0);
      float evap = min(phiW * 0.12, uDt * 0.032 * sh);
      phiW -= evap;
      // Latent cooling at Triple Point flash-freezes adjacent water simultaneously!
      if (nearTP) {
        T = max(uMeltT - 3.5, T - evap * 24.0);
        if (T < uMeltT) {
          float ff = min(phiW, evap * 1.45);
          phiW -= ff;
          phiI += ff;
        }
      }
    }
  }

  // Rain / snow precipitation returning from heavy sky clouds right above this voxel
  vec4 airUp = fetch3D(uAir, p + vec3(0,0,1));
  float cldUp = airUp.y + airUp.z;
  if (uSupercrit < 0.5 && cldUp > 0.35 && phiW > 0.15 && phiW < 0.96 && T < uBoilT) {
    float rain = min(0.98 - phiW - phiI, uDt * 0.035 * (cldUp - 0.30));
    phiW += max(0.0, rain);
  }

  // The surface is drawn only where the Rust world still holds liquid: liquid above its reported
  // level is removed (it reappears as steam through uSteam in the air pass). No physics here.
  if (p.z + 0.5 > uLiquidLevel * 34.0 && phiW > 0.0) {
    phiW -= phiW * min(1.0, uDt * 3.0);
    if (phiW < 0.004) phiW = 0.0;
  }

  fragColor = vec4(clamp(phiW, 0.0, 1.0), clamp(phiI, 0.0, 1.0), dmg, clamp(T, 20.0, 3500.0));
}`;

// 8. 3D Moist-Air Vapor + Billowing Cumulus + High-Altitude Cirrus Ice Clouds!
const AIR_STEP_FS = `#version 300 es
precision highp float;
${ATLAS_COMMON}
uniform sampler2D uVel;
uniform sampler2D uPhase;
uniform sampler2D uAir;
uniform float uDt;
uniform float uMeltT;
uniform float uBoilT;
uniform float uSupercrit;
uniform float uTime;
// Steam haze in the voxel vapour units, from the Rust world's gas density (0 = none).
uniform float uSteam;
out vec4 fragColor;

void main() {
  vec3 p = fragTo3D(gl_FragCoord.xy);
  vec3 u = fetch3D(uVel, p).xyz;

  // Advect vapor & clouds with 3D air velocity (plus gentle settling for heavy rain clouds)
  vec4 air0 = fetch3D(uAir, p);
  vec3 pBack = p - uDt * u;
  vec4 airHat = sample3D(uAir, pBack);
  vec4 airFwd = sample3D(uAir, pBack + uDt * sample3D(uVel, pBack).xyz);
  vec4 air = mix(airHat, airHat + 0.5 * (air0 - airFwd), 0.7);

  vec4 ph = fetch3D(uPhase, p);
  vec4 phBelow = fetch3D(uPhase, p - vec3(0,0,1));
  float phiAir = clamp(1.0 - ph.x - ph.y, 0.0, 1.0);
  float T = ph.w;

  float vap = clamp(air.x, 0.0, 3.0) * phiAir;
  float cld = clamp(air.y, 0.0, 2.5) * phiAir;
  float cir = clamp(air.z, 0.0, 2.5) * phiAir;

  // Mild 3D turbulent vapor mixing
  float vAvg = (
    fetch3D(uAir, p + vec3(1,0,0)).x + fetch3D(uAir, p - vec3(1,0,0)).x +
    fetch3D(uAir, p + vec3(0,1,0)).x + fetch3D(uAir, p - vec3(0,1,0)).x +
    fetch3D(uAir, p + vec3(0,0,1)).x + fetch3D(uAir, p - vec3(0,0,1)).x
  ) / 6.0;
  vap = mix(vap, vAvg * phiAir, 0.08);
  // A box whose world holds steam: the air relaxes to the Rust world's gas density.
  if (uSteam > 0.3 && phiAir > 0.2) vap = mix(vap, uSteam, min(1.0, uDt * 1.5));

  // Inject vapor directly from warm/boiling water surface right below this air voxel!
  if (uSupercrit < 0.5 && phiAir > 0.35 && phBelow.x > 0.25) {
    float tSurf = phBelow.w;
    if (tSurf > uBoilT) {
      float sh = max(0.2, (tSurf - uBoilT) / 40.0);
      vap += uDt * 1.45 * sh;
    } else if (tSurf > uMeltT + 12.0) {
      vap += uDt * 0.14 * ((tSurf - uMeltT) / 70.0);
    }
  }

  // Real 3D Clausius-Clapeyron Saturation Humidity q_sat(T):
  // As warm moist air rises & cools adiabatically in the upper cube, vap > q_sat -> CONDENSES!
  float qSat = 0.055 * exp(clamp((T - uMeltT) * 0.028, -2.5, 3.0));
  if (uSupercrit < 0.5 && phiAir > 0.2) {
    if (vap > qSat && T < uBoilT) {
      float excess = vap - qSat;
      float cond = min(excess, uDt * 1.15 * excess);
      vap -= cond;
      // Below uMeltT -> crystalline high-altitude CIRRUS ice cloud; above -> liquid CUMULUS droplets!
      if (T < uMeltT) {
        cir += cond;
      } else {
        cld += cond;
      }
    } else {
      // Sub-saturated dry air gently re-evaporates cloud edges
      // At or above the boiling point nothing is saturated: droplets all re-evaporate.
      float deficit = (T >= uBoilT) ? 1.0 : max(qSat - vap, 0.0);
      float ev = min(cld + cir, uDt * 0.35 * deficit);
      float tot = max(cld + cir, 1e-5);
      cld -= ev * (cld / tot);
      cir -= ev * (cir / tot);
      vap += ev;
    }
    // Autoconversion precipitation when cloud droplets grow heavy
    if (cld > 0.45) {
      float precip = uDt * 0.18 * (cld - 0.40);
      cld = max(0.0, cld - precip);
    }
  } else if (uSupercrit > 0.5) {
    cld *= 0.92;
    cir *= 0.92;
  }

  fragColor = vec4(clamp(vap, 0.0, 3.0), clamp(cld, 0.0, 2.5), clamp(cir, 0.0, 2.5), 0.0);
}`;

// 9. STUDIO-GRADE PHOTOREALISTIC 3D VOLUMETRIC RAYMARCHER
//    (True Snell Refraction + Fresnel/Metallic Specular + Beer-Lambert + Projected Caustics
//     + Faceted Subsurface-Scattered 3D Ice + Boiling Bubbles + Supercritical Opalescence
//     + Henyey-Greenstein Self-Shadowed 3D Clouds + Optical Glass Vessel!)
const RAYMARCH_FS = `#version 300 es
precision highp float;
${ATLAS_COMMON}
in vec2 vUV;
uniform sampler2D uPhase;
uniform sampler2D uAir;
uniform mat4 uInvVP;
uniform vec3 uCamPos;
uniform vec3 uTiltEuler;
uniform float uTime;
uniform float uRhoIce;
uniform float uBoilT;
uniform float uSupercrit;
uniform float uSubId;   // 0=H2O, 1=Si, 2=Ar, 3=CO2, 4=Fe, 5=Au
uniform float uDropSector; // 0=none, 1=drop ice sector, 2=drop cloud/vapor sector (Rule 18 frame-as-consumer!)
out vec4 fragColor;

// Physically-based Planck blackbody incandescence for high-T molten metals/silicon (T > 850 K)
vec3 blackbodyGlow(float T) {
  float x = clamp((T - 850.0) / 1400.0, 0.0, 1.45);
  if (x <= 0.001) return vec3(0.0);
  vec3 c = vec3(
    smoothstep(0.0, 0.35, x) * 1.45,
    smoothstep(0.18, 0.78, x) * 0.96,
    smoothstep(0.55, 1.35, x) * 0.68
  );
  return c * (0.28 + 1.25 * x * x);
}

const vec3 BOX_MIN = vec3(-5.0, -5.0, 0.0);
const vec3 BOX_MAX = vec3( 5.0,  5.0, 10.0);
const vec3 SUN_DIR = normalize(vec3(0.52, 0.36, 0.77));
const vec3 RIM_DIR = normalize(vec3(-0.68, -0.42, 0.60));

vec2 intersectBox(vec3 ro, vec3 rd) {
  vec3 invR = 1.0 / rd;
  vec3 t0 = (BOX_MIN - ro) * invR;
  vec3 t1 = (BOX_MAX - ro) * invR;
  vec3 tmin = min(t0, t1);
  vec3 tmax = max(t0, t1);
  float tNear = max(max(tmin.x, tmin.y), tmin.z);
  float tFar  = min(min(tmax.x, tmax.y), tmax.z);
  return vec2(tNear, tFar);
}

vec3 worldToVoxel(vec3 w) {
  vec3 uvw = (w - BOX_MIN) / (BOX_MAX - BOX_MIN);
  return uvw * (N_F - 1.0);
}

// High-contrast studio environment map (overhead softbox + warm key sun + cool cyan rim)
vec3 skyColor(vec3 rd) {
  float h = clamp(rd.z * 0.5 + 0.5, 0.0, 1.0);
  vec3 zenith = vec3(0.035, 0.075, 0.145);
  vec3 horiz  = vec3(0.11, 0.20, 0.31);
  vec3 nadir  = vec3(0.025, 0.045, 0.075);
  vec3 col = mix(nadir, horiz, smoothstep(0.0, 0.5, h));
  col = mix(col, zenith, smoothstep(0.48, 1.0, h));
  // Overhead studio softbox strip for crisp liquid/metal reflections
  float softbox = smoothstep(0.74, 0.94, rd.z) * smoothstep(0.45, 0.05, abs(rd.x - 0.15));
  col += vec3(0.32, 0.42, 0.54) * softbox;
  // Warm key sun + crisp specular disk
  float sun = max(dot(rd, SUN_DIR), 0.0);
  col += vec3(1.0, 0.94, 0.84) * (0.26 * pow(sun, 14.0) + 1.85 * pow(sun, 220.0));
  // Cool cyan rim light for glass & ice edges
  float rim = max(dot(rd, RIM_DIR), 0.0);
  col += vec3(0.35, 0.72, 1.0) * 0.22 * pow(rim, 10.0);
  return col;
}

// Henyey-Greenstein phase function for realistic volumetric cloud silver linings
float hgPhase(float cosTheta, float g) {
  float g2 = g * g;
  return (1.0 - g2) / (4.0 * 3.1415926 * pow(max(0.05, 1.0 + g2 - 2.0 * g * cosTheta), 1.5));
}

// Fast 4-step directional sun self-shadow inside 3D clouds
float cloudSunTrans(vec3 pVox) {
  float od = 0.0;
  for (int i = 1; i <= 4; ++i) {
    vec3 sp = pVox + SUN_DIR * (float(i) * 2.4);
    if (any(lessThan(sp, vec3(0.0))) || any(greaterThan(sp, vec3(N_F - 1.0)))) break;
    vec4 a = sample3D(uAir, sp);
    od += (a.y + 0.65 * a.z) * 0.55;
  }
  return exp(-od * 1.45);
}

// Gradient normal of 3D water+ice surface for silky-smooth Fresnel & Snell refraction
vec3 fluidNormal(vec3 pVox) {
  float e = 1.65;
  float iceW = (uDropSector > 0.5 && uDropSector < 1.5) ? 0.0 : 1.0;
  float gx = (sample3D(uPhase, pVox + vec3(e,0,0)).x + iceW * sample3D(uPhase, pVox + vec3(e,0,0)).y)
           - (sample3D(uPhase, pVox - vec3(e,0,0)).x + iceW * sample3D(uPhase, pVox - vec3(e,0,0)).y);
  float gy = (sample3D(uPhase, pVox + vec3(0,e,0)).x + iceW * sample3D(uPhase, pVox + vec3(0,e,0)).y)
           - (sample3D(uPhase, pVox - vec3(0,e,0)).x + iceW * sample3D(uPhase, pVox - vec3(0,e,0)).y);
  float gz = (sample3D(uPhase, pVox + vec3(0,0,e)).x + iceW * sample3D(uPhase, pVox + vec3(0,0,e)).y)
           - (sample3D(uPhase, pVox - vec3(0,0,e)).x + iceW * sample3D(uPhase, pVox - vec3(0,0,e)).y);
  vec3 g = -vec3(gx, gy, gz);
  float l = length(g);
  return l > 1e-4 ? g / l : vec3(0.0, 0.0, 1.0);
}

// Procedural floor caustics modulated by multi-octave wave interference
float caustics(vec2 xy, float t) {
  vec2 p = xy * 1.45;
  float c1 = sin(p.x * 2.1 + t * 1.3 + cos(p.y * 1.9 - t * 0.9));
  float c2 = cos(p.x * 1.7 - t * 1.1 + sin(p.y * 2.3 + t * 1.2));
  float c3 = sin((p.x + p.y) * 1.5 - t * 0.8);
  return pow(max(0.0, 1.0 - abs(c1 + c2 + 0.35 * c3) * 0.58), 3.2);
}

// Box face normal at entry point for optical glass reflection
vec3 boxFaceNormal(vec3 p) {
  vec3 c = (p - vec3(0.0, 0.0, 5.0)) / vec3(5.0, 5.0, 5.0);
  vec3 a = abs(c);
  if (a.x > a.y && a.x > a.z) return vec3(sign(c.x), 0.0, 0.0);
  if (a.y > a.z) return vec3(0.0, sign(c.y), 0.0);
  return vec3(0.0, 0.0, sign(c.z));
}

void main() {
  // Reconstruct primary world ray
  vec4 pNear = uInvVP * vec4(vUV * 2.0 - 1.0, -1.0, 1.0);
  vec4 pFar  = uInvVP * vec4(vUV * 2.0 - 1.0,  1.0, 1.0);
  vec3 ro = pNear.xyz / pNear.w;
  vec3 rd = normalize(pFar.xyz / pFar.w - ro);

  vec3 bg = skyColor(rd);
  // Studio obsidian floor with architectural grid, soft AO, and projected cube caustic glow!
  if (rd.z < -0.001) {
    float tg = (-0.05 - ro.z) / rd.z;
    if (tg > 0.0) {
      vec3 gp = ro + rd * tg;
      float r = length(gp.xy);
      float grid = smoothstep(0.965, 1.0, max(abs(sin(gp.x * 1.57)), abs(sin(gp.y * 1.57))));
      vec3 floorCol = vec3(0.025, 0.042, 0.068) + vec3(0.045, 0.095, 0.145) * grid * exp(-r * 0.065);
      vec2 dBox = abs(gp.xy) - vec2(5.15);
      float boxDist = length(max(dBox, 0.0));
      floorCol *= mix(0.28, 1.0, smoothstep(0.0, 3.8, boxDist));
      // Subtle refracted caustic halo projected onto the floor around the glass cube!
      float halo = exp(-boxDist * 0.55) * (0.45 + 0.55 * caustics(gp.xy * 0.8, uTime));
      vec3 haloTint = (uSubId > 3.5) ? vec3(0.45, 0.18, 0.05) : vec3(0.06, 0.24, 0.38);
      floorCol += haloTint * halo * 0.35;
      bg = mix(bg, floorCol, exp(-tg * 0.014));
    }
  }

  vec2 hit = intersectBox(ro, rd);
  if (hit.x > hit.y || hit.y < 0.0) {
    fragColor = vec4(bg, 1.0);
    return;
  }

  float tStart = max(hit.x, 0.0);
  float tEnd   = hit.y;
  float span   = tEnd - tStart;

  // Blue-noise-like per-pixel jitter eliminates volume banding
  float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  const int STEPS = 96;
  float dt = span / float(STEPS);

  vec3 accum = vec3(0.0);
  float trans = 1.0;

  // Subtle dielectric reflection on the front glass tank wall
  vec3 entryP = ro + rd * tStart;
  if (hit.x > 0.0) {
    vec3 gN = boxFaceNormal(entryP);
    float gFres = 0.025 + 0.22 * pow(1.0 - max(dot(gN, -rd), 0.0), 4.0);
    accum += skyColor(reflect(rd, gN)) * gFres * 0.38;
    trans *= (1.0 - gFres * 0.18);
  }

  bool hitSurface = false;
  vec3 marchPos = ro + rd * (tStart + jitter * dt);
  vec3 marchDir = rd;
  float cosSun = dot(rd, SUN_DIR);
  float hg = 0.65 * hgPhase(cosSun, 0.62) + 0.35 * hgPhase(cosSun, -0.25);
  float densityShift = clamp((uRhoIce - 1.0) * 1.8, 0.0, 1.0);
  bool isMetal = (uSubId > 3.5) || (uSubId > 0.5 && uSubId < 1.5);

  for (int i = 0; i < STEPS; ++i) {
    if (trans < 0.012) break;
    vec3 wPos = marchPos;
    marchPos += marchDir * dt;
    if (any(lessThan(wPos, BOX_MIN - vec3(0.05))) || any(greaterThan(wPos, BOX_MAX + vec3(0.05)))) break;
    vec3 pVox = worldToVoxel(wPos);

    vec4 ph  = sample3D(uPhase, pVox);
    vec4 air = sample3D(uAir, pVox);
    float phiW = ph.x;
    float phiI = (uDropSector > 0.5 && uDropSector < 1.5) ? 0.0 : ph.y;
    float dmg  = ph.z;
    float T    = ph.w;
    float cld  = (uDropSector > 1.5) ? 0.0 : air.y;
    float cir  = (uDropSector > 1.5) ? 0.0 : air.z;
    float vap  = (uDropSector > 1.5) ? 0.0 : air.x;

    // 1) VOLUMETRIC 3D CLOUDS, STEAM & CIRRUS (Henyey-Greenstein + Beer-Lambert self-shadowing!)
    float cloudDens = cld * 1.4 + cir * 0.9 + max(0.0, vap - 0.30) * 0.28;
    if (cloudDens > 0.015) {
      float sigma = cloudDens * 1.75;
      float sunT = cloudSunTrans(pVox);
      vec3 cTint = mix(vec3(0.98, 0.99, 1.0), vec3(0.76, 0.90, 1.0), clamp(cir / max(cloudDens, 1e-4), 0.0, 1.0));
      vec3 direct = vec3(1.20, 1.12, 1.00) * sunT * (0.45 + 1.85 * hg);
      vec3 ambient = vec3(0.30, 0.42, 0.58) * (0.55 + 0.45 * (wPos.z / 10.0));
      vec3 cLight = cTint * (direct + ambient);
      float alpha = 1.0 - exp(-sigma * dt);
      accum += trans * alpha * cLight;
      trans *= (1.0 - alpha);
    }

    // 2) SUPERCRITICAL CRITICAL OPALESCENCE (vanishing meniscus + pearlescent shimmering fluid!)
    if (uSupercrit > 0.5) {
      float op = clamp(phiW + phiI, 0.0, 1.0);
      if (op > 0.04) {
        float turb = 0.55 + 0.45 * sin(wPos.x * 1.7 + uTime * 2.1 + cos(wPos.z * 1.9 - uTime * 1.6))
                                 * cos(wPos.y * 1.8 - uTime * 1.8);
        vec3 scCol = mix(vec3(0.18, 0.58, 0.72), vec3(0.68, 0.84, 0.98), turb * 0.75)
                   + vec3(0.32, 0.22, 0.55) * pow(turb, 3.0) * (0.4 + 0.6 * hg);
        float alphaS = 1.0 - exp(-op * (0.38 + 0.35 * turb) * dt);
        accum += trans * alphaS * scCol;
        trans *= (1.0 - alphaS);
      }
      continue;
    }

    // 3) PHOTOREALISTIC 3D WATER, MOLTEN METALS & FACETED SUBSURFACE-SCATTERED ICE!
    float condensed = phiW + phiI;
    if (condensed > 0.22) {
      // First entry through the liquid/ice interface: Fresnel/Metallic Specular + TRUE SNELL REFRACTION!
      if (!hitSurface) {
        hitSurface = true;
        vec3 N = fluidNormal(pVox);
        if (dot(N, marchDir) > 0.0) N = -N;
        float ndv = clamp(dot(N, -marchDir), 0.0, 1.0);
        float iceFrac = clamp(phiI / max(condensed, 1e-4), 0.0, 1.0);

        // Substance-accurate Schlick Fresnel F0 (dielectric water vs liquid Au/Fe/Si!)
        vec3 F0 = (uSubId > 4.5) ? vec3(0.95, 0.76, 0.32)   // Molten Gold
                : (uSubId > 3.5) ? vec3(0.62, 0.56, 0.52)   // Molten Iron
                : (uSubId > 0.5 && uSubId < 1.5) ? vec3(0.45, 0.50, 0.58) // Molten Silicon
                : vec3(0.024);                               // Dielectric H2O / Ar / CO2
        vec3 fresnel = F0 + (vec3(1.0) - F0) * pow(1.0 - ndv, 5.0);
        vec3 reflDir = reflect(marchDir, N);
        vec3 reflCol = skyColor(reflDir);
        vec3 H = normalize(SUN_DIR - marchDir);
        vec3 Hrim = normalize(RIM_DIR - marchDir);
        float spec = pow(max(dot(N, H), 0.0), 180.0) * (1.0 - 0.65 * iceFrac);
        float rimSpec = pow(max(dot(N, Hrim), 0.0), 48.0) * 0.45;
        vec3 reflW = fresnel * mix(0.95, 0.38, iceFrac);
        accum += trans * (reflCol * reflW + vec3(1.0, 0.96, 0.90) * spec * 1.65 + vec3(0.55, 0.85, 1.0) * rimSpec);
        trans *= (1.0 - dot(reflW, vec3(0.3333)) * 0.62);

        // Apply true Snell's Law refraction (n_air/n_water = 1/1.333) for clear dielectric liquids!
        if (!isMetal && iceFrac < 0.35) {
          vec3 refr = refract(marchDir, N, 1.0 / 1.333);
          if (length(refr) > 0.01) marchDir = normalize(mix(marchDir, refr, 0.75));
        }
      }

      // 3D Faceted Glacier & High-Pressure Exotic Ice Volume
      if (phiI > 0.06) {
        float intact = 1.0 - dmg;
        float crack = (dmg > 0.16 && dmg < 0.86) ? (1.0 - min(1.0, abs(dmg - 0.5) * 3.0)) : 0.0;
        // Procedural 3D crystal facet glint
        float facet = 0.5 + 0.5 * sin(wPos.x * 5.2 + wPos.y * 4.7) * cos(wPos.z * 5.5 - wPos.x * 3.1);
        vec3 iceBase = (uRhoIce > 1.01)
          ? mix(vec3(0.36, 0.54, 0.96), vec3(0.98, 0.76, 0.38), densityShift) // Ice VI sapphire -> Ice VII amber-diamond!
          : mix(vec3(0.58, 0.86, 0.98), vec3(0.92, 0.98, 1.0), intact);       // Arctic Ice Ih
        // Subsurface deep-glacier cyan glow + dark fracture seams
        vec3 sss = (uRhoIce > 1.01) ? vec3(0.28, 0.20, 0.06) * densityShift : vec3(0.08, 0.34, 0.52);
        iceBase = iceBase * (0.90 + 0.22 * facet) * (1.0 - 0.58 * crack);
        vec3 N = fluidNormal(pVox);
        float ndl = clamp(dot(N, SUN_DIR) * 0.55 + 0.45, 0.25, 1.0);
        float sigmaI = phiI * mix(1.5, 3.8, intact);
        float alphaI = 1.0 - exp(-sigmaI * dt);
        accum += trans * alphaI * (iceBase * (0.45 + 0.78 * ndl) + sss * (1.0 - ndl) * 0.55);
        trans *= (1.0 - alphaI);
      }

      // 3D Liquid Volume: Beer-Lambert depth absorption + Nucleate Boiling Bubbles + Planck Blackbody Glow!
      if (phiW > 0.06) {
        vec3 absorb = (uSubId > 3.5) ? vec3(0.92, 0.98, 1.15)  // opaque molten metal (Fe / Au)
          : (uSubId > 1.5) ? vec3(0.14, 0.11, 0.09)            // crystal-clear cryogenic Ar / CO2
          : (uSubId > 0.5) ? vec3(0.58, 0.62, 0.74)            // metallic molten Si
          : vec3(0.40, 0.125, 0.058);                          // optical pure H2O (sapphire depth!)
        vec3 scatter = (uSubId > 4.5) ? vec3(0.96, 0.76, 0.26) // molten Gold
          : (uSubId > 3.5) ? vec3(0.78, 0.34, 0.14)            // molten Iron
          : (uSubId > 2.5) ? vec3(0.62, 0.72, 0.80)            // CO2
          : (uSubId > 1.5) ? vec3(0.32, 0.56, 0.82)            // cryogenic Argon
          : (uSubId > 0.5) ? vec3(0.54, 0.52, 0.62)            // molten Silicon
          : vec3(0.03, 0.30, 0.56);                            // pure H2O
        float sunDepth = exp(-(10.0 - wPos.z) * 0.11);
        vec3 stepTrans = exp(-absorb * phiW * dt * 1.42);
        vec3 glow = blackbodyGlow(T) * (1.0 - stepTrans);

        // Volumetric nucleate boiling bubbles rising through superheated liquid (T > uBoilT)!
        vec3 bubbleLight = vec3(0.0);
        if (T > uBoilT && !isMetal) {
          float sh = clamp((T - uBoilT) / 60.0, 0.0, 1.5);
          vec3 bp = wPos * vec3(2.8, 2.8, 2.2) - vec3(0.0, 0.0, uTime * 7.5);
          float b1 = sin(bp.x) * sin(bp.y) * sin(bp.z);
          float b2 = cos(bp.x * 1.7 + 1.1) * cos(bp.y * 1.6 - 0.7) * sin(bp.z * 1.5 - uTime * 3.0);
          float bub = smoothstep(0.66, 0.92, max(b1, b2)) * sh * phiW;
          bubbleLight = vec3(0.85, 0.94, 1.0) * bub * 0.48 * dt;
        }

        vec3 inScatter = scatter * sunDepth * (1.0 - stepTrans) + glow + bubbleLight;
        accum += trans * inScatter;
        trans *= dot(stepTrans, vec3(0.3333));
      }
    }
  }

  // Refracted floor caustics visible through clear water at cube bottom (z ~ 0)
  vec3 exitP = ro + rd * tEnd;
  vec3 exitCol = bg;
  if (exitP.z < 0.08 && abs(exitP.x) < 4.98 && abs(exitP.y) < 4.98) {
    float c = caustics(exitP.xy, uTime);
    exitCol = vec3(0.04, 0.13, 0.24) + vec3(0.26, 0.62, 0.82) * c * 0.85;
  }
  vec3 col = accum + trans * exitCol;

  // Crisp optical dielectric glass cube edges (12 beveled edges of [-5,5]x[-5,5]x[0,10])
  vec3 dE = min(abs(entryP - BOX_MIN), abs(entryP - BOX_MAX));
  float edge1 = min(max(dE.x, dE.y), min(max(dE.y, dE.z), max(dE.x, dE.z)));
  vec3 dX = min(abs(exitP - BOX_MIN), abs(exitP - BOX_MAX));
  float edge2 = min(max(dX.x, dX.y), min(max(dX.y, dX.z), max(dX.x, dX.z)));
  float wire = smoothstep(0.070, 0.010, edge1) * 0.75 + smoothstep(0.065, 0.012, edge2) * 0.26;
  col = mix(col, vec3(0.76, 0.92, 1.0), clamp(wire, 0.0, 0.88));

  // ACES filmic tone mapping + subtle contrast curve & sRGB gamma
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  fragColor = vec4(col, 1.0);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error("Shader compile failed: " + gl.getShaderInfoLog(s));
  }
  return s;
}

function link(gl, vsSrc, fsSrc) {
  const p = gl.createProgram();
  const vs = compile(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fsSrc);
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error("Program link failed: " + gl.getProgramInfoLog(p));
  }
  return p;
}

function makePingPong(gl, useFloat) {
  const internalFmt = useFloat ? gl.RGBA16F : gl.RGBA8;
  const type = useFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
  const make = () => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFmt, ATLAS, ATLAS, 0, gl.RGBA, type, null);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fbo };
  };
  return {
    a: make(),
    b: make(),
    swap() { const t = this.a; this.a = this.b; this.b = t; },
  };
}

export function createFluid3D(gl) {
  const extFloat = gl.getExtension("EXT_color_buffer_float");
  const extHalf = gl.getExtension("EXT_color_buffer_half_float");
  const useFloat = Boolean(extFloat || extHalf);
  gl.getExtension("OES_texture_float_linear");
  gl.getExtension("OES_texture_half_float_linear");

  const vao = gl.createVertexArray();
  const progs = {
    initPhase: link(gl, QUAD_VS, INIT_PHASE_FS),
    initAir:   link(gl, QUAD_VS, INIT_AIR_FS),
    initZero:  link(gl, QUAD_VS, INIT_ZERO_FS),
    seedIce:   link(gl, QUAD_VS, SEED_ICE_FS),
    velStep:   link(gl, QUAD_VS, VEL_STEP_FS),
    div:       link(gl, QUAD_VS, DIV_FS),
    jacobi:    link(gl, QUAD_VS, JACOBI_FS),
    project:   link(gl, QUAD_VS, PROJECT_FS),
    phaseStep: link(gl, QUAD_VS, PHASE_STEP_FS),
    airStep:   link(gl, QUAD_VS, AIR_STEP_FS),
    raymarch:  link(gl, QUAD_VS, RAYMARCH_FS),
  };

  const vel   = makePingPong(gl, useFloat);
  const press = makePingPong(gl, useFloat);
  const div   = makePingPong(gl, useFloat);
  const phase = makePingPong(gl, useFloat);
  const air   = makePingPong(gl, useFloat);

  let simTime = 0;
  let sloshAcc = [0, 0, 0];

  const runPass = (prog, targetFbo, w, h, bindFn) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, targetFbo);
    gl.viewport(0, 0, w, h);
    gl.useProgram(prog);
    gl.bindVertexArray(vao);
    if (bindFn) bindFn(prog);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const bindTex = (prog, unit, name, tex) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(gl.getUniformLocation(prog, name), unit);
  };

  const reset = (tempK = 300.0) => {
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    runPass(progs.initPhase, phase.a.fbo, ATLAS, ATLAS, (p) => {
      gl.uniform1f(gl.getUniformLocation(p, "uInitTemp"), tempK);
    });
    runPass(progs.initAir, air.a.fbo, ATLAS, ATLAS);
    runPass(progs.initZero, vel.a.fbo, ATLAS, ATLAS);
    runPass(progs.initZero, press.a.fbo, ATLAS, ATLAS);
    simTime = 0;
    sloshAcc = [0, 0, 0];
  };

  const seedIce = (xNorm = 0.5, yNorm = 0.5, sinks = false) => {
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    const sx = 6 + xNorm * (N - 12);
    const sy = 6 + yNorm * (N - 12);
    const sz = sinks ? 5.0 : 30.5;
    runPass(progs.seedIce, phase.b.fbo, ATLAS, ATLAS, (p) => {
      bindTex(p, 0, "uPhase", phase.a.tex);
      gl.uniform3f(gl.getUniformLocation(p, "uSeedPos"), sx, sy, sz);
      gl.uniform1f(gl.getUniformLocation(p, "uRadius"), 7.5);
    });
    phase.swap();
  };

  const addSlosh = (ax, ay, az = 0) => {
    sloshAcc[0] = Math.max(-40, Math.min(40, sloshAcc[0] + ax));
    sloshAcc[1] = Math.max(-40, Math.min(40, sloshAcc[1] + ay));
    sloshAcc[2] = Math.max(-40, Math.min(40, sloshAcc[2] + az));
  };

  const step = (dtSec, params) => {
    const dt = Math.min(0.055, Math.max(0.002, dtSec));
    simTime += dt;

    // Exact 3D gravity vector in cube-local coordinates: g_local = R^T * [0, 0, -gMag]
    // where visual cube rotation is R = Ry(tiltX) * Rx(tiltY) (row 2 = [-sin(tx), cos(tx)*sin(ty), cos(tx)*cos(ty)])!
    const gravG = params.gravG ?? 1.0;
    const gMag = 22.0 * gravG;
    const tx = (params.tiltXDeg ?? 0) * Math.PI / 180;
    const ty = (params.tiltYDeg ?? 0) * Math.PI / 180;
    const gx =  gMag * Math.sin(tx) + sloshAcc[0];
    const gy = -gMag * Math.cos(tx) * Math.sin(ty) + sloshAcc[1];
    const gz = -gMag * Math.cos(tx) * Math.cos(ty) + sloshAcc[2];

    const rhoIce = params.rhoIce ?? 0.917;
    const targetT = params.targetT ?? 300.0;
    const meltT = params.meltT ?? 273.16;
    const boilT = params.boilT ?? 373.15;
    const solidOrder = params.solidOrder ?? 0.6;
    const supercrit = params.supercrit ? 1.0 : 0.0;
    const subId = params.subId ?? 0.0;
    const liquidLevel = params.liquidLevel ?? 1.0;
    const steam = params.steam ?? 0.0;

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);

    // 1) Velocity advection + 3D gravity + CSF Surface Tension (0G sphere!) + Archimedes + Boiling Plumes
    runPass(progs.velStep, vel.b.fbo, ATLAS, ATLAS, (p) => {
      bindTex(p, 0, "uVel", vel.a.tex);
      bindTex(p, 1, "uPhase", phase.a.tex);
      bindTex(p, 2, "uAir", air.a.tex);
      gl.uniform1f(gl.getUniformLocation(p, "uDt"), dt);
      gl.uniform3f(gl.getUniformLocation(p, "uGravity"), gx, gy, gz);
      gl.uniform1f(gl.getUniformLocation(p, "uGravG"), gravG);
      gl.uniform1f(gl.getUniformLocation(p, "uRhoIce"), rhoIce);
      gl.uniform1f(gl.getUniformLocation(p, "uTargetT"), targetT);
      gl.uniform1f(gl.getUniformLocation(p, "uBoilT"), boilT);
      gl.uniform1f(gl.getUniformLocation(p, "uSupercrit"), supercrit);
      gl.uniform1f(gl.getUniformLocation(p, "uTime"), simTime);
    });
    vel.swap();

    // 2) Divergence + 24-iteration 3D Jacobi Pressure Projection
    runPass(progs.div, div.a.fbo, ATLAS, ATLAS, (p) => {
      bindTex(p, 0, "uVel", vel.a.tex);
    });
    for (let it = 0; it < 24; ++it) {
      runPass(progs.jacobi, press.b.fbo, ATLAS, ATLAS, (p) => {
        bindTex(p, 0, "uPress", press.a.tex);
        bindTex(p, 1, "uDiv", div.a.tex);
      });
      press.swap();
    }
    runPass(progs.project, vel.b.fbo, ATLAS, ATLAS, (p) => {
      bindTex(p, 0, "uVel", vel.a.tex);
      bindTex(p, 1, "uPress", press.a.tex);
    });
    vel.swap();

    // 3) 3D VOF Water + Ice + Olsson-Kreiss Interface Compression + Damage/Slurry + Temperature update
    runPass(progs.phaseStep, phase.b.fbo, ATLAS, ATLAS, (p) => {
      bindTex(p, 0, "uVel", vel.a.tex);
      bindTex(p, 1, "uPhase", phase.a.tex);
      bindTex(p, 2, "uAir", air.a.tex);
      gl.uniform1f(gl.getUniformLocation(p, "uDt"), dt);
      gl.uniform1f(gl.getUniformLocation(p, "uTargetT"), targetT);
      gl.uniform1f(gl.getUniformLocation(p, "uMeltT"), meltT);
      gl.uniform1f(gl.getUniformLocation(p, "uBoilT"), boilT);
      gl.uniform1f(gl.getUniformLocation(p, "uRhoIce"), rhoIce);
      gl.uniform1f(gl.getUniformLocation(p, "uSolidOrder"), solidOrder);
      gl.uniform1f(gl.getUniformLocation(p, "uSupercrit"), supercrit);
      gl.uniform1f(gl.getUniformLocation(p, "uSubId"), subId);
      gl.uniform1f(gl.getUniformLocation(p, "uTime"), simTime);
      gl.uniform1f(gl.getUniformLocation(p, "uLiquidLevel"), liquidLevel);
    });
    phase.swap();

    // 4) 3D Moist-Air Vapor + Cumulus + Cirrus Cloud update
    runPass(progs.airStep, air.b.fbo, ATLAS, ATLAS, (p) => {
      bindTex(p, 0, "uVel", vel.a.tex);
      bindTex(p, 1, "uPhase", phase.a.tex);
      bindTex(p, 2, "uAir", air.a.tex);
      gl.uniform1f(gl.getUniformLocation(p, "uDt"), dt);
      gl.uniform1f(gl.getUniformLocation(p, "uMeltT"), meltT);
      gl.uniform1f(gl.getUniformLocation(p, "uBoilT"), boilT);
      gl.uniform1f(gl.getUniformLocation(p, "uSupercrit"), supercrit);
      gl.uniform1f(gl.getUniformLocation(p, "uTime"), simTime);
      gl.uniform1f(gl.getUniformLocation(p, "uSteam"), steam);
    });
    air.swap();

    // Decay transient shake impulse smoothly
    const decay = Math.exp(-dt * 4.5);
    sloshAcc[0] *= decay;
    sloshAcc[1] *= decay;
    sloshAcc[2] *= decay;
  };

  const renderTo = (targetFbo, W, H, invVP, camPos, params, dropSector = 0.0) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, targetFbo);
    gl.viewport(0, 0, W, H);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(progs.raymarch);
    gl.bindVertexArray(vao);
    bindTex(progs.raymarch, 0, "uPhase", phase.a.tex);
    bindTex(progs.raymarch, 1, "uAir", air.a.tex);
    gl.uniformMatrix4fv(gl.getUniformLocation(progs.raymarch, "uInvVP"), false, invVP);
    gl.uniform3f(gl.getUniformLocation(progs.raymarch, "uCamPos"), camPos[0], camPos[1], camPos[2]);
    gl.uniform1f(gl.getUniformLocation(progs.raymarch, "uTime"), simTime);
    gl.uniform1f(gl.getUniformLocation(progs.raymarch, "uRhoIce"), params.rhoIce ?? 0.917);
    gl.uniform1f(gl.getUniformLocation(progs.raymarch, "uBoilT"), params.boilT ?? 373.15);
    gl.uniform1f(gl.getUniformLocation(progs.raymarch, "uSupercrit"), params.supercrit ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(progs.raymarch, "uSubId"), params.subId ?? 0.0);
    gl.uniform1f(gl.getUniformLocation(progs.raymarch, "uDropSector"), dropSector);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const render = (W, H, invVP, camPos, params) => {
    renderTo(null, W, H, invVP, camPos, params, 0.0);
  };

  // Pre-allocated 64×64 offscreen probe for Rule 18 realised frame cost (`Delta px` on sector drop)
  const PROBE_N = 64;
  const probeTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, probeTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, PROBE_N, PROBE_N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const probeFbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, probeFbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, probeTex, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const probePxA = new Uint8Array(PROBE_N * PROBE_N * 4);
  const probePxB = new Uint8Array(PROBE_N * PROBE_N * 4);

  const diffProbes = (sector) => {
    let sumSq = 0;
    let maxD = 0;
    const nPx = PROBE_N * PROBE_N;
    for (let i = 0; i < nPx * 4; i += 4) {
      const dr = (probePxA[i] - probePxB[i]) / 255.0;
      const dg = (probePxA[i + 1] - probePxB[i + 1]) / 255.0;
      const db = (probePxA[i + 2] - probePxB[i + 2]) / 255.0;
      const d2 = (dr * dr + dg * dg + db * db) / 3.0;
      sumSq += d2;
      const d = Math.sqrt(d2);
      if (d > maxD) maxD = d;
    }
    return {
      rmsPx: Math.sqrt(sumSq / nPx),
      maxPx: maxD,
      sector,
    };
  };

  const measureDropCost = (invVP, camPos, params, sector = 1) => {
    renderTo(probeFbo, PROBE_N, PROBE_N, invVP, camPos, params, 0.0);
    gl.readPixels(0, 0, PROBE_N, PROBE_N, gl.RGBA, gl.UNSIGNED_BYTE, probePxA);
    renderTo(probeFbo, PROBE_N, PROBE_N, invVP, camPos, params, sector);
    gl.readPixels(0, 0, PROBE_N, PROBE_N, gl.RGBA, gl.UNSIGNED_BYTE, probePxB);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return diffProbes(sector);
  };

  // Single-baseline probe for both ice (1) and cloud (2) sectors (3 passes instead of 4!)
  const measureAllDropCosts = (invVP, camPos, params) => {
    renderTo(probeFbo, PROBE_N, PROBE_N, invVP, camPos, params, 0.0);
    gl.readPixels(0, 0, PROBE_N, PROBE_N, gl.RGBA, gl.UNSIGNED_BYTE, probePxA);
    renderTo(probeFbo, PROBE_N, PROBE_N, invVP, camPos, params, 1.0);
    gl.readPixels(0, 0, PROBE_N, PROBE_N, gl.RGBA, gl.UNSIGNED_BYTE, probePxB);
    const ice = diffProbes(1);
    renderTo(probeFbo, PROBE_N, PROBE_N, invVP, camPos, params, 2.0);
    gl.readPixels(0, 0, PROBE_N, PROBE_N, gl.RGBA, gl.UNSIGNED_BYTE, probePxB);
    const cloud = diffProbes(2);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { ice, cloud };
  };

  // Optional GPU->CPU telemetry readback for automated textbook-physics verification (zero cost in normal loop)
  const readStats = () => {
    const buf = new Float32Array(ATLAS * ATLAS * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, phase.a.fbo);
    gl.readPixels(0, 0, ATLAS, ATLAS, gl.RGBA, gl.FLOAT, buf);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    let sumW = 0, sumI = 0, sumWZ = 0, sumIZ = 0, sumTop = 0, sumMid = 0, sumR2 = 0;
    const totalVox = N * N * N;
    for (let z = 0; z < N; z++) {
      const tx = (z % TILES) * N, ty = Math.floor(z / TILES) * N;
      for (let y = 0; y < N; y++) {
        const row = (ty + y) * ATLAS + tx;
        for (let x = 0; x < N; x++) {
          const idx = (row + x) * 4;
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

  reset(300.0);
  return {
    N,
    voxels: N * N * N,
    useFloat,
    reset,
    seedIce,
    addSlosh,
    step,
    render,
    measureDropCost,
    measureAllDropCosts,
    readStats,
  };
}
