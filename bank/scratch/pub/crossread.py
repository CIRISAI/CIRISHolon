# the bends' pulls and the crosses with the bonded arm at the 96 pairs, second order: as solved beside the formed law's whole slopes
import json,glob,numpy as np
P='/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/'; H=(0.2265398977419864,0.2664712974193606)
D={r['i']:r for f in glob.glob(P+'cross/c_*.jsonl') for r in map(json.loads,open(f))}
z=np.load(P+'direct_parts.npz'); L=json.load(open(P+'direct_list.json')); print(z.files,len(D))
o=[]
for n,r in enumerate(L):
    if r['i'] not in D: continue
    d=D[r['i']]; g=lambda v,h:(v[1]-v[0])/(2*h); c=lambda v,h:(v[0]+v[1]-2*d['rest'])/h**2; x=lambda v:(v[3]-v[2]-v[1]+v[0])/(4*H[0]*H[1])
    o.append([d['R'],g(d['bonded'],H[0]),g(d['giver'],H[1]),g(d['taker'],H[1]),c(d['giver'],H[1]),c(d['taker'],H[1]),x(d['xg']),x(d['xt'])])
o=np.array(o); nm=['R','bonded slope','giver slope','taker slope','giver curve','taker curve','arm x giver','arm x taker']
for k,n in enumerate(nm): print('%-13s mean %+8.3f sd %7.3f  min %+8.3f max %+8.3f'%(n,o[:,k].mean(),o[:,k].std(),o[:,k].min(),o[:,k].max()))
# the formed law's own slopes and curves at the same pairs (all three parts), and those of the 36 places where every part is solved give the parts' shares
import importlib.util,contextlib,io
with contextlib.redirect_stdout(io.StringIO()):
    s=importlib.util.spec_from_file_location('read2',P+'read2.py'); r2=importlib.util.module_from_spec(s); s.loader.exec_module(r2)
f=[]
for n,r in enumerate(L):
    if r['i'] not in D: continue
    d=D[r['i']]; k=int(z['k'][n]); w,a=d['q'],d['h']; p=r2.p[k]; f.append([p[w,a],p[w,2],p[1-w,2],p[w,5],p[1-w,5]])
f=np.array(f)
for j,(n,k) in enumerate((('bonded slope',1),('giver slope',2),('taker slope',3),('giver curve',4),('taker curve',5))):
    s,g=o[:,k],f[:,j]; print('%-13s second order as solved mean %+7.3f, formed whole %+7.3f, solved over formed %.3f, left %.3f; the difference mean %+.3f sd %.3f'%(n,s.mean(),g.mean(),(s*g).sum()/(g*g).sum(),(s-g*(s*g).sum()/(g*g).sum()).std(),(g-s).mean(),(g-s).std()))
