// docs/holon-draw/webgpu-canvas.js: a page's WebGPU device and canvas, for the pages that take ?gpu=1.
//
//   const gpu = await openWebGPUCanvas(canvas, { onLost });   // null where the browser gives no adapter
//   each frame: draw into gpu.context.getCurrentTexture()     // gpu.device, gpu.format as well
//
// The context is configured with the device, navigator.gpu.getPreferredCanvasFormat() and alphaMode
// 'opaque' (options.alphaMode changes it). onLost(info) runs when the device is lost for any reason
// but its own destroy(). options.device is handed to requestDevice().

export async function openWebGPUCanvas(canvas, options = {}) {
  let adapter = null;
  try { adapter = navigator.gpu ? await navigator.gpu.requestAdapter() : null; } catch (e) { adapter = null; }
  if (!adapter) return null;
  const device = await adapter.requestDevice(options.device);
  if (options.onLost) device.lost.then((info) => { if (info.reason !== 'destroyed') options.onLost(info); });
  const context = canvas.getContext('webgpu');
  const format = navigator.gpu.getPreferredCanvasFormat();
  context.configure({ device, format, alphaMode: options.alphaMode || 'opaque' });
  return { adapter, device, context, format };
}
