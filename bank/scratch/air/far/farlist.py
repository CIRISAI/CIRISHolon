# far places of air's pairs: a few turns whose weighed mean is the mean over all turns (two-point rule for each tilt, four-point for the turn between), at four distances
import json,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; B=1/0.529177210903; LEN=json.load(open(A+'lengths.json')); S={'N2':0,'O2':2,'Ar':0}; c=1/np.sqrt(3); s=np.sqrt(2/3)
def ats(m,k,mid,u):
    e={'N2':'N','O2':'O','Ar':'Ar'}[m]
    if m=='Ar': return [[k,e,np.round(mid,7).tolist()]]
    h=LEN[m]/2*np.array(u); return [[k,e,np.round(mid-h,7).tolist()],[k,e,np.round(mid+h,7).tolist()]]
out=[]; i=9000
for a,b in (('Ar','Ar'),('N2','Ar'),('O2','Ar'),('N2','N2'),('N2','O2'),('O2','O2')):
    for r in (7.0,8.0,9.0,10.5):
        for q,w in (((0,.25),(90,.5),(180,.25)) if 'Ar' not in (a,b) else ((0,1.0),)):
            f=np.radians(q); at=ats(a,0,np.zeros(3),(s,0,c))+ats(b,1,np.array([0,0,r*B]),(s*np.cos(f),s*np.sin(f),c)); out.append(dict(i=i,kind=a+' '+b,gap=r,r=r*B,turn=q,w=w,spin=[S[a],S[b]],at=at)); i+=1
json.dump(out,open(A+'far/far.json','w'),separators=(',',':')); print(len(out),'places',{k:sum(o['kind']==k for o in out) for k in dict.fromkeys(o['kind'] for o in out)})
