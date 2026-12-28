# the wrapper of eng.c: forms as dictionaries of numbers; data as arrays; every set laid at the strengths given
import sys,ctypes; from score import *
L=ctypes.CDLL(HERE+'libeng.so'); dbl=ctypes.c_double; pd=lambda a:a.ctypes.data_as(ctypes.POINTER(dbl)); pi=lambda a:a.ctypes.data_as(ctypes.POINTER(ctypes.c_int)); NO=20; KJ=forms.KJ; arm,s_,c_=forms.arm,forms.s_,forms.c_
SG={}
def sgn(m,whole=False):
    k=(m,whole)
    if k not in SG:
        d={tuple(range(m)):1.0} if whole else signs(m,'four' if m==4 else 'past'); ix=np.zeros((len(d),m),np.int32); sz=np.zeros(len(d),np.int32); v=np.zeros(len(d))
        for a,(t,x) in enumerate(sorted(d.items(),key=lambda q:(len(q[0]),q[0]))): ix[a,:len(t)]=t; sz[a]=len(t); v[a]=x
        SG[k]=(sz,ix,v)
    return SG[k]
MXX,MZZ=2.485,1.396
def par(w,d):          # d: the form's numbers by name; the charges and the shares of the lone water held as the sites designer read them
    g=lambda k,v=0.0:float(d.get(k,v)); mu,al=w['mu'],np.array(w['al'],float); mean=al.mean(); p=np.zeros(64); p[0]=mu; p[1:4]=al; sh=mean if d.get('share',True) else 1.0; p[4]=g('aL',.224)*sh; p[5]=g('aT',.075)*sh
    mx,mz=g('mxx',MXX),g('mzz',MZZ); qh=mx/(2*(arm*s_)**2); a=mu-2*qh*arm*c_; b=mz-2*qh*(arm*c_)**2; zm=b/a; qm=a/zm
    if d.get('chg',4)==3: zm=g('sc',forms.seat0); qm=-2*mu/(2*(arm*c_-zm)); qh=-qm/2
    p[6],p[7],p[8],p[9]=zm,qm,qh,-qm-2*qh; sc=g('lscale',1.0); p[10],p[11],p[12]=g('tO')*sc,g('tH')*sc,g('tOH')*sc; AO,AH,AHH=g('AO'),g('AH'),g('AH')*g('fAHH',1.0); p[13:17]=[AO,AH,g('AOH',AO),AHH]          # site O source O, site O source H, site H source O, site H source H
    r=g('rho',.8)*sc; p[17:21]=[r,g('rhoH',r/sc)*sc,g('rhoOH',r/sc)*sc,g('rhoHH',g('rhoH',r/sc))*sc]; A2=g('A2'); p[21:24]=[A2*g('fOO',1.),A2,A2*g('fHH',1.)]; p[24]=g('rho2',r/sc)*sc; p[25],p[26]=g('lo'),g('hi'); p[27],p[28],p[29],p[30]=g('sd',forms.seat0),g('sc',forms.seat0),g('RS',3.8),g('RD',0.0)
    p[31],p[32]=g('wq'),g('wd'); p[33:40]=[g('gg'),g('bg',1.),g('gt'),g('bt',1.3),g('kc'),g('bc',.7),g('ka')]; p[43]=g('read3'); p[44],p[45],p[46]=g('tlo'),g('thi'),g('slope'); p[48],p[49]=g('zd'),g('zk'); return p
def groups(P,w,d,mode,end=False,whole=False):    # P (n,m,3,3) -> (n,20)
    P=np.ascontiguousarray(P,float); n,m=P.shape[:2]; sz,ix,v=sgn(m,whole); out=np.zeros((n,NO)); p=par(w,d); L.run(n,m,mode,pd(P),pd(p),len(sz),pi(sz),pi(ix),pd(v),(12 if end else 0),pd(out)); return out*KJ
QUART=(641.,1467.,1066.,35.,377.,393.)          # the lone water's quartic answer in a crowd's functions (sites/lend.log, water 0)
def value(P,w,d,mode=9,K=2,cubic=(-12.7,-.04,-5.4),end=None):          # (n,2,m,3,3) -> (n,2) kJ/mol; K None: to the end; the quartic answer from d['quart'] (xxxx yyyy zzzz xxyy xxzz yyzz) or its factor d['q4'] on the lone water's
    n=len(P); o=groups(P.reshape((2*n,)+P.shape[2:]),w,d,mode,K is None); e=o[:,5] if K is None else o[:,K]; c=np.array(cubic); e=e+o[:,(9 if K is None else 6):(12 if K is None else 9)]@c; e=e+(o[:,12:18]@(np.array(d.get('quart',QUART))*d['q4']) if d.get('q4') else 0.0); return e.reshape(n,2)
if __name__=='__main__':
    import json,time; from forms_all import sites,contact
    f=json.load(open(R+'sites/final.json')); F=forms.FOUR
    for k,K in (('seven2',2),('seven',None)):
        X=take('sites2F' if K else 'sitesendF'); t=time.time(); 
        for n in (4,5,9,17): v=value(FO['P'] if n==4 else CR[f'P{n}'],F,f[k],9,K); print(k,n,'greatest difference from the designer\'s own code %.1e'%np.abs(v-X[n]).max(),end='; ')
        print(round(time.time()-t,2),'s')
    p=json.load(open(R+'hartree/fr5_abs.json'))['rates from the pair, rest free']; d=dict(zip(('sd','sc','wq','wd','gg','bg','gt','bt','kc','bc','ka'),p)); X=take('contactF')
    for n in (4,5,9,17): v=value(FO['P'] if n==4 else CR[f'P{n}'],F,d,1,None,(0,0,0)); print('contact',n,'%.1e'%np.abs(v-X[n]).max(),end='; ')
    X=take('law2F'); print(); 
    for n in (4,5,9,17): v=value(FO['P'] if n==4 else CR[f'P{n}'],F,{},1,2,(0,0,0)); print('law2',n,'%.1e'%np.abs(v-X[n]).max(),end='; ')
