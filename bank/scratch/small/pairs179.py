# The shells apart on the same crowds: what sets past three hold inside the nearest 4, 8 and 16, solved less the law's two rounds; and what second order adds, against the rounds at two strengths.
import json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'
e=lambda v:np.array([(v[0]+v[1])/2,(v[1]-v[0])/0.06])
def got(pats,key):
    S={}
    for p in pats:
        for f in glob.glob(p):
            for l in open(f):
                if l.strip().endswith('}'):
                    r=json.loads(l)
                    if key=='past' and 'past' in r: S.setdefault(r['i'],{})[r['ln']]=r['past']
                    if key=='second' and 'second' in r: S.setdefault(r['i'],{})[r['ln']]=r['second']['past']
    return {i:e([v[-0.03],v[0.03]]) for i,v in S.items() if len(v)==2}
form={}
for n in (5,9):
    z=np.load(D+f'small/forms_list{n}.npz'); form[n]=({int(i):v for i,v in zip(z['i'],z['v'])},{int(i):str(a) for i,a in zip(z['i'],z['name'])})
mf={5:got([D+'small/got/*small5_*.jsonl',D+'small/got/*second5_*.jsonl'],'past'),9:got([D+'small/got/*small9_*.jsonl',D+'small/got/*second9_*.jsonl'],'past')}
mp={5:got([D+'small/got/*second5_*.jsonl'],'second'),9:got([D+'small/got/*second9_*.jsonl'],'second')}
nm=['rounds/crowd','end/crowd','atoms/crowd','rounds/law','end/law','atoms/law']
def say(t,a): a=np.array(a); print('   %-46s %+.4f +- %.4f | %+.3f +- %.3f  (n %d)'%(t,a[:,0].mean(),a[:,0].std()/len(a)**.5,a[:,1].mean(),a[:,1].std()/len(a)**.5,len(a)))
for ph in ('liq300','liq260','ice240'):
    print(ph)
    for n in (5,9):
        F,N=form[n]; I=[i for i in mp[n] if i in mf[n] and N[i]==ph]; fc=lambda i,j:e([F[i][0][j],F[i][1][j]])
        say(f'{n}: second order adds',[mp[n][i] for i in I]); say(f'{n}: rounds at law less at crowd strengths',[fc(i,3)-fc(i,0) for i in I])
        say(f'{n}: mean field less rounds/crowd',[mf[n][i]-fc(i,0) for i in I]); T=np.array([mf[n][i]+mp[n][i]-fc(i,3) for i in I]); say(f'{n}: TRUE (both) less rounds/law',T); say(f'{n}: TRUE less end/law',[mf[n][i]+mp[n][i]-fc(i,4) for i in I])
        for q in (0,1):
            y=np.array([mp[n][i][q] for i in I]); X=np.array([[1,mf[n][i][q],fc(i,3)[q]-fc(i,0)[q],fc(i,0)[q]] for i in I]); c=np.linalg.lstsq(X,y,rcond=None)[0]; r=y-X@c; print('      %s: second order = %+.3f %+.3f MF %+.3f (law-crowd) %+.3f rounds/crowd ; left %.4f of %.4f'%(('energy','slope')[q],*c,r.std(),y.std()))
