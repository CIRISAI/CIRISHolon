# the lone water's own finer answer laid with no free number, then as three multipliers, at each softening of the slope; then the near products on top
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from joint3 import *; import forms; KJ=2625.499639479163
R=json.load(open(D+'finer.json')); s=np.load(D+'slopes.npz'); RGS=list(s['RG'])
def ksrc(r,w):        # what the lone water's quadrupole and octupole have beyond the three charges, about the seat
    q=w['mu']/(2*(forms.arm*forms.c_-forms.seat0)); x,z=forms.arm*forms.s_,forms.arm*forms.c_-forms.seat0; zz,xx=2*q*z*z,2*q*x*x; tr=zz+xx; T=(0.5*(3*xx-tr),-0.5*tr,0.5*(3*zz-tr)); o=(2*q*z**3,2*q*x*x*z); t=o[0]+o[1]; O=(0.5*(5*o[0]-3*t),0.5*(5*o[1]-t),-0.5*t); dT=[a-b for a,b in zip(r['Th'],T)]; dO=[a-b for a,b in zip(r['Om'],O)]
    return dict(q1=dT[2]/2,q2=(dT[0]-dT[1])/2,o1=dO[0]/2,o2=1.5*(dO[1]-dO[2]))
def add(d,rg):        # three columns: sources, field with slope, slope with slope
    k4,kc=ksrc(R['four'],forms.FOUR),ksrc(R['five'],forms.CROWD); i=RGS.index(rg)
    for n in d.X:
        k=k4 if n==4 else kc; src=sum(-KJ/100*k[t]/(3. if t[0]=='o' else 1.)*d.X[n][:,:,d.nm.index(f'middle|src:{t}.m')] for t in k); W_=es(s[f'x{n}'])[:,:,2*i:2*i+2]; d.X[n]=np.concatenate([d.X[n],src[:,:,None],W_],2)
    d.nm=d.nm+[f'own|src{rg}',f'own|fs{rg}',f'own|ss{rg}']; return d
def lay(d,rg,which=('src','fs','ss')):       # laid at one: taken off the remainder
    for n in d.r: d.r[n]=d.r[n]-sum(d.X[n][:,:,d.nm.index(f'own|{t}{rg}')] for t in which)
if __name__=='__main__':
    print('beyond the charges:',{k:round(v,3) for k,v in ksrc(R['four'],forms.FOUR).items()},{k:round(v,3) for k,v in ksrc(R['five'],forms.CROWD).items()})
    for rg in RGS:
        d=add(Data('flatend'),rg); I=d.pick('own|'); T=[d.nm.index('touch|c1.m'),d.nm.index('touch|c1Tc1')]; c0=d.fit(I,(4,)); c1=d.fit(I+T,(4,)); 
        print('slope softened at',rg,'multipliers on fours: alone',c0.round(2),'beside the near dipole of the giver',c1.round(2)); d.go('   multipliers + c1',I+T,(4,)); lay(d,rg); d.go('   laid at one, then c1 alone',T,(4,)); d.go('   laid at one, then touch selfs bonds',d.pick('touch','selfs','bonds'),(4,))
