// docs/holon-draw/cube-raymarch-webgpu.js: the water cube's volumetric raymarcher on WebGPU, a
// line-for-line port of fluid3d.js's RAYMARCH_FS. It draws the drawn fields of cube-fields-webgpu.js,
// `phase` and `air`, whatever step wrote them, so it outlives any one solver.
//
//   const ray = await createCubeRaymarch(device, fields, { format });
//   ray.render(W, H, invVP, camPos, params, time, target);        // target: a GPUTexture
//   await ray.measureAllDropCosts(invVP, camPos, params, time);   // the Rule 18 probe: { ice, cloud }
//
// THE UNIFORMS IT READS (struct Ray, one 112-byte slot of a uniform buffer per render):
//   invVP       the inverse of the page's GL view-projection (column-major, clip z in [-1, 1]); each
//               pixel's ray runs from its near point to its far point
//   camPos      the eye; written, and the shader takes the eye from invVP
//   time        the step's simulated seconds: the caustics, the bubbles and the opalescence move with it
//   rhoIce      the ice's density over water's; above 1.01 the ice is drawn as dense ice (Ice VI, VII)
//   boilT       liquid hotter than this, K, is drawn with bubbles
//   supercrit   1: no surface, an opalescent fluid; 0: water, ice, vapour and clouds
//   subId       the material's colours: 0 water (the page's one), 1 Si, 2 Ar, 3 CO2, 4 Fe, 5 Au
//   dropSector  0 draws everything; 1 leaves the ice out; 2 leaves clouds and vapour out (the probe)
//   height      the target's rows, to count fragment rows from the bottom as gl_FragCoord does, so
//               each pixel takes the jitter it takes in WebGL
// params = { rhoIce, boilT, supercrit, subId }, as fluid3d.js's render takes them.
//
// It draws into the bottom-left W × H pixels of the target, as gl.viewport(0, 0, W, H) does (the page
// passes the canvas's size). The probe draws at 64 × 64 into an rgba8unorm texture and reads it back,
// so measureDropCost and measureAllDropCosts return Promises of what fluid3d.js's return.

import { WGSL_SAMPLING, checkShaderModule } from './cube-fields-webgpu.js';

const PROBE_N = 64;
const SLOT = 256;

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
${WGSL_SAMPLING}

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

export async function createCubeRaymarch(device, fields, options = {}) {
  const format = options.format || navigator.gpu.getPreferredCanvasFormat();
  const TU = GPUTextureUsage, BU = GPUBufferUsage, SS = GPUShaderStage;
  const rayBuf = device.createBuffer({ label: 'cube raymarch', size: SLOT * 4, usage: BU.UNIFORM | BU.COPY_DST });
  const bgl = device.createBindGroupLayout({
    entries: [
      { binding: 0, visibility: SS.FRAGMENT, buffer: { type: 'uniform' } },
      { binding: 1, visibility: SS.FRAGMENT, sampler: { type: 'filtering' } },
      { binding: 2, visibility: SS.FRAGMENT, texture: { sampleType: 'float', viewDimension: '3d' } },
      { binding: 3, visibility: SS.FRAGMENT, texture: { sampleType: 'float', viewDimension: '3d' } },
    ],
  });
  const module = device.createShaderModule({ label: 'cube raymarch', code: RAYMARCH });
  await checkShaderModule(module, 'cube raymarch');
  const layout = device.createPipelineLayout({ bindGroupLayouts: [bgl] });
  const pipelines = new Map();
  const pipeline = async (fmt) => {
    if (!pipelines.has(fmt)) {
      pipelines.set(fmt, await device.createRenderPipelineAsync({
        label: 'cube raymarch ' + fmt,
        layout,
        vertex: { module, entryPoint: 'vs' },
        fragment: { module, entryPoint: 'fs', targets: [{ format: fmt }] },
        primitive: { topology: 'triangle-list' },
      }));
    }
    return pipelines.get(fmt);
  };
  await pipeline(format);
  await pipeline('rgba8unorm');

  const phase = fields.get('phase'), air = fields.get('air');
  const bindGroups = new Map();
  const bindGroup = (slot) => {
    const key = slot + ':' + phase.a.id + ',' + air.a.id;
    let bg = bindGroups.get(key);
    if (!bg) {
      bg = device.createBindGroup({
        label: 'cube raymarch ' + key, layout: bgl,
        entries: [
          { binding: 0, resource: { buffer: rayBuf, offset: slot * SLOT, size: 112 } },
          { binding: 1, resource: fields.sampler },
          { binding: 2, resource: phase.a.view },
          { binding: 3, resource: air.a.view },
        ],
      });
      bindGroups.set(key, bg);
    }
    return bg;
  };

  const ray = new Float32Array(28);
  const writeRay = (slot, invVP, camPos, params, time, dropSector, height) => {
    ray.set(invVP, 0);
    ray[16] = camPos[0]; ray[17] = camPos[1]; ray[18] = camPos[2];
    ray[19] = time;
    ray[20] = params.rhoIce ?? 0.917;
    ray[21] = params.boilT ?? 373.15;
    ray[22] = params.supercrit ? 1.0 : 0.0;
    ray[23] = params.subId ?? 0.0;
    ray[24] = dropSector;
    ray[25] = height;
    ray[26] = 0; ray[27] = 0;
    device.queue.writeBuffer(rayBuf, slot * SLOT, ray);
  };
  const encode = (enc, slot, view, fmt, x, y, w, h) => {
    const pass = enc.beginRenderPass({ colorAttachments: [{ view, loadOp: 'clear', clearValue: [0, 0, 0, 1], storeOp: 'store' }] });
    pass.setPipeline(pipelines.get(fmt));
    pass.setBindGroup(0, bindGroup(slot));
    pass.setViewport(x, y, w, h, 0, 1);
    pass.draw(3);
    pass.end();
  };

  const render = (W, H, invVP, camPos, params, time, target) => {
    const fmt = target.format;
    if (!pipelines.has(fmt)) throw new Error(`cube raymarch: no pipeline for format ${fmt}`);
    const w = Math.min(W, target.width), h = Math.min(H, target.height);
    writeRay(0, invVP, camPos, params, time, 0.0, target.height);
    const enc = device.createCommandEncoder();
    encode(enc, 0, target.createView(), fmt, 0, target.height - h, w, h);
    device.queue.submit([enc.finish()]);
  };

  // ---- the Rule 18 probe: the raymarch at 64 × 64, with and without a sector ----
  const probeTex = device.createTexture({ label: 'cube probe', size: [PROBE_N, PROBE_N], format: 'rgba8unorm', usage: TU.RENDER_ATTACHMENT | TU.COPY_SRC });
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

  // Draws the probe once per entry of `sectors` (slots 1 to 3) and reads the pixels back
  const probe = async (invVP, camPos, params, time, sectors) => {
    const buf = device.createBuffer({ size: PROBE_BYTES * sectors.length, usage: BU.MAP_READ | BU.COPY_DST });
    sectors.forEach((s, k) => writeRay(1 + k, invVP, camPos, params, time, s, PROBE_N));
    const enc = device.createCommandEncoder();
    sectors.forEach((s, k) => {
      encode(enc, 1 + k, probeView, 'rgba8unorm', 0, 0, PROBE_N, PROBE_N);
      enc.copyTextureToBuffer({ texture: probeTex }, { buffer: buf, offset: k * PROBE_BYTES, bytesPerRow: PROBE_N * 4 }, [PROBE_N, PROBE_N]);
    });
    device.queue.submit([enc.finish()]);
    await buf.mapAsync(GPUMapMode.READ);
    const all = new Uint8Array(buf.getMappedRange().slice(0));
    buf.unmap();
    buf.destroy();
    return sectors.map((_, k) => all.subarray(k * PROBE_BYTES, (k + 1) * PROBE_BYTES));
  };

  const measureDropCost = async (invVP, camPos, params, time, sector = 1) => {
    const [A, B] = await probe(invVP, camPos, params, time, [0.0, sector]);
    return diffProbes(A, B, sector);
  };

  // One baseline for both the ice (1) and the cloud (2) sectors: three renders
  const measureAllDropCosts = async (invVP, camPos, params, time) => {
    const [A, B1, B2] = await probe(invVP, camPos, params, time, [0.0, 1.0, 2.0]);
    return { ice: diffProbes(A, B1, 1), cloud: diffProbes(A, B2, 2) };
  };

  const destroy = () => { rayBuf.destroy(); probeTex.destroy(); bindGroups.clear(); };

  return { format, render, measureDropCost, measureAllDropCosts, destroy };
}
