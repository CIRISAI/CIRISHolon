#!/bin/bash
# every pair at one temperature: fly.sh KELVIN FLIGHTS SEED WORKERS
cd "$(dirname "$0")"
printf '%s\n' k_N2_N2 k_N2_O2 k_O2_O2 p_N2_N2 p_N2_O2 p_O2_O2 k_N2_Ar k_O2_Ar p_N2_Ar p_O2_Ar k_Ar_Ar p_Ar_Ar | xargs -P "$4" -I{} bash -c "./flight {}.txt $1 $2 $3 0.008 > out_{}_$1.txt"
echo done >> fly_$1.done
