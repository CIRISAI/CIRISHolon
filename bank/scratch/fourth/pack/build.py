# gathers the solved fours and crowds into one place: fours.npz, crowds.npz (build again when new solves come)
import json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; O='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/pack/'
at=lambda P,ln:P[:,:1]*np.exp(ln/3)+(P-P[:,:1])
P=[];E=[];E2=[];ch=[];nm=[];kd=[]
for name,n,f in (('ice240',11,'34_third_ice240.jsonl'),('liq300',12,'33_third_liq300.jsonl')):
    L={r['i']:r for r in json.load(open(D+f'third/list_{name}_{n}.json'))}; R={}
    for l in open(D+'fours_in/'+f):
        try: r=json.loads(l)
        except Exception: continue
        R.setdefault(r['i'],{})[r['ln']]=r['four']
    for i in R:
        if len(R[i])==2: p=np.array(L[i]['P']).reshape(4,3,3); P.append([at(p,v) for v in (-0.03,0.03)]); E.append([R[i][-0.03],R[i][0.03]]); E2.append([np.nan]*2); ch.append(L[i]['chance']); nm.append(name); kd.append('drawn')
Q={r['i']:r for r in json.load(open(D+'second/list2.json'))}; Z={}
for f in glob.glob(D+'fours_in/4*_second_*.jsonl'):
    for l in open(f):
        try: r=json.loads(l)
        except Exception: continue
        Z.setdefault(r['i'],{})[round(r['ln'],3)]=r['four']
for i in Z:
    if -0.03 in Z[i] and 0.03 in Z[i]: p=np.array(Q[i]['P']).reshape(4,3,3); P.append([at(p,v) for v in (-0.03,0.03)]); E.append([Z[i][-0.03][0],Z[i][0.03][0]]); E2.append([Z[i][-0.03][1],Z[i][0.03][1]]); ch.append(np.nan); nm.append(Q[i]['name']); kd.append(str(Q[i]['kind']))
np.savez(O+'fours.npz',P=np.array(P),four=np.array(E),second=np.array(E2),chance=np.array(ch),name=np.array(nm),kind=np.array(kd)); print('fours',len(P),{k:kd.count(k) for k in set(kd)},{k:nm.count(k) for k in set(nm)})
out={}
def rows(pat):
    S={}
    for g in pat:
        for f in glob.glob(D+g):
            for l in open(f):
                if l.strip().endswith('}'): r=json.loads(l); S.setdefault(r['i'],{}).setdefault(r['ln'],{}).update(r)
    return {i:s for i,s in S.items() if len(s)==2}
L17={r['i']:r for f in ('whole17/list17.json','cold260/cold17.json') for r in json.load(open(D+f))}; Ls={17:L17,5:{r['i']:r for r in json.load(open(D+'small/list5.json'))},9:{r['i']:r for r in json.load(open(D+'small/list9.json'))}}
pat={17:['whole17/got/whole17_*.jsonl','cold260/crowds/*.jsonl'],5:['small/got/*small5_*.jsonl','small/got/*second5_*.jsonl'],9:['small/got/*small9_*.jsonl','small/got/*second9_*.jsonl']}
for n in (5,9,17):
    R=rows(pat[n]); I=sorted(R); sec=lambda r,k:r['second'][k] if 'second' in r else np.nan
    out.update({f'i{n}':np.array(I),f'name{n}':np.array([Ls[n][i]['name'] for i in I]),f'P{n}':np.array([[at(np.array(Ls[n][i]['P']).reshape(-1,3,3),v) for v in (-0.03,0.03)] for i in I]),f'past{n}':np.array([[R[i][v]['past'] for v in (-0.03,0.03)] for i in I]),f'triples{n}':np.array([[R[i][v]['triples'] for v in (-0.03,0.03)] for i in I]),f'past2_{n}':np.array([[sec(R[i][v],'past') for v in (-0.03,0.03)] for i in I]),f'triples2_{n}':np.array([[sec(R[i][v],'triples') for v in (-0.03,0.03)] for i in I])})
    al=sorted(Ls[n]); out.update({f'all_i{n}':np.array(al),f'all_name{n}':np.array([Ls[n][i]['name'] for i in al]),f'all_P{n}':np.array([[at(np.array(Ls[n][i]['P']).reshape(-1,3,3),v) for v in (-0.03,0.03)] for i in al])})
    print(n,len(I),'solved of',len(al),{k:int((out[f'name{n}']==k).sum()) for k in ('liq300','liq260','ice240')},'with second order',int(np.isfinite(out[f'past2_{n}']).all(1).sum()))
import os; np.savez(O+'crowds_new.npz',**out); os.replace(O+'crowds_new.npz',O+'crowds.npz')
