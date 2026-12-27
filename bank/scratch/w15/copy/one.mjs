// one frame, to see the reader against the trial's line
import { readFileSync, writeFileSync } from 'node:fs';
const f = JSON.parse(readFileSync('/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/electrons/box_zero.json', 'utf8'));
writeFileSync('/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/w15/copy/one_frame.json', JSON.stringify(f.slice(0, 1)));
