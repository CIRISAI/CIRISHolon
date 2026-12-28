# forming on the fours, the crowds of 5 and of 9 (36 of the pack and 184 solved since), judged on the 149 crowds of 17. Every group at one strength (the fours') unless told
import sys,time,json; from ceng import *; from scipy.optimize import least_squares
z=np.load(HERE+'fresh.npz'); P9=z['P9']; Y9=es(z['past9']); N9=z['name9']; NEW=z['new9']; F=forms.FOUR
D={4:FO['P'],5:CR['P5'],9:P9,17:CR['P17']}; T={4:es(FO['four']),5:es(CR['past5']),9:Y9,17:es(CR['past17'])}; NM={4:FO['name'],5:CR['name5'],9:N9,17:CR['name17']}
sz4=np.sqrt((T[4][:,0]**2+(T[4][:,1]/3.5)**2)/2); SG4=np.sqrt(0.008**2+(0.1*sz4)**2); W4=1/np.stack([SG4,4*SG4],1)
def model(d,n,mode=9,K=2,cubic=(-12.7,-.04,-5.4),w=None,sub=1): return es(value(D[n][::sub] if n==4 else D[n],w or F,d,mode,K,cubic))
def resid(f,sub=1,parts=(4,5,9)):          # f(n,sub) -> (k,2) energies and slopes
    r=[]
    if 4 in parts: r.append(((f(4,sub)-T[4][::sub])*W4[::sub]).ravel()*np.sqrt(sub)*0.5)
    for n,a,b in ((5,.03,.01),(9,.06,.02),(17,.10,.03)):
        if n not in parts: continue
        d=f(n,1)-T[n]; r.append((d/np.array([a,4*a])).ravel())
        for ph in PH: r.append(d[NM[n]==ph].mean(0)/np.array([b,4*b]))
    r=np.concatenate(r); return np.where(np.isfinite(r),np.clip(r,-300,300),300.)
def told(f,sizes=(5,9,17)):
    d=f(4,1)-T[4]; s=FO['kind']=='drawn'; o='4s %.4f|%.3f star %.3f|%.2f path %.3f|%.2f'%(*rms(d[s]),*rms(d[FO['kind']=='star']),*rms(d[FO['kind']=='path']))
    for n in sizes: d=T[n]-f(n,1); o+=' ; %d:'%n+' '.join('%+.3f|%+.2f'%tuple(d[NM[n]==ph].mean(0)) for ph in PH)+' rms %.3f|%.2f'%tuple(rms(d))
    return o
def full(f,say=print):       # the 17s with errors
    for n in (5,9,17):
        d=T[n]-f(n,1); say('   %2d'%n+' ;'.join(' %s %+.3f+-%.3f|%+.2f+-%.2f (%.3f|%.2f)'%(ph,*(v for a in (0,1) for v in (d[NM[n]==ph][:,a].mean(),d[NM[n]==ph][:,a].std(ddof=1)/(NM[n]==ph).sum()**.5)),*rms(d[NM[n]==ph])) for ph in PH))
def go(tag,fixed,free,mode=9,K=2,cubic=(-12.7,-.04,-5.4),sub=4,parts=(4,5,9),show=True,w=None,cub=None,nfev=30):
    # free: name -> (start, low, high); names cx cy cz free the cubic answer
    nm=list(free); t=time.time()
    def mk(x):
        d={**fixed,**dict(zip(nm,x))}; c=tuple(d.get(k,v) for k,v in zip(('cx','cy','cz'),cubic)); return lambda n,s:model(d,n,mode,K,c,w,s)
    o=least_squares(lambda x:resid(mk(x),sub,parts),[free[k][0] for k in nm],bounds=([free[k][1] for k in nm],[free[k][2] for k in nm]),x_scale=[max(abs(free[k][0]),.1) for k in nm],diff_step=1e-3,ftol=1e-5,xtol=1e-5,max_nfev=nfev) if nm else None
    x=o.x if nm else np.zeros(0); f=mk(x); r=resid(f,1,parts); J=o.jac if nm else np.zeros((1,0)); 
    if nm: H=np.linalg.pinv(J.T@J); g=J*o.fun[:,None]; e=np.sqrt(np.abs(np.diag(H@(g.T@g)@H)))
    else: e=x
    q=[(lambda v:v@v)(resid(f,1,(k,))) for k in (4,5,9,17)]; print('%-52s %d numbers, cost %.0f (4: %.0f 5: %.0f 9: %.0f ; 17: %.0f) :'%(tag,len(nm),r@r,*q),' '.join('%s %.3f+-%.3f'%(k,a,b) for k,a,b in zip(nm,x,e)),'(%.0f s)'%(time.time()-t)); 
    if show: print('     ',told(f),flush=True)
    return {**fixed,**dict(zip(nm,x.tolist()))},f
S7=json.load(open(R+'sites/final.json'))['seven2']; S7={k:v for k,v in S7.items() if k in ('tO','tH','AO','AH','rho','fAHH','A2','aL','aT')}
FREE7=dict(tO=(2.15,.3,7),tH=(4.06,.3,7),AO=(2.,-30,60),AH=(.37,-20,30),rho=(.8,.3,1.6),fAHH=(-1.56,-9,9),A2=(-.17,-9,9))
if __name__=='__main__':
    d,f=go('sites form as it stands, two rounds',S7,{}); full(f)
    d,f=go('its seven numbers formed anew with 220 nines',{'aL':.224,'aT':.075},FREE7); full(f)
    d,f=go('the same to the end',{'aL':.224,'aT':.075},FREE7,K=None); full(f)
    d,f=go('five numbers (no H on H, no A2), two rounds',{'aL':.224,'aT':.075,'fAHH':1.},{k:v for k,v in FREE7.items() if k not in ('fAHH','A2')}); full(f)
