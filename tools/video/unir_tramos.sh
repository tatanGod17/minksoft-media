#!/bin/bash
# Uso: unir_tramos.sh <carpeta_video>  — une tramo_1.mp4, tramo_2.mp4… (de render.js --tramo k/N) en video_noaudio.mp4
set -e
D="$1"; cd "$D"
ls tramo_*.mp4 | sort -t_ -k2 -n | sed "s/^/file '/;s/$/'/" > tramos.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i tramos.txt -c copy -movflags +faststart video_noaudio.mp4
echo "OK video_noaudio.mp4 ($(ls tramo_*.mp4 | wc -l) tramos)"
