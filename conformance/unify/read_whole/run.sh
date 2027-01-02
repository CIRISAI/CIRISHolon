#!/bin/bash
# READ-WHOLE: the exact checks. Prints RUN.txt beside this file.
cd "$(dirname "$0")" && node check.mjs > RUN.txt; code=$?; cat RUN.txt; exit $code
