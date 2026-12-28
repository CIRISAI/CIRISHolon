# single fours solved again: 'same' = in the four's own functions and in the functions of the whole crowd of 9 or 17 it stands in (mean field); 'wide' = in aug-cc-pVTZ on every atom, mean field and second order, both volumes
# usage: wide.py JOBS.json OUT.jsonl     one thread
import sys,os,json,time
for k in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','MKL_NUM_THREADS'): os.environ[k]='1'
sys.dont_write_bytecode=True; ARG=sys.argv[1:]; src=open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/small/crowd2.py').read().split("\nif __name__")[0]; sys.argv=['x','','','0','1','1']
a,b=src.split("    ones=[(i,) for i in range(n)]; f0={}"); sec=b[b.index("    aux=q") if "    aux=q" in b else 0:]; i0=b.index("def second(s)"); i1=b.index("    e2nd={}"); second='    aux=q\n    '+b[i0:i1]
tail='''    N_=n; n=4; ones=[(i,) for i in range(n)]; f0={}
    for i in range(n):
        w1=gto.M(atom=[(('O','H','H')[a],tuple(P[i][a])) for a in range(3)],unit='Bohr',basis=B,verbose=0); f=scf.RHF(w1); f.conv_tol=1e-9; f.kernel(); C=np.zeros((m,5)); C[ao[3*i][2]:ao[3*i+2][3]]=f.mo_coeff[:,:5]; f0[(i,)]=C
    G=build([f0[s] for s in ones]); G=dict(zip(ones,G)); run(ones,lambda s:G[s],'ones')
    two=list(itertools.combinations(range(n),2)); g=lambda s:done[s][1]; run(two,lambda s:g(s[:1])+g(s[1:]),'twos',5e-6)
    three=list(itertools.combinations(range(n),3)); base=lambda s:sum(g(t) for t in itertools.combinations(s,2))-(len(s)-2)*sum(g((i,)) for i in s); run(three,base,'threes',1e-5); all_=tuple(range(n)); run([all_],base,'four',1e-5)
    def part4(E): e2={s:E[s]-E[s[:1]]-E[s[1:]] for s in two}; e3={s:E[s]-sum(E[(i,)] for i in s)-sum(e2[t] for t in itertools.combinations(s,2)) for s in three}; return E[all_]-sum(E[s] for s in ones)-sum(e2.values())-sum(e3.values()),[e3[s] for s in three]
    f4,t4=part4({s:v[0]*KJ for s,v in done.items()}); r=dict(four=f4,threes=t4,m=m)
    if every:
'''+'\n'.join('    '+l for l in second.split('\n'))+'''
        g4,h4=part4({s:second(s)*KJ for s in done}); r.update(second=g4,threes2=h4)
    r['s']=round(time.time()-t0,1); return r
'''
exec(a+tail)
SP={'solves':(dict(B),dict(A)),'aug-cc-pvtz':({'O':gto.basis.load('aug-cc-pvtz','O'),'H':gto.basis.load('aug-cc-pvtz','H')},{'O':gto.basis.load('aug-cc-pvtz-jkfit','O'),'H':gto.basis.load('aug-cc-pvtz-jkfit','H')})}
if __name__=='__main__':
    PK='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/pack/'; CR=np.load(PK+'crowds.npz'); FO=np.load(PK+'fours.npz'); jobs=json.load(open(ARG[0])); have=set()
    if os.path.exists(ARG[1]): have={json.dumps(json.loads(l)['job']) for l in open(ARG[1])}
    for j in jobs:
        if json.dumps(j) in have: continue
        t0=time.time()
        if j[0]=='same': _,n,i,t=j; P=CR['P%d'%n][i].mean(0); B,A=SP['solves']; x=solve(P[list(t)]); o=list(t)+[k for k in range(n) if k not in t]; y=solve(P[o]); r=dict(job=j,name=str(CR['name%d'%n][i]),own=x,crowd=y); w='own %.4f crowd %.4f'%(x['four'],y['four'])
        else: _,i,l,bs=j; B,A=SP[bs]; x=solve(FO['P'][i][l],every=True); r=dict(job=j,name=str(FO['name'][i]),kind=str(FO['kind'][i]),wide=x,pack=[float(FO['four'][i][l]),float(FO['second'][i][l])]); w='mean field %.4f (pack %.4f), second order adds %.4f (pack %.4f)'%(x['four'],FO['four'][i][l],x['second'],FO['second'][i][l])
        open(ARG[1],'a').write(json.dumps(r)+'\n'); print(j,r['name'],w,round(time.time()-t0),'s',flush=True)
