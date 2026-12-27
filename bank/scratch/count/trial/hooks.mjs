// the trial's ear in the place of the kernel's, for the hosts of the pass (a trial; nothing of the tree is changed)
const EAR = 'file:///tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/count/trial/ear5c.mjs';
export async function resolve(specifier, context, nextResolve) {
  if (specifier === './hear5v.mjs' && context.parentURL !== EAR) return { url: EAR, shortCircuit: true };
  return nextResolve(specifier, context);
}
