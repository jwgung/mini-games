#!/bin/sh
# 토끼 그림을 다시 만든다. 필요: gcc, node, npm @napi-rs/canvas. 사용: sh tools/sprites/build.sh (결과: bunnies.webp, icons/)
set -e
D=$(cd "$(dirname "$0")" && pwd); W=${TMPDIR:-/tmp}/bunny-sprites; mkdir -p "$W"; cd "$W"
gcc -O3 -march=native -ffast-math -fopenmp "$D/bunny.c" -o bunny -lm
n=0
# 줄: 엄마, 갈색, 회색, 초콜릿색. 칸: 보통, 눈 감기, 기쁨, 놀람, 뛰기(앞, 오른쪽, 왼쪽, 뒤)
for c in "3 0 0" "1 1 0" "2 0 1" "4 0 0"; do set -- $c
  for p in "0 0" "1 0" "2 0" "3 0" "4 0" "4 .75" "4 -.75" "4 3.14159"; do ./bunny "f$n" 416 bunny ${p% *} $1 .2 ${p#* } $2 $3; n=$((n+1)); done
done
./bunny m512 512 bunny 0 3 .2 0 0 0; ./bunny a512 512 bunny 4 1 .2 0 1 0; ./bunny b512 512 bunny 2 2 .2 0 0 1
node "$D/atlas.js" "$W" "$D/../.."
