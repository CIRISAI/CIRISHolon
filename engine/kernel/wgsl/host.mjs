// host.mjs -- Dawn in Node (npm `webgpu`, pinned by package-lock.json): the device, a pipeline from WGSL text, and a
// compute pass over storage buffers with readback (SPEC_WGSL.md section 3).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(here, 'package.json'));
const webgpu = require('webgpu');
Object.assign(globalThis, webgpu.globals);

export const sha256 = (b) => createHash('sha256').update(b).digest('hex');
export const dawnVersion = () => JSON.parse(readFileSync(join(here, 'node_modules/webgpu/package.json'), 'utf8')).version;

let cached = null;
export async function device() {
  if (cached) return cached;
  const gpu = webgpu.create([]);
  const adapter = await gpu.requestAdapter({ powerPreference: 'high-performance' });
  if (!adapter) throw new Error('no WebGPU adapter');
  const L = adapter.limits;
  const dev = await adapter.requestDevice({
    requiredLimits: {
      maxStorageBufferBindingSize: L.maxStorageBufferBindingSize,
      maxBufferSize: L.maxBufferSize,
      maxComputeInvocationsPerWorkgroup: L.maxComputeInvocationsPerWorkgroup,
      maxComputeWorkgroupSizeX: L.maxComputeWorkgroupSizeX,
    },
  });
  dev.addEventListener?.('uncapturederror', (e) => { console.error('WebGPU error:', e.error?.message); process.exitCode = 3; });
  const i = adapter.info;
  cached = { gpu, adapter, dev, info: { vendor: i.vendor, architecture: i.architecture, device: i.device, description: i.description, dawn_npm: dawnVersion() } };
  return cached;
}

export async function pipeline(dev, code, constants = {}, entryPoint = 'main') {
  const module = dev.createShaderModule({ code });
  const ci = await module.getCompilationInfo();
  const errs = ci.messages.filter((m) => m.type === 'error');
  if (errs.length) throw new Error('WGSL: ' + errs.map((m) => `${m.lineNum}:${m.linePos} ${m.message}`).join('\n'));
  dev.pushErrorScope('validation');
  const p = await dev.createComputePipelineAsync({ layout: 'auto', compute: { module, entryPoint, constants } });
  const e = await dev.popErrorScope();
  if (e) throw new Error('pipeline: ' + e.message);
  return p;
}

export function storage(dev, bytesOrSize, { read = false } = {}) {
  const size = typeof bytesOrSize === 'number' ? bytesOrSize : bytesOrSize.byteLength;
  const buf = dev.createBuffer({ size: Math.max(16, (size + 3) & ~3), usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST, mappedAtCreation: typeof bytesOrSize !== 'number' });
  if (typeof bytesOrSize !== 'number') {
    new Uint8Array(buf.getMappedRange()).set(new Uint8Array(bytesOrSize.buffer ?? bytesOrSize, bytesOrSize.byteOffset ?? 0, size));
    buf.unmap();
  }
  return buf;
}
export function uniform(dev, u32s) {
  const buf = dev.createBuffer({ size: Math.max(16, u32s.length * 4), usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  dev.queue.writeBuffer(buf, 0, new Uint32Array(u32s));
  return buf;
}

// dispatches: [{ groups, uniforms? }]; bindings: array indexed by binding number (buffers), the uniform at `uniformBinding`
export async function dispatch(dev, pipe, bindings, dispatches, uniformBinding = -1) {
  const t0 = performance.now();
  for (const d of dispatches) {
    const entries = bindings.map((b, i) => (b ? { binding: i, resource: { buffer: b } } : null)).filter(Boolean);
    if (uniformBinding >= 0) entries.push({ binding: uniformBinding, resource: { buffer: uniform(dev, d.uniforms) } });
    const bg = dev.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries });
    const enc = dev.createCommandEncoder();
    const pass = enc.beginComputePass();
    pass.setPipeline(pipe); pass.setBindGroup(0, bg); pass.dispatchWorkgroups(d.groups); pass.end();
    dev.queue.submit([enc.finish()]);
  }
  await dev.queue.onSubmittedWorkDone();
  return performance.now() - t0;
}

export async function readback(dev, buf, size) {
  const rb = dev.createBuffer({ size, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
  const enc = dev.createCommandEncoder(); enc.copyBufferToBuffer(buf, 0, rb, 0, size); dev.queue.submit([enc.finish()]);
  await rb.mapAsync(GPUMapMode.READ);
  const out = new Uint8Array(rb.getMappedRange().slice(0));
  rb.unmap(); rb.destroy();
  return out;
}
