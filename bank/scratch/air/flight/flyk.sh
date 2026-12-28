#!/bin/bash
# the kernel-method pairs at one temperature: flyk.sh KELVIN FLIGHTS SEED WORKERS
cd "$(dirname "$0")"
printf '%s\n' k_N2_N2 k_N2_O2 k_O2_O2 k_N2_Ar k_O2_Ar k_Ar_Ar | xargs -P "$4" -I{} bash -c "./flight2 {}.txt $1 $2 $3 0.008 > out2_{}_$1.txt"
echo done >> flyk_$1.done
