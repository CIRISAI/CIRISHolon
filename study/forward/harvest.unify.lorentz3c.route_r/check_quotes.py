#!/usr/bin/env python3
"""Check that every quote in quotes.tsv is found at its file and line.
The file is read from git at the commit the records cite (2a438d0c, the last commit that changed the report).
    python3 check_quotes.py [REPO]
"""
import csv, os, subprocess, sys
REPO = sys.argv[1] if len(sys.argv) > 1 else '/Users/macmini/CIRISHolon-wt/gantt-evidence'
COMMIT = '2a438d0c136a929b896999db5dd5f5835c38cb4f'
here = os.path.dirname(os.path.abspath(__file__))
cache, bad, n = {}, 0, 0
for row in csv.DictReader(open(os.path.join(here, 'quotes.tsv')), delimiter='\t', quoting=csv.QUOTE_NONE):
    n += 1
    f = row['file']
    if f not in cache:
        cache[f] = subprocess.run(['git', '-C', REPO, 'show', f'{COMMIT}:{f}'], capture_output=True, check=True).stdout.decode().split('\n')
    lines = cache[f]
    i = int(row['line'])
    if not (1 <= i <= len(lines) and row['quote'] in lines[i - 1]):
        bad += 1
        print('NOT FOUND', row['record'], f, i, repr(row['quote']))
print(f'{n - bad} of {n} quotes found at their file and line')
sys.exit(1 if bad else 0)
