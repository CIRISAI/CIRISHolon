# every solved air pair as it stands: joined by kind and place, the step past second order from both sides
import json,glob,os,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; KINDS=['N2 N2','N2 O2','O2 O2','N2 Ar','O2 Ar','Ar Ar','H2O N2','H2O O2','H2O Ar']
LIST={}
for f in glob.glob(A+'lists/pairs_*.json'):
    for r in json.load(open(f)): LIST[(r['kind'],r['i'])]=r
def rows():
    out={}; plain={}
    for f in sorted(glob.glob(A+'got/*_solved_*.jsonl')+glob.glob(A+'cloud/solved_*.jsonl')):
        for l in open(f):
            if l.strip().endswith('}'):
                r=json.loads(l); 
                if (r['kind'],r['i']) in LIST: out[(r['kind'],r['i'])]=r
    for f in sorted(glob.glob(A+'got/*_plain_*.jsonl')):
        for l in open(f):
            if l.strip().endswith('}'): r=json.loads(l); plain[(r['kind'],r['i'],r['space'])]=r
    return out,plain
def table(kind,ratio=None):   # places, second order's whole, step from between, step plain (nan), of one kind
    out,plain=rows(); k=[q for q in out if q[0]==kind]; k.sort(key=lambda q:q[1]); R=[out[q] for q in k]; P=[LIST[q] for q in k]
    hf=np.array([r['Q'][0] for r in R]); mp=np.array([(64*r['Q'][1]-27*r['T'][1])/37 for r in R]); mid=np.array([r['d'][2]+r['d'][3]-r['d'][1] for r in R]); pl=np.array([plain[(kind,q[1],'dz')]['step'] if (kind,q[1],'dz') in plain else np.nan for q in k])
    return dict(i=[q[1] for q in k],P=P,hf=hf,mp=mp,mid=mid,plain=pl,d=np.array([r['d'] for r in R]))
if __name__=='__main__':
    for kd in KINDS:
        t=table(kd); n=sum(1 for q in LIST if q[0]==kd); ok=~np.isnan(t['plain']); e=t['hf']+t['mp']+t['mid']
        s='%-7s %3d of %3d; plain %3d'%(kd,len(t['i']),n,ok.sum())
        if ok.sum():
            m,p=t['mid'][ok],t['plain'][ok]; near=np.abs(m)>0.02; s+='; plain over between: median %.3f, 16 to 84%% %.3f %.3f'%tuple(np.percentile((p/m)[near],[50,16,84])); a=(p@m)/(m@m); s+=' ratio by squares %.3f'%a
        print(s,'least e %.3f'%e.min())
