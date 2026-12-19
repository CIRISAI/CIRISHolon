# Second instrument
Run: `cc -O2 -ffp-contract=off -std=c99 -o inst inst.c -lm && nice -n 19 ./inst rows.csv` (single thread).
Language: C99, Apple clang 21.0.0; Apple M4, macOS (Darwin 25.5). Run time: 65 s wall (time.log). Complex arithmetic hand-written on (re,im) doubles, no FMA contraction.
Rows: 216 lone, 306 pair, 85 when = 607 lines, in order lone, pair, when. Loop order: lone k (base 3), s, Q (KF,KM,IKF,IKM); pair i, map (RULE,FREE,CROSS,FRAME,END,SEQ,PE,SWAP,BLIND), J1,J2; when i, X.

## Readings of ambiguous points
1. Pairwise sum: <=4 terms summed left to right, else split at floor(n/2). Applied to every sum >4 terms (HS2 sums, rho_1/rho_2 108-term sums, 2916-term rho_R sums, 16-term J2, the 136M-term J1/D sums in flat row-major (I,J) order). Sums of <=4 terms (sparse rows, bit traces) are left to right in ascending column order.
2. Sparse row entry order: ascending column index.
3. Hop uses exact projectors (1 +/- sigma_a)/2 (no eigenvector normalisation); zero entries skipped.
4. A = (raw integer matrix) * (1/sqrt 3), reciprocal computed once; 1/sqrt 27 and 1/sqrt 2 likewise; sqrt(3)/2 for zeta_3.
5. theta = kappa = pi/60 as double(pi)/60; 5theta, 5kappa, 15kappa as 5.0*, 15.0* times that double (not pi/12 etc.). theta=0 case uses cos(0), sin(0).
6. exp(-i a A(x)B) formed entrywise as cos a * I + (-i sin a)(A(x)B), complex products, diagonal real part cos + product real part.
7. Pair: walker 1 acts before walker 2 for hops, reads, PE; meeting after both hops (except SEQ). FREE uses the meeting with kappa=0 (entries still computed). SWAP has no meeting; spins exchanged where sites equal, then reads.
8. CROSS: meeting where sites are equal or differ only in coordinate of hop t's axis (other two coordinates equal).
9. Pair FRAME and END change only the meeting; reads still after every hop with theta.
10. BLIND: both spin parts shift +w, spin identity; meeting and reads as RULE.
11. FRESH lone: evolved as a 108x108 density matrix (sparse map left, then conjugate right), bit traced and re-set to 0 each step. Lone FRAME reads only after hops 5,10,15 with 5theta.
12. Lone row key `<k0k1k2>` printed as three digits; `s` 0=+z,1=-z. Pair inputs 0..15 decoded by bits of i: w1 k=i>>3, spin (i>>2)&1; w2 k=(i>>1)&1, spin i&1. Input 16: +x and +y spinors as 1/sqrt2 * (1,1), (1,i).
13. Pair stage ordering in D: |Phi_RULE><Phi_RULE| - |Phi_X><Phi_X| entries formed as outer product with conj on column index.
