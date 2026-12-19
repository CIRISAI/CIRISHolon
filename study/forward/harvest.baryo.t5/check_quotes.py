#!/usr/bin/env python3
# Checks every row of quotes.tsv: the quoted words are on that line of that file at that commit.
# Also checks that every statement in records/ has at least one row, and that each source ground's
# "line N" and words are a row of quotes.tsv.
# usage: python3 check_quotes.py [path to a clone of CIRISAI/CIRISHolon that has every branch]
import csv, glob, json, os, subprocess, sys
tree = sys.argv[1] if len(sys.argv) > 1 else '/Users/macmini/CIRISHolon-wt/gantt-evidence'
here = os.path.dirname(os.path.abspath(__file__))
bad = n = 0
rows = list(csv.DictReader(open(os.path.join(here, 'quotes.tsv')), delimiter='\t', quoting=csv.QUOTE_NONE))
cache = {}
for row in rows:
    n += 1
    key = row['commit'] + ':' + row['file']
    if key not in cache:
        cache[key] = subprocess.run(['git', '-C', tree, 'show', key], capture_output=True, check=True).stdout.decode().split('\n')
    lines = cache[key]
    i = int(row['line'])
    if not (1 <= i <= len(lines) and row['quote'] in lines[i - 1]):
        bad += 1
        print('NOT FOUND', row['record'], row['file'], row['line'], row['quote'][:60])
have = {(r['record'], r['file'], r['line'], r['quote']) for r in rows}
quoted = {r['record'] for r in rows}
for f in sorted(glob.glob(os.path.join(here, 'records', '*.json'))):
    r = json.load(open(f))
    if r['type'] != 'statement':
        continue
    if r['id'] not in quoted:
        bad += 1
        print('NO QUOTE', r['id'])
    for g in r['grounds']:
        if g['role'] == 'source':
            p = g['ref']['place']
            q = g['how'][len('the report says: '):]
            if (r['id'], p['path'], p['at'].replace('line ', ''), q) not in have:
                bad += 1
                print('GROUND NOT IN quotes.tsv', r['id'], p['at'])
print(f'{n - bad} of {n} quotes found at their file and line')
sys.exit(1 if bad else 0)
