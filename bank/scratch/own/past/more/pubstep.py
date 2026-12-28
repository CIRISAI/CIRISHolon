# is the step borne out by the published solves, which it never saw? the published third less the law, regressed on the step, by the longest side: python pubstep.py [STEP.npz]
import json,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; P=D+'past/more/'; st=np.load(sys.argv[1] if len(sys.argv)>1 else P+'held.npz')['dc']; sys.argv=['x']; ns={}; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/read3.py').read().split("\nif __name__")[0],ns)
ids=[r['i'] for r in json.load(open(P+'pub_places.json'))]; A=np.memmap(P+'pub_near.f32',dtype=np.float32,mode='r').reshape(-1,748); w=json.load(open(D+'past/host/past_956.json')); step=dict(zip(ids,np.array(A@st.astype(np.float32)))); C={}
for a in(1,2,3,4):
    for r,q in zip(json.load(open(D+f'pubrows_{a}.json')),json.load(open(D+f'pubcols_{a}.json'))): C[r['i']]=q
i=ns['i']; s=ns['s']; pub=ns['pub']; g=lambda k:np.array([C[n][k] for n in i]); arms=ns['lin']+ns['quad']; ok=(pub<14)&(pub>-25)&(s[:,0]>2.4)&(s[:,2]<8.5); law=g('bend')*(1+w['field'])+g('near')+g('wide')+w['c9']*g('far')+arms; m=pub-law; t=np.array([step[n] for n in i])
print('published less law: rms %.4f mean %+.4f ; with the step taken %.4f %+.4f ; the step rms %.4f'%((m[ok]**2).mean()**.5,m[ok].mean(),((m-t)[ok]**2).mean()**.5,(m-t)[ok].mean(),(t[ok]**2).mean()**.5))
for a,b in((2.4,3.2),(3.2,3.6),(3.6,4.2),(4.2,4.7),(4.7,5.5),(5.5,7),(7,8.5),(2.4,8.5)):
    k=ok&(s[:,2]>=a)&(s[:,2]<b); x,y=t[k],m[k]; c=(x*y).sum()/(x*x).sum(); r=y-c*x; e=((r*x)**2).sum()**.5/(x*x).sum(); print('longest side %.1f-%.1f %6d: misses rms %.4f, step rms %.4f, the miss asks for %+.2f +- %.2f of the step; means %+.4f and %+.4f'%(a,b,k.sum(),(y**2).mean()**.5,(x**2).mean()**.5,c,e,y.mean(),x.mean()))
