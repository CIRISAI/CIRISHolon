// ARRAY-DRIVE-1 (conformance/omega/ARRAY_DRIVE1_STAKE.md): the placed, free-running array.
//
// One persistent kernel, one block per SM. Each block reads %smid, claims its SM with an
// atomic flag (the loser exits), and takes the role the host assigned to that SM:
//
//   ROLE_NONE     exit at once
//   ROLE_SENSOR   thread 0 runs the sensor loop; every other thread exits
//   ROLE_INJECTOR a fraction `occ` of the block's warps run the confined square wave
//   ROLE_SOURCE   the source step on [pulse_on, pulse_off); thread 0 runs the sensor loop
//                 outside it (stake section 4, item 4)
//
// The sensor loop: read %globaltimer and clock64, run a fixed dependent work unit, read both
// again, and write (t_a, t_b - t_a, clock64 difference) to this SM's ring in MAPPED HOST
// memory, then publish the write count after a system fence. No host timing enters a read.
//
// The injector's off phase sleeps with __nanosleep (a spin on %globaltimer is itself load).

#define ROLE_NONE 0
#define ROLE_SENSOR 1
#define ROLE_INJECTOR 2
#define ROLE_SOURCE 3

struct Rec {
    unsigned long long t_a;  // %globaltimer at the sample's start, ns
    unsigned int dur;        // %globaltimer difference, ns
    unsigned int clk;        // clock64 difference, cycles
};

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

__device__ __forceinline__ unsigned int nsmid() {
    unsigned int s;
    asm volatile("mov.u32 %0, %%nsmid;" : "=r"(s));
    return s;
}

// The fixed work unit: a dependent multiply-add chain (latency-bound, so its duration tracks
// the SM's clock and any contention for the SM's issue or for the shared clock and rail).
__device__ __forceinline__ float work(float x, unsigned int iters) {
#pragma unroll 4
    for (unsigned int i = 0; i < iters; ++i) {
        x = fmaf(x, 0.9999999f, 1.0e-7f);
    }
    return x;
}

// The injector's on-phase slice: every active thread runs independent chains (throughput).
__device__ __forceinline__ float burn(float x, unsigned int iters) {
    float a = x, b = x + 1.0f, c = x + 2.0f, d = x + 3.0f;
#pragma unroll 8
    for (unsigned int i = 0; i < iters; ++i) {
        a = fmaf(a, 1.0000001f, 1.0e-7f);
        b = fmaf(b, 0.9999999f, 1.0e-7f);
        c = fmaf(c, 1.0000001f, -1.0e-7f);
        d = fmaf(d, 0.9999999f, -1.0e-7f);
    }
    return a + b + c + d;
}

// Dispatch pattern (stake section 5 (i)): one wave, %smid against blockIdx, read only.
extern "C" __global__ void probe_smid(unsigned int* out, unsigned int* n_sm) {
    if (threadIdx.x == 0) {
        out[blockIdx.x] = smid();
        if (blockIdx.x == 0) n_sm[0] = nsmid();
    }
}

extern "C" __global__ void read_gtimer(unsigned long long* out) {
    if (threadIdx.x == 0 && blockIdx.x == 0) out[0] = gtimer();
}

// The globaltimer's update step, measured: the smallest positive difference between
// consecutive reads over `n` reads (stake G-SIM: resolution at most G / 10).
extern "C" __global__ void gtimer_step(unsigned long long* out, unsigned int n) {
    if (threadIdx.x != 0 || blockIdx.x != 0) return;
    unsigned long long prev = gtimer(), best = ~0ull;
    for (unsigned int i = 0; i < n; ++i) {
        unsigned long long t = gtimer();
        if (t != prev) {
            unsigned long long d = t - prev;
            if (d < best) best = d;
            prev = t;
        }
    }
    out[0] = best;
}

extern "C" __global__ void __launch_bounds__(1024, 1) array_run(
    const int* role,                 // [n_sm]
    const float* occ,                // [n_sm] injector occupancy, fraction of the block's warps
    int* claim,                      // [n_sm] device memory, zeroed by the host before launch
    Rec* ring,                       // mapped host, [n_sm * ring_cap]
    volatile unsigned int* widx,     // mapped host, [n_sm] records written (monotone)
    unsigned int ring_cap,
    unsigned long long t_rec,        // record samples whose t_a >= t_rec
    unsigned long long t_end,        // every role stops here
    unsigned long long drive_period, // ns; 0 = no drive
    unsigned long long drive_t0,     // the drive's phase origin (on-phase is [t0 + k P, t0 + k P + P/2))
    unsigned long long pulse_on,     // ns; pulse_on == pulse_off = no pulse
    unsigned long long pulse_off,
    unsigned int work_iters,
    unsigned int burn_iters,
    unsigned int sensor_sleep,       // ns a sensor sleeps after each sample (0 = none; the low-duty sensor)
    unsigned long long* stamps,      // [n_sm * 2] the source's own first-on and last-off stamps
    unsigned int* inj_cycles,        // [n_sm] on-phase slices run (G-PLACE: injector cycles carry an %smid)
    unsigned int* placed,            // [n_sm] blockIdx + 1 of the block that claimed the SM
    float* sink)
{
    __shared__ int s_won;
    __shared__ int s_role;
    __shared__ float s_occ;
    const unsigned int sm = smid();
    if (threadIdx.x == 0) {
        int old = atomicCAS(&claim[sm], 0, (int)blockIdx.x + 1);
        s_won = (old == 0);
        s_role = s_won ? role[sm] : ROLE_NONE;
        s_occ = s_won ? occ[sm] : 0.0f;
        if (s_won) placed[sm] = blockIdx.x + 1;
    }
    __syncthreads();
    if (!s_won || s_role == ROLE_NONE) return;
    const int r = s_role;
    float x = (float)threadIdx.x * 1.0e-3f;

    if (r == ROLE_SENSOR) {
        if (threadIdx.x != 0) return;
        Rec* my = ring + (size_t)sm * ring_cap;
        unsigned int n = 0;
        for (;;) {
            unsigned long long ta = gtimer();
            if (ta >= t_end) break;
            long long c0 = clock64();
            x = work(x, work_iters);
            unsigned long long tb = gtimer();
            long long c1 = clock64();
            if (ta >= t_rec) {
                Rec rec;
                rec.t_a = ta;
                rec.dur = (unsigned int)(tb - ta);
                rec.clk = (unsigned int)(c1 - c0);
                my[n % ring_cap] = rec;
                __threadfence_system();
                ++n;
                widx[sm] = n;
            }
            if (sensor_sleep) __nanosleep(sensor_sleep);
        }
        sink[sm] = x;
        return;
    }

    if (r == ROLE_INJECTOR) {
        const unsigned int warps = blockDim.x / 32;
        unsigned int active = (unsigned int)(s_occ * (float)warps + 0.5f);
        if (active > warps) active = warps;
        if (threadIdx.x / 32 >= active) return;
        unsigned int cycles = 0;
        for (;;) {
            unsigned long long t = gtimer();
            if (t >= t_end) break;
            if (drive_period == 0 || t < drive_t0) {
                unsigned long long left = t_end - t;
                __nanosleep(left > 100000ull ? 100000u : (unsigned int)left);
                continue;
            }
            unsigned long long ph = (t - drive_t0) % drive_period;
            if (ph < drive_period / 2) {
                x = burn(x, burn_iters);
                ++cycles;
            } else {
                unsigned long long left = drive_period - ph;
                __nanosleep(left > 100000ull ? 100000u : (unsigned int)left);
            }
        }
        if (threadIdx.x == 0) inj_cycles[sm] = cycles;
        if (x == 12345.678f) sink[sm] = x;
        return;
    }

    // ROLE_SOURCE: all threads burn on [pulse_on, pulse_off); thread 0 senses outside it.
    {
        Rec* my = ring + (size_t)sm * ring_cap;
        unsigned int n = 0;
        unsigned long long first_on = 0, last_off = 0;
        for (;;) {
            unsigned long long t = gtimer();
            if (t >= t_end) break;
            if (pulse_on < pulse_off && t >= pulse_on && t < pulse_off) {
                if (threadIdx.x == 0 && first_on == 0) first_on = t;
                x = burn(x, burn_iters);
                if (threadIdx.x == 0) last_off = gtimer();
                continue;
            }
            if (threadIdx.x == 0) {
                unsigned long long ta = t;
                long long c0 = clock64();
                x = work(x, work_iters);
                unsigned long long tb = gtimer();
                long long c1 = clock64();
                if (ta >= t_rec) {
                    Rec rec;
                    rec.t_a = ta;
                    rec.dur = (unsigned int)(tb - ta);
                    rec.clk = (unsigned int)(c1 - c0);
                    my[n % ring_cap] = rec;
                    __threadfence_system();
                    ++n;
                    widx[sm] = n;
                }
                if (sensor_sleep) __nanosleep(sensor_sleep);
            } else {
                // Wait for the pulse without load; wake no later than its onset.
                unsigned long long until = (t < pulse_on) ? (pulse_on - t) : 100000ull;
                if (until > 100000ull) until = 100000ull;
                if (until > 0) __nanosleep((unsigned int)until);
            }
        }
        if (threadIdx.x == 0) {
            stamps[2 * sm] = first_on;
            stamps[2 * sm + 1] = last_off;
        }
        if (x == 12345.678f) sink[sm] = x;
    }
}
