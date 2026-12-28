# the final law's thin liquid slabs (600 waters), the coins' walk beside the ring of eight copies, at 280, 300 and 360 K over the same stretches: density, whole energy, and the heat capacity between temperatures ; python temps.py [FROM TO]
import re,glob,sys,subprocess,os,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; FL=S+'walks/finl/'; G=['git','-C','/home/user/cirisai/cirisholon','-c','gc.auto=0','-c','maintenance.auto=false']
for n,p,ks in ((37,'finl',range(1,5)),(34,'finl',range(5,9)),(38,'finl',range(9,13)),(33,'finl',range(13,16)),(37,'fin280',range(1,5)),(35,'fin360',range(1,5)),(36,'fice240',range(1,5))):
    subprocess.run(G+['fetch','-q','origin',f'claude/water-runs-{n}:refs/remotes/origin/water-runs-{n}'],capture_output=True,timeout=60)
    for k in ks:
        r=subprocess.run(G+['show',f'origin/water-runs-{n}:engine/kernel/water_runs/crowd/props/ring/{p}_{k}.txt'],capture_output=True)
        if r.returncode==0: open(FL+f'{p}_{k}.txt','wb').write(r.stdout)
def rows(f,coin):
    o=[]
    for l in open(f):
        m=re.match(r'^\s*([\d.]+) ps\s+([\d.]+) g/cm3\s+(-[\d.]+) kJ/mol.*?gap ([\d.]+) kJ/mol',l) if coin else re.match(r'^\s*(\d+) ps\s+([\d.]+) g/cm3\s+U (-[\d.]+)\s+K ([\d.]+)',l)
        if m: o.append([float(x) for x in m.groups()])
    return np.array(o)
def of(F,coin,T):
    V=[rows(f,coin) for f in F]; V=[v for v in V if len(v)]
    for v in V: v[:,2]+=0
    return [np.column_stack([v[:,0],v[:,1],v[:,2]+v[:,3]+(3*8.314462618e-3*T if coin else 0)]) for v in V]
SETS={280:(of(sorted(glob.glob(S+'walks/ten/s280_*.txt')),1,280),of(sorted(glob.glob(FL+'fin280_*.txt')),0,280)),300:(of(sorted(glob.glob(S+'walks/ten/s300_*.txt'))+sorted(glob.glob(FL+'s300_*.coins')),1,300),of(sorted(glob.glob(FL+'finl_*.txt')),0,300)),360:(of(sorted(glob.glob(S+'walks/ten/s360_*.txt')),1,360),of(sorted(glob.glob(FL+'fin360_*.txt')),0,360))}
def cut(V,a,b): z=np.array([v[(v[:,0]>a)&(v[:,0]<=b),1:].mean(0) for v in V if v[-1,0]>=b-0.01]); return z
def ms(z,i): return (z[:,i].mean(),z[:,i].std(ddof=1)/len(z)**.5) if len(z)>1 else (np.nan,np.nan)
W=[(10,20),(20,30),(20,40),(30,40),(40,60),(40,100),(60,100),(20,100)] if len(sys.argv)<3 else [(float(sys.argv[1]),float(sys.argv[2]))]
print('reached:',{T:([int(v[-1,0]) for v in c],[int(v[-1,0]) for v in r]) for T,(c,r) in SETS.items()})
for a,b in W:
    out={}
    for T,(c,r) in SETS.items():
        zc,zr=cut(c,a,b),cut(r,a,b)
        if len(zc)<2 or len(zr)<2: continue
        dc,ec,dr,er=ms(zc,0),ms(zc,1),ms(zr,0),ms(zr,1); out[T]=(ec,er); j=lambda x,y:(y[0]-x[0],(x[1]**2+y[1]**2)**.5)
        print('%3d to %3d ps, %d K: coins %2d walks %.4f +- %.4f g/cm3, whole %.3f +- %.3f kJ/mol; rings %2d walks %.4f +- %.4f, %.3f +- %.3f; ring less coins %+.4f +- %.4f, %+.3f +- %.3f'%((a,b,T,len(zc))+dc+ec+(len(zr),)+dr+er+j(dc,dr)+j(ec,er)))
    for p,q in ((280,360),(280,300),(300,360)):
        if p in out and q in out: f=1e6/18.015/(q-p); print('        heat capacity %d to %d K, slabs with faces: coins %.0f +- %.0f, rings %.0f +- %.0f J/(kg K)'%(p,q,(out[q][0][0]-out[p][0][0])*f,(out[q][0][1]**2+out[p][0][1]**2)**.5*f,(out[q][1][0]-out[p][1][0])*f,(out[q][1][1]**2+out[p][1][1]**2)**.5*f))
