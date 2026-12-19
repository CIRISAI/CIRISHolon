#!/usr/bin/env python3
# Checks every row of quotes.tsv: the quoted words are on that line of that file at that commit.
# usage: python3 check_quotes.py [path to a clone of CIRISAI/CIRISHolon that has every branch]
import csv, os, subprocess, sys
tree = sys.argv[1] if len(sys.argv) > 1 else '/Users/macmini/CIRISHolon-wt/gantt-evidence'
here = os.path.dirname(os.path.abspath(__file__))
bad = n = 0
for row in csv.DictReader(open(os.path.join(here, 'quotes.tsv')), delimiter='\t', quoting=csv.QUOTE_NONE):
    n += 1
    text = subprocess.run(['git', '-C', tree, 'show', row['commit'] + ':' + row['file']], capture_output=True, check=True).stdout.decode()
    lines = text.split('\n')
    i = int(row['line'])
    if not (1 <= i <= len(lines) and row['quote'] in lines[i - 1]):
        bad += 1
        print('NOT FOUND', row['record'], row['file'], row['line'], row['quote'][:60])
print(f'{n - bad} of {n} quotes found at their file and line')
sys.exit(1 if bad else 0)
