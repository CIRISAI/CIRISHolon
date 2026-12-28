# the Coulomb answer with the push of closed shells beside it, several strengths on one set of integrals: run2.py BASIS K1,K2,.. JOB [JOB ...]
# JOB = 17[:FROM:TO] | 5 | 9 | star | path | drawn:FROM:TO ; rows go to rows2_BASIS_JOB.jsonl: one row a group, for every strength { past, triples, pairs } or { four, three, two, first }
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from hart import *
H='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree/'; name=sys.argv[1]; KS=[float(k) for k in sys.argv[2].split(',')]; w=Water(name,both=True); z=forms.crowds(); q=forms.fours(); t0=time.time(); r5=lambda v:[round(float(x),6) for x in np.ravel(v)]
for jb in sys.argv[3:]:
    jb=jb.split(':'); job=jb[0]; lim=[int(x) for x in jb[1:]]; f=H+f'rows2_{name}_{job}.jsonl'; have=set(); last=0
    if os.path.exists(f): have={(r['i'],k) for r in (json.loads(l) for l in open(f) if l.strip().endswith('}')) for k in r['k']}
    if job in('5','9','17'):
        I=z['i'+job]; P=z['P'+job]; order=np.random.default_rng(1).permutation(len(I)); order=order[lim[0]:lim[1]] if lim else order
        for k in order:
            ks=[x for x in KS if (int(I[k]),str(x)) not in have]
            if not ks: continue
            o=dict(i=int(I[k]),k={str(x):dict(past=[],triples=[],pairs=[],first=[]) for x in ks})
            for a in (0,1):
                g=w.crowd(P[k][a],8.0 if len(P[k][a])>9 else 9.5)
                for x in ks: r=w.past(P[k][a],g=w.mix(g,x)); e=o['k'][str(x)]; e['past'].append(round(r['past'],6)); e['triples'].append(round(r['triples'],6)); e['pairs'].append(r5(r['pairs'])); e['first'].append(round(r['first'],6))
            open(f,'a').write(json.dumps(o)+'\n')
            if time.time()-last>15: last=time.time(); print(job,o['i'],str(z['name'+job][k]),[o['k'][x]['past'] for x in o['k']],round(time.time()-t0,1),'s',flush=True)
    else:
        I=np.flatnonzero(q['kind']==job)
        if job=='drawn': I=np.random.default_rng(2).permutation(I)[lim[0]:lim[1]]
        I=[int(i) for i in np.random.default_rng(3).permutation(I) if any((int(i),str(x)) not in have for x in KS)]
        for p in range(0,len(I),20):
            J=I[p:p+20]; rows=[dict(i=i,k={str(x):dict(four=[],three=[],two=[],first=[]) for x in KS}) for i in J]
            for a in (0,1):
                gs=[w.crowd(x,1e9) for x in q['P'][J,a]]
                for x in KS:
                    r=w.fours(None,gs=[w.mix(g,x) for g in gs])
                    for k,o in enumerate(rows): e=o['k'][str(x)]; e['four'].append(round(float(r[0][k]),6)); e['three'].append(r5(r[1][k])); e['two'].append(r5(r[2][k])); e['first'].append(r5(r[3][k]))
            open(f,'a').write(''.join(json.dumps(o)+'\n' for o in rows))
            if time.time()-last>15: last=time.time(); print(job,p+len(J),'of',len(I),round(time.time()-t0,1),'s',flush=True)
print('done',round(time.time()-t0,1),'s')
