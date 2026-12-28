# the paired account: a slab's whole level under the new own pull (own6's on every water and the drawn waters' difference) less the line laid on the map's own words, slab by slab
import sys,json,glob,numpy as np
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/quiver/crowd3.py').read().split("\nif __name__")[0])
def paired(p,line=LEVEL):
    r=H(p,'rigid'); P={l:H(p,l) for l in ('partP','partB9','partO9')}; W={}
    for l in open(Q+f'wholeq_{p}.jsonl'): d=json.loads(l); W.setdefault(d['f'],{})[d['ln']]=d['W']
    D={}
    for g in glob.glob(K+f'old9/w9_{p}_*.jsonl'):
        for l in open(g): d=json.loads(l); D.setdefault(d['f'],{}).setdefault(d['w'],{})[d['ln']]=d
    f=sorted(k for k in W if -0.005 in W[k] and 0.005 in W[k]); out=[]
    for k in f:
        z=[x for x in D.get(k,{}).values() if len(x)==2]
        if len(z)<20: continue
        w=np.array([(W[k][-0.005]+W[k][0.005])/2,(W[k][0.005]-W[k][-0.005])/0.03])
        dl=np.array([[(x[-0.005]['L9']-x[-0.005]['L6']+x[0.005]['L9']-x[0.005]['L6'])/2,(x[0.005]['L9']-x[0.005]['L6']-x[-0.005]['L9']+x[-0.005]['L6'])/0.03] for x in z]).mean(0)
        dw=np.array([[(x[-0.005][c]+x[0.005][c])/2,(x[0.005][c]-x[-0.005][c])/0.03] for x in z for c in ('A','B','O9','L9')]).reshape(len(z),4,2).mean(0)   # drawn waters: words direct
        q=np.array([[P[l][k][c]-r[k][c] for c in ('e','slope')] for l in ('partP','partB9','partO9')]); by=np.array([line[0]+q[:,0]@line[1:],q[:,1]@line[1:]]); byd=np.array([line[0]+dw[:3,0]@line[1:],dw[:3,1]@line[1:]])
        out.append(np.r_[w+dl-by, w-by, dl, dw[3]-byd, (q-dw[:3]).ravel()])
    return np.array(out)
if __name__=='__main__':
    for p in PH:
        o=paired(p); m,e=o.mean(0),sem(o); print(p,len(o),'slabs; a molecule | slope in ln V')
        for i,t in ((0,'level (new pull) less the line on the map'),(2,'level by own6 less the same line'),(4,'new pull less own6, drawn waters'),(6,'drawn waters: level less the line on their direct words')): print('   %-56s %.4f +- %.4f | %.3f +- %.3f'%(t,m[i],e[i],m[i+1],e[i+1]))
        print('   map words less direct words of the drawn: '+'; '.join('%s %.3f+-%.3f | %.2f+-%.2f'%(t,m[8+2*j],e[8+2*j],m[9+2*j],e[9+2*j]) for j,t in enumerate(('pairs','both','own'))))
