# Archivos del Abismo 001 · «El libro que jamás debiste leer» (cómo se hizo)
**Para videos nuevos usa `../../3d/LEEME.md`**, que convirtió esto en piezas reutilizables. Los escenarios se mudaron allí; aquí quedan el montaje y el sonido originales, solo como registro.
No usa el motor compartido para la imagen: cada toma es un escenario 3D (Blender/Cycles en CPU) y el montaje es propio.
1. **Voz:** `voz.py` → `tools/video/build_audio.py` + `ganondark/subtitulos.py alinear|corregir` (voz GANONDARK, velocidad 0,92).
2. **Tomas:** `python3 -m venv ~/bl && ~/bl/bin/pip install bpy opencv-python-headless pillow scipy`. Rutas esperadas: guiones en `~/rey/b`, salida en `~/rey/out`, voz en `~/rey/v`. `cola.sh` + `cola2.sh` hacen las 23 imágenes (~2 h con 2 núcleos). Para probar: `p=30 s=32` (menos de 1 min por toma). Cada toma guarda color lineal, profundidad y máscaras.
3. **Mano:** `npm pack @webxr-input-profiles/assets` (licencia MIT) en `~/rey/mod`. **Letra manuscrita:** `@fontsource/la-belle-aurore` (OFL). Cinzel, Inter y Playfair salen de las fuentes del motor, convertidas a ttf.
4. **Sonido:** `sonido.py` (música y efectos sintetizados, mezcla estéreo).
5. **Montaje:** `montaje.py t0 t1 salida.mp4` (30 cuadros/s; `fotos` para revisar). Unir con ffmpeg y `volume=1.6dB,alimiter=limit=0.82`.

**El Signo** (`signo.py`) es diseño propio. Aparece siete veces: visibles en el lacre, la pared, la mano y el broche del Rey; ocultos en la página reflejada en la pupila (0:01), la sombra de la reja en el suelo de la biblioteca (0:02-0:05) y las estrellas negras sobre el lago (0:35-0:41). En ningún otro plano.
