# how far second order's end of the row, carried from aug-cc-pVTZ and aug-cc-pVQZ, stands from the one carried from aug-cc-pVQZ and aug-cc-pV5Z: pairs of air's molecules, kJ/mol
# usage: limit5.py OUT.jsonl K N LIST.json:i,i,i [LIST.json:i,i ...]
import json,sys,os,time; argv=sys.argv; sys.argv=argv[:1]; W=os.path.dirname(os.path.abspath(argv[0])); exec(open(next(p for p in (os.path.join(W,n) for n in ('air3.py','air2.py')) if os.path.exists(p))).read().split("\nif __name__")[0]); sys.argv=argv
OUT,K,N=argv[1],int(argv[2]),int(argv[3]); todo=[]; have=set()
for a in argv[4:]: f,_,ids=a.partition(':'); at={r['i']:r for r in json.load(open(f))}; todo+=[at[int(i)] for i in ids.split(',')]
if os.path.exists(OUT): have={json.loads(l)['i'] for l in open(OUT) if l.strip().endswith('}')}
for r in todo[K::N]:
    if r['i'] in have: continue
    t=time.time(); at=r['at']; s=r['spin']; parts=(((0,1),sum(s),1),((0,),s[0],-1),((1,),s[1],-1)); T,Q,P=(sum(k*second(mol(at,h,q,b),b) for h,q,k in parts)*KJ for b in ('aug-cc-pvtz','aug-cc-pvqz','aug-cc-pv5z'))
    o=dict(i=r['i'],kind=r['kind'],gap=r['gap'],T=T.round(6).tolist(),Q=Q.round(6).tolist(),P=P.round(6).tolist(),tq=round(float((64*Q[1]-27*T[1])/37),6),q5=round(float((125*P[1]-64*Q[1])/61),6),s=round(time.time()-t,1))
    with open(OUT,'a') as f: f.write(json.dumps(o)+'\n')
    print(o['i'],o['kind'],o['gap'],o['tq'],o['q5'],o['s'],flush=True)
