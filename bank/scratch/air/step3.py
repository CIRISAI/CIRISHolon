# What CCSD(T) holds past second order for a pair of air's molecules, taken from both sides: with functions on the atoms alone (plain: from above) and with 25 more between the two (mid: from below).
# usage: step3.py OUT.jsonl K N plain|mid dz|tz LIST.json[:i,i,i] [LIST.json[:i,i] ...]     every N-th named place from the K-th (a list with no numbers: all of it); aug-cc-pVDZ or aug-cc-pVTZ; kJ/mol
import json,sys,os,time; argv=sys.argv; sys.argv=argv[:1]; exec(open(os.path.join(os.path.dirname(os.path.abspath(argv[0])),'air3.py')).read()); sys.argv=argv
OUT,K,N,MODE,SPACE=argv[1],int(argv[2]),int(argv[3]),argv[4],argv[5]; assert MODE in('plain','mid') and SPACE in('dz','tz'); todo=[]; have=set()
for a in argv[6:]:
    f,_,ids=a.partition(':'); L=json.load(open(f)); at={r['i']:r for r in L}; todo+=[at[int(i)] for i in ids.split(',')] if ids else L
if os.path.exists(OUT): have={(r['i'],r['mode'],r['space']) for r in map(json.loads,(l for l in open(OUT) if l.strip().endswith('}')))}
for r in todo[K::N]:
    if (r['i'],MODE,SPACE) in have: continue
    t=time.time(); at=r['at']; s=r['spin']; d=sum(k*whole(mol(at,h,q,{'dz':'aug-cc-pvdz','tz':'aug-cc-pvtz'}[SPACE],MODE=='mid')) for h,q,k in (((0,1),sum(s),1),((0,),s[0],-1),((1,),s[1],-1)))*KJ
    o=dict(i=r['i'],kind=r['kind'],mode=MODE,space=SPACE,gap=r['gap'],d=d.round(6).tolist(),step=round(float(d[2]+d[3]-d[1]),6),s=round(time.time()-t,1))
    with open(OUT,'a') as f: f.write(json.dumps(o)+'\n')
    print(o['i'],o['kind'],o['gap'],o['step'],o['s'],flush=True)
