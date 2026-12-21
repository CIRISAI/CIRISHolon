// lib/gate.mjs: row printing, the gate JSON, its .out, exit codes (README 2.7, 3.7, 8 "Errors", 9.0). Node only.
//
// Printed lines (README 9.0, 2.7), with P the gate's printed name, `G<n>`:
//   P row: <what>                 P RED row: <what>                      (g.row; not printed under g.quiet(true))
//   P plant <L> sector: <what>: <count>                                  (g.sector)
//   P plant <L> <id>: <what>: green|red                                  (g.plantRow, whatever quiet is)
//   P plant <L>: convicted        P RED plant <L>: not convicted         (g.plant; `P plant <L>: not read` for null)
//   <line as given>                                                      (g.note, whatever quiet is)
//   P fault: <line>                                                      (g.fault)
//   P error: <name>: <message>    sealed: P error: <name>: <file>        (g.error)
//   P: GREEN                      P: RED (<k> red rows)                  (last line of g.finish)
// The JSON and, beside it, <record>.out (every line printed) are written once, at finish or at error, never before.

import { existsSync, mkdirSync, writeFileSync, writeSync } from 'node:fs';
import { dirname } from 'node:path';
import { gateFile, rel } from './paths.mjs';

const RESERVED = new Set(['gate', 'session', 'part', 'when', 'green', 'error', 'plants', 'rows', 'red_rows',
  'gate_fault', 'faults', 'notes', 'entries']);
const PLANT_KEYS = new Set(['plant', 'sector', 'convicted', 'rows']);

// gate({name, session, part?, when?, out, sealed = false, runDir?, errorFile?, exit = true}) -> g.
// `exit: false` is for a program's exported main(opts), which returns its exit code (README conventions): finish and
// error then return the code in place of ending the process. The JSON's file is gateFile(out, name, part, when).
// The printed name P is the gate's name without its letter (`G10a` prints `G10`, README 9.14's sector lines).
export function gate({ name, session, part = null, when = null, out, sealed = false, runDir = null,
  errorFile = null, exit = true }) {
  if (typeof name !== 'string' || !/^G\d+[a-z]?$/.test(name)) throw new Error(`gate: name ${name}`);
  if (sealed && (typeof errorFile !== 'string' || !errorFile.endsWith('.txt'))) {
    throw new Error('gate: a gate over sealed lines needs errorFile, a path ending in .txt (README section 8, "Errors")');
  }
  const P = name.match(/^G\d+/)[0];
  const file = gateFile(out, name, part, when);
  const outFile = file.replace(/\.json$/, '.out');
  const printed = [];
  const rows = [];
  const notes = [];
  const faults = [];
  const entries = [];
  const extra = {};
  const sectors = new Map();     // label -> last {what, count}
  const plantRows = new Map();   // label -> [{id, ok, what}]
  const plantCalls = [];         // [{plant, convicted, extra}] in call order
  let quiet = false;
  let done = false;

  const print = (line) => {
    const s = String(line);
    printed.push(s);
    writeSync(1, s + '\n');
  };
  const label = (plant) => {
    if (typeof plant !== 'string' || plant === '') throw new Error('gate: a plant label must be a non-empty string');
    return plant;
  };

  const g = {
    row(id, ok, what) {
      rows.push({ id: String(id), ok: ok === true, what: String(what) });
      if (!quiet) print(`${P} ${ok === true ? '' : 'RED '}row: ${what}`);
    },
    sector(plant, what, count) {
      label(plant);
      if (!Number.isInteger(count) || count < 0) throw new Error(`gate: sector count of ${plant} is not a count`);
      sectors.set(plant, { what: String(what), count });
      print(`${P} plant ${plant} sector: ${what}: ${count}`);
    },
    plant(plant, convicted, extraFields = undefined) {
      label(plant);
      if (convicted !== true && convicted !== false && convicted !== null) {
        throw new Error(`gate: plant ${plant}: convicted must be true, false or null`);
      }
      const x = extraFields == null ? {} : { ...extraFields };
      for (const k of Object.keys(x)) if (PLANT_KEYS.has(k)) throw new Error(`gate: plant ${plant}: extra key ${k}`);
      plantCalls.push({ plant, convicted, extra: x });
      if (convicted === true) print(`${P} plant ${plant}: convicted`);
      else if (convicted === false) print(`${P} RED plant ${plant}: not convicted`);
      else print(`${P} plant ${plant}: not read`);
    },
    plantRow(plant, id, ok, what) {
      label(plant);
      if (!plantRows.has(plant)) plantRows.set(plant, []);
      plantRows.get(plant).push({ id: String(id), ok: ok === true, what: String(what) });
      print(`${P} plant ${plant} ${id}: ${what}: ${ok === true ? 'green' : 'red'}`);
    },
    note(line) {
      notes.push(String(line));
      print(line);
    },
    entry(obj) {
      entries.push(obj);
    },
    set(key, value) {
      if (RESERVED.has(key)) throw new Error(`gate: g.set of the reserved key ${key}`);
      extra[key] = value;
    },
    fault(line) {
      faults.push(String(line));
      print(`${P} fault: ${line}`);
    },
    quiet(q) {
      quiet = q === true;
    },
    error(e) {
      return writeError(e);
    },
    finish() {
      const problem = checkPlants();
      if (problem) return writeError(new Error(problem));
      const plants = plantList();
      const redRows = rows.filter((r) => !r.ok).length;
      // README 9.0: red on an unconvicted plant, or on a plant whose last sector count is 0 (no replacement left).
      const plantsRed = plants.some((p) => p.convicted === false || (p.convicted === true && p.sector?.count === 0));
      const green = redRows === 0 && !plantsRed;
      print(green ? `${P}: GREEN` : `${P}: RED (${redRows} red rows)`);
      write(record({ green, error: null, plants, redRows }));
      return end(faults.length > 0 ? 5 : green ? 0 : 1);
    },
  };

  // README 2.7: finish reads the plants from the g.plant calls. A label given to g.sector or g.plantRow and to no
  // g.plant call, a label given to g.plant twice, or a null in a gate that makes no g.fault call, is an error (exit 2).
  function checkPlants() {
    const called = new Set();
    for (const c of plantCalls) {
      if (called.has(c.plant)) return `plant ${c.plant} given to g.plant twice`;
      called.add(c.plant);
    }
    for (const l of sectors.keys()) if (!called.has(l)) return `plant ${l} has a g.sector call and no g.plant call`;
    for (const l of plantRows.keys()) if (!called.has(l)) return `plant ${l} has a g.plantRow call and no g.plant call`;
    if (faults.length === 0) {
      const n = plantCalls.find((c) => c.convicted === null);
      if (n) return `plant ${n.plant} given null in a gate that makes no g.fault call`;
    }
    return null;
  }

  // A plant with no g.sector call is kept with sector null, and no sector rule reads it; a plant given null is not
  // read and counts neither way (README 2.7).
  function plantList() {
    return plantCalls.map((c) => ({ plant: c.plant, sector: sectors.get(c.plant) ?? null, convicted: c.convicted,
      rows: plantRows.get(c.plant) ?? [], ...c.extra }));
  }

  function record({ green, error, plants, redRows }) {
    const r = { gate: name, session, part };
    if (when != null) r.when = when;
    Object.assign(r, { green, error, plants, rows, red_rows: redRows, gate_fault: faults.length > 0, faults, notes });
    if (entries.length > 0) r.entries = entries;
    return Object.assign(r, extra);
  }

  function write(obj) {
    if (done) throw new Error('gate: the record is written once');
    done = true;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(obj, null, 1) + '\n');
    writeFileSync(outFile, printed.length ? printed.join('\n') + '\n' : '');
  }

  function end(code) {
    if (exit) process.exit(code);
    return code;
  }

  // README 8, "Errors": with sealed true the message and stack go to errorFile only (`.<j>` before `.txt` when that
  // file exists, j the first free number from 1); the JSON's error and the printed line carry e.name and e.file only,
  // e.file as rel() gives it.
  function writeError(e) {
    const err = e instanceof Error ? e : new Error(String(e));
    const errName = String(err.name || 'Error');
    let fileRel = null;
    if (typeof err.file === 'string' && err.file !== '') {
      try { fileRel = rel(err.file); } catch { fileRel = null; }
    }
    let shown;
    if (sealed) {
      let target = errorFile;
      for (let j = 1; existsSync(target); j++) target = errorFile.replace(/\.txt$/, `.${j}.txt`);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, `${errName}: ${err.message}\n${err.stack ?? ''}\n`);
      shown = { name: errName, file: fileRel };
      print(`${P} error: ${errName}: ${fileRel ?? '-'}`);
    } else {
      shown = { name: errName, message: String(err.message), file: fileRel, stack: String(err.stack ?? '') };
      print(`${P} error: ${errName}: ${err.message}`);
    }
    const plants = plantList();
    write(record({ green: false, error: shown, plants, redRows: rows.filter((r) => !r.ok).length }));
    return end(2);
  }

  return g;
}
