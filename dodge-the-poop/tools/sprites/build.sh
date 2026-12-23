#!/bin/sh
# 그림을 다시 만든다. 필요: gcc, node, npm @napi-rs/canvas. 사용: sh tools/sprites/build.sh (결과: art.webp, icons/)
set -e
D=$(cd "$(dirname "$0")" && pwd); W=${TMPDIR:-/tmp}/dodge-sprites; mkdir -p "$W"; cd "$W"
gcc -O3 -march=native -ffast-math -fopenmp "$D/doll.c" -o doll -lm
n=0
for up in 0 1; do
  for p in "0 0" "1 0" "3 0" "2 0" "2 .125" "2 .25" "2 .375" "2 .5" "2 .625" "2 .75" "2 .875"; do ./doll "f$n" 256 kid $p $up; n=$((n+1)); done
done
for k in poop umbrella "cloud 0" "cloud 1" bush; do ./doll "f$n" 256 $k; n=$((n+1)); done
./doll kid512 512 kid 0; ./doll poop512 512 poop; ./doll hit512 512 kid 3; ./doll run512 512 kid 2 .15
node "$D/atlas.js" "$W" "$D/../.."
