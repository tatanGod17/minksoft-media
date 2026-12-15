#!/usr/bin/env python3
"""Genera narración (Kokoro TTS), timeline, música y efectos para un video de MinkSoft.

Uso: python3 build_audio.py <carpeta_video>
La carpeta debe tener video.json (ver README.md). Produce:
  timeline.json, narration.wav, music.wav, sfx.wav
Requiere: kokoro-onnx, soundfile, numpy y los archivos del modelo en $KOKORO_DIR
(kokoro-v1.0.onnx y voices-v1.0.bin).
"""
import json, os, re, sys
import numpy as np
import soundfile as sf

SR = 24000
d = sys.argv[1]
spec = json.load(open(os.path.join(d, "video.json"), encoding="utf-8"))
# PERFIL DE MARCA (marcas/<marca>/marca.json): valores por defecto, transiciones, cámaras, sonido de transiciones y duración máxima.
HERE = os.path.dirname(os.path.abspath(__file__))
MARCA = spec.get("marca", "minksoft")
_pf = os.path.join(HERE, "marcas", MARCA, "marca.json")
if not os.path.exists(_pf): sys.exit(f"marca desconocida: {MARCA} (ver tools/video/marcas/)")
PERFIL = json.load(open(_pf, encoding="utf-8"))
for _k, _v in PERFIL.get("defaults", {}).items(): spec.setdefault(_k, _v)
AUD = PERFIL.get("audio", {})
KDIR = os.environ.get("KOKORO_DIR", os.path.expanduser("~/kokoro"))

voice = spec.get("voice", "piper:es_ES-davefx-medium")
speed = float(spec.get("speed", 1.0))

def _eleven(voice_ref):
    """Devuelve _raw(text) con ElevenLabs, o None si no hay clave/acceso (se usa la voz de respaldo)."""
    import urllib.request, urllib.parse
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        print("AVISO: falta ELEVENLABS_API_KEY; uso la voz de respaldo", file=sys.stderr); return None
    H = {"xi-api-key": key, "Content-Type": "application/json"}
    def get(url):
        return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=H), timeout=60))
    try:
        vid = voice_ref
        if not re.fullmatch(r"[A-Za-z0-9]{20}", voice_ref):  # nombre -> id (biblioteca propia, luego biblioteca pública)
            norm = lambda x: re.sub(r"\s+", " ", x).strip().lower()
            mine = [v for v in get("https://api.elevenlabs.io/v1/voices").get("voices", []) if norm(v["name"]).startswith(norm(voice_ref))]
            if mine: vid = mine[0]["voice_id"]
            else:
                q = urllib.parse.quote(voice_ref)
                sh = [v for v in get(f"https://api.elevenlabs.io/v1/shared-voices?search={q}&page_size=20").get("voices", []) if norm(v["name"]).startswith(norm(voice_ref))]
                if not sh: raise RuntimeError(f"voz '{voice_ref}' no encontrada en ElevenLabs")
                v = sh[0]; vid = v["voice_id"]
                try:  # agregarla a la biblioteca propia (necesario para usarla por API)
                    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/voices/add/{v['public_owner_id']}/{vid}", data=json.dumps({"new_name": v["name"]}).encode(), headers=H, method="POST")
                    vid = json.load(urllib.request.urlopen(req, timeout=60)).get("voice_id", vid)
                except Exception as e: print("AVISO al agregar la voz:", e, file=sys.stderr)
        model = spec.get("eleven_model", "eleven_multilingual_v2")
        vs = {"stability": 0.45, "similarity_boost": 0.8, "style": 0.25, "use_speaker_boost": True, "speed": speed}
        vs.update(spec.get("eleven_settings", {}))  # el perfil de marca puede ajustar estabilidad, estilo, etc.
        def _raw(text):
            body = json.dumps({"text": text, "model_id": model, "language_code": "es", "voice_settings": vs}).encode()
            req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=pcm_24000", data=body, headers=H, method="POST")
            pcm = urllib.request.urlopen(req, timeout=120).read()
            return (np.frombuffer(pcm, dtype="<i2").astype(np.float32) / 32768.0), SR
        _raw("Hola.")  # prueba de acceso
        print(f"Voz ElevenLabs: {voice_ref} ({vid})", file=sys.stderr)
        return _raw
    except Exception as e:
        print(f"AVISO: ElevenLabs no disponible ({e}); uso la voz de respaldo", file=sys.stderr); return None

USED_VOICE = voice
if voice.startswith("eleven:"):
    _r = _eleven(voice.split(":", 1)[1])
    if _r: _raw = _r
    else:
        voice = spec.get("voice_fallback", "piper:es_ES-davefx-medium"); USED_VOICE = voice + " (respaldo)"

if voice.startswith("eleven:"):
    pass
elif voice.startswith("piper:"):
    # Voces Piper (p. ej. "piper:es_ES-davefx-medium"); modelos en $PIPER_DIR/vits-piper-<nombre>/
    from piper import PiperVoice, SynthesisConfig
    PDIR = os.environ.get("PIPER_DIR", os.path.expanduser("~/tts"))
    pname = voice.split(":", 1)[1]
    pv = PiperVoice.load(os.path.join(PDIR, "vits-piper-" + pname, pname + ".onnx"))
    pcfg = SynthesisConfig(length_scale=1.0 / speed, speaker_id=spec.get("speaker_id"))
    def _raw(text):
        ch = list(pv.synthesize(text, syn_config=pcfg))
        s = np.concatenate([c.audio_float_array for c in ch])
        sr = ch[0].sample_rate
        if sr != SR:  # remuestreo lineal a 24 kHz
            x = np.arange(0, len(s) * SR / sr) * sr / SR
            s = np.interp(x, np.arange(len(s)), s)
        return s.astype(np.float32), SR
else:
    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.join(KDIR, "kokoro-v1.0.onnx"), os.path.join(KDIR, "voices-v1.0.bin"))
    def _raw(text):
        return k.create(text, voice=voice, speed=speed, lang="es")

# ---------- narración grabada aparte (p. ej. descargada de ElevenLabs a mano) ----------
# "narration_file":"voz.mp3" (en la carpeta del video), "narration_tempo":1.1 (opcional, acelera sin cambiar el tono),
# "narration_cuts":[t1,t2,...] (opcional: fin de cada frase en segundos, ya con el tempo aplicado).
# Sin cuts, parte el audio en las pausas que mejor encajan con la longitud de cada "say".
if spec.get("narration_file"):
    import subprocess
    tempo = float(spec.get("narration_tempo", 1.0))
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(d, spec["narration_file"]), "-af", f"atempo={tempo}",
                          "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    full = np.frombuffer(pcm, np.float32).copy(); dur_full = len(full) / SR
    says = [sc.get("say", "").strip() for sc in spec["scenes"] if sc.get("say", "").strip()]
    W = int(0.02 * SR); env = np.sqrt(np.convolve(full ** 2, np.ones(W) / W, mode="same"))
    quiet = env < float(spec.get("narration_silence", 0.012))
    sil, k = [], 0
    while k < len(quiet):
        if quiet[k]:
            j = k
            while j < len(quiet) and quiet[j]: j += 1
            if (j - k) / SR >= 0.2 and k > 0 and j < len(quiet): sil.append((k / SR, j / SR))
            k = j
        else: k += 1
    if spec.get("narration_cuts"):
        ends = [float(x) for x in spec["narration_cuts"]]
        pick = [min(sil, key=lambda s: abs(s[0] - e)) if sil else (e, e) for e in ends]
    else:
        n = len(says); L = np.cumsum([len(x) for x in says]); tg = [dur_full * L[i] / L[-1] for i in range(n - 1)]
        m = len(sil); INF = 1e18
        # programación dinámica: elegir n-1 pausas en orden, cerca de los objetivos y prefiriendo pausas largas
        cost = lambda i, j: (sil[j][0] - tg[i]) ** 2 - 0.5 * (sil[j][1] - sil[j][0])
        D = [[INF] * m for _ in range(n - 1)]; B = [[-1] * m for _ in range(n - 1)]
        for j in range(m): D[0][j] = cost(0, j)
        for i in range(1, n - 1):
            for j in range(i, m):
                bj = min(range(j), key=lambda q: D[i - 1][q]); D[i][j] = D[i - 1][bj] + cost(i, j); B[i][j] = bj
        j = min(range(m), key=lambda q: D[n - 2][q]); pick = []
        for i in range(n - 2, -1, -1): pick.append(sil[j]); j = B[i][j]
        pick = pick[::-1]
    bounds, a = [], 0.0
    for s0, s1 in pick: bounds.append((a, s0 + 0.04)); a = s1 - 0.04
    bounds.append((a, dur_full))
    print("Cortes de la narración:", [round(b[1], 2) for b in bounds], file=sys.stderr)
    _segs = iter([full[int(x * SR):int(y * SR)] for x, y in bounds])
    def _raw(text):
        return next(_segs), SR
    USED_VOICE = "archivo " + spec["narration_file"] + (f" (tempo {tempo})" if tempo != 1 else "")

import hashlib
CACHE = os.path.expanduser("~/.cache/minksoft_tts")
def _cached_raw(text):
    """Caché de la voz por (voz, velocidad, modelo, texto): repetir un render no vuelve a gastar caracteres de ElevenLabs."""
    if not voice.startswith("eleven:") or spec.get("narration_file"): return _raw(text)
    ajustes = (json.dumps(spec["eleven_settings"], sort_keys=True) + "|") if spec.get("eleven_settings") else ""
    key = hashlib.sha1(f"{voice}|{speed}|{spec.get('eleven_model', 'eleven_multilingual_v2')}|{ajustes}{text}".encode()).hexdigest()
    f = os.path.join(CACHE, key + ".npy")
    if os.path.exists(f): return np.load(f), SR
    a, sr = _raw(text); os.makedirs(CACHE, exist_ok=True); np.save(f, a.astype(np.float32)); return a, sr

def tts(text):
    s, sr = _cached_raw(text)
    assert sr == SR
    # recorta silencios de los extremos
    a = np.abs(s); idx = np.where(a > 0.01)[0]
    if len(idx): s = s[max(0, idx[0]-240): idx[-1]+480]
    return s.astype(np.float32)

def chunks(text, maxw=4):
    """Parte el texto a mostrar en subtítulos de 2-4 palabras respetando puntuación."""
    words = text.split()
    out, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) >= maxw or re.search(r"[.,;:?!…]$", w):
            out.append(" ".join(cur)); cur = []
    if cur: out.append(" ".join(cur))
    return out

TRANS_AUTO = AUD.get("trans_auto", ["zoom", "whip", "iris", "flash", "spin", "wipe"])
if spec.get("mood") == "misterio" and AUD.get("trans_auto_misterio"): TRANS_AUTO = AUD["trans_auto_misterio"]
CAMS = AUD.get("cams", ["zoom-in", "pan-der", "zoom-out", "sube", "pan-izq", "orbita"])
TSND = AUD.get("sonido_transiciones", {"glitch": "glitch", "flash": "shutter", "ninguna": None, "corte": None, "*": "whoosh"})
narr, scenes_out, sfx_events = [], [], []
t = 0.0
for i, sc in enumerate(spec["scenes"]):
    say = sc.get("say", "").strip()
    pre = float(sc.get("pre", 0.15 if i else 0.05))   # pausa antes de hablar
    post = float(sc.get("post", 0.30))                 # pausa después
    audio = tts(say) if say else np.zeros(int(SR*float(sc.get("dur", 2.0))), np.float32)
    adur = len(audio)/SR
    dur = pre + adur + post
    if "min_dur" in sc: dur = max(dur, float(sc["min_dur"]))
    narr.append(np.zeros(int(SR*pre), np.float32)); narr.append(audio)
    narr.append(np.zeros(int(round(SR*dur)) - int(SR*pre) - len(audio), np.float32))
    # subtítulos: reparto proporcional a caracteres dentro del audio
    caps = []
    cap_src = sc.get("caption", say)
    if cap_src and sc.get("captions", True):
        parts = chunks(cap_src, int(sc.get("cap_words", 4)))
        total = sum(len(p) + 3 for p in parts)
        c0 = t + pre
        for p in parts:
            cd = adur * (len(p) + 3) / total
            caps.append({"t": round(c0, 3), "d": round(cd, 3), "text": p}); c0 += cd
    # eventos (apariciones de elementos): repartidos dentro del habla
    n = int(sc.get("reveal", len(sc.get("items", sc.get("bars", [])))))
    ev = []
    if n:
        span = max(adur - 0.4, 0.5)
        for j in range(n):
            ev.append(round(t + pre + 0.25 + j * span / n, 3))
        sfx_events += [("pop", e) for e in ev]
    # v3: transición y cámara por defecto (rotan para que cada escena se vea distinta)
    sc = dict(sc)
    if i and "trans" not in sc:
        sc["trans"] = TRANS_AUTO[(i - 1) % len(TRANS_AUTO)]
    if "cam" not in sc:
        sc["cam"] = "fijo" if sc.get("type") == "viaje" else ("zoom-in" if i == 0 else CAMS[i % len(CAMS)])
        if AUD.get("cam_fuerza") and sc["cam"] != "fijo": sc["cam"] = {"tipo": sc["cam"], "fuerza": AUD["cam_fuerza"]}
    if i:
        tr = sc.get("trans", "")
        snd = TSND.get(tr, TSND.get("*"))
        if snd: sfx_events.append((snd, t))
    if sc.get("riser"): sfx_events.append(("riser_end", t + pre))
    if sc.get("type") == "viaje" and sc.get("desde"): sfx_events.append(("avion", t + 0.12 * dur, 0.65 * dur))
    if sc.get("sfx"): sfx_events.append((sc["sfx"], t + pre))
    scenes_out.append({**sc, "pre": pre, "start": round(t, 3), "dur": round(dur, 3), "events": ev, "caps": caps})
    t += dur

total = t
narration = np.concatenate(narr)
sf.write(os.path.join(d, "narration.wav"), narration, SR)

# ---------- música sintetizada (sin derechos de terceros) ----------
rng = np.random.default_rng(7)
bpm = float(spec.get("bpm", 112)); beat = 60 / bpm
N = int(SR * (total + 0.5)); tt = np.arange(N) / SR
music = np.zeros(N, np.float32)
mood = spec.get("mood", "tech")  # tech | misterio | epico
def musica_cine(total):
    """Atmósfera cinematográfica (marca Ganondark): drones graves, pads que respiran, brillo lejano y viento; sin percusión."""
    from scipy.signal import lfilter
    N = int(SR * (total + 0.5)); x = np.arange(N) / SR; out = np.zeros(N, np.float32)
    acordes = [[38, 45, 50, 53], [34, 41, 46, 50], [31, 38, 43, 46], [33, 40, 45, 49]]  # Rem · Sib · Solm · La
    dur = 9.0
    for k in range(int(total / dur) + 2):
        a0 = k * dur - 2.0; ch = acordes[k % 4]
        i0 = max(0, int(a0 * SR)); i1 = min(N, int((a0 + dur + 4.0) * SR))
        if i0 >= N: break
        seg = x[i0:i1] - a0; env = np.clip(seg / 3.0, 0, 1) * np.clip((dur + 4.0 - seg) / 3.0, 0, 1)
        sig = np.zeros(len(seg))
        for j, m in enumerate(ch):
            fr = 440 * 2 ** ((m - 69) / 12)
            det = 1 + 0.003 * (j - 1.5)
            sig += (np.sin(2 * np.pi * fr * det * seg) + 0.35 * np.sin(2 * np.pi * fr * 2.003 * seg) + 0.12 * np.sin(2 * np.pi * fr * 3 * seg)) * (0.55 if j == 0 else 0.3)
        sig *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * seg + k)
        out[i0:i1] += (sig * env * 0.08).astype(np.float32)
    sub = np.sin(2 * np.pi * 36.7 * x) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.05 * x)) * 0.10
    brillo = (np.sin(2 * np.pi * 880 * x) + np.sin(2 * np.pi * 1318.5 * x)) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.031 * x)) ** 4 * 0.012
    viento = lfilter([0.02], [1, -0.985], np.random.default_rng(3).standard_normal(N)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.09 * x)) * 0.5
    out += (sub + brillo + viento).astype(np.float32)
    # eco largo (sensación de sala grande)
    for dly, g in ((0.37, 0.35), (0.71, 0.22), (1.13, 0.14)):
        k = int(dly * SR); out[k:] += out[:-k] * g
    return out


def musica_epica(total, escenas):
    """Banda sonora épica y oscura (marca Ganondark, 2026-12-14): inspirada en el TONO de las bandas sonoras de fantasía oscura tipo Elden Ring,
    con composición propia (no copia melodías): coro sintetizado en re menor (i–VI–iv–V), cuerdas graves, arpa, campanas, timbales solo en los
    momentos marcados ("revelacion" o "percusion" en la escena) y destellos de «nebulosa» con reverberación larga. Acompaña a la voz, no compite."""
    from scipy.signal import fftconvolve
    N = int(SR * (total + 0.5)); x = np.arange(N) / SR; out = np.zeros(N, np.float32)
    rng2 = np.random.default_rng(11)
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    # intensidad por tiempo: sube hasta la escena "revelacion" y baja en el cierre
    rev = next((e["start"] for e in escenas if e.get("revelacion")), total * 0.72)
    inten = np.clip(0.3 + 0.7 * (x / max(rev, 1)) ** 1.4, 0, 1); inten[x > rev + 6] = np.clip(1 - (x[x > rev + 6] - rev - 6) / 8, 0.45, 1)
    for e in escenas:
        if "intensidad" in e: m = (x >= e["start"]) & (x < e["start"] + e["dur"]); inten[m] = float(e["intensidad"])
    from scipy.ndimage import uniform_filter1d
    inten = uniform_filter1d(inten, int(SR * 1.5)).astype(np.float32)
    def formante(f):  # vocal «ah»
        return np.exp(-((f - 700) / 260) ** 2) + 0.7 * np.exp(-((f - 1150) / 300) ** 2) + 0.25 * np.exp(-((f - 2800) / 500) ** 2) + 0.15
    def voz_coro(m, seg, dur):
        f0 = hz(m); y = np.zeros(len(seg))
        for det in (-0.006, 0.0, 0.0055):
            vib = 1 + 0.004 * np.sin(2 * np.pi * (5 + det * 200) * seg)
            for k in range(1, 14):
                fk = f0 * k
                if fk > 5000: break
                y += np.sin(2 * np.pi * fk * (1 + det) * seg * vib) * formante(fk) / k
        env = np.clip(seg / 1.4, 0, 1) * np.clip((dur - seg) / 1.6, 0, 1)
        return y * env
    def cuerda(m, seg, dur):
        f0 = hz(m); y = sum(np.sin(2 * np.pi * f0 * k * seg) * (0.8 / k) * np.exp(-k * 0.18) for k in range(1, 9))
        return y * np.clip(seg / 2.0, 0, 1) * np.clip((dur - seg) / 2.0, 0, 1)
    def arpa(m, L):
        t2 = np.arange(L) / SR; f0 = hz(m)
        return sum(np.sin(2 * np.pi * f0 * k * t2) * np.exp(-t2 * (1.8 + k * 1.3)) / k for k in range(1, 8))
    def campana(m, L):
        t2 = np.arange(L) / SR; f0 = hz(m)
        return sum(a * np.sin(2 * np.pi * f0 * r * t2) * np.exp(-t2 / d) for r, a, d in ((0.56, 0.5, 3.5), (0.92, 0.4, 2.5), (1.19, 0.3, 2.0), (1.71, 0.25, 1.5), (2.0, 0.35, 1.8), (2.74, 0.2, 1.0), (3.0, 0.15, 0.9), (4.07, 0.1, 0.6)))
    def timbal(L):
        t2 = np.arange(L) / SR
        return np.sin(2 * np.pi * (46 + 40 * np.exp(-t2 * 6)) * t2) * np.exp(-t2 * 2.2) + rng2.standard_normal(L) * np.exp(-t2 * 25) * 0.15
    prog = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]   # Rem · Sib · Solm · La (re menor)
    motivo = [62, 65, 64, 62, 57, 60, 58, 57, 62, 65, 67, 69, 67, 65, 64, 62]  # motivo propio, una nota por pulso (60 ppm)
    bar = 4.0
    for b in range(int(total / bar) + 2):
        a0 = b * bar; ch = prog[b % 4]
        i0 = int(a0 * SR); i1 = min(N, int((a0 + bar + 2.0) * SR))
        if i0 >= N: break
        seg = x[i0:i1] - a0; d = bar + 2.0; g = inten[i0:i1]
        out[i0:i1] += (sum(voz_coro(m, seg, d) for m in ch) * 0.05 * (0.4 + 0.6 * g)).astype(np.float32)
        out[i0:i1] += (cuerda(ch[0] - 12, seg, d) * 0.10 + cuerda(ch[0] - 24, seg, d) * 0.08).astype(np.float32)
        # arpa: arpegio suave cada medio pulso en los compases pares
        if b % 2 == 0:
            for j, m in enumerate([ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24]):
                k0 = int((a0 + j * 0.5) * SR); L = min(int(2.5 * SR), N - k0)
                if L > 0: out[k0:k0 + L] += (arpa(m, L) * 0.045).astype(np.float32)
        # melodía del motivo (coro solista) cuando la intensidad es alta
        for j in range(4):
            k0 = int((a0 + j) * SR); L = min(int(1.6 * SR), N - k0)
            if L <= 0 or inten[k0] < 0.6: continue
            sg = np.arange(L) / SR; out[k0:k0 + L] += (voz_coro(motivo[(b * 4 + j) % 16], sg, 1.6) * 0.035 * inten[k0]).astype(np.float32)
        if b % 4 == 0:  # campana grave al empezar cada frase
            k0 = i0; L = min(int(4 * SR), N - k0); out[k0:k0 + L] += (campana(38, L) * 0.05).astype(np.float32)
    # timbales solo donde la narrativa lo pide
    for e in escenas:
        if e.get("revelacion") or e.get("percusion"):
            for dt in ((0.0, 0.55, 1.1) if e.get("revelacion") else (0.0,)):
                k0 = int((e["start"] + dt) * SR); L = min(int(1.6 * SR), N - k0)
                if L > 0: out[k0:k0 + L] += (timbal(L) * 0.35).astype(np.float32)
    # destellos de nebulosa (granos agudos en pentatónica menor)
    for k in range(int(total * 3)):
        if rng2.random() > 0.35: continue
        k0 = int(k / 3 * SR); L = min(int(1.8 * SR), N - k0)
        if L <= 0: continue
        t2 = np.arange(L) / SR; m = rng2.choice([86, 89, 91, 93, 96, 98])
        out[k0:k0 + L] += (np.sin(2 * np.pi * hz(m) * t2) * np.sin(np.pi * t2 / (L / SR)) ** 2 * 0.012).astype(np.float32)
    out += (np.sin(2 * np.pi * 36.7 * x) * 0.06 * (0.5 + 0.5 * inten)).astype(np.float32)  # pedal grave de re
    # reverberación de catedral (respuesta al impulso sintética de 3,5 s)
    L = int(3.5 * SR); ir = rng2.standard_normal(L) * np.exp(-np.arange(L) / SR * 2.0); ir[0] = 1.0; ir /= np.abs(ir).sum() / 6
    wet = fftconvolve(out, ir)[:N].astype(np.float32)
    return (out * 0.55 + wet * 0.45).astype(np.float32)

prog = {"tech": [[57,60,64],[53,57,60],[48,52,55],[55,59,62]],
        "misterio": [[57,60,64],[57,60,65],[53,57,60],[52,56,59]],
        "epico": [[50,53,57],[46,50,53],[48,52,55],[45,49,52]], "cine": [[57,60,64]]*4, "cine_epico": [[57,60,64]]*4}[mood]
f = lambda m: 440 * 2 ** ((m - 69) / 12)
bar = beat * 4
def lp(x, a):
    y = np.empty_like(x); acc = 0.0
    # filtro de un polo (vectorizado por bloques sencillos)
    from scipy.signal import lfilter
    return lfilter([1-a], [1, -a], x).astype(np.float32)
for b in (range(0) if mood in ("cine", "cine_epico") else range(int(total / bar) + 2)):
    ch = prog[b % 4]; s0 = int(b * bar * SR); s1 = min(N, int((b+1) * bar * SR))
    if s0 >= N: break
    seg = tt[s0:s1] - b*bar
    pad = sum(np.sign(np.sin(2*np.pi*f(m)*seg)) * 0.5 + np.sin(2*np.pi*f(m+12)*seg)*0.3 for m in ch)
    env = np.minimum(1, seg/0.4) * np.minimum(1, (bar - seg)/0.3)
    music[s0:s1] += (pad * env * 0.05).astype(np.float32)
    bass = np.sin(2*np.pi*f(ch[0]-12)*seg) * 0.22 * (np.exp(-(seg % (beat*2))*3))
    music[s0:s1] += bass.astype(np.float32)
music = lp(music, 0.85)
if mood == "cine": music = musica_cine(total)[:N]
if mood == "cine_epico": music = musica_epica(total, scenes_out)[:N]
for kb in (range(0) if mood in ("cine", "cine_epico") else range(int(total / beat) + 1)):
    s0 = int(kb * beat * SR)
    if s0 >= N: break
    L = min(int(0.25*SR), N - s0); x = np.arange(L)/SR
    if kb % 2 == 0 or mood == "epico":
        music[s0:s0+L] += (np.sin(2*np.pi*(45 + 90*np.exp(-x*30))*x) * np.exp(-x*12) * 0.45).astype(np.float32)
    h0 = int((kb + 0.5) * beat * SR)
    if h0 < N:
        Lh = min(int(0.05*SR), N-h0)
        music[h0:h0+Lh] += (rng.standard_normal(Lh) * np.exp(-np.arange(Lh)/SR*90) * 0.06).astype(np.float32)
LOOP = bool(spec.get("loop") or (spec["scenes"] and spec["scenes"][-1].get("loop")))
if LOOP:  # final en bucle: sin desvanecer la música para que el salto al inicio no se note
    fade = int(SR*0.12); music[-fade:] *= np.linspace(1, 0.6, fade); music[:int(SR*0.04)] *= np.linspace(0.6, 1, int(SR*0.04))
else:
    fade = int(SR*1.2); music[-fade:] *= np.linspace(1, 0, fade)
    music[:int(SR*0.3)] *= np.linspace(0, 1, int(SR*0.3))
music /= max(1e-6, np.abs(music).max()); music *= 0.9
sf.write(os.path.join(d, "music.wav"), music, SR)

# ---------- efectos ----------
sfx = np.zeros(N, np.float32)
def put(sig, at):
    s0 = int(at*SR); L = min(len(sig), N - s0)
    if L > 0: sfx[s0:s0+L] += sig[:L]
def whoosh():
    L = int(0.35*SR); x = np.arange(L)/SR
    n = rng.standard_normal(L).astype(np.float32)
    from scipy.signal import lfilter
    n = lfilter([0.3], [1, -0.7], n)
    return (n * np.sin(np.pi * x / 0.35) ** 2 * 0.5).astype(np.float32)
def pop():
    L = int(0.12*SR); x = np.arange(L)/SR
    return (np.sin(2*np.pi*(900 - 2500*x)*x) * np.exp(-x*40) * 0.5).astype(np.float32)
def ding():
    L = int(0.9*SR); x = np.arange(L)/SR
    return ((np.sin(2*np.pi*1318*x) + 0.5*np.sin(2*np.pi*1975*x)) * np.exp(-x*5) * 0.35).astype(np.float32)
def boom():
    L = int(0.8*SR); x = np.arange(L)/SR
    return (np.sin(2*np.pi*(40 + 60*np.exp(-x*8))*x) * np.exp(-x*4) * 0.9).astype(np.float32)
def glitch():
    L = int(0.25*SR)
    sq = np.sign(np.sin(2*np.pi*np.repeat(rng.integers(200, 1200, 10), L//10 + 1)[:L]*np.arange(L)/SR))
    return (sq * 0.15).astype(np.float32)
def shutter():
    L = int(0.18*SR); x = np.arange(L)/SR
    n = rng.standard_normal(L).astype(np.float32)
    return (n * (np.exp(-x*60) + 0.6*np.exp(-np.maximum(0, x-0.07)*70)*(x > 0.07)) * 0.35).astype(np.float32)
def impact():
    b = boom(); L = len(b); x = np.arange(L)/SR
    return (b + rng.standard_normal(L) * np.exp(-x*14) * 0.35).astype(np.float32)
def riser(D=1.0):
    from scipy.signal import lfilter
    L = int(D*SR); x = np.arange(L)/SR
    n = lfilter([0.25], [1, -0.6], rng.standard_normal(L)).astype(np.float32)
    tone = np.sin(2*np.pi*(200*x + 400*x*x/D))
    return ((n*0.5 + tone*0.12) * (x/D)**2 * 0.6).astype(np.float32)
def avion(D=3.0):
    from scipy.signal import lfilter
    L = int(D*SR); x = np.arange(L)/SR
    n = lfilter([0.08], [1, -0.92], rng.standard_normal(L)).astype(np.float32)
    env = np.sin(np.pi*x/D)**1.5
    return (n * env * 0.9 * (1 + 0.3*np.sin(2*np.pi*0.7*x))).astype(np.float32)
def golpe_grave():
    L = int(2.2*SR); x = np.arange(L)/SR
    return (np.sin(2*np.pi*(32 + 25*np.exp(-x*3))*x) * np.exp(-x*1.6) * 0.8 + rng.standard_normal(L) * np.exp(-x*6) * 0.05).astype(np.float32)
def swell():
    from scipy.signal import lfilter
    L = int(1.2*SR); x = np.arange(L)/SR
    n = lfilter([0.15], [1, -0.85], rng.standard_normal(L)).astype(np.float32)
    return (n * (x/1.2)**2.5 * np.exp(-np.maximum(0, x-1.05)*30) * 0.7).astype(np.float32)
lib = {"golpe_grave": golpe_grave, "swell": swell, "whoosh": whoosh, "pop": pop, "ding": ding, "boom": boom, "glitch": glitch, "shutter": shutter, "impact": impact}
for ev in sfx_events:
    if not ev: continue
    name, at = ev[0], ev[1]
    if name == "riser_end": put(riser(1.0), max(0, at - 1.0))
    elif name == "avion": put(avion(max(1.0, ev[2])), at)
    elif name in lib: put(lib[name](), at)
sf.write(os.path.join(d, "sfx.wav"), sfx, SR)

json.dump({"total": round(total, 3), "fps": int(spec.get("fps", 30)), "scenes": scenes_out,
           "meta": {k2: v for k2, v in spec.items() if k2 != "scenes"}},
          open(os.path.join(d, "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"OK duración total {total:.2f}s, escenas {len(scenes_out)}, voz {USED_VOICE}")
if total > AUD.get("duracion_max", 38):
    print(f"AVISO: {total:.1f}s es largo para la marca {MARCA} (máximo {AUD.get('duracion_max', 38)} s); recorta frases o escenas.")
