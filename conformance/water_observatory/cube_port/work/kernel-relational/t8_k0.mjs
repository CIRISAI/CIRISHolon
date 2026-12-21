import { readFileSync } from 'node:fs';
const bytes = readFileSync('/home/user/cirisai/cirisholon/engine/kernel/kernel_relational_simd.wasm');
const e = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
// U(k=0) 6x6 from the kernel: uniform fields on L=2
function U0(sched, theta, q, mix) {
  const U = [];
  for (let j = 0; j < 6; j++) {
    e.fd_init(2, sched, theta, q, mix);
    for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) for (let z = 0; z < 2; z++) e.fd_set_cell(x, y, z, (j/3)|0, j%3, 1, 0);
    e.fd_beat(1);
    U.push([...Array(6).keys()].map(i => [e.fd_get_re(0,0,0,(i/3)|0,i%3), e.fd_get_im(0,0,0,(i/3)|0,i%3)]));
  }
  return U; // U[j][i] = <i|U|j>
}
for (const [sched, mix] of [[1, 0.25], [1, 0.28], [0, 0.25], [2, 0.25]]) {
  const U = U0(sched, Math.PI/24, -1/3, mix);
  let maxIm = 0; for (const col of U) for (const [, im] of col) maxIm = Math.max(maxIm, Math.abs(im));
  // equal-copy sector: apply to (1,1,1, i,i,i)/sqrt6 -> phase
  const v = [[1,0],[1,0],[1,0],[0,1],[0,1],[0,1]]; const out = [...Array(6)].map(() => [0,0]);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { out[i][0] += U[j][i][0]*v[j][0] - U[j][i][1]*v[j][1]; out[i][1] += U[j][i][0]*v[j][1] + U[j][i][1]*v[j][0]; }
  const ph = Math.atan2(out[0][1], out[0][0]);
  console.log(`sched=${sched} mix=${mix}: U(k=0) max|Im|=${maxIm.toExponential(1)} (real matrix); equal-copy sigma_y=+1 spinor phase per beat = ${ph.toFixed(9)} rad ; n_enc*theta*(q+mix) = ${((sched===2?15:6)*Math.PI/24*(-1/3+mix)).toFixed(9)} ; pi/48=${(Math.PI/48).toFixed(9)}`);
}
