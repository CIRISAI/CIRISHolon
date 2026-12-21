// Assemble SPEC_READER_REVIEW.md: title, intro, the review verbatim, the answers.
import { readFileSync, writeFileSync } from 'node:fs';
const review = readFileSync('/tmp/claude-0/s/139123152730/scratchpad/review/SPEC_READER_review.txt', 'utf8');
const answers = readFileSync('/tmp/claude-0/s/139123152730/scratchpad/work/rd-review-apply/review/answers.md', 'utf8');
const head = [
  '# SPEC_READER: its one adversarial review, and the answer to each item',
  '',
  'The review is of the draft at `b523fe77`, by a fresh agent that changed nothing in the repository; it ran its own',
  'hosts on its own copy of the prototype. Its text is below, unchanged. The answers follow it. The contract as frozen is',
  '`SPEC_READER.md`.',
  '',
  '## The review',
  '',
].join('\n') + '\n';
const out = head + review.replace(/\n*$/, '\n') + '\n' + answers;
const P = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/SPEC_READER_REVIEW.md';
writeFileSync(P, out);
const back = readFileSync(P, 'utf8');
const i = back.indexOf(review.replace(/\n*$/, ''));
console.log('written', back.length, 'bytes; review text found verbatim at', i);
if (/\/tmp\/|claude-0|scratchpad/.test(back)) console.log('SCRATCH PATH PRESENT'); else console.log('no scratch path');
