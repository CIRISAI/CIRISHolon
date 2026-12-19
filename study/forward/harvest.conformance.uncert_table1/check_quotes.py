#!/usr/bin/env python3
# Checks every row of quotes.tsv: the quoted words are on that line of that file at that commit,
# and every source ground of every statement record has its quote listed.
# usage: python3 check_quotes.py [path to a clone of CIRISAI/CIRISHolon that has every branch]
import csv, glob, json, os, subprocess, sys
tree = sys.argv[1] if len(sys.argv) > 1 else '/Users/macmini/CIRISHolon-wt/gantt-evidence'
here = os.path.dirname(os.path.abspath(__file__))
bad = n = 0; seen = set()
for row in csv.DictReader(open(os.path.join(here, 'quotes.tsv')), delimiter='\t', quoting=csv.QUOTE_NONE):
    n += 1
    text = subprocess.run(['git', '-C', tree, 'show', row['commit'] + ':' + row['file']], capture_output=True, check=True).stdout.decode()
    lines = text.split('\n'); i = int(row['line'])
    seen.add((row['record'], row['file'], row['line'], row['commit']))
    if not (1 <= i <= len(lines) and row['quote'] in lines[i - 1]):
        bad += 1; print('NOT FOUND', row['record'], row['file'], row['line'], row['quote'][:60])
g = miss = 0
for f in glob.glob(os.path.join(here, 'records', '*.json')):
    r = json.load(open(f))
    if r['type'] != 'statement': continue
    for gr in r['grounds']:
        if gr['role'] != 'source': continue
        g += 1; p = gr['ref']['place']
        if (r['id'], p['path'], p['at'].replace('line ', ''), p['commit']) not in seen:
            miss += 1; print('NO QUOTE ROW', r['id'], p['path'], p['at'])
print(f'{n - bad} of {n} quotes found at their file, line and commit; {g} source grounds in the records, {miss} without a quote row')
sys.exit(1 if bad or miss or g != n else 0)
