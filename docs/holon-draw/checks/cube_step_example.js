// docs/holon-draw/checks/cube_step_example.js: the smallest step that meets the step contract of
// fluid3d-webgpu.js, for the check (BAR 3) and as the pattern for a step that replaces Navier-Stokes.
// It writes the drawn fields from a formula, a travelling wave with an ice floe and a cloud deck, and
// nothing else: one compute pass writes phase.b and air.b, then both are swapped.
//
//   const fluid = await createFluid3DWebGPU(device, { context, format, createStep: makeWaveStep() });
//
// makeWaveStep({ swap: false }) is the check's plant: a step that writes `b` and never swaps leaves the
// raymarcher reading the old `a`, and the cube draws none of it.

import { FIELD_FORMAT } from '../cube-fields-webgpu.js';

export const makeWaveStep = ({ swap = true } = {}) => async (device, fields) => {
  const phase = fields.get('phase'), air = fields.get('air');
  const ubuf = device.createBuffer({ label: 'wave step', size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const module = device.createShaderModule({ label: 'wave step', code: `
@group(0) @binding(0) var<uniform> t: vec4f;
@group(0) @binding(1) var PHASE: texture_storage_3d<${FIELD_FORMAT}, write>;
@group(0) @binding(2) var AIR: texture_storage_3d<${FIELD_FORMAT}, write>;
@compute @workgroup_size(4, 4, 4)
fn main(@builtin(global_invocation_id) g: vec3u) {
  let p = vec3f(g);
  let h = 30.0 + 4.0 * sin(p.x * 0.2 - t.x * 2.0) * cos(p.y * 0.15);
  let filled = clamp(h - p.z, 0.0, 1.0);
  let floe = select(0.0, 1.0, length(p.xy - vec2f(32.0, 32.0)) < 10.0 && abs(p.z - h) < 1.5);
  let ice = min(filled, floe);
  let cloud = select(0.0, 0.6, p.z > 52.0 && p.z < 58.0 && sin(p.x * 0.3) * sin(p.y * 0.25) > 0.2);
  // phase: water, ice, damage, temperature (K); air: vapour, cumulus, cirrus
  textureStore(PHASE, vec3i(g), vec4f(filled - ice, ice, 0.0, 285.0));
  textureStore(AIR, vec3i(g), vec4f(0.0, cloud, 0.0, 0.0));
}` });
  const pipeline = await device.createComputePipelineAsync({ label: 'wave step', layout: 'auto', compute: { module, entryPoint: 'main' } });
  let time = 0;
  const write = (opts) => {
    device.queue.writeBuffer(ubuf, 0, new Float32Array([time, 0, 0, 0]));
    const bg = device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [{ binding: 0, resource: { buffer: ubuf } }, { binding: 1, resource: phase.b.view }, { binding: 2, resource: air.b.view }],
    });
    const enc = device.createCommandEncoder();
    const pass = enc.beginComputePass(opts && opts.timestampWrites ? { timestampWrites: opts.timestampWrites } : undefined);
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, bg);
    pass.dispatchWorkgroups(fields.N / 4, fields.N / 4, fields.N / 4);
    pass.end();
    device.queue.submit([enc.finish()]);
    if (swap) { phase.swap(); air.swap(); }
  };
  return {
    reset() { time = 0; write(); },
    advance(dtSec, params, opts) { time += Math.min(0.055, Math.max(0.002, dtSec)); write(opts); },
    get time() { return time; },
    destroy() { ubuf.destroy(); },
  };
};
