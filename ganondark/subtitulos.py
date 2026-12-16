#!/usr/bin/env python3
"""Sincronización real de los subtítulos de Ganondark con la voz (no toca el motor: solo lee narration.wav y ajusta timeline.json del video).
  ELEVENLABS_API_KEY=… python3 subtitulos.py alinear <carpeta>    pide a ElevenLabs el tiempo real de cada palabra del audio ya generado → alineacion.json
  python3 subtitulos.py medir <carpeta>      compara cada subtítulo con el inicio real de su primera palabra
  python3 subtitulos.py corregir <carpeta>   reescribe los subtítulos con los tiempos reales (guarda timeline_motor.json) y vuelve a medir
La clave solo se pasa como variable de entorno; nunca se escribe en archivos."""
import difflib, json, os, re, statistics as st, subprocess, sys
ADELANTO = .08  # el subtítulo entra un instante antes que la palabra: compensa su animación de entrada (~0,06 s)
cmd, d = sys.argv[1], sys.argv[2]; T = f'{d}/timeline.json'; A = f'{d}/alineacion.json'
tl = json.load(open(T)); norm = lambda w: re.sub(r'[^\wáéíóúüñà%]', '', w.lower())
if cmd == 'alinear':
    txt = ' '.join(s['say'] for s in tl['scenes'] if s.get('say'))
    cfg = f'header = "xi-api-key: {os.environ["ELEVENLABS_API_KEY"]}"\n'
    r = subprocess.run(['curl', '-sf', '-m', '180', '-K', '-', '-F', f'file=@{d}/narration.wav', '--form-string', 'text=' + txt, '-o', A, 'https://api.elevenlabs.io/v1/forced-alignment'], input=cfg, text=True)
    sys.exit('La alineación falló' if r.returncode else print('OK', A))
W = [w for w in json.load(open(A))['words'] if norm(w['text'])]
def palabras():  # tiempos reales por escena, según las palabras dichas
    out, k = [], 0
    for s in tl['scenes']:
        n = len([w for w in s.get('say', '').split() if norm(w)]); out.append(W[k:k + n]); k += n
    assert k == len(W), f'palabras: guion {k}, audio {len(W)}'; return out
def tiempos(s, P):  # cada palabra ESCRITA en el subtítulo con su tiempo real (admite «60 %» = «sesenta por ciento»)
    cap = [w for w in s.get('caption', s['say']).split()]; a, b = [norm(x) for x in cap], [norm(x['text']) for x in P]; R = [None] * len(cap)
    for op, i0, i1, j0, j1 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == 'insert': continue
        if op == 'delete': j0 = max(0, j0 - 1); j1 = j0 + 1
        for i in range(i0, i1): j = j0 + (i - i0) * (j1 - j0) // (i1 - i0); e = j1 - 1 if i == i1 - 1 else j; R[i] = (P[j]['start'], P[e]['end'])
    return cap, R
def medir(tit):
    D = []; F = []
    for s, P in zip(tl['scenes'], palabras()):
        if not s.get('caps') or not P: continue
        cap, R = tiempos(s, P); k = 0
        for c in s['caps']:
            n = len(c['text'].split()); r0, r1 = R[k][0], R[k + n - 1][1]; k += n; D.append(c['t'] - r0); F.append((abs(c['t'] - r0), c['text'], c['t'], r0))
    X = [abs(x) for x in D]; print(f'{tit}: {len(X)} subtítulos · desfase medio {st.mean(X):.3f} s · mediana {st.median(X):.3f} s · máximo {max(X):.3f} s · dentro de 0,3 s: {100 * sum(x <= .3 for x in X) / len(X):.0f} % · dentro de 0,1 s: {100 * sum(x <= .1 for x in X) / len(X):.0f} %')
    for q, t, a, b in sorted(F, reverse=True)[:5]: print(f'   {q:.2f} s  «{t}»  en pantalla {a:.2f}, voz {b:.2f}')
medir('Reparto del motor' if cmd == 'medir' else 'Antes')
if cmd == 'corregir':
    if not os.path.exists(f'{d}/timeline_motor.json'): json.dump(tl, open(f'{d}/timeline_motor.json', 'w'), ensure_ascii=False)
    for s, P in zip(tl['scenes'], palabras()):
        if not s.get('say') or s.get('captions') is False: continue
        cap, R = tiempos(s, P); caps, cur = [], []
        for i, w in enumerate(cap):
            if cur and len(' '.join(cap[j] for j in cur + [i])) > 30: caps.append([R[cur[0]][0], R[cur[-1]][1], ' '.join(cap[j] for j in cur)]); cur = []  # una sola línea en 9:16
            cur.append(i); fin = i == len(cap) - 1; pausa = not fin and R[i + 1][0] - R[i][1] > .28
            if fin or len(cur) >= 4 or re.search(r'[.,;:?!…]$', w) or pausa: caps.append([R[cur[0]][0], R[cur[-1]][1], ' '.join(cap[j] for j in cur)]); cur = []
        i = 1
        while i < len(caps):  # nada de palabras sueltas en pantalla: se unen a lo anterior o se reparte la frase
            p, q = caps[i - 1], caps[i]; solo = len(q[2].split()) == 1 and q[0] - p[1] < .5; antes = len(p[2].split()) == 1 and p[2].endswith(',') and q[0] - p[1] < .5
            if (solo and p[2][-1] not in '.?!…' or antes) and len(p[2] + ' ' + q[2]) <= 30: caps[i - 1:i + 1] = [[p[0], q[1], p[2] + ' ' + q[2]]]; continue
            if solo and p[2][-1] not in '.,;:?!…' and len(p[2].split()) > 2:
                k = sum(len(c[2].split()) for c in caps[:i]) - 2; j = k if len(cap[k]) < 7 or len(cap[k + 1]) < 4 else k + 1; n = j - (k + 2 - len(p[2].split()))
                caps[i - 1:i + 1] = [[p[0], R[j - 1][1], ' '.join(p[2].split()[:n])], [R[j][0], q[1], ' '.join(p[2].split()[n:] + [q[2]])]]
            i += 1
        caps = [[max(s['start'], a - ADELANTO), b, t] for a, b, t in caps]
        s['caps'] = [{'t': round(a, 3), 'd': round(max(.25, (min(b + .35, caps[i + 1][0] - .05) if i + 1 < len(caps) else b + .3) - a), 3), 'text': t} for i, (a, b, t) in enumerate(caps)]
    json.dump(tl, open(T, 'w'), ensure_ascii=False); medir('Después')
