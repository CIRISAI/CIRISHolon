//! The device side of ARRAY-DRIVE-1: placement by `%smid`, the free-running sensors writing to
//! mapped host rings, the confined injectors, the source step with its own stamps (stake
//! section 4). One `run_trial` is one trial: pre-settle (drive running, nothing recorded),
//! then the capture, with the pulse at its seeded time.

use cudarc::driver::sys;
use cudarc::driver::{CudaContext, CudaFunction, CudaModule, CudaStream, LaunchConfig, PushKernelArg};
use cudarc::nvrtc::Ptx;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;

const PTX: &str = include_str!("../../kernels/array_drive.ptx");

pub const ROLE_NONE: i32 = 0;
pub const ROLE_SENSOR: i32 = 1;
pub const ROLE_INJECTOR: i32 = 2;
pub const ROLE_SOURCE: i32 = 3;

/// One sensor sample as the kernel writes it (16 bytes, `struct Rec` in the kernel).
#[repr(C)]
#[derive(Clone, Copy, Debug, Default)]
pub struct Rec {
    pub t_a: u64,
    pub dur: u32,
    pub clk: u32,
}

pub const BLOCK_THREADS: u32 = 1024;

pub struct Instrument {
    pub ctx: Arc<CudaContext>,
    pub stream: Arc<CudaStream>,
    #[allow(dead_code)]
    module: Arc<CudaModule>,
    f_probe: CudaFunction,
    f_gtimer: CudaFunction,
    f_step: CudaFunction,
    f_run: CudaFunction,
    /// `CU_DEVICE_ATTRIBUTE_MULTIPROCESSOR_COUNT`.
    pub n_sm: usize,
    /// `%nsmid`, read by the probe: the size of the `%smid` space (may exceed `n_sm`).
    pub n_smid: usize,
}

#[derive(Clone, Debug)]
pub struct TrialPlan {
    /// Per `%smid`: role and injector occupancy.
    pub roles: Vec<i32>,
    pub occ: Vec<f32>,
    pub presettle_ns: u64,
    pub capture_ns: u64,
    /// Drive period in ns (0 = no drive) and its phase origin relative to the launch reference.
    pub drive_period_ns: u64,
    /// Pulse onset relative to the capture start, and its length (None = no pulse).
    pub pulse: Option<(u64, u64)>,
    pub work_iters: u32,
    pub burn_iters: u32,
    /// ns a sensor sleeps after each sample (0 = none).
    pub sensor_sleep_ns: u32,
    /// The host's drain order over `%smid` for this trial.
    pub drain_order: Vec<usize>,
    pub ring_cap: u32,
}

#[derive(Clone, Debug)]
pub struct TrialRaw {
    /// %globaltimer at the capture start (`t_rec`) and end.
    pub t_rec: u64,
    pub t_end: u64,
    pub drive_t0: u64,
    pub pulse_on_planned: Option<u64>,
    /// The records, binned on the common grid as they were drained.
    pub acc: super::grid::GridAcc,
    /// Per `%smid`: records lost to ring overflow (written but overwritten before drained).
    pub lost: Vec<u64>,
    /// Per `%smid`: the source's own first-on and last-off stamps (0 if not a source).
    pub stamps: Vec<(u64, u64)>,
    pub inj_cycles: Vec<u32>,
    /// Per `%smid`: blockIdx + 1 of the claiming block, 0 if no block claimed the SM.
    pub placed: Vec<u32>,
    /// Per `%smid`: its position in this trial's drain order.
    pub drain_pos: Vec<usize>,
    /// Wall-clock (CPU, microseconds since the epoch) at launch and after the kernel ended.
    pub cpu_us_start: u64,
    pub cpu_us_end: u64,
}

pub fn cpu_us_now() -> u64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_micros() as u64)
        .unwrap_or(0)
}

/// A mapped, pinned host allocation and its device address.
struct Mapped {
    host: *mut u8,
    dev: u64,
    bytes: usize,
}

impl Mapped {
    fn new(bytes: usize) -> Result<Self, String> {
        unsafe {
            let flags = sys::CU_MEMHOSTALLOC_DEVICEMAP | sys::CU_MEMHOSTALLOC_PORTABLE;
            let host = cudarc::driver::result::malloc_host(bytes, flags)
                .map_err(|e| format!("cuMemHostAlloc: {e:?}"))? as *mut u8;
            std::ptr::write_bytes(host, 0, bytes);
            let mut dev: sys::CUdeviceptr = 0;
            let r = sys::cuMemHostGetDevicePointer_v2(&mut dev, host as *mut _, 0);
            if r != sys::CUresult::CUDA_SUCCESS {
                return Err(format!("cuMemHostGetDevicePointer_v2: {r:?}"));
            }
            Ok(Mapped { host, dev: dev as u64, bytes })
        }
    }
}

impl Drop for Mapped {
    fn drop(&mut self) {
        unsafe {
            let _ = cudarc::driver::result::free_host(self.host as *mut _);
        }
        let _ = self.bytes;
    }
}

struct SendPtr(*const u8);
unsafe impl Send for SendPtr {}

impl Instrument {
    pub fn new(ordinal: usize) -> Result<Self, String> {
        let ctx = CudaContext::new(ordinal).map_err(|e| format!("{e:?}"))?;
        let stream = ctx.default_stream();
        let module = ctx.load_module(Ptx::from_src(PTX)).map_err(|e| format!("{e:?}"))?;
        let f = |n: &str| module.load_function(n).map_err(|e| format!("{n}: {e:?}"));
        let f_probe = f("probe_smid")?;
        let f_gtimer = f("read_gtimer")?;
        let f_step = f("gtimer_step")?;
        let f_run = f("array_run")?;
        let n_sm = ctx
            .attribute(sys::CUdevice_attribute::CU_DEVICE_ATTRIBUTE_MULTIPROCESSOR_COUNT)
            .map_err(|e| format!("{e:?}"))? as usize;
        let mut ins = Instrument {
            ctx,
            stream,
            module,
            f_probe,
            f_gtimer,
            f_step,
            f_run,
            n_sm,
            n_smid: n_sm,
        };
        let (_, nsmid) = ins.probe_dispatch()?;
        ins.n_smid = (nsmid as usize).max(n_sm);
        Ok(ins)
    }

    /// Stake section 5 (i): one wave of `n_sm` blocks of 1024 threads (one block fits per SM),
    /// `%smid` against `blockIdx`. Returns the map and `%nsmid`.
    pub fn probe_dispatch(&self) -> Result<(Vec<u32>, u32), String> {
        let n = self.n_sm;
        let mut out = self.stream.alloc_zeros::<u32>(n).map_err(|e| format!("{e:?}"))?;
        let mut ns = self.stream.alloc_zeros::<u32>(1).map_err(|e| format!("{e:?}"))?;
        let mut b = self.stream.launch_builder(&self.f_probe);
        b.arg(&mut out).arg(&mut ns);
        unsafe {
            b.launch(LaunchConfig { grid_dim: (n as u32, 1, 1), block_dim: (BLOCK_THREADS, 1, 1), shared_mem_bytes: 0 })
        }
        .map_err(|e| format!("{e:?}"))?;
        let map = self.stream.memcpy_dtov(&out).map_err(|e| format!("{e:?}"))?;
        let nsv = self.stream.memcpy_dtov(&ns).map_err(|e| format!("{e:?}"))?;
        Ok((map, nsv[0]))
    }

    pub fn gtimer_now(&self) -> Result<u64, String> {
        let mut out = self.stream.alloc_zeros::<u64>(1).map_err(|e| format!("{e:?}"))?;
        let mut b = self.stream.launch_builder(&self.f_gtimer);
        b.arg(&mut out);
        unsafe { b.launch(LaunchConfig { grid_dim: (1, 1, 1), block_dim: (32, 1, 1), shared_mem_bytes: 0 }) }
            .map_err(|e| format!("{e:?}"))?;
        Ok(self.stream.memcpy_dtov(&out).map_err(|e| format!("{e:?}"))?[0])
    }

    /// The globaltimer's smallest observed update step, in ns.
    pub fn gtimer_step(&self, reads: u32) -> Result<u64, String> {
        let mut out = self.stream.alloc_zeros::<u64>(1).map_err(|e| format!("{e:?}"))?;
        let mut b = self.stream.launch_builder(&self.f_step);
        b.arg(&mut out).arg(&reads);
        unsafe { b.launch(LaunchConfig { grid_dim: (1, 1, 1), block_dim: (32, 1, 1), shared_mem_bytes: 0 }) }
            .map_err(|e| format!("{e:?}"))?;
        Ok(self.stream.memcpy_dtov(&out).map_err(|e| format!("{e:?}"))?[0])
    }

    pub fn run_trial(&self, plan: &TrialPlan) -> Result<TrialRaw, String> {
        let ns = self.n_smid;
        assert_eq!(plan.roles.len(), ns);
        assert_eq!(plan.occ.len(), ns);
        let cap = plan.ring_cap as usize;
        let ring = Mapped::new(ns * cap * std::mem::size_of::<Rec>())?;
        let widx = Mapped::new(ns * 4)?;
        let e = |x: cudarc::driver::DriverError| format!("{x:?}");
        let roles = self.stream.memcpy_stod(&plan.roles).map_err(e)?;
        let occ = self.stream.memcpy_stod(&plan.occ).map_err(e)?;
        let mut claim = self.stream.alloc_zeros::<i32>(ns).map_err(e)?;
        let mut stamps = self.stream.alloc_zeros::<u64>(2 * ns).map_err(e)?;
        let mut inj = self.stream.alloc_zeros::<u32>(ns).map_err(e)?;
        let mut placed = self.stream.alloc_zeros::<u32>(ns).map_err(e)?;
        let mut sink = self.stream.alloc_zeros::<f32>(ns).map_err(e)?;

        // The launch reference: now plus a margin for the launch itself.
        let now = self.gtimer_now()?;
        let t_launch = now + 50_000_000;
        let t_rec = t_launch + plan.presettle_ns;
        let t_end = t_rec + plan.capture_ns;
        let drive_t0 = t_launch;
        let (pulse_on, pulse_off) = match plan.pulse {
            Some((on, len)) => (t_rec + on, t_rec + on + len),
            None => (0u64, 0u64),
        };
        let ring_dev = ring.dev;
        let widx_dev = widx.dev;
        let ring_cap = plan.ring_cap;
        let drive_period = plan.drive_period_ns;
        let cpu_us_start = cpu_us_now();

        let mut b = self.stream.launch_builder(&self.f_run);
        b.arg(&roles)
            .arg(&occ)
            .arg(&mut claim)
            .arg(&ring_dev)
            .arg(&widx_dev)
            .arg(&ring_cap)
            .arg(&t_rec)
            .arg(&t_end)
            .arg(&drive_period)
            .arg(&drive_t0)
            .arg(&pulse_on)
            .arg(&pulse_off)
            .arg(&plan.work_iters)
            .arg(&plan.burn_iters)
            .arg(&plan.sensor_sleep_ns)
            .arg(&mut stamps)
            .arg(&mut inj)
            .arg(&mut placed)
            .arg(&mut sink);
        unsafe {
            b.launch(LaunchConfig {
                grid_dim: (self.n_sm as u32, 1, 1),
                block_dim: (BLOCK_THREADS, 1, 1),
                shared_mem_bytes: 0,
            })
        }
        .map_err(e)?;

        // Drain on a host thread while the kernel runs, in this trial's drain order.
        let stop = Arc::new(AtomicBool::new(false));
        let stop2 = stop.clone();
        let order = plan.drain_order.clone();
        let n_bins = (plan.capture_ns / super::grid::G_NS) as usize;
        let mut acc = super::grid::GridAcc::new(ns, n_bins, t_rec);
        let rp = SendPtr(ring.host as *const u8);
        let wp = SendPtr(widx.host as *const u8);
        let handle = std::thread::spawn(move || {
            let rp = rp;
            let wp = wp;
            let ring = rp.0 as *const Rec;
            let widx = wp.0 as *const u32;
            let mut read = vec![0u64; ns];
            let mut lost = vec![0u64; ns];
            let mut last_pass = false;
            loop {
                let stopping = stop2.load(Ordering::Acquire);
                for &sm in &order {
                    let w = unsafe { std::ptr::read_volatile(widx.add(sm)) } as u64;
                    std::sync::atomic::fence(Ordering::Acquire);
                    let mut r = read[sm];
                    if w > r + cap as u64 {
                        lost[sm] += w - cap as u64 - r;
                        r = w - cap as u64;
                    }
                    while r < w {
                        let rec = unsafe { std::ptr::read_volatile(ring.add(sm * cap + (r as usize % cap))) };
                        acc.push(sm, rec.t_a, rec.dur, rec.clk);
                        r += 1;
                    }
                    read[sm] = r;
                }
                if last_pass {
                    break;
                }
                if stopping {
                    last_pass = true;
                    continue;
                }
                std::thread::sleep(std::time::Duration::from_micros(500));
            }
            (acc, lost)
        });
        let sync = self.stream.synchronize().map_err(e);
        stop.store(true, Ordering::Release);
        let (acc, lost) = handle.join().map_err(|_| "drain thread panicked".to_string())?;
        sync?;
        let cpu_us_end = cpu_us_now();
        let st = self.stream.memcpy_dtov(&stamps).map_err(e)?;
        let inj_cycles = self.stream.memcpy_dtov(&inj).map_err(e)?;
        let placed = self.stream.memcpy_dtov(&placed).map_err(e)?;
        let mut drain_pos = vec![usize::MAX; ns];
        for (i, &sm) in plan.drain_order.iter().enumerate() {
            drain_pos[sm] = i;
        }
        Ok(TrialRaw {
            t_rec,
            t_end,
            drive_t0,
            pulse_on_planned: plan.pulse.map(|_| pulse_on),
            acc,
            lost,
            stamps: (0..ns).map(|s| (st[2 * s], st[2 * s + 1])).collect(),
            inj_cycles,
            placed,
            drain_pos,
            cpu_us_start,
            cpu_us_end,
        })
    }
}
