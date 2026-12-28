# the same set of four solved twice by the mean field: in its own functions, and in the functions of the whole crowd of 9 it stands in (the other five waters' functions alone). Does a four grow with its functions as the lone waters' strengths say?
import sys,json,time,os; ARG=sys.argv[1:]; sys.argv=['x','','','0','1','1']
src=open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/whole17/crowd17.py').read().split("\nif __name__")[0]; a,b=src.split("    ones=[(i,) for i in range(n)]; f0={}")
tail='''    n=4; ones=[(i,) for i in range(n)]; f0={}
    for i in range(n):
        w1=gto.M(atom=[(('O','H','H')[a],tuple(P[i][a])) for a in range(3)],unit='Bohr',basis=B,verbose=0); f=scf.RHF(w1); f.conv_tol=1e-9; f.kernel(); C=np.zeros((m,5)); C[ao[3*i][2]:ao[3*i+2][3]]=f.mo_coeff[:,:5]; f0[(i,)]=C
    G=build([f0[s] for s in ones]); G=dict(zip(ones,G)); run(ones,lambda s:G[s],'ones')
    two=list(itertools.combinations(range(n),2)); g=lambda s:done[s][1]; run(two,lambda s:g(s[:1])+g(s[1:]),'twos',5e-6)
    three=list(itertools.combinations(range(n),3)); base=lambda s:sum(g(t) for t in itertools.combinations(s,2))-(len(s)-2)*sum(g((i,)) for i in s); run(three,base,'threes',1e-5); all_=tuple(range(n)); run([all_],base,'four',1e-5); E={s:v[0]*KJ for s,v in done.items()}
    e2={s:E[s]-E[s[:1]]-E[s[1:]] for s in two}; e3={s:E[s]-sum(E[(i,)] for i in s)-sum(e2[t] for t in itertools.combinations(s,2)) for s in three}; return dict(four=E[all_]-sum(E[s] for s in ones)-sum(e2.values())-sum(e3.values()),threes=[e3[s] for s in three],twos=[e2[s] for s in two],s=round(time.time()-t0,1))
'''
exec(a+tail)
if __name__=='__main__':
    CR=np.load('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/sites/data/crowds.npz'); jobs=json.load(open(ARG[0]))
    for i,t in jobs:
        P=CR['P9'][i].mean(0); o=list(t)+[k for k in range(9) if k not in t]; x=solve(P[list(t)]); y=solve(P[o]); r=dict(i=i,t=t,name=str(CR['name9'][i]),own=x,crowd=y); open(ARG[1],'a').write(json.dumps(r)+'\n'); print(i,t,r['name'],'four: own %.4f, crowd %.4f; threes'%(x['four'],y['four']),np.round(x['threes'],3),np.round(y['threes'],3),x['s'],y['s'],flush=True)
