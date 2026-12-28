# argon alone, all pieces: second order carried from Q and 5, the step past it as the mean of its two sides in the wider space
import json,sys,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); from gather import *; import five as F5, gas
t=table('Ar Ar'); gap=np.array([p['gap'] for p in t['P']]); R=np.array([p['r'] for p in t['P']])*0.529177
L={r['i']:r for r in map(json.loads,open('limit5_try.jsonl'))}; gx=np.array(sorted(r['gap'] for r in L.values())); by={r['gap']:r for r in L.values()}; rat=np.array([by[g]['q5']/by[g]['tq'] for g in gx]); hfd=np.array([by[g]['P'][0]-by[g]['Q'][0] for g in gx]); print('ratio',dict(zip(gx.round(3),rat.round(4))),'field 5 less Q',hfd.round(4))
# the step: dz between and plain, tz between and plain, at the places of the check
D={}
for f in ('ar_both.jsonl','ar_both2.jsonl'):
    for l in open(A+f): r=json.loads(l); D.setdefault((r['mode'],r['space']),{})[r['gap']]=r['step']
print({k:{round(g,3):round(v,3) for g,v in sorted(x.items())} for k,x in D.items()})
midrow={r['gap']:m for r,m in zip(t['P'],t['mid'])}; c=sorted(set(D[('mid','tz')])&set(D[('plain','tz')])); f=np.array([(D[('mid','tz')][g]+D[('plain','tz')][g])/2/midrow[g] for g in c]); print('mean of the wider space over the first space\'s between:',dict(zip(np.round(c,3),f.round(3))))
r5=np.interp(gap,gx,rat); st=t['mid']*np.exp(np.interp(gap,c,np.log(f))); hf=t['hf']+np.interp(gap,gx,hfd)
for nm,e in (('as first laid',energies('Ar Ar')[0] if False else t['hf']+t['mp']+t['mid']*1.65),('second order from Q and 5',t['hf']+t['mp']*r5+t['mid']*1.65),('and the step in the wider space',hf+t['mp']*r5+st)):
    G=F5.geo('Ar Ar',t['P'],0.5); C,n=F5.cols5('Ar Ar',*G,(1.8,2.6,3.6)); cc,l,fo,y=F5.fitted(C,e,1e-8); json.dump(dict(kind='Ar Ar',s=0.5,names=n,c=cc.tolist()),open(A+'law5_Ar_Ar.json','w')); law=gas.Law('Ar Ar'); rr=np.linspace(3.2,5,361); u=law.u(np.zeros((1,1,3)),np.zeros((1,1,3)),rr)[0]
    print('%-32s left %.4f; depth %.4f kJ/mol (%.1f a cm) at %.3f A; B at 273, 300, 373 K: %s, classical %s'%(nm,np.abs(l).max(),u.min(),-u.min()*83.5935,rr[u.argmin()],[round(float(gas.virial(law,x)),2) for x in (273.15,300,373.15)],[round(float(gas.virial(law,x,False)),2) for x in (273.15,300,373.15)]))
print('real: 1.1885 kJ/mol (99.35 a cm, from memory) at 3.76 A; B -21.2 -15.18 -3.82')
