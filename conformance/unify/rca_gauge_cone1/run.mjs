// Default: the pinned interacting WASM, including the 24-port reduction.
// The original six-band calculation is available only as an explicit replay.
const mode = process.argv[2] ?? 'contact';
if (['contact', '--bench'].includes(mode)) {
  await import('./contact.mjs');
} else if (['all', 'gates', 'census'].includes(mode)) {
  console.error('Historical six-band replay: NOT-READ. No physical speed measurement.');
  await import('./legacy.mjs');
} else {
  throw new Error('Use contact or --bench; historical replay: gates, census or all');
}
