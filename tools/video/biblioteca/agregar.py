#!/usr/bin/env python3
"""Registra un asset nuevo en la BIBLIOTECA COMPARTIDA con sus metadatos (y evita duplicados por contenido).
Uso:
  python3 agregar.py --archivo /ruta/foto.jpg  --id nasa_apollo11_lanzamiento --tipo imagen --categoria "espacio" \
     --etiquetas "apolo 11,cohete,lanzamiento,1969" --fuente "NASA" --url "https://images.nasa.gov/details/..." \
     --licencia "dominio público (NASA)" --atribucion "NASA (recomendada, no obligatoria)"
  python3 agregar.py --url-descarga https://upload.wikimedia.org/... (descarga si la red lo permite) ...
Copia el archivo a biblioteca/<tipo>s/ (imagenes, texturas, sonidos, videos), calcula formato, resolución y huella (sha1) y lo agrega a catalogo.json.
Reglas: solo dominio público o licencias libres compatibles (CC0, CC BY, CC BY-SA con atribución); nunca retratos fotográficos de personas reales encontrados en internet.
En un video: "bg":"img:<id>" (render.js copia el archivo y cada marca le aplica su gradación).
"""
import argparse, hashlib, json, os, shutil, subprocess, sys, urllib.request, datetime
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--archivo'); ap.add_argument('--url-descarga'); ap.add_argument('--id', required=True)
ap.add_argument('--tipo', required=True, choices=['imagen', 'textura', 'sonido', 'video'])
ap.add_argument('--categoria', required=True); ap.add_argument('--etiquetas', default='')
ap.add_argument('--fuente', required=True); ap.add_argument('--url', required=True)
ap.add_argument('--licencia', required=True); ap.add_argument('--atribucion', default='no requiere')
a = ap.parse_args()
cat_f = os.path.join(HERE, 'catalogo.json'); cat = json.load(open(cat_f, encoding='utf-8'))
if any(x['id'] == a.id for x in cat['assets']): sys.exit(f'ya existe un asset con id {a.id}')
src = a.archivo
if a.url_descarga:
    src = os.path.join('/tmp', os.path.basename(a.url_descarga.split('?')[0]))
    urllib.request.urlretrieve(a.url_descarga, src)
if not src or not os.path.exists(src): sys.exit('falta --archivo o --url-descarga')
sha = hashlib.sha1(open(src, 'rb').read()).hexdigest()
dup = [x for x in cat['assets'] if x.get('sha1') == sha]
if dup: sys.exit(f'este archivo ya está en la biblioteca como {dup[0]["id"]}: reutilízalo')
ext = os.path.splitext(src)[1].lower(); carpeta = {'imagen': 'imagenes', 'textura': 'texturas', 'sonido': 'sonidos', 'video': 'videos'}[a.tipo]
os.makedirs(os.path.join(HERE, carpeta), exist_ok=True); dest = os.path.join(carpeta, a.id + ext); shutil.copy(src, os.path.join(HERE, dest))
res = 'n/a'
try:
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', '0', '-show_entries', 'stream=width,height,duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout.strip()
    if out: res = out.replace(',', 'x', 1)
except Exception: pass
cat['assets'].append({'id': a.id, 'tipo': a.tipo, 'categoria': a.categoria, 'etiquetas': [e.strip() for e in a.etiquetas.split(',') if e.strip()],
    'archivo': dest, 'fuente': a.fuente, 'url': a.url, 'licencia': a.licencia, 'atribucion': a.atribucion,
    'fecha': datetime.date.today().isoformat(), 'formato': ext.lstrip('.'), 'resolucion': res, 'sha1': sha})
json.dump(cat, open(cat_f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('OK', a.id, '→', dest, res)
