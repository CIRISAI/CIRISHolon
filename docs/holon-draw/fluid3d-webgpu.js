// docs/holon-draw/fluid3d-webgpu.js: the water cube on WebGPU, the sibling of ./fluid3d.js with the same
// methods and the same meaning.
//
//   const fluid = await createFluid3DWebGPU(device, { context, format });
//   each frame:  fluid.step(dt, params);  fluid.render(W, H, invVP, camPos, params);
//
// This file joins three parts:
//   cube-fields-webgpu.js     the 64³ fields: storage, layout, sampling, readback
//   cube-raymarch-webgpu.js   the raymarcher, which draws the fields phase and air into the canvas
//   fluid3d-step-webgpu.js    the step, which advances the fields: today Navier-Stokes
// The fields and the raymarcher outlive any one solver. The step is replaceable: options.createStep
// takes another, and nothing else changes.
//
// THE STEP. options.createStep(device, fields) makes it (createNavierStokesStep by default), and it
// can return a Promise. It returns an object with:
//   advance(dtSec, params, opts)  the one call that advances the fields by one step. It leaves the
//                 drawn fields, phase and air (cube-fields-webgpu.js says what each channel holds),
//                 holding the new state as their current (`a`) textures: it writes `b` and calls
//                 swap(), or writes `a` in place. It submits its own work to device.queue, whose order
//                 puts that work before the next render. params are the page's (gravG, tiltXDeg,
//                 tiltYDeg, rhoIce, targetT, meltT, boilT, solidOrder, supercrit, subId, liquidLevel,
//                 steam); a step reads the ones it uses. opts.timestampWrites, when given, belongs
//                 to its compute pass, to time it.
//   time          the simulated seconds since reset; the raymarcher's caustics, bubbles and
//                 opalescence move with it
//   reset(tempK)  the start state of every field it writes (the page's Reset and material menu)
//   seedIce(xNorm, yNorm, sinks), addSlosh(ax, ay, az)   the page's buttons; a step without them
//                 leaves them doing nothing
//   destroy()     optional
// A step can add fields of its own to the store (the Navier-Stokes step adds vel, press and div) or
// keep resources of its own. The raymarcher reads only phase and air, with the uniforms its header
// lists (the time from the step, the rest from the page's params).
//
// WHAT WEBGPU CHANGES against fluid3d.js, in the three parts: no atlas (3D textures, voxel = texel);
// compute dispatches for the passes; readbacks are asynchronous, so measureDropCost,
// measureAllDropCosts and readStats return Promises of what fluid3d.js returns, and readField(name)
// (not in fluid3d.js) a Promise of one field; the fragment's y is counted from the bottom before the
// raymarcher's jitter hash; four smoothstep calls with edge0 > edge1 are written out as their formula.
// render() draws into options.context's current texture, or into a GPUTexture given as a sixth
// argument.

import { N, createCubeFields } from './cube-fields-webgpu.js';
import { createCubeRaymarch } from './cube-raymarch-webgpu.js';
import { createNavierStokesStep } from './fluid3d-step-webgpu.js';

export { createNavierStokesStep };

export async function createFluid3DWebGPU(device, options = {}) {
  const context = options.context || null;
  const format = options.format || (typeof navigator !== 'undefined' && navigator.gpu ? navigator.gpu.getPreferredCanvasFormat() : 'bgra8unorm');

  const fields = createCubeFields(device);
  fields.add('phase');
  fields.add('air');
  const step = await (options.createStep || createNavierStokesStep)(device, fields);
  const ray = await createCubeRaymarch(device, fields, { format });

  const targetOf = (target) => {
    const tex = target || (context && context.getCurrentTexture());
    if (!tex) throw new Error('fluid3d-webgpu: render() needs options.context or a target texture');
    return tex;
  };

  // The statistics of fluid3d.js's readStats, from the phase field
  const readStats = async () => {
    const buf = await fields.read('phase');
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

  step.reset(300.0);
  return {
    N,
    voxels: N * N * N,
    useFloat: true,
    backend: 'webgpu',
    reset: (tempK = 300.0) => step.reset(tempK),
    seedIce: (xNorm = 0.5, yNorm = 0.5, sinks = false) => { if (step.seedIce) step.seedIce(xNorm, yNorm, sinks); },
    addSlosh: (ax, ay, az = 0) => { if (step.addSlosh) step.addSlosh(ax, ay, az); },
    step: (dtSec, params, opts) => step.advance(dtSec, params, opts),
    render: (W, H, invVP, camPos, params, target) => ray.render(W, H, invVP, camPos, params, step.time, targetOf(target)),
    measureDropCost: (invVP, camPos, params, sector = 1) => ray.measureDropCost(invVP, camPos, params, step.time, sector),
    measureAllDropCosts: (invVP, camPos, params) => ray.measureAllDropCosts(invVP, camPos, params, step.time),
    readStats,
    readField: (name) => fields.read(name),
    get simTime() { return step.time; },
    fields,
    stepper: step,
    raymarch: ray,
    destroy: () => { if (step.destroy) step.destroy(); ray.destroy(); fields.destroy(); },
  };
}
