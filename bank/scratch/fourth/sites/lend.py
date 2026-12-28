# a water alone in its whole group's functions (mean field): its dipole and its bending along its own axes, for EVERY water of a sample of fours, fives, nines and 17s.
# It says how strong each water of a solved group is, since the neighbours' functions help a water to bend. usage: lend.py OUT.jsonl
import sys,json,time,os; OUT=sys.argv[1]; WHAT=sys.argv[2].split(',') ; sys.argv=['x','','','0','1','1']
src=open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/whole17/crowd17.py').read().split("\nif __name__")[0]; cut="    # a lone water's closed shells"
tail='''    H=0.004; O=P[0][0]; mid=(P[0][1]+P[0][2])/2-O; z=mid/np.linalg.norm(mid); x=P[0][1]-P[0][2]; x=x/np.linalg.norm(x); y=np.cross(z,x); AX=(x,y,z)
    with mol.with_common_orig(O): R=mol.intor('int1e_r',comp=3)
    ao=mol.aoslice_by_atom(); keys=[(100+k,) for k in range(7)]; F_={(100,):0.0}
    for a in range(3):
        for j,sg in enumerate((1,-1)): F_[(101+2*a+j,)]=sg*H*np.einsum('cij,c->ij',R,AX[a])
    nuc=lambda s:0.0; hof=lambda s:T+V[0]+F_[s]
    w1=gto.M(atom=[(('O','H','H')[a],tuple(P[0][a])) for a in range(3)],unit='Bohr',basis=B,verbose=0); f=scf.RHF(w1); f.conv_tol=1e-9; f.kernel(); C=np.zeros((m,5)); C[:ao[2][3]]=f.mo_coeff[:,:5]; G=build([C])[0]; run(keys,lambda s:G,'alone',1e-6)
    E={s:v[0] for s,v in done.items()}; e0=E[(100,)]; out={}
    out['mu']=[float((E[(101+2*a,)]-E[(102+2*a,)])/(2*H)) for a in range(3)]; out['al']=[float(-(E[(101+2*a,)]+E[(102+2*a,)]-2*e0)/H**2) for a in range(3)]
    q=sum(Z[a]*(P[0][a]-O) for a in range(3)); out['mu']=[float(q@AX[a])-out['mu'][a] for a in range(3)]; out['s']=round(time.time()-t0,1); return out
'''
exec(src[:src.index(cut)]+tail)
PK='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/pack/'; q=np.load(PK+'fours.npz'); z=np.load(PK+'crowds.npz'); jobs=[]; rng=np.random.default_rng(5)
if '4' in WHAT:
    for k,n,c in (('drawn','ice240',10),('drawn','liq300',10),('star','ice240',4),('star','liq300',4),('path','ice240',4),('path','liq300',4)):
        I=np.where((q['kind']==k)&(q['name']==n))[0]
        for i in rng.permutation(I)[:c]: jobs+=[('4',int(i),k+' '+n,q['P'][i].mean(0),w) for w in range(4)]
for m,c in (('5',8),('9',1),('17',1)):
    if m not in WHAT: continue
    for n in ('liq300','liq260','ice240'):
        I=np.where(z['name'+m]==n)[0]
        for i in rng.permutation(I)[:c]:
            W=range(int(m)) if m!='17' else (0,1,3,6,9,12,16)
            if m=='17' and n=='liq260': continue
            jobs+=[(m,int(i),n,z['P'+m][i].mean(0),w) for w in W]
for m,i,n,P,w in jobs:
    o=[w]+[k for k in range(len(P)) if k!=w]; r=solve(P[o]); r.update(m=int(m),i=i,name=n,w=w); open(OUT,'a').write(json.dumps(r)+'\n')
