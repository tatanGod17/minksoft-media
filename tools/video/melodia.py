#!/usr/bin/env python3
"""Agrega una melodía sintetizada al sfx.wav de un video y baja la música de fondo mientras suena.
Uso: python3 melodia.py <carpeta_video> <inicio_s> <estilo: tono|guitarra> <notas> [--corchea 0.1] [--vol 0.8] [--bajo "E2:6,A2:6"]
notas: "E5:1,D5:1,F#4:2,..." (nota:duración en corcheas). Solo para melodías propias o de dominio público.
Ejemplo (tono de Nokia = «Gran Vals» de Tárrega, 1902, dominio público):
  python3 melodia.py ~/v1 0 tono "E5:1,D5:1,F#4:2,G#4:2,C#5:1,B4:1,D4:2,E4:2,B4:1,A4:1,C#4:2,E4:2,A4:6"
"""
import sys, wave, numpy as np, argparse
ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('t0', type=float); ap.add_argument('estilo'); ap.add_argument('notas')
ap.add_argument('--corchea', type=float, default=0.1); ap.add_argument('--vol', type=float, default=0.8); ap.add_argument('--bajo', default=''); ap.add_argument('--duck', type=float, default=0.15)
a = ap.parse_args()
N = {'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(n):
    b = N[n[0]]; i = 1
    if n[i] in '#b': b += 1 if n[i] == '#' else -1; i += 1
    return b + 12 * (int(n[i:]) + 1)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def rd(fn):
    w = wave.open(fn); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close(); return sr, x
def wr(fn, sr, x):
    w = wave.open(fn, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
sr, sfx = rd(f'{a.dir}/sfx.wav'); _, mus = rd(f'{a.dir}/music.wav')
def tono(f, d):  # timbre de celular de los 2000: onda casi cuadrada suave con pequeño silencio entre notas
    t = np.arange(int(sr * d)) / sr; y = sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 3, 5)) * 0.6
    env = np.minimum(1, t / 0.005) * np.clip((d * 0.88 - t) / 0.01, 0, 1); return y * env
def cuerda(f, d, amort=0.996):  # Karplus-Strong (guitarra)
    n = int(sr * max(d, 0.6) + sr * 0.8); p = max(2, int(sr / f)); buf = np.random.uniform(-1, 1, p); y = np.zeros(n)
    for i in range(n):
        y[i] = buf[i % p]; buf[i % p] = amort * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return y * 0.7
def pista(notas, gen):
    out = []; t = 0
    for it in notas.split(','):
        n, d = it.split(':'); d = float(d) * a.corchea; out.append((t, gen(hz(midi(n)), d))); t += d
    L = int(sr * t) + sr * 2; y = np.zeros(L)
    for s, seg in out: i = int(s * sr); y[i:i + len(seg)] += seg[:L - i]
    return y, t
gen = tono if a.estilo == 'tono' else cuerda
y, dur = pista(a.notas, gen)
if a.bajo: yb, _ = pista(a.bajo, lambda f, d: cuerda(f, d, 0.994) * 0.6); y[:len(yb)] += yb[:len(y)]
y = y / (np.abs(y).max() + 1e-9) * a.vol
i0 = int(a.t0 * sr); L = min(len(y), len(sfx) - i0); sfx[i0:i0 + L] += y[:L]
# bajar la música mientras suena (rampa de 0,3 s)
g = np.ones(len(mus)); i1 = min(len(mus), int((a.t0 + dur + 0.6) * sr)); r = int(0.3 * sr)
g[i0:i1] = a.duck; g[max(0, i0 - r):i0] = np.linspace(1, a.duck, i0 - max(0, i0 - r)); g[i1:i1 + r] = np.linspace(a.duck, 1, len(g[i1:i1 + r]))
mus *= g
wr(f'{a.dir}/sfx.wav', sr, sfx); wr(f'{a.dir}/music.wav', sr, mus)
print(f'OK melodía {a.estilo} en {a.t0:.2f}-{a.t0 + dur:.2f} s')
