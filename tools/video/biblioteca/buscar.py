#!/usr/bin/env python3
"""Busca en la biblioteca compartida por texto (id, categoría, etiquetas, descripción). Uso: python3 buscar.py luna [tipo]"""
import json, os, sys
c = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'catalogo.json'), encoding='utf-8'))
q = (sys.argv[1] if len(sys.argv) > 1 else '').lower(); tp = sys.argv[2] if len(sys.argv) > 2 else None
for a in c['assets']:
    txt = ' '.join([a['id'], a.get('categoria', ''), ' '.join(a.get('etiquetas', [])), a.get('descripcion', '')]).lower()
    if q in txt and (not tp or a['tipo'] == tp): print(f"{a['id']:28} {a['tipo']:15} {a.get('uso') or a.get('archivo')}  · {a['licencia']}")
