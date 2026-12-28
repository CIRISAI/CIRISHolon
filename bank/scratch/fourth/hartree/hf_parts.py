# the mean-field pairs and threes of every drawn four, laid in the order of the pack's fours -> parts.npz (two (3000,2,6), three (3000,2,4))
import json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; H=D+'fourth/hartree/'; q=np.load(D+'fourth/pack/fours.npz'); two=[];three=[];four=[]
for name,n,f in (('ice240',11,'34_third_ice240.jsonl'),('liq300',12,'33_third_liq300.jsonl')):
    R={}
    for l in open(D+'fours_in/'+f):
        try: r=json.loads(l)
        except Exception: continue
        R.setdefault(r['i'],{})[r['ln']]=r
    for i in R:
        if len(R[i])==2: two.append([R[i][v]['two'] for v in (-0.03,0.03)]); three.append([R[i][v]['three'] for v in (-0.03,0.03)]); four.append([R[i][v]['four'] for v in (-0.03,0.03)])
four=np.array(four); print(four.shape,np.abs(four-q['four'][:len(four)]).max()); np.savez(H+'parts.npz',two=np.array(two),three=np.array(three))
