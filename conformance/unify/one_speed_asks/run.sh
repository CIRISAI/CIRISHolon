#!/usr/bin/env bash
# The checks behind ONE_SPEED_ASKS_NOTE.md, in order; RUN.txt is what they print.
set -euo pipefail
cd "$(dirname "$0")"
{
  node count.mjs
  echo "planted:"; node count.mjs plant | tail -n 1
  echo; node cone_share.mjs
  echo "planted:"; node cone_share.mjs plant | head -n 1
  echo; echo "light's price with a sea, two ways"
  node sea_line.mjs x1,z1.0,y1,x1,z0.2,y1 0.2 48 0.01
  node sea_line.mjs x1,z1.3,y1,x1,z0.4,y1 0.3 64 0.01
  node sea_line.mjs x1,z0.9,y2,x1,z0.5,x2,y1,z0.3,y1 0.35 240 0.01
  node sea_line.mjs x1,z0.9,y2,x1,z0.5,x2,y1,z0.3,y1 0.35 240 0.005
  node sea_line.mjs x1,y1 0.6 64 0.01
  node sea_line.mjs x1,z0.5,y2,x2,z0.6,y1 0.4 96 0.01
  node sea_line.mjs x1,y2,z0.8,x2,z0.3,y1,z0.6 0.5 160 0.01
  echo "planted:"; node sea_line.mjs x1,z1.0,y1,x1,z0.2,y1 0.2 48 0.01 plant
} > RUN.txt
