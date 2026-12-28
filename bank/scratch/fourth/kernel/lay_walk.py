# A module of its own for a trial walk: the record of numbers of record_TAG.bin and the trial's words of record_TAG.json
# as data segments, so that a host lays nothing. usage: python3 -I lay_walk.py TAG
import sys, json, struct
K = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel'; tag = sys.argv[1]
rec = open(f'{K}/record_{tag}.bin', 'rb').read(); assert len(rec) == 25376, len(rec)
w = json.load(open(f'{K}/record_{tag}.json'))['words']; c = w['c']; K_ = len(c) - 1 if c else 0
words = struct.pack('<iI', K_, 0) + b''.join(struct.pack('<d', x) for x in (c or [])); words = words.ljust(120, b'\0') + struct.pack('<d', w['rd'])
esc = lambda b: ''.join('\\%02x' % x for x in b)
rows = '\n'.join('  "%s"' % esc(rec[i:i + 64]) for i in range(0, len(rec), 64))
import os, shutil
os.makedirs(f'{K}/walk', exist_ok=True)
for f in os.listdir(f'{K}/over'): shutil.copy(f'{K}/over/{f}', f'{K}/walk/{f}')
open(f'{K}/walk/9n_numbers5.wat', 'w').write(f';; TRIAL: the numbers formed under the words of record_{tag}.json, and those words\n(data (i32.const 0xAF60000)\n{rows})\n(data (i32.const 0x68F0100) "{esc(words)}")\n')
print(tag, 'K', K_, 'weights', c, 'rd', w['rd'], len(words))
