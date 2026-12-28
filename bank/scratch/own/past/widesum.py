# what other forms of the wider space's step say on whole slabs, beside the law's own stream
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/widefit.py').read().split("\nif __name__")[0])
src3=open(D+'through3.py').read(); src3=src3[src3.index("def drawsum"):src3.index("def left")]; exec(src3)
N_=json.load(open(D+'numbers.json')); C_={k:np.array(v['C']) for k,v in N_.items()}; own=C_['rigid']-C_['plain3']
MC=json.load(open(D+'mapcols.json')); TM=NS['X']([r['x'] for r in MP],MC); W1=1/size[msh]; GR=gram(size)*len(AM)
def lay(F): return np.concatenate([F(TM.take(np.arange(i,min(i+2000,len(AM))))) for i in range(0,len(AM),2000)])
def back(v,lam=1e-3):
    r=np.zeros(748)
    for i in range(0,len(AM),4000): r+=(AM[i:i+4000].astype(float)*(W1[i:i+4000]**2)[:,None]).T@v[i:i+4000]
    return cho_solve(cho_factor(GR+lam*np.diag(np.diag(GR))),r)
if __name__=='__main__':
    al=np.arange(n); forms={'the law\'s own stream':own}
    for eps,lam in((0.1,30),(1.0,10),(1.0,30)): forms['columns eps %.1f lam %d'%(eps,lam)]=fit(al,white(eps),lam,1.0)[0]
    U8=NAMES[:3]+NAMES[4:9]
    for use,noise in((U8,0.002),(['atm'],0.002)): forms['learnt %d, laid'%len(use)]=back(lay(NS['Form'](T,y,use,1.0,0.08,noise)))
    for t,b in forms.items():
        tell(t+', on its rows',y-A@b)
        for k in('ice','liq'):
            a,c,w=both(b,k); d=mg(drawsum(SA@(b-own),k)); print('    %s: 4,800 draws %+.3f +- %.3f | %+.2f +- %.2f ; 480 draws %+.3f | %+.2f ; less the law\'s, paired %+.3f +- %.3f | %+.2f +- %.2f'%((k,)+tuple(a)+(c[0],c[2])+tuple(d)))
