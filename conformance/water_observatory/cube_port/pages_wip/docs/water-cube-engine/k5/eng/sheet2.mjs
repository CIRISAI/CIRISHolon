// The prototype reader's face on the phases model (k5/phases_model.mjs).
import fs from 'node:fs';
import { makeSheet } from '../phases_model.mjs';
export { makeSheet };
export function loadSheet(path) { return makeSheet(JSON.parse(fs.readFileSync(path, 'utf8'))); }
