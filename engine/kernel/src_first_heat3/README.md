# FIRST-HEAT-3 arm B3's tensor fragment, not built

`f0_tensorx.wat` is FIRST-HEAT-3 arm B3's TENSOR fragment (`omega/first-heat3-run`, `618d5007`; byte-identical to that
branch and to `omega/fill-write1`), written on lane W's kernel at `95270a45`. Its tier is stopped. It sits here, outside
`src/`, so that `build.sh` does not take it into the joined kernel; nothing builds it from this folder.
`gate_s1x/fh3t_gates.sh` and `fh3t_plants.sh` are bound to that branch's tree (they build from its `src/` and compare with
`95270a45`), and `fork_dl2/DIGESTS` and `fork_tf3/DIGESTS` list it by digest at their base commits.
