# what bending and stretching a pair costs by the kernel's own solves (bent less rest, all levels), beside the law's pulls and what they leave out
import json,glob,importlib.util,contextlib,io,numpy as np
P='/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/'; L=json.load(open(P+'direct_list.json')); z=np.load(P+'direct_parts.npz'); H=(0.2265398977419864,0.2664712974193606)
J=lambda g:{r['i']:r for f in glob.glob(P+g) for r in map(json.loads,open(f)) if r.get('why',0)==0}
A,B,C=J('gotdirect/direct_*.jsonl'),J('gotdirect/rest_*.jsonl'),J('cross/c_*.jsonl')
with contextlib.redirect_stdout(io.StringIO()):
    s=importlib.util.spec_from_file_location('read2',P+'read2.py'); r2=importlib.util.module_from_spec(s); s.loader.exec_module(r2)
T=lambda r:r['limit']+r['step'][0]
n=[k for k,r in enumerate(L) if r['i'] in A and r['i'] in B]; print(len(A),'bent,',len(B),'at rest,',len(n),'both,',len(C),'with crosses')
if n:
    d=np.array([T(A[L[k]['i']])-T(B[L[k]['i']]) for k in n]); rig=np.array([T(B[L[k]['i']]) for k in n]); q={a:z[a][n] for a in z.files}
    print('the law at rest less solved at rest: mean %+.3f sd %.3f'%((q['rigid']-rig).mean(),(q['rigid']-rig).std()))
    form=q['bonded']+q['others']+q['giver']+q['taker']+q['curves']; y=d-form
    print('what the shapes add: solved mean %+.3f sd %.3f; formed less solved mean %+.3f sd %.3f'%(d.mean(),d.std(),(form-d).mean(),(form-d).std()))
    def fit(y,cols,names,tag):
        M=np.stack([np.ones(len(y))]+cols,1); c=np.linalg.lstsq(M,y,rcond=None)[0]; w=y-M@c; e=np.sqrt(np.diag(np.linalg.pinv(M.T@M))*(w@w)/max(1,len(y)-M.shape[1])); print('  %-30s left %.3f |'%(tag,w.std()),' '.join('%s %+.3f+-%.3f'%t for t in zip(['one']+names,c,e)))
    N=['bonded','others','giver','taker','curves']; fit(y,[q[a] for a in N],N,'missing of each part')
    K=z['k'][n]; b=np.argmin(r2.A,1)[K]; w=b//2; a=b%2; X=r2.x[K]; m=np.arange(len(K)); xb,xo,tg,tt=X[m,w,a],X[m,w,1-a],X[m,w,2],X[m,1-w,2]; ya,yb=X[m,1-w,0],X[m,1-w,1]
    fit(y,[q[a] for a in N]+[xb*tg,xb*tt,xo*tg,xb*xo,tg*tt,xb*(ya+yb),(ya+yb)*tt,xo*tt],N+['xb.tg','xb.tt','xo.tg','xb.xo','tg.tt','xb.st','st.tt','xo.tt'],'with every cross')
    o=np.array([i for i,k in enumerate(n) if L[k]['i'] in C])
    if len(o)>12:
        x=lambda v:(v[3]-v[2]-v[1]+v[0])/(4*H[0]*H[1]); xg=np.array([x(C[L[n[i]]['i']]['xg']) for i in o]); xt=np.array([x(C[L[n[i]]['i']]['xt']) for i in o]); cr=xg*xb[o]*tg[o]+xt*xb[o]*tt[o]; r=y[o]
        print('  on',len(o),'with solved crosses: left by the law sd %.3f, with the two solved crosses laid sd %.3f'%(r.std(),(r-cr).std())); fit(r-cr,[q[a][o] for a in N],N,'missing after the crosses'); fit(r-cr,[q[a][o] for a in N]+[(xo*tg)[o],(xb*xo)[o],(tg*tt)[o]],N+['xo.tg','xb.xo','tg.tt'],'the same with three more')
