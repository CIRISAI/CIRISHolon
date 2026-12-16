// Coincident pair, opposite spins in the contact-axis basis. This is the local
// block from engine/kernel/collective.mjs, not the spatial two-body propagator.
export async function contactSequence(bytes) {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const hex = Array.from(hash, x => x.toString(16).padStart(2, "0")).join("");
  if (hex !== "5c09dbb3b1619957961a4ea5439a5c115852f98f960de0141b0e3d492efb4bdd") {
    throw new Error("Unexpected collective kernel digest");
  }
  const memory = new WebAssembly.Memory({ initial: 1, maximum: 16384, shared: true });
  const { instance } = await WebAssembly.instantiate(bytes, { env: { memory } });
  const { contract } = instance.exports;
  const data = new DataView(memory.buffer);
  // CSR rows: two real edges each. One complex amplitude and two derivative
  // lanes occupy 48 bytes. At coincidence B is identity; D = P_singlet - q I.
  const q = -1 / 3, theta = Math.PI / 24;
  new Uint32Array(memory.buffer, 0, 3).set([16, 48, 80]);
  [0.5 - q, -0.5, -0.5, 0.5 - q].forEach((weight, i) => {
    data.setUint32(16 + 16 * i, 48 * (i % 2), true);
    data.setFloat64(24 + 16 * i, weight, true);
  });
  const base = 96, a = 192, b = 288;
  const spin = ptr => new Float64Array(memory.buffer, ptr, 12);
  spin(base)[0] = 1;
  const probabilities = [];
  for (let pulse = 1; pulse <= 6; pulse++) {
    // Horner expansion of exp(-i theta D); ||theta D|| < 0.175.
    let src = base;
    for (let k = 12; k > 0; k--) {
      const dst = src === a ? b : a;
      contract(0, 8, src, dst, base, -theta / k);
      src = dst;
    }
    const v = spin(src);
    const exchange = v[6] ** 2 + v[7] ** 2;
    const norm = v[0] ** 2 + v[1] ** 2 + exchange;
    if (!(Math.abs(norm - 1) < 1e-13)) throw new Error("Contact norm check failed");
    probabilities.push(exchange);
    spin(base).set(v);
  }
  return probabilities;
}
