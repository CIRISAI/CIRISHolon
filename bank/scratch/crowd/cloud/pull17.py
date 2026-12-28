# The pull of the others on one water's arms and angle, every part in the functions of all: E(all) - E(the water) - E(the others), second order.
# usage: pull17.py PLACES.json OUT.jsonl WATER STRAIN[,STRAIN] N [threads] [ghosts|whole]    N waters of the place (the moved one first); whole: all three energies; ghosts: the two with the others' functions empty of nuclei
# Basis as in rings17.py: aug-cc-pVDZ on the first five waters, aug-cc-pVDZ on the oxygens and cc-pVDZ on the hydrogens of the rest.
import json,sys,os,time
from pyscf import gto,scf,lib,df
from pyscf.mp.dfmp2 import DFMP2
B={'O1':'aug-cc-pvdz','H1':'aug-cc-pvdz','O2':'aug-cc-pvdz','H2':'cc-pvdz'}
def mol(x,real):
    n=len(x)//9; atoms=[]
    for w in range(n):
        for a in range(3):
            s=('O' if a==0 else 'H')+('1' if w<5 else '2'); atoms.append((s if w in real else 'ghost-'+s,tuple(x[9*w+3*a:9*w+3*a+3])))
    basis={k:gto.basis.load(B[k.replace('ghost-','')],k.replace('ghost-','')[0]) for k in {a[0] for a in atoms}}
    return gto.M(atom=atoms,unit='Bohr',basis=basis,verbose=0,max_memory=int(os.environ.get('MEM_MB','11000')))
def one(x,real,dm=None):
    m=mol(x,real); f=scf.RHF(m).density_fit(auxbasis='aug-cc-pvdz-jkfit'); f.conv_tol=1e-10; f.conv_tol_grad=1e-6; f.max_cycle=80
    f.kernel(dm0=dm); assert f.converged
    p=DFMP2(f,frozen=len(real)); p.with_df=df.DF(m,auxbasis='aug-cc-pvdz-ri'); p.with_df.max_memory=m.max_memory; p.kernel(with_t2=False); return [f.e_tot,p.e_corr],f.make_rdm1()
MOVES=['rest','arm1.-','arm1.+','arm2.-','arm2.+','angle.-','angle.+']
if __name__=='__main__':
    P=json.load(open(sys.argv[1]))['places']; W,S,N=int(sys.argv[3]),[float(s) for s in sys.argv[4].split(',')],int(sys.argv[5]); lib.num_threads(int(sys.argv[6]) if len(sys.argv)>6 else 4); whole=len(sys.argv)>7 and sys.argv[7]=='whole'
    L=[p for s in S for m in MOVES for p in P if p['water']==W and p['strain']==s and p['move']==m]; have=set(); dm={}
    if os.path.exists(sys.argv[2]): have={json.loads(l)['id'] for l in open(sys.argv[2]) if l.strip().endswith('}')}
    for p in L:
        if p['id'] in have: continue
        x=p['x'][:9*N]; t=time.time(); r={}
        for name,real in ([('all',range(N))] if whole else [])+[('one',[0]),('others',range(1,N))]: r[name],dm[name]=one(x,list(real),dm.get(name))
        with open(sys.argv[2],'a') as f: f.write(json.dumps(dict(id=p['id'],water=W,strain=p['strain'],move=p['move'],n=N,**r,s=round(time.time()-t)))+'\n')
        print(p['id'],round(time.time()-t),flush=True)
