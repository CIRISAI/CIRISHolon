# the evidence of everything past triples by whole crowds of 17 waters: crowds.py OUT.json  (the commits are read from the fetched branches)
import json,glob,hashlib,subprocess,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/whole17/'; G=['git','-c','gc.auto=0','-c','maintenance.auto=false','-C','/home/user/cirisai/cirisholon']; FOLD='engine/kernel/water_runs/crowd/whole'
z=np.load(D+'models_0.npz',allow_pickle=False); at={int(i):k for k,i in enumerate(z['i'])}; V=z['v']; L={r['i']:r for r in json.load(open(D+'list17.json'))}; FORM=dict(two_rounds=3,end=4,three_atoms=5)
files={}; S={}
for n in (47,48,50,52,43,49,42,44,32,23):
    ls=subprocess.run(G+['ls-tree','--name-only',f'origin/water-runs-{n}',FOLD+'/'],capture_output=True,text=True).stdout.split()
    for p in ls:
        b=p.split('/')[-1]
        if not (b.startswith('whole17') and b.endswith('.jsonl')) or b in files: continue
        t=subprocess.run(G+['show',f'origin/water-runs-{n}:{p}'],capture_output=True,text=True).stdout; c=subprocess.run(G+['log','-1','--format=%H',f'origin/water-runs-{n}','--',p],capture_output=True,text=True).stdout.strip()
        files[b]=dict(branch=f'claude/water-runs-{n}',commit=c,sha256=hashlib.sha256(t.encode()).hexdigest(),lines=len([l for l in t.split('\n') if l.strip()]))
        for l in t.split('\n'):
            if l.strip().endswith('}'): r=json.loads(l); S.setdefault(r['i'],{})[r['ln']]=(r['past'],b)
e=lambda v:np.stack([v.mean(1),(v[:,1]-v[:,0])/0.06],1); out={}; rows=[]
for i in sorted(S):
    if len(S[i])<2: continue
    v=V[at[i]]; rows.append(dict(i=i,phase=L[i]['name'],file=S[i][-0.03][1],past=[S[i][-0.03][0],S[i][0.03][0]],two_rounds=[round(float(x),5) for x in v[:,3]],end=[round(float(x),5) for x in v[:,4]],three_atoms=[round(float(x),5) for x in v[:,5]]))
def line(y,x,X): A=np.column_stack([np.ones(len(y)),x]); c,*_=np.linalg.lstsq(A,y,rcond=None); return c[0]+c[1:]@X
for n,st in (('ice240',176),('liq300',38)):
    al=[k for i,k in at.items() if L[i]['name']==n]; R=[r for r in rows if r['phase']==n]; k=len(R); Y=e(np.array([r['past'] for r in R])); law=e(V[al][:,:,3]).mean(0); o=dict(solved_crowds=k,listed_crowds=len(al),law_two_rounds_over_all=[round(float(x),4) for x in law],solved_mean=[round(float(x),4) for x in Y.mean(0)])
    d=Y-e(np.array([r['two_rounds'] for r in R])); o['solved_less_two_rounds']=dict(energy=[round(float(d[:,0].mean()),4),round(float(d[:,0].std(ddof=1)/k**.5),4)],slope=[round(float(d[:,1].mean()),3),round(float(d[:,1].std(ddof=1)/k**.5),3)])
    res=[]
    for q in (0,1):
        x=np.stack([e(V[[at[r['i']] for r in R]][:,:,j])[:,q] for j in (3,5)],1); X=np.array([e(V[al][:,:,j])[:,q].mean() for j in (3,5)]); m=line(Y[:,q],x,X); g=np.array([line(np.delete(Y[:,q],t),np.delete(x,t,0),X) for t in range(k)]); res.append((m-law[q],((k-1)/k*((g-g.mean())**2).sum())**.5))
    o['by_the_line']=dict(what='the solved crowds on a line of the two rounds and of the three atoms\' answer, carried to every listed crowd, less the two rounds there; the error by leaving one crowd out',energy=[round(float(x),4) for x in res[0]],slope=[round(float(x),3) for x in res[1]]); s=res[1]; o['a_molecule']=dict(what='a quarter of the slope, as a set of four is counted by each of its four waters',slope=[round(float(s[0]/4),4),round(float(s[1]/4),4)],density_percent=[round(float(s[0]/4/st*100),3),round(float(s[1]/4/st*100),3)],over=st); out[n]=o
r=dict(what='What sets of more than three waters hold, read on whole crowds: a middle water of a slab of the final law and its 16 nearest; every set past triples that holds the middle water, as solved by the mean field and as the law\'s forms give it',units=dict(energy='kJ/mol a middle water, the sets counted whole',slope='the same in the logarithm of the volume, from two volumes 0.06 apart in it',density_percent='the slope a molecule over a stiffness in kJ/mol, by hand'),solver=dict(program='pyscf 2.15.1, outside the kernel: on trial',functions='aug-cc-pVDZ on the oxygens and cc-pVDZ on the hydrogens, density fitted; every set in the whole crowd\'s own functions',script='crowd17.py',script_sha256=hashlib.sha256(open(D+'crowd17.py','rb').read()).hexdigest(),list_sha256=hashlib.sha256(open(D+'list17.json','rb').read()).hexdigest()),forms=dict(two_rounds='the law\'s own: the field\'s answer and two rounds of the dipoles\' answer to each other, at the law\'s strength',end='the same solved to the end',three_atoms='a water\'s bending shared by its three atoms, solved to the end, at the law\'s strength; on trial'),files=files,phases=out,rows=rows)
json.dump(r,open(sys.argv[1],'w'),indent=1,ensure_ascii=False); print(json.dumps(out,indent=0)[:1800]); print(len(rows),'crowds',len(files),'files')
