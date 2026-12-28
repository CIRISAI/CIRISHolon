# how far the solved places of each kind reach, and what the law leaves by distance
import sys,json,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); import five as F
from sitelaw import *
for kd in ('N2 N2','N2 O2','O2 O2','N2 Ar','O2 Ar','Ar Ar'):
    e,t=energies(kd); d=json.load(open(A+'law5_'+kd.replace(' ','_')+'.json')); G=F.geo(kd,t['P'],d['s']); rates=sorted({n[2] for n in d['names'] if n[1]=='e'}); C,nm=F.cols5(kd,*G,rates); left=C@np.array(d['c'])-e
    R=[]
    for r in t['P']:
        X=np.array([x for m,q,x in r['at'] if m==0]).mean(0)*B0; Y=np.array([x for m,q,x in r['at'] if m==1]).mean(0)*B0; R.append(np.linalg.norm(X-Y))
    R=np.array(R); b=[2,3.2,3.6,4.0,4.5,5,5.5,6,7,8,12]; print('%-6s %d places, middles %.2f to %.2f A'%(kd,len(e),R.min(),R.max()),'| by distance: '+' ; '.join('%.1f-%.1f: %d, mean e %+.3f, law less solve %+.4f rms %.4f'%(x,y,k.sum(),e[k].mean(),left[k].mean(),(left[k]**2).mean()**.5) for x,y in zip(b,b[1:]) for k in [(R>=x)&(R<y)&(e<2)] if k.any()))
