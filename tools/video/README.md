# Videos MinkSoft (Reels / TikTok / Shorts)

Pipeline 100 % en la nube: guion → voz (Kokoro TTS, local) → animación HTML (Playwright) → mezcla (ffmpeg).
Resultado: MP4 1080x1920, 30 fps, H.264 High 4.2 (CRF 14, preset slow, BT.709, hasta 20 Mbps) + AAC 192k 48 kHz, ~-14 LUFS. Calidad alta para que Instagram/TikTok no la degraden. Música y efectos sintetizados (sin derechos de terceros).

## Arquitectura en 3 capas (desde 2026-12-14, pedido del usuario)
Un solo repositorio para todas las marcas (MinkSoft, Ganondark…), sin duplicar recursos:
1. **MOTOR COMPARTIDO** (`tools/video/`): `build_audio.py` (voz con caché, tiempos, música, efectos), `render.js` (Playwright), `template.html` (composición: capas, cámara, transiciones, subtítulos, efectos), `mix.sh`, `unir_tramos.sh`, `melodia.py`, `snap.js` y `biblioteca.js` (acceso a la biblioteca y a los perfiles).
2. **BIBLIOTECA COMPARTIDA** (`tools/video/biblioteca/`): todo recurso reutilizable, con metadatos en `catalogo.json` (id, tipo, categoría, etiquetas, archivo, fuente, URL, licencia, atribución, fecha, formato, resolución). Cualquier marca puede usar cualquier asset:
   - `escenas/vectoriales.js` (antes `scenes.js`: escenarios ilustrados planos), `escenas/cine.js` (escenarios cinematográficos en canvas: `cine_estudio`, `cine_pergamino`, `cine_grabado`, `cine_nebulosa`, `cine_cohete`, `cine_luna`, `cine_oceano[:capsula]`, `cine_transmision`, `cine_abismo`), `personajes/vectoriales.js` (antes `characters.js`), `fuentes/` (Cinzel, Playfair Display, Inter; OFL), `datos/` (mapas), `imagenes/`, `texturas/`, `sonidos/` (archivos registrados) y los efectos sintetizados de `melodia.py`.
   - Buscar: `python3 biblioteca/buscar.py luna`. Agregar (foto NASA, grabado de Wikimedia, imagen subida por el usuario): `python3 biblioteca/agregar.py --archivo … --id … --tipo imagen --categoria … --etiquetas … --fuente … --url … --licencia … --atribucion …` (copia el archivo, calcula formato/resolución/sha1 y rechaza duplicados). Usar en un video: `"bg":"img:<id>"`. Solo dominio público o licencias libres; nunca retratos fotográficos de personas reales encontrados en internet. Desde la nube, `upload.wikimedia.org` e `images.nasa.gov` están bloqueados hasta que el usuario los permita en claude.ai → Configuración → Capacidades; mientras tanto, imágenes subidas al chat.
   - Escenario nuevo de canvas: en `escenas/cine.js` con `ESCENAS.registrar(nombre, (o, ctx, id) => ({ draw(lt, t) {…} }))` y su entrada en `catalogo.json`.
3. **PERFILES DE MARCA** (`tools/video/marcas/<marca>/`): identidad independiente. `marca.json` → `defaults` (voz, velocidad, fps, música…), `audio` (transiciones automáticas, cámaras, fuerza de cámara, sonido de cada transición, duración máxima) y `visual` (marca de agua, cierre, animación de texto, flash, efectos fijos); `tema.css` → paleta, tipografías, composición de cada tipo de escena, subtítulos y gradación de imágenes; más sus archivos propios (logos).
   - `"marca":"ganondark"` en el JSON global elige el perfil; sin el campo = `minksoft` (sale idéntico a antes: comprobado píxel a píxel el 2026-12-14).
   - Compartir assets no comparte identidad: la misma foto de la NASA sale con colores y tipografía corporativos en MinkSoft y con gradación oscura y Cinzel en Ganondark.

### Marca Ganondark (canal de misterios; `marcas/ganondark/`) — estándar audiovisual del 2026-12-14
Exploración de los misterios de la humanidad y del universo; la estética gira alrededor del **espacio profundo** (documentales de astronomía, ciencia ficción sofisticada, horror cósmico). Paleta: negro obsidiana `#09090D` (domina), carbón `#191820`, violeta oscuro `#382342` (profundidad), dorado antiguo `#B79A62` (solo acentos: títulos, líneas, símbolos), blanco hueso `#E5DED0`.
- **Voz propia**: ElevenLabs «Ganondark» (`eleven:DDyMXX97XgrNnGh9hobt`), estabilidad 0,55 y estilo 0,15 (grave, madura, pausada, sin teatralidad). Nunca la voz de MinkSoft.
- **Banda sonora** `"mood":"cine_epico"`: épica oscura de composición propia (inspirada en el tono de la fantasía oscura tipo Elden Ring, sin copiar melodías): coro sintetizado en re menor (i–VI–iv–V), cuerdas graves, arpa, campana grave, destellos de «nebulosa» y reverberación de catedral; intensidad que sube hasta la escena `"revelacion":true` (timbales) y baja en el cierre; `"percusion":true` en una escena = un golpe de timbal. Volumen de música del perfil: `musica_volumen` 0,3 (MinkSoft 0,16), con compresión lateral bajo la voz. `"mood":"cine"` = atmósfera sin melodía.
- **Sigilo**: `marcas/ganondark/sigilo.svg` (triángulo con círculos en razón áurea y ojo de Horus; no reproduce la Trifuerza de Nintendo). Discreto junto a «GANONDARK» en la marca de agua; grande solo en el cierre. Serie editorial por defecto: «Expediente Abismo · NNN».
- **Tipografía**: Cinzel en títulos (dígitos de Playfair), Inter en subtítulos con sombra suave, sin recuadros ni karaoke.
- **Cámara y montaje**: movimientos lentos (`cam_fuerza` 0,45), parallax interno de los escenarios, niebla, grano, polvo; transiciones `fundido`, `negro`, `foco`, `destello`. Prohibido: barridos rápidos, glitch, confeti, tarjetas, personajes caricatura, vectores planos.
- **Un plano por acción y nada estático** (regla del usuario, 2026-12-15): cada acción o detalle que nombre el guion tiene su propia cinemática (si dice «forjaron espadas, leyeron las estrellas, devoraron las cosechas», se ven la forja, las estrellas y las cosechas); ningún plano dura más de ~5 s sin cambiar (si la narración es larga, se parte en varios planos o el plano tiene una acción que avanza); si falta el escenario de un detalle, se crea. Técnica: si una frase de la voz narra varias acciones, se parte en varias escenas. Lo ideal es escribir un `say` por acción; si la voz ya está generada, se puede partir la escena en `timeline.json` (copias con `start`/`dur` en las micropausas de la voz, `say` vacío desde la segunda) sin volver a pagar la voz: ver «Expediente 002 v2».
- **Composiciones** (biblioteca, cualquier marca): `"bg":"mosaico:A|B|C|D"` (cuadrícula 2×2 de escenarios de canvas con líneas, ideal para el gancho con una pregunta grande) y `"bg":"dividida:A|B|Etiqueta A|Etiqueta B"` (mitad superior e inferior, p. ej. «1865 · Novela» / «1969 · Apolo 11»). Solo admiten escenarios `cine_*`.
- **Escenarios** (biblioteca, `escenas/cine.js`): espacio `cine_cosmos`, `cine_nebulosa`, `cine_luna`, `cine_tierra`, `cine_portal`; historia `cine_estudio[:vacio]`, `cine_pergamino:<título>|calculos`, `cine_grabado`, `cine_transmision`; exploración `cine_capsula`, `cine_cohete`, `cine_oceano[:capsula]`; horror `cine_abismo`; antigüedad y religión `cine_montana`, `cine_gigante`, `cine_cueva`, `cine_forja`, `cine_astrologo`, `cine_cosecha`, `cine_aldea` (siluetas reutilizables `vigilante()` y `personaSil()` en cine.js); mar y desapariciones (2026-12-15) `cine_faro[:apagado|encendido|barco|tres|cosmos]`, `cine_carta` (carta náutica de Escocia), `cine_desembarco`, `cine_camarote`, `cine_reloj[:segundo en que se detiene|anda]`, `cine_percha`, `cine_diario:a/b/c[|borra]`, `cine_pizarra:a/b/c`, `cine_muelle`, `cine_ola`; repetición, memoria y percepción (2026-12-15) `cine_pasillo:eco|puertas|bifurca|cosmos|vacio`, `cine_lampara`, `cine_silla`, `cine_sombra`, `cine_espejo:retardo|infinito`, `cine_espejos:<total>/<encendidos>`, `cine_disposicion:patio|salon|olvido`, `cine_virtual`, `cine_mente:forma|error`, `cine_reloj:doble` (silueta única reutilizable `doble()`); época medieval y baile (2026-12-16) `cine_calle:sola|pies|esposo|grupo|caida`, `cine_plaza:vista|multitud|tablado|musicos|crece|silencio`, `cine_sangre`, `cine_carretas`, `cine_zapatos`, `cine_quietos`, `cine_velas`, `cine_registro`, `cine_pan`, `cine_cuenco`, `cine_puerta`, `cine_sombras:una|muchas`, `cine_santo:hilos|sueltos|perdon`, `cine_santuario:llegada|rito`, `cine_danza` (personas articuladas reutilizables `danza()`; casas `casaEntramado()`; `catedral()`). Cada plano debe corresponder a lo que se narra (si se habla de un agujero negro, se ve un agujero negro): si falta, se crea en `cine.js` y se registra en el catálogo. Fotos de la NASA y grabados reales: registrarlos con `agregar.py` cuando la red lo permita o el usuario los suba (fuente y licencia en el catálogo). Flautista de Hamelín (2026-12-16): `cine_hamelin:salen|vacia|cerca|silencio`, `cine_villa`, `cine_ratas`, `cine_bolsa`, `cine_manuscrito:borra|vuelven`, `cine_flautista[:pergamino]`, `cine_ninos130`, `cine_colina:camino|pregunta|derrumbe|ronda`, `cine_vitral`, `cine_exodo`, `cine_reclutador`, `cine_crecen`, `cine_mapa_este`, `cine_estela`.

#### Narrativa Ganondark (desde 2026-12-14, pedido del usuario; no aplica a MinkSoft)
Títulos, ganchos, entrega directa del video (sin aprobación previa del guion desde 2026-12-16) y registro de resultados: `ganondark/EDITORIAL.md`, que manda si algo se contradice.
Un narrador que conduce al espectador hacia lo desconocido, no una lista de curiosidades. Fórmula: **imágenes inquietantes + narración profunda + información real + preguntas que despierten la imaginación**. Misterio inteligente: oscuro, elegante y envolvente, sin terror exagerado ni frases artificialmente dramáticas.
- **Aperturas**: nunca «Hoy vamos a hablar de…», «¿Sabías que…?», «En este video…», «Hay un misterio…» ni «La historia comienza…». Abrir dentro de una situación intrigante, distinta en cada historia (p. ej. el piloto: «Faltaban treinta y ocho años para el primer avión… y alguien ya había enviado a tres hombres a la Luna»).
- **Cinco fases**: 1) el misterio (primeros 3 s: pregunta o afirmación intrigante); 2) el contexto (escenario histórico, científico o narrativo); 3) el descubrimiento (hechos, evidencias, teorías); 4) la revelación (el dato clave o qué sabemos realmente); 5) la incertidumbre (reflexión o pregunta abierta; no todo misterio se resuelve).
- **Cierres variados**: nunca «¿Tú qué crees?» de cajón; la pregunta final nace de la historia (p. ej. «¿Qué idea de hoy… estará esperando su turno?»).
- **Voz y ritmo**: escrito para el oído: frases cortas y bien construidas, pausas con «…», énfasis en palabras clave, transiciones naturales; unas 140-150 palabras para 55-65 s con la voz GANONDARK.
- **Tono según el tema**: universo → inmensidad e insignificancia humana; civilizaciones antiguas → antigüedad y descubrimiento; desapariciones → incertidumbre; Lovecraft → horror cósmico; psicología → preguntas sobre percepción y conciencia.
- **Rigor**: distinguir siempre hechos documentados, evidencia científica, hipótesis, interpretaciones religiosas, leyendas, teorías especulativas y ficción. No inventar testimonios, documentos ni hallazgos; nada de conspiraciones como hechos ni preguntas engañosas que den por demostrado lo que es hipótesis. Temas de salud mental o religión: con respeto, sin estigmatizar ni burlarse de creencias.
- **Imagen al servicio de la frase**: cada escena refuerza una frase concreta (universo → galaxias, nebulosas, agujeros negros; civilizaciones → ruinas, templos, manuscritos; psicología → escenas simbólicas; religión → manuscritos, arquitectura, arte; desapariciones → escenarios, mapas, océanos). No rellenar con espacio genérico. Usar composiciones cinematográficas, **mosaicos 2×2 con una pregunta grande** (estilo de los reels virales de misterio) y **pantallas divididas**.
- **Entrega de cada guion**: título, gancho, narración completa con pausas y énfasis, distribución de escenas con tiempos, descripción visual por escena, texto en pantalla, música y efectos, pregunta final y fuentes. Sin plantilla de frases repetidas: cada historia con personalidad propia.
- **Estructura**: apertura 0-5 s (imagen impactante + pregunta o afirmación), contexto 5-15 s, desarrollo 15-40 s, revelación 40-50 s (`"revelacion":true`), cierre con pregunta. La duración se adapta a la historia (55-70 s), sin alargar.
- Tipos de escena útiles: `capitulo` (`numero` + `text` + `sub`), `cita` (`text` + `autor`), `rotulo` en cualquier escena, `compare` sin tarjetas.
- Ejemplo: `ejemplo_ganondark.json` (piloto Julio Verne, 67 s). Historial: `~/mm/ganondark/HISTORIAL.md`.
- Transiciones y efectos del motor (todas las marcas): `fundido`, `negro`, `foco`, `destello`; `fx`: `niebla`, `grano`, `rayos`, `brasas`. Sonidos nuevos en `melodia.py`: `reloj`, `papel`, `viento`. Desde 2026-12-15 también `reloj_para` (tic-tac que se detiene), `sirena` (bocina de vapor), `ola` (rompe a 1,5 s), `tiza`, `pasos`, `interruptor`, `crujido`, `murmullo`, `cristal`, `campanada`, `pulso`, `choque`, `zapateo`, `gentio`, `danza` (tamboril y flauta, melodía propia), `burbujas`, `martillo`, `carreta`, `gotas`, `soplo` y `caida`. `"niebla_fuerza"` global (1 por defecto) baja la niebla fija cuando lava el contraste (0,3 en el expediente 003). Composición con imagen protagonista abajo: `"css":".scene.statement,.scene.stat{justify-content:flex-start;padding-top:40px}"` deja el texto arriba. Render más rápido: `--tramo k/8`, dos tramos en paralelo en un mismo comando (~5 min por pareja). Ejemplo: `ejemplo_ganondark_003.json`. Desde 2026-12-16 también `flauta`, `flauta_corta`, `flauta_adios`, `ratas`, `moneda`, `pasitos` (niños caminando), `derrumbe`.
- **Caché de voz**: `build_audio.py` guarda cada frase de ElevenLabs en `~/.cache/minksoft_tts` (por voz, velocidad, modelo, ajustes y texto): repetir un render no gasta caracteres.

## Uso
```bash
bash tools/video/setup.sh                       # una vez por sesión (~1 min)
export KOKORO_DIR=$HOME/kokoro
mkdir -p ~/v1 && $EDITOR ~/v1/video.json        # guion (ver formato)
python3 tools/video/build_audio.py ~/v1          # voz, timeline, música, efectos
node tools/video/render.js ~/v1 --frames 1,5,9   # PNG de prueba: REVISARLOS antes del render completo
node tools/video/render.js ~/v1                  # video sin audio (~2.5 s de render por s de video)
bash tools/video/mix.sh ~/v1 ~/v1/final.mp4      # mezcla y MP4 final
```

## video.json
```json
{"voice":"piper:es_ES-davefx-medium","speed":1.0,"bg":"map","focus":"bogota","floats":[],"mood":"tech|misterio|epico","bpm":112,"tag":"Dato curioso",
 "css":"(opcional, CSS extra)",
 "scenes":[{"type":"hook","emoji":"🤯","text":"Texto con *dorado* y _celeste_","say":"Lo que dice la voz","caption":"(opcional) subtítulo escrito si say usa pronunciación fonética","sfx":"boom|ding|glitch"}]}
```
**Voz por defecto (desde 2026-11-26, elegida por el usuario): ElevenLabs «Alberto Rodríguez»** → `"voice":"eleven:Alberto Rodríguez","voice_fallback":"piper:es_ES-davefx-medium"`. Necesita la variable `ELEVENLABS_API_KEY` y acceso de red a `api.elevenlabs.io`; build_audio.py busca la voz por nombre (biblioteca propia y luego pública, y la agrega a la cuenta) o acepta su `voice_id`. Si falta la clave o la red, usa automáticamente `voice_fallback` y lo dice al final (`voz ... (respaldo)`): en ese caso avísale al usuario. Con ElevenLabs se pueden escribir nombres en inglés tal cual (Nvidia, Bluetooth), aunque conviene oír el resultado.
**Narración grabada aparte** (p. ej. el usuario la genera a mano en ElevenLabs y la sube al chat): copia el MP3 a la carpeta del video y usa `"narration_file":"voz.mp3"` (opcional `"narration_tempo":1.1` para acelerar sin cambiar el tono y `"narration_cuts":[...]` con el fin de cada frase en segundos, ya con el tempo). Sin cuts, build_audio.py parte el audio en las pausas que mejor encajan con cada `say`; revisa los cortes que imprime (con `ffmpeg -af silencedetect=noise=-38dB:d=0.25`) y corrígelos con `narration_cuts` si hace falta.
Respaldo y voz anterior (2026-11-20): `"voice":"piper:es_ES-davefx-medium"`, `"speed":1.0` — masculina, acento español (Piper, se instala con setup.sh).
Otras: `piper:es_MX-ald-medium` (México), Kokoro `ef_dora` (femenina, la anterior), `em_alex`, `em_santa`. Con Piper conviene escribir en `say` los anglicismos como se pronuncian: "Blútuz", "Áutluk", "Tims", "Radio Uáier", "inteligencia artificial" en vez de "IA".
Escribe `say` como se pronuncia ("punto com", "Mink Soft", "inteligencia artificial", números en palabras si son raros) y pon `caption` con la forma escrita.

Campos comunes de escena: `say`, `caption`, `captions:false`, `cap_words`, `pre`, `post`, `min_dur`, `sfx`, `emoji`, `hero`, `bg`, `floats`, `onseek` (JS: `el, lt, sc`).

### Escenarios ilustrados (desde 2026-11-26, pedido del usuario: PRIORIDAD)
El usuario no quiere más el fondo azul cuadriculado: **cada escena debe ir sobre un escenario ilustrado** que muestre el lugar o la situación de la que se habla (como un decorado), con la paleta de la marca y animación propia. Están en `biblioteca/escenas/vectoriales.js` (SVG vectorial, sin internet) y se usan con `"bg":"<nombre>"`:

| bg | escenario | úsalo para |
|---|---|---|
| `vikingo` | fiordo con montañas nevadas, aurora, nieve cayendo y un barco vikingo con su vikingo | historia antigua, nombres de origen nórdico (Bluetooth), exploración |
| `montanas` | montañas nevadas, pinos, cabaña con humo, aurora y nieve | invierno, naturaleza, lugares remotos, "aislado" |
| `oficina` | oficina de noche: ventana con ciudad, reloj, CRT con código, lámpara, café | trabajo, empresas, productividad, años 2000 |
| `casa` | sala de noche: sofá, lámpara, router wifi con luces, laptop | internet en casa, consumidores, compras desde el sofá |
| `tienda[:TEXTO]` | fachada de tienda con toldo, vitrina con productos y letrero de neón (TEXTO, p. ej. `tienda:CYBER MONDAY`) | e-commerce, ofertas, comercio |
| `bodega` | centro logístico: estanterías, banda transportadora con cajas, dron de reparto | envíos, inventario, logística, Amazon |
| `espacio` | la Tierra girando, satélite en órbita, Luna, estrellas fugaces | satélites, internet global, futuro, escala mundial |
| `oceano` | fondo del mar: cable submarino con pulsos de datos, peces, ballena, burbujas | cables de internet, curiosidades del océano |
| `boveda` | bóveda de seguridad con rueda que gira, teclado y láseres | ciberseguridad, contraseñas, bancos, protección |
| `garaje` | garaje al atardecer (palmera, casas), banco de trabajo con computador antiguo, bombillo | origen de empresas (Apple, Google, Amazon, HP), emprendimiento |
| `cielo` | cielo de día con nubes en movimiento, sol, avión y pájaros | "la nube", viajes, aviones, optimismo |
| `navidad` | mercado navideño de noche: árbol gigante con estrella, guirnaldas de bombillos, casetas de madera con techo nevado, nieve cayendo | Navidad, temporada de fin de año, eventos, "lo que prometía la publicidad" |
| `galpon` | bodega/galpón vacío: techo con huecos, bombillo que parpadea, mesas plegables casi vacías, baldes recogiendo goteras | decepción, "la realidad", lugares abandonados, promesas incumplidas |
| `miami` | ciudad de playa al atardecer (estilo Miami): sol, rascacielos con ventanas de neón, mar, arena, paseo con neón rosado, palmeras y gaviotas | videojuegos, entretenimiento, Florida/EE. UU., verano, lanzamientos |
| `hotel` | habitación de hotel de noche: ventana con ciudad, TV en la pared con código y un stick conectado, cama, lámpara, celular y letrero «NO MOLESTAR» | hackeos, filtraciones, viajes, trabajo remoto |
| `observatorio` | observatorio en la montaña de noche: Vía Láctea, cúpula con telescopio que se mueve, estrellas fugaces, portátil con código y telescopio en primer plano | astronomía, ciencia, descubrimientos, "investigar", observar datos |
| `bolsa` | bolsa de valores de noche: fachada con columnas y letrero «BOLSA», bandera gigante, pantalla con gráfica verde que sube y cinta de cotizaciones animada | inversiones, acciones, mercados, empresas que suben o caen |
| `barrio[:TEXTO]` | barrio tranquilo al atardecer: casa sencilla con ventanas encendidas y chimenea, árbol, cerca blanca, buzón (TEXTO opcional, p. ej. `barrio:1958`) y luciérnagas | vida sencilla, hogar, historias personales, "de dónde salió" |
| `biblioteca[:scan]` | biblioteca de noche: estanterías altas llenas de libros, ventanal en arco con luna, escalera, mesa con lámpara y libro abierto, páginas flotando; con `biblioteca:scan` un haz celeste recorre los libros (robots que copian textos) | libros, escritores, conocimiento, derechos de autor, IA que lee o copia contenido |
| `kuiper` | confines del sistema solar: Sol lejano a la izquierda, órbitas, Neptuno, cinturón de Kuiper y un mundo helado con retícula verde de «descubrimiento» en órbita excéntrica (dorada) | planetas, espacio profundo, hallazgos, "encontrar lo que nadie vio" |
| `colegio[:TEXTO]` | salón de clases de día: ventana con sol y nubes, pizarra verde con dibujos de tiza (TEXTO opcional escrito en la pizarra, p. ej. `colegio:PROHIBIDO`), reloj, escritorio del profesor con manzana y dos filas de pupitres (2026-12-14) | colegios, estudiantes, prohibiciones, aprender, nostalgia de la infancia |
| `columbiad` | el cañón lunar de Julio Verne (1865): noche con Luna enorme, campo, cañón gigante apuntando al cielo, humo y la bala-cápsula que sube hacia la Luna (2026-12-14) | Julio Verne, viajes a la Luna, predicciones, ciencia ficción antigua |
| `abismo` | oscuridad del fondo del mar o del cosmos con tentáculos que se mecen desde abajo, un ojo enorme que se abre y parpadea, y polvo verde (horror cósmico, diseño propio; 2026-12-14) | canal de misterio: enigmas, giros, preguntas finales, firma del canal |
| `sala_juegos[:cubo\|sensor]` | sala de día con TV gigante: en la pantalla un muñeco recoge monedas, guirnalda de luces, alfombra y, sobre el mueble, un cubito con cámara (`cubo`) o una barra de sensores (`sensor`) que proyecta un haz (2026-12-16). TV en y 670-1100: texto arriba con `"css":".scene.statement{justify-content:flex-start;padding-top:40px}"` | consolas, juegos con el cuerpo, familia, niños |
| `podio:A=45 %\|B=21 %\|C=13 %\|D=< 13 %=😢` | escalera de 4 puestos con reflectores y papelitos; cada puesto `Nombre=dato[=rótulo]` (el rótulo reemplaza «4.º» si el puesto no está confirmado). Personajes encima en x = 190, 410, 630, 850 · y = 862, 1012, 1152, 1332 (escala ~0.3) (2026-12-16) | rankings, ventas, quién ganó |
| `cementerio:NOMBRE\|2010 – 2017` | noche de luna con niebla y lápida grande con el nombre y los años, flor y árboles secos (2026-12-16) | productos que ya no existen, proyectos cancelados |
| `capitolio[:alerta]` | edificio de gobierno de noche: cúpula blanca iluminada, columnas, escalinata, bandera ondeando, faroles y reflectores que barren el cielo; con `capitolio:alerta` luces rojas de alerta que laten | gobiernos, leyes, regulación, agencias (NSA, Congreso), advertencias oficiales |

Reglas: cambia de escenario entre escenas (fundido automático) y elige el que mejor represente lo que dice esa escena; con un escenario activo la cuadrícula y los puntos se ocultan solos. Los fondos genéricos de abajo quedan como complemento (máximo 1-2 escenas por video). Si el tema necesita un lugar que no existe (p. ej. un desierto, un estadio, una fábrica), **agrégalo a `biblioteca/escenas/vectoriales.js`** siguiendo el mismo patrón (función que devuelve `{svg, upd(Q, lt, t)}` y entrada en `LIST`) y documéntalo en esta tabla. Con escenario, usa como máximo 2 `floats` para no recargar. Los textos ya traen sombra y recuadro oscuro para leerse sobre el escenario. Probar todos: `bg` de cada escena en un video de prueba y `render.js --frames`.

### Personajes ilustrados (desde 2026-11-26, pedido del usuario)
`biblioteca/personajes/vectoriales.js` dibuja personas, oficios y animales en el mismo estilo plano (SVG, paleta de la marca), con parpadeo y animaciones. Sirven para contar historias: un rey, una persona morena, un astronauta con o sin casco, un escarabajo, etc. Si el video habla de una persona concreta (p. ej. el CEO de una empresa), el usuario quiere que aparezca como personaje ilustrado (pedido del 2026-11-26): dale rasgos generales reconocibles (ropa típica, color de pelo, tono de piel) en el mismo estilo plano, con respeto y sin burla; nunca fotos. A las personas privadas involucradas en una noticia (no figuras públicas) muéstralas de forma anónima (p. ej. `espia` con gafas oscuras) y sin nombre. Ejemplo: video de Nvidia 2026-11-26 (`ceo` + `espia`).

Dos formas de usarlos en una escena:
- **Protagonista grande** sobre el texto (reemplaza al ícono 3D): `"hero":{"p":"astronauta","casco":false,"piel":"morena","pose":"saludar"}` o corto `"hero":"char:rey"`. Con personaje como hero, usa textos cortos (1-2 líneas).
- **Dentro de la escena** (encima del escenario, detrás del texto): `"chars":[{"p":"rey","x":230,"y":1330,"escala":0.6,"anim":"caminar","vel":90}, {"p":"escarabajo","x":850,"y":1300}]`. `x,y` = posición de los pies en el lienzo 1080x1920; `escala` ≈ 0.4-0.7 para personas (0.6 ≈ 450 px de alto) y 0.5-1 para animales; `voltear:true` lo mira al otro lado. Ubícalos donde no tapen el texto (laterales bajos, junto a un escenario o en escenas con poco texto) y revísalo en los fotogramas.

Opciones de personas:
- `p` (preset): `persona`, `mujer`, `ceo` (chaqueta de cuero negra), `espia` (gabardina, sombrero y gafas oscuras), `policia` (uniforme azul con gorra de visera e insignia dorada; `sombrero:"policia"`), `gamer` (camiseta roja, audífonos y control de videojuegos), `rey`, `reina`, `astronauta`, `vikingo`, `chef`, `doctor`, `cientifico`, `programador`, `hacker`, `ejecutivo`, `obrero`, `repartidor`, `estudiante`, `pirata`, `detective`, `astronomo` (chaqueta, gafas, barba corta y catalejo), `nino` y `nina` (niños con cabeza más grande; `cabeza:1.38` sirve para cualquier persona; úsalos con escala ~0.55; 2026-12-16), `juez` (toga negra, gafas, pelo canoso y mazo; genérico, 2026-12-13), `guerrero_vasija` (guerrero sin camisa con una vasija de barro en la cabeza; homenaje genérico al jugador «Let Me Solo Her», 2026-12-13; `sombrero:"vasija"` sirve para cualquier persona), `escritor_fantasia` (pelo y barba blancos, gafas, gorra y chaleco, con libro; creado para George R. R. Martin, 2026-12-13), `director_juegos` (traje negro y pelo negro; creado para Hidetaka Miyazaki, 2026-12-13), `guitarrista` (traje oscuro de 1900, barba larga negra y guitarra; creado para Francisco Tárrega, autor del vals del tono de Nokia, 2026-12-13), `julio_verne` (barba larga blanca, traje oscuro del siglo XIX, libro; 2026-12-14), `inversionista` (hombre mayor de pelo blanco, gafas grandes, cejas gruesas, traje gris con corbata roja y celular de tapa; creado para Warren Buffett, 2026-12-02).
- `piel`: `clara`, `media`, `trigueña`, `morena`, `oscura` (o un color #hex). `figura`: `hombre`/`mujer`.
- `pelo`: `corto`, `largo`, `rizado`, `afro`, `coleta`, `moño`, `calvo`; `color_pelo`: `negro`, `castaño`, `rubio`, `pelirrojo`, `canoso`, `blanco` (o #hex). `barba`: `corta`, `larga`, `bigote`, `no`.
- Ropa: `camisa`, `pantalon`, `zapatos` (#hex), `inferior`: `pantalon`/`falda`/`vestido`, `manga`: `corta`/`larga`; extras: `gafas` (`normal`/`grandes`/`proteccion`/`sol`), `cejas:"gruesas"`, `sombrero` (`vikingo`, `chef`, `casco_obra`, `gorra` — color con `color_gorra` (#hex), útil sobre fondos oscuros —, `policia`, `pirata`, `detective`), `corona` (`rey`/`reina`), `capa` (#hex), `bata`, `saco`, `corbata`, `chaqueta` (#hex, chaqueta abierta tipo cuero), `chaleco`, `panuelo` (#hex), `mochila`, `audifonos`, `capucha` (`atras`/`puesta`), `parche`.
- Astronauta: `casco:true|false`, `visor:true` (visor dorado que tapa la cara). Sin casco puede llevarlo en la mano: `"objeto":"casco"`.
- `pose`: `normal`, `saludar`, `señalar`, `celebrar`, `pensar`, `sostener`, `mostrar`. `expresion`: `feliz`, `sorpresa`, `serio`, `hablar` (boca animada). `anim`: `respirar` (por defecto), `caminar` (+`vel` px/s), `saltar`, `flotar` (astronautas), `hablar`.
- `objeto` en la mano: `cetro`, `laptop`, `caja`, `telefono`, `libro`, `lupa`, `escudo`, `cuchara`, `matraz`, `bandera`, `taza`, `catalejo`, `casco`, `tarjeta`, `corazon`, `control` (control de videojuegos), `camara` (cámara de fotos con lente), `zapato` (tenis dorado), `celular_tapa` (celular de tapa abierto), `guitarra` (guitarra clásica), `mazo` (mazo de juez), `celular_clasico` (celular de barra de los 2000 con pantalla verde y teclado, genérico y sin marca), `ninguno`.

Animales y criaturas (`p`): `escarabajo` (`color` para variar; `dorado` = escarabajo egipcio), `hormiga`, `abeja`, `mariposa`, `perro`, `gato`, `pajaro` (`anim:"volar"`), `robot` (`pose:"saludar"`), `pinguino`, `caballero` (caballero con armadura genérico, espada y escudo; `caido:true` lo tiende en el suelo, `anim:"atacar"` balancea la espada; ~520 de alto a escala 1; no copia a ningún personaje de videojuego; video de Elden Ring, 2026-12-13), `celular` (celular de teclas de los 2000, genérico y sin marca, ~640 de alto a escala 1: vibra con ondas doradas como si sonara; `anim:"quieto"` lo detiene y `pantalla:"texto"` cambia lo que dice la pantalla; creado para el video del tono de Nokia, 2026-12-13), `mascota_virtual` (mascota virtual de bolsillo de los 90: huevito celeste con cadena, pantalla LCD y 3 botones dorados, genérico y sin marca, con una criatura pixelada propia; `estado:"feliz"` salta, `"llama"` muestra «!» y vibra con ondas, `"muerto"` muestra una lápida pixelada; ~650 de alto a escala 1; creado para el video del Tamagotchi, 2026-12-14), `consola` (consola de torre genérica con carita, ~560 de alto; `color` para variar), `consola_cubo` (cubito con cámara, ~480) y `sensor_movimiento` (barra con cámaras sobre un pie, ~300 de alto y 620 de ancho): `estado:"feliz"|"triste"|"sorpresa"|"apagado"`, `corona:true`, `fantasma:true` (flota semitransparente), sin marcas ni logos; video de Xbox y el Kinect, 2026-12-16, `sonda` (sonda espacial estilo Voyager, diseño de la NASA de dominio público: antena parabólica blanca, cuerpo dorado con el disco de oro, brazo con 3 generadores, cámaras y magnetómetro; `senal:true` ondas doradas saliendo de la antena, `muda:true` sin ondas y luz roja; ~620 de alto a escala 1; video de la Voyager 1, 2026-12-14). También existe como `objeto:"mascota_virtual"` en la mano. Miran a la derecha; `voltear:true` los gira.

Si hace falta un personaje que no existe (p. ej. un dinosaurio, un faraón, un médico con tapabocas), **agrégalo a `biblioteca/personajes/vectoriales.js`**: un preset nuevo en `PRESETS` (combinando las piezas existentes) o una criatura nueva en `bicho()`, y documéntalo aquí. Para revisar: escena `custom` con varios `chars` y `render.js --frames`.

### Reglas v4 por métricas (desde 2026-12-09, OBLIGATORIO)
Revisión de Metricool (nov-dic 2026): entre el 36 % y el 63 % de la gente se iba en los primeros 3 s, el tiempo promedio visto era de 7-17 s en videos de ~39 s y no hubo comentarios. Los que mejor retuvieron hablaban de algo que la persona usa o conoce, con un giro (Bluetooth: 36 % se fue y el video se vio completo; Buffett/Apple: 42 % y más likes). Reglas:
- **Gancho legible en el cuadro 0**: el `hook` ya muestra toda la frase desde el primer cuadro con un golpe de escala (antes salía palabra por palabra; para volver a eso, `"palabras":true`). Máximo 6-9 palabras. Personajes del hook sin `entra` (ya están en pantalla en el cuadro 0), idealmente uno reaccionando (`expresion:"sorpresa"`). La voz arranca en 0 (`"pre":0`).
- **Tema cercano**: algo que el espectador tiene, usa o conoce + un giro. Si la noticia es lejana, cuéntala desde el «tú» (tu súper, tus datos, tu tienda).
- **30-36 s** con la estructura de 8 piezas (build_audio.py avisa si pasa de 38 s). Frases cortas.
- **Sin texto repetido**: los subtítulos se ocultan solos cuando ≥70 % de sus palabras ya están escritas en la escena (`"dedupe":false` global para desactivar, `"captions":true` en una escena para forzarlos). Escribe el texto en pantalla como la idea clave y deja que la voz cuente el resto.
- **Zona que tapa Instagram**: arriba (nombre de la cuenta y audio, y < ~180), a la derecha (botones, x > ~950 entre y ≈ 1000 y 1700) y abajo (pie, y > ~1550). El logo ahora va en y ≈ 196 y la escena empieza en y = 300 con margen derecho de 110. Personajes de preferencia a la izquierda o al centro-derecha (x ≤ 850). `tag` (etiqueta dorada) opcional: no la uses con escenarios que tienen letrero arriba (`tienda`).
- **CTA abierto (pedido del usuario el 2026-12-13):** cierra con «¿Qué te pareció? Déjalo en los comentarios», «¿Tú qué opinas? Déjalo en los comentarios» o «Comenta qué te pareció». **Nada de «Comenta 1 o 2» ni opciones numeradas** (antes: CTA de una palabra u opción, 2026-12-09).
- **Portada**: mix.sh guarda `<salida>_portada.jpg` (cuadro del inicio del gancho, ya completo y sin subtítulo); entrégala para subirla como portada del reel.
- **Hora sugerida**: publicar hacia las 10 a. m. (Bogotá); segunda opción 6 p. m. (Metricool, mejor hora de la audiencia).

### Estructura de 8 piezas (desde 2026-12-09, pedido del usuario: OBLIGATORIA)
Tomada de un reel de referencia con 27,7 mil likes y casi 6.000 comentarios («Todo video corto que la gente ve hasta el final tiene 8 piezas, siempre en el mismo orden»). Cada video sigue este orden:
1. **Gancho** (6-9 palabras, completo desde el cuadro 0).
2. **Introducción con promesa**: qué se lleva quien se quede, y anuncia el recorrido numerado («En 3 datos… y el tercero es para tu negocio»).
3. **Cuerpo 1** con `"paso":"1/3"`: un dato que no sabían.
4. **Bucle abierto 1** (frase distinta en cada video; ver «Variar el patrón»).
5. **Cuerpo 2** con `"paso":"2/3"`.
6. **Bucle abierto 2** (o ninguno: dato directo con corte seco; nunca «Y lo más loco…» de cajón).
7. **Cuerpo 3** con `"paso":"3/3"` y la lección.
8. **Llamada a la acción** abierta: «¿Qué te pareció? Déjalo en los comentarios» (sin «Comenta 1 o 2», pedido del usuario el 2026-12-13). **Sin final en bucle** (pedido del usuario el 2026-12-13: ningún video lleva bucle al final; el CTA se queda en pantalla ~3-4 s con `post` 1-1.6).
**Variar (pedido del usuario el 2026-12-13):** no todos los videos llevan el recorrido numerado («3 datos… y el 3.º es para tu negocio» + contador DATO 1/3): úsalo como máximo en 1 de cada 3 videos. En los demás, cuenta datos curiosos encadenados con bucles abiertos («Pero lo curioso es…», «Y lo más loco…»), sin contadores ni lección de negocio forzada (basta una frase final positiva). Ejemplo: Elden Ring v2.
**Mapa y personas:** el mapa muestra dónde ocurre algo; nunca pongas a una persona sobre el país de otra (en Elden Ring v1 George R. R. Martin salía sobre Japón): si es de otro lugar, muéstrala en otra escena.
`"paso":"k/n"` en una escena muestra encima del texto el contador «DATO k/n» con n barritas (la actual se llena); cambia la palabra con `"paso_label"` (por escena o global, p. ej. «Paso»). Ejemplo completo: `ejemplo_8piezas.json` (Spotify Wrapped, 2026-12-09).

### Retención v5 (desde 2026-12-09, pedido del usuario: OBLIGATORIO)
- **Serie «Tech en 30 segundos»**: `"serie":"Tech en 30 segundos"` en el JSON global pone un sello dorado encima del gancho (visible desde el cuadro 0 y en la portada). Menciónala en el copy y en el título de Shorts.
- **Voz 10 % más rápida**: `"speed":1.1` (ElevenLabs acepta hasta 1.2).
- **Subtítulos karaoke**: automáticos; la palabra que se está diciendo se pinta de dorado (el tiempo se reparte por la longitud de cada palabra del trozo). `"karaoke":false` global los apaga.
- **Bucle abierto a mitad** (segundo 10-15): una frase que adelante el giro («Pero lo peor vino después…», «Y aquí viene lo raro…»).
- **~~Final en bucle~~ (eliminado el 2026-12-13 a pedido del usuario: ningún video lleva bucle al final).** No uses `"loop":true` ni puentes que empalmen con el gancho; cierra con el CTA quieto unos segundos (`post` 1-1.6) y `confeti` o `luz`.

### Variar el patrón (desde 2026-12-14, pedido del usuario: OBLIGATORIO)
El usuario notó que la pieza 6 siempre decía «Y lo más loco es…» y que casi todos los videos arrancaban diciendo dónde pasó (mapa en la pieza 2): «si seguimos siempre el mismo patrón la gente se nos va a aburrir». Reglas:
- **Puentes (bucles abiertos) sin fórmula fija.** Prohibido repetir la frase puente de cualquiera de los 3 videos anteriores (revisa el historial del kit). Rota entre giros distintos: «Pero hay un detalle…», «Nadie lo vio venir…», «Aquí se torció todo…», «Ahora viene la parte que nadie cuenta…», «Y la respuesta no te va a gustar…», «¿Por qué?», «Pero un experto advierte…», o una pregunta al espectador. **En 1 de cada 3 videos, sin puentes**: el dato entra directo con un corte seco + sonido (`trans:"corte"` o `glitch` y un `sfx`).
- **Apertura variada.** No siempre «nació en / pasó en» en la pieza 2. Alterna: en plena acción (lo que está pasando), la cifra que sorprende, una pregunta, el objeto que suena, o el dato más fuerte primero. El mapa (`viaje`) va donde la historia lo pida (a mitad o al final) o no va.
- **CTA abierto, también variado**: «¿Tú qué opinas?», «¿Tú tuviste uno?», «¿Genialidad o peligro?», siempre «Déjalo en los comentarios» (nada de opciones numeradas).

### Calidad alta (desde 2026-12-14, pedido del usuario)
`"crf"` (opcional, por video o en `defaults` de la marca; 14 si no se indica) controla la compresión. Ganondark usa 21 porque el grano disparaba el peso: de 159 a 59 MB en el expediente 004 sin diferencia visible. MinkSoft no lo define y sale idéntico (2026-12-15).

En el JSON global: `"fps":60` (zooms y paneos más suaves; Instagram acepta hasta 60 fps) y `"ss":2` (supermuestreo: cada cuadro se dibuja a 2160x3840 y se reduce con lanczos → bordes y letras más nítidos). El MP4 sigue siendo 1080x1920 H.264 (la resolución máxima de los Reels). **Usa solo `"fps":60`**: el render tarda unos 10 min para 37 s (un proceso en segundo plano se cortó sin error en el cuadro 600, así que mejor por tramos en primer plano: `node render.js ~/v1 --tramo 1/3`, `--tramo 2/3`, `--tramo 3/3` (~4 min cada uno) y luego `bash unir_tramos.sh ~/v1` antes de `mix.sh`). **No uses `"ss":2`** en la nube: probado el 2026-12-14, tarda ~4 s por cuadro (más de 2 horas por video). Sin estos campos todo queda como antes (30 fps, 1x).


### Estilo dinámico v3 (desde 2026-12-05, pedido del usuario: OBLIGATORIO)
El usuario quiere videos **mucho más movidos y entretenidos**, no solo animaciones estáticas: zooms, paneos, lugares, representaciones y efectos. Todo esto ya funciona por defecto (si no pones nada, cada escena rota cámara y transición), pero **elige a propósito** la cámara, la transición y los efectos de cada escena según lo que se narra. Ejemplo completo: `ejemplo_dinamico.json` (demo del 2026-12-05).

**Cámara virtual** (`"cam"` por escena; mueve el escenario y los personajes, no el texto ni el logo):
| cam | efecto | úsalo para |
|---|---|---|
| `zoom-in` / `zoom-out` | acercamiento o alejamiento lento | tensión, revelar |
| `pan-der` / `pan-izq` | paneo lateral por el escenario | recorrer un lugar (bodega, ciudad) |
| `sube` / `baja` | la cámara sube o baja (tilt) | del suelo al cielo, de la casa a la luna |
| `orbita` | giro suave | misterio, dinamismo |
| `{"tipo":"foco","foco":[x,y],"zoom":1.9}` | viaja y se acerca a un punto del escenario (x,y en el lienzo 1080x1920) | **mostrar un detalle o lugar**: la laptop, la puerta, el telescopio |
| `{"tipo":"revela","foco":[x,y],"zoom":2}` | empieza cerca del detalle y se aleja | "y resulta que…" |
| `fijo` | casi quieto | escenas con mucho texto |
Opciones: `"fuerza"` (multiplica el zoom), `"lleg"` (segundos para llegar al foco), `"y"`.

**Transiciones** (`"trans"` al entrar la escena): `zoom` (atraviesa con desenfoque y líneas de velocidad), `whip` (barrido rápido), `iris` (círculo que se abre), `wipe` (cortina diagonal), `spin` (giro), `flash` (destello de cámara), `glitch` (falla digital RGB, ideal para misterio/hackeos), `corte`/`ninguna`. Cada una trae su sonido (whoosh, obturador, glitch). Si no pones `trans`, rotan solas (con `mood:"misterio"` entra `glitch`).

**Golpes de cámara**: el `sfx` de la escena mueve la cámara: `boom`/`impact` = golpe + temblor, `ding` = golpe suave, `glitch` = falla de 0,3 s. Cada aparición (viñetas, barras, notificaciones) da un mini golpe. `"punch":[1.2, 2.0]` agrega golpes en esos segundos de la escena. `"riser":true` = sonido que sube 1 s antes de la escena (úsalo antes del giro o dato fuerte).

**Efectos** (`"fx"`: texto o lista, por escena o global; por defecto según `mood`: tech→polvo, misterio→polvo, epico→chispas; el hook y el end agregan `luz`): `polvo`, `chispas`, `confeti` (celebrar, cierre), `billetes` (dinero, ventas, valor de empresas), `lluvia`, `nieve`, `nubes`, `luz` (destello de luz), `scan` (líneas de monitor, misterio/espías), `velocidad` (líneas de velocidad), `ninguno`.

**Viajes y lugares en el mapa** (`"type":"viaje"`): `{"type":"viaje","desde":"bogota","hasta":"taipei","lugar":"Taiwán","text":"…","say":"…","min_dur":4}`: un avión vuela de una ciudad a otra con la cámara siguiéndolo y cae un pin con la etiqueta. Sin `desde` hace un acercamiento desde el mundo hasta el lugar. Ciudades: bogota, ny, sf, madrid, london, tokio, saopaulo, cdmx, sydney, dubai, lagos, mumbai, miami, medellin, cali, barranquilla, cartagena, lima, santiago, buenosaires, quito, caracas, panama, sanjose, la, seattle, chicago, houston, washington, boston, toronto, vancouver, paris, berlin, roma, barcelona, amsterdam, estocolmo, copenhague, moscu, estambul, cairo, nairobi, ciudaddelcabo, pekin, shanghai, shenzhen, hongkong, taipei, seul, singapur, bangalore, delhi, melbourne, cupertino, reikiavik, ginebra, cambridge, cornualles, helsinki; o `"lon,lat"` (p. ej. `"-74.07,4.71"`). El texto va arriba; usa frases cortas. Úsalo cuando la historia ocurre en un lugar concreto o hay un traslado (envíos, viajes, espías, empresas de otro país).

**Personajes con entrada**: en `chars`, `"entra":"izq"|"der"|"abajo"|"arriba"` (entran deslizándose; con `"anim":"caminar","vel":0` caminan en el sitio) y `"mueve":[dx,dy]` (recorren la escena).

**Texto cinético**: las escenas `statement` y `viaje` muestran las palabras una a una (desactivar con `"palabras":false`).

### Mapa v2 (desde 2026-12-09, pedido del usuario)
La escena `viaje` usa un mapa de países reales (`assets/paises.json`, Natural Earth 1:50m de dominio público, nombres en español; se regenera con `gen_mapa.js`): océano con retícula, fronteras, el **país de destino resaltado en dorado** con su nombre escrito encima, el país de origen en celeste, nombres de los países vecinos al llegar y un **rótulo con la ciudad y el país** debajo del pin (p. ej. «Sídney · AUSTRALIA»).
- Ciudad: `{"type":"viaje","desde":"bogota","hasta":"ny","text":"…"}` → rótulo «Nueva York · ESTADOS UNIDOS». `lugar` reemplaza el nombre de la ciudad en el rótulo.
- **Solo país** (cuando no hay una ciudad concreta): `{"type":"viaje","pais":"AU","text":"…"}` (código ISO de 2 letras o el nombre en español) → acercamiento que encuadra todo el país, resaltado, con el rótulo del país (también islas pequeñas como Puerto Rico). Con `desde` hace el vuelo hasta el país.
- Desde el 2026-12-13 el nombre grande del país de destino ya no se dibuja cuando hay rótulo (el rótulo ya lo dice): en el video del Solitario «ESTADOS UNIDOS» quedaba medio tapado detrás de «Redmond · ESTADOS UNIDOS».
- Ciudades con nombre en español: las de la lista de abajo (tabla `CIU` en template.html). Para una ciudad nueva, agrégala a `GEO` (lon, lat) y a `CIU` (nombre y país).

### Melodías y sonidos que suenan (desde 2026-12-13, pedido del usuario: OBLIGATORIO)
**Regla:** si el video habla de un sonido (el clic de la cámara, el bip de la caja, una notificación, la vibración, un juego, una canción, el arranque de un computador), ese sonido debe escucharse en el momento en que se nombra o se muestra. Efectos: `python3 tools/video/melodia.py <carpeta> <inicio_s> efecto clic|bip|notificacion|zumbido|tecla|arranque|moneda|error|espada|derrota|victoria|mazo|mascota|senal|estatica [--vol 0.7] [--duck 0.3]`. Melodías:
`python3 tools/video/melodia.py <carpeta> <inicio_s> tono|guitarra "NOTA:corcheas,..." [--corchea 0.1] [--vol 0.8] [--bajo "E2:2,..."] [--duck 0.15]` agrega una melodía sintetizada a `sfx.wav` (después de build_audio.py) y baja la música de fondo mientras suena. `tono` = timbre de celular de los 2000; `guitarra` = cuerda pulsada (Karplus-Strong). **Solo melodías propias o de dominio público** (p. ej. el «Gran Vals» de Tárrega, 1902, que es el tono de Nokia). Si vuelves a correr build_audio.py, vuelve a correr melodia.py. Con voz encima, deja la melodía unos 8-10 dB por debajo (revisa con RMS). `senal` = bip-bip de señal de radio de una nave y `estatica` = ruido de radio que se corta y `canon` = cañonazo grave (2026-12-14); `mascota` = pi-pi-pi agudo de mascota virtual pidiendo atención (2026-12-14; con voz encima, baja la segunda tanda). Ejemplo: video del tono de Nokia v2 (tono al inicio con `"pre":1.5` en el hook y el vals en guitarra bajo el dato 1/3).

### Empresas y marcas (desde 2026-12-09)
Cuando el video hable de una empresa, muestra su nombre con la insignia `"marca"` en la escena: `"marca":{"n":"Woolworths","pais":"AU"}` (o solo `"marca":"Nvidia"`): tarjeta blanca con borde dorado, el nombre en nuestra tipografía y la bandera del país (emoji). **No se dibujan, recrean ni descargan logos de otras marcas.** Imágenes reales solo si el usuario las sube (nunca fotos de personas reales): cópialas a la carpeta del video y usa `"bg":"img:archivo.jpg"`.
Una escena con `"captions":false` no muestra subtítulos.

Ejemplo sin puentes (datos directos con corte seco, 2026-12-16): `ejemplo_sin_puentes.json`.

Receta para un video viral: hook con `cam:"zoom-in"` + `sfx:"boom"`; al menos 1 `foco` sobre un detalle del escenario, 1 `viaje` si hay un lugar, 1 escena con personaje que `entra`, `riser` + `impact` antes del giro más fuerte, efectos temáticos (`billetes`, `scan`, `confeti`…) y `confeti` o `luz` en el cierre. Revisa los fotogramas: el zoom puede acercar personajes al texto.

### Personajes en imágenes fijas (posts de Instagram)
`node tools/video/snap.js pagina.html salida.png 1080 1350` renderiza un HTML propio con `biblioteca/personajes/vectoriales.js` y `biblioteca/escenas/vectoriales.js` ya cargados y los logos de `assets/` copiados junto a la página. Ejemplo dentro de la página (después de crear un `<svg id="scene" viewBox="0 0 1080 420">`):
```js
const r = PERSONAJES.build({p:'repartidor', piel:'morena', pose:'sostener'}); // pies en (0,0), ~760 de alto
const g = document.createElementNS('http://www.w3.org/2000/svg','g');
g.setAttribute('transform','translate(300,415) scale(0.46)'); g.innerHTML = r.svg; scene.appendChild(g);
const c = {}; r.upd(s => c[s] || (c[s] = [...g.querySelectorAll(s)]), 0.6, 0.6); // pose final
```
o `PERSONAJES.heroSvg(spec, ancho, alto).el` para un `<svg>` listo para insertar. Referencia aprobada por el usuario (2026-11-26): post «El primer mensaje de internet fue… «LO»» con dos personajes junto a computadores antiguos.

### Fondos genéricos e imágenes
- `bg` (por escena o global): `map` (mapa mundial con conexiones; `focus`: bogota, ny, sf, madrid, london, tokio, saopaulo, cdmx, sydney, dubai, lagos, mumbai), `city` (ciudad de noche), `servers` (centro de datos), `circuit` (circuito con pulsos), `code` (código en movimiento), `retro` (estética años 80), o `img:archivo.jpg` (foto propia copiada a la carpeta del video). Cambia de fondo entre escenas; hacen fundido automático.
- `hero`: imagen 3D grande sobre el texto (reemplaza a `emoji`).
- `floats`: hasta 4 íconos 3D flotando en las esquinas.
- Íconos 3D: Microsoft Fluent Emoji (licencia MIT), nombre en snake_case de la carpeta de github.com/microsoft/fluentui-emoji/tree/main/assets (p. ej. `desktop_computer`, `floppy_disk`, `globe_with_meridians`, `robot`, `rocket`, `money_bag`, `shopping_cart`, `credit_card`, `mobile_phone`, `laptop`, `locked`, `satellite_antenna`, `light_bulb`, `chart_increasing`, `package`, `brain`, `gear`, `cloud`, `magnifying_glass_tilted_left`, `warning`). render.js los descarga; si un nombre no existe, falla y lo dice. Nada de íconos de personas.
- Internet: desde la nube solo hay acceso a GitHub y npm, no a bancos de fotos; si el usuario sube fotos, úsalas con `bg: "img:..."`.

| type | campos |
|---|---|
| hook | text, emoji — frase completa desde el cuadro 0 (`"palabras":true` = una a una) |
| statement / emoji | text, sub, emoji |
| stat | value, prefix, suffix, decimals, label, sub, group, count (años: sin conteo ni separador) |
| bullets | title, items:[{icon, text}] — aparecen con la voz |
| compare | title, left:{title, items[]}, right:{title, items[]} |
| timeline | title, items:[{year, text}] |
| chart | title, bars:[{label, value, display, gold}], sub |
| type | style: search\|terminal, text, sub, typeFrac |
| notif | title, items:[{app, icon, text}] — teléfono con notificaciones |
| end | text, sub — logo + minksoft.co |
| custom | html (usa `var(--p)` progreso 0-1 y `var(--t)` segundos) |

Zona segura (v4): logo en y≈196, contenido entre y≈300 y 1310 (margen derecho 110 por los botones de Instagram), subtítulos en y≈1350; abajo queda libre para la interfaz de Reels.
