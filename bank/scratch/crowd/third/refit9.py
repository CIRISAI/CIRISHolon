# the three-point answer formed on every solved four: the drawn ones by what they add to the sum's scatter, the chosen ones (list2, field in aug-cc-pVDZ) by their own size
# usage: refit9.py OUT.npy [free]     prints the sums' corrections before and after, with half of the drawn held out in turn
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/third/draw_read.py').read().split('\nif __name__')[0])
import time
from scipy.optimize import least_squares
def go():
    t0=time.time(); A=[]
    for name,n,f in SETS: ids,L,P,E,ch=load(name,n,f); A.append((P,E,ch,np.array(ids)))
    Q={r['i']:r for r in json.load(open(D+'second/list2.json'))}; Z={}
    for f in glob.glob(D+'fours_in/4*_second_*.jsonl'):
        for l in open(f):
            try: r=json.loads(l)
            except Exception: continue
            Z.setdefault(r['i'],{})[round(r['ln'],3)]=r['four'][0]
    zi=[i for i in Z if -0.03 in Z[i] and 0.03 in Z[i]]; ZP=np.array([Q[i]['P'] for i in zi]).reshape(-1,4,3,3); ZE=np.array([[Z[i][-0.03],Z[i][0.03]] for i in zi])
    def model(P,x): return np.stack([np.concatenate([words(at(P[k:k+400],v),x)[1] for k in range(0,len(P),400)]) for v in(-0.03,0.03)],1)
    def rest(x,use):
        out=[]
        for (P,E,ch,ids),u in zip(A,use):
            dd=(E[u]-model(P[u],x))/(4*ch[u][:,None]); q=len(dd)**.5; out+=[dd.mean(1)/q/0.15,(dd[:,1]-dd[:,0])/0.06/q/0.6]
        d=ZE-model(ZP,x); q=len(d)**.5; out+=[d.mean(1)/0.05/q,(d[:,1]-d[:,0])/0.06/0.2/q]; return np.concatenate(out)
    lo=[0.1,0.1,0.5,0.5,0.3,0.4,-0.45]; hi=[9,6,6,6,3.5,2.0,0.6]; whole_=[np.ones(len(a[1]),bool) for a in A]; say=lambda x,use,tag:[print(tag,nm[0],(~u if tag=='held out' else u).sum(),'fours: left %.3f +- %.3f, slope %.2f +- %.2f'%tuple(np.array(stat(a,x,~u if tag=='held out' else u)))) for a,nm,u in zip(A,SETS,use)]
    def stat(a,x,u):
        P,E,ch,ids=a; dd=(E[u]-model(P[u],x))/(4*ch[u][:,None]); q=len(dd)**.5; g=(dd[:,1]-dd[:,0])/0.06; return dd.mean(),dd.mean(1).std()/q,g.mean(),g.std()/q
    print(len(zi),'chosen fours,',[len(a[1]) for a in A],'drawn'); say(X8,whole_,'x8'); half=[a[3]//3%2==0 for a in A]
    r=least_squares(rest,X8,diff_step=1e-3,bounds=(lo,hi),max_nfev=14,args=(whole_,)); print('all',r.x.round(3),'cost %.2f from %.2f'%(r.cost,0.5*(rest(X8,whole_)**2).sum()),round(time.time()-t0),'s',flush=True); np.save(sys.argv[1],r.x); say(r.x,whole_,'fitted')
    d=ZE-model(ZP,r.x); d8=ZE-model(ZP,X8); print('chosen: rest %.4f (x8 %.4f) of %.4f; slopes %.3f (x8 %.3f) of %.3f'%((d**2).mean()**.5,(d8**2).mean()**.5,(ZE**2).mean()**.5,(((d[:,1]-d[:,0])/0.06)**2).mean()**.5,(((d8[:,1]-d8[:,0])/0.06)**2).mean()**.5,(((ZE[:,1]-ZE[:,0])/0.06)**2).mean()**.5))
    r2=least_squares(rest,r.x,diff_step=1e-3,bounds=(lo,hi),max_nfev=8,args=(half,)); print('from half',r2.x.round(3),round(time.time()-t0),'s'); say(r2.x,half,'held out')
go()
