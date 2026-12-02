//! K8's compiled side (`engine/SCAFFOLD.md` §7): the referee `holon_kernel_ref::Kernel` behind
//! the kernel's own export names, built for `wasm32-unknown-unknown`. It exists to be measured,
//! not shipped.
use holon_kernel_ref::Kernel;

static mut K: Option<Kernel> = None;

#[allow(static_mut_refs)]
fn k() -> &'static mut Kernel {
    // one thread, one instance: the wasm module is single-threaded by construction
    unsafe { K.get_or_insert_with(|| Kernel::new(1.0)) }
}

#[no_mangle]
pub extern "C" fn init(a: f64) {
    k().init(a)
}
#[no_mangle]
pub extern "C" fn set_view(cpp: f64, w: i32) {
    k().set_view(cpp, w)
}
#[no_mangle]
pub extern "C" fn set_budget(marks: i32, work: i32) {
    k().set_budget(marks, work)
}
#[no_mangle]
pub extern "C" fn frame(n: i32) -> i32 {
    k().frame(n) as i32
}
#[no_mangle]
pub extern "C" fn t() -> i64 {
    k().t() as i64
}
#[no_mangle]
pub extern "C" fn norm() -> f64 {
    k().norm()
}
#[no_mangle]
pub extern "C" fn second_moment() -> f64 {
    k().second_moment()
}
#[no_mangle]
pub extern "C" fn reach() -> i32 {
    k().reach()
}
#[no_mangle]
pub extern "C" fn digest() -> i64 {
    k().digest() as i64
}
