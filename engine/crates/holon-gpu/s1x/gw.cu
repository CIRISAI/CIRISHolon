// SPEC_GOLDWORM section 10: lane GW on the device (H-G). Hand-written: only the loops over jobs and bytes, the slot set-up that
// gw_core would write, the copies of LOGITS and STATES after each step, the launches and the guard probes. Every leaf is translated
// from kernel.wasm by translate.mjs --gw into gw_leaves.cuh (roots gw_step, gw_reset, gw_code, gw_hash, gw_read, gw_exp, gw_tanh,
// gw_gelu, gw_dot, gw_t, osum_dot_f32, trace_term_f32). One thread per job; every sum stays in one thread in its bound order.
// The core is uploaded once (tb, const float *, shared); len comes from the launch, never from the slot.
//
// usage:
//   gw seq   <core.f32> <q> <atoms> <jobs.bin> <out.bin> <block> <grid|0> <launches> [repeat] [chunk] [cool_C]
//            every job has its own slot; the bytes run in chunks of `chunk` steps (default 256), each chunk a launch per split,
//            and between chunks the host waits for the card to reach cool_C (default 72) or below: the card is cooled with the
//            CPU and runs hot, and a slot keeps the job's whole state between chunks, so no bit depends on the chunking
//   gw calls <core.f32> <q> <atoms> <in.bin> <out.bin> <block> <grid|0> <launches> [repeat]   (fn 1 to 5, 8-word records)
//   gw probe <core.f32> <q> <atoms> <in.bin> <out.bin> <block> <grid|0> <launches> [repeat]   (fn 6, 7, 1544-word records)
//   gw guard <core.f32> <q> <atoms> <out.txt>
// jobs.bin: int64 n, then per job: u32 nbytes, u32 reset_at (0xFFFFFFFF none), u32 want_states, u32 pad, 256 bytes.
// seq out: per repeat, per job: u32 flag, u32 refused_at (0xFFFFFFFF none), u32 why, u32 steps, then 256 x 256 f32 logits, then,
//   where any job of the file wants states, 256 x 13 x 192 f32 states per job (written for the jobs that want them); unwritten
//   steps are zero.
// calls/probe in.bin: int64 n, then per record (8 words for calls, 1544 for probe) u32: fn, a0, a1, a2, a3, x (f32 bits), e (f32
//   bits), n, then (probe) PA[768] from word 8, PB[768] from word 776. fn: 1 gw_code(a0, a1, a2), 2 gw_hash(a0..a3), 3 gw_exp(x),
//   4 gw_tanh(x), 5 gw_gelu(x), 6 gw_read(n, e), 7 gw_dot(n). The core is declared in every slot first.
// calls/probe out: per record (72 words for calls, 1544 for probe) u32: flag, ret_lo, ret_hi, why, refused (refusals changed),
//   r (f32 bits), pad x 2, then 64 f32 (the code's q entries) or 768 f32 (gw_read's out), then (probe) 768 f32 (across) from 776.
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <stdint.h>
#include <vector>
#include <ctime>
#include <cuda_runtime.h>
#include <math_constants.h>
#include "gw_leaves.cuh"

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "CUDA %s at %s:%d\n", cudaGetErrorString(e_), __FILE__, __LINE__); exit(3); } } while (0)

static const uint32_t HEADGW = GW_HEADGW;           // from the translated kernel (build.sh passes -DGW_HEADGW)
static const size_t   SLOT = 0x250000;              // the slot: header to the end of VC, CORE excluded
static const uint32_t CORE = GW_HEADGW + 0x250000u;
static const int      JOBW = 4 + 64;                // job record: 4 u32 + 256 bytes
static const size_t   OUTL = 256 * 256;             // logits per job
static const size_t   OUTS = 256 * 13 * 192;        // states per job
static const int      PREC = 1544;                  // probe record, u32 words (in and out)
static const int      CIN = 8, COUT = 72;           // calls record, u32 words in and out

static int nfloats(int q, int atoms) { return 98688 + 6 * (148224 + 4 * q * 192 + 2 * atoms * q); }

// what gw_core writes on success, into the thread's slot: core_ok, q, atoms, nfloats, OFFS, ONES (section 10, "The launch")
__device__ void gw_declare(uint8_t *sl, uint32_t q, uint32_t atoms, uint32_t nf) {
  uint32_t *h = (uint32_t *)sl;
  h[0] = 1u; h[1] = q; h[2] = atoms; h[3] = 0u; h[4] = 0u; h[5] = 0u; h[6] = nf; h[7] = 0u;
  uint32_t o = CORE;
  for (uint32_t k = 0; k < 76u; k++) {
    ((uint32_t *)(sl + 0x100))[k] = o;
    uint32_t len;
    if (k < 4u) len = k < 2u ? 49152u : 192u;
    else {
      uint32_t i = (k - 4u) % 12u;
      len = i == 2u ? 110592u : i == 3u ? 36864u : (i >= 6u && i <= 9u) ? q * 192u : i >= 10u ? atoms * q : 192u;
    }
    o += 4u * len;
  }
  for (int i = 0; i < 192; i++) ((float *)(sl + 0xA800))[i] = 1.0f;
}

__global__ void __launch_bounds__(256) gw_seq_launch(long long lo, long long m, uint8_t *slots, const float *tb, uint32_t len,
    uint32_t q, uint32_t atoms, const uint32_t *jobs, uint32_t *out, size_t outw, uint32_t s0, uint32_t s1) {
  long long tid = (long long)blockIdx.x * blockDim.x + threadIdx.x;
  long long stride = (long long)gridDim.x * blockDim.x;
  if (tid >= m) return;
  for (long long t = tid; t < m; t += stride) {
    long long idx = lo + t;
    uint8_t *sl = slots + (size_t)idx * SLOT;
    const uint32_t *jb = jobs + (size_t)JOBW * idx;
    const uint8_t *bytes = (const uint8_t *)(jb + 4);
    uint32_t nb = jb[0], reset_at = jb[1], ws = jb[2];
    uint32_t *o = out + outw * idx;
    float *lg = (float *)(o + 4);
    float *stt = (float *)(o + 4 + OUTL);
    uint32_t fl, refused, why, steps;
    if (s0 == 0u) {
      fl = 0u; refused = 0xFFFFFFFFu; why = 0u; steps = 0u;
      if (q < 1u || q > 64u || atoms < 1u || atoms > 192u || len != (uint32_t)(98688 + 6 * (148224 + 4 * q * 192 + 2 * atoms * q))) fl = 2u;
      if (fl == 0u) {
        gw_declare(sl, q, atoms, len);
        SX_EXPORT_gw_reset(fl, sl, tb, len);
      }
    } else {
      fl = o[0]; refused = o[1]; why = o[2]; steps = o[3];
    }
    for (uint32_t s = s0; fl == 0u && refused == 0xFFFFFFFFu && s < nb && s < s1; s++) {
      if (s == reset_at) { SX_EXPORT_gw_reset(fl, sl, tb, len); if (fl) break; }
      uint32_t lp = SX_EXPORT_gw_step(fl, sl, tb, len, (uint32_t)bytes[s]);
      if (fl) { refused = s; break; }
      if (lp == 0u) { refused = s; why = ((uint32_t *)sl)[7]; break; }
      const float *L = (const float *)(sl + (lp - HEADGW));
      for (int i = 0; i < 256; i++) lg[(size_t)s * 256 + i] = L[i];
      if (ws) {
        const float *S = (const float *)(sl + 0x6000);
        for (int i = 0; i < 13 * 192; i++) stt[(size_t)s * 13 * 192 + i] = S[i];
      }
      steps++;
    }
    o[0] = fl; o[1] = refused; o[2] = why; o[3] = steps;
  }
}

__global__ void __launch_bounds__(256) gw_calls_launch(long long lo, long long m, uint8_t *slots, const float *tb, uint32_t len,
    uint32_t q, uint32_t atoms, const uint32_t *in, uint32_t *out, int inw, int outw) {
  long long tid = (long long)blockIdx.x * blockDim.x + threadIdx.x;
  long long stride = (long long)gridDim.x * blockDim.x;
  if (tid >= m) return;
  uint8_t *sl = slots + (size_t)tid * SLOT;
  uint32_t fl0 = 0u;
  gw_declare(sl, q, atoms, len);
  SX_EXPORT_gw_reset(fl0, sl, tb, len);
  for (long long t = tid; t < m; t += stride) {
    long long idx = lo + t;
    const uint32_t *r = in + (size_t)inw * idx;
    uint32_t *o = out + (size_t)outw * idx;
    for (int i = 0; i < outw; i++) o[i] = 0u;
    uint32_t fl = fl0;
    uint32_t *h = (uint32_t *)sl;
    uint32_t before = h[5];
    uint32_t fn = r[0];
    uint64_t ret = 0;
    float rv = 0.0f;
    float *PA = (float *)(sl + 0x4000), *PB = (float *)(sl + 0x4C00);
    if ((fn == 6u || fn == 7u) && inw == PREC) { for (int i = 0; i < 768; i++) { PA[i] = __int_as_float((int)r[8 + i]); PB[i] = __int_as_float((int)r[776 + i]); } }
    float x = __int_as_float((int)r[5]), e = __int_as_float((int)r[6]);
    switch (fn) {
      case 1u: ret = SX_EXPORT_gw_code(fl, sl, tb, len, r[1], r[2], r[3]); break;
      case 2u: ret = SX_EXPORT_gw_hash(fl, sl, tb, len, r[1], r[2], r[3], r[4]); break;
      case 3u: rv = SX_EXPORT_gw_exp(fl, sl, tb, len, x); break;
      case 4u: rv = SX_EXPORT_gw_tanh(fl, sl, tb, len, x); break;
      case 5u: rv = SX_EXPORT_gw_gelu(fl, sl, tb, len, x); break;
      case 6u: if (inw == PREC) ret = SX_EXPORT_gw_read(fl, sl, tb, len, r[7], e); else fl = 4u; break;
      case 7u: if (inw == PREC) rv = SX_EXPORT_gw_dot(fl, sl, tb, len, r[7]); else fl = 4u; break;
      default: fl = 4u;
    }
    o[0] = fl; o[1] = (uint32_t)ret; o[2] = (uint32_t)(ret >> 32); o[3] = h[7]; o[4] = h[5] != before ? 1u : 0u;
    o[5] = (uint32_t)__float_as_int(rv);
    if (fl == 0u && fn == 1u && ret != 0u) { const float *c = (const float *)(sl + (ret - HEADGW)); for (uint32_t i = 0; i < q; i++) ((float *)o)[8 + i] = c[i]; }
    if (fl == 0u && fn == 6u && ret != 0u && outw == PREC) {
      const float *a = (const float *)(sl + (ret - HEADGW));
      for (uint32_t i = 0; i < r[7]; i++) { ((float *)o)[8 + i] = a[i]; ((float *)o)[776 + i] = a[768 + i]; }
    }
  }
}

// The guard lines of GW6: each probe calls a translated leaf with an address the slot or the core row must refuse, and a control
// that must not. Writes one line per probe: name, flag.
__global__ void gw_guard_launch(uint8_t *sl, const float *tb, uint32_t len, uint32_t *flags) {
  if (blockIdx.x != 0 || threadIdx.x != 0) return;
  const uint32_t PA = HEADGW + 0x4000u;
  uint32_t fl;
  // 0: control, a store at the last slot word (e = 0x24FFFC) and a table read at d = 4 len - 4: no flag
  fl = 0u; sx_trace_term_f32(fl, sl, tb, len, 0ull, CORE + 4u * len - 4u, 1u, 1u, HEADGW + 0x24FFFCu, 1u); flags[0] = fl;
  // 1: a store into CORE (e = 0x260000)
  fl = 0u; sx_trace_term_f32(fl, sl, tb, len, 0ull, CORE, 1u, 1u, CORE + 0x10000u, 1u); flags[1] = fl;
  // 2: an i32.load at a core address: gw_t(i) reads HEADGW + 0x100 + 4 i = CORE
  fl = 0u; (void)sx_gw_t(fl, sl, tb, len, (0x250000u - 0x100u) / 4u); flags[2] = fl;
  // 3: an f32.load at d = 4 len
  fl = 0u; (void)sx_osum_dot_f32(fl, sl, tb, len, CORE + 4u * len, 1u, PA, 1u, 1u); flags[3] = fl;
  // 4: a misaligned core address (d = 2)
  fl = 0u; (void)sx_osum_dot_f32(fl, sl, tb, len, CORE + 2u, 1u, PA, 1u, 1u); flags[4] = fl;
  // 5: a store at e = 0x250000 exactly
  fl = 0u; sx_trace_term_f32(fl, sl, tb, len, 0ull, CORE, 1u, 1u, HEADGW + 0x250000u, 1u); flags[5] = fl;
  // 6: control, a table read at d = 0 and a slot read at e = 0x24FFFC: no flag
  fl = 0u; (void)sx_osum_dot_f32(fl, sl, tb, len, CORE, 1u, HEADGW + 0x24FFFCu, 1u, 1u); flags[6] = fl;
}

static std::vector<float> read_core(const char *p) {
  FILE *f = fopen(p, "rb"); if (!f) { fprintf(stderr, "no core %s\n", p); exit(2); }
  fseek(f, 0, SEEK_END); long n = ftell(f); fseek(f, 0, SEEK_SET);
  std::vector<float> c(n / 4);
  if (fread(c.data(), 4, c.size(), f) != c.size()) exit(2);
  fclose(f);
  return c;
}

// wait (no device work) until the card is at or below c degrees, read with nvidia-smi
static void cool_to(int c) {
  for (int i = 0; i < 240; i++) {
    FILE *p = popen("nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader", "r");
    int t = 999; if (p) { if (fscanf(p, "%d", &t) != 1) t = 999; pclose(p); }
    if (t <= c) return;
    struct timespec ts = {2, 0}; nanosleep(&ts, nullptr);
  }
}

static long long cap_grid(long long m, int block, long long grid) {
  long long g = grid == 0 ? (m + block - 1) / block : grid;
  return g < 1 ? 1 : g;
}

static int run(int argc, char **argv, int mode) {  // 0 seq, 1 calls, 2 probe
  bool calls = mode != 0;
  if (argc < 10) return 2;
  std::vector<float> core = read_core(argv[2]);
  uint32_t q = (uint32_t)atoi(argv[3]), atoms = (uint32_t)atoi(argv[4]);
  if ((int)core.size() != nfloats((int)q, (int)atoms)) { fprintf(stderr, "core length %zu, layout %d\n", core.size(), nfloats((int)q, (int)atoms)); return 2; }
  FILE *fi = fopen(argv[5], "rb"); if (!fi) return 2;
  long long n = 0; if (fread(&n, 8, 1, fi) != 1 || n < 1) return 2;
  size_t inw = mode == 0 ? (size_t)JOBW : mode == 1 ? (size_t)CIN : (size_t)PREC;
  std::vector<uint32_t> hin(inw * n);
  if (fread(hin.data(), 4, hin.size(), fi) != hin.size()) return 2;
  fclose(fi);
  int block = atoi(argv[7]); long long grid = atoll(argv[8]); int launches = atoi(argv[9]);
  int repeat = argc > 10 ? atoi(argv[10]) : 1;
  int chunk = argc > 11 ? atoi(argv[11]) : 256;
  int cool = argc > 12 ? atoi(argv[12]) : 72;
  if (block < 1 || block > 256 || launches < 1 || repeat < 1 || chunk < 1) return 2;
  if (calls) chunk = 256;
  bool any_ws = false;
  if (!calls) for (long long j = 0; j < n; j++) if (hin[(size_t)JOBW * j + 2]) any_ws = true;
  size_t outw = mode == 0 ? 4 + OUTL + (any_ws ? OUTS : 0) : mode == 1 ? (size_t)COUT : (size_t)PREC;
  long long n_slots = calls ? 1 : n;
  for (int L = 0; calls && L < launches; L++) {
    long long lo = n * L / launches, hi = n * (L + 1) / launches, m = hi - lo;
    if (m <= 0) continue;
    long long g = cap_grid(m, block, grid); long long used = g * block < m ? g * block : m;
    if (used > n_slots) n_slots = used;
  }
  float *dtb; uint32_t *din, *dout; uint8_t *dslots;
  size_t cb = core.size() * 4;
  CK(cudaMalloc(&dtb, cb)); CK(cudaMemcpy(dtb, core.data(), cb, cudaMemcpyHostToDevice));
  CK(cudaMalloc(&din, 4 * hin.size())); CK(cudaMemcpy(din, hin.data(), 4 * hin.size(), cudaMemcpyHostToDevice));
  CK(cudaMalloc(&dout, 4 * outw * n));
  CK(cudaMalloc(&dslots, (size_t)n_slots * SLOT));
  std::vector<uint32_t> hout(outw * n);
  std::vector<float> back(core.size());
  FILE *fo = fopen(argv[6], "wb"); if (!fo) return 2;
  int core_bad = 0;
  for (int rp = 0; rp < repeat; rp++) {
    CK(cudaMemset(dout, 0, 4 * outw * n));
    CK(cudaMemset(dslots, 0xA5, (size_t)n_slots * SLOT));
    for (int s0 = 0; s0 < 256; s0 += chunk) {
      if (s0 > 0 || rp > 0) cool_to(cool);
      for (int L = 0; L < launches; L++) {
        long long lo = n * L / launches, hi = n * (L + 1) / launches, m = hi - lo;
        if (m <= 0) continue;
        long long g = cap_grid(m, block, grid);
        if (calls) gw_calls_launch<<<(unsigned)g, block>>>(lo, m, dslots, dtb, (uint32_t)core.size(), q, atoms, din, dout, (int)inw, (int)outw);
        else gw_seq_launch<<<(unsigned)g, block>>>(lo, m, dslots, dtb, (uint32_t)core.size(), q, atoms, din, dout, outw, (uint32_t)s0, (uint32_t)(s0 + chunk));
        CK(cudaGetLastError());
        CK(cudaDeviceSynchronize());
        CK(cudaMemcpy(back.data(), dtb, cb, cudaMemcpyDeviceToHost));
        if (memcmp(back.data(), core.data(), cb) != 0) core_bad++;
      }
      { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t);
        fprintf(stderr, "progress: pass %d, steps %d to %d done at %.1f s\n", rp + 1, s0, s0 + chunk, t.tv_sec + 1e-9 * t.tv_nsec); }
      if (calls) break;
    }
    CK(cudaMemcpy(hout.data(), dout, 4 * outw * n, cudaMemcpyDeviceToHost));
    fwrite(hout.data(), 4, hout.size(), fo);
  }
  fclose(fo);
  printf("core_readback_differs_after_launches=%d\n", core_bad);
  cudaFree(dtb); cudaFree(din); cudaFree(dout); cudaFree(dslots);
  return core_bad ? 1 : 0;
}

static int guard(int argc, char **argv) {
  if (argc < 6) return 2;
  std::vector<float> core = read_core(argv[2]);
  uint32_t q = (uint32_t)atoi(argv[3]), atoms = (uint32_t)atoi(argv[4]);
  if ((int)core.size() != nfloats((int)q, (int)atoms)) return 2;
  float *dtb; uint8_t *dsl; uint32_t *dfl;
  CK(cudaMalloc(&dtb, core.size() * 4)); CK(cudaMemcpy(dtb, core.data(), core.size() * 4, cudaMemcpyHostToDevice));
  CK(cudaMalloc(&dsl, SLOT)); CK(cudaMemset(dsl, 0, SLOT));
  CK(cudaMalloc(&dfl, 7 * 4)); CK(cudaMemset(dfl, 0xFF, 7 * 4));
  gw_guard_launch<<<1, 1>>>(dsl, dtb, (uint32_t)core.size(), dfl);
  CK(cudaGetLastError()); CK(cudaDeviceSynchronize());
  uint32_t f[7]; CK(cudaMemcpy(f, dfl, sizeof f, cudaMemcpyDeviceToHost));
  const char *names[7] = {"control: store at e = 0x24FFFC, table read at d = 4 len - 4", "a store into CORE", "an i32.load at a core address",
                          "an f32.load at d = 4 len", "a misaligned core address", "a store at e = 0x250000",
                          "control: table read at d = 0, slot read at e = 0x24FFFC"};
  FILE *fo = fopen(argv[5], "w"); if (!fo) return 2;
  for (int i = 0; i < 7; i++) fprintf(fo, "%d\t%u\t%s\n", i, f[i], names[i]);
  fclose(fo);
  cudaFree(dtb); cudaFree(dsl); cudaFree(dfl);
  return 0;
}

int main(int argc, char **argv) {
  if (argc < 2) { fprintf(stderr, "usage: gw seq|calls|probe|guard ...\n"); return 2; }
  if (!strcmp(argv[1], "seq")) return run(argc, argv, 0);
  if (!strcmp(argv[1], "calls")) return run(argc, argv, 1);
  if (!strcmp(argv[1], "probe")) return run(argc, argv, 2);
  if (!strcmp(argv[1], "guard")) return guard(argc, argv);
  fprintf(stderr, "gw: unknown mode %s\n", argv[1]);
  return 2;
}
