# the fresh draws alone and the first ones alone, solved less law, with and without the rows' own step taken: python alone.py
import sys; sys.argv=['held']
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/more/held.py').read().split("\nif __name__=='__main__':")[0])
import os
G,g=(sum(q) for q in zip(*[normal(A,m,X,np.ones(len(m),bool)) for A,m,X in((A1,m1,X1),(A2,m2,X2),(A3,m3,X3))])); d0=move(G,g,[]); W=np.array(json.load(open(P+'wc_liq.json'))['col']); W=np.stack([(W[:,0]+W[:,1]).mean(0)/2,(W[:,1]-W[:,0]).mean(0)/0.09])
for n,f,at,m,A in(('first 3,200',[D+'second_liq.json'],at2,m2,A2),('the fresh',[P+f'd_{k}.json' for k in range(1,9)],at3,m3,A3)):
    J,c=draws(f,at,m,A); a=sums(J,c,m,A); b=sums(J,c,m-np.array(A@d0.astype(np.float32)),A); t=W@d0+b[0]
    print('%-12s %5d draws: solved less law %+.4f +- %.4f | %+.3f +- %.3f, density by hand %+.2f +- %.2f%% ; with the rows step as a control %+.4f +- %.4f | %+.3f +- %.3f'%(n,round(c),a[0][0],a[1][0],a[0][1],a[1][1],100*a[0][1]/38,100*a[1][1]/38,t[0],b[1][0],t[1],b[1][1]))
