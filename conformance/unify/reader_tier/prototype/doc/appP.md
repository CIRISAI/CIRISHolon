# Appendix P. The prototype's outputs, as printed

The prototype is this author's (B.6). These two files are what the "Prototype:" sentences of part A quote. `u = 2^-53`.

## P.1 The gates (`node W/t_reader.mjs W/kernel_reader_simd.wasm`, 7.0 s; `W/build/gates_v6.txt`)

```
{{GATES}}
```

The three lines marked "note" are reads printed beside G-RD5 and carry no bar. G-RD0 is the build script's own census (B.2).

## P.2 The plants (`node W/plants_reader_proto.mjs`, 18.3 s; `W/build/plants_v6.txt`)

```
{{PLANTS}}
```

The numbers after CAUGHT are the planted copy's gate line. P-RD4 and P-RD5 print the value and then the value over its bar. P-RD3 is convicted by the twin inside G-RD3; run alone on the planted build (`node W/t_twin.mjs W/build/plants_reader/P-RD3.wasm`) the twin prints differing bytes: view 108,698, sync 34,794, hop 50,307, hopInv 55,916, clock 0, defect 18, mode 110, kick 54,029, read 54,251, tables 0. P-RD8d's last number is the count of append cases off (5 of 6), with the four numbers before it at 0.
