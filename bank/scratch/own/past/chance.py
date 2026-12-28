# how a fresh draw of triples should be chanced: the rms miss of a triple, its mean's and its twin's difference's, by the middle side, the longest side and the bonds; and the noise of the slope a class gives now
import json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; src=open(D+'classes.py').read(); exec(src[src.index('s={}'):src.index("for n in ('ice'")].replace("D+'got","D+'got")) if False else exec(src[:src.index("for n in ('ice'")])
for n in ('ice','liq'):
    L=json.load(open(D+f'second_{n}.json')); d=[x for x in L if x.get('none') or (f"{x['i']}:m" in s and f"{x['i']}:p" in s)]; N=len(d); T=[]
    for x in d:
        if x.get('none'): continue
        i=x['i']; e=[s[f'{i}:{q}']-law[f'{i}:{q}'] for q in 'mp']; o=np.sort(x['sides']); T.append((o[0],o[1],o[2],x['chance'],(e[0]+e[1])/2,(e[1]-e[0])/0.09,'n1gtc r'.index({'none':'n','one':'1','two: chain':'c','two: middle gives both':'g','two: middle takes both':'t','ring':'r'}[kind((PL[f'{i}:m']+PL[f'{i}:p'])/2)])))
    T=np.array(T); print(n,N,'draws,',len(T),'with a triple; total slope noise',np.sqrt(((T[:,5]/T[:,3])**2).sum())/N)
    for lab,q in (('mid<2.7',T[:,1]<2.7),('2.7-2.8',(T[:,1]>=2.7)&(T[:,1]<2.8)),('2.8-2.9',(T[:,1]>=2.8)&(T[:,1]<2.9)),('2.9-3.05',(T[:,1]>=2.9)&(T[:,1]<3.05)),('3.05-3.2',(T[:,1]>=3.05)&(T[:,1]<3.2)),('3.2-3.4',(T[:,1]>=3.2)&(T[:,1]<3.4)),('3.4-3.6',(T[:,1]>=3.4)&(T[:,1]<3.6)),('3.6-4',(T[:,1]>=3.6)&(T[:,1]<4)),('4-4.6',(T[:,1]>=4)&(T[:,1]<4.6)),('4.6-5.6',(T[:,1]>=4.6)&(T[:,1]<5.6)),('>5.6',T[:,1]>=5.6)):
        if q.sum()<3: continue
        t=T[q]; print('  %-9s %5d  rms mean %.4f  rms slope %.3f  chance %.4f  share of the slope\'s noise %.2f, of the mean\'s %.2f  by longest <3.6 %.3f, <4.6 %.3f, <5.6 %.3f, past %.3f'%(lab,len(t),(t[:,4]**2).mean()**.5,(t[:,5]**2).mean()**.5,t[:,3].mean(),((t[:,5]/t[:,3])**2).sum()/((T[:,5]/T[:,3])**2).sum(),((t[:,4]/t[:,3])**2).sum()/((T[:,4]/T[:,3])**2).sum(),*[(t[(t[:,2]>=a)&(t[:,2]<b),5]**2).mean()**.5 if ((t[:,2]>=a)&(t[:,2]<b)).sum()>2 else np.nan for a,b in((0,3.6),(3.6,4.6),(4.6,5.6),(5.6,99))]))
