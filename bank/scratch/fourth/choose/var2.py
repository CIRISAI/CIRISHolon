# one dipole a water with contact words (the hartree route), and its joins: the lone cubic answer; the field read at the three atoms with the push of the clouds (the sites route)
from cfit import *
p=json.load(open(R+'hartree/fr5_abs.json'))['rates from the pair, rest free']; C0=dict(zip(('sd','sc','wq','wd','gg','bg','gt','bt','kc','bc','ka'),p)); N0=(0,0,0); CB=(-12.7,-.04,-5.4)
fr=lambda *k:{q:{'sd':(.55,-.3,1.2),'sc':(.45,.1,.9),'wq':(2.3,.3,4),'wd':(5.2,1,8),'gg':(.009,-.05,.05),'bg':(1.,.4,3),'gt':(.003,-.05,.05),'bt':(1.3,.4,3),'kc':(.0036,-.1,.1),'bc':(.72,.3,3),'ka':(0.,-.1,.1)}[q] for q in k}
fx={'bg':1.,'bt':1.3,'ka':0.}; base=('sd','sc','wq','wd','gg','gt','kc','bc')
print('--- the contact form'); d,f=go('as it stands, to the end, the fours\' strength',C0,{},mode=1,K=None,cubic=N0); full(f)
go('formed anew, to the end',fx,fr(*base),mode=1,K=None,cubic=N0); go('formed anew, two rounds',fx,fr(*base),mode=1,K=2,cubic=N0); go('formed anew, three rounds',fx,fr(*base),mode=1,K=3,cubic=N0)
print('--- with the lone cubic answer'); d,f=go('formed anew, two rounds, lone cubic',fx,fr(*base),mode=1,K=2,cubic=CB); full(f)
go('two rounds, lone cubic, rates free too',{'ka':0.},fr(*base,'bg','bt'),mode=1,K=2,cubic=CB)
d,f=go('two rounds, cubic free',{**fx},{**fr(*base),'cx':(-12.7,-60,60),'cy':(-.04,-60,60),'cz':(-5.4,-60,60)},mode=1,K=2,cubic=CB)
print('--- one seat for both, the law\'s softening kept for the charges'); 
go('one seat (.4988), two rounds, lone cubic',{**fx,'sd':forms.seat0,'sc':forms.seat0},fr('wq','wd','gg','gt','kc','bc'),mode=1,K=2,cubic=CB)
print('--- the field read at the three atoms (four charges, push), one dipole with contact words')
S={'aL':.224,'aT':.075,'read3':1.,'bg':1.,'bt':1.3,'gg':0.,'gt':0.}; PU=dict(AO=(2.,-30,60),AH=(.37,-20,30),rho=(.8,.3,1.6),fAHH=(-1.56,-9,9))
d,f=go('two rounds, lone cubic',S,{**fr('sd','wd','kc','bc','ka'),**PU},mode=1,K=2,cubic=CB); full(f)
d,f=go('the same, spread free',{**S},{**fr('sd','wd','kc','bc','ka'),**PU,'aL':(.224,.02,.6),'aT':(.075,-.1,.3)},mode=1,K=2,cubic=CB)
d,f=go('the same without the cubic',S,{**fr('sd','wd','kc','bc','ka'),**PU},mode=1,K=2,cubic=N0)
