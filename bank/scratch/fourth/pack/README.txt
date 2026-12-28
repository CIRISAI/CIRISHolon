WHAT THIS IS
A law of water made from solves of the electrons gives the energy of any crowd of stiff waters as pairs + threes + the
field's answer. Pairs and threes are formed on tens of thousands of solves. What sets of FOUR AND MORE waters hold comes
from the field's answer alone: each water carries one induced dipole on its bent seat, the lone water's three charges make
the field, the dipoles answer each other for two rounds, and every pull is softened inside 3.8 bohr (forms.rounds).
The solves say that this form is wrong past three waters. The task is to find the form that is right there.

THE LEVELS (kJ/mol everywhere; bohr for places; atoms O H H; every water has one stiff shape)
  fours.npz    3,840 sets of four: P (n, 2, 4, 3, 3) at ln V = -0.03 and +0.03 (the oxygens' places times exp(ln/3), each
               water moved whole); four (n, 2) the four-body part by the mean field (Hartree-Fock); second (n, 2) what second
               order (MP2) adds to it, on 840 of them, nan elsewhere; name ice240 / liq300 / rest; kind drawn (3,000 drawn by
               their share in the slab's sum), star (one water with three neighbours), path (chains).
  crowds.npz   a water and its 4, 8 or 16 nearest neighbours, taken whole from walks of three phases: liq300 (liquid, 300 K),
               liq260 (liquid, 260 K), ice240 (ice, 240 K). P5, P9, P17 (n, 2, m, 3, 3), water 0 is the middle one;
               past5.. (n, 2) = E(whole) - E(whole without water 0) - E(water 0) - water 0's pairs - water 0's threes, so it
               holds every set of four and more that contains water 0, once each. past2_5.. what second order adds (nan where
               not solved). triples.. the sum of water 0's threes. all_P.. every crowd of the list, solved or not.
               More crowds of 5 and 9 arrive during the next hour: `PY build.py` gathers them again (the lead runs it).
  The solves' functions: aug-cc-pVDZ on O, cc-pVDZ on H; a crowd's sets are all solved in the whole crowd's functions, a
  four's sets in the four's. So a lone water's dipole and bending differ a little: forms.CROWD and forms.FOUR. The law's own
  strengths, forms.LAW, are the true molecule's (dipole 0.72653, bending 10.33 8.72 9.99 along H-H, across, along the axis).
  A form must take the strengths as an argument, be formed at FOUR / CROWD strengths, and then be laid at LAW strengths.
  In the solves second order adds about 10% to the fours, which the change of strengths FOUR -> LAW gives for sets of four.

WHAT MATTERS
  slope = dE/d ln V, read as (E(+0.03) - E(-0.03))/0.06. A molecule's share of a crowd's sum is a quarter (each set of four is
  counted by its four waters). In the liquid 0.33 to 0.38 kJ/mol a molecule of slope moves the density by 1%, so a miss of
  1.0 in a crowd's slope is some 0.7% of density. The wanted accuracy on the mean of a phase is 0.05 kJ/mol | 0.2 a crowd.
  Where the forms stand (python forms.py prints it in 9 s): the two rounds give the crowds' mean energy and miss the slope in
  the liquid (-0.54 +- 0.17 at 300 K, -0.47 +- 0.23 at 260 K, +0.18 +- 0.42 in ice), and on single fours they are 24 to 37%
  too weak. Three dipoles a water carry the single fours (left 0.033 of 0.15 to 0.24) and ice's crowds of 17, and miss the
  crowds of 5 (they give 0.46 where 0.30 is solved in ice) and the liquid's crowds of 17 (+0.175 | -0.74).
TRIED AND NOT PROVED (do not simply repeat): one factor on the two rounds; the rounds to the end; a term of the product of a
  centre's three contacts; bending that shrinks with near neighbours (two simple forms); the lone water's own second and third
  bending (hyperpolarisability, from its mean field) on the one-seat form.
RULES
  Only the solves here may be used to form anything. No measured property of water. No outside water model is built, run or
  copied (no MBX / MB-pol, no published many-body model's numbers); pyscf as an electronic-structure program is fine.
  python: PY = /tmp/claude-0/s/584917408965/scratchpad/tmp/next/basis/venv/bin/python (numpy, scipy, pyscf 2.15.1).
  This machine has 4 cores that others use too: one heavy process at a time each, one thread (OPENBLAS_NUM_THREADS=1
  OMP_NUM_THREADS=1 MKL_NUM_THREADS=1), nice -n 15, under 2 GB. A command that runs over 90 s goes to the background with its
  output in a file. Write only in your own folder. Change, delete and stop nothing that is not yours. No git, no network.
