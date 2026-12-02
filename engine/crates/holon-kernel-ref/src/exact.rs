//! The exact-integer arm (SPEC section 8): the Hadamard coin on i32 amplitudes.
//! Cell layout per cell: [r_re, r_im, l_re, l_im].

pub const XWIDTH: usize = 121;
pub const XHALF: usize = 60;

pub struct Exact {
    pub cells: [[i32; 4]; 121],
    pub t: u32,
}

impl Exact {
    pub fn new() -> Self {
        let mut cells = [[0i32; 4]; XWIDTH];
        cells[XHALF] = [1, 0, 0, 1];
        Exact { cells, t: 0 }
    }

    pub fn step(&mut self) {
        if self.t >= 60 {
            return;
        }
        // read, from the old values
        for c in self.cells.iter_mut() {
            let [rr, ri, lr, li] = *c;
            *c = [
                rr.wrapping_add(lr),
                ri.wrapping_add(li),
                rr.wrapping_sub(lr),
                ri.wrapping_sub(li),
            ];
        }
        // travel: nothing wraps, leavers are dropped
        let mut s = [[0i32; 4]; XWIDTH];
        for i in 0..XWIDTH {
            if i + 1 < XWIDTH {
                s[i + 1][0] = self.cells[i][0];
                s[i + 1][1] = self.cells[i][1];
            }
            if i > 0 {
                s[i - 1][2] = self.cells[i][2];
                s[i - 1][3] = self.cells[i][3];
            }
        }
        self.cells = s;
        self.t += 1;
    }

    pub fn norm(&self) -> i64 {
        let mut s: i64 = 0;
        for c in self.cells.iter() {
            for &v in c.iter() {
                s = s.wrapping_add((v as i64) * (v as i64));
            }
        }
        s
    }
}

impl Default for Exact {
    fn default() -> Self {
        Self::new()
    }
}
