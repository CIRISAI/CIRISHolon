# each pair's and triple's pull with the others' arms longer beside the same at rest: is it one factor a kind?
import json
def main():
    C='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/cloud/'; L=[json.loads(l) for l in open(C+'long_0_0.jsonl')]
    pr={r['set'][0]:r['second'] for r in L if len(r['set'])==1 and r['longer']==0}; pl={r['set'][0]:r['second'] for r in L if len(r['set'])==1 and r['longer']>0}
    own0={}
    for l in open(C+'own_solved.jsonl'):
        r=json.loads(l)
        if r['water']==0 and r['strain']==0: own0[r['j'],r['k']]=r
    f=lambda v:' '.join('%7.2f'%x for x in v)
    for k in sorted(pr):
        if max(abs(x) for x in pr[k][:2])>0.3: print('pair',k,'rest',f(pr[k]),'| change',f([a-b for a,b in zip(pl[k],pr[k])]))
    rows=[]
    for r in L:
        if len(r['set'])<2: continue
        o=own0[tuple(r['set'])]; d=[a-b for a,b in zip(r['second'],o['solved'])]; rows.append((max(abs(x) for x in o['solved'][:2]),tuple(r['set']),o['kind'],o['solved'],d))
    rows.sort(reverse=True)
    for m,s,k,a,d in rows[:26]: print('triple',str(s).ljust(9),k.ljust(16),'rest',f(a),'| change',f(d),'| ratio arm1 %.3f arm2 %.3f'%(d[0]/a[0] if abs(a[0])>0.2 else 0,d[1]/a[1] if abs(a[1])>0.2 else 0))
    # one factor by least squares over all triples: slopes, curves of the arms, the angle
    for name,ix in (('slopes of the arms',(0,1)),('curves of the arms',(3,4)),('angle slope',(2,)),('angle curve',(5,))):
        sx=sum(a[i]*a[i] for _,_,_,a,_ in rows for i in ix); sxy=sum(a[i]*d[i] for _,_,_,a,d in rows for i in ix); syy=sum(d[i]**2 for _,_,_,a,d in rows for i in ix); k=sxy/sx
        print('triples',name.ljust(20),'factor for 0.05 bohr %.4f, left out of the change %.2f of its size'%(k,((syy-k*sxy)/syy)**.5),'; sum %.2f against %.2f'%(k*sum(a[i] for _,_,_,a,_ in rows for i in ix),sum(d[i] for _,_,_,a,d in rows for i in ix)))
    for name,ix in (('slopes of the arms',(0,1)),('curves of the arms',(3,4)),('angle slope',(2,)),('angle curve',(5,))):
        P=[(pr[k],[a-b for a,b in zip(pl[k],pr[k])]) for k in pr]; sx=sum(a[i]*a[i] for a,_ in P for i in ix); sxy=sum(a[i]*d[i] for a,d in P for i in ix); syy=sum(d[i]**2 for a,d in P for i in ix); k=sxy/sx
        print('pairs  ',name.ljust(20),'factor for 0.05 bohr %.4f, left out of the change %.2f of its size'%(k,((syy-k*sxy)/syy)**.5),'; sum %.2f against %.2f'%(k*sum(a[i] for a,_ in P for i in ix),sum(d[i] for a,d in P for i in ix)))
main()
