#!/bin/bash
# Prepara el taller 3D (una vez por sesión, ~2 min): Blender, fuentes y mano. Uso: bash ganondark/3d/preparar.sh
set -e
A=$(cd "$(dirname "$0")" && pwd); G=${G3D:-$HOME/g3d}; mkdir -p $G/tmp $G/out $G/mod
[ -x $HOME/bl/bin/python ] || python3 -m venv $HOME/bl
$HOME/bl/bin/python -c "import bpy,cv2,PIL,scipy" 2>/dev/null || $HOME/bl/bin/pip install -q bpy opencv-python-headless pillow scipy
python3 -c "import cv2,scipy,PIL,brotli,fontTools" 2>/dev/null || pip install -q --break-system-packages opencv-python-headless scipy pillow brotli fonttools 2>/dev/null
cd $G/mod; [ -d package/dist/profiles/generic-hand ] || { npm pack @webxr-input-profiles/assets >/dev/null 2>&1; tar xzf webxr*.tgz; }
[ -d letra ] || { npm pack @fontsource/la-belle-aurore >/dev/null 2>&1; mkdir letra; tar xzf fontsource-la*.tgz -C letra; }
python3 - "$A" "$G" <<'P'
import sys,glob,os
from fontTools.ttLib import TTFont
A,G=sys.argv[1:]
for f in glob.glob(A+'/../../tools/video/**/*.woff2',recursive=True)+glob.glob(G+'/mod/letra/package/files/*latin-400-normal.woff2'):
    n=os.path.basename(f)[:-6].replace('-latin-400-normal',''); t=TTFont(f); t.flavor=None; t.save(f'{G}/tmp/{n}.ttf')
P
rsvg-convert -w 160 -h 160 $A/../../tools/video/marcas/ganondark/sigilo.svg -o $G/tmp/sigilo.png
echo "Taller listo en $G"
