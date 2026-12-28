# what the sixteen others' longer arms add to water 0's pull: by pairs, by triples, by the whole; and what is left past triples
import json,sys
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/ledger17.py').read().split("PLACE=[(")[0])
def main(w,s,f,d=0.05):
    L=[json.loads(l) for l in open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/cloud/'+f)]; L=[r for r in L if r['water']==w and r['strain']==float(s)]
    pr={r['set'][0]:r for r in L if len(r['set'])==1 and r['longer']==0}; pl={r['set'][0]:r for r in L if len(r['set'])==1 and r['longer']>0}; tl={tuple(r['set']):r for r in L if len(r['set'])==2}
    own0={}
    for l in open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/cloud/own_solved.jsonl'):
        r=json.loads(l)
        if r['water']==w and r['strain']==float(s): own0[r['j'],r['k']]=r
    zero=[0]*6; P=[0]*6; Tr=[0]*6; P0=[0]*6; T0=[0]*6
    for k in pl:
        P=add(P,sub(pl[k]['second'],pr[k]['second'])); P0=add(P0,pr[k]['second'])
    miss=[k for k in tl if k not in own0]
    kinds={}
    for k in tl:
        x=sub(tl[k]['second'],own0[k]['solved']); Tr=add(Tr,x); T0=add(T0,own0[k]['solved']); kinds.setdefault(own0[k]['kind'],[0,[0]*6]); kinds[own0[k]['kind']][0]+=1; kinds[own0[k]['kind']][1]=add(kinds[own0[k]['kind']][1],x)
    f6=lambda v:' '.join('%7.2f'%x for x in v)
    print('water',w,'strain',s,'pairs',len(pl),'triples',len(tl),'missing',len(miss))
    print('                                       arm 1   arm 2   angle | curves')
    print('pairs at rest (own functions)       ',f6(P0)); print('triples at rest                     ',f6(T0))
    print('longer arms add, by pairs           ',f6(P)); print('longer arms add, by triples         ',f6(Tr)); print('  the two                           ',f6(add(P,Tr)))
    W17=six(own(R,'all'),w,s); lon=six(own(X,'all'),w,s)
    if W17 and lon: dp=sub(lon,W17); print('longer arms add, the whole          ',f6(dp)); print('the fourth of it: whole less the two',f6(sub(dp,add(P,Tr))))
    for k,(n,v) in sorted(kinds.items()): print('   triples',k.ljust(22),n,f6(v))
    for k in sorted(pl): 
        d=sub(pl[k]['second'],pr[k]['second'])
        if max(map(abs,d))>0.05: print('   pair',k,f6(d))
main(int(sys.argv[1]),sys.argv[2],sys.argv[3])
