# the triples' own pull on one water's arms and angle: solved beside the kernel's form, summed by kind
import json,collections
R=[json.loads(l) for l in open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/cloud/own_solved.jsonl')]; k=collections.defaultdict(lambda:[0]+[0.0]*12)
for r in R:
    for key in ((r['water'],r['strain'],r['kind']),(r['water'],r['strain'],'all')):
        a=k[key]; a[0]+=1
        for i in range(6): a[1+i]+=r['solved'][i]; a[7+i]+=r['form'][i]
print('water strain kind count | solved: slopes arm1 arm2 angle, curves | form')
for key in sorted(k,key=lambda q:(q[0],q[1],q[2])): a=k[key]; print(*key,a[0],'|',' '.join('%7.2f'%v for v in a[1:7]),'|',' '.join('%7.2f'%v for v in a[7:13]))
