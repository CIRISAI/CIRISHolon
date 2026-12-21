// lib/procfs.mjs: readings of /proc for timing, placement and process keys (README 2.7, 6.2, 7.7; stake section 7,
// "The clock" and "Placement and load", section 8 G9). Node only; reads, never writes.

import { readFileSync, readdirSync } from 'node:fs';

const pidOf = (pid) => {
  if (pid === 'self') return process.pid;
  if (!Number.isInteger(pid) || pid < 1) throw new Error(`procfs: pid ${pid}`);
  return pid;
};

// Fields of /proc/<pid>/stat numbered from 1 as proc(5) numbers them. The command (field 2) is in parentheses and
// can hold spaces and parentheses, so the fields after it are read from the last ')'.
function statFields(pid) {
  const s = readFileSync(`/proc/${pidOf(pid)}/stat`, 'utf8');
  const close = s.lastIndexOf(')');
  const head = s.slice(0, s.indexOf(' '));
  const comm = s.slice(s.indexOf('(') + 1, close);
  const rest = s.slice(close + 2).trim().split(/\s+/);
  return (n) => (n === 1 ? head : n === 2 ? comm : rest[n - 3]);
}

const int = (x, what) => {
  const v = Number(x);
  if (!Number.isInteger(v)) throw new Error(`procfs: ${what} is not an integer: ${x}`);
  return v;
};

// steal() -> field 8 of /proc/stat's cpu line (stake section 7, "The clock").
export function steal() {
  const line = readFileSync('/proc/stat', 'utf8').split('\n').find((l) => /^cpu\s/.test(l));
  if (!line) throw new Error('procfs: /proc/stat has no cpu line');
  return int(line.trim().split(/\s+/)[8], 'steal');
}

// processor(pid | 'self') -> field 39 of /proc/<pid>/stat, the processor the task last ran on.
export function processor(pid) {
  return int(statFields(pid)(39), 'processor');
}

// startTicks(pid) -> field 22 of /proc/<pid>/stat, the start time in clock ticks after boot.
export function startTicks(pid) {
  return int(statFields(pid)(22), 'start time');
}

// key(pid) -> [pid, start]: a process key (stake section 8, G9 (ii); README 6.2).
export function key(pid) {
  const p = pidOf(pid);
  return [p, startTicks(p)];
}

// loadavg() -> the three load averages of /proc/loadavg (README 7.7).
export function loadavg() {
  const [one, five, fifteen] = readFileSync('/proc/loadavg', 'utf8').trim().split(/\s+/).map(Number);
  return { one, five, fifteen };
}

// cpuModel() -> the first `model name` of /proc/cpuinfo.
export function cpuModel() {
  const line = readFileSync('/proc/cpuinfo', 'utf8').split('\n').find((l) => /^model name\s*:/.test(l));
  if (!line) throw new Error('procfs: /proc/cpuinfo has no model name');
  return line.slice(line.indexOf(':') + 1).trim();
}

// allowed(pid | 'self') -> Cpus_allowed_list of /proc/<pid>/status (README 6.2, 7.7).
export function allowed(pid) {
  const line = readFileSync(`/proc/${pidOf(pid)}/status`, 'utf8').split('\n').find((l) => l.startsWith('Cpus_allowed_list:'));
  if (!line) throw new Error('procfs: no Cpus_allowed_list');
  return line.slice('Cpus_allowed_list:'.length).trim();
}

// descendants(pid | 'self') -> every process below pid in the tree (children, their children, ...), by field 4 (the
// parent) of each /proc/<n>/stat: [{pid, comm, cmdline}], `cmdline` the arguments joined by single spaces. A process
// that ends while the tree is read is left out.
export function descendants(pid) {
  const root = pidOf(pid);
  const parent = new Map();
  for (const name of readdirSync('/proc')) {
    if (!/^\d+$/.test(name)) continue;
    try { parent.set(Number(name), int(statFields(Number(name))(4), 'parent')); } catch { /* ended while read */ }
  }
  const children = new Map();
  for (const [p, pp] of parent) {
    if (!children.has(pp)) children.set(pp, []);
    children.get(pp).push(p);
  }
  const out = [];
  const queue = [...(children.get(root) ?? [])].sort((a, b) => a - b);
  while (queue.length) {
    const p = queue.shift();
    try {
      const comm = readFileSync(`/proc/${p}/comm`, 'utf8').trim();
      const cmdline = readFileSync(`/proc/${p}/cmdline`, 'utf8').split('\0').filter((x) => x !== '').join(' ');
      out.push({ pid: p, comm, cmdline });
    } catch { continue; }
    queue.push(...(children.get(p) ?? []).sort((a, b) => a - b));
  }
  return out;
}

// pidMax() -> /proc/sys/kernel/pid_max (stake section 8, G9: the guest's pid_max).
export function pidMax() {
  return int(readFileSync('/proc/sys/kernel/pid_max', 'utf8').trim(), 'pid_max');
}
