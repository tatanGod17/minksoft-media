#!/usr/bin/env python3
"""Banda sonora propia de Ganondark según el contexto de cada escena (pedido del usuario, 2026-12-27).
No toca el motor: lee <carpeta>/timeline.json, guarda la música original del motor en music_motor.wav
y escribe una nueva music.wav (mix.sh la mezcla igual, con la compresión lateral bajo la voz).

Cada escena de timeline.json puede llevar:
  "musica": calma | suspenso | vacio | tension | misterio | investiga | revelacion | duelo   (si falta, hereda la anterior)
  "golpe": true        → golpe grave al empezar la escena (un giro, algo que se apaga)
  "pings": 1.1         → «ping» de sonar/satélite cada N segundos durante la escena
  "subida": true       → crescendo en reversa que termina al final de la escena (antes de un destello o un corte)
Uso: python3 musica.py <carpeta> [--ganancia_db 3]   (dB sobre el nivel de la música del motor)
Composición propia, en re menor; nada copiado.
"""
import sys, json, wave, argparse, numpy as np
from scipy.signal import fftconvolve

ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('--ganancia_db', type=float, default=6.0)
a = ap.parse_args(); D = a.dir

def rd(fn):
    w = wave.open(fn); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close(); return sr, x
def wr(fn, sr, x):
    w = wave.open(fn, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()

import os, shutil
if not os.path.exists(f'{D}/music_motor.wav'): shutil.copy(f'{D}/music.wav', f'{D}/music_motor.wav')
SR, orig = rd(f'{D}/music_motor.wav'); N = len(orig); x = np.arange(N) / SR
tl = json.load(open(f'{D}/timeline.json')); S = tl['scenes']
rng = np.random.default_rng(370)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# máscaras suaves por estado de ánimo
MOODS = ['calma', 'suspenso', 'vacio', 'tension', 'misterio', 'investiga', 'revelacion', 'duelo']
mask = {k: np.zeros(N, np.float32) for k in MOODS}; cur = 'calma'
for s in S:
    cur = s.get('musica', cur); i0 = int(s['start'] * SR); i1 = min(N, int((s['start'] + s['dur']) * SR)); mask[cur][i0:i1] = 1
end = int(S[-1]['start'] * SR + S[-1]['dur'] * SR); mask[cur][end:] = 1
k = int(0.9 * SR); ker = np.hanning(k); ker /= ker.sum()
for m in MOODS: mask[m] = np.convolve(mask[m], ker, 'same').astype(np.float32)

def env_ad(n, at, dec): t = np.arange(n) / SR; return np.minimum(1, t / max(at, 1e-3)) * np.exp(-t / dec)
def add(buf, i0, y):
    if i0 >= N: return
    L = min(len(y), N - i0); buf[i0:i0 + L] += y[:L]
def pad(notas, brillo=4, det=0.25):
    y = np.zeros(N, np.float32)
    for n in notas:
        f = hz(n)
        for d in (-det, 0, det):
            ff = f * 2 ** (d / 12 / 4); ph = rng.uniform(0, 6.28)
            for h in range(1, brillo + 1): y += (np.sin(2 * np.pi * ff * h * x + ph * h) / h ** 1.6).astype(np.float32)
    return y / (len(notas) * 3 * 1.6)
def piano(n, dur=3.0, v=1.0):
    t = np.arange(int(dur * SR)) / SR; f = hz(n)
    y = sum(np.sin(2 * np.pi * f * h * (1 + 0.0004 * h * h) * t) * np.exp(-t * (0.9 + h * 0.7)) / h for h in range(1, 7))
    return (y * np.minimum(1, t / 0.004) * v * 0.5).astype(np.float32)
def pluck(n, v=1.0):
    t = np.arange(int(0.9 * SR)) / SR; f = hz(n)
    return ((np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 7) * np.minimum(1, t / 0.002) * v * 0.45).astype(np.float32)

out = np.zeros(N, np.float32)
lfo = (0.85 + 0.15 * np.sin(2 * np.pi * 0.07 * x)).astype(np.float32)
# 1) pedal grave de re (siempre; más presente en el vacío)
drone = (np.sin(2 * np.pi * 36.71 * x) * 0.5 + np.sin(2 * np.pi * 73.42 * x) * 0.35 + np.sin(2 * np.pi * 110 * x) * 0.12).astype(np.float32) * lfo
out += drone * (0.16 + 0.10 * mask['vacio'] + 0.06 * mask['tension'] + 0.06 * mask['revelacion'] - 0.06 * mask['duelo'])
# 2) colchones armónicos por estado
out += pad([50, 53, 57, 60, 64]) * lfo * 0.32 * mask['calma']                       # re menor con novena
out += pad([50, 57, 60], 3) * lfo * 0.22 * mask['suspenso']
out += pad([74, 81], 2, 0.6) * 0.05 * mask['vacio']                                   # cristal agudo y frío
trem = (0.6 + 0.4 * np.sin(2 * np.pi * 6.2 * x)).astype(np.float32)
out += pad([50, 51, 57], 5) * trem * 0.26 * mask['tension']                           # racimo con segunda menor
out += pad([50, 56], 3, 0.5) * lfo * 0.20 * mask['misterio']                          # tritono
out += pad([50, 53, 57], 3) * 0.20 * mask['investiga']
rev_cres = np.clip(np.cumsum(mask['revelacion']) / SR / 5, 0, 1).astype(np.float32)
out += (pad([46, 53, 62], 6) * (1 - rev_cres) + pad([50, 57, 62, 65], 6) * rev_cres) * trem * 0.36 * mask['revelacion']
out += pad([50, 53, 57], 2) * lfo * 0.20 * mask['duelo']
# 3) theremin del misterio: glissando con vibrato
f_th = 820 + 260 * np.sin(2 * np.pi * 0.11 * x) + 14 * np.sin(2 * np.pi * 5.5 * x)
out += (np.sin(2 * np.pi * np.cumsum(f_th) / SR) * 0.05).astype(np.float32) * mask['misterio']
# 4) pulso de corazón (tensión y revelación)
latido = np.zeros(N, np.float32); bt = 60 / 66
for kb in range(int(x[-1] / bt)):
    for off, v in ((0, 1), (0.24, 0.6)):
        t0 = kb * bt + off; i0 = int(t0 * SR); n = int(0.35 * SR); t = np.arange(n) / SR
        add(latido, i0, (np.sin(2 * np.pi * (58 - 20 * t) * t) * np.exp(-t * 14) * v).astype(np.float32))
out += latido * 0.55 * (mask['tension'] + 0.7 * mask['revelacion'])
# 5) pulsación de investigación (arpegio staccato)
arp = np.zeros(N, np.float32); notas = [62, 65, 69, 74, 69, 65]; eighth = 60 / 104 / 2
for kb in range(int(x[-1] / eighth)): add(arp, int(kb * eighth * SR), pluck(notas[kb % 6], 0.8 if kb % 6 == 0 else 0.55))
out += arp * 0.16 * mask['investiga']
# 6) piano: notas sueltas en la calma, motivo triste en el duelo
pi = np.zeros(N, np.float32)
for kb, n in enumerate([69, 65, 72, 69, 64, 65, 62, 69, 74, 72]):
    add(pi, int((0.8 + kb * 1.7) * SR), piano(n, 3.2, 0.7))
out += pi * 0.22 * mask['calma']
pd = np.zeros(N, np.float32); t0d = next((s['start'] for s in S if s.get('musica') == 'duelo'), None)
if t0d is not None:
    for kb, (n, d) in enumerate([(74, 1.1), (72, 0.9), (69, 1.4), (65, 1.0), (67, 0.9), (69, 2.4), (62, 3.0)]):
        add(pd, int((t0d + 0.3 + sum(q for _, q in [(0, 1.1), (0, 0.9), (0, 1.4), (0, 1.0), (0, 0.9), (0, 2.4)][:kb])) * SR), piano(n, 3.6, 0.9))
out += pd * 0.30 * mask['duelo']
# 7) eventos: golpes, pings, subidas
for s in S:
    i0 = int(s['start'] * SR)
    if s.get('golpe'):
        n = int(2.8 * SR); t = np.arange(n) / SR
        add(out, i0, ((np.sin(2 * np.pi * (48 - 14 * t) * t) * 0.9 + np.convolve(rng.standard_normal(n), np.ones(80) / 80, 'same') * 0.6) * np.exp(-t * 1.6)).astype(np.float32) * 0.55)
    if s.get('pings'):
        per = float(s['pings']); n = int(1.6 * SR); t = np.arange(n) / SR; ping = (np.sin(2 * np.pi * 1180 * t) * np.exp(-t * 3.2) * np.minimum(1, t / 0.004)).astype(np.float32) * 0.16
        tt = 0.2
        while tt < s['dur'] - 0.3: add(out, int((s['start'] + tt) * SR), ping); tt += per
    if s.get('subida'):
        dur = s['dur']; n = int(dur * SR); t = np.arange(n) / SR; y = (np.convolve(rng.standard_normal(n), np.ones(30) / 30, 'same') * 1.4 + np.sin(2 * np.pi * (200 + 600 * (t / dur) ** 2) * t) * 0.3) * (t / dur) ** 3
        add(out, i0, y.astype(np.float32) * 0.35)
# reverberación de sala grande
L = int(3.2 * SR); ir = rng.standard_normal(L).astype(np.float32) * np.exp(-np.arange(L) / SR * 2.1).astype(np.float32); ir[0] = 1; ir /= np.abs(ir).sum() / 5
wet = fftconvolve(out, ir)[:N].astype(np.float32); out = out * 0.6 + wet * 0.4
# final: se apaga en los últimos 2 s
fade = np.ones(N, np.float32); fz = int(2.0 * SR); fade[-fz:] = np.linspace(1, 0, fz); out *= fade
# nivel: el de la música del motor más la ganancia pedida
r0 = np.sqrt(np.mean(orig ** 2)) + 1e-9; r1 = np.sqrt(np.mean(out ** 2)) + 1e-9
out *= r0 / r1 * 10 ** (a.ganancia_db / 20)
out = (np.tanh(out / 0.9) * 0.9).astype(np.float32)  # limitador suave: los golpes no bajan el nivel de todo lo demás
wr(f'{D}/music.wav', SR, out)
print(f'OK música propia ({", ".join(m for m in MOODS if mask[m].max() > 0.5)}), {N / SR:.1f} s, +{a.ganancia_db} dB sobre la del motor')
