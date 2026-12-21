// lib/sha.mjs (U): sha256 by crypto.subtle, the same code in Node 22 and in the page (README 2.7; conventions:
// universal files use globalThis.crypto.subtle and import no `node:` module).

// sha256hex(b: Uint8Array | ArrayBuffer) -> Promise<64 lowercase hex digits>. A Uint8Array view is digested over its
// own bytes only (its byteOffset and byteLength), never over the whole buffer behind it.
export async function sha256hex(b) {
  let view;
  if (b instanceof Uint8Array) view = b;
  else if (b instanceof ArrayBuffer) view = new Uint8Array(b);
  else throw new TypeError('sha256hex: bytes must be a Uint8Array or an ArrayBuffer');
  const d = new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', view));
  let s = '';
  for (const x of d) s += x.toString(16).padStart(2, '0');
  return s;
}
