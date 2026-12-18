// hand6_device.mjs -- the HAND-6 driver's device path (SPEC_HAND6_DRIVE.md sections 3 and 5): the units' modes to the
// device server gpu/hand6_points on a pipe, slice by slice under the GPU lock at or below 75 C (as hand5_gdrive.mjs
// --slice), the card polled every 10 s (a slice ends at 83 C; the run stops at 85 C). The host forms every sum.
import { spawn, execFileSync } from 'node:child_process';

const LOCK = '/home/emoore/CIRISHolon/.claude/gpu.lock';
const gpuTemp = () => { try { return Number(execFileSync('nvidia-smi', ['--query-gpu=temperature.gpu', '--format=csv,noheader']).toString().trim()); } catch (e) { return NaN; } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class Server {
  constructor(path, devThreads, plants, lam, form) {
    this.p = spawn(path, ['--threads', String(devThreads)], { stdio: ['pipe', 'pipe', 'inherit'] });
    this.buf = Buffer.alloc(0); this.want = 0; this.resolve = null; this.dead = null;
    this.p.stdout.on('data', (d) => { this.buf = this.buf.length ? Buffer.concat([this.buf, d]) : d; this.pump(); });
    this.p.on('exit', (c, s) => { this.dead = `hand6_points exited (${c}, ${s})`; if (this.resolve) { const r = this.resolve; this.resolve = null; r(null); } });
    // hand8_points (SPEC_HAND6_DRIVE_AMEND3) reads a u32 form after lam
    const h = Buffer.alloc(form === null || form === undefined ? 12 : 16); h.writeUInt32LE(plants, 0); h.writeDoubleLE(lam, 4);
    if (h.length === 16) h.writeUInt32LE(form, 12);
    this.p.stdin.write(h);
  }
  pump() {
    if (this.resolve && this.buf.length >= this.want) {
      const out = Buffer.from(this.buf.subarray(0, this.want)); this.buf = this.buf.subarray(this.want);
      const r = this.resolve; this.resolve = null; r(out);
    }
  }
  async run(ks, n) {
    if (this.dead) throw new Error(this.dead);
    const b = Buffer.alloc(4 + 32 * n);
    b.writeUInt32LE(n, 0);
    for (let i = 0; i < 4 * n; i++) b.writeDoubleLE(ks[i], 4 + 8 * i);
    this.want = 52 * 8 * n + 4;
    const pr = new Promise((r) => { this.resolve = r; });
    this.p.stdin.write(b); this.pump();
    const out = await pr;
    if (!out) throw new Error(this.dead);
    const e = out.readUInt32LE(52 * 8 * n);
    if (e !== 0) throw new Error(`the device's point refused or returned a non-finite value (flag ${e})`);
    return new Float64Array(out.buffer.slice(out.byteOffset, out.byteOffset + 52 * 8 * n));
  }
  closeWait() { if (this.dead) return Promise.resolve(); const w = new Promise((r) => this.p.once('exit', r)); const z = Buffer.alloc(4); this.p.stdin.write(z); this.p.stdin.end(); return w; }
  kill() { try { process.kill(this.p.pid, 'SIGKILL'); } catch (e) { /* gone */ } }
}

export async function runDevice({ rules, devThreads, slice, lam, plants, nUnits, active, modesOf, sumsOf, sums, counts, keep, form = null }) {
  let dev = null, lockProc = null, start = 0, killed = false, endSlice = false, devSecs = 0, sessions = 0;
  const t0 = Date.now();
  const watch = setInterval(() => {
    if (!dev) return;
    const t = gpuTemp();
    if (t >= 85) { killed = true; dev.kill(); } else if (t >= 83) endSlice = true;
  }, 10000);
  async function acquire() {
    if (slice > 0) {
      for (;;) {
        while (gpuTemp() > 75) await sleep(10000);
        lockProc = spawn('flock', [LOCK, '-c', 'echo locked; exec cat > /dev/null'], { stdio: ['pipe', 'pipe', 'inherit'] });
        await new Promise((r) => lockProc.stdout.once('data', r));
        if (gpuTemp() <= 75) break;
        const w = new Promise((r) => lockProc.once('exit', r)); lockProc.stdin.end(); await w; lockProc = null;
      }
    }
    dev = new Server(rules, devThreads, plants, lam, form); start = Date.now(); sessions++; endSlice = false;
  }
  async function release() {
    if (dev) { await dev.closeWait(); dev = null; devSecs += (Date.now() - start) / 1000; }
    if (lockProc) { const w = new Promise((r) => lockProc.once('exit', r)); lockProc.stdin.end(); await w; lockProc = null; }
  }
  try {
    for (let u = 0; u < nUnits; u++) {
      if (!active(u)) continue;
      if (killed) throw new Error('the card reached 85 C');
      if (!dev) await acquire();
      const { ks, ws } = modesOf(u);
      const I = await dev.run(ks, ws.length);
      sums[u] = sumsOf(ks, ws, I);
      counts[u] = ws.length;
      if (keep) keep(u, sums[u], counts[u]);
      if (slice > 0 && (endSlice || (Date.now() - start) / 1000 >= slice)) await release();
    }
  } finally {
    clearInterval(watch);
    if (killed && dev) dev.kill();
    await release();
  }
  console.error(`device: ${sessions} session(s), ${devSecs.toFixed(1)} s on the card, ${((Date.now() - t0) / 1000).toFixed(1)} s wall`);
}
