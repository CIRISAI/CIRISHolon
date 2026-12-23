// Scratch: the page's raymarcher, as it stands in the repository, with one added way in: two fields filled from outside.
//   node build_draw.mjs   ->  fluid3d_draw.js, cam.js
import fs from 'node:fs';
const DOCS = process.argv[2] || new URL('../../../../../../docs', import.meta.url).pathname;   // the repository's docs/, or the one given
let src = fs.readFileSync(DOCS + '/holon-draw/fluid3d.js', 'utf8');
for (const need of ['const RAYMARCH_FS = `', 'function link(gl, vsSrc, fsSrc)', 'const QUAD_VS = `', 'const ATLAS = N * TILES;']) if (src.split(need).length !== 2) throw new Error('not found once: ' + need);
src += `
// ---- scratch addition (not in the repository's file): the raymarcher above over two fields filled from outside ----
export function createCubeDraw(gl) {
  gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_color_buffer_half_float");
  gl.getExtension("OES_texture_float_linear"); gl.getExtension("OES_texture_half_float_linear");
  const vao = gl.createVertexArray();
  const prog = link(gl, QUAD_VS, RAYMARCH_FS);
  const mk = () => { const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, ATLAS, ATLAS, 0, gl.RGBA, gl.FLOAT, null); return tex; };
  const phase = mk(), air = mk();
  const U = {}; for (const n of ["uPhase", "uAir", "uInvVP", "uCamPos", "uTime", "uRhoIce", "uBoilT", "uSupercrit", "uSubId", "uDropSector"]) U[n] = gl.getUniformLocation(prog, n);
  const upload = (phaseAtlas, airAtlas) => {
    gl.bindTexture(gl.TEXTURE_2D, phase); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ATLAS, ATLAS, gl.RGBA, gl.FLOAT, phaseAtlas);
    gl.bindTexture(gl.TEXTURE_2D, air); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ATLAS, ATLAS, gl.RGBA, gl.FLOAT, airAtlas);
  };
  const render = (W, H, invVP, camPos, params, time) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.useProgram(prog); gl.bindVertexArray(vao);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, phase); gl.uniform1i(U.uPhase, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, air); gl.uniform1i(U.uAir, 1);
    gl.uniformMatrix4fv(U.uInvVP, false, invVP); gl.uniform3f(U.uCamPos, camPos[0], camPos[1], camPos[2]);
    gl.uniform1f(U.uTime, time || 0); gl.uniform1f(U.uRhoIce, params.rhoIce ?? 0.917); gl.uniform1f(U.uBoilT, params.boilT ?? 373.15);
    gl.uniform1f(U.uSupercrit, params.supercrit ? 1.0 : 0.0); gl.uniform1f(U.uSubId, 0.0); gl.uniform1f(U.uDropSector, 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return { upload, render, N, ATLAS };
}
`;
fs.writeFileSync('fluid3d_draw.js', src);
// the page's camera, as it stands in the page
const page = fs.readFileSync(DOCS + '/water-cube/index.html', 'utf8');
const a = page.indexOf('    const vp = new Float32Array(16);'), b = page.indexOf('    function syncPhysicsControls()');
if (a < 0 || b < 0 || b < a) throw new Error('camera block not found');
fs.writeFileSync('cam.js', page.slice(a, b) + '\nexport { vp, invVP, camPos, invertMat4, buildVP };\n');
console.log('fluid3d_draw.js', src.length, 'bytes; cam.js', b - a, 'bytes');
