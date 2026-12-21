import {hexf,bits} from './hexf.mjs';
const mt=(15.9994+1.008)+1.008; console.log('mt', mt, hexf(mt), '0x'+bits(mt).toString(16));
console.log('0.3f32 as f64', hexf(Math.fround(0.3)), Math.fround(0.3));
console.log('2^-52', hexf(2**-52));
console.log('R_MOL', 6.0+2.0*0.9572, hexf(6.0+2.0*0.9572));
const half = 52.26*(Math.PI/180); console.log('half', half, hexf(half), 'sin', hexf(Math.sin(half)), 'cos', hexf(Math.cos(half)));
console.log('x6', hexf(Math.pow(3.15061/6.0,6)), 'x12', hexf(Math.pow(3.15061/6.0,12)));
