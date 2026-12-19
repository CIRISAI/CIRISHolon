#!/usr/bin/env python3
# Lists every version of every file of THREE-FAMILIES-1 on any branch: path, sha256 of the bytes,
# the first commit that held those bytes (by commit time, over git log --all) and its commit time.
# usage: python3 evidence.py [path to a clone of CIRISAI/CIRISHolon that has every branch] > evidence.tsv
import hashlib, subprocess, sys
tree = sys.argv[1] if len(sys.argv) > 1 else '/Users/macmini/CIRISHolon-wt/gantt-evidence'
def git(*a):
    return subprocess.run(['git', '-C', tree] + list(a), capture_output=True, check=True).stdout
FILES = [
 ('stake', 'conformance/unify/THREE_FAMILIES1_STAKE.md'),
 ('amendment', 'conformance/unify/THREE_FAMILIES1_AMEND1.md'),
 ('amendment', 'conformance/unify/three_families_prefreeze/STAKE_PASS3.md'),
 ('ruling', 'conformance/unify/THREE_FAMILIES1_RULINGS.md'),
 ('result', 'conformance/unify/three_families1/READ.txt'),
 ('log', 'conformance/unify/three_families1/GATES.txt'),
 ('log', 'conformance/unify/three_families1/GATES.marker'),
 ('log', 'conformance/unify/three_families1/B_VALUES.txt'),
 ('kept', 'conformance/unify/three_families_prefreeze/REVIEW.md'),
 ('kept', 'conformance/unify/three_families_prefreeze/STAKE_DRAFT.md'),
 ('kept', 'conformance/unify/three_families_prefreeze/checks/groups.out'),
 ('kept', 'conformance/unify/three_families_prefreeze/checks/klein.out'),
 ('kept', 'conformance/unify/three_families_prefreeze/checks/pointgroups.out'),
 ('kept', 'conformance/unify/three_families_prefreeze/checks/screw_carrier.out'),
 ('instrument', 'engine/crates/holon-unify/examples/three_families1.rs'),
 ('erratum', 'conformance/ERRATA_2026-12-07.md'),
]
print('kind\tpath\tsha256\tfirst_commit\tcommit_time')
for kind, path in FILES:
    seen = {}
    for line in git('log', '--all', '--format=%H %ct %cI', '--', path).decode().split('\n'):
        if not line: continue
        h, ct, iso = line.split()
        r = subprocess.run(['git', '-C', tree, 'show', h + ':' + path], capture_output=True)
        if r.returncode: continue                      # the commit removed the file
        d = hashlib.sha256(r.stdout).hexdigest()
        if d not in seen or int(ct) < seen[d][0]:
            seen[d] = (int(ct), h, iso)
    for d, (ct, h, iso) in sorted(seen.items(), key=lambda kv: kv[1][0]):
        print('\t'.join([kind, path, d, h, iso]))
