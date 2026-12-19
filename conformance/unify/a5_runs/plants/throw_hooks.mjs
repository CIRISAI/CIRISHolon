// Plant of amendment 2 item 3 (G-COPY's exact counts 54 and 26): redirect engine/kernel/pair_depth.mjs to
// throw_pair_depth.mjs (for imports from a5_runs/*.mjs only), whose pairBasis throws its preflight RangeError at one chosen (n, S) for every depth >= j.
// Used only through count_plant.mjs: node --import ./throw_register.mjs <instrument>.
export async function resolve(specifier,context,next) {
  const r=await next(specifier,context);
  // only the instruments' own import (a5_runs/*.mjs); the kernel host's import (collective.mjs) is left alone
  const parent=context.parentURL??'';
  if(r.url.endsWith('/engine/kernel/pair_depth.mjs')&&/\/conformance\/unify\/a5_runs\/[^/]+\.mjs$/.test(parent))
    return {...r,url:new URL('./throw_pair_depth.mjs',import.meta.url).href};
  return r;
}
