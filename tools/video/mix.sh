#!/bin/bash
# Uso: mix.sh <carpeta_video> <salida.mp4>
set -e
D="$1"; OUT="$2"
# volumen de la música según el perfil de marca ("musica_volumen" en defaults; MinkSoft 0.16)
MV=$(python3 -c "import json;print(json.load(open('$D/timeline.json'))['meta'].get('musica_volumen',0.16))")
ffmpeg -y -loglevel error -i "$D/narration.wav" -i "$D/music.wav" -i "$D/sfx.wav" -filter_complex \
 "[1:a]volume=${MV}[m];[0:a]asplit=2[v][sc];[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[md];[2:a]volume=0.55[s];[v][md][s]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
 -map "[a]" -ar 48000 -c:a aac -b:a 192k "$D/audio.m4a"
ffmpeg -y -loglevel error -i "$D/video_noaudio.mp4" -i "$D/audio.m4a" -map 0:v -map 1:a -c:v copy -c:a copy -shortest -movflags +faststart "$OUT.tmp.mp4"
mv "$OUT.tmp.mp4" "$OUT"
# portada para Instagram: cuadro del inicio del gancho (el texto ya está completo y el primer subtítulo, que lo repite, va oculto)
TC=$(python3 -c "import json;s=json.load(open('$D/timeline.json'))['scenes'][0];print(round(min(0.6,s['dur']*0.5),2))")
ffmpeg -y -loglevel error -ss "$TC" -i "$OUT" -frames:v 1 -q:v 2 "${OUT%.mp4}_portada.jpg"
echo "OK $OUT"
echo "OK portada ${OUT%.mp4}_portada.jpg (t=${TC}s)"
