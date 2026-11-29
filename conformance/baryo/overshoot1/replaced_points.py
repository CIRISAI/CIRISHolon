"""The two fresh points the draft replaced after seeing the walk's predictions, recomputed by the committed walk (no
instrument, no integration; evaluating the walk is the prediction). Written by the reviewer so that the replaced
points' predictions are on the record: the draft says they were in no committed log."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fresh_predictions import *
for K, p in [(12.5, 0.45), (17.0, 0.11)]:
    ec = edges_clock(K); a = pk(K, p, ec)
    print('replaced K=%g p=%.2f ticks %d clock %.4f kappa_peak %.3f overshoot %.4f monotone=%s | unit-z %.4f hubble %.4f wrong %.4f' % (
        K, p, len(ec) - 1, a['peak_over_Tr0'], a['kappa_peak'], a['overshoot'], a['monotone'],
        pk(K, p, edges_uniform(1.0))['peak_over_Tr0'], pk(K, p, edges_geo(1))['peak_over_Tr0'], pk(K, p, edges_wrong(K))['peak_over_Tr0']), flush=True)
