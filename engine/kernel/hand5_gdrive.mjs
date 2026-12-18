// THE BATCHED HAND-5 DRIVER (SPEC_HAND5_DRIVE_AMEND3.md): hand5_drive.mjs's line with the rules evaluated on the
// graphics card in batches (gpu/hand5_rules.cu) and the adaptive stacks kept here. Every task's tree of boxes is
// grown breadth first: each box's eight children's rules go to the device together, each box's accept-or-split
// decision is the CPU driver's (the eight sums added in child order from 0.0, the same error, share and limit), and
// when a task's tree is complete its accepted sums are added in the CPU driver's depth-first order (the stack pops the
// last child first). The geometry, the tasks, the tolerances, the counts and the line are hand5_drive.mjs's text.
// usage:
//   node hand5_gdrive.mjs <lam> <field> <axis_q> <q> <tol> <plants> <threads> [max_evals]
//        [--i0 | --i0 <re_bits> <im_bits>] [--cost-only] [--amax <f64>] [--abig <f64>]
//        [--drop-cube <p>] [--drop-shell <m>] [--rules path] [--dev-threads T] [--batch N] [--timeout s]
//        [--plant-order | --plant-order-all | --plant-rule-order] [--box-digest] [--abs-mass] [--slice s] [--checkpoint file]
// --abs-mass prints the line's absolute weight W and mass A (HAND5_AMEND2 section 3, G-W6 part (b)'s case-1 bound)
// --slice s: take the card a slice of at most s device seconds at a time, each under the GPU lock at or below 75 C
// (the driver takes the lock itself; run it outside gpu/gpu_job.sh); --timeout then counts device seconds.
// --checkpoint file: append each finished task; a rerun of the same line skips them.
// --lock path and --no-temp are for the host server only (gpu/h5rules_host): another lock file, no temperature reads.
// <threads> is printed in the line as the CPU driver's is (the gate sets it aside); the device's instances are
// --dev-threads. --plant-order is the twin gate's plant P-DWg (SPEC_HAND5_DRIVE_AMEND4): one accepted box's eight sums added in the
// reverse child order.
import { readFileSync, writeFileSync, appendFileSync, existsSync } from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

const PI = Math.PI; // 0x400921fb54442d18
const TWO_PI = 2.0 * PI; // 0x401921fb54442d18
const TWO_PI_3 = (TWO_PI * TWO_PI) * TWO_PI; // 0x406f019b59389d7b
const STEP = PI / 4.0; // 0x3fe921fb54442d18
const GX = new Float64Array([-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526]);
const GW = new Float64Array([0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538]);
const T3 = PI / 3.0; // 0x3ff0c152382d7365
const HP = PI / 2.0; // 0x3ff921fb54442d18
const THETA = 0.6662394324925153; // 0x3fe551d55bbb8ced
const PMT = PI - THETA; // 0x4003cd85fd5549dd
const A_FRAC = 0.49;
const N_TOP = 512;
const N_CTOP = 24;
const EXT_MAX_DEPTH = 22;
const CUBE_MAX_DEPTH = 16;
const SHELL_MAX_DEPTH = 16;
const CULL_MARGIN = 1e-9;

const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
const hex = (x) => { ff[0] = x; return '0x' + bb[0].toString(16).padStart(16, '0'); };
// SPEC_HAND5_DRIVE_AMEND5 section 4: the digest of the accepted boxes (64-bit FNV-1a over the little-endian bytes of
// each accepted box's two sums, in the order they enter the task's accumulator; the tasks' digests folded in task
// order). It only reads values already formed.
const FNV_OFF = 0xcbf29ce484222325n;
const FNV_P = 0x100000001b3n;
const M64 = (1n << 64n) - 1n;
const foldBits = (h, b) => {
  for (let i = 0; i < 8; i++) { h ^= b & 0xffn; h = (h * FNV_P) & M64; b >>= 8n; }
  return h;
};
const foldF64 = (h, x) => { ff[0] = x; return foldBits(h, bb[0]); };

const parseF64 = (s) => {
  if (/^0x[0-9a-fA-F]{16}$/.test(s)) {
    bb[0] = BigInt(s);
    return ff[0];
  }
  const v = Number(s);
  if (!Number.isFinite(v)) throw new Error(`invalid f64 argument: ${s}`);
  return v;
};
const parseIntArg = (s, name) => {
  const v = /^0x[0-9a-fA-F]+$/i.test(s) ? parseInt(s, 16) : Number(s);
  if (!Number.isInteger(v)) throw new Error(`invalid integer ${name}: ${s}`);
  return v;
};

// Amendment 3 section 2: the nodes of `list_id`, in the binding order.
function nodes(listId) {
  const corner = (m) => [m & 4 ? PI : 0.0, m & 2 ? PI : 0.0, m & 1 ? PI : 0.0];
  const v = [];
  if (listId === 0 || listId === 1) {
    v.push([0.0, 0.0, 0.0]);
    for (let a = 0; a < 3; a++) {
      for (const n of [1.0, -1.0, 2.0, -2.0]) {
        const k = [0.0, 0.0, 0.0];
        k[a] = n * T3;
        v.push(k);
      }
    }
    for (let m = 1; m < 8; m++) v.push(corner(m));
    for (let m = 0; m < 8; m++) v.push([m & 4 ? HP : -HP, m & 2 ? HP : -HP, m & 1 ? HP : -HP]);
    for (const m of [0, 3, 5, 6]) {
      const e = [m & 4 ? 1.0 : -1.0, m & 2 ? 1.0 : -1.0, m & 1 ? 1.0 : -1.0];
      v.push([e[0] * THETA, e[1] * THETA, e[2] * THETA]);
      v.push([e[0] * PMT, e[1] * PMT, e[2] * PMT]);
    }
    if (listId === 1) {
      for (const k of v) {
        k[0] = 0.0 - k[0];
        k[1] = 0.0 - k[1];
        k[2] = 0.0 - k[2];
      }
    }
  } else if (listId === 4) {
    for (let m = 0; m < 8; m++) v.push(corner(m));
  } else {
    throw new Error(`list_id ${listId} has no discrete node set (SPEC_HAND1_DRIVE_AMEND3.md section 2)`);
  }
  return v;
}

function pd(x, y) {
  const d = x - y;
  if (d > PI) return d - TWO_PI;
  if (d < -PI) return d + TWO_PI;
  return d;
}

function psi(u) {
  if (u >= 1.0) return 0.0;
  const u2 = u * u;
  const u3 = u2 * u;
  const u4 = u2 * u2;
  const s = ((35.0 - (84.0 * u)) + (70.0 * u2)) - (20.0 * u3);
  return 1.0 - (u4 * s);
}

function psi2(u) {
  if (u <= 0.5) return 1.0;
  if (u >= 1.0) return 0.0;
  return psi((2.0 * u) - 1.0);
}

function wrapOnce(x) {
  if (x >= PI) return x - TWO_PI;
  if (x < -PI) return x + TWO_PI;
  return x;
}

function distFlat(a, i, b, j) {
  let d = 0.0;
  for (let ax = 0; ax < 3; ax++) {
    const x = Math.abs(pd(a[3 * i + ax], b[3 * j + ax]));
    if (x > d) d = x;
  }
  return d;
}

// Amendment 3 section 2 (centres, half-widths) and amendment 4 section 2 (big cubes, nested or plain, octaves).
function geometry(nodeList, qVec, amax, abig, i0Mode) {
  const nN = nodeList.length;
  const node = new Float64Array(3 * nN);
  for (let m = 0; m < nN; m++) for (let ax = 0; ax < 3; ax++) node[3 * m + ax] = wrapOnce(nodeList[m][ax]);
  const n = i0Mode ? nN : 3 * nN;
  const c = new Float64Array(3 * n);
  if (i0Mode) {
    c.set(node);
  } else {
    let p = 0;
    for (const nd of nodeList) {
      for (const s of [0.0, 1.0, -1.0]) {
        for (let ax = 0; ax < 3; ax++) c[3 * p + ax] = wrapOnce(nd[ax] + (s * qVec[ax]));
        p++;
      }
    }
  }
  const a = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let dmin = Infinity;
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      const d = distFlat(c, i, c, j);
      if (d < dmin) dmin = d;
    }
    if (!(dmin >= 1e-6)) throw new Error(`centre ${i} coincides with another (dmin = ${dmin}): refused`);
    let ap = A_FRAC * dmin;
    if (ap > amax) ap = amax;
    a[i] = ap;
  }
  const big = new Float64Array(nN);
  const noct = new Int32Array(nN);
  let nested = !i0Mode;
  if (!i0Mode) {
    for (let m = 0; m < nN; m++) {
      let dmin = Infinity;
      for (let mm = 0; mm < nN; mm++) {
        if (mm === m) continue;
        const d = distFlat(node, m, node, mm);
        if (d < dmin) dmin = d;
      }
      let am = abig;
      if (A_FRAC * dmin < am) am = A_FRAC * dmin;
      big[m] = am;
      for (let p = 3 * m; p < 3 * m + 3; p++) {
        if (!(distFlat(c, p, node, m) + a[p] <= am / 2.0)) nested = false;
      }
    }
    if (nested) {
      for (let m = 0; m < nN; m++) {
        for (let p = 0; p < n; p++) {
          if (Math.floor(p / 3) !== m && !(distFlat(c, p, node, m) >= big[m] + a[p])) {
            throw new Error(`centre ${p} reaches into the big cube of node ${m}: refused`);
          }
        }
        let nOct = 1;
        let r = big[m] / 2.0;
        while (r > a[3 * m] / 4.0) {
          r = r / 2.0;
          nOct += 1;
        }
        noct[m] = nOct + 1;
      }
    }
  }
  return { c, a, n, node, big, noct, nN, nested };
}

// ---- the device: hand5_rules on a pipe (results of RES bytes: r0, r1, kcalls, wholebox, aw, am)
const RES = 40;
class Rules {
  constructor(path, devThreads, geo, line) {
    this.p = spawn(path, ['--threads', String(devThreads)], { stdio: ['pipe', 'pipe', 'inherit'] });
    this.buf = Buffer.alloc(0);
    this.want = 0;
    this.resolve = null;
    this.dead = null;
    this.p.stdout.on('data', (d) => {
      this.buf = this.buf.length ? Buffer.concat([this.buf, d]) : d;
      this.pump();
    });
    this.p.on('exit', (code, sig) => {
      this.dead = `hand5_rules exited (${code}, ${sig})`;
      if (this.resolve) { const r = this.resolve; this.resolve = null; r(null); }
    });
    this.p.stdin.write(Buffer.concat([geo, line]));
  }
  pump() {
    if (this.resolve && this.buf.length >= this.want) {
      const out = this.buf.subarray(0, this.want);
      this.buf = this.buf.subarray(this.want);
      const r = this.resolve; this.resolve = null; r(Buffer.from(out));
    }
  }
  async run(reqBuf, n) {
    if (this.dead) throw new Error(this.dead);
    const hdr = Buffer.alloc(4); hdr.writeUInt32LE(n, 0);
    this.want = n * RES + 4;
    const pr = new Promise((res) => { this.resolve = res; });
    this.p.stdin.write(Buffer.concat([hdr, reqBuf]));
    this.pump();
    const out = await pr;
    if (!out) throw new Error(this.dead);
    const e = out.readUInt32LE(n * RES);
    if (e !== 0) throw new Error(`the device's integrand refused or returned a non-finite value (flag ${e})`);
    return out;
  }
  close() { const z = Buffer.alloc(4); this.p.stdin.write(z); this.p.stdin.end(); }
  closeWait() { if (this.dead) return Promise.resolve(); const w = new Promise((res) => this.p.once('exit', res)); this.close(); return w; }
  kill() { try { process.kill(this.p.pid, 'SIGKILL'); } catch (e) { /* gone */ } }
}

// ---- the card's temperature (CLAUDE.md, "Building and running"): pause at 83 C, kill at 85 C
const gpuTemp = () => {
  try { return Number(execFileSync('nvidia-smi', ['--query-gpu=temperature.gpu', '--format=csv,noheader']).toString().trim()); }
  catch (e) { return NaN; }
};

{
  const rawArgs = process.argv.slice(2);
  let costOnly = false;
  let i0Mode = false;
  let i0Re = 0.0, i0Im = 0.0;
  let amax = 0.25;
  let amaxStr = '0.25';
  let abig = 0.3;
  let abigStr = '0.3';
  let dropCube = -1;
  let dropShell = -1;
  let rulesPath = join(here, 'gpu', 'build_h5', 'hand5_rules');
  let devThreads = 32768;
  let batch = 32768;
  let timeoutS = 0;
  let plantOrder = false;
  let boxDigest = false;
  let absMass = false;
  let sliceS = 0;
  let lockPath = '/home/emoore/CIRISHolon/.claude/gpu.lock';
  let useTemp = true;
  let ckptPath = null;
  let plantAll = false; // PLANT P-DWg of SPEC_HAND5_DRIVE_AMEND5: every box's eight sums in the reverse child order
  let plantRule = false; // PLANT P-DWr of SPEC_HAND5_DRIVE_AMEND5: every rule's sum on the device in the reverse point order
  const isBits = (s) => typeof s === 'string' && /^0[xX][0-9a-fA-F]{16}$/.test(s);
  const pos = [];
  for (let i = 0; i < rawArgs.length; i++) {
    if (rawArgs[i] === '--cost-only') {
      costOnly = true;
    } else if (rawArgs[i] === '--i0') {
      if (i + 2 < rawArgs.length && isBits(rawArgs[i + 1]) && isBits(rawArgs[i + 2])) {
        i0Re = parseF64(rawArgs[i + 1]);
        i0Im = parseF64(rawArgs[i + 2]);
        i += 2;
      } else {
        i0Mode = true;
      }
    } else if (rawArgs[i] === '--amax') {
      amaxStr = rawArgs[++i];
      amax = parseF64(amaxStr);
    } else if (rawArgs[i] === '--abig') {
      abigStr = rawArgs[++i];
      abig = parseF64(abigStr);
    } else if (rawArgs[i] === '--drop-cube') {
      dropCube = parseIntArg(rawArgs[++i], 'drop-cube');
    } else if (rawArgs[i] === '--drop-shell') {
      dropShell = parseIntArg(rawArgs[++i], 'drop-shell');
    } else if (rawArgs[i] === '--rules') {
      rulesPath = rawArgs[++i];
    } else if (rawArgs[i] === '--dev-threads') {
      devThreads = parseIntArg(rawArgs[++i], 'dev-threads');
    } else if (rawArgs[i] === '--batch') {
      batch = parseIntArg(rawArgs[++i], 'batch');
    } else if (rawArgs[i] === '--timeout') {
      timeoutS = Number(rawArgs[++i]);
    } else if (rawArgs[i] === '--lock') {
      lockPath = rawArgs[++i];
    } else if (rawArgs[i] === '--no-temp') {
      useTemp = false;
    } else if (rawArgs[i] === '--slice') {
      sliceS = Number(rawArgs[++i]);
    } else if (rawArgs[i] === '--checkpoint') {
      ckptPath = rawArgs[++i];
    } else if (rawArgs[i] === '--abs-mass') {
      absMass = true;
    } else if (rawArgs[i] === '--box-digest') {
      boxDigest = true;
    } else if (rawArgs[i] === '--plant-order') {
      plantOrder = true;
    } else if (rawArgs[i] === '--plant-order-all') {
      plantAll = true;
    } else if (rawArgs[i] === '--plant-rule-order') {
      plantRule = true;
    } else if (rawArgs[i].startsWith('--')) {
      console.error(`unknown option: ${rawArgs[i]}`);
      process.exit(2);
    } else {
      pos.push(rawArgs[i]);
    }
  }
  if (pos.length < 7 || pos.length > 8) {
    console.error('usage: node hand5_gdrive.mjs <lam> <field> <axis_q> <q> <tol> <plants> <threads> [max_evals] [options]');
    process.exit(2);
  }

  const lam = parseF64(pos[0]);
  const field = parseIntArg(pos[1], 'field');
  const axisQ = parseIntArg(pos[2], 'axis_q');
  const q = parseF64(pos[3]);
  const tol = parseF64(pos[4]);
  const plants = parseIntArg(pos[5], 'plants');
  const threads = parseIntArg(pos[6], 'threads');
  const maxEvals = pos.length === 8 ? BigInt(pos[7].replace(/_/g, '')) : 0n;

  if (!(lam >= 0.0 && lam <= 4.0)) throw new Error(`lam must be in [0, 4]: ${pos[0]}`);
  if (field < 0 || field > 3) throw new Error(`field out of range 0..3: ${field}`);
  if (axisQ < 0 || axisQ > 2) throw new Error(`axis_q out of range 0..2: ${axisQ}`);
  if (!(tol > 0.0)) throw new Error(`tol must be > 0: ${tol}`);
  if ((plants & ~0x3f) !== 0) throw new Error(`invalid plant bits: ${plants}`);
  const listId = (plants & 0x30) !== 0 ? 1 : 0;
  if (threads < 1) throw new Error(`threads must be >= 1: ${threads}`);
  if (maxEvals < 0n) throw new Error(`max_evals must be >= 0: ${maxEvals}`);
  if (!(amax > 0.0) || !(abig > 0.0)) throw new Error('amax and abig must be > 0');

  const qVec = [0.0, 0.0, 0.0];
  qVec[axisQ] = q;
  const geo = geometry(nodes(listId), qVec, amax, abig, i0Mode);
  const nC = geo.n;
  const nN = geo.nN;
  let maxOct = 0;
  for (let m = 0; m < nN; m++) if (geo.noct[m] > maxOct) maxOct = geo.noct[m];
  const b01 = (x) => (x ? 1 : 0);
  if (dropCube >= nC) throw new Error(`--drop-cube ${dropCube} out of range 0..${nC}`);
  if (dropShell >= 0 && !(geo.nested && dropShell < nN)) {
    throw new Error(`--drop-shell ${dropShell}: the run is plain or the node is out of range`);
  }

  const share = geo.nested ? 0.25 : 0.5;
  const extBoxTol = ((tol * share) * TWO_PI_3) / 512.0;
  const cubeBoxTol = ((tol * share) * TWO_PI_3) / (nC * 24.0);
  const shellBoxTol = new Float64Array(nN);
  const shellOff = new Int32Array(nN + 1);
  for (let m = 0; m < nN; m++) {
    shellBoxTol[m] = ((tol * 0.5) * TWO_PI_3) / (nN * (24 * geo.noct[m]));
    shellOff[m + 1] = shellOff[m] + (geo.nested ? 24 * geo.noct[m] : 0);
  }
  const cubeBase = N_TOP;
  const shellBase = N_TOP + N_CTOP * nC;
  const nTasks = shellBase + shellOff[nN];

  // the device's geometry block (hand5_rules.cuh H5Geo) and the line
  const MAXC = 128, MAXN = 40;
  if (nC > MAXC || nN > MAXN) throw new Error('geometry exceeds the device block');
  const single = field === 0;
  const nv = (i0Mode || single) ? 1 : 3;
  const geoBuf = Buffer.alloc(32 + 8 * (3 * MAXC + MAXC + 3 * MAXN + MAXN + 8 + 3));
  geoBuf.writeUInt32LE(nC, 0); geoBuf.writeUInt32LE(nN, 4); geoBuf.writeUInt32LE(geo.nested ? 1 : 0, 8);
  geoBuf.writeUInt32LE(nv, 12); geoBuf.writeUInt32LE(i0Mode ? 1 : 0, 16); geoBuf.writeUInt32LE(single ? 1 : 0, 20);
  geoBuf.writeUInt32LE(plantRule ? 2 : 0, 24);
  {
    let o = 32;
    const put = (arr, len) => { for (let i = 0; i < len; i++) geoBuf.writeDoubleLE(i < arr.length ? arr[i] : 0.0, o + 8 * i); o += 8 * len; };
    put(geo.c, 3 * MAXC); put(geo.a, MAXC); put(geo.node, 3 * MAXN); put(geo.big, MAXN); put(GX, 4); put(GW, 4);
    put([PI, TWO_PI, CULL_MARGIN], 3);
  }
  const lineBuf = Buffer.alloc(40);
  lineBuf.writeUInt32LE(field, 0); lineBuf.writeUInt32LE(plants, 4);
  lineBuf.writeDoubleLE(lam, 8); lineBuf.writeDoubleLE(qVec[0], 16); lineBuf.writeDoubleLE(qVec[1], 24); lineBuf.writeDoubleLE(qVec[2], 32);

  // the tasks, as the CPU driver's worker forms them: [kind, idx, m, sg, c0, c1, c2, h0, h1, h2, startDepth, minDepth,
  // maxDepth, boxTol]
  function taskSpec(task) {
    if (task < cubeBase) {
      const ix = task >> 6;
      const iy = (task >> 3) & 7;
      const iz = task & 7;
      const lo0 = (ix - 4) * STEP, hi0 = (ix - 3) * STEP;
      const lo1 = (iy - 4) * STEP, hi1 = (iy - 3) * STEP;
      const lo2 = (iz - 4) * STEP, hi2 = (iz - 3) * STEP;
      return [0, 0, 0, 1.0, (lo0 + hi0) / 2.0, (lo1 + hi1) / 2.0, (lo2 + hi2) / 2.0,
        (hi0 - lo0) / 2.0, (hi1 - lo1) / 2.0, (hi2 - lo2) / 2.0, 3, 3, EXT_MAX_DEPTH, extBoxTol];
    } else if (task < shellBase) {
      const t = task - cubeBase;
      const p = Math.floor(t / N_CTOP);
      const b = t % N_CTOP;
      const y = b >> 2;
      const ia = (b >> 1) & 1;
      const ib = b & 1;
      return [1, p, y >> 1, (y & 1) === 0 ? 1.0 : -1.0, 0.5, ia ? 0.5 : -0.5, ib ? 0.5 : -0.5, 0.5, 0.5, 0.5,
        0, 2, CUBE_MAX_DEPTH, cubeBoxTol];
    }
    const t = task - shellBase;
    let nd = 0;
    while (shellOff[nd + 1] <= t) nd++;
    const sIdx = t - shellOff[nd];
    const nb = geo.noct[nd];
    const nOct = sIdx % nb;
    const b = Math.floor(sIdx / nb);
    const y = b >> 2;
    const ia = (b >> 1) & 1;
    const ib = b & 1;
    let p2 = 1.0;
    const halvings = nOct < nb - 1 ? nOct : nb - 1;
    for (let i = 0; i < halvings; i++) p2 = p2 / 2.0;
    const ct = nOct < nb - 1 ? 0.75 * p2 : 0.5 * p2;
    const ht = nOct < nb - 1 ? 0.25 * p2 : 0.5 * p2;
    return [2, nd, y >> 1, (y & 1) === 0 ? 1.0 : -1.0, ct, ia ? 0.5 : -0.5, ib ? 0.5 : -0.5, ht, 0.5, 0.5,
      0, 1, SHELL_MAX_DEPTH, shellBoxTol[nd]];
  }

  // a task's tree: node i has its box, value and depth; after its expansion either its sums (accepted) or the index
  // of its first child (eight in child order)
  class Tree {
    constructor(task, spec) {
      this.task = task; this.spec = spec;
      this.cap = 64; this.n = 0;
      this.box = new Float64Array(6 * this.cap); this.val = new Float64Array(2 * this.cap);
      this.depth = new Int32Array(this.cap); this.kid = new Int32Array(this.cap); this.sum = new Float64Array(2 * this.cap);
      this.vol0 = (spec[7] * spec[8]) * spec[9];
      this.acc0 = 0.0; this.acc1 = 0.0; this.evals = 0n; this.boxes = 0n; this.capped = 0n; this.kcalls = 0n;
      this.aw = 0.0; this.am = 0.0; // the accepted boxes' absolute weight and mass (HAND5_AMEND2 section 3)
      this.open = 0; // nodes awaiting expansion or in flight
    }
    add(c0, c1, c2, h0, h1, h2, v0, v1, d) {
      if (this.n === this.cap) {
        const g = (A, k) => { const B = new A.constructor(k * this.cap * 2); B.set(A); return B; };
        this.box = g(this.box, 6); this.val = g(this.val, 2); this.depth = g(this.depth, 1); this.kid = g(this.kid, 1); this.sum = g(this.sum, 2);
        this.cap *= 2;
      }
      const i = this.n++;
      this.box[6 * i] = c0; this.box[6 * i + 1] = c1; this.box[6 * i + 2] = c2;
      this.box[6 * i + 3] = h0; this.box[6 * i + 4] = h1; this.box[6 * i + 5] = h2;
      this.val[2 * i] = v0; this.val[2 * i + 1] = v1; this.depth[i] = d; this.kid[i] = -2;
      return i;
    }
    // the CPU driver's stack order: pop the root; an accepted node adds its sums; a split node pushes its children
    // 0 .. 7, so child 7 is popped first
    replay() {
      const st = [0];
      let a0 = 0.0, a1 = 0.0;
      let dig = FNV_OFF;
      while (st.length) {
        const i = st.pop();
        if (this.kid[i] === -1) {
          a0 = a0 + this.sum[2 * i]; a1 = a1 + this.sum[2 * i + 1];
          if (boxDigest) dig = foldF64(foldF64(dig, this.sum[2 * i]), this.sum[2 * i + 1]);
        }
        else if (this.kid[i] >= 0) { for (let k = 0; k < 8; k++) st.push(this.kid[i] + k); }
        else throw new Error(`task ${this.task}: node ${i} was never expanded`);
      }
      this.acc0 = a0; this.acc1 = a1; this.dig = dig;
    }
  }

  const reqBytes = 72;
  const writeReq = (buf, j, spec, c0, c1, c2, h0, h1, h2) => {
    const o = j * reqBytes;
    buf.writeUInt32LE(spec[0], o); buf.writeUInt32LE(spec[1], o + 4); buf.writeUInt32LE(spec[2], o + 8); buf.writeUInt32LE(0, o + 12);
    buf.writeDoubleLE(spec[3], o + 16);
    buf.writeDoubleLE(c0, o + 24); buf.writeDoubleLE(c1, o + 32); buf.writeDoubleLE(c2, o + 40);
    buf.writeDoubleLE(h0, o + 48); buf.writeDoubleLE(h1, o + 56); buf.writeDoubleLE(h2, o + 64);
  };

  const t0 = process.hrtime.bigint();
  const now = () => Number(process.hrtime.bigint() - t0) / 1e9;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // the device: one session for the whole line (sliceS = 0; the caller holds the GPU lock, gpu/gpu_job.sh), or one
  // session a slice of at most sliceS seconds, each taken under the GPU lock at or below 75 C and released after
  let dev = null, lockProc = null, sliceStart = 0, devSecs = 0, slices = 0;
  let paused = false, killed = false, hot85 = 0, endSlice = false;
  const LOCK = lockPath;
  async function acquire() {
    if (sliceS <= 0) { dev = new Rules(rulesPath, devThreads, geoBuf, lineBuf); sliceStart = now(); slices++; return; }
    for (;;) {
      while (useTemp && gpuTemp() > 75) await sleep(10000);
      // the holder waits on its stdin, a pipe from this process: if the driver dies, the pipe closes, the holder exits and
      // the lock is released (a holder that only slept outlived a killed driver and kept the lock)
      lockProc = spawn('flock', [LOCK, '-c', 'echo locked; exec cat > /dev/null'], { stdio: ['pipe', 'pipe', 'inherit'] });
      await new Promise((res) => lockProc.stdout.once('data', res));
      if (!useTemp || gpuTemp() <= 75) break;
      await dropLock();
    }
    dev = new Rules(rulesPath, devThreads, geoBuf, lineBuf); sliceStart = now(); slices++; endSlice = false;
  }
  async function dropLock() {
    if (!lockProc) return;
    const w = new Promise((res) => lockProc.once('exit', res));
    lockProc.stdin.end();
    await w;
    lockProc = null;
  }
  async function release() {
    if (dev) { await dev.closeWait(); dev = null; devSecs += now() - sliceStart; }
    await dropLock();
  }
  const watch = setInterval(() => {
    if (!dev || !useTemp) return;
    const t = gpuTemp();
    if (t >= 85) { hot85++; killed = true; dev.kill(); }
    else if (t >= 83) { if (sliceS > 0) endSlice = true; else paused = true; }
    else if (paused && t <= 80) paused = false;
  }, 10000);
  const waitCool = async () => { while (paused && !killed) await sleep(2000); };
  const devTime = () => devSecs + (dev ? now() - sliceStart : 0);

  const done = new Array(nTasks);
  // the checkpoint: one row a finished task (its sums' bits and counts); a restarted line skips those tasks, each of
  // which is computed alone, so the line is the same in every bit
  // the line's key: its arguments without the ones that change no bit of it (the device server, slices, limits, lock);
  // every certified server gives the CPU driver's bits, so a line may resume on another
  const noKey = ['--slice', '--checkpoint', '--timeout', '--lock', '--rules', '--dev-threads', '--batch'];
  const keyOf = (v) => v.filter((a, i) => a !== '--no-temp' && !noKey.includes(a) && !noKey.includes(v[i - 1])).join(' ');
  const lineKey = keyOf(process.argv.slice(2));
  if (ckptPath) {
    if (existsSync(ckptPath)) {
      const rows = readFileSync(ckptPath, 'utf8').split('\n').filter(Boolean);
      if (keyOf(rows[0].replace(/^# /, '').split(' ')) !== lineKey) throw new Error(`checkpoint ${ckptPath} is another line's (${rows[0]})`);
      for (const r of rows.slice(1)) {
        const o = JSON.parse(r);
        done[o.task] = { task: o.task, acc0: parseF64(o.acc0), acc1: parseF64(o.acc1), evals: BigInt(o.evals), boxes: BigInt(o.boxes), capped: BigInt(o.capped), kcalls: BigInt(o.kcalls), dig: BigInt(o.dig), aw: o.aw ?? 0, am: o.am ?? 0 };
      }
    } else writeFileSync(ckptPath, '# ' + lineKey + '\n');
  }
  const queue = []; // [tree, node] pairs awaiting expansion, FIFO
  let nextTask = 0;
  let claimed = 0n;
  let hitCap = false, timedOut = false;
  const hasCap = maxEvals > 0n;
  let planted = !plantOrder; // the plant fires once
  let plantAt = null;
  const finish = (tr) => {
    tr.replay();
    done[tr.task] = { task: tr.task, acc0: tr.acc0, acc1: tr.acc1, evals: tr.evals, boxes: tr.boxes, capped: tr.capped, kcalls: tr.kcalls, dig: tr.dig, aw: tr.aw, am: tr.am };
    if (ckptPath) {
      appendFileSync(ckptPath, JSON.stringify({ task: tr.task, acc0: hex(tr.acc0), acc1: hex(tr.acc1), evals: String(tr.evals),
        boxes: String(tr.boxes), capped: String(tr.capped), kcalls: String(tr.kcalls), dig: '0x' + tr.dig.toString(16), aw: tr.aw, am: tr.am }) + '\n');
    }
  };
  for (const r of done) if (r) claimed += r.evals;
  const maxExp = Math.max(1, Math.floor(batch / 8));

  while (nextTask < nTasks && done[nextTask]) nextTask++;
  while (nextTask < nTasks || queue.length) {
    if (timeoutS > 0 && (sliceS > 0 ? devTime() : now()) > timeoutS) { timedOut = true; break; }
    await waitCool();
    if (killed) break;
    if (!dev) await acquire();
    // this round: up to maxExp expansions from the queue, and new tasks' roots while the batch has room
    const exps = queue.splice(0, Math.min(queue.length, maxExp));
    const roots = [];
    while (nextTask < nTasks && exps.length * 8 + roots.length < batch && queue.length < 4 * maxExp) {
      roots.push(new Tree(nextTask, taskSpec(nextTask)));
      nextTask++;
      while (nextTask < nTasks && done[nextTask]) nextTask++;
    }
    const n = exps.length * 8 + roots.length;
    if (n === 0) break;
    if (hasCap) {
      claimed += 64n * BigInt(roots.length) + 512n * BigInt(exps.length);
      if (claimed > maxEvals) { hitCap = true; break; }
    }
    const buf = Buffer.alloc(n * reqBytes);
    let j = 0;
    for (const tr of roots) { const s = tr.spec; writeReq(buf, j++, s, s[4], s[5], s[6], s[7], s[8], s[9]); }
    const kids = new Float64Array(exps.length * 24);
    for (let e = 0; e < exps.length; e++) {
      const [tr, i] = exps[e];
      const c0 = tr.box[6 * i], c1 = tr.box[6 * i + 1], c2 = tr.box[6 * i + 2];
      const hc0 = tr.box[6 * i + 3] / 2.0;
      const hc1 = tr.box[6 * i + 4] / 2.0;
      const hc2 = tr.box[6 * i + 5] / 2.0;
      let kid = 0;
      for (let sxi = 0; sxi < 2; sxi++) {
        const sx = sxi === 0 ? -1.0 : 1.0;
        const cc0 = c0 + sx * hc0;
        for (let syi = 0; syi < 2; syi++) {
          const sy = syi === 0 ? -1.0 : 1.0;
          const cc1 = c1 + sy * hc1;
          for (let szi = 0; szi < 2; szi++) {
            const sz = szi === 0 ? -1.0 : 1.0;
            const cc2 = c2 + sz * hc2;
            kids[24 * e + 3 * kid] = cc0; kids[24 * e + 3 * kid + 1] = cc1; kids[24 * e + 3 * kid + 2] = cc2;
            writeReq(buf, j++, tr.spec, cc0, cc1, cc2, hc0, hc1, hc2);
            kid++;
          }
        }
      }
    }
    let out;
    try { out = await dev.run(buf, n); } catch (err) { if (killed) break; throw err; }
    j = 0;
    for (const tr of roots) {
      const r0 = out.readDoubleLE(RES * j), r1 = out.readDoubleLE(RES * j + 8), kc = out.readUInt32LE(RES * j + 16);
      j++;
      const s = tr.spec;
      tr.boxes += 1n; tr.evals += 64n; tr.kcalls += BigInt(kc);
      tr.add(s[4], s[5], s[6], s[7], s[8], s[9], r0, r1, s[10]);
      tr.open = 1;
      queue.push([tr, 0]);
    }
    for (let e = 0; e < exps.length; e++) {
      const [tr, i] = exps[e];
      const s = tr.spec;
      const h0 = tr.box[6 * i + 3], h1 = tr.box[6 * i + 4], h2 = tr.box[6 * i + 5];
      const hc0 = h0 / 2.0, hc1 = h1 / 2.0, hc2 = h2 / 2.0;
      const v0 = new Float64Array(8), v1 = new Float64Array(8);
      let kaw = 0.0, kam = 0.0;
      for (let k = 0; k < 8; k++) {
        v0[k] = out.readDoubleLE(RES * j); v1[k] = out.readDoubleLE(RES * j + 8); tr.kcalls += BigInt(out.readUInt32LE(RES * j + 16));
        kaw += out.readDoubleLE(RES * j + 24); kam += out.readDoubleLE(RES * j + 32);
        j++;
      }
      let sum0 = 0.0;
      let sum1 = 0.0;
      if (plantAll) { for (let k = 7; k >= 0; k--) { sum0 = sum0 + v0[k]; sum1 = sum1 + v1[k]; } }
      else { for (let k = 0; k < 8; k++) { sum0 = sum0 + v0[k]; sum1 = sum1 + v1[k]; } }
      tr.boxes += 8n;
      tr.evals += 512n;
      const d = tr.depth[i];
      const e0 = Math.abs(sum0 - tr.val[2 * i]);
      const e1 = Math.abs(sum1 - tr.val[2 * i + 1]);
      const err = e0 >= e1 ? e0 : e1;
      const shareB = ((h0 * h1) * h2) / tr.vol0;
      const limit = s[13] * shareB;
      tr.open--;
      if ((err <= limit && d + 1 >= s[11]) || d + 1 >= s[12]) {
        if (err > limit) tr.capped += 1n;
        if (!planted) {
          // PLANT P-DWg (SPEC_HAND5_DRIVE_AMEND4): at the first accepted box where it moves a bit, the box's eight
          // sums added in the reverse child order go into its task's accumulator
          let p0 = 0.0, p1 = 0.0;
          for (let k = 7; k >= 0; k--) { p0 = p0 + v0[k]; p1 = p1 + v1[k]; }
          if (p0 !== sum0 || p1 !== sum1) {
            plantAt = { task: tr.task, node: i, depth: d, d0: p0 - sum0, d1: p1 - sum1 };
            sum0 = p0; sum1 = p1; planted = true;
          }
        }
        tr.kid[i] = -1; tr.sum[2 * i] = sum0; tr.sum[2 * i + 1] = sum1;
        tr.aw += kaw; tr.am += kam;
      } else {
        const base = tr.n;
        for (let k = 0; k < 8; k++) {
          tr.add(kids[24 * e + 3 * k], kids[24 * e + 3 * k + 1], kids[24 * e + 3 * k + 2], hc0, hc1, hc2, v0[k], v1[k], d + 1);
        }
        tr.kid[i] = base;
        for (let k = 0; k < 8; k++) queue.push([tr, base + k]);
        tr.open += 8;
      }
      if (tr.open === 0) finish(tr);
    }
    if (sliceS > 0 && (endSlice || now() - sliceStart >= sliceS)) await release();
  }
  clearInterval(watch);
  if (!killed) await release();
  else await dropLock();
  const secs = Number(process.hrtime.bigint() - t0) / 1e9;
  console.error(`device: ${slices} session(s), ${devTime().toFixed(1)} s on the card, ${secs.toFixed(1)} s wall`);
  const dropStr = dropCube >= 0 ? `cube${dropCube}` : (dropShell >= 0 ? `shell${dropShell}` : 'none');
  const part = [[0n, 0n, 0n], [0n, 0n, 0n], [0n, 0n, 0n]];
  let kcalls = 0n;
  const tally = (r) => {
    const t = part[r.task < cubeBase ? 0 : (r.task < shellBase ? 1 : 2)];
    t[0] += r.evals;
    t[1] += r.boxes;
    t[2] += r.capped;
    kcalls += r.kcalls;
  };
  const head =
    `lam=${pos[0]} field=${field} axis=${axisQ} q=${pos[3]} tol=${pos[4]} plants=${plants} threads=${threads}`;
  const counts = () =>
    `evals=${part[0][0] + part[1][0] + part[2][0]} kcalls=${kcalls} ` +
    `boxes=${part[0][1] + part[1][1] + part[2][1]} capped=${part[0][2] + part[1][2] + part[2][2]} ` +
    `ext_evals=${part[0][0]} ext_boxes=${part[0][1]} ext_capped=${part[0][2]} ` +
    `cube_evals=${part[1][0]} cube_boxes=${part[1][1]} cube_capped=${part[1][2]} ` +
    `shell_evals=${part[2][0]} shell_boxes=${part[2][1]} shell_capped=${part[2][2]} ` +
    `centres=${nC} nested=${b01(geo.nested)} i0_mode=${b01(i0Mode)} amax=${amaxStr} abig=${abigStr} ` +
    `octaves=${maxOct} drop=${dropStr}`;
  if (killed) {
    console.log(`KILLED ${head} the card reached 85 C (${hot85}) secs=${secs.toFixed(3)}`);
    process.exit(85);
  }
  if (hitCap || timedOut) {
    for (const r of done) if (r) tally(r);
    console.log(`CAPPED ${head} ${counts()} max_evals=${maxEvals}${timedOut ? ` timeout=${timeoutS}` : ''} secs=${secs.toFixed(3)}`);
    process.exit(0);
  }
  const get = (task) => {
    const r = done[task];
    if (!r) throw new Error(`missing task ${task}`);
    return r;
  };

  let tot0 = 0.0;
  let tot1 = 0.0;
  for (let idx = 0; idx < N_TOP; idx++) {
    const r = get(idx);
    tot0 = tot0 + r.acc0;
    tot1 = tot1 + r.acc1;
    tally(r);
  }
  for (let p = 0; p < nC; p++) {
    let c0 = 0.0;
    let c1 = 0.0;
    for (let b = 0; b < N_CTOP; b++) {
      const r = get(cubeBase + N_CTOP * p + b);
      c0 = c0 + r.acc0;
      c1 = c1 + r.acc1;
      tally(r);
    }
    if (p !== dropCube) {
      tot0 = tot0 + c0;
      tot1 = tot1 + c1;
    }
  }
  for (let m = 0; m < nN; m++) {
    let c0 = 0.0;
    let c1 = 0.0;
    for (let s = 0; s < shellOff[m + 1] - shellOff[m]; s++) {
      const r = get(shellBase + shellOff[m] + s);
      c0 = c0 + r.acc0;
      c1 = c1 + r.acc1;
      tally(r);
    }
    if (m !== dropShell) {
      tot0 = tot0 + c0;
      tot1 = tot1 + c1;
    }
  }

  const dRe = tot0 / TWO_PI_3;
  const dIm = tot1 / TWO_PI_3;
  const re = dRe + i0Re;
  const im = dIm + i0Im;
  const value = costOnly
    ? 're_bits=HIDDEN im_bits=HIDDEN d_re_bits=HIDDEN d_im_bits=HIDDEN i0_re_bits=HIDDEN i0_im_bits=HIDDEN'
    : `re_bits=${hex(re)} im_bits=${hex(im)} re=${re.toExponential(16)} im=${im.toExponential(16)} ` +
      `d_re_bits=${hex(dRe)} d_im_bits=${hex(dIm)} i0_re_bits=${hex(i0Re)} i0_im_bits=${hex(i0Im)}`;
  let absStr = '';
  if (absMass) {
    let aw = 0.0, am = 0.0;
    for (let t = 0; t < nTasks; t++) { aw += get(t).aw; am += get(t).am; }
    absStr = ` abs_w=${(aw / TWO_PI_3).toExponential(6)} abs_m=${(am / TWO_PI_3).toExponential(6)} abs_tasks=${nTasks}`;
  }
  let digStr = absStr;
  if (boxDigest) {
    let h = FNV_OFF;
    for (let t = 0; t < nTasks; t++) h = foldBits(h, get(t).dig);
    digStr = absStr + ` box_digest=0x${h.toString(16).padStart(16, '0')}`;
  }
  console.log(`OK ${head} ${value} ${counts()}${digStr} secs=${secs.toFixed(3)}`);
  if (plantOrder) console.error(`plant-order: ${planted ? 'one box summed in the reverse child order: ' + JSON.stringify(plantAt) : 'no box where the reverse order moves a bit'}`);
}
