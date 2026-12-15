# PARTNER-SPEED-1, line E: results

Line E's value was seen on the referee before the kernel read it (amendment 4, `787de6c0`). The kernel's read is the tier
reproducing the referee, read under amendments 1 to 4.

**The electron's photino-selectron part on F3 at `lambda = 1`, Route R on F, level 4: `delta_f^Y = 1.389439193580e-2`**
(axes `1.388599706324e-2`, `1.390270905266e-2`, `1.389446969150e-2`; hex of the mean `3f8c74a9b7b24bb8`). Beside, no branch
(amendment 1): P1 `5.146071e-4`, P3 `1.543821e-3`, P9 `4.631464e-3`, P27 the staked line.

- Tier PS, `kernel_ps.wasm` `b9de0061` (fork of `kernel_h8e2` `2e0149ed`, its base rebuilt to that digest first): levels 3
  and 4, each read twice on two threads (`partner_speed1_runs/kernel_read/`). Each pair bit-equal on all 24 sums, and each
  bit-equal to the referee's read (`READ_referee_L3.txt`, `_L4.txt`): level 3 mean `3f8c74a9b7b257b3`, level 4
  `3f8c74a9b7b24bb8`, the three PV sums equal in hex. 60,450,624 and 95,551,488 points, no short direction.
- G-RES: level 4 against level 3, `e_R = 5.3e-15` against `b/6 = 3.33e-6`, green. Steps beside: level 2 `7.9e-9`; P-RES
  (amendment 4, level 1) `3.80e-6`, convicts (1.14 times the bar).
- Gates and plants (`GATES_referee_4.txt`, `GBIT_kernel.txt`): G-T2 `0.164` of its bar (P-CONTACT `1.5e13`); G-S2
  `2.9e-16` (P-S2 `0.15`); G-LOCAL A `2.6e-7`, v `1.4e-5` (P-LOCAL `4.0`, P-LOCAL9 `0.67`); G-IR (i) `2.6e-7` (P-IR(i)
  `2.0`); G-IR (ii) on the exact rule `4.955e-7`, rule error `1.1e-11` (P-IR(ii) `2.000`); G-SPLIT `1.8e-14` (P-SPLIT
  `0.5`); G-BIT 376 compared, 0 differing (P-BIT 33 of 200 points differ).

Line D (`d_tot = d_H8 + delta_gamma^phi - delta_f^Y`) waits on line L. Its HAND-8 input will be taken from
`conformance/unify/hand8_runs/READ_F3_pass1.txt` on `hand1/hand6-run` (the contract named `unify/lambda-star`).
