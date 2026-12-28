# the joint state of a water of the crystal: its level in the pull of the whole, the others' arms as long as its own, half of what two share taken off; at each volume that stands
import json,subprocess
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/ledger17.py').read().split("PLACE=[(")[0])
def levels(ps):
    f='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/ask_j.json'; json.dump([dict(name=str(i),p=p) for i,p in enumerate(ps)],open(f,'w')); return json.loads(subprocess.run(['node',I+'levels17.mjs',f],capture_output=True,text=True,check=True).stdout)
full=lambda D,w,s: six(own(D,'all'),w,s) if all(f'w{w}.{s}.{m}' in D for m in ('rest','arm1.-','arm1.+','arm2.-','arm2.+','angle.-','angle.+')) else None
out={}
for w in (0,1):
    for s,x in (('-0.03',-0.03),('0',0.0),('0.03',0.03)):
        A=LAW[w,x,17,'all']; B=LAW[w,x,17,'second order']; W17=full(R,w,s); lon=full(X,w,s); words=add(A['P'],B['O'])
        if not W17: continue
        tot=add(sub(A['P'],B['P']),W17,mul(-0.0089,B['O'])); a=levels([words,tot]); r=dict(words=a[0]['level'],whole=a[1]['level'],cw=sum(a[0]['c'][1:])/2,cs=sum(a[1]['c'][1:])/2,arm=sum(a[1]['d'][:2])/2)
        if lon:
            dp=sub(lon,W17); b=[dp[3+k]/0.1 for k in range(3)]; aa=[(dp[k]-b[k]*0.0025)/0.05 for k in range(3)]; st=a[1]
            for it in range(8):
                d=(st['d'][0]+st['d'][1])/2; q=(st['q'][0]+st['q'][1])/2; ad=[aa[k]*d+b[k]*q for k in range(3)]+[2*b[k]*d for k in range(3)]; st=levels([add(tot,ad)])[0]
            # what two share: a x y + b (x² y + x y²), its mean in the state; half of it off
            sh=sum(aa[k]*st['d'][k]*d+b[k]*(st['q'][k]*d+st['d'][k]*q) for k in range(3)); r.update(joint=st['level']-0.5*sh,level=st['level'],share=sh,cj=sum(st['c'][1:])/2,armj=d)
        out[w,s]=r; print(w,s.rjust(5),{k:round(v,3) for k,v in r.items()},flush=True)
for w in (0,1):
    for k in ('words','whole','joint'):
        q=[out.get((w,s),{}).get(k) for s in ('-0.03','0','0.03')]
        if q[0] is not None and q[2] is not None: print(w,k,'slope in ln V, both sides: %.2f'%((q[2]-q[0])/0.06))
        elif q[0] is not None and q[1] is not None: print(w,k,'slope in ln V, one side: %.2f'%((q[1]-q[0])/0.03))
