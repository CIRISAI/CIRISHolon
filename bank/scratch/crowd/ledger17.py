# the ledger of a water's arms in the crystal, by solved parts: the level at each volume and its slope in ln V
import json,subprocess,sys
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/read17.py').read().split("print('water strain which")[0])
I='/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/ice/'; LAW={(o['water'],o['strain'],o['n'],o['part']):o for o in json.load(open(I+'springv/arms17_parts.json'))['rows']}
T={}
for l in open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/cloud/own_solved.jsonl'):
    r=json.loads(l); k=(r['water'],r['strain']); a=T.setdefault(k,[[0]*6,[0]*6,0]); a[2]+=1
    for i in range(6): a[0][i]+=r['solved'][i]; a[1][i]+=r['form'][i]
P2={}
import os
for f in ('pairs17_r.jsonl','pairs17_0.jsonl','pairs17_1.jsonl'):
    f='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/cloud/'+f
    if os.path.exists(f):
        for l in open(f): r=json.loads(l); P2[r['water'],r['strain']]=r['pairs']
def six(E,w,s):
    v=[pull(E,w,s,k,h) for k,h in (('arm1',H),('arm2',H),('angle',HT))]; return None if None in v else [x[0] for x in v]+[x[1] for x in v]
add=lambda *v:[sum(x) for x in zip(*v)]; mul=lambda a,v:[a*x for x in v]; sub=lambda a,b:[x-y for x,y in zip(a,b)]
PLACE=[('0',0.0),('-0.03',-0.03),('0.03',0.03)]; ask=[]; F={}
for w in (0,1):
    for s,x in PLACE:
        A=LAW[w,x,17,'all']; B=LAW[w,x,17,'second order']; pa,pb,ob=A['P'],B['P'],B['O']; W17=six(own(R,'all'),w,s); lon=six(own(X,'all'),w,s) if all(f'w{w}.{s}.{m}' in X for m in ('rest','arm1.-','arm1.+','arm2.-','arm2.+','angle.-','angle.+')) else None; tr=T.get((w,x)); tr=tr[0] if tr and tr[2]==120 else None; p2=P2.get((w,x))
        n=lambda t,p: ask.append(dict(name=f'{w}|{s}|{t}',p=p))
        n('a formed pairs and triples',add(pa,ob)); n('0 formed pairs alone',pa)
        if tr: n('b triples solved',add(pa,mul(0.9911,tr)))
        if W17: tot=add(sub(pa,pb),W17,mul(-0.0089,tr or ob)); n('d the whole solved',tot)
        if W17 and tr and p2: F[w,s]=sub(sub(W17,p2),tr); n('c pairs solved, triples solved',add(sub(pa,pb),p2,mul(0.9911,tr)))
        if W17 and lon:
            for q in (0.03,0.04,0.05): n(f"e and the others' arms {q} longer",add(tot,mul(q/0.05,sub(lon,W17))))
json.dump(ask,open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/ask17.json','w'))
o=json.loads(subprocess.run(['node',I+'levels17.mjs','/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/ask17.json'],capture_output=True,text=True,check=True).stdout); D={}
for r in o: w,s,t=r['name'].split('|'); D[int(w),t,s]=r
print('the fourth (whole less solved pairs and triples):',{f'{k[0]} {k[1]}':[round(x,2) for x in v] for k,v in F.items()})
for w,t in sorted({(k[0],k[1]) for k in D}):
    q=[D.get((w,t,s)) for s in ('-0.03','0','0.03')]; e=[None if x is None else x['level'] for x in q]; r=q[1] or q[0]
    sl=(e[2]-e[0])/0.06 if e[0] is not None and e[2] is not None else (e[1]-e[0])/0.03 if e[0] is not None and e[1] is not None else float('nan')
    print(w,t.ljust(36),'level at -3%, rest, +3%:',' '.join('   -   ' if x is None else '%7.3f'%x for x in e),'| slope in ln V %6.2f%s'%(sl,'' if e[2] is not None else ' (one side)'),'| arms %.4f %.4f bohr, stretch %.1f'%(r['d'][0],r['d'][1],(r['c'][1]+r['c'][2])/2))
