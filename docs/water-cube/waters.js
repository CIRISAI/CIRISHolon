// docs/water-cube/waters.js: the two waters of the page. engine/kernel/live5h/waters.mjs writes this file from the
// sheets, and it is not edited by hand.
export default {
 "real": {
  "name": "real water",
  "six": [
   2.2,
   0.6,
   0.03,
   2100,
   4186,
   1900
  ],
  "guards": [
   780,
   208
  ],
  "tlo": 205,
  "thi": 690,
  "ptop": 6079500000,
  "faceRate": null,
  "crit": [
   647.096,
   22064000
  ],
  "heats": [
   2.2,
   0.6,
   2100,
   4186
  ],
  "sheet": {
   "file": "sheet5.bin",
   "bytes": 2118808,
   "sha256": "1a7edd5460cf21d9ff57e40ef3990810b6be1f8758502719f5936c89016d630d",
   "span": [
    200,
    800,
    7552047832.815453
   ]
  }
 },
 "own": {
  "name": "the kernel's own water",
  "law": "law 7 of the module 05f5b9df2ec3, in counts",
  "six": [
   1.570913202497474,
   0.7776852827696804,
   0.03157740017203307,
   2049.8796725014145,
   3341.1506817631443,
   1855.7583138844707
  ],
  "guards": [
   730,
   208
  ],
  "tlo": 205,
  "thi": 640,
  "ptop": 70000000,
  "faceRate": 10,
  "crit": [
   680.2337591675091,
   30089583.06510415
  ],
  "melt": 252.54316904344248,
  "boil": 365.81835228316237,
  "triple": [
   252.55265554848134,
   237.5389672917579
  ],
  "rho300": [
   991.6011750062472,
   1.3272120810423527
  ],
  "errors": {
   "crit": [
    13.374474445482837,
    3059181.6713272515
   ],
   "melt": 4.175131721698952,
   "boil": 0.6123193731746213
  },
  "heats": [
   1.570913202497474,
   0.7776852827696804,
   2049.8796725014145,
   3341.1506817631443
  ],
  "sheet": {
   "file": "sheet5v.bin",
   "bytes": 2684244,
   "sha256": "865d6fa0a6b13249c1be223dcc75f2b0f7e821dfd796c9efd3f70e958ee0ac03",
   "span": [
    200,
    750,
    100000000
   ]
  }
 }
};
