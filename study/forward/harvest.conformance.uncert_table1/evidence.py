#!/usr/bin/env python3
"""Lists every version of UNCERT-TABLE-1's stake, run text, instrument and the results file that
reports it, on every branch (git log --all): path, sha256, the commit that first held those bytes,
its commit time. No amendment and no ruling exists for this stake on any branch.
Run: python3 evidence.py /path/to/CIRISHolon-tree > evidence.tsv"""
import subprocess, sys, hashlib
tree = sys.argv[1]
def git(*a, raw=False):
    r = subprocess.run(['git', '-C', tree, *a], capture_output=True, check=True)
    return r.stdout if raw else r.stdout.decode()
paths = ['conformance/UNCERT_TABLE1*', 'engine/crates/holon-unify/examples/uncert_table1.rs', 'conformance/ARITH1_RESULTS.md']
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
KIND = {'UNCERT_TABLE1_STAKE.md': 'stake', 'UNCERT_TABLE1_RUN.txt': 'result (run text, the kept log)',
        'uncert_table1.rs': 'kept file (instrument)', 'ARITH1_RESULTS.md': 'result (shared results file, campaign 93 section)'}
print('path\tsha256\tfirst_commit\tcommit_time\tkind')
for (path, blob), (ct, h, ci) in sorted(first.items(), key=lambda x: (x[0][0], x[1][0])):
    sha = hashlib.sha256(git('cat-file', 'blob', blob, raw=True)).hexdigest()
    print(f'{path}\t{sha}\t{h}\t{ci}\t{KIND[path.rsplit("/", 1)[-1]]}')
