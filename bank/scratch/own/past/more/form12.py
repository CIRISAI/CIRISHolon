# THE REAL FORMING of the held sums: the near third's 748 numbers on every solved triple, then the whole slabs' exact sums held at (what the rows alone give there) + (what they leave on the fresh draws, by the chances)
#   python form11.py OUT.npz [HOLD 10] [RIDGE 1]
import sys; ARG0=sys.argv[1:]; sys.argv=['held']+ARG0[1:]
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/more/held.py').read().split("\nif __name__=='__main__':")[0]); OUT=ARG0[0]
import os
PI=json.load(open(P+'places_ice.json')); X4=np.array([p['x'] for p in PI]).reshape(-1,9,3); b4=np.array([q['bend'] for q in json.load(open(P+'cols_ice.json'))]); y4=np.array([s3.get(p['id'],np.nan) for p in PI]); A4=np.memmap(P+'near_ice.f32',dtype=np.float32,mode='r').reshape(-1,N); at4={p['id']:k for k,p in enumerate(PI)}; m4=y4-b4-np.array(A4@c0.astype(np.float32))
Q='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/cold260/'; PC=json.load(open(Q+'places.json')); s5=solves(Q+'solves/*.jsonl'); X5=np.array([p['x'] for p in PC]).reshape(-1,9,3); b5=np.array([q['bend'] for q in json.load(open(Q+'cols.json'))]); y5=np.array([s5.get(p['id'],np.nan) for p in PC]); A5=np.memmap(Q+'near260.f32',dtype=np.float32,mode='r').reshape(-1,N); at5={p['id']:k for k,p in enumerate(PC)}; m5=y5-b5-np.array(A5@c0.astype(np.float32))
W={n:np.concatenate([np.array(json.load(open(P+f))['col']) for f in fs]) for n,fs in(('liq',['wc_liq.json']),('ice',['wc_ice.json']),('cold',['wc_cold1.json','wc_cold2.json']))}; W={n:np.stack([(a[:,0]+a[:,1]).mean(0)/2,(a[:,1]-a[:,0]).mean(0)/0.09]) for n,a in W.items()}
def joined(q): w=1/np.array([e**2 for s,e in q]); return (w*np.array([s for s,e in q])).sum(0)/w.sum(0),w.sum(0)**-.5
if __name__=='__main__':
    every=lambda m:np.ones(len(m),bool); parts=[normal(A,m,X,every(m)) for A,m,X in((A1,m1,X1),(A2,m2,X2),(A3,m3,X3),(A4,m4,X4),(A5,m5,X5))]; G=sum(p[0] for p in parts); g=sum(p[1] for p in parts)
    print('solves',len(y1),*[int(np.isfinite(y).sum()) for y in(y2,y3,y4,y5)],'; misses rms %.4f %.4f %.4f %.4f %.4f'%tuple(np.nanmean(m**2)**.5 for m in(m1,m2,m3,m4,m5)),round(time.time()-t0),'s',flush=True)
    sets={'liq':[(draws([D+'second_liq.json'],at2,m2,A2),m2,A2),(draws([P+f'd_{k}.json' for k in range(1,9)],at3,m3,A3),m3,A3)],'ice':[(draws([D+'second_ice.json'],at2,m2,A2),m2,A2),(draws([P+f'ctl/ice_{k}.json' for k in range(1,7)],at4,m4,A4),m4,A4)],'cold':[(draws([Q+f'e_{k}.json' for k in range(1,5)],at5,m5,A5),m5,A5)]}; sets={n:[q for q in v if len(q[0][0])>50] for n,v in sets.items()}
    full={n:[(q[0],)+sums(*q[0],q[1],q[2]) for q in v] for n,v in sets.items()}
    d0=move(G,g,[]); held=[]
    def left(dc,n): # what a step leaves on the draws of a phase, the sets joined
        r=[]
        for (J,cnt),m,A in sets[n]: s=sums(J,cnt,m-np.array(A@dc.astype(np.float32)),A[:1] if 0 else A); r.append(s[:2])
        return joined(r)
    for n in('liq','cold','ice'):
        raw=joined([f[1:3] for f in full[n]]); l,e=left(d0,n); t=W[n]@d0+l; held.append((t,e,W[n]))
        print(f'{n}: draws',[round(f[0][1]) for f in full[n]],'solved less law %+.4f +- %.4f | %+.3f +- %.3f'%(raw[0][0],raw[1][0],raw[0][1],raw[1][1]),'; by the rows alone the whole slabs move %+.4f | %+.3f'%tuple(W[n]@d0),'; left on the draws %+.4f +- %.4f | %+.3f +- %.3f'%(l[0],e[0],l[1],e[1]),'; SO THE SLABS WANT %+.4f | %+.3f'%tuple(t))
    for name,h in(('nothing held',[]),('all held',held)):
        dc=move(G,g,h); r=[np.nanmean((m-np.array(A@dc.astype(np.float32)))**2)**.5 for m,A in((m1,A1),(m2,A2),(m3,A3),(m4,A4),(m5,A5))]; print('%-16s'%name,'liquid %+.4f | %+.3f'%tuple(W['liq']@dc),' cold %+.4f | %+.3f'%tuple(W['cold']@dc),' ice %+.4f | %+.3f'%tuple(W['ice']@dc),' rows left %.4f %.4f %.4f %.4f %.4f'%tuple(r)); np.savez(OUT.replace('.npz','_'+name.split()[0]+'.npz'),dc=dc)
    np.savez(OUT,dc=dc,want=np.array([h[0] for h in held]),err=np.array([h[1] for h in held])); print(round(time.time()-t0),'s')
