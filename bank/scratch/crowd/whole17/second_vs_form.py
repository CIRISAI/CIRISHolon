# does the second-order part of the solved fours follow the form's own change of strength (mean field -> second order -> the law)?
import json,glob,sys,itertools,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; sys.argv=['x']; exec(open(D+'third/strength.py').read().split("\nif __name__")[0])
Q={r['i']:r for r in json.load(open(D+'second/list2.json'))}; Z={}
for f in glob.glob(D+'fours_in/4*_second_*.jsonl'):
    for l in open(f):
        try: r=json.loads(l)
        except Exception: continue
        Z.setdefault(r['i'],{})[round(r['ln'],3)]=r
ids=[i for i in Z if -0.03 in Z[i] and 0.03 in Z[i]]; P0=np.array([Q[i]['P'] for i in ids]).reshape(-1,4,3,3)
Y=np.array([[Z[i][l]['four'][0] for l in (-0.03,0.03)] for i in ids]); Y2=np.array([[Z[i][l]['four'][1] for l in (-0.03,0.03)] for i in ids]); name=np.array([Q[i]['name'] for i in ids])
al=np.array(LAW['al']); W={'hf':FOUR,'hf_crowd':dict(mu=0.7952,al=(9.167,7.673,8.32)),'mp2':dict(mu=0.7361,al=tuple(al*9.776/al.mean())),'law':LAW}
F={k:np.stack([four(at(P0,v),w=w) for v in (-0.03,0.03)],1) for k,w in W.items()}
rms=lambda d:(np.sqrt((d.mean(1)**2).mean()),np.sqrt((((d[:,1]-d[:,0])/0.06)**2).mean())); one=lambda a,b:(a*b).sum()/(b*b).sum()
print(len(ids),'fours',{n:int((name==n).sum()) for n in set(name)}); print('second order over the mean field: factor %.4f of (HF+second)/HF; second order\'s part rms %.4f | %.3f'%(one(Y+Y2,Y),*rms(Y2)))
for k,nm in ((1,'one round'),(2,'two rounds'),(3,'three'),(5,'end')):
    a,b,c,d=[F[q][:,:,k] for q in ('hf','mp2','law','hf_crowd')]
    print('%-10s solved HF over form(hf) %.3f; form(mp2)/form(hf) %.4f, form(law)/form(hf) %.4f, form(law)/form(hf_crowd) %.4f; the second-order part over the form\'s own change %.3f, left %.4f | %.3f of %.4f | %.3f; correlation %.3f'%(nm,one(Y,a),one(b,a),one(c,a),one(c,d),one(Y2,b-a),*rms(Y2-(b-a)),*rms(Y2),np.corrcoef(Y2.ravel(),(b-a).ravel())[0,1]))
np.savez('second_vs_form.npz',Y=Y,Y2=Y2,name=name,ids=np.array(ids),**{k:v for k,v in F.items()})
sl=lambda d:((d[:,1]-d[:,0])/0.06)
for n in ('rest','ice240','liq300','ice','liq'):
    k=name==n
    if k.sum()<5: continue
    a,b,c=[F[q][k][:,:,2] for q in ('hf','mp2','law')]; print(n,k.sum(),'means: HF %+.4f | %+.3f ; second %+.4f | %+.3f ; form(hf) %+.4f | %+.3f, form(mp2) less form(hf) %+.4f | %+.3f, form(law) less form(hf) %+.4f | %+.3f'%(Y[k].mean(),sl(Y[k]).mean(),Y2[k].mean(),sl(Y2[k]).mean(),a.mean(),sl(a).mean(),(b-a).mean(),sl(b-a).mean(),(c-a).mean(),sl(c-a).mean()))
