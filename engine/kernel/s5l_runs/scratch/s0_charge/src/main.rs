// The dipole-exact hydrogen charge of the water monomer at the pin, by the engine's own routine, with its bits and
// the two prints the record holds of it (13 figures in ct2/wall_ct2.json and ct3/wall_ct3.json).
use holon_render::field::{water_charge_at_pin, WATER_PIN_R_BOHR, WATER_PIN_THETA_RAD};
use holon_render::waterbox::BOHR_ANGSTROM;

fn main() {
    let q = water_charge_at_pin();
    println!("q_h bits 0x{:016x} value {:e} 13fig {:.12e} 16fig {:.15e}", q.to_bits(), q, q, q);
    let qo = -2.0 * q;
    println!("q_o bits 0x{:016x} value {:e}", qo.to_bits(), qo);
    println!(
        "pin r 0x{:016x} {:e} bohr  theta 0x{:016x} {:e} rad  bohr 0x{:016x} {:e} angstrom",
        WATER_PIN_R_BOHR.to_bits(), WATER_PIN_R_BOHR, WATER_PIN_THETA_RAD.to_bits(), WATER_PIN_THETA_RAD,
        BOHR_ANGSTROM.to_bits(), BOHR_ANGSTROM
    );
}
