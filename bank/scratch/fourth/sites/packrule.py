# the pack's own rule kept: fours at forms.FOUR, crowds at forms.CROWD. First the final numbers as they stand, then the seven numbers formed anew under that rule
import json; from last import *
two=dict(mu=np.array([FOUR['mu'],CROWD['mu']]),al=np.array([FOUR['al'],CROWD['al']])); KN.WT=two
for n in (5,9,17): FT.TY[n][:]=1
d=json.load(open(HERE+'final.json'))['seven2']; f=lambda D:(lambda p:KN.full(D))
print('final numbers, crowds at CROWD strength'); lines(f(d))
q=joint('formed anew under the pack\'s rule, energies and dipoles',{**L,'K':2},{**TT,**PP_,**HH,**A},sub=4); lines(f(q))
