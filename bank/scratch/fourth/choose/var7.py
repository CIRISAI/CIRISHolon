from mixed0 import *
one=json.load(open(HERE+'one7.json')); B={'aL':.224,'aT':.075}; FR={k:(one[k],)+FREE7[k][1:] for k in FREE7}; FR['tO']=(1.9,.3,7); FR['A2']=(-.7,-30,30)
no=lambda *k:{a:v for a,v in FR.items() if a not in k}
# the added pull between hydrogens alone: A2 stands for the H H pair, O O and O H nought. In par(): p21 = A2*fOO, p22 = A2, p23 = A2*fHH -> only the last kept by a small A2 and a large factor
H=lambda ex={}:{**no('A2'),**ex,'fHH':(-.7e6,-3e7,3e7)}; BH={**B,'A2':1e-6}
d1,f=go('added pull on H H alone (7 numbers)',BH,H(),sub=3); tell(d1); full(f)
d2,f=go('no added pull at all (6)',B,no('A2'),sub=3); tell(d2)
d3,f=go('added pull on H H, own softening for O H (8)',BH,H({'tOH':(2.5,.3,6)}),sub=3)
d4,f=go('added pull on H H, O\'s dipole off its nucleus (8)',BH,H({'zd':(0.05,-1,1)}),sub=3); tell(d4); full(f)
d5,f=go('added pull on H H, push on H from O of its own size (8)',BH,H({'AOH':(2.2,-20,20)}),sub=3); tell(d5)
d6,f=go('added pull on H H, H H push as from H on O (6)',{**BH,'fAHH':1.},{k:v for k,v in H().items() if k!='fAHH'},sub=3); tell(d6)
d7,f=go('added pull on H H, no H H push (6)',{**BH,'fAHH':0.},{k:v for k,v in H().items() if k!='fAHH'},sub=3); tell(d7)
d8,f=go('added pull on H H, to the end (7)',BH,H(),sub=3,K=None); tell(d8,None); full(f)
json.dump(dict(HH7=d1,none6=d2,HHtOH8=d3,HHzd8=d4,HHAOH8=d5,HH6=d6,HH6n=d7,HH7end=d8),open(HERE+'var7.json','w'),indent=1)
