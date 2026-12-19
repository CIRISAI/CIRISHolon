// House rule: a device job starts only when nvidia-smi shows no other compute process, and stops on a resource breach. Every S1X device
// script imports this first; it exits 75 (the scheduler's "resubmit") when the device is not free.
import { execFileSync } from 'node:child_process';
export function gpuFree() {
  const apps = execFileSync('nvidia-smi', ['--query-compute-apps=pid,name', '--format=csv,noheader']).toString().trim();
  return apps === '' ? null : apps;
}
const busy = gpuFree();
if (busy) {
  console.error(`gpu_guard: another compute process is on the device (${busy.replace(/\n/g, '; ')}); not starting`);
  process.exit(75);
}
