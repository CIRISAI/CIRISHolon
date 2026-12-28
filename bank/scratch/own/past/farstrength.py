# how strong the field's own third and C9's stand in the wide shift's solves, in the law's own wide word, and in what the published triples hold over the law, by the middle side
import json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; B0=0.529177210903
def mid(x): o=np.array(x).reshape(-1,3,3,3)[:,:,0]*B0; return np.sort(np.stack([np.linalg.norm(o[:,a]-o[:,b],axis=1) for a,b in((0,1),(0,2),(1,2))],1),1)
def reg(y,X,names,t):
    H=X.T@X; c=np.linalg.solve(H,X.T@y); r=y-X@c; L=1/np.maximum(1-np.einsum('ij,ji->i',X,np.linalg.solve(H,X.T)),1e-3); V=np.linalg.inv(H); e=np.sqrt(np.diag(V@((X*(r*L)[:,None]).T@(X*(r*L)[:,None]))@V)); print('   %-22s %5d rows: '%(t,len(y))+' '.join('%s %+.4f +- %.4f'%(n,a,b) for n,a,b in zip(names,c,e))+' ; mean y %+.4f left rms %.4f of %.4f'%(y.mean(),(r**2).mean()**.5,(y**2).mean()**.5))
W=json.load(open(D+'past/wide_rows.json')); C=json.load(open(D+'past/wide_cols.json')); s=mid([r['x'] for r in W]); y=np.array([r['y'] for r in W]); now=np.array([r['now'] for r in W]); b=np.array([c['bend'] for c in C]); f=np.array([c['far'] for c in C])
E=[(2.4,3.2),(3.2,3.6),(3.6,4.0),(4.0,4.6),(4.6,5.6),(5.6,9)]
print('the wide shift of the third, solved, on the field\'s third (law\'s) alone; then the law\'s own word for it')
for lo,hi in E:
    k=(s[:,1]>=lo)&(s[:,1]<hi)
    if k.sum()>8: reg(y[k],b[k][:,None],['bend'],'solved %.1f-%.1f'%(lo,hi)); reg(now[k],b[k][:,None],['bend'],'law'); 
M=np.array(json.load(open(D+'past/bend_map.json'))); 
src=open('/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/read3.py').read().split("\nif __name__")[0]; ns={}; exec(src,ns); mis=ns['pub']-ns['mine']; rid=ns['i']; sd=ns['s']; pub=ns['pub']
P={}
for a in (1,2,3,4):
    for r,c in zip(json.load(open(D+f'pubrows_{a}.json')),json.load(open(D+f'pubcols_{a}.json'))): P[r['i']]=c
Y=[P[i] for i in rid]; bb=np.array([c['bend'] for c in Y]); ff=np.array([c['far'] for c in Y]); ww=np.array([c['wide'] for c in Y]); ok=(pub<14)&(pub>-25)&(sd[:,0]>2.4)
print('published triples less law 7 with its words, on the field\'s third and C9\'s')
for lo,hi in E:
    k=ok&(sd[:,1]>=lo)&(sd[:,1]<hi)
    if k.sum()>8: reg(mis[k],np.stack([bb[k],ff[k]],1),['bend','C9'],'%.1f-%.1f'%(lo,hi)); reg(ww[k],bb[k][:,None],['bend'],'the law\'s wide word')
