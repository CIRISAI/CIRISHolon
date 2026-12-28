import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from hart import *
z=forms.crowds(); P=z['P17'][0][0]; hand1={'own':[-36.903835,-21.20963,2.530216],'aug':[-36.785568,-20.386823,2.398944]}; hand={'own':[-45.074439,-24.071287,2.466052,-68.078281],'aug':[-47.09994,-23.534569,2.333471,-69.016225]}
for name in ('own','aug'):
    t=time.time(); w=Water(name); print(name,'functions',w.n,'fitting',w.na,'energy %.6f'%w.e0,'dipole',np.round(w.mu,5),'bending',np.round(w.al,3),round(time.time()-t,2),'s')
    sets=[(0,(0,1)),(0,(0,2)),(0,(1,2)),(0,(0,1,2))]
    for cut in (99,0):
        t=time.time(); g=w.crowd(P[:3],cut); t1=time.time()-t; t=time.time(); E,e1=w.solve([g],sets,tol=1e-8,say=(lambda *a:print('   ',*a)) if cut==99 and name=='own' else None); print('  exact between waters' if cut==99 else '  fitted between waters','first order less hand',np.round(e1[:3]*KJ-hand1[name],5),'whole less hand',np.round(E*KJ-hand[name],5),'three',round((E[3]-E[:3].sum())*KJ,5),'blocks',round(t1,2),'s solve',round(time.time()-t,2),'s')
    for cut in (99,9.5,8.0):
        t=time.time(); r=w.past(P,cut); print('  crowd of 17, exact nearer than',cut,'past',round(r['past'],5),'threes',round(r['triples'],4),'pairs',round(r['pairs'].sum(),4),'whole',round(r['whole'],4),'first order',round(r['first'],4),'rounds',w.last['it'],round(time.time()-t,1),'s',flush=True)
print('solved',z['past17'][0][0],'rounds form',forms.past(P,lambda q:forms.rounds(q,forms.CROWD)),'at own strengths',forms.past(P,lambda q:forms.rounds(q,w.w_)))
