// ARRAY-DRIVE-1 amendment 4: the medium M. One block per SM; thread 0 of the block that claims an SM runs that SM's
// ossicle: three Lorenz oscillators (a, b, c), coupled inside as CIRISArray's are, with seeded noise. At each sample
// the SM times a fixed work unit on the cycle counter; the deviation of that time from its running mean moves rho.
// The ossicle's a.x is pulled toward its two neighbours' a.x, read from device memory the neighbours' blocks write
// without synchronisation. An SM inside the slab makes two updates a sample (the region that ticks twice).

__device__ __forceinline__ unsigned long long gtimer() {
    unsigned long long t;
    asm volatile("mov.u64 %0, %%globaltimer;" : "=l"(t));
    return t;
}
__device__ __forceinline__ unsigned int smid() {
    unsigned int s;
    asm volatile("mov.u32 %0, %%smid;" : "=r"(s));
    return s;
}
__device__ __forceinline__ float work(float x, unsigned int iters) {
#pragma unroll 4
    for (unsigned int i = 0; i < iters; ++i) x = fmaf(x, 0.9999999f, 1.0e-7f);
    return x;
}
__device__ __forceinline__ unsigned int xs(unsigned int& s) { s ^= s << 13; s ^= s >> 17; s ^= s << 5; return s; }
__device__ __forceinline__ float unif(unsigned int& s) { return (float)(xs(s) >> 8) * (1.0f / 16777216.0f) - 0.5f; }

struct Osc { float x, y, z; };
__device__ __forceinline__ void lorenz(Osc& o, float rho, float dt) {
    const float sg = 10.0f, bt = 8.0f / 3.0f;
    float k1x = sg * (o.y - o.x), k1y = o.x * (rho - o.z) - o.y, k1z = o.x * o.y - bt * o.z;
    float x2 = o.x + 0.5f * dt * k1x, y2 = o.y + 0.5f * dt * k1y, z2 = o.z + 0.5f * dt * k1z;
    float k2x = sg * (y2 - x2), k2y = x2 * (rho - z2) - y2, k2z = x2 * y2 - bt * z2;
    float x3 = o.x + 0.5f * dt * k2x, y3 = o.y + 0.5f * dt * k2y, z3 = o.z + 0.5f * dt * k2z;
    float k3x = sg * (y3 - x3), k3y = x3 * (rho - z3) - y3, k3z = x3 * y3 - bt * z3;
    float x4 = o.x + dt * k3x, y4 = o.y + dt * k3y, z4 = o.z + dt * k3z;
    float k4x = sg * (y4 - x4), k4y = x4 * (rho - z4) - y4, k4z = x4 * y4 - bt * z4;
    o.x += dt * (k1x + 2.0f * k2x + 2.0f * k3x + k4x) / 6.0f;
    o.y += dt * (k1y + 2.0f * k2y + 2.0f * k3y + k4y) / 6.0f;
    o.z += dt * (k1z + 2.0f * k2z + 2.0f * k3z + k4z) / 6.0f;
}

extern "C" __global__ void read_gtimer_m(unsigned long long* out) {
    if (threadIdx.x == 0 && blockIdx.x == 0) out[0] = gtimer();
}

extern "C" __global__ void __launch_bounds__(1024, 1) medium_run(
    const int* role,            // [n_sm] 0 none, 1 ossicle, 3 source (an ossicle that takes the kick)
    const int* nb,              // [n_sm * 2] the two neighbours' SM numbers (itself at an end)
    const int* ticks,           // [n_sm] updates a sample: 1, or 2 inside the slab
    int* claim,                 // [n_sm] zeroed
    volatile float* X,          // [n_sm] each ossicle's a.x, shared, unsynchronised
    unsigned long long* out,    // [n_sm * cap * 2]: t, and clk | (bits of a.x) << 32
    unsigned int cap, unsigned int stride,
    unsigned long long t_rec, unsigned long long t_kick, unsigned long long t_end,
    unsigned int work_iters, float dt, float eps, float theta, float noise, float kappa, float tsens, float kick, float rho0,
    unsigned int seed, unsigned int* count, unsigned int* placed, unsigned int* resets, unsigned int* updates)
{
    __shared__ int s_won;
    const unsigned int sm = smid();
    if (threadIdx.x == 0) {
        int old = atomicCAS(&claim[sm], 0, (int)blockIdx.x + 1);
        s_won = (old == 0);
        if (s_won) placed[sm] = blockIdx.x + 1;
    }
    __syncthreads();
    if (!s_won || threadIdx.x != 0 || role[sm] == 0) return;
    const int r = role[sm], nl = nb[2 * sm], nr = nb[2 * sm + 1], tk = ticks[sm];
    unsigned int rng = seed * 2654435761u + sm * 40503u + 12345u;
    for (int i = 0; i < 8; ++i) xs(rng);
    Osc a = {1.0f + unif(rng), 1.0f + unif(rng), 20.0f + unif(rng)};
    Osc b = {-1.0f + unif(rng), 1.0f + unif(rng), 22.0f + unif(rng)};
    Osc c = {1.0f + unif(rng), -1.0f + unif(rng), 24.0f + unif(rng)};
    const float cab = eps * cosf(theta), cbc = eps * sinf(theta), cca = eps / 1.6180339887f;
    float w = (float)sm * 1.0e-3f, clk_bar = 0.0f;
    // running moments of a.x and b.x for the reset rule (r_ab > 0.98)
    float ma = 0.0f, mb = 0.0f, vaa = 1.0f, vbb = 1.0f, vab = 0.0f;
    unsigned int n = 0, upd = 0, nres = 0;
    bool kicked = false;
    X[sm] = a.x;
    for (;;) {
        unsigned long long ta = gtimer();
        if (ta >= t_end) break;
        long long c0 = clock64();
        w = work(w, work_iters);
        long long c1 = clock64();
        float clk = (float)(c1 - c0);
        if (clk_bar == 0.0f) clk_bar = clk;
        float rel = (clk - clk_bar) / clk_bar;
        clk_bar += (clk - clk_bar) * (1.0f / 256.0f);
        float rho = rho0 + tsens * rel;
        for (int k = 0; k < tk; ++k) {
            lorenz(a, rho, dt); lorenz(b, rho, dt); lorenz(c, rho, dt);
            float ax = a.x, bx = b.x, cx = c.x;
            a.x += cab * (bx - ax) + cca * (cx - ax);
            b.x += cab * (ax - bx) + cbc * (cx - bx);
            c.x += cbc * (bx - cx) + cca * (ax - cx);
            a.x += kappa * (X[nl] + X[nr] - 2.0f * a.x);
            a.x += noise * unif(rng); b.x += noise * unif(rng); c.x += noise * unif(rng);
            X[sm] = a.x;
            ++upd;
        }
        if (r == 3 && !kicked && ta >= t_kick) { a.x += kick; X[sm] = a.x; kicked = true; }
        const float al = 1.0f / 1024.0f;
        float da = a.x - ma, db = b.x - mb;
        ma += al * da; mb += al * db;
        vaa += al * (da * da - vaa); vbb += al * (db * db - vbb); vab += al * (da * db - vab);
        if (upd > 4096u && vab > 0.98f * sqrtf(vaa * vbb)) {
            b.x = -a.x + unif(rng); b.y = a.y + unif(rng); c.x = a.x + 2.0f * unif(rng); c.y = -a.y + unif(rng);
            vab = 0.0f; ++nres;
        }
        if (ta >= t_rec && (upd / (unsigned int)tk) % stride == 0u && n < cap) {
            unsigned long long* o = out + ((size_t)sm * cap + n) * 2;
            o[0] = ta;
            o[1] = (unsigned long long)(unsigned int)(c1 - c0) | ((unsigned long long)__float_as_uint(a.x) << 32);
            ++n;
        }
    }
    count[sm] = n; resets[sm] = nres; updates[sm] = upd;
    if (w == 12345.678f) X[sm] = w;
}
