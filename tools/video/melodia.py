#!/usr/bin/env python3
"""Agrega una melodía sintetizada al sfx.wav de un video y baja la música de fondo mientras suena.
Uso: python3 melodia.py <carpeta_video> <inicio_s> <estilo: tono|guitarra|efecto> <notas o efecto>
Efectos sintetizados (estilo "efecto"): clic (obturador de cámara), bip (lector de caja), notificacion (dos tonos de celular),
zumbido (vibración), tecla (teclado), arranque (acorde de encendido de computador), moneda (juego retro), error (beep grave doble),
espada (choque metálico), derrota (campana grave de «moriste»), victoria (arpegio que sube), mazo (tres golpes de mazo de juez),
mascota (pi-pi-pi agudo de mascota virtual de bolsillo pidiendo atención, dos veces),
senal (bip-bip de señal de radio / telemetría de una nave), estatica (ruido de radio que se corta), canon (cañonazo grave con estruendo),
reloj (tic-tac, 3 s), reloj_para (tic-tac que se detiene a 1 s), pasos (cinco pasos con eco de pasillo), interruptor, crujido (madera, 0,7 s), murmullo (voz grave sin palabras, 1,3 s), cristal (vibración de vidrio), campanada, pulso (cinco notas que suben), choque (dos notas que desafinan y golpe a 1,6 s), zapateo (pasos de una persona que baila, 3,4 s), gentio (muchos pies a la vez), danza (tamboril y flauta, melodía propia, 3,8 s), burbujas, martillo (seis golpes en madera), carreta, gotas, soplo (vela que se apaga), caida (cuerpo al suelo), sirena (bocina de barco de vapor, 3 s), ola (ola que rompe, 4,5 s; pico a 1,5 s), tiza (escritura con tiza, 2 s), papel (hoja de papel antiguo que se pasa), viento (ráfaga de viento, 3 s), flauta (flauta dulce con eco de calle, melodía propia, 4 s), flauta_adios (la misma flauta, despedida lenta, 6 s), flauta_corta (cuatro notas), ratas (chillidos y patitas, 2,6 s), moneda (cae y rebota), pajaros (trinos de día, 4 s), pasitos (muchos niños caminando, 4 s), derrumbe (2,4 s), cincel (golpes de cincel en piedra, 2,4 s), molienda (piedra de moler, 3,1 s), turbina (avión que despega, 4,5 s), disco (consola que recibe y lee un disco, 1,6 s), likes (pops que se aceleran como un contador de likes, 2 s), botones (diez pulsaciones de control de los 80 cada 0,28 s, sincronizadas con control_retro), powerup (arpegio de nave que sube, 1,2 s), pirotecnia (fuego artificial que sube silbando, estalla y chisporrotea, 2,4 s). [--corchea 0.1] [--vol 0.8] [--bajo "E2:6,A2:6"]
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
def efecto(nombre):
    t = lambda d: np.arange(int(sr * d)) / sr; rng = np.random.default_rng(7)
    def burst(d, dec): x = t(d); return rng.uniform(-1, 1, len(x)) * np.exp(-x / dec)
    def bp(f, d, dec=1.0): x = t(d); return np.sin(2 * np.pi * f * x) * np.exp(-x / dec)
    def cat(*segs): return np.concatenate(segs)
    def mix(*ys):
        L = max(len(y) for y in ys); out = np.zeros(L)
        for y in ys: out[:len(y)] += y
        return out
    sil = lambda d: np.zeros(int(sr * d))
    E = {
      'clic': lambda: cat(burst(0.025, 0.006) + bp(2400, 0.025, 0.01) * 0.5, sil(0.06), burst(0.03, 0.008) * 0.8 + bp(1800, 0.03, 0.01) * 0.4),
      'bip': lambda: bp(1000, 0.16, 10) * np.minimum(1, t(0.16) / 0.004) * np.clip((0.16 - t(0.16)) / 0.01, 0, 1),
      'notificacion': lambda: cat(bp(1318, 0.12, 0.15), bp(1760, 0.22, 0.12)),
      'zumbido': lambda: np.sign(np.sin(2 * np.pi * 150 * t(0.9))) * 0.4 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 2.2 * t(0.9)))),
      'tecla': lambda: cat(*[cat(burst(0.02, 0.004), sil(0.09 + 0.04 * (k % 2))) for k in range(6)]),
      'arranque': lambda: sum(bp(f, 2.2, 0.9) for f in (261.6, 329.6, 392.0, 523.3)) / 3,
      'moneda': lambda: cat(np.sign(np.sin(2 * np.pi * 988 * t(0.08))) * 0.5, np.sign(np.sin(2 * np.pi * 1319 * t(0.3))) * 0.5 * np.exp(-t(0.3) / 0.15)),
      'espada': lambda: mix(burst(0.05, 0.01) * 0.6, sum(bp(f, 1.2, 0.35) * w for f, w in ((1870, 0.5), (2730, 0.35), (4210, 0.25), (5980, 0.15)))) / 1.2,
      'derrota': lambda: (bp(98, 2.4, 1.1) + bp(196.5, 2.4, 0.8) * 0.5 + bp(311, 2.4, 0.6) * 0.3) * np.minimum(1, t(2.4) / 0.02),
      'victoria': lambda: cat(*[bp(f, 0.14 if i < 3 else 0.7, 0.12 if i < 3 else 0.5) for i, f in enumerate((523.3, 659.3, 784.0, 1046.5))]),
      'mazo': lambda: cat(*[cat(mix(burst(0.04, 0.008) * 0.7, bp(180, 0.25, 0.05), bp(420, 0.12, 0.03) * 0.5), sil(0.22)) for _ in range(3)]),
      'mascota': lambda: cat(*[cat(np.sign(np.sin(2 * np.pi * (2900 if k % 3 < 2 else 3400) * t(0.07))) * 0.45, sil(0.05 if k % 3 < 2 else 0.22)) for k in range(6)]),
      'senal': lambda: cat(*[cat(bp(1180 if k % 2 == 0 else 1580, 0.12, 2) * 0.6 + burst(0.12, 0.2) * 0.04, sil(0.1 if k % 2 == 0 else 0.3)) for k in range(4)]),
      'estatica': lambda: burst(1.0, 0.35) * 0.5 * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 9 * t(1.0)))),
      'canon': lambda: mix(burst(1.6, 0.35) * 0.9, bp(48, 1.6, 0.5) * 1.2, bp(70, 1.2, 0.3) * 0.8) / 1.6,
      'reloj': lambda: cat(*[cat(mix(burst(0.012, 0.003) * 0.6, bp(2600 if k % 2 == 0 else 2200, 0.05, 0.012) * 0.5), sil(0.49)) for k in range(6)]),
      'papel': lambda: (lambda n: n / (np.abs(n).max() + 1e-9))(np.convolve(burst(0.7, 0.25), np.ones(6) / 6, 'same') * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 7 * t(0.7))))) * 0.5,
      'viento': lambda: (lambda n: n / (np.abs(n).max() + 1e-9))(np.convolve(rng.uniform(-1, 1, int(sr * 3.0)), np.ones(220) / 220, 'same')) * (0.5 + 0.5 * np.sin(np.pi * t(3.0) / 3.0)) * 0.6,
      'pasos': lambda: mix(*[np.concatenate([sil(0.42 * k + e * 0.11), mix(burst(0.05, 0.010) * 0.45, bp(92, 0.20, 0.045), bp(310, 0.07, 0.018) * 0.4) * (0.42 ** e)]) for k in range(5) for e in range(4)]),
      'interruptor': lambda: cat(mix(burst(0.010, 0.002), bp(2100, 0.03, 0.006) * 0.6), sil(0.035), mix(burst(0.014, 0.003) * 0.8, bp(760, 0.05, 0.012) * 0.7), np.sin(2 * np.pi * 120 * t(0.5)) * 0.06 * np.exp(-t(0.5) / 0.2)),
      'crujido': lambda: (lambda x: np.convolve(np.sign(np.sin(2 * np.pi * np.cumsum(34 + 46 * np.sin(np.pi * x / 0.7) ** 2) / sr)) * (0.5 + 0.5 * rng.uniform(0, 1, len(x))), np.array([1, -1]), 'same') * np.sin(np.pi * x / 0.7))(t(0.7)),
      'murmullo': lambda: (lambda x: sum(np.sin(2 * np.pi * np.cumsum(104 + 14 * np.sin(2 * np.pi * 0.9 * x) + 6 * np.sin(2 * np.pi * 2.3 * x)) / sr * h) * np.exp(-((104 * h - 430) / 260) ** 2) for h in range(1, 10)) * (0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 2.6 * x)) ** 0.7) * np.sin(np.pi * x / 1.3) ** 0.5)(t(1.3) * 0.999 + 1e-4),
      'cristal': lambda: sum(bp(f, 2.4, d) * w for f, w, d in ((1318, 1, 0.9), (1325, 0.6, 0.8), (3410, 0.3, 0.4), (5230, 0.15, 0.25))) * np.minimum(1, t(2.4) / 0.004),
      'campanada': lambda: sum(bp(f, 2.0, d) * w for f, w, d in ((392, 1, 0.7), (784.6, 0.5, 0.5), (1176, 0.28, 0.35), (2110, 0.12, 0.2))) * np.minimum(1, t(2.0) / 0.006),
      'pulso': lambda: mix(*[np.concatenate([sil(0.26 * k), bp(523.3 * (1.0595 ** (2 * k)), 0.5, 0.11) * np.minimum(1, t(0.5) / 0.004)]) for k in range(5)]),
      'choque': lambda: cat((lambda x: (np.sin(2 * np.pi * 440 * x) + np.sin(2 * np.pi * np.cumsum(495 - 22 * x / 1.6) / sr)) * 0.5 * np.minimum(1, x / 0.3))(t(1.6)), mix(burst(0.5, 0.08) * 0.6, bp(64, 0.9, 0.3), bp(440, 1.1, 0.45) * 0.5)),
      'zapateo': lambda: mix(*[np.concatenate([sil(0.4 * k), mix(burst(0.06, 0.012) * 0.5, bp(78 if k % 2 else 96, 0.22, 0.05), bp(240, 0.08, 0.02) * 0.45) * (0.85 + 0.15 * (k % 3))]) for k in range(9)]),
      'gentio': lambda: mix(*[np.concatenate([sil(max(0, 0.2 * k + float(rng.uniform(-0.03, 0.03)))), mix(burst(0.05, 0.014) * float(rng.uniform(0.2, 0.5)), bp(float(rng.uniform(62, 120)), 0.2, 0.05) * float(rng.uniform(0.4, 0.9)))]) for k in range(17) for _ in range(5)]),
      'danza': lambda: mix(*[np.concatenate([sil(0.21 * k), mix(bp(112 if k % 6 == 0 else 150, 0.3, 0.075) * (1.0 if k % 6 == 0 else 0.6 if k % 3 == 0 else 0.32), burst(0.05, 0.01) * (0.5 if k % 3 == 0 else 0.28))]) for k in range(18)], *[np.concatenate([sil(0.21 * a), (lambda x, f: (np.sin(2 * np.pi * f * x + 0.35 * np.sin(2 * np.pi * 5.5 * x)) + 0.28 * np.sin(4 * np.pi * f * x) + 0.1 * np.sin(6 * np.pi * f * x) + 0.05 * rng.uniform(-1, 1, len(x))) * np.minimum(1, x / 0.02) * np.clip((0.21 * d - x) / 0.04, 0, 1) * 0.42)(t(0.21 * d), hz(midi(n)))]) for a, d, n in ((0, 2, 'D5'), (2, 1, 'F5'), (3, 2, 'E5'), (5, 1, 'D5'), (6, 1, 'A5'), (7, 1, 'G5'), (8, 1, 'F5'), (9, 2, 'E5'), (11, 1, 'C5'), (12, 2, 'D5'), (14, 1, 'E5'), (15, 1, 'F5'), (16, 1, 'E5'), (17, 1, 'D5'))]),
      'burbujas': lambda: mix(*[np.concatenate([sil(float(rng.uniform(0, 2.7))), (lambda x, f: np.sin(2 * np.pi * np.cumsum(f * (1 + 3.2 * x)) / sr) * np.exp(-x / 0.035) * np.minimum(1, x / 0.004))(t(0.16), float(rng.uniform(190, 620)))]) for _ in range(46)]),
      'martillo': lambda: mix(*[np.concatenate([sil(0.27 * k), mix(burst(0.04, 0.007) * 0.7, bp(290, 0.18, 0.035), bp(820, 0.1, 0.018) * 0.5, bp(1900, 0.05, 0.01) * 0.3)]) for k in range(6)]),
      'carreta': lambda: mix((lambda x: np.convolve(rng.uniform(-1, 1, len(x)), np.ones(40) / 40, 'same') * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 2.2 * x))) * 2.4 * np.sin(np.pi * x / 2.4))(t(2.4)), *[np.concatenate([sil(0.3 + 0.72 * k), (lambda x: np.sin(2 * np.pi * np.cumsum(430 + 160 * np.sin(np.pi * x / 0.3)) / sr) * np.sin(np.pi * x / 0.3) * 0.16)(t(0.3))]) for k in range(3)]),
      'gotas': lambda: mix(*[np.concatenate([sil(0.12 + 0.37 * k), (lambda x, f: np.sin(2 * np.pi * np.cumsum(f * (1 + 2.5 * x)) / sr) * np.exp(-x / 0.05))(t(0.3), 900 + 190 * (k * 3 % 4))]) for k in range(5)]),
      'soplo': lambda: (lambda x, n: n / np.abs(n).max() * np.sin(np.pi * x / 0.5) ** 2)(t(0.5), np.convolve(rng.uniform(-1, 1, int(sr * 0.5)), np.ones(7) / 7, 'same')),
      'caida': lambda: mix(bp(58, 0.6, 0.12), burst(0.3, 0.05) * 0.35, np.concatenate([sil(0.16), bp(74, 0.4, 0.07) * 0.5, sil(0.01)])),
      'reloj_para': lambda: cat(*[cat(mix(burst(0.012, 0.003) * 0.6, bp(2600 if k % 2 == 0 else 2200, 0.05, 0.012) * 0.5), sil(0.45)) for k in range(2)], mix(burst(0.012, 0.003) * 0.6, bp(2600, 0.05, 0.012) * 0.5), sil(0.05), mix(burst(0.03, 0.006) * 0.35, bp(170, 0.5, 0.09) * 0.7, bp(1240, 0.9, 0.22) * 0.12)),
      'sirena': lambda: (lambda x, d: (sum(np.sin(2 * np.pi * f * x + 0.25 * np.sin(2 * np.pi * 4.1 * x)) * w for f, w in ((98, 1), (147.5, 0.7), (196.4, 0.55), (295, 0.3), (393, 0.18), (590, 0.07))) + np.convolve(rng.uniform(-1, 1, len(x)), np.ones(9) / 9, 'same') * 0.25) * np.minimum(1, x / 0.18) * np.where(x < 1.5, 1, np.exp(-(x - 1.5) / 0.42)))(t(3.2), 3.2),
      'ola': lambda: (lambda x: (lambda n, m: n / np.abs(n).max() * np.exp(-((x - 1.5) / 0.85) ** 2) + 0.5 * m / np.abs(m).max() * np.exp(-((x - 2.3) / 0.9) ** 2) + 0.35 * np.sin(2 * np.pi * 46 * x) * np.exp(-((x - 1.45) / 0.4) ** 2))(np.convolve(rng.uniform(-1, 1, len(x)), np.hanning(60), 'same'), np.convolve(rng.uniform(-1, 1, len(x)), np.ones(4) / 4, 'same')) * np.minimum(1, x / 0.3) * np.clip((4.5 - x) / 0.6, 0, 1))(t(4.5)),
      'tiza': lambda: cat(*[cat((lambda x: np.diff(rng.uniform(-1, 1, len(x) + 1)) * 0.5 * np.abs(np.sin(np.pi * x / x[-1])) ** 0.6 * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * x)))(t(d)), sil(p)) for d, p in ((0.16, 0.05), (0.1, 0.06), (0.2, 0.09), (0.09, 0.04), (0.14, 0.12), (0.18, 0.05), (0.11, 0.05), (0.16, 0.08), (0.1, 0.05), (0.2, 0.05))]),
      'error': lambda: cat(bp(220, 0.18, 10), sil(0.08), bp(220, 0.25, 10)),
    }
    def soplada(f, d, v=0.5):  # nota de flauta dulce: aire, vibrato que crece y ataque suave
        x = t(d); vb = 2 * np.pi * f * x + 0.3 * np.minimum(1, x / 0.5) * np.sin(2 * np.pi * 5.2 * x); aire = np.convolve(rng.uniform(-1, 1, len(x)), np.ones(5) / 5, 'same')
        return (np.sin(vb) + 0.22 * np.sin(2 * vb) + 0.1 * np.sin(3 * vb) + 0.09 * aire) * np.minimum(1, x / 0.05) * np.clip((d - x) / 0.09, 0, 1) * v
    def sala(y, cola=1.6, k=0.38):  # eco de calle de piedra
        n = int(sr * cola); r = np.random.default_rng(7).uniform(-1, 1, n) * np.exp(-np.arange(n) / sr / (cola / 5)); r = np.convolve(r, np.ones(9) / 9, 'same'); m = len(y) + n; w = np.fft.irfft(np.fft.rfft(y, m) * np.fft.rfft(r, m), m); w *= k * abs(y).max() / max(1e-9, abs(w).max()); w[:len(y)] += y; return w
    def notas_f(L, u, v=0.5): return mix(*[np.concatenate([sil(u * a), soplada(hz(midi(n)), u * d, v)]) for a, d, n in L])
    E.update({
      'flauta': lambda: sala(notas_f(((0, 2, 'D5'), (2, 1, 'E5'), (3, 3, 'F5'), (6, 1, 'G5'), (7, 1, 'F5'), (8, 2, 'E5'), (10, 1, 'C5'), (11, 5, 'D5')), 0.26)),
      'flauta_adios': lambda: sala(notas_f(((0, 3, 'A5'), (3, 1, 'G5'), (4, 2, 'F5'), (6, 2, 'E5'), (8, 3, 'F5'), (11, 1, 'E5'), (12, 7, 'D5')), 0.34), 2.4, 0.5),
      'flauta_corta': lambda: sala(notas_f(((0, 1, 'D5'), (1, 1, 'E5'), (2, 1, 'F5'), (3, 3, 'A5')), 0.2)),
      'ratas': lambda: mix(*[np.concatenate([sil(rng.uniform(0, 2.3)), (lambda x, f: np.sin(2 * np.pi * (f * x + 2600 * x * x)) * np.sin(np.pi * np.minimum(1, x / 0.07)) ** 2 * 0.16)(t(0.07), rng.uniform(2600, 3900))]) for _ in range(22)], *[np.concatenate([sil(rng.uniform(0, 2.6)), burst(0.012, 0.003) * rng.uniform(0.08, 0.3)]) for _ in range(230)]),
      'pajaros': lambda: mix(*[np.concatenate([sil(s0 + j * 0.13), (lambda x: np.sin(2 * np.pi * (f * x + 380 * np.sin(2 * np.pi * 11 * x) / 69)) * np.sin(np.pi * np.minimum(1, x / 0.1)) ** 2 * v)(t(0.1))]) for s0, f, v, n in [(rng.uniform(0, 3.4), rng.uniform(2300, 4200), rng.uniform(0.15, 0.5), int(rng.integers(2, 6))) for _ in range(11)] for j in range(n)]),
      'moneda': lambda: mix(*[np.concatenate([sil(s), sum(bp(f, 0.5, d) * w for f, w, d in ((3120, 0.5, 0.16), (4870, 0.35, 0.11), (7040, 0.2, 0.07))) * v]) for s, v in ((0, 1), (0.17, 0.55), (0.28, 0.34), (0.35, 0.2), (0.4, 0.12))]),
      'pasitos': lambda: sala(mix(*[np.concatenate([sil(abs(0.27 * (i // 9) + rng.normal(0, 0.05))), mix(bp(rng.uniform(170, 260), 0.06, 0.016), burst(0.04, 0.008) * 0.5) * rng.uniform(0.25, 0.8)]) for i in range(126)]), 0.9, 0.3),
      'retumbo': lambda: (lambda x: (np.sin(2 * np.pi * (38 + 6 * x) * x) * 0.8 + np.convolve(rng.uniform(-1, 1, len(x)), np.ones(60) / 60, 'same') * 3) * np.minimum(1, x / 0.6) * np.exp(-np.maximum(0, x - 0.8) / 0.9))(t(3.0)),  # vibración grave (Expediente 009)
      'hoz': lambda: mix(*[np.concatenate([sil(0.85 * i), (lambda n: np.convolve(rng.uniform(-1, 1, n), np.ones(3) / 3, 'same') * np.sin(np.pi * np.arange(n) / n) ** 3)(int(sr * 0.32)) * (0.8 - 0.15 * i)]) for i in range(3)]),  # tres golpes de hoz en el trigo (Expediente 008)
      'rasga': lambda: (lambda n: np.diff(rng.uniform(-1, 1, n + 1)) * (0.35 + 0.65 * np.abs(np.sin(np.cumsum(rng.uniform(0.0, 0.006, n))))) * np.minimum(1, np.arange(n) / sr / 0.05) * np.clip((n - np.arange(n)) / sr / 0.25, 0, 1))(int(sr * 1.7)),
      'nieve_pasos': lambda: mix(*[np.concatenate([sil(i * 0.29 + rng.uniform(0, 0.07)), (lambda x: np.convolve(rng.uniform(-1, 1, len(x)), np.ones(5) / 5, 'same') * np.sin(np.pi * np.minimum(1, x / 0.17)) ** 1.5 * (rng.uniform(0, 1, len(x)) > 0.45))(t(0.17)) * rng.uniform(0.5, 1)]) for i in range(13)]),
      'fuego': lambda: (lambda n: mix(np.convolve(rng.uniform(-1, 1, n), np.ones(60) / 60, 'same') * 1.6 * np.minimum(1, np.arange(n) / sr / 0.4) * np.clip((n - np.arange(n)) / sr / 0.6, 0, 1), *[np.concatenate([sil(rng.uniform(0.05, 2.5)), burst(0.03, 0.004) * rng.uniform(0.25, 1)]) for _ in range(38)]))(int(sr * 2.9)),
      'derrumbe': lambda: (lambda n: mix(np.convolve(rng.uniform(-1, 1, n), np.ones(90) / 90, 'same') * 9 * np.minimum(1, np.arange(n) / sr / 0.12) * np.exp(-np.arange(n) / sr / 0.8), *[np.concatenate([sil(rng.uniform(0, 1.6)), mix(bp(rng.uniform(55, 150), 0.25, 0.06), np.convolve(burst(0.12, 0.03), np.ones(12) / 12, 'same') * 1.6) * rng.uniform(0.2, 0.7)]) for _ in range(26)]))(int(sr * 2.4)),
    })
    E.update({  # 2026-12-21 (Ganondark 011): sirena de alarma que sube y baja y bocinas de un atasco
      'cincel': lambda: mix(*[np.concatenate([sil(0.34 * k + 0.05 * np.sin(k * 3)), mix(burst(0.02, 0.003), bp(2400 + 300 * (k % 3), 0.35, 0.06) * 0.5, bp(3700, 0.2, 0.03) * 0.3, bp(180, 0.08, 0.02) * 0.4)]) for k in range(7)]),  # cincel sobre piedra caliza (Expediente 015)
      'molienda': lambda: (lambda n: np.convolve(rng.uniform(-1, 1, n), np.ones(25) / 25, 'same') * 4 * (0.35 + 0.65 * np.abs(np.sin(np.pi * np.arange(n) / sr / 0.77))) * np.minimum(1, np.arange(n) / sr / 0.2) * np.clip((n - np.arange(n)) / sr / 0.4, 0, 1))(int(sr * 3.1)),  # piedra de moler que va y viene (Expediente 015)
      'turbina': lambda: (lambda n: (np.convolve(rng.uniform(-1, 1, n), np.ones(18) / 18, 'same') * 3 + np.sin(2 * np.pi * np.cumsum(1800 + 900 * np.minimum(1, np.arange(n) / sr / 2.5)) / sr) * 0.08) * np.minimum(1, np.arange(n) / sr / 1.8) * np.clip((n - np.arange(n)) / sr / 1.2, 0, 1))(int(sr * 4.5)),  # turbinas de avión que aceleran al despegar (Expediente 016)
      'alarma': lambda: sala((lambda x: np.sin(2 * np.pi * np.cumsum(720 + 380 * np.sin(2 * np.pi * 0.42 * x)) / sr) * 0.5 * np.minimum(1, x / 0.4) * np.clip((3.4 - x) / 0.6, 0, 1))(t(3.4)), 1.2, 0.3),
      'claxon': lambda: sala(mix(*[np.concatenate([sil(s0), (lambda x: (np.sign(np.sin(2 * np.pi * f * x)) * 0.3 + np.sin(2 * np.pi * f * 1.26 * x) * 0.3) * np.minimum(1, x / 0.02) * np.clip((d - x) / 0.05, 0, 1))(t(d))]) for s0, f, d in ((0, 392, 0.5), (0.7, 440, 0.25), (1.1, 349, 0.7), (2.0, 415, 0.35))]), 1.0, 0.3),
    })
    E.update({  # 2026-12-28 (video de los discos de PlayStation): consola que lee un disco y contador de likes que sube
      'disco': lambda: cat(mix(burst(0.03, 0.006) * 0.6, bp(1500, 0.04, 0.01) * 0.4), sil(0.12), (lambda x: (np.sin(2 * np.pi * np.cumsum(180 + 900 * np.minimum(1, x / 1.1) ** 1.6) / sr) * 0.22 + np.convolve(rng.uniform(-1, 1, len(x)), np.ones(30) / 30, 'same') * 0.9) * np.minimum(1, x / 0.3) * np.clip((1.5 - x) / 0.4, 0, 1))(t(1.5))),
      'likes': lambda: mix(*[np.concatenate([sil(2.0 * (1 - (1 - k / 26) ** 1.8)), mix(bp(900 + k * 38, 0.07, 0.025), burst(0.01, 0.002) * 0.3) * 0.55]) for k in range(26)]),
    })
    E.update({  # 2026-12-28 (video del código Konami): botones de un control de los 80 (10 pulsaciones cada 0,28 s, como control_retro) y power-up de nave
      'botones': lambda: mix(*[np.concatenate([sil(0.28 * i), np.sign(np.sin(2 * np.pi * {'U': 880, 'D': 660, 'L': 740, 'R': 830, 'B': 990, 'A': 1175}[c] * t(0.07))) * 0.4 * np.exp(-t(0.07) / 0.05)]) for i, c in enumerate('UUDDLRLRBA')]),
      'powerup': lambda: (lambda x: np.sign(np.sin(2 * np.pi * np.cumsum(330 * 2 ** (np.floor(x / 0.05) % 8 / 4 + np.floor(x / 0.4))) / sr)) * 0.35 * np.clip((1.2 - x) / 0.2, 0, 1))(t(1.2)),
    })
    E.update({  # 2026-12-31 (video del «Feliz año» por SMS): fuego artificial que sube silbando, estalla y chisporrotea (2,4 s; estallido a 0,7 s)
      'pirotecnia': lambda: cat((lambda x: np.sin(2 * np.pi * np.cumsum(700 + 1500 * x / 0.7) / sr) * 0.25 * np.minimum(1, x / 0.1))(t(0.7)),
                                mix(np.convolve(burst(0.9, 0.18), np.ones(40) / 40, 'same') * 5, *[np.concatenate([sil(0.15 + rng.uniform(0, 1.4)), burst(0.012, 0.003) * rng.uniform(0.2, 0.5)]) for _ in range(40)])),
    })
    if nombre not in E: sys.exit('efecto desconocido: ' + nombre + ' (opciones: ' + ', '.join(E) + ')')
    y = E[nombre](); return np.concatenate([y, np.zeros(sr)]), len(y) / sr
if a.estilo == 'efecto':
    y, dur = efecto(a.notas)
else:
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
