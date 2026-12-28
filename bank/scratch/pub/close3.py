import numpy as np,sys
src=open('/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/read3.py').read().split("\nif __name__")[0]; exec(src)
off=mine-pub; print('all',len(off),'mean',off.mean().round(3),'rms',np.sqrt((off**2).mean()).round(3))
per=s.sum(1); print('by the longest side, all sides within it: count, published mean, law less published, sd; and the same where the shortest side is over 2.6')
e=[2.4,2.8,3.0,3.2,3.4,3.6,3.8,4.0,4.3,4.6,5,5.5,6,7,8]
for a,b in zip(e[:-1],e[1:]):
    m=(s[:,2]>=a)&(s[:,2]<b); n=m&(s[:,0]>2.6); 
    if m.sum()>4: print('%.1f-%.1f %6d pub %7.3f off %7.3f +- %.3f sd %.3f | %6d pub %7.3f off %7.3f +- %.3f sd %.3f'%(a,b,m.sum(),pub[m].mean(),off[m].mean(),off[m].std()/m.sum()**.5,off[m].std(),n.sum(),pub[n].mean() if n.sum() else 0,off[n].mean() if n.sum() else 0,off[n].std()/max(n.sum(),1)**.5 if n.sum() else 0,off[n].std() if n.sum() else 0))
print('by the published value, shortest side over 2.55: ')
q=[-60,-20,-10,-6,-4,-2,-1,-0.3,0.3,1,2,4,6,10,60]
for a,b in zip(q[:-1],q[1:]):
    m=(pub>=a)&(pub<b)&(s[:,0]>2.55)
    if m.sum()>4: print('%6.1f..%6.1f %6d off %.3f +- %.3f sd %.3f longest %.2f'%(a,b,m.sum(),off[m].mean(),off[m].std()/m.sum()**.5,off[m].std(),s[m,2].mean()))
