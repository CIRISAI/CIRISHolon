# what is missing at 300 K: the quartic answer, the lone charges, the strengths themselves. One set of functions (drawn fours, crowds of 5 and 9)
import cfit; from mixed0 import *
B={'aL':.224,'aT':.075}
d,f=go('seven numbers, drawn + 5 + 9',B,FREE7,sub=3); tell(d)
d,f=go('with the lone water\'s quartic answer',{**B,'q4':1.},FREE7,sub=3); tell(d); full(f)
d,f=go('its factor free',{**B},{**FREE7,'q4':(1.,-5,9)},sub=3); tell(d)
d,f=go('cubic\'s three free, quartic held',{**B,'q4':1.},{**FREE7,'cx':(-12.7,-60,60),'cy':(-.04,-60,60),'cz':(-5.4,-60,60)},sub=3); tell(d)
d,f=go('the lone charges free (mxx, mzz)',{**B},{**FREE7,'mxx':(2.485,1.,4.),'mzz':(1.396,.2,3.)},sub=3); tell(d); full(f)
