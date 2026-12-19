#!/usr/bin/env python3
"""Lists every version of every ONE-READ-1 stake, amendment, ruling, result, log and kept file
on every branch (git log --all): path, sha256, the commit that first held those bytes, its time.
Run: python3 evidence.py /path/to/CIRISHolon-tree > evidence.tsv"""
import subprocess, sys, hashlib
tree = sys.argv[1]
def git(*a, raw=False):
    r = subprocess.run(['git', '-C', tree, *a], capture_output=True, check=True)
    return r.stdout if raw else r.stdout.decode()
paths = ['conformance/omega/ONE_READ1*', 'conformance/omega/one_read1', 'conformance/omega/one_read1_prefreeze']
log = git('log', '--all', '--raw', '--no-abbrev', '--no-renames', '--format=C %H %ct %cI', '--', *paths)
first = {}
for line in log.splitlines():
    if line.startswith('C '):
        _, h, ct, ci = line.split(); ct = int(ct)
    elif line.startswith(':'):
        meta, path = line.split('\t', 1)
        blob = meta.split()[3]
        if set(blob) == {'0'}: continue
        k = (path, blob)
        if k not in first or (ct, h) < first[k][:2]: first[k] = (ct, h, ci)
print('path\tsha256\tfirst_commit\tcommit_time\tkind')
def kind(p):
    b = p.rsplit('/', 1)[-1]
    if 'prefreeze' in p: return 'prefreeze'
    if b == 'ONE_READ1_STAKE.md': return 'stake'
    if 'AMEND' in b: return 'amendment'
    if 'RULING' in b: return 'ruling'
    if 'RESULTS' in b or b.startswith('REFEREE') or b in ('TS_REREAD.md',): return 'result'
    if b.endswith('.md'): return 'record'
    if 'log' in b.lower(): return 'log'
    return 'kept file'
for (path, blob), (ct, h, ci) in sorted(first.items(), key=lambda x: (x[0][0], x[1][0])):
    sha = hashlib.sha256(git('cat-file', 'blob', blob, raw=True)).hexdigest()
    print(f'{path}\t{sha}\t{h}\t{ci}\t{kind(path)}')
