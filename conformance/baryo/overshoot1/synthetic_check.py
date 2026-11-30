"""Exercises score.py on files written in the instrument's format from the WALKS, not from the instrument (no instrument data).
Usage: python3 synthetic_check.py MODE   MODE in clock | hubble | uniform | wrong | gclock. Writes /tmp-free output under
overshoot1/synthetic_<mode>.jsonl (not committed) and runs the scorer on it. For the two gate curves the walk's trace is rescaled
so that its peak equals T5's banked peak, and Tr(0) is the banked value, so the gate (d) can be met by a walk file."""
import os, sys, json
import numpy as np
from fresh_predictions import *
import score
here = os.path.dirname(os.path.abspath(__file__))
mode = sys.argv[1]
F = json.load(open(os.path.join(here, 'fresh_predictions.json')))['fresh']
fw = {(r['K'], r['p']): r for r in json.load(open(os.path.join(here, 'frames_washout.json')))}
ret = {(r['K'], r['p']): r for r in json.load(open(os.path.join(here, 'retrodiction.json')))}
arms = {(c['K'], c['p']): c for c in json.load(open(os.path.join(here, '..', 't5', 'arms.json')))['curves']}
EDG = dict(clock=edges_clock, hubble=lambda K: edges_geo(1), uniform=lambda K: edges_uniform(1.0), wrong=edges_wrong, gclock=edges_g)[mode]
lines = []
def curve(kind, set_, K, p, washout=True):
    e = EDG(K); T0, Tf = limits(K, p)
    tr = walk(K, p, KGRID, e, 'sym', washout=washout) if not washout else walk(K, p, KGRID, e, 'sym')
    t0 = float(walk(K, p, [0.0], e, washout=washout)[0]) if not washout else T0
    return t0, tr
for set_, pts in (('gate', score.GATE_PTS), ('primary', PRIMARY), ('spread', SPREAD), ('check', CHECK)):
    for K, p in pts:
        t0, tr = curve('curve', set_, K, p)
        if set_ == 'gate':
            R = tr / t0; bk = fw[(K, p)]['banked']; R = 1 + (R - 1) * (bk - 1) / (R.max() - 1); t0 = arms[(K, p)]['Tr0']; tr = R * t0
        lines.append(dict(type='curve', set=set_, K=K, p=p, tr0=[t0, 0.0], kappa=list(KGRID), tr=[[float(x), 0.0] for x in tr]))
for K, p in [(6.4, 0.34), (38.0, 0.19)]:
    t0, tr = curve('nowashout', 'plant', K, p, washout=False)
    lines.append(dict(type='nowashout', set='plant', K=K, p=p, tr0=[t0, 0.0], kappa=list(KGRID), tr=[[float(t0), 0.0] for x in KGRID]))
path = os.path.join(here, 'synthetic_%s.jsonl' % mode)
open(path, 'w').write('\n'.join(json.dumps(l) for l in lines) + '\n')
score.main(path)
os.remove(path)
