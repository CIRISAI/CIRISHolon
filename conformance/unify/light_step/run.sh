#!/bin/bash
# Prints RUN.txt. From the top folder: bash conformance/unify/light_step/run.sh
set -e -o pipefail
cd "$(dirname "$0")"
node check.mjs | tee RUN.txt
