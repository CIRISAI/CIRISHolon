#!/usr/bin/env python3
"""Check that every quote in quotes.tsv is found at its file and line, at the commit its row names.
Report quotes are read at origin/main (fd430a56, 2026-12-18); a stake's or amendment's rule is read at its own freeze commit.
    python3 check_quotes.py [REPO]
"""
import csv, os, subprocess, sys
REPO = sys.argv[1] if len(sys.argv) > 1 else '/Users/macmini/CIRISHolon-wt/gantt-evidence'
here = os.path.dirname(os.path.abspath(__file__))
cache, bad, n = {}, 0, 0
for row in csv.DictReader(open(os.path.join(here, 'quotes.tsv')), delimiter='\t', quoting=csv.QUOTE_NONE):
    n += 1
    k = (row['commit'], row['file'])
    if k not in cache:
        cache[k] = subprocess.run(['git', '-C', REPO, 'show', '%s:%s' % k], capture_output=True, check=True).stdout.decode().split('\n')
    lines, i = cache[k], int(row['line'])
    if not (1 <= i <= len(lines) and row['quote'] in lines[i - 1]):
        bad += 1
        print('NOT FOUND', row['record'], row['file'], i, repr(row['quote']))
print(f'{n - bad} of {n} quotes found at their file and line')
sys.exit(1 if bad else 0)
