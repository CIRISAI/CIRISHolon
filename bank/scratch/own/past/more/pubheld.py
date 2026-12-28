# the held part alone against the published triples: after the rows' own step is taken, how much of the held part do the published solves ask for? python pubheld.py BASE.npz FULL.npz
import json,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; P=D+'past/more/'; ARG=sys.argv[1:]; sys.argv=['x']; b0=np.load(ARG[0])['dc']; b1=np.load(ARG[1])['dc']; ns={}; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/read3.py').read().split("\nif __name__")[0],ns)
ids=[r['i'] for r in json.load(open(P+'pub_places.json'))]; A=np.memmap(P+'pub_near.f32',dtype=np.float32,mode='r').reshape(-1,748); w=json.load(open(D+'past/host/past_956.json')); s0=np.array(A@b0.astype(np.float32)); s1=np.array(A@(b1-b0).astype(np.float32)); at={k:n for n,k in enumerate(ids)}; C={}
for a in(1,2,3,4):
    for r,q in zip(json.load(open(D+f'pubrows_{a}.json')),json.load(open(D+f'pubcols_{a}.json'))): C[r['i']]=q
i=ns['i']; s=ns['s']; pub=ns['pub']; g=lambda k:np.array([C[n][k] for n in i]); arms=ns['lin']+ns['quad']; ok=(pub<14)&(pub>-25)&(s[:,0]>2.4)&(s[:,2]<8.5); law=g('bend')*(1+w['field'])+g('near')+g('wide')+w['c9']*g('far')+arms; k0=np.array([at[n] for n in i]); m=pub-law-s0[k0]; t=s1[k0]
for a,b in((2.4,3.2),(3.2,3.6),(3.6,4.2),(4.2,4.7),(4.7,5.5),(5.5,7),(7,8.5),(2.4,8.5)):
    k=ok&(s[:,2]>=a)&(s[:,2]<b); x,y=t[k],m[k]; x0=x-x.mean(); c=(x*y).sum()/(x*x).sum(); r=y-c*x; e=((r*x)**2).sum()**.5/(x*x).sum(); print('longest side %.1f-%.1f %6d: misses rms %.4f, held step rms %.4f, the miss asks for %+.2f +- %.2f of it'%(a,b,k.sum(),(y**2).mean()**.5,(x**2).mean()**.5,c,e))
