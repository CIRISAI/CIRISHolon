// Places amendment (SPEC_READER_AMEND1.md, commit baa0639e): copy of run.mjs whose replay modes import legacy_places_amend.mjs.
// Default: the pinned interacting WASM, including the 24-port reduction.
// The original six-band calculation is available only as an explicit replay.
const mode = process.argv[2] ?? 'contact';
if (['contact', '--bench'].includes(mode)) {
  await import('./contact.mjs');
} else if (mode === 'pairs') {
  await import('./pair_return.mjs');
} else if (mode === 'collective') {
  await import('./collective.mjs');
} else if (mode === 'channels') {
  await import('./channels.mjs');
  if(process.argv.includes('--bench')) await import('./causal.mjs');
} else if (mode === 'clusters') {
  await import('./projector_check.mjs');
  await import('./clusters.mjs');
} else if (['all', 'gates', 'census'].includes(mode)) {
  console.error('Historical six-band replay: NOT-READ. No physical speed measurement.');
  await import('./legacy_places_amend.mjs');
} else {
  throw new Error('Use contact, pairs [--bench], collective [--bench], channels [--bench], clusters [--bench] or --bench; historical replay: gates, census or all');
}
