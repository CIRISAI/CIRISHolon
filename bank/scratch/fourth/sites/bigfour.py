# the same fours by the mean field in wider functions: how much a set of four grows with the space, beside what the lone water's bending and dipole in that space would say
import sys,json; JOB=sys.argv[1]; s=open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/sites/samefour.py').read().split("\nif __name__=='__main__':")[0]; sys.argv=['x','a','b']; exec(s)
SP={'solves':(dict(B),dict(A)),'aug-cc-pvdz':({'O':gto.basis.load('aug-cc-pvdz','O'),'H':gto.basis.load('aug-cc-pvdz','H')},{'O':gto.basis.load('aug-cc-pvdz-jkfit','O'),'H':gto.basis.load('aug-cc-pvdz-jkfit','H')}),'aug-cc-pvtz':({'O':gto.basis.load('aug-cc-pvtz','O'),'H':gto.basis.load('aug-cc-pvtz','H')},{'O':gto.basis.load('aug-cc-pvtz-jkfit','O'),'H':gto.basis.load('aug-cc-pvtz-jkfit','H')})}
CR=np.load('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/sites/data/crowds.npz')
for i,t,b in json.loads(JOB):
    B,A=SP[b]; P=CR['P9'][i].mean(0)[list(t)]; x=solve(P); print(i,t,CR['name9'][i],b,'four %.4f'%x['four'],'threes',np.round(x['threes'],3),x['s'],'s',flush=True); open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/sites/bigfour.jsonl','a').write(json.dumps(dict(i=i,t=t,b=b,**x))+'\n')
