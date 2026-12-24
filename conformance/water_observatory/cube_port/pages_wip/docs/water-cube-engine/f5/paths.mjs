// Where the sheet and the phases module stand, from this folder.
import { fileURLToPath } from 'node:url';
const at = (rel) => fileURLToPath(new URL(rel, import.meta.url));
export const SHEET = process.env.SHEET5 || at('../../../../../../../engine/kernel/sheet5.bin');
export const WASM = process.env.KERNEL5P || at('../../../../../../../engine/kernel/kernel_s5p.wasm');
