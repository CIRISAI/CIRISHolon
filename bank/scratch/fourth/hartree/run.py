# runs the Coulomb-only answer over the pack: run.py BASIS JOB [JOB ...]; JOB = 17 | 5 | 9 | star | path | drawn:FROM:TO ; rows go to rows_BASIS_JOB.jsonl; passes over what stands
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from hart import *
H='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree/'; name=sys.argv[1]; w=Water(name); z=forms.crowds(); q=forms.fours(); t0=time.time(); r5=lambda v:[round(float(x),6) for x in np.ravel(v)]
for job in sys.argv[2:]:
    f=H+f'rows_{name}_{job.split(":")[0].replace("all","")}.jsonl'; have=set()
    if os.path.exists(f): have={json.loads(l)['i'] for l in open(f) if l.strip().endswith('}')}
    jb=job.split(':'); lim=jb[1:]; job=jb[0]
    if job in('5','9','17','5all','9all'):
        full=job.endswith('all'); n_=job.replace('all',''); I=z[('all_i' if full else 'i')+n_]; P=z[('all_P' if full else 'P')+n_]; nm=z[('all_name' if full else 'name')+n_]; order=np.random.default_rng(1).permutation(len(I)); order=order[int(lim[0]):int(lim[1])] if lim else order
        for k in order:
            if int(I[k]) in have: continue
            R=[w.past(P[k][a],8.0 if len(P[k][a])>9 else 9.5) for a in (0,1)]; o=dict(i=int(I[k]),name=str(nm[k]),past=[round(r['past'],6) for r in R],triples=[round(r['triples'],6) for r in R],pairs=[r5(r['pairs']) for r in R],whole=[round(r['whole'],6) for r in R],rest=[round(r['rest'],6) for r in R],first=[round(r['first'],6) for r in R],threes=[r5(r['threes']) for r in R],D=[r5(r['D']) for r in R]); open(f,'a').write(json.dumps(o)+'\n')
            print(job,o['i'],o['name'],o['past'],round(time.time()-t0,1),'s',flush=True)
    else:
        kd=job; I=np.flatnonzero(q['kind']==kd)
        if kd=='drawn': a,b=map(int,lim); I=np.random.default_rng(2).permutation(I)[a:b]
        I=[int(i) for i in I if int(i) not in have]
        for p in range(0,len(I),20):
            J=I[p:p+20]; res=[w.fours(list(q['P'][J,a])) for a in (0,1)]; out=open(f,'a')
            for k,i in enumerate(J): out.write(json.dumps(dict(i=i,four=[round(float(r[0][k]),6) for r in res],three=[r5(r[1][k]) for r in res],two=[r5(r[2][k]) for r in res],first=[r5(r[3][k]) for r in res]))+'\n')
            out.close(); print(job,p+len(J),'of',len(I),round(time.time()-t0,1),'s',flush=True)
print('done',round(time.time()-t0,1),'s')
