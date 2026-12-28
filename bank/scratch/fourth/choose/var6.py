from mixed0 import *
one=json.load(open(HERE+'one7.json')); B={'aL':.224,'aT':.075}; FR={k:(one[k],)+FREE7[k][1:] for k in FREE7}
d,f=go('seven numbers',B,FR,sub=3); tell(d)
for tag,ex in (('the O H pull\'s own softening',{'tOH':(2.5,.3,6)}),('A2 on O O by a factor',{'fOO':(1.,-20,20)}),('A2 on H H by a factor',{'fHH':(1.,-20,20)}),('the push of H on H with its own reach',{'rhoHH':(.8,.3,2.)}),('the push on H from O with its own size',{'AOH':(2.2,-20,20)}),('the push on H from O, size and reach',{'AOH':(2.2,-20,40),'rhoOH':(.8,.3,2.)}),('O\'s dipole off its nucleus',{'zd':(0.,-1,1)}),('O\'s cloud off its nucleus',{'zk':(0.,-1,1)}),('both off',{'zd':(0.,-1,1),'zk':(0.,-1,1)}),('cubic\'s three free',{'cx':(-12.7,-60,60),'cy':(-.04,-60,60),'cz':(-5.4,-60,60)}),('A2\'s own reach',{'rho2':(.8,.3,3.)})):
    d,f=go('+ '+tag,B,{**FR,**ex},sub=3)
