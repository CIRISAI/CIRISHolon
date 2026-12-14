//! NVML, dlopen'd at run time (`libnvidia-ml.so.1`), for the reads ARRAY-DRIVE-1 makes
//! BEFORE and AFTER each trial, never during a capture (stake section 4, item 6): the SM and
//! memory clocks, the performance state, the throttle (clock-event) bits, the temperature,
//! the cumulative energy counter, `display_active`, and the per-process utilisation samples
//! that G-GPU-IDLE reads after a trial.
//!
//! cudarc has no NVML binding, so this is the minimum by hand. Every call returns the raw
//! `nvmlReturn_t` on failure, so "not supported" (3) is reported as such and never guessed.

use libloading::{Library, Symbol};
use std::ffi::c_void;

pub type Ret = i32;
pub const NVML_SUCCESS: Ret = 0;
pub const NVML_ERROR_NOT_SUPPORTED: Ret = 3;
pub const NVML_ERROR_NOT_FOUND: Ret = 6;
pub const NVML_ERROR_INSUFFICIENT_SIZE: Ret = 7;

type Dev = *mut c_void;

/// `nvmlProcessUtilizationSample_t` (nvml.h): pid, CPU timestamp in microseconds, then four
/// utilisation values.
#[repr(C)]
#[derive(Clone, Copy, Debug, Default)]
pub struct ProcUtil {
    pub pid: u32,
    pub time_stamp_us: u64,
    pub sm_util: u32,
    pub mem_util: u32,
    pub enc_util: u32,
    pub dec_util: u32,
}

pub struct Nvml {
    lib: Library,
    dev: Dev,
}

/// One snapshot of the device state, taken between trials.
#[derive(Clone, Debug, Default)]
pub struct Snapshot {
    pub sm_mhz: Option<u32>,
    pub mem_mhz: Option<u32>,
    pub pstate: Option<u32>,
    pub throttle_bits: Option<u64>,
    pub temp_c: Option<u32>,
    pub energy_mj: Option<u64>,
    pub display_active: Option<u32>,
}

impl Nvml {
    pub fn open(index: u32) -> Result<Self, String> {
        let lib = unsafe { Library::new("libnvidia-ml.so.1") }
            .map_err(|e| format!("dlopen libnvidia-ml.so.1: {e}"))?;
        unsafe {
            let init: Symbol<unsafe extern "C" fn() -> Ret> =
                lib.get(b"nvmlInit_v2\0").map_err(|e| e.to_string())?;
            let r = init();
            if r != NVML_SUCCESS {
                return Err(format!("nvmlInit_v2 returned {r}"));
            }
            let h: Symbol<unsafe extern "C" fn(u32, *mut Dev) -> Ret> =
                lib.get(b"nvmlDeviceGetHandleByIndex_v2\0").map_err(|e| e.to_string())?;
            let mut dev: Dev = std::ptr::null_mut();
            let r = h(index, &mut dev);
            if r != NVML_SUCCESS {
                return Err(format!("nvmlDeviceGetHandleByIndex_v2 returned {r}"));
            }
            Ok(Nvml { lib, dev })
        }
    }

    fn u32_call(&self, name: &[u8]) -> Result<u32, Ret> {
        unsafe {
            let f: Symbol<unsafe extern "C" fn(Dev, *mut u32) -> Ret> =
                self.lib.get(name).map_err(|_| -1)?;
            let mut v = 0u32;
            let r = f(self.dev, &mut v);
            if r == NVML_SUCCESS { Ok(v) } else { Err(r) }
        }
    }

    fn u64_call(&self, name: &[u8]) -> Result<u64, Ret> {
        unsafe {
            let f: Symbol<unsafe extern "C" fn(Dev, *mut u64) -> Ret> =
                self.lib.get(name).map_err(|_| -1)?;
            let mut v = 0u64;
            let r = f(self.dev, &mut v);
            if r == NVML_SUCCESS { Ok(v) } else { Err(r) }
        }
    }

    fn typed_u32(&self, name: &[u8], ty: i32) -> Result<u32, Ret> {
        unsafe {
            let f: Symbol<unsafe extern "C" fn(Dev, i32, *mut u32) -> Ret> =
                self.lib.get(name).map_err(|_| -1)?;
            let mut v = 0u32;
            let r = f(self.dev, ty, &mut v);
            if r == NVML_SUCCESS { Ok(v) } else { Err(r) }
        }
    }

    pub fn sm_clock(&self) -> Result<u32, Ret> { self.typed_u32(b"nvmlDeviceGetClockInfo\0", 1) }
    pub fn mem_clock(&self) -> Result<u32, Ret> { self.typed_u32(b"nvmlDeviceGetClockInfo\0", 2) }
    pub fn temperature(&self) -> Result<u32, Ret> { self.typed_u32(b"nvmlDeviceGetTemperature\0", 0) }
    pub fn pstate(&self) -> Result<u32, Ret> { self.u32_call(b"nvmlDeviceGetPerformanceState\0") }
    pub fn display_active(&self) -> Result<u32, Ret> { self.u32_call(b"nvmlDeviceGetDisplayActive\0") }
    /// Millijoules since the driver was last loaded.
    pub fn energy_mj(&self) -> Result<u64, Ret> { self.u64_call(b"nvmlDeviceGetTotalEnergyConsumption\0") }
    pub fn throttle_bits(&self) -> Result<u64, Ret> {
        self.u64_call(b"nvmlDeviceGetCurrentClocksThrottleReasons\0")
    }

    /// Per-process utilisation samples newer than `since_us` (CPU microseconds).
    pub fn process_utilization(&self, since_us: u64) -> Result<Vec<ProcUtil>, Ret> {
        unsafe {
            let f: Symbol<unsafe extern "C" fn(Dev, *mut ProcUtil, *mut u32, u64) -> Ret> =
                self.lib.get(b"nvmlDeviceGetProcessUtilization\0").map_err(|_| -1)?;
            let mut n = 0u32;
            let r = f(self.dev, std::ptr::null_mut(), &mut n, since_us);
            if r == NVML_ERROR_NOT_FOUND || (r == NVML_SUCCESS && n == 0) {
                return Ok(Vec::new());
            }
            if r != NVML_SUCCESS && r != NVML_ERROR_INSUFFICIENT_SIZE {
                return Err(r);
            }
            let mut buf = vec![ProcUtil::default(); (n as usize).max(1) + 8];
            let mut m = buf.len() as u32;
            let r = f(self.dev, buf.as_mut_ptr(), &mut m, since_us);
            if r == NVML_ERROR_NOT_FOUND {
                return Ok(Vec::new());
            }
            if r != NVML_SUCCESS {
                return Err(r);
            }
            buf.truncate(m as usize);
            Ok(buf)
        }
    }

    pub fn snapshot(&self) -> Snapshot {
        Snapshot {
            sm_mhz: self.sm_clock().ok(),
            mem_mhz: self.mem_clock().ok(),
            pstate: self.pstate().ok(),
            throttle_bits: self.throttle_bits().ok(),
            temp_c: self.temperature().ok(),
            energy_mj: self.energy_mj().ok(),
            display_active: self.display_active().ok(),
        }
    }
}

impl Snapshot {
    pub fn to_json(&self) -> serde_json::Value {
        serde_json::json!({
            "sm_mhz": self.sm_mhz, "mem_mhz": self.mem_mhz, "pstate": self.pstate,
            "throttle_bits": self.throttle_bits, "temp_c": self.temp_c,
            "energy_mj": self.energy_mj, "display_active": self.display_active,
        })
    }
}
