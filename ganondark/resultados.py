#!/usr/bin/env python3
"""Registro y análisis de resultados de Ganondark (solo Ganondark; no usa ni toca el motor de video).
  python3 resultados.py registrar --num 002 --plataforma youtube --publicado 2026-12-14 --vistas 120 --me_gusta 9 ...
  python3 resultados.py informe
Los campos que no se conocen se omiten y quedan vacíos (vacío = sin dato; 0 = cero real). Si faltan tema, título, etc.,
se toman de la última fila de ese número. Medir de nuevo el mismo día reemplaza la fila; otro día agrega una medición."""
import argparse, csv, datetime, os, statistics as st, sys
CSV = os.environ.get('GANONDARK_CSV') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'resultados.csv')
DESC = ['tema', 'categoria', 'titulo', 'tipo_titulo', 'gancho', 'duracion_s']
NUMS = ['vistas', 'me_gusta', 'comentarios', 'compartidos', 'suscriptores', 'retencion']
CAMPOS = ['num', 'plataforma', 'publicado', 'medido'] + DESC + NUMS + ['notas']
PLAT = ['youtube', 'instagram', 'tiktok', 'facebook']; TIPOS = ['creencia', 'misterio', 'dato', 'contradiccion', 'humano', 'descriptivo']
MIN = 5
def leer():
    if not os.path.exists(CSV): return []
    with open(CSV, encoding='utf-8', newline='') as f: return list(csv.DictReader(f))
def guardar(F):
    F.sort(key=lambda r: (r['num'], r['plataforma'], r['medido']))
    with open(CSV, 'w', encoding='utf-8', newline='') as f: w = csv.DictWriter(f, CAMPOS); w.writeheader(); w.writerows(F)
def n(r, k): return float(r[k]) if r.get(k) not in (None, '') else None
def fecha(s): return datetime.date.fromisoformat(s)
def registrar(a):
    F = leer(); r = {c: ('' if getattr(a, c) is None else str(getattr(a, c))) for c in CAMPOS}
    prev = [x for x in F if x['num'] == r['num']]; mismos = [x for x in prev if x['plataforma'] == r['plataforma']]
    for c in DESC:
        if not r[c]: r[c] = next((x[c] for x in reversed([y for y in prev if y not in mismos] + mismos) if x[c]), '')
    if not r['publicado']: r['publicado'] = next((x['publicado'] for x in mismos if x['publicado']), '')
    ig = [x for x in mismos if x['medido'] == r['medido']]
    if ig:  # misma medición: completa lo que no se volvió a dar
        for c in NUMS + ['notas']: r[c] = r[c] or ig[0][c]
    guardar([x for x in F if x not in ig] + [r]); print('Registrado:', ' · '.join(f'{k}={v}' for k, v in r.items() if v))
def informe(_):
    F = [r for r in leer() if any(n(r, k) is not None for k in NUMS)]
    if not F: print('Todavía no hay métricas registradas: no se puede concluir nada sobre títulos, temas ni estructuras.'); return
    ult = {}
    for r in sorted(F, key=lambda r: r['medido']): ult[(r['num'], r['plataforma'])] = r
    for p in PLAT:
        R = [r for (_, q), r in ult.items() if q == p]
        if not R: continue
        print(f'\n## {p} ({len(R)} video{"s" if len(R) != 1 else ""})')
        for r in R:
            v = n(r, 'vistas'); I = [n(r, k) for k in ('me_gusta', 'comentarios', 'compartidos')]
            r['_int'] = 100 * sum(x for x in I if x is not None) / v if v and any(x is not None for x in I) else None
            r['_sub'] = 1000 * n(r, 'suscriptores') / v if v and n(r, 'suscriptores') is not None else None
            r['_dias'] = (fecha(r['medido']) - fecha(r['publicado'])).days if r['publicado'] else None
        s = lambda x, f: '—' if x is None else f.format(x)
        for r in sorted(R, key=lambda r: r['num']):
            print(f"- {r['num']} «{r['titulo'] or r['tema']}» [{r['tipo_titulo'] or 'sin tipo'}; a los {s(r['_dias'], '{}')} días]: vistas {s(n(r, 'vistas'), '{:.0f}')} · retención {s(n(r, 'retencion'), '{:.0f} %')} · interacción {s(r['_int'], '{:.1f} %')} · suscriptores por mil vistas {s(r['_sub'], '{:.1f}')}")
        if len(R) < MIN: print(f'  Menos de {MIN} videos: son pistas, no conclusiones.'); continue
        D = [r['_dias'] for r in R if r['_dias'] is not None]
        if D and max(D) - min(D) > 14: print('  Ojo: las mediciones tienen edades muy distintas; las vistas no son del todo comparables.')
        for dim in ('tipo_titulo', 'categoria'):
            print(f'  Por {dim} (medianas):'); G = {}
            for r in R: G.setdefault(r[dim] or 'sin dato', []).append(r)
            for g, X in G.items():
                m = lambda f: (lambda y: st.median(y) if y else None)([z for z in map(f, X) if z is not None])
                print(f"    {g} (n={len(X)}): vistas {s(m(lambda r: n(r, 'vistas')), '{:.0f}')} · retención {s(m(lambda r: n(r, 'retencion')), '{:.0f} %')} · interacción {s(m(lambda r: r['_int']), '{:.1f} %')}")
        V = [n(r, 'vistas') for r in R if n(r, 'vistas') is not None]; T = [n(r, 'retencion') for r in R if n(r, 'retencion') is not None]
        if len(V) >= MIN and len(T) >= MIN:
            mv, mt = st.median(V), st.median(T)
            for r in R:
                v, t = n(r, 'vistas'), n(r, 'retencion')
                if None in (v, t): continue
                if v > mv and t < mt: print(f"  {r['num']}: atrae, pero retiene menos que la mediana → revisar arranque y si cumple el título.")
                if v < mv and t > mt: print(f"  {r['num']}: retiene bien, pero llega a pocos → probar otro título o gancho.")
def no_neg(x):
    v = float(x.replace('%', '').replace(',', '.'))
    if v < 0: raise argparse.ArgumentTypeError('no puede ser negativo')
    return int(v) if v == int(v) else v
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); sp = ap.add_subparsers(dest='cmd', required=True)
g = sp.add_parser('registrar'); g.add_argument('--num', required=True); g.add_argument('--plataforma', required=True, choices=PLAT)
g.add_argument('--publicado', type=lambda s: fecha(s).isoformat()); g.add_argument('--medido', type=lambda s: fecha(s).isoformat(), default=(datetime.datetime.utcnow() - datetime.timedelta(hours=5)).date().isoformat())
for c in DESC + ['notas']: g.add_argument('--' + c, **({'choices': TIPOS} if c == 'tipo_titulo' else {}))
for c in NUMS: g.add_argument('--' + c, type=no_neg)
sp.add_parser('informe'); a = ap.parse_args(); {'registrar': registrar, 'informe': informe}[a.cmd](a)
