// docs/holon-draw/cube-fields-webgpu.js: the water cube's 64³ fields on WebGPU: their storage, layout,
// sampling and readback. They outlive any one solver: the step that advances the fields
// (fluid3d-step-webgpu.js today) and the raymarcher that draws them (cube-raymarch-webgpu.js) both work
// through this file.
//
//   const fields = createCubeFields(device);
//   fields.add('phase'); fields.add('air');       // the drawn fields, DRAWN below
//   fields.get('phase').a.view, .b.view, .swap()   // current, next, and the turn from one to the other
//   await fields.read('phase')                     // a Float32Array of 64³ × 4, x fastest, then y, then z
//
// A FIELD is two 3D textures, `a` (current) and `b` (next), 64 × 64 × 64 voxels, rgba16float, with usage
// TEXTURE_BINDING | STORAGE_BINDING | COPY_SRC | COPY_DST. Voxel (x, y, z) is texel (x, y, z), and z is
// up. A pass reads `a` (textureLoad, or the sampler's bilinear filter) and writes `b` (textureStore into
// a texture_storage_3d<rgba16float, write>), and then swap() makes `b` current. Each texture has an `id`
// for caching bind groups.
//
// WHY rgba16float: it is what fluid3d.js stores (RGBA16F), so the two backends hold the same 16-bit
// numbers; and in core WebGPU it is filterable and writable as a storage texture. rgba32float needs
// 'float32-filterable' to be sampled; a storage buffer has no filtering, so each trilinear sample (the
// advection's, and the raymarcher's at 96 steps a pixel) would be eight loads and a lerp written by hand.
//
// THE DRAWN FIELDS. The raymarcher reads these two, and any step must write them:
//   phase  r  water: liquid volume fraction, 0 to 1
//          g  ice: solid volume fraction, 0 to 1 (water + ice at most 1, the rest of the voxel is air)
//          b  the ice's damage, 0 intact to 1 slurry (its cracks and colour)
//          a  temperature, K (glow above 850 K, bubbles in liquid hotter than boilT)
//   air    r  vapour (a haze where it passes 0.30)
//          g  cumulus, liquid cloud
//          b  cirrus, ice cloud
//          a  not read
// The cube is the world box [-5, 5] × [-5, 5] × [0, 10], 1 km on a side, z up, its floor at z = 0. A
// world point w is at voxel coordinate v = (w - (-5, -5, 0)) / 10 × 63.
//
// WGSL_SAMPLING is the WGSL that reads a field, for the step's passes and the raymarcher alike. The
// shader that includes it declares `const N_F: f32 = 64.0;` and a sampler `S` (linear, clamp to edge):
//   fetch3D(t, p)    the voxel at p rounded, clamped to [0, 63]³ (textureLoad)
//   sample3D(t, p)   at continuous p clamped to [0.5, 62.5]³: the sampler's bilinear filter on slices z0
//                    and z1, each at its texel centre in z, mixed by the fraction in z in f32 (the
//                    arithmetic of fluid3d.js's atlas, where the hardware filters in a tile)
//   ssGL(e0, e1, x)  smoothstep as its formula, for edges in either order

export const N = 64;
export const FIELD_FORMAT = 'rgba16float';
export const DRAWN = Object.freeze({
  phase: Object.freeze(['water', 'ice', 'damage', 'T']),
  air: Object.freeze(['vapour', 'cumulus', 'cirrus', '']),
});
const BYTES_PER_ROW = N * 8;
const FIELD_BYTES = N * N * N * 8;

export const WGSL_SAMPLING = /* wgsl */ `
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

let HALF = null;
export const halfToFloat = (h) => {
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

// Rejects with the compiler's messages when a shader module has errors
export const checkShaderModule = async (module, label) => {
  const info = await module.getCompilationInfo();
  const errors = info.messages.filter((m) => m.type === 'error');
  if (errors.length) {
    throw new Error(`${label} does not compile: ` + errors.map((m) => `${m.lineNum}:${m.linePos} ${m.message}`).join('; '));
  }
};

export function createCubeFields(device) {
  const TU = GPUTextureUsage, BU = GPUBufferUsage;
  let ids = 0;
  const texture = (label) => {
    const t = device.createTexture({
      label, size: [N, N, N], dimension: '3d', format: FIELD_FORMAT,
      usage: TU.TEXTURE_BINDING | TU.STORAGE_BINDING | TU.COPY_SRC | TU.COPY_DST,
    });
    return { texture: t, view: t.createView({ dimension: '3d' }), id: ++ids };
  };
  const pairs = new Map();
  const sampler = device.createSampler({
    magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'nearest',
    addressModeU: 'clamp-to-edge', addressModeV: 'clamp-to-edge', addressModeW: 'clamp-to-edge',
  });

  // A field of this name: made on first use, the same pair after that
  const add = (name) => {
    let p = pairs.get(name);
    if (!p) {
      p = { a: texture(name + '.a'), b: texture(name + '.b'), swap() { const t = this.a; this.a = this.b; this.b = t; } };
      pairs.set(name, p);
    }
    return p;
  };
  const get = (name) => {
    const p = pairs.get(name);
    if (!p) throw new Error(`cube-fields: no field ${name} (${[...pairs.keys()].join(', ')})`);
    return p;
  };

  // The current texture of a field, read back: 64³ × 4 numbers, x fastest, then y, then z
  const read = async (name) => {
    const f = get(name);
    const buf = device.createBuffer({ size: FIELD_BYTES, usage: BU.MAP_READ | BU.COPY_DST });
    const enc = device.createCommandEncoder();
    enc.copyTextureToBuffer({ texture: f.a.texture }, { buffer: buf, bytesPerRow: BYTES_PER_ROW, rowsPerImage: N }, [N, N, N]);
    device.queue.submit([enc.finish()]);
    await buf.mapAsync(GPUMapMode.READ);
    const h = new Uint16Array(buf.getMappedRange().slice(0));
    buf.unmap();
    buf.destroy();
    return halfToFloat(h);
  };

  const destroy = () => {
    for (const p of pairs.values()) { p.a.texture.destroy(); p.b.texture.destroy(); }
    pairs.clear();
  };

  return { N, format: FIELD_FORMAT, sampler, add, get, has: (name) => pairs.has(name), names: () => [...pairs.keys()], read, destroy };
}
