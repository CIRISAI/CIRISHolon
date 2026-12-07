// The traffic count of NATIVE.md (L2_COUNT builds only; never part of a production build).
__device__ unsigned long long l2_cnt[3];      // words loaded, words stored, instances counted
L2IN void l2_count(Ctx &c) { atomicAdd(&l2_cnt[0], c.nld); atomicAdd(&l2_cnt[1], c.nst); atomicAdd(&l2_cnt[2], 1ull); }
