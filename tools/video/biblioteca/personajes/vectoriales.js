// Personajes ilustrados (SVG plano, paleta MinkSoft) para los videos.
// PERSONAJES.build(spec) -> {svg, upd(Q, lt, t), box:[x,y,w,h]}  (coordenadas locales: pies en (0,0), hacia arriba y negativo)
// spec: {p:"rey"|"astronauta"|"persona"|"escarabajo"|..., piel, pelo, color_pelo, barba, camisa, pantalon, inferior, pose, anim,
//        expresion, objeto, casco, visor, figura, color, voltear}
(function () {
  const C = { navy: '#101943', navy2: '#1B2A6B', cel: '#A9C8FF', oro: '#E8B03A' };
  const f = n => (+n).toFixed(1);
  const PIEL = { clara: '#f6d2b8', blanca: '#f6d2b8', media: '#e0ac83', 'trigueña': '#c98e62', triguena: '#c98e62', morena: '#8d5a3b', moreno: '#8d5a3b', oscura: '#5c3a26', negra: '#5c3a26' };
  const PELO = { negro: '#1f1a17', castano: '#5a3a22', 'castaño': '#5a3a22', rubio: '#e0b45a', pelirrojo: '#b5532a', canoso: '#c9ccd6', blanco: '#eef0f6', azul: '#5b7fd6', dorado: C.oro };
  const col = (v, map, d) => !v ? d : (map[v] || v);
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.round(r * k); g = Math.round(g * k); b = Math.round(b * k); const c = x => Math.max(0, Math.min(255, x)).toString(16).padStart(2, '0'); return '#' + c(r) + c(g) + c(b) };
  let uid = 0;

  // ---------- presets de personas ----------
  const PRESETS = {
    // socios de MinkSoft (aprobados por el usuario el 2026-12-17): socio_jhonnathan (A, B, C), socio_yeison, socio_daniel
    socio_jhonnathan: {"angosta":0.86,"alargada":1.06,"torso":112,"brazo":1.2,"piel":"#ecc2a0","cejas":"gruesas","color_pelo":"#17161a","manga":"corta","reloj":true,"pulsera":true,"pelo":"peinado","vol":0.62,"sueltos":true,"barba":"ligera","densidad":0.22,"camisa":"#F3F1EA","canale":true,"pantalon":"#2a3350","zapatos":"#15161c"},
    socio_jhonnathan_b: {"angosta":0.86,"alargada":1.06,"torso":112,"brazo":1.2,"piel":"#ecc2a0","cejas":"gruesas","color_pelo":"#17161a","manga":"corta","reloj":true,"pulsera":true,"pelo":"peinado","vol":0.72,"fleco":true,"sueltos":true,"barba":"ligera","densidad":0.2,"camisa":"#16204f","canale":"#24306a","pantalon":"#d9c8ad","zapatos":"#3a2a1e"},
    socio_jhonnathan_c: {"angosta":0.86,"alargada":1.06,"torso":112,"brazo":1.2,"piel":"#ecc2a0","cejas":"gruesas","color_pelo":"#17161a","manga":"corta","reloj":true,"pulsera":true,"pelo":"peinado","vol":0.62,"sueltos":true,"barba":"ligera","densidad":0.3,"camisa":"#1b1d24","pantalon":"#3a4a6b","zapatos":"#f4f6fb"},
    socio_yeison: {"piel":"#d9a47c","color_pelo":"#1c1613","cejas":"gruesas","torso":84,"manga":"corta","pelo":"ondas","lados":"taper","vol":0.95,"rizos_frente":true,"barba":"perfilada","camisa":"#17181d","pantalon":"#1f2230","zapatos":"#f4f6fb","reloj":"oro"},
    socio_yeison_b: {"piel":"#d9a47c","color_pelo":"#1c1613","cejas":"gruesas","torso":84,"manga":"corta","pelo":"ondas","lados":"taper","vol":0.95,"rizos_frente":true,"fleco":true,"barba":"perfilada","camisa":"#22357f","escudo":"#ffffff","pantalon":"#4a5068","zapatos":"#f4f6fb","reloj":"oro"},
    socio_yeison_c: {"piel":"#e2b28c","color_pelo":"#1c1613","cejas":"gruesas","torso":84,"manga":"corta","pelo":"ondas","lados":"taper","vol":0.95,"rizos_frente":true,"barba":"candado","sombra":0.5,"camisa":"#F3F1EA","cuello":true,"pantalon":"#2a3350","zapatos":"#15161c","reloj":"oro"},
    socio_daniel: {"piel":"#f5d6c0","color_pelo":"#211814","cejas":"gruesas","torso":104,"cara":82,"manga":"corta","pelo":"rizos","vol":1.15,"mechon":true,"barba":"candado","sombra":0.6,"camisa":"#F7F8FB","cuello":true,"collar":"#c9ced9","pantalon":"#2a3350","zapatos":"#15161c","gafas":"grandes","reloj":"oro"},
    socio_daniel_b: {"piel":"#f5d6c0","color_pelo":"#211814","cejas":"gruesas","torso":104,"cara":82,"manga":"corta","pelo":"rizos","vol":1.15,"mechon":true,"mechas":"#2F7BFF","gafas":"grandes","barba":"candado","sombra":0.6,"camisa":"#E8B03A","escudo":"#101943","pantalon":"#1b2a6b","zapatos":"#f4f6fb","reloj":"oro"},
    socio_daniel_c: {"piel":"#f5d6c0","color_pelo":"#211814","cejas":"gruesas","torso":110,"cara":82,"manga":"corta","pelo":"rizos","vol":1.15,"mechon":true,"barba":"perfilada","camisa":"#1b2a6b","collar":"#E8B03A","gafas":"grandes","pantalon":"#3a4a6b","zapatos":"#f4f6fb","reloj":"oro"},
    persona: { camisa: '#3a4fb0', pantalon: '#1b2a6b', zapatos: '#101943', manga: 'corta', pelo: 'corto' },
    mujer: { figura: 'mujer', camisa: C.oro, pantalon: '#1b2a6b', zapatos: '#101943', manga: 'corta', pelo: 'largo', inferior: 'falda' },
    rey: { camisa: '#7a1f2b', pantalon: '#4a1520', zapatos: '#3a2a1e', capa: '#b3262e', armiño: true, corona: 'rey', barba: 'corta', objeto: 'cetro', cinturon: C.oro, pelo: 'corto', color_pelo: 'castano' },
    reina: { figura: 'mujer', camisa: '#5b3fa0', pantalon: '#5b3fa0', zapatos: '#3a2a1e', capa: '#b3262e', armiño: true, corona: 'reina', inferior: 'vestido', pelo: 'largo', color_pelo: 'castano', objeto: 'cetro', cinturon: C.oro },
    astronauta: { traje: 'astronauta', camisa: '#eef2fb', pantalon: '#eef2fb', zapatos: '#9aa7c7', casco: true, pelo: 'corto' },
    vikingo: { camisa: '#8b2f2a', pantalon: '#5a3a1e', zapatos: '#3a2a1e', capa: '#5a3a1e', sombrero: 'vikingo', barba: 'larga', color_pelo: 'pelirrojo', pelo: 'largo', cinturon: '#3a2a1e', objeto: 'escudo' },
    chef: { camisa: '#f4f6fb', pantalon: '#1f1a17', zapatos: '#101943', sombrero: 'chef', panuelo: '#d9433b', delantal: '#e6eaf5', pelo: 'corto', objeto: 'cuchara' },
    doctor: { camisa: C.cel, pantalon: '#1b2a6b', zapatos: '#101943', bata: true, estetoscopio: true, pelo: 'corto' },
    cientifico: { camisa: '#3a4fb0', pantalon: '#1b2a6b', zapatos: '#101943', bata: true, gafas: 'proteccion', pelo: 'rizado', objeto: 'matraz' },
    programador: { camisa: '#2d3f95', pantalon: '#101943', zapatos: '#f4f6fb', capucha: 'atras', audifonos: true, pelo: 'corto', objeto: 'laptop' },
    gamer: { camisa: '#d9433b', pantalon: '#101943', zapatos: '#f4f6fb', audifonos: true, pelo: 'corto', objeto: 'control', pose: 'sostener', expresion: 'feliz' },
    hacker: { camisa: '#1a1f3a', pantalon: '#101943', zapatos: '#101943', capucha: 'puesta', pelo: 'corto', objeto: 'laptop', expresion: 'serio' },
    ejecutivo: { camisa: '#1b2a6b', pantalon: '#1b2a6b', zapatos: '#101943', saco: true, corbata: C.oro, pelo: 'corto', objeto: 'telefono' },
    obrero: { camisa: '#3a4fb0', pantalon: '#24317a', zapatos: '#3a2a1e', sombrero: 'casco_obra', chaleco: '#f08a24', pelo: 'corto' },
    repartidor: { camisa: C.oro, pantalon: '#1b2a6b', zapatos: '#101943', manga: 'corta', sombrero: 'gorra', pelo: 'corto', objeto: 'caja' },
    estudiante: { camisa: '#5b7fd6', pantalon: '#1b2a6b', zapatos: '#f4f6fb', mochila: '#d9433b', pelo: 'corto', objeto: 'libro', manga: 'corta' },
    pirata: { camisa: '#f4f1e8', pantalon: '#1f1a17', zapatos: '#3a2a1e', sombrero: 'pirata', parche: true, barba: 'corta', color_pelo: 'negro', cinturon: '#d9433b', pelo: 'largo', objeto: 'catalejo' },
    ceo: { camisa: '#1a1a1f', pantalon: '#22242e', zapatos: '#101010', chaqueta: '#202027', pelo: 'corto', color_pelo: '#5b5d66', piel: 'media' },
    espia: { figura: 'mujer', camisa: '#2b2f45', pantalon: '#2b2f45', zapatos: '#101010', gabardina: '#6a7396', panuelo: '#d9433b', sombrero: 'detective', gafas: 'sol', pelo: 'largo', color_pelo: 'negro', expresion: 'serio' },
    policia: { camisa: '#1f2f7a', pantalon: '#101943', zapatos: '#101010', sombrero: 'policia', corbata: '#101943', pelo: 'corto', manga: 'larga', cinturon: '#101010' },
    astronomo: { camisa: '#5b7fd6', pantalon: '#1b2a6b', zapatos: '#3a2a1e', chaqueta: '#24317a', gafas: 'normal', pelo: 'corto', barba: 'corta', objeto: 'catalejo' },
    fotografo: { camisa: '#e6eeff', pantalon: '#4a5068', zapatos: '#3a2a1e', chaleco: '#8a7a52', pelo: 'corto', color_pelo: 'canoso', barba: 'bigote', piel: 'clara', objeto: 'camara' },
    inversionista: { camisa: '#4a5068', pantalon: '#3a3f55', zapatos: '#101010', saco: true, corbata: '#c23a3a', gafas: 'grandes', cejas: 'gruesas', pelo: 'corto', color_pelo: 'blanco', piel: 'clara', objeto: 'celular_tapa' },
    julio_verne: { camisa: '#2b2b3a', pantalon: '#2b2b3a', zapatos: '#101010', saco: true, corbata: '#101010', barba: 'larga', color_pelo: 'blanco', pelo: 'corto', cejas: 'gruesas', piel: 'clara', objeto: 'libro', pose: 'sostener' },
    guitarrista: { camisa: '#2b2b3a', pantalon: '#2b2b3a', zapatos: '#101010', saco: true, corbata: '#101010', barba: 'larga', color_pelo: 'negro', pelo: 'corto', piel: 'clara', objeto: 'guitarra', pose: 'sostener' },
    escritor_fantasia: { camisa: '#3a4fb0', pantalon: '#2a2f4a', zapatos: '#3a2a1e', chaleco: true, gafas: 'normal', barba: 'corta', color_pelo: 'blanco', pelo: 'corto', sombrero: 'gorra', color_gorra: '#2a2f4a', piel: 'clara', objeto: 'libro' },
    director_juegos: { camisa: '#1a1a24', pantalon: '#1a1a24', zapatos: '#101010', saco: true, pelo: 'corto', color_pelo: 'negro', piel: 'clara', objeto: 'ninguno' },
    guerrero_vasija: { camisa: '#e0ac83', pantalon: '#5a3a1e', zapatos: '#e0ac83', manga: 'corta', sombrero: 'vasija', pelo: 'calvo', piel: 'media', objeto: 'ninguno' },
    juez: { camisa: '#f4f6fb', pantalon: '#15151f', zapatos: '#101010', gabardina: '#15151f', corbata: '#15151f', gafas: 'normal', pelo: 'corto', color_pelo: 'canoso', piel: 'clara', objeto: 'mazo', pose: 'sostener', expresion: 'serio' },
    nino: { camisa: '#d9433b', pantalon: '#24317a', zapatos: '#f4f6fb', manga: 'corta', pelo: 'corto', cabeza: 1.38, objeto: 'ninguno' },
    nina: { figura: 'mujer', camisa: C.oro, pantalon: '#5b7fd6', zapatos: '#f4f6fb', manga: 'corta', pelo: 'coleta', cabeza: 1.38, inferior: 'falda', objeto: 'ninguno' },
    director_cine: { camisa: '#e6eeff', pantalon: '#2a3350', zapatos: '#15161c', chaqueta: '#3a4a6b', pelo: 'corto', color_pelo: 'castano', barba: 'corta', sombrero: 'gorra', color_gorra: '#1b2a6b', piel: 'clara', objeto: 'claqueta', pose: 'sostener' }, // creado para Wes Ball, director de la película de Zelda (2026-12-23)
    creador_juegos: { camisa: '#a9c8ff', pantalon: '#2a3350', zapatos: '#3a2a1e', saco: true, pelo: 'corto', color_pelo: '#3a3634', piel: 'clara', expresion: 'feliz', objeto: 'ninguno' }, // creado para Shigeru Miyamoto, creador de Zelda y Mario (2026-12-23)
    fundador_app: { camisa: '#3a4258', pantalon: '#2a3350', zapatos: '#15161c', manga: 'corta', pelo: 'calvo', cejas: 'gruesas', piel: 'clara', objeto: 'telefono' }, // creado para Jan Koum, cofundador de WhatsApp (2026-12-23)
    cofundador_app: { camisa: '#5b7fd6', pantalon: '#3a3f55', zapatos: '#3a2a1e', manga: 'corta', pelo: 'corto', color_pelo: 'castano', gafas: 'normal', piel: 'clara', objeto: 'laptop' }, // creado para Brian Acton, cofundador de WhatsApp (2026-12-23)
    programador_86: { camisa: '#f4f6fb', pantalon: '#2a3350', zapatos: '#101010', corbata: '#1b2a6b', manga: 'larga', pelo: 'corto', color_pelo: 'negro', gafas: 'normal', piel: '#e8c39e', objeto: 'ninguno' }, // programador japonés de los 80 (camisa blanca, corbata, gafas); creado para Kazuhisa Hashimoto, autor del código Konami (2026-12-28)
    creador_bloques: { camisa: '#7a5236', pantalon: '#2a3350', zapatos: '#3a2a1e', pelo: 'corto', color_pelo: '#3b2a20', barba: 'corta', piel: 'clara', objeto: 'ninguno' }, // creado para Alexey Pajitnov, creador de Tetris, en 1984 (suéter café, pelo y barba oscuros; 2026-12-27)
    detective: { camisa: '#a07850', pantalon: '#5a3a22', zapatos: '#3a2a1e', gabardina: '#a07850', sombrero: 'detective', pelo: 'corto', objeto: 'lupa' },
  };
  const POSES = { // [ángulo brazo izq, codo izq, ángulo brazo der, codo der]
    normal: [12, 0, -12, 0], saludar: [12, 0, -150, -15], señalar: [12, 0, -88, 0], senalar: [12, 0, -88, 0],
    celebrar: [150, 15, -150, -15], pensar: [12, 0, 25, 160], sostener: [18, -40, -18, 40], mostrar: [12, 0, -60, -50],
  };

  // ---------- objetos en la mano (orientación del mundo, centrados en la mano) ----------
  const ITEMS = {
    mascota_virtual: `<g transform="translate(0,-26)"><path d="M0,-62 C24,-62 34,-32 34,-20 C34,-4 20,6 0,6 C-20,6 -34,-4 -34,-20 C-34,-32 -24,-62 0,-62Z" fill="${C.cel}" stroke="#101943" stroke-width="4"/><rect x="-17" y="-46" width="34" height="28" rx="5" fill="#101943"/><rect x="-13" y="-42" width="26" height="20" rx="2" fill="#c8d6a6"/><rect x="-5" y="-37" width="10" height="10" fill="#26301c"/><circle cx="-11" cy="-8" r="4" fill="${C.oro}"/><circle cx="0" cy="-5" r="4" fill="${C.oro}"/><circle cx="11" cy="-8" r="4" fill="${C.oro}"/></g>`,
    cetro: `<rect x="-6" y="-170" width="12" height="230" rx="6" fill="${C.oro}"/><circle cy="-180" r="22" fill="${C.oro}"/><circle cy="-180" r="10" fill="#d9433b"/>`,
    laptop: `<g transform="translate(-10,10)"><rect x="-80" y="-10" width="160" height="16" rx="4" fill="#c9d1e8"/><path d="M-70,-10 L-60,-110 L60,-110 L70,-10Z" fill="#d8deef"/><path d="M-58,-18 L-50,-100 L50,-100 L58,-18Z" fill="#06122e"/><circle cx="0" cy="-60" r="9" fill="${C.oro}"/></g>`,
    caja: `<g transform="translate(-20,-30)"><rect x="-70" y="-60" width="140" height="110" fill="#c98a4b"/><rect x="-12" y="-60" width="24" height="110" fill="#e8c48a"/><rect x="-55" y="-10" width="45" height="26" fill="#f4f1e8"/></g>`,
    telefono: `<rect x="-22" y="-60" width="44" height="80" rx="8" fill="#101943"/><rect x="-17" y="-53" width="34" height="62" rx="4" fill="${C.cel}"/>`,
    libro: `<rect x="-40" y="-60" width="80" height="100" rx="6" fill="#d9433b"/><rect x="-32" y="-52" width="64" height="84" fill="#f4f1e8"/><rect x="-24" y="-40" width="48" height="8" fill="#9aa7c7"/>`,
    lupa: `<line x1="0" y1="0" x2="40" y2="-60" stroke="#3a2a1e" stroke-width="12" stroke-linecap="round"/><circle cx="62" cy="-92" r="40" fill="${C.cel}" fill-opacity=".35" stroke="#5a6290" stroke-width="10"/>`,
    escudo: `<circle r="70" fill="#8a5a2b" stroke="#4a2f18" stroke-width="10"/><circle r="18" fill="#9aa7c7"/><path d="M0,-70 L0,70 M-70,0 L70,0" stroke="#4a2f18" stroke-width="6"/>`,
    cuchara: `<rect x="-5" y="-130" width="10" height="150" rx="5" fill="#9aa7c7"/><ellipse cy="-145" rx="22" ry="30" fill="#c9d1e8"/>`,
    matraz: `<path d="M-12,-90 L12,-90 L12,-50 L45,10 Q50,25 35,25 L-35,25 Q-50,25 -45,10 L-12,-50Z" fill="#e6eeff" fill-opacity=".7" stroke="#c9d1e8" stroke-width="5"/><path d="M-30,0 L30,0 L40,16 Q42,22 34,22 L-34,22 Q-42,22 -40,16Z" fill="#7CFFB2"/>`,
    bandera: `<rect x="-5" y="-220" width="10" height="250" fill="#c9d1e8"/><path d="M5,-215 L120,-185 L5,-150Z" fill="${C.oro}"/>`,
    taza: `<rect x="-26" y="-50" width="52" height="60" rx="8" fill="${C.oro}"/><path d="M26,-38 q20,0 20,18 q0,18 -20,18" stroke="${C.oro}" stroke-width="8" fill="none"/>`,
    catalejo: `<rect x="-90" y="-16" width="110" height="32" rx="8" fill="#8a5a2b" transform="rotate(-20)"/><rect x="10" y="-12" width="50" height="24" rx="6" fill="${C.oro}" transform="rotate(-20)"/>`,
    casco: `<g transform="translate(0,-40)"><circle r="68" fill="#eef2fb" stroke="#c9d1e8" stroke-width="8"/><path d="M-50,-10 A52,46 0 0 1 50,-10 L50,20 A52,30 0 0 1 -50,20Z" fill="${C.oro}" opacity=".85"/></g>`,
    tarjeta: `<rect x="-50" y="-34" width="100" height="64" rx="10" fill="${C.oro}"/><rect x="-50" y="-18" width="100" height="12" fill="#101943"/>`,
    control: `<g transform="translate(0,-20)"><path d="M-70,-24 Q-70,-44 -48,-44 L48,-44 Q70,-44 70,-24 L78,22 Q82,44 62,44 Q48,44 38,24 L-38,24 Q-48,44 -62,44 Q-82,44 -78,22Z" fill="#2a3352" stroke="#101943" stroke-width="5"/><path d="M-46,-22 v20 M-56,-12 h20" stroke="#e6eeff" stroke-width="7" stroke-linecap="round"/><circle cx="40" cy="-22" r="7" fill="${C.oro}"/><circle cx="54" cy="-8" r="7" fill="${C.cel}"/><circle cx="26" cy="-8" r="7" fill="#d9433b"/><circle cx="40" cy="6" r="7" fill="#7CFFB2"/><rect x="-12" y="-30" width="24" height="10" rx="5" fill="${C.cel}" opacity=".8"/></g>`,
    camara: `<g transform="translate(10,-20)"><rect x="-62" y="-40" width="124" height="80" rx="12" fill="#2a3352" stroke="#101943" stroke-width="5"/><rect x="-46" y="-54" width="34" height="16" rx="4" fill="#2a3352"/><rect x="22" y="-32" width="30" height="14" rx="4" fill="#e6eeff"/><circle cx="4" cy="4" r="30" fill="#101943" stroke="#9aa7c7" stroke-width="6"/><circle cx="4" cy="4" r="15" fill="${C.cel}"/><circle cx="-2" cy="-2" r="5" fill="#fff" opacity=".85"/></g>`,
    zapato: `<g transform="translate(0,-20)"><path d="M-70,10 L-66,-40 Q-60,-52 -44,-50 L-20,-46 Q-6,-20 24,-14 L58,-6 Q76,0 76,16 L76,22 L-70,22Z" fill="${C.oro}"/><rect x="-72" y="16" width="150" height="14" rx="7" fill="#f4f6fb"/><path d="M-36,-40 L-4,-20 M-30,-30 L2,-12" stroke="#101943" stroke-width="5" stroke-linecap="round"/></g>`,
    guitarra: `<g transform="rotate(-38) translate(0,6)"><rect x="-7" y="-200" width="14" height="150" fill="#5a3a1e"/><rect x="-12" y="-228" width="24" height="34" rx="5" fill="#3a2a1e"/><ellipse cx="0" cy="-32" rx="38" ry="34" fill="#c98a4b" stroke="#7a4f22" stroke-width="4"/><ellipse cx="0" cy="30" rx="50" ry="46" fill="#c98a4b" stroke="#7a4f22" stroke-width="4"/><circle cx="0" cy="-6" r="13" fill="#3a2a1e"/><rect x="-18" y="40" width="36" height="7" rx="2" fill="#3a2a1e"/><path d="M-3,-200 L-3,44 M3,-200 L3,44" stroke="#f4f1e8" stroke-width="1.5"/></g>`,
    celular_clasico: `<g transform="translate(0,-22)"><rect x="-25" y="-72" width="50" height="112" rx="16" fill="#2f3a5a" stroke="#1a2038" stroke-width="4"/><rect x="-17" y="-60" width="34" height="30" rx="3" fill="#9bd06a"/><path d="M-12,-40 h10 v-8 h12" stroke="#2f4a1a" stroke-width="3" fill="none"/><rect x="-14" y="-22" width="28" height="9" rx="4" fill="#a9c8ff"/><g fill="#c9d1e8"><circle cx="-11" cy="-2" r="3.5"/><circle cx="0" cy="-2" r="3.5"/><circle cx="11" cy="-2" r="3.5"/><circle cx="-11" cy="10" r="3.5"/><circle cx="0" cy="10" r="3.5"/><circle cx="11" cy="10" r="3.5"/><circle cx="-11" cy="22" r="3.5"/><circle cx="0" cy="22" r="3.5"/><circle cx="11" cy="22" r="3.5"/></g></g>`,
    mazo: `<g transform="rotate(-30)"><rect x="-6" y="-120" width="12" height="110" rx="5" fill="#7a4f22"/><rect x="-38" y="-150" width="76" height="40" rx="10" fill="#5a3a1e" stroke="#3a2a1e" stroke-width="4"/><rect x="-40" y="-138" width="80" height="8" fill="${C.oro}"/></g>`,
    celular_tapa: `<g transform="translate(0,-10)"><rect x="-20" y="-6" width="40" height="56" rx="8" fill="#5a6070" stroke="#2a2f3f" stroke-width="4"/><rect x="-12" y="4" width="24" height="30" rx="3" fill="#9aa7c7"/><rect x="-20" y="-66" width="40" height="58" rx="8" fill="#5a6070" stroke="#2a2f3f" stroke-width="4"/><rect x="-13" y="-58" width="26" height="34" rx="3" fill="${C.cel}"/><rect x="-22" y="-12" width="44" height="10" rx="4" fill="#2a2f3f"/></g>`,
    claqueta: `<g transform="translate(0,-30) rotate(-8)"><rect x="-70" y="-30" width="140" height="90" rx="6" fill="#1d2240"/><path d="M-50,-10 h100 M-50,14 h70 M-50,36 h86" stroke="#f4f6fb" stroke-width="6"/><g transform="rotate(-18 -70 -30)"><rect x="-70" y="-56" width="140" height="26" rx="4" fill="#f4f6fb"/>${[0,1,2,3].map(i => `<path d="M${-58 + i * 34},-56 l18,0 l-14,26 l-18,0Z" fill="#1d2240"/>`).join('')}</g><rect x="-70" y="-30" width="140" height="22" fill="#f4f6fb"/>${[0,1,2,3].map(i => `<path d="M${-58 + i * 34},-30 l18,0 l-14,22 l-18,0Z" fill="#1d2240"/>`).join('')}</g>`,
    contrato: `<g transform="translate(0,-40) rotate(-6)"><rect x="-56" y="-74" width="112" height="148" rx="6" fill="#f4f6fb" stroke="#9aa7c7" stroke-width="4"/>${[-50,-34,-18,-2,14].map(y => `<rect x="-40" y="${y}" width="${y === 14 ? 50 : 80}" height="7" rx="3" fill="#9aa7c7"/>`).join('')}<path d="M-38,50 q12,-16 22,0 t22,-4 t20,2" stroke="#1b2a6b" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="34" cy="48" r="12" fill="#d9433b" opacity=".85"/></g>`,
    corazon: `<path d="M0,20 C-60,-20 -40,-70 0,-45 C40,-70 60,-20 0,20Z" fill="#d9433b"/>`,
  };

  function persona(s) {
    const id = 'pj' + (uid++);
    const P = Object.assign({}, PRESETS[s.p] || PRESETS.persona, s);
    const mujer = P.figura === 'mujer';
    const skin = col(P.piel, PIEL, '#e0ac83'), skinD = shade(skin, 0.82);
    const hair = col(P.color_pelo, PELO, P.p === 'astronauta' ? '#5a3a22' : '#1f1a17');
    const shirt = P.camisa, pants = P.pantalon, shoes = P.zapatos || '#101943';
    const longSleeve = P.manga !== 'corta';
    const pose = POSES[P.pose] || POSES.normal;
    const astro = P.traje === 'astronauta';
    const helmet = astro && P.casco !== false && P.casco !== 'no';
    let back = '', body = '', front = '', top = '';
    // detrás del cuerpo
    if (P.capa) back += `<path d="M-95,-540 Q-170,-250 -150,-20 L150,-20 Q170,-250 95,-540Z" fill="${P.capa}"/>` + (P['armiño'] ? `<path d="M-150,-20 L150,-20 L152,-50 L-152,-50Z" fill="#f4f1e8"/>` : '');
    if (P.gabardina) back += `<path d="M-100,-540 L-130,-120 L130,-120 L100,-540Z" fill="${shade(P.gabardina, 0.85)}"/>`;
    if (astro) back += `<rect x="-115" y="-560" width="230" height="230" rx="30" fill="#c9d1e8"/><rect x="-100" y="-545" width="40" height="60" rx="8" fill="${C.cel}"/>`;
    if (P.mochila) back += `<rect x="-105" y="-540" width="210" height="230" rx="40" fill="${P.mochila}"/>`;
    const pelo = P.pelo;
    if (pelo === 'largo') back += `<path d="M-88,-660 Q-100,-500 -70,-470 L70,-470 Q100,-500 88,-660Z" fill="${hair}"/>`;
    if (pelo === 'afro') back += `<circle cx="0" cy="-668" r="122" fill="${hair}"/>`;
    if (pelo === 'coleta') back += `<ellipse cx="-95" cy="-610" rx="30" ry="70" fill="${hair}" transform="rotate(20 -95 -610)"/>`;
    if (P.capucha === 'puesta') back += `<path d="M-108,-650 Q-110,-770 0,-772 Q110,-770 108,-650 L112,-540 L-112,-540Z" fill="${shade(shirt, 0.8)}"/>`;
    // piernas / falda / vestido
    if (P.inferior === 'vestido') {
      body += `<path d="M-80,-330 L-150,-40 L150,-40 L80,-330Z" fill="${pants}"/><path d="M-150,-40 L150,-40 L146,-70 L-146,-70Z" fill="${shade(pants, 0.8)}"/>`;
      body += `<rect x="-62" y="-44" width="44" height="34" rx="12" fill="${skin}"/><rect x="18" y="-44" width="44" height="34" rx="12" fill="${skin}"/>`;
    } else {
      const legCol = P.inferior === 'falda' ? skin : pants;
      body += `<g class="legL"><rect x="-70" y="-320" width="56" height="300" rx="24" fill="${legCol}"/><path d="M-90,-34 L-10,-34 Q-6,0 -20,0 L-88,0 Q-98,0 -90,-34Z" fill="${shoes}"/></g>`;
      body += `<g class="legR"><rect x="14" y="-320" width="56" height="300" rx="24" fill="${legCol}"/><path d="M10,-34 L90,-34 Q98,0 88,0 L20,0 Q6,0 10,-34Z" fill="${shoes}"/></g>`;
      if (P.inferior === 'falda') body += `<path d="M-85,-330 L-120,-180 L120,-180 L85,-330Z" fill="${pants}"/>`;
      if (astro) body += `<rect x="-72" y="-120" width="58" height="22" fill="#c9d1e8"/><rect x="14" y="-120" width="58" height="22" fill="#c9d1e8"/>`;
    }
    // torso
    const torsoW = P.torso || (mujer ? 88 : 98);
    body += `<path d="M-${torsoW - 10},-548 Q-${torsoW},-548 -${torsoW},-520 L-${torsoW - 8},-300 L${torsoW - 8},-300 L${torsoW},-520 Q${torsoW},-548 ${torsoW - 10},-548Z" fill="${shirt}"/>`;
    if (astro) body += `<rect x="-60" y="-500" width="120" height="80" rx="14" fill="#dfe6f5"/><rect x="-45" y="-488" width="22" height="22" rx="4" fill="#d9433b"/><rect x="-14" y="-488" width="22" height="22" rx="4" fill="${C.cel}"/><rect x="17" y="-488" width="22" height="22" rx="4" fill="${C.oro}"/><rect x="-40" y="-455" width="80" height="12" rx="6" fill="#9aa7c7"/><circle cx="70" cy="-530" r="14" fill="${C.oro}"/>`;
    if (P.panza) body += `<path d="M-${torsoW-2},-470 C-${torsoW+26},-380 -${torsoW+16},-296 -${torsoW-22},-292 L${torsoW-22},-292 C${torsoW+16},-296 ${torsoW+26},-380 ${torsoW-2},-470Z" fill="${shirt}"/><path d="M-${torsoW-30},-304 Q0,-284 ${torsoW-30},-304" stroke="${shade(shirt,.82)}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    if (P.canale) body += [-66,-40,-14,14,40,66].map(x=>`<path d="M${x},-540 L${x*.94},-304" stroke="${P.canale===true?'#d5d2c8':P.canale}" stroke-width="4"/>`).join('')+`<path d="M-34,-548 Q0,-520 34,-548" stroke="${P.canale===true?'#d5d2c8':P.canale}" stroke-width="8" fill="none"/>`;
    if (P.cuello) body += `<path d="M-30,-550 L0,-512 L-10,-490 L-46,-540Z M30,-550 L0,-512 L10,-490 L46,-540Z" fill="${shade(shirt, .92)}" stroke="${shade(shirt, .78)}" stroke-width="3"/><path d="M0,-512 V-310" stroke="${shade(shirt, .8)}" stroke-width="4"/>${[-470, -420, -370].map(y => `<circle cx="0" cy="${y}" r="5" fill="${shade(shirt, .62)}"/>`).join('')}`;
    if (P.collar) body += `<path d="M-30,-548 Q0,-480 30,-548" stroke="${P.collar}" stroke-width="4" fill="none"/>`;
    if (P.liso) body += `<path d="M-${torsoW - 4},-330 L${torsoW - 4},-330" stroke="${shade(shirt, .8)}" stroke-width="10"/>`;
    if (P.escudo && typeof window !== 'undefined' && window.PANT) body += `<g transform="translate(8,-492) scale(.036)"><path d="${window.PANT}" fill="${P.escudo}" fill-rule="evenodd"/></g>`;
    if (P.saco) body += `<path d="M-${torsoW},-520 L-${torsoW - 8},-300 L-10,-300 L-22,-548 Q-${torsoW},-548 -${torsoW},-520Z" fill="${shade(shirt, 0.9)}"/><path d="M${torsoW},-520 L${torsoW - 8},-300 L10,-300 L22,-548 Q${torsoW},-548 ${torsoW},-520Z" fill="${shade(shirt, 0.9)}"/><path d="M-22,-548 L22,-548 L0,-470Z" fill="#f4f6fb"/>`;
    if (P.chaqueta) { const k = P.chaqueta; body += `<path d="M-${torsoW},-520 L-${torsoW - 8},-300 L-26,-300 L-20,-548 Q-${torsoW},-548 -${torsoW},-520Z" fill="${k}"/><path d="M${torsoW},-520 L${torsoW - 8},-300 L26,-300 L20,-548 Q${torsoW},-548 ${torsoW},-520Z" fill="${k}"/><path d="M-20,-548 L-46,-548 L-30,-470Z M20,-548 L46,-548 L30,-470Z" fill="${shade(k, 1.6)}"/><path d="M-60,-500 L-66,-330 M62,-500 L58,-330" stroke="#fff" stroke-opacity=".12" stroke-width="6"/><rect x="-28" y="-470" width="4" height="160" fill="#9aa7c7" opacity=".6"/>` }
    if (P.corbata) body += `<path d="M-9,-540 L9,-540 L14,-400 L0,-380 L-14,-400Z" fill="${P.corbata}"/>`;
    if (P.bata) body += `<path d="M-${torsoW + 6},-520 L-${torsoW + 2},-170 L-18,-170 L-26,-548 Q-${torsoW},-550 -${torsoW + 6},-520Z" fill="#f4f6fb"/><path d="M${torsoW + 6},-520 L${torsoW + 2},-170 L18,-170 L26,-548 Q${torsoW},-550 ${torsoW + 6},-520Z" fill="#f4f6fb"/><rect x="40" y="-470" width="34" height="8" fill="${C.cel}"/>`;
    if (P.gabardina) body += `<path d="M-${torsoW + 6},-520 L-${torsoW + 20},-130 L-14,-130 L-26,-548 Q-${torsoW},-550 -${torsoW + 6},-520Z" fill="${P.gabardina}"/><path d="M${torsoW + 6},-520 L${torsoW + 20},-130 L14,-130 L26,-548 Q${torsoW},-550 ${torsoW + 6},-520Z" fill="${P.gabardina}"/><rect x="-${torsoW + 4}" y="-330" width="${2 * torsoW + 8}" height="18" fill="${shade(P.gabardina, 0.7)}"/>`;
    if (P.chaleco) body += `<path d="M-${torsoW},-520 L-${torsoW - 8},-300 L-24,-300 L-30,-548 Q-${torsoW},-548 -${torsoW},-520Z" fill="${P.chaleco}"/><path d="M${torsoW},-520 L${torsoW - 8},-300 L24,-300 L30,-548 Q${torsoW},-548 ${torsoW},-520Z" fill="${P.chaleco}"/><rect x="-${torsoW - 2}" y="-400" width="${torsoW - 26}" height="14" fill="#f4f6fb"/><rect x="26" y="-400" width="${torsoW - 26}" height="14" fill="#f4f6fb"/>`;
    if (P.delantal) body += `<path d="M-60,-500 L60,-500 L70,-200 L-70,-200Z" fill="${P.delantal}"/><path d="M-60,-500 L-30,-548 M60,-500 L30,-548" stroke="${P.delantal}" stroke-width="8"/>`;
    if (P.cinturon) body += `<rect x="-${torsoW - 6}" y="-330" width="${2 * torsoW - 12}" height="22" fill="${P.cinturon}"/><rect x="-14" y="-333" width="28" height="28" rx="4" fill="${C.oro}" stroke="${shade(C.oro, 0.7)}" stroke-width="4"/>`;
    if (P.mochila) body += `<path d="M-60,-548 L-70,-330 M60,-548 L70,-330" stroke="${shade(P.mochila, 0.8)}" stroke-width="16"/>`;
    if (P['armiño']) body += `<path d="M-100,-545 Q0,-470 100,-545 L100,-560 Q0,-490 -100,-560Z" fill="#f4f1e8"/>${[-60, -20, 20, 60].map(x => `<rect x="${x - 3}" y="${-528 + Math.abs(x) * 0.1}" width="6" height="12" fill="#1f1a17"/>`).join('')}`;
    if (P.panuelo) body += `<path d="M-40,-552 L40,-552 L0,-500Z" fill="${P.panuelo}"/>`;
    if (P.capucha === 'atras') body += `<path d="M-70,-560 Q0,-520 70,-560 Q60,-600 0,-602 Q-60,-600 -70,-560Z" fill="${shade(shirt, 0.82)}"/><path d="M-20,-520 L-24,-430 M20,-520 L24,-430" stroke="#f4f6fb" stroke-width="5"/>`;
    // brazos
    const sleeve = astro ? '#eef2fb' : P.chaqueta ? P.chaqueta : (P.bata ? '#f4f6fb' : P.saco ? shade(shirt, 0.9) : P.gabardina ? P.gabardina : shirt);
    const fore = longSleeve ? sleeve : skin, hand = astro ? '#9aa7c7' : skin;
    const item = (k, tot) => k && ITEMS[k] ? `<g transform="translate(0,112) rotate(${-tot})">${ITEMS[k]}</g>` : '';
    const arm = (side, a, e, it) => `<g class="arm${side}" transform="translate(${side === 'L' ? -(torsoW - 4) : torsoW - 4},-525) rotate(${a})"><line x1="0" y1="0" x2="0" y2="118" stroke="${sleeve}" stroke-width="${46 * (P.brazo || 1)}" stroke-linecap="round"/><g class="fore${side}" transform="translate(0,118) rotate(${e})"><line x1="0" y1="0" x2="0" y2="96" stroke="${fore}" stroke-width="${40 * (P.brazo || 1)}" stroke-linecap="round"/>${astro ? `<rect x="-24" y="70" width="48" height="16" fill="#c9d1e8"/>` : ''}${side==='L'&&P.reloj?(P.reloj==='oro'?`<rect x="-24" y="64" width="48" height="18" rx="4" fill="#d4a02c"/><circle cx="0" cy="73" r="14" fill="#2a2420" stroke="#E8B03A" stroke-width="5"/>`:`<rect x="-23" y="66" width="46" height="15" rx="4" fill="#17171c"/><circle cx="0" cy="73" r="14" fill="#f4f6fb" stroke="#c9ced9" stroke-width="5"/><path d="M0,73 V64 M0,73 H6" stroke="#17171c" stroke-width="2.5"/>`):''}${side==='R'&&P.pulsera?`<rect x="-23" y="70" width="46" height="11" rx="5" fill="#E8B03A"/><path d="M-20,76 l6,-5 l6,5 l6,-5 l6,5 l6,-5 l6,5" stroke="#a9791c" stroke-width="2.5" fill="none"/>`:''}<circle cx="0" cy="110" r="25" fill="${hand}"/>${it}</g></g>`;
    const itemR = P.objeto && P.objeto !== 'ninguno' ? P.objeto : '';
    front += arm('L', pose[0], pose[1], '') + arm('R', pose[2], pose[3], item(itemR, pose[2] + pose[3]));
    // cabeza
    let head = `<rect x="-20" y="-580" width="40" height="44" fill="${skinD}"/>`;
    if (astro) head += `<rect x="-62" y="-578" width="124" height="34" rx="16" fill="#c9d1e8"/>`;
    head += `<circle cx="-76" cy="-640" r="16" fill="${skinD}"/><circle cx="76" cy="-640" r="16" fill="${skinD}"/><ellipse cx="0" cy="-645" rx="${P.cara || (mujer ? 74 : 78)}" ry="${P.cara>82?82:80}" fill="${skin}"/>`;
    if (P.barba && P.barba !== 'no') {
      if (P.barba === 'larga') head += `<path d="M-74,-650 Q-82,-520 0,-470 Q82,-520 74,-650 Q60,-600 0,-596 Q-60,-600 -74,-650Z" fill="${hair}"/>`;
      else if (P.barba === 'ligera') head += `<path d="M-76,-636 Q-74,-578 0,-564 Q74,-578 76,-636 Q62,-604 30,-600 Q0,-608 -30,-600 Q-62,-604 -76,-636Z" fill="${hair}" opacity="${P.densidad || .45}"/><path d="M-32,-611 Q0,-626 32,-611 Q16,-606 0,-611 Q-16,-606 -32,-611Z" fill="${hair}" opacity="${Math.min(1, (P.densidad || .45) + .3)}"/><path d="M-12,-590 Q0,-584 12,-590 L9,-580 Q0,-577 -9,-580Z" fill="${hair}" opacity="${P.densidad || .45}"/>`;
      else if (P.barba === 'candado') head += `${P.sombra?`<path d="M-76,-652 Q-74,-584 0,-560 Q74,-584 76,-652 Q64,-606 30,-602 Q0,-610 -30,-602 Q-64,-606 -76,-652Z" fill="${hair}" opacity="${P.sombra}"/>`:''}<path d="M-38,-610 Q0,-632 38,-610 Q20,-603 0,-609 Q-20,-603 -38,-610Z" fill="${hair}"/><path d="M-38,-610 Q-44,-590 -32,-576 Q-8,-552 0,-552 Q8,-552 32,-576 Q44,-590 38,-610 L30,-606 Q32,-592 22,-588 Q0,-582 -22,-588 Q-32,-592 -30,-606Z" fill="${hair}"/>`;
      else if (P.barba === 'perfilada') head += `<path d="M-78,-664 Q-80,-596 -36,-566 Q0,-546 36,-566 Q80,-596 78,-664 L70,-664 Q66,-620 40,-604 Q20,-596 0,-598 Q-20,-596 -40,-604 Q-66,-620 -70,-664Z" fill="${hair}"/><path d="M-36,-610 Q0,-630 36,-610 Q18,-603 0,-609 Q-18,-603 -36,-610Z" fill="${hair}"/><path d="M-14,-590 Q0,-582 14,-590 L10,-578 Q0,-574 -10,-578Z" fill="${hair}"/>`;
      else if (P.barba === 'mostacho') head += `<path d="M-42,-604 Q-36,-628 0,-622 Q36,-628 42,-604 Q20,-606 0,-611 Q-20,-606 -42,-604Z" fill="${hair}"/>`;
      else if (P.barba === 'tres_dias') head += `<path d="M-76,-652 Q-76,-568 0,-562 Q76,-568 76,-652 Q64,-606 30,-604 Q0,-612 -30,-604 Q-64,-606 -76,-652Z" fill="${hair}" opacity=".82"/><path d="M-34,-610 Q0,-630 34,-610 Q16,-607 0,-613 Q-16,-607 -34,-610Z" fill="${hair}" opacity=".9"/>`;
      else if (P.barba === 'bigote') head += `<path d="M-30,-612 Q0,-628 30,-612 Q14,-604 0,-610 Q-14,-604 -30,-612Z" fill="${hair}"/>`;
      else head += `<path d="M-74,-650 Q-74,-570 0,-562 Q74,-570 74,-650 Q62,-604 0,-600 Q-62,-604 -74,-650Z" fill="${hair}"/>`;
    }
    // cara
    const ex = P.expresion || 'feliz';
    head += `<g class="eyes"><ellipse class="eye" cx="-27" cy="-650" rx="8" ry="10" fill="#1d2240"/><ellipse class="eye" cx="27" cy="-650" rx="8" ry="10" fill="#1d2240"/><circle cx="-24" cy="-654" r="2.5" fill="#fff"/><circle cx="30" cy="-654" r="2.5" fill="#fff"/></g>`;
    const cw = P.cejas === 'gruesas' ? 12 : 6, cc = P.cejas === 'gruesas' ? shade(hair, 0.75) : shade(hair, 0.9);
    head += ex === 'sorpresa' ? `<path d="M-42,-684 Q-28,-696 -14,-686 M14,-686 Q28,-696 42,-684" stroke="${cc}" stroke-width="${cw}" fill="none" stroke-linecap="round"/>` : `<path d="M-40,-676 Q-28,-684 -14,-676 M14,-676 Q28,-684 40,-676" stroke="${cc}" stroke-width="${cw}" fill="none" stroke-linecap="round"/>`;
    head += `<path d="M-4,-640 Q6,-622 -6,-618" stroke="${skinD}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    if (ex !== 'serio') head += `<circle cx="-46" cy="-618" r="11" fill="#ff8a8a" opacity=".3"/><circle cx="46" cy="-618" r="11" fill="#ff8a8a" opacity=".3"/>`;
    if (ex === 'sorpresa' || ex === 'hablar' || P.anim === 'hablar') head += `<ellipse class="mouth" cx="0" cy="-598" rx="13" ry="${ex === 'sorpresa' ? 16 : 9}" fill="#6b2430"/>`;
    else if (ex === 'serio') head += `<path d="M-18,-598 L18,-598" stroke="#6b2430" stroke-width="6" stroke-linecap="round"/>`;
    else head += `<path d="M-24,-606 Q0,-582 24,-606 Q0,-596 -24,-606Z" fill="#6b2430" stroke="#6b2430" stroke-width="4" stroke-linejoin="round"/>`;
    if (P.barba === 'larga' || P.barba === 'corta') head += `<path d="M-34,-612 Q0,-630 34,-612 Q16,-606 0,-612 Q-16,-606 -34,-612Z" fill="${hair}"/>`;
    // pelo delante
    if (!helmet && P.capucha !== 'puesta') {
      if (pelo === 'corto' || pelo === 'largo' || pelo === 'coleta' || pelo === 'moño' || pelo === 'mono') head += `<path d="M-82,-640 C-88,-724 -40,-738 0,-738 C40,-738 88,-724 82,-640 C74,-672 50,-690 0,-688 C-30,-688 -50,-680 -60,-668 C-66,-662 -76,-652 -82,-640Z" fill="${hair}"/>`;
      if (pelo === 'moño' || pelo === 'mono') head += `<circle cx="0" cy="-742" r="34" fill="${hair}"/>`;
      if (pelo === 'rizado') { for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 + i / 10); head += `<circle cx="${f(Math.cos(a) * 74)}" cy="${f(-650 + Math.sin(a) * 78)}" r="26" fill="${hair}"/>` } head += `<circle cx="0" cy="-720" r="40" fill="${hair}"/>` }
      if (pelo === 'ondulado') head += `<path d="M-84,-636 C-98,-700 -90,-748 -44,-762 L-50,-780 L-22,-768 C-14,-784 4,-786 14,-774 L34,-788 L36,-768 C62,-768 94,-740 94,-704 L106,-694 L92,-682 C92,-664 88,-652 84,-642 C84,-664 80,-682 70,-696 C72,-686 66,-680 56,-678 C58,-690 52,-698 44,-702 C44,-692 34,-686 22,-686 C26,-696 22,-704 12,-708 C8,-698 -4,-694 -16,-696 C-10,-702 -12,-708 -18,-712 C-32,-698 -48,-692 -62,-692 C-72,-680 -78,-656 -84,-636Z" fill="${hair}"/><path d="M-58,-728 Q-34,-748 -8,-742 M8,-750 Q44,-752 64,-724 M-40,-708 Q-14,-726 14,-718 M30,-722 Q52,-718 66,-704" stroke="${shade(hair,1.9)}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>`;
      if (pelo === 'peinado') { const V = P.vol || 1, u = y => f(-722 + (y + 722) * V), F = P.fleco ? 9 : 0, hs = shade(hair, 2.1), ex = y => 81 * Math.sqrt(Math.max(0, 1 - ((y + 645) / 83) ** 2));
        const L = [], R = []; for (let y = -652; y >= -700; y -= 4) { L.push(`${f(-ex(y))},${y}`); R.unshift(`${f(ex(y))},${y}`) }
        const d = `M${L.join(' L')} C-72,-730 -58,${u(-754)} -36,${u(-760)} C-22,${u(-772)} -4,${u(-770)} 10,${u(-768)} C32,${u(-776)} 58,${u(-760)} 72,${u(-730)} C80,-714 66,-704 ${f(ex(-700))},-700 L${R.join(' L')} L70,-653 Q66,-676 62,-694 C52,-708 34,-713 22,-711 C12,-709 10,${-698 + F} 16,${-686 + F} C8,${-690 + F} 2,-700 -4,-703 C-12,-703 -19,${-692 + F} -16,${-678 + F} C-23,${-688 + F} -29,-698 -35,-701 C-43,-701 -49,${-690 + F} -46,${-681 + F} C-53,${-691 + F} -57,-700 -60,-700 Q-64,-694 -66,-676 L-70,-653Z`;
        let q = `<path d="${d}" fill="${hair}"/>`;
        q += [-1, 1].map(s => `<path d="M${f(s * ex(-652))},-652 L${f(s * 70)},-653 Q${s * 66},-676 ${s * 62},-694 L${f(s * ex(-700))},-700Z" fill="${shade(hair, 1.6)}" opacity=".55"/>`).join('');
        q += [`M44,${u(-756)} C26,${u(-752)} 8,${u(-742)} -10,-732`, `M14,${u(-762)} C-4,${u(-756)} -22,${u(-748)} -38,-736`, `M62,${u(-736)} C46,-730 30,-724 16,-718`].map(dd => `<path d="${dd}" stroke="${hs}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/>`).join('');
        if (P.sueltos) q += [`M-14,${u(-768)} q6,-9 14,-5`, `M22,${u(-773)} q8,-7 13,1`].map(dd => `<path d="${dd}" stroke="${hair}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`).join('');
        head += q }
      if (pelo === 'mechones') { const V = P.vol || 1, L = P.largo || 1, hs = shade(hair, 2.1);
        const lock = (x0, y0, x3, y3, w, s) => { const dx = x3 - x0, dy = y3 - y0, n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n, k = s * .55;
          const P1 = [x0 + (ux * Math.cos(k) - uy * Math.sin(k)) * n * .42, y0 + (uy * Math.cos(k) + ux * Math.sin(k)) * n * .42], P2 = [x3 - (ux * Math.cos(-k) - uy * Math.sin(-k)) * n * .42, y3 - (uy * Math.cos(-k) + ux * Math.sin(-k)) * n * .42];
          const B = t => { const m = 1 - t; return [m * m * m * x0 + 3 * m * m * t * P1[0] + 3 * m * t * t * P2[0] + t * t * t * x3, m * m * m * y0 + 3 * m * m * t * P1[1] + 3 * m * t * t * P2[1] + t * t * t * y3] };
          const Lf = [], Rt = [], C = []; for (let i = 0; i <= 14; i++) { const t = i / 14, [x, y] = B(t), [xa, ya] = B(Math.min(1, t + .01)), [xb, yb] = B(Math.max(0, t - .01)); let nx = -(ya - yb), ny = xa - xb; const nn = Math.hypot(nx, ny) || 1; nx /= nn; ny /= nn; const ww = w * Math.pow(1 - t, .55) + 5; Lf.push([x + nx * ww, y + ny * ww]); Rt.push([x - nx * ww, y - ny * ww]); C.push([x, y]) }
          const pts = Lf.concat(Rt.reverse()); return [`<path d="M${pts.map(q => f(q[0]) + ',' + f(q[1])).join(' L')}Z" fill="${hair}"/>`, `<path d="M${C.slice(3, 11).map(q => f(q[0] + 1) + ',' + f(q[1] + 1)).join(' L')}" stroke="${hs}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>`] };
        const up = y => f(-722 + (y + 722) * V), dn = y => f(-722 + (y + 722) * L);
        const top = [[-40, -748, -92, -728, 22, 1], [-16, -766, -62, -782, 22, -1], [12, -772, 36, -792, 22, 1], [42, -762, 86, -764, 21, -1], [62, -738, 92, -710, 17, 1]];
        const front = P.frente || [[-30, -728, -58, -690, 19, 1], [0, -738, -12, -680, 20, -1], [28, -732, 34, -684, 19, 1], [54, -722, 74, -696, 15, -1]];
        let q = `<path d="M-76,-684 Q-92,${up(-762)} -20,${up(-778)} Q40,${up(-788)} 78,${up(-752)} Q94,-720 78,-684 Q60,-708 30,-714 Q0,-722 -30,-714 Q-60,-708 -76,-684Z" fill="${hair}"/>`, hl = '';
        if (P.lados === 'taper') q += `<path d="M-80,-626 Q-86,-664 -76,-690 L-62,-692 Q-70,-664 -70,-628Z M80,-626 Q86,-664 76,-690 L62,-692 Q70,-664 70,-628Z" fill="${hair}" opacity=".3"/>`;
        top.forEach(([a, b, c, d, w, s]) => { const [x, y] = lock(a, b, c, +up(d), w, s); q += x; hl += y });
        front.forEach(([a, b, c, d, w, s]) => { const [x, y] = lock(a, b, c, +dn(d), w, s); q += x; hl += y });
        head += q + hl }
      if (pelo === 'ondas') { const V = P.vol || 1, T = k => f(-690 + (k + 690) * V), hs = shade(hair, 1.9), fy = P.fleco ? 14 : 0;
        let q = P.lados === 'taper' ? `<path d="M-80,-626 Q-86,-664 -76,-690 L-62,-692 Q-70,-664 -70,-628Z M80,-626 Q86,-664 76,-690 L62,-692 Q70,-664 70,-628Z" fill="${hair}" opacity=".3"/><path d="M-78,-690 Q-80,-700 -70,-706 L-60,-700Z M78,-690 Q80,-700 70,-706 L60,-700Z" fill="${hair}" opacity=".6"/>` : `<path d="M-82,-634 Q-88,-680 -74,-700 L-64,-650Z M82,-634 Q88,-680 74,-700 L64,-650Z" fill="${hair}"/>`;
        q += `<path d="M-76,-686 C-88,-716 -76,-${f(744 + 30 * (V - 1))} -54,${T(-756)} C-36,${T(-776)} -8,${T(-782)} 14,${T(-778)} C42,${T(-784)} 74,${T(-762)} 84,${T(-726)} C90,-706 86,-692 78,-682 C70,-698 56,-${712 - fy} 34,-${702 - fy} C14,-${694 - fy} -2,-${708 - fy} -20,-${716 - fy} C-40,-${724 - fy} -58,-710 -76,-686Z" fill="${hair}"/>`;
        q += [[-58, -728, 0], [-42, -752, 1], [-8, -760, 0], [18, -742, 1]].map(([x, y, k]) => `<path d="M${x},${f(-690 - (-y - 690) * V)} q12,-${8 + k * 3} 24,-3 t24,-5" stroke="${hs}" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".6"/>`).join('');
        if (P.rizos_frente) q += [[-36, -1], [-8, 1], [22, -1]].map(([x, s]) => `<path d="M${x},-${718 - fy} c${s * 10},2 ${s * 11},15 ${s * 1},16 c${-s * 7},1 ${-s * 8},-6 ${-s * 3},-9" stroke="${hair}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('');
        head += q }
      if (pelo === 'rizos') { const V = P.vol || 1, rx = 84 + 10 * V, ry = 70 + 30 * V, cy = -662, fy = P.fleco_y || (-704 + 8 * V), sb = P.lados === 'cortos' ? -664 : -636, hs = shade(hair, 1.85);
        const pt = a => [Math.cos(a) * rx, cy + Math.sin(a) * ry], N = 13; let d = `M${f(-74)},${f(sb)} L${f(-rx * .98)},${f(cy + 6)}`;
        for (let i = 0; i < N; i++) { const [x1, y1] = pt(Math.PI * (1 + (i + 1) / N)), [x0, y0] = pt(Math.PI * (1 + i / N)), r = Math.hypot(x1 - x0, y1 - y0) * .62; d += ` A${f(r)},${f(r)} 0 0 1 ${f(x1)},${f(y1)}` }
        d += ` L74,${f(sb)} Q76,${f(fy - 4)} 64,${f(fy - 8)}`; const F = 6;
        for (let i = 0; i < F; i++) { const x0 = 64 - i * (128 / F), x1 = 64 - (i + 1) * (128 / F), yy = fy + (i % 2 ? 6 : 0) + (P.mechon && i === 3 ? 14 : 0); d += ` Q${f((x0 + x1) / 2)},${f(yy + 16)} ${f(x1)},${f(fy - 4 + (i % 2) * 3)}` }
        d += ` Q-76,${f(fy - 4)} -74,${f(sb)}Z`; let q = `<path d="${d}" fill="${hair}"/>`;
        if (P.lados === 'cortos') q += `<path d="M-82,-622 Q-88,-668 -74,-676 L-70,-632Z M82,-622 Q88,-668 74,-676 L70,-632Z" fill="${hair}" opacity=".75"/>`;
        const S = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 5 - r; c++) S.push([-48 + c * 24 + r * 12, cy - ry * .42 + r * 20 + (c % 2) * 5]);
        S.forEach(([x, y], k) => { q += `<path d="M${f(x)},${f(y)} q${k % 2 ? 9 : -9},-6 0,-13 q${k % 2 ? -8 : 8},-6 1,-13" stroke="${hs}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/>` });
        if (P.mechas) q += [[-34, -1], [-4, 1], [26, -1], [50, 1]].map(([x, s], i) => `<path d="M${x},${f(cy - ry * .82 + (i % 2) * 10)} q${s * 10},10 0,22 q${-s * 10},10 0,22" stroke="${P.mechas}" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('');
        head += q }
      if (pelo === 'rizos_sueltos') { const H = P.alto || 0, hs = shade(hair, 1.9); let q = `<path d="M-82,-628 Q-92,-704 -62,-736 Q-30,-772 ${'0'},-${774 + H} Q40,-772 66,-742 Q94,-708 84,-628 Q78,-662 64,-680 Q40,-700 0,-702 Q-40,-700 -64,-680 Q-76,-664 -82,-628Z" fill="${hair}"/>`;
        const L = [[-70,-718,1],[-46,-748,-1],[-16,-764,1],[16,-764,-1],[46,-750,1],[70,-724,-1],[-56,-700,1],[-24,-712,-1],[8,-716,1],[40,-708,-1],[64,-694,1]];
        L.forEach(([x, y, s]) => { y -= H * .6; q += `<path d="M${x},${y} c${s * 18},-22 ${s * 34},-4 ${s * 22},12 c${-s * 10},12 ${-s * 22},2 ${-s * 12},-10" stroke="${hair}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M${x + s * 6},${y - 6} c${s * 10},-10 ${s * 20},-2 ${s * 14},6" stroke="${hs}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/>` });
        q += `<path d="M-30,-704 c-10,16 -2,34 12,34 M6,-708 c-8,18 2,30 14,30" stroke="${hair}" stroke-width="13" fill="none" stroke-linecap="round"/>`;
        if (P.mechas) q += ['M-46,-748 c18,-22 34,-4 22,12','M16,-764 c-18,-22 -34,-4 -22,12','M46,-750 c18,-22 34,-4 22,12','M-16,-764 c18,-22 34,-4 22,12'].map(d => `<path d="${d}" stroke="${P.mechas}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('');
        head += q }
      if (pelo === 'rizos_arriba') { const R = P.rizo || 20, H = P.alto || 0; let q = `<path d="M-80,-620 Q-90,-694 -62,-720 L-56,-704 Q-70,-672 -68,-632Z M80,-620 Q90,-694 62,-720 L56,-704 Q70,-672 68,-632Z" fill="${hair}" opacity=".88"/>`; const cs = [];
        [[74, 9, 0], [56, 7, 1], [34, 4, 2]].forEach(([rr, n, ri]) => { for (let i = 0; i <= n; i++) { const a = Math.PI * (1.13 + .74 * (i / n)); cs.push([Math.cos(a) * rr, -684 - H - ri * 14 + Math.sin(a) * (rr - 4), R * (1 - ri * .05)]) } });
        if (P.fleco) for (let i = 0; i < 4; i++) cs.push([-34 + i * 20 + (i % 2) * 4, -706 + (i % 2) * 8, R * .72]);
        cs.forEach(([x, y, r], k) => { q += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${hair}"/><path d="M${f(x - r * .45)},${f(y + r * .1)} a${f(r * .5)},${f(r * .5)} 0 1 1 ${f(r * .7)},${f(r * .35)}" stroke="${shade(hair, 1.9)}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".75"/>` }); head += q }
      if (pelo === 'crespo') { const R = P.rizo || 22, rows = [[78, 12, 0], [62, 9, .5], [38, 6, .2]]; let q = ''; const cs = []; rows.forEach(([rr, n, o], ri) => { for (let i = 0; i <= n; i++) { const a = Math.PI * (1.0 + 1.0 * (i / n)); cs.push([Math.cos(a) * rr * (P.cara ? P.cara / 78 : 1), -678 - ri * 12 + Math.sin(a) * (rr - 2), R * (1 - ri * .06), ri * 20 + i]) } }); for (let i = 0; i <= 6; i++) cs.push([-54 + i * 18, -712 + Math.abs(i - 3) * 5, R * .7, 60 + i]);
        cs.forEach(([x, y, r, k]) => { const az = false, c = az ? P.mechas : hair; q += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}"/><path d="M${f(x - r * .45)},${f(y + r * .1)} a${f(r * .5)},${f(r * .5)} 0 1 1 ${f(r * .7)},${f(r * .35)}" stroke="${shade(c, az ? 1.35 : 1.8)}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".8"/>` }); if (P.mechas) q += ['M-70,-694 q-8,-20 8,-30 q16,-8 14,-26','M-40,-704 q-14,-18 2,-32 q14,-12 6,-26','M-8,-712 q-12,-16 4,-30 q14,-12 4,-26','M28,-708 q-10,-18 8,-30 q14,-12 4,-24','M62,-700 q-6,-18 10,-28 q10,-8 2,-20'].map((d, i) => `<path d="${d}" stroke="${i % 2 ? '#5aa0ff' : P.mechas}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join(''); head += `<path d="M-72,-690 Q-70,-748 0,-750 Q70,-748 72,-690 Q40,-716 0,-716 Q-40,-716 -72,-690Z" fill="${hair}"/>` + q }
      if (pelo === 'afro') head += `<path d="M-90,-650 Q-96,-760 0,-770 Q96,-760 90,-650 Q70,-700 0,-702 Q-70,-700 -90,-650Z" fill="${hair}"/>`;
      if (pelo === 'calvo') head += `<path d="M-80,-650 Q-82,-680 -70,-690 L-66,-640Z M80,-650 Q82,-680 70,-690 L66,-640Z" fill="${hair}"/>`;
    }
    if (P.gafas === 'proteccion') head += `<rect x="-62" y="-700" width="124" height="34" rx="16" fill="${C.cel}" fill-opacity=".6" stroke="#5a6290" stroke-width="5"/>`;
    if (P.gafas === 'sol') head += `<rect x="-52" y="-666" width="44" height="30" rx="12" fill="#101018"/><rect x="8" y="-666" width="44" height="30" rx="12" fill="#101018"/><path d="M-8,-656 L8,-656" stroke="#101018" stroke-width="5"/><rect x="-44" y="-660" width="14" height="6" rx="3" fill="#fff" opacity=".35"/><rect x="16" y="-660" width="14" height="6" rx="3" fill="#fff" opacity=".35"/>`;
    if (P.gafas === 'grandes') head += `<rect x="-56" y="-676" width="48" height="44" rx="14" fill="${C.cel}" fill-opacity=".18" stroke="#2a2420" stroke-width="7"/><rect x="8" y="-676" width="48" height="44" rx="14" fill="${C.cel}" fill-opacity=".18" stroke="#2a2420" stroke-width="7"/><path d="M-8,-660 L8,-660 M-56,-664 L-76,-660 M56,-664 L76,-660" stroke="#2a2420" stroke-width="6"/>`;
    if (P.gafas === 'normal') head += `<circle cx="-27" cy="-650" r="20" fill="none" stroke="#1d2240" stroke-width="5"/><circle cx="27" cy="-650" r="20" fill="none" stroke="#1d2240" stroke-width="5"/><path d="M-7,-652 L7,-652" stroke="#1d2240" stroke-width="5"/>`;
    if (P.parche) head += `<path d="M-80,-690 L60,-620" stroke="#1f1a17" stroke-width="5"/><ellipse cx="27" cy="-650" rx="20" ry="18" fill="#1f1a17"/>`;
    if (P.audifonos) head += `<path d="M-84,-640 Q-84,-748 0,-748 Q84,-748 84,-640" stroke="#101943" stroke-width="14" fill="none"/><rect x="-100" y="-668" width="30" height="56" rx="12" fill="${C.oro}"/><rect x="70" y="-668" width="30" height="56" rx="12" fill="${C.oro}"/>`;
    if (P.capucha === 'puesta') head += `<path d="M-108,-650 Q-110,-772 0,-774 Q110,-772 108,-650 Q100,-720 0,-724 Q-100,-720 -108,-650Z" fill="${shade(shirt, 0.8)}"/><path d="M-84,-640 Q-84,-720 0,-724 Q84,-720 84,-640" stroke="${shade(shirt, 0.6)}" stroke-width="8" fill="none"/>`;
    // sombreros
    const hat = P.sombrero, crown = P.corona;
    if (crown) { const h = crown === 'reina' ? 60 : 80; top += `<path d="M-70,-706 L-70,${-706 - h} L-40,${-706 - h * 0.55} L-14,${-706 - h} L0,${-706 - h * 0.5} L14,${-706 - h} L40,${-706 - h * 0.55} L70,${-706 - h} L70,-706Z" fill="${C.oro}" stroke="${shade(C.oro, 0.75)}" stroke-width="4" stroke-linejoin="round"/><rect x="-72" y="-718" width="144" height="18" rx="4" fill="${shade(C.oro, 0.85)}"/><circle cx="0" cy="-742" r="9" fill="#d9433b"/><circle cx="-40" cy="-735" r="7" fill="${C.cel}"/><circle cx="40" cy="-735" r="7" fill="${C.cel}"/>${[-70, -14, 14, 70].map(x => `<circle cx="${x}" cy="${-706 - h - 6}" r="7" fill="#f4f1e8"/>`).join('')}` }
    if (hat === 'vikingo') top += `<path d="M-84,-680 A84,84 0 0 1 84,-680Z" fill="#9aa7c7"/><rect x="-88" y="-690" width="176" height="18" rx="6" fill="#7d8bb0"/><rect x="-8" y="-760" width="16" height="80" fill="#7d8bb0"/><path d="M-78,-700 C-120,-710 -134,-760 -118,-790 C-112,-752 -96,-730 -70,-724Z" fill="#f3ead8"/><path d="M78,-700 C120,-710 134,-760 118,-790 C112,-752 96,-730 70,-724Z" fill="#f3ead8"/>`;
    if (hat === 'chef') top += `<rect x="-60" y="-760" width="120" height="60" fill="#f4f6fb"/><circle cx="-45" cy="-780" r="40" fill="#f4f6fb"/><circle cx="0" cy="-800" r="46" fill="#f4f6fb"/><circle cx="45" cy="-780" r="40" fill="#f4f6fb"/><rect x="-64" y="-712" width="128" height="16" fill="#e6eaf5"/>`;
    if (hat === 'vasija') top += `<path d="M-62,-772 L62,-772 L58,-748 Q112,-700 102,-620 Q94,-552 0,-542 Q-94,-552 -102,-620 Q-112,-700 -58,-748Z" fill="#b5703a" stroke="#7a4a22" stroke-width="6"/><rect x="-68" y="-790" width="136" height="24" rx="9" fill="#9a5c2e" stroke="#7a4a22" stroke-width="5"/><path d="M-86,-690 Q0,-676 86,-690" stroke="#7a4a22" stroke-width="6" fill="none"/><rect x="-50" y="-646" width="100" height="16" rx="7" fill="#2a1a10"/>`;
    if (hat === 'casco_obra') top += `<path d="M-86,-680 Q-86,-772 0,-774 Q86,-772 86,-680Z" fill="${C.oro}"/><rect x="-100" y="-690" width="200" height="18" rx="9" fill="${shade(C.oro, 0.85)}"/><rect x="-10" y="-772" width="20" height="90" fill="${shade(C.oro, 0.9)}"/>`;
    if (hat === 'policia') top += `<path d="M-84,-694 L-112,-756 Q0,-790 112,-756 L84,-694Z" fill="${C.navy2}"/><rect x="-88" y="-702" width="176" height="30" rx="6" fill="#101010"/><rect x="-88" y="-694" width="176" height="6" fill="${C.oro}"/><path d="M0,-748 L18,-738 L14,-716 L0,-708 L-14,-716 L-18,-738Z" fill="${C.oro}"/><path d="M-86,-674 Q0,-640 86,-674 L86,-664 Q0,-628 -86,-664Z" fill="#0a0a0a"/>`;
    if (hat === 'gorra') top += `<path d="M-82,-672 Q-82,-758 0,-760 Q82,-758 82,-672Z" fill="${P.color_gorra || C.navy2}"/><path d="M20,-676 L140,-670 Q140,-656 120,-656 L20,-660Z" fill="${P.color_gorra ? shade(P.color_gorra, 0.75) : C.navy}"/><circle cx="0" cy="-760" r="8" fill="${C.oro}"/>`;
    if (hat === 'pirata') top += `<path d="M-130,-690 Q0,-650 130,-690 Q110,-790 0,-800 Q-110,-790 -130,-690Z" fill="#1f1a17"/><path d="M-20,-740 l20,-14 l20,14 l-20,14Z" fill="#f4f1e8"/>`;
    if (hat === 'detective') top += `<ellipse cx="0" cy="-696" rx="120" ry="22" fill="${shade(P.gabardina || '#a07850', 0.6)}"/><path d="M-70,-696 Q-72,-780 0,-784 Q72,-780 70,-696Z" fill="${shade(P.gabardina || '#a07850', 0.6)}"/><rect x="-70" y="-716" width="140" height="16" fill="#1f1a17"/>`;
    // casco de astronauta
    if (helmet) {
      const vis = P.visor === true || P.visor === 'si' || P.visor === 'oro';
      top += `<defs><radialGradient id="${id}gl" cx="35%" cy="30%"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="${C.cel}" stop-opacity=".18"/></radialGradient><linearGradient id="${id}vi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#b98a2a"/></linearGradient></defs>`;
      top += `<circle cx="0" cy="-648" r="116" fill="url(#${id}${vis ? 'vi' : 'gl'})" stroke="#eef2fb" stroke-width="16"/><path d="M-70,-720 Q-40,-750 0,-752" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" opacity=".8"/><rect x="-80" y="-548" width="160" height="26" rx="12" fill="#c9d1e8"/><circle cx="104" cy="-660" r="12" fill="${C.oro}"/>`;
    }
    if (P.angosta) head = `<g transform="translate(0,-645) scale(${P.angosta},${P.alargada || 1}) translate(0,645)">${head}</g>`;
    const svg = `<g class="pbody">${back}${body}<g class="ph">${head}${top}</g>${front}</g>`;
    const isWave = P.pose === 'saludar', isCele = P.pose === 'celebrar';
    return {
      svg, box: [-170, -900, 340, 900], upd(Q, lt, t) {
        const an = P.anim || (astro && !helmet ? 'respirar' : astro ? 'flotar' : 'respirar');
        // parpadeo
        const bl = (t % 3.6) < 0.12 ? 0.15 : 1; Q('.eye').forEach(e => e.setAttribute('ry', f(10 * bl)));
        const m = Q('.mouth')[0]; if (m && (P.anim === 'hablar' || ex === 'hablar')) m.setAttribute('ry', f(3 + 9 * Math.abs(Math.sin(t * 11))));
        const fr = Q('.foreR')[0], fl = Q('.foreL')[0], ar = Q('.armR')[0], al = Q('.armL')[0];
        if (isWave) fr.setAttribute('transform', `translate(0,118) rotate(${f(pose[3] + 28 * Math.sin(t * 7))})`);
        if (isCele) { ar.setAttribute('transform', `translate(${torsoW - 4},-525) rotate(${f(pose[2] + 12 * Math.sin(t * 8))})`); al.setAttribute('transform', `translate(${-(torsoW - 4)},-525) rotate(${f(pose[0] - 12 * Math.sin(t * 8))})`) }
        let bob = 0, rot = 0;
        if (an === 'caminar') { const s = Math.sin(t * 7); Q('.legL')[0] && Q('.legL')[0].setAttribute('transform', `rotate(${f(s * 8)} -42 -320)`); Q('.legR')[0] && Q('.legR')[0].setAttribute('transform', `rotate(${f(-s * 8)} 42 -320)`); bob = -Math.abs(Math.cos(t * 7)) * 12; if (!isWave && !isCele) { ar.setAttribute('transform', `translate(${torsoW - 4},-525) rotate(${f(pose[2] + s * 14)})`); al.setAttribute('transform', `translate(${-(torsoW - 4)},-525) rotate(${f(pose[0] + s * 14)})`) } }
        else if (an === 'saltar' || an === 'celebrar') bob = -Math.abs(Math.sin(t * 5)) * 50;
        else if (an === 'flotar') { bob = Math.sin(t * 1.4) * 22; rot = Math.sin(t * 0.9) * 5 }
        else bob = Math.sin(t * 2) * 3;
        Q('.pbody')[0].setAttribute('transform', `translate(0,${f(bob)}) rotate(${f(rot)} 0 -400)`);
        Q('.ph')[0].setAttribute('transform', `rotate(${f(Math.sin(t * 1.3) * 2.5)} 0 -560)` + (P.cabeza ? ` translate(0,-560) scale(${P.cabeza}) translate(0,560)` : ''));
      }
    };
  }

  // ---------- animales y criaturas (pies en 0,0; miran a la derecha) ----------
  function bicho(s) {
    const t0 = s.p; const c1 = s.color ? (PELO[s.color] || s.color) : null;
    let h = '', box = [-200, -360, 400, 370], upd = () => { };
    const eye = (x, y, r = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle class="pup" cx="${x + r * 0.3}" cy="${y}" r="${r * 0.55}" fill="#1d2240"/>`;
    if (t0 === 'escarabajo') {
      const sc = c1 || '#2e7d5b', sd = shade(sc, 0.7);
      const legs = (dark) => [-70, -10, 50].map((x, i) => `<g class="lg${dark ? 'b' : 'f'}" data-i="${i}" data-x="${x}"><path d="M${x},-70 L${x + (dark ? -14 : 18)},-34 L${x + (dark ? -6 : 30)},0" stroke="${dark ? '#0d1230' : '#1d2240'}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('');
      h = legs(true) + `<ellipse cx="-15" cy="-118" rx="128" ry="84" fill="${sc}"/><path d="M100,-158 Q0,-215 -138,-118" stroke="${sd}" stroke-width="7" fill="none"/><ellipse cx="-30" cy="-165" rx="60" ry="15" fill="#fff" opacity=".28" transform="rotate(-10 -30 -165)"/><ellipse cx="98" cy="-118" rx="46" ry="52" fill="${sd}"/><circle cx="142" cy="-108" r="32" fill="#1d2240"/>${eye(152, -116, 9)}<path d="M160,-130 Q180,-170 205,-188" stroke="#1d2240" stroke-width="6" fill="none"/><circle cx="208" cy="-190" r="9" fill="#1d2240"/><path d="M150,-138 Q160,-180 172,-200" stroke="#1d2240" stroke-width="5" fill="none"/><path d="M168,-96 L188,-88 L172,-80" fill="#1d2240"/>` + legs(false);
      upd = (Q, lt, t) => { ['.lgf', '.lgb'].forEach((k, j) => Q(k).forEach((e, i) => e.setAttribute('transform', `rotate(${f(Math.sin(t * 9 + i * 2 + j * 3) * 10)} ${e.dataset.x} -70)`))) };
    } else if (t0 === 'hormiga') {
      const sc = c1 || '#4a2a1a';
      h = [-60, 0, 50].map((x, i) => `<path class="lgf" data-x="${x}" d="M${x / 2},-80 L${x + 10},-40 L${x + 20},0" stroke="${sc}" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('') + `<ellipse cx="-90" cy="-95" rx="62" ry="46" fill="${sc}"/><ellipse cx="-5" cy="-95" rx="36" ry="26" fill="${sc}"/><circle cx="62" cy="-112" r="34" fill="${sc}"/>${eye(74, -120, 8)}<path d="M80,-140 Q100,-190 130,-200 M70,-142 Q80,-190 100,-215" stroke="${sc}" stroke-width="5" fill="none"/><ellipse cx="-100" cy="-118" rx="22" ry="8" fill="#fff" opacity=".25"/>`;
      upd = (Q, lt, t) => Q('.lgf').forEach((e, i) => e.setAttribute('transform', `rotate(${f(Math.sin(t * 10 + i * 2) * 12)} ${+e.dataset.x / 2} -80)`));
    } else if (t0 === 'abeja') {
      const id = 'ab' + (uid++);
      h = `<g class="fly"><defs><clipPath id="${id}"><ellipse cx="0" cy="-160" rx="92" ry="64"/></clipPath></defs><ellipse class="wg" cx="-10" cy="-225" rx="58" ry="36" fill="#e6eeff" opacity=".75" transform="rotate(-20 -10 -225)"/><path d="M-92,-160 L-130,-150 L-92,-140Z" fill="#1d2240"/><ellipse cx="0" cy="-160" rx="92" ry="64" fill="#f5c33b"/><g clip-path="url(#${id})"><rect x="-55" y="-230" width="28" height="140" fill="#1d2240"/><rect x="5" y="-230" width="28" height="140" fill="#1d2240"/></g><circle cx="92" cy="-168" r="44" fill="#1d2240"/>${eye(108, -176, 11)}<path d="M100,-206 Q110,-250 135,-262 M88,-208 Q88,-250 104,-270" stroke="#1d2240" stroke-width="5" fill="none"/><ellipse class="wg2" cx="20" cy="-228" rx="62" ry="38" fill="#fff" opacity=".85" transform="rotate(15 20 -228)"/></g>`;
      upd = (Q, lt, t) => { const k = 0.35 + 0.65 * Math.abs(Math.sin(t * 30)); Q('.wg').concat(Q('.wg2')).forEach(e => e.setAttribute('transform', `${e.getAttribute('transform').split(')')[0]}) scale(1,${f(k)})`)); Q('.fly')[0].setAttribute('transform', `translate(${f(Math.sin(t * 1.3) * 30)},${f(Math.sin(t * 2.6) * 24 - 40)})`) };
    } else if (t0 === 'mariposa') {
      const a = c1 || C.cel, b = C.oro;
      const wing = `<path d="M0,-200 C-60,-330 -230,-330 -200,-210 C-180,-150 -60,-170 0,-190Z" fill="${a}"/><path d="M0,-185 C-80,-170 -190,-110 -130,-60 C-90,-30 -30,-100 0,-170Z" fill="${b}"/><circle cx="-130" cy="-245" r="22" fill="#fff" opacity=".7"/><circle cx="-100" cy="-105" r="14" fill="#fff" opacity=".6"/>`;
      h = `<g class="fly"><g class="wl">${wing}</g><g class="wr" transform="scale(-1,1)">${wing}</g><ellipse cx="0" cy="-170" rx="14" ry="80" fill="#1d2240"/><circle cx="0" cy="-260" r="18" fill="#1d2240"/><path d="M-6,-272 Q-30,-320 -46,-330 M6,-272 Q30,-320 46,-330" stroke="#1d2240" stroke-width="5" fill="none"/></g>`;
      upd = (Q, lt, t) => { const k = 0.25 + 0.75 * Math.abs(Math.cos(t * 9)); Q('.wl')[0].setAttribute('transform', `scale(${f(k)},1)`); Q('.wr')[0].setAttribute('transform', `scale(${f(-k)},1)`); Q('.fly')[0].setAttribute('transform', `translate(${f(Math.sin(t * 1.1) * 40)},${f(Math.sin(t * 2.2) * 30 - 60)})`) };
      box = [-240, -420, 480, 430];
    } else if (t0 === 'perro' || t0 === 'gato') {
      const dog = t0 === 'perro', sc = c1 || (dog ? '#c98a4b' : '#8f96ad'), sd = shade(sc, 0.75);
      const leg = (x, k) => `<g class="lg" data-x="${x}" data-k="${k}"><rect x="${x - 14}" y="-120" width="28" height="112" rx="12" fill="${k ? sd : sc}"/><ellipse cx="${x + 4}" cy="-8" rx="20" ry="10" fill="${k ? sd : sc}"/></g>`;
      h = leg(-70, 1) + leg(60, 1) + `<path class="tail" d="M-110,-150 Q-170,-200 ${dog ? '-150,-240' : '-140,-290'}" stroke="${sc}" stroke-width="${dog ? 22 : 16}" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-150" rx="${dog ? 118 : 108}" ry="${dog ? 62 : 54}" fill="${sc}"/>` + leg(-50, 0) + leg(80, 0);
      h += `<g class="hd"><circle cx="120" cy="-215" r="${dog ? 58 : 54}" fill="${sc}"/>` + (dog ? `<ellipse cx="172" cy="-198" rx="38" ry="28" fill="${shade(sc, 1.1)}"/><circle cx="205" cy="-206" r="11" fill="#1d2240"/><path d="M92,-262 Q60,-250 70,-180 Q96,-196 104,-240Z" fill="${sd}"/><path d="M160,-176 Q168,-160 182,-170" stroke="#1d2240" stroke-width="4" fill="none"/><ellipse class="tg" cx="176" cy="-166" rx="9" ry="14" fill="#ff7a8a"/>` : `<path d="M82,-250 L92,-310 L124,-262Z M130,-266 L162,-306 L166,-246Z" fill="${sc}"/><path d="M92,-262 L96,-292 L112,-268Z M140,-266 L158,-290 L158,-254Z" fill="#ffb0c0"/><path d="M162,-206 l10,8 l-10,6Z" fill="#ff8aa0"/><path d="M168,-196 L215,-206 M168,-192 L215,-188" stroke="#e6eeff" stroke-width="3"/>`) + `${eye(140, -228, 11)}</g>`;
      h += `<rect x="72" y="-176" width="70" height="16" rx="8" fill="${C.oro}" transform="rotate(-20 107 -168)"/>`;
      upd = (Q, lt, t) => { Q('.tail')[0].setAttribute('transform', `rotate(${f(Math.sin(t * (dog ? 14 : 3)) * (dog ? 14 : 8))} -110 -150)`); Q('.hd')[0].setAttribute('transform', `rotate(${f(Math.sin(t * 1.5) * 4)} 100 -180)`); if (s.anim === 'caminar') Q('.lg').forEach((e, i) => e.setAttribute('transform', `rotate(${f(Math.sin(t * 8 + i * Math.PI / 2) * 14)} ${e.dataset.x} -120)`)) };
      box = [-200, -330, 440, 340];
    } else if (t0 === 'pajaro') {
      const sc = c1 || C.cel;
      h = `<g class="fly"><path d="M-70,-130 L-130,-150 L-120,-110Z" fill="${shade(sc, 0.75)}"/><circle cx="0" cy="-130" r="82" fill="${sc}"/><ellipse cx="18" cy="-100" rx="50" ry="42" fill="#f4f6fb"/>${eye(40, -160, 13)}<path d="M76,-150 L120,-136 L76,-122Z" fill="${C.oro}"/><ellipse class="wg" cx="-20" cy="-130" rx="56" ry="30" fill="${shade(sc, 0.8)}"/><path d="M-10,-50 L-16,0 M20,-50 L26,0" stroke="${C.oro}" stroke-width="7"/></g>`;
      upd = (Q, lt, t) => { Q('.wg')[0].setAttribute('transform', `rotate(${f(-20 + Math.sin(t * 14) * 30)} 10 -130)`); Q('.fly')[0].setAttribute('transform', `translate(0,${f(s.anim === 'volar' ? Math.sin(t * 2) * 30 - 80 : -Math.abs(Math.sin(t * 3)) * 20)})`) };
    } else if (t0 === 'robot') {
      const sc = c1 || '#e6eeff';
      h = `<g class="rb"><rect x="-70" y="-110" width="40" height="110" rx="14" fill="${shade(sc, 0.8)}"/><rect x="30" y="-110" width="40" height="110" rx="14" fill="${shade(sc, 0.8)}"/><rect x="-110" y="-330" width="220" height="230" rx="36" fill="${sc}"/><rect x="-60" y="-290" width="120" height="70" rx="12" fill="#06122e"/>${[0, 1, 2].map(i => `<circle class="lt" cx="${-30 + i * 30}" cy="-255" r="10" fill="${[C.oro, '#7CFFB2', C.cel][i]}"/>`).join('')}<g class="arL"><rect x="-150" y="-310" width="38" height="140" rx="18" fill="${shade(sc, 0.85)}"/><circle cx="-131" cy="-160" r="24" fill="${C.oro}"/></g><g class="arR"><rect x="112" y="-310" width="38" height="140" rx="18" fill="${shade(sc, 0.85)}"/><circle cx="131" cy="-160" r="24" fill="${C.oro}"/></g><rect x="-20" y="-360" width="40" height="34" fill="${shade(sc, 0.8)}"/><rect x="-100" y="-540" width="200" height="180" rx="44" fill="${sc}"/><rect x="-76" y="-512" width="152" height="110" rx="30" fill="#06122e"/><rect class="re" x="-46" y="-480" width="26" height="38" rx="13" fill="${C.cel}"/><rect class="re" x="20" y="-480" width="26" height="38" rx="13" fill="${C.cel}"/><path d="M-24,-428 Q0,-414 24,-428" stroke="${C.cel}" stroke-width="6" fill="none" stroke-linecap="round"/><line x1="0" y1="-540" x2="0" y2="-590" stroke="${shade(sc, 0.7)}" stroke-width="8"/><circle class="ant" cx="0" cy="-598" r="15" fill="${C.oro}"/></g>`;
      // extras (2026-12-26, video de los agentes que se casaron): corbatin, velo, notas (♪ flotando), corazones, triste (boca hacia abajo), apagado (ojos apagados).
      if (s.triste) h = h.replace('M-24,-428 Q0,-414 24,-428', 'M-24,-418 Q0,-434 24,-418');
      if (s.apagado) h = h.split(`fill="${C.cel}"/><rect class="re"`).join(`fill="#3a4466"/><rect class="re"`).replace(/(class="re" x="20"[^>]*fill=")[^"]*"/, '$1#3a4466"');
      let ex = '';
      if (s.corbatin) ex += `<g transform="translate(0,-336)"><path d="M0,0 L-44,-24 L-44,24Z M0,0 L44,-24 L44,24Z" fill="${C.oro}" stroke="#b07f1c" stroke-width="4"/><circle r="12" fill="#b07f1c"/></g>`;
      if (s.velo) ex += `<path d="M-96,-520 Q-150,-300 -130,-190 L-60,-230 Q-90,-380 -70,-510Z M96,-520 Q150,-300 130,-190 L60,-230 Q90,-380 70,-510Z" fill="#fff" opacity=".82"/><g>${[-80, -40, 0, 40, 80].map((x, i) => `<circle cx="${x}" cy="${-548 + Math.abs(x) * 0.25}" r="17" fill="${['#ff9ab0', '#fff', C.oro, '#fff', '#ff9ab0'][i]}"/>`).join('')}</g>`;
      h = h.replace(/<\/g>$/, ex + '</g>');
      if (s.notas) h += [0, 1, 2, 3].map(i => `<text class="nt" data-i="${i}" x="0" y="0" font-family="Poppins" font-weight="800" font-size="${70 + (i % 2) * 20}" fill="${i % 2 ? C.oro : C.cel}" text-anchor="middle">${i % 2 ? '♫' : '♪'}</text>`).join('');
      if (s.corazones) h += [0, 1, 2].map(i => `<path class="hz" data-i="${i}" d="M0,20 C-60,-20 -40,-70 0,-45 C40,-70 60,-20 0,20Z" fill="${i === 1 ? C.oro : '#ff6b8a'}"/>`).join('');
      box = [-170, -640, 340, 650];
      upd = (Q, lt, t) => { Q('.nt').forEach(e => { const i = +e.dataset.i, q = (t * 0.55 + i * 0.25) % 1; e.setAttribute('transform', `translate(${f((i % 2 ? 1 : -1) * (120 + q * 60) + Math.sin(t * 3 + i) * 14)},${f(-560 - q * 220)}) rotate(${f(Math.sin(t * 2 + i) * 15)})`); e.setAttribute('opacity', f(Math.sin(q * Math.PI))) });
        Q('.hz').forEach(e => { const i = +e.dataset.i, q = (t * 0.45 + i / 3) % 1; e.setAttribute('transform', `translate(${f((i - 1) * 90 + Math.sin(t * 2.5 + i * 2) * 20)},${f(-600 - q * 260)}) scale(${f(0.7 + q * 0.6)})`); e.setAttribute('opacity', f(Math.sin(q * Math.PI))) });
        Q('.ant')[0].setAttribute('opacity', s.apagado ? 0.2 : Math.floor(t * 3) % 2 ? 1 : 0.3); const bl = (t % 3) < 0.12 ? 0.15 : 1; Q('.re').forEach(e => { e.setAttribute('height', f(38 * bl)); e.setAttribute('y', f(-480 + 19 * (1 - bl))) }); Q('.lt').forEach((e, i) => e.setAttribute('opacity', (Math.floor(t * 4) + i) % 3 ? 1 : 0.25)); Q('.arR')[0].setAttribute('transform', `rotate(${f(s.pose === 'saludar' ? -150 + Math.sin(t * 7) * 20 : Math.sin(t * 2) * 6)} 131 -300)`); Q('.rb')[0].setAttribute('transform', `translate(0,${f(Math.sin(t * 2) * 6)})`) };
    } else if (t0 === 'caballero') {
      // caballero con armadura genérico (2026-12-13; no es ningún personaje de un juego): espada y escudo. caido:true = tendido en el suelo; anim:"atacar" balancea la espada.
      const ar = c1 || '#9aa3b8', ad = shade(ar, 0.72), cp = s.capa || '#1b2a6b';
      h = `<g class="kn"><path d="M-62,-300 L-95,-20 L95,-20 L62,-300Z" fill="${cp}"/>
        <rect x="-48" y="-120" width="38" height="118" rx="10" fill="${ad}"/><rect x="10" y="-120" width="38" height="118" rx="10" fill="${ad}"/><rect x="-56" y="-14" width="48" height="16" rx="6" fill="#3a3f55"/><rect x="8" y="-14" width="48" height="16" rx="6" fill="#3a3f55"/>
        <path d="M-70,-310 L70,-310 L60,-110 L-60,-110Z" fill="${ar}" stroke="${ad}" stroke-width="6"/><rect x="-66" y="-140" width="132" height="22" rx="6" fill="${C.oro}"/><path d="M0,-300 L0,-150" stroke="${ad}" stroke-width="6"/>
        <circle cx="-78" cy="-290" r="30" fill="${ad}"/><circle cx="78" cy="-290" r="30" fill="${ad}"/>
        <g class="hd"><path d="M-52,-330 Q-56,-440 0,-450 Q56,-440 52,-330Z" fill="${ar}" stroke="${ad}" stroke-width="6"/><rect x="-36" y="-405" width="72" height="12" rx="5" fill="#1a1f3a"/><rect x="-6" y="-405" width="12" height="60" rx="5" fill="#1a1f3a"/><path d="M0,-450 Q30,-500 70,-480 Q40,-470 20,-445Z" fill="#d9433b"/></g>
        <g class="esp"><rect x="-8" y="-470" width="16" height="250" rx="4" fill="#e6eeff" stroke="#9aa3b8" stroke-width="3" transform="translate(110,0)"/><rect x="80" y="-226" width="60" height="14" rx="5" fill="${C.oro}"/><rect x="104" y="-212" width="12" height="44" rx="5" fill="#5a3a1e"/></g>
        <g transform="translate(-98,-230)"><path d="M-46,-60 L46,-60 L46,10 Q46,60 0,80 Q-46,60 -46,10Z" fill="#1b2a6b" stroke="${C.oro}" stroke-width="7"/><path d="M0,-50 L0,70 M-38,-5 L38,-5" stroke="${C.oro}" stroke-width="7"/></g></g>`;
      box = [-200, -520, 400, 530];
      upd = (Q, lt, t) => { const k = Q('.kn')[0];
        if (s.caido) { k.setAttribute('transform', 'translate(-230,-72) rotate(90)'); return }
        k.setAttribute('transform', `translate(0,${f(-Math.abs(Math.sin(t * 2)) * 4)})`);
        Q('.esp')[0].setAttribute('transform', s.anim === 'atacar' ? `rotate(${f(-30 + Math.sin(t * 6) * 35)} 110 -200)` : 'rotate(-8 110 -200)') };
    } else if (t0 === 'celular') {
      // celular de barra de los 2000, genérico y sin marca (2026-12-13). anim:"sonar" (por defecto) vibra con ondas; anim:"quieto" no. pantalla: texto de la pantalla.
      const sc = c1 || '#2f3a5a', txt = s.pantalla || 'Llamando…';
      const keys = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) keys.push(`<rect x="${-78 + c * 56}" y="${-250 + r * 46}" width="44" height="30" rx="12" fill="#c9d1e8"/><text x="${-56 + c * 56}" y="${-229 + r * 46}" font-family="Poppins" font-weight="700" font-size="18" fill="#2f3a5a" text-anchor="middle">${['1','2','3','4','5','6','7','8','9','*','0','#'][r * 3 + c]}</text>`);
      const wave = (k) => `<g class="wv" data-k="${k}" fill="none" stroke="${C.oro}" stroke-width="9" stroke-linecap="round"><path d="M${120 + k * 34},-470 A${70 + k * 34},${70 + k * 34} 0 0 1 ${120 + k * 34},-330"/><path d="M${-120 - k * 34},-470 A${70 + k * 34},${70 + k * 34} 0 0 0 ${-120 - k * 34},-330"/></g>`;
      h = `${wave(0)}${wave(1)}<g class="cel"><rect x="-120" y="-640" width="240" height="640" rx="70" fill="${sc}" stroke="#1a2038" stroke-width="10"/><rect x="-30" y="-618" width="60" height="10" rx="5" fill="#1a2038"/>
        <rect x="-92" y="-590" width="184" height="170" rx="16" fill="#1a2038"/><rect x="-80" y="-578" width="160" height="146" rx="8" fill="#9bd06a"/>
        <text x="0" y="-530" font-family="Poppins" font-weight="800" font-size="46" fill="#2f4a1a" text-anchor="middle">♪ ♫</text><text x="0" y="-470" font-family="Poppins" font-weight="700" font-size="22" fill="#2f4a1a" text-anchor="middle" textLength="${txt.length > 10 ? 140 : ''}">${txt}</text>
        <rect x="-58" y="-402" width="116" height="34" rx="17" fill="#a9c8ff"/><circle cx="-90" cy="-385" r="16" fill="#4caf6e"/><circle cx="90" cy="-385" r="16" fill="#d9433b"/>${keys.join('')}</g>`;
      box = [-260, -700, 520, 710];
      upd = (Q, lt, t) => { const on = s.anim !== 'quieto'; const ring = on && (t % 1.6) < 1.1; Q('.cel')[0].setAttribute('transform', `rotate(${ring ? f(Math.sin(t * 60) * 3) : 0} 0 -320)`);
        Q('.wv').forEach(e => { const k = +e.dataset.k; const q = ((t * 1.8 + k * 0.5) % 1); e.setAttribute('opacity', ring ? f(1 - q) : 0) }) };
    } else if (t0 === 'mascota_virtual') {
      // mascota virtual de bolsillo de los 90 (huevito con pantalla LCD y 3 botones), genérica y sin marca (2026-12-14). La criatura de la pantalla es propia.
      // estado: "feliz" (salta), "llama" (pide atención: "!" y vibra con ondas), "muerto" (lápida pixelada). ~650 de alto a escala 1.
      const sc = c1 || C.cel, sd = shade(sc, 0.72), st = s.estado || 'feliz', px = 17;
      const SPR = {
        feliz: ['....#.....', '.....##...', '..######..', '.########.', '##..##..##', '##..##..##', '##########', '###.##.###', '####..####', '.########.', '..##..##..'],
        muerto: ['...####...', '..#....#..', '.#..##..#.', '.#.####.#.', '.#..##..#.', '.#..##..#.', '.#......#.', '.#......#.', '.#......#.', '##########', '##########'] };
      const spr = (rows) => rows.map((r, y) => [...r].map((ch, x) => ch === '#' ? `<rect x="${-85 + x * px}" y="${-446 + y * px}" width="${px - 1}" height="${px - 1}" fill="#26301c"/>` : '').join('')).join('');
      const wave = (k) => `<g class="wv" data-k="${k}" fill="none" stroke="${C.oro}" stroke-width="9" stroke-linecap="round"><path d="M${250 + k * 34},-420 A${80 + k * 34},${80 + k * 34} 0 0 1 ${250 + k * 34},-260"/><path d="M${-250 - k * 34},-420 A${80 + k * 34},${80 + k * 34} 0 0 0 ${-250 - k * 34},-260"/></g>`;
      h = `${st === 'llama' ? wave(0) + wave(1) : ''}<g class="mv">
        <circle cx="0" cy="-640" r="34" fill="none" stroke="#c9d1e8" stroke-width="12"/>${[0, 1, 2].map(i => `<ellipse cx="0" cy="${-700 - i * 44}" rx="13" ry="22" fill="none" stroke="#c9d1e8" stroke-width="9"/>`).join('')}
        <path d="M0,-622 C175,-622 240,-340 240,-235 C240,-85 135,8 0,8 C-135,8 -240,-85 -240,-235 C-240,-340 -175,-622 0,-622Z" fill="${sc}" stroke="${C.navy}" stroke-width="12"/>
        <path d="M-150,-470 C-120,-560 -60,-590 -10,-596" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round" opacity=".55"/>
        ${[[-170, -300], [170, -300], [-150, -120], [150, -120], [0, -560], [-110, -520], [110, -520]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="11" fill="${sd}" opacity=".7"/>`).join('')}
        <rect x="-140" y="-480" width="280" height="270" rx="34" fill="${C.navy}"/><rect x="-118" y="-458" width="236" height="226" rx="14" fill="#c8d6a6"/>
        <g class="spr">${spr(st === 'muerto' ? SPR.muerto : SPR.feliz)}</g>
        ${st === 'llama' ? `<g class="exc"><rect x="70" y="-452" width="16" height="44" fill="#26301c"/><rect x="70" y="-400" width="16" height="16" fill="#26301c"/></g>` : ''}
        ${[[-80, -150], [0, -118], [80, -150]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="27" fill="${C.oro}" stroke="${C.navy}" stroke-width="7"/>`).join('')}</g>`;
      box = [-330, -800, 660, 820];
      upd = (Q, lt, t) => { const ring = st === 'llama' && (t % 1.6) < 1.1;
        Q('.mv')[0].setAttribute('transform', `rotate(${ring ? f(Math.sin(t * 60) * 3) : f(Math.sin(t * 1.5) * 2)} 0 -300)`);
        if (st === 'feliz') Q('.spr')[0].setAttribute('transform', `translate(${Math.floor(t * 2) % 2 ? 17 : -17},${Math.floor(t * 4) % 2 ? -8 : 0})`);
        if (st === 'llama') Q('.exc')[0].setAttribute('opacity', Math.floor(t * 4) % 2 ? 1 : 0);
        Q('.wv').forEach(e => { const k = +e.dataset.k; const q = ((t * 1.8 + k * 0.5) % 1); e.setAttribute('opacity', ring ? f(1 - q) : 0) }) };
    } else if (t0 === 'sonda') {
      // sonda espacial de exploración profunda (estilo Voyager, NASA 1977; diseño de dominio público, 2026-12-14): antena parabólica blanca, cuerpo de 10 lados con el disco de oro,
      // brazo con 3 generadores (RTG), brazo de cámaras y el magnetómetro largo. senal:true = ondas doradas que salen de la antena; muda:true = sin ondas y luz roja. ~620 de alto a escala 1.
      const on = s.senal !== false && !s.muda;
      const wave = (k) => `<path class="wv" data-k="${k}" d="M${-150 - k * 60},${-640 - k * 30} Q0,${-720 - k * 60} ${150 + k * 60},${-640 - k * 30}" fill="none" stroke="${C.oro}" stroke-width="10" stroke-linecap="round"/>`;
      h = `${on ? wave(0) + wave(1) + wave(2) : ''}<g class="sd">
        <line x1="60" y1="-200" x2="420" y2="-120" stroke="#c9d1e8" stroke-width="7"/><circle cx="420" cy="-120" r="12" fill="#c9d1e8"/>
        <line x1="-60" y1="-210" x2="-300" y2="-90" stroke="#9aa3b8" stroke-width="12"/>${[0, 1, 2].map(i => `<rect x="${-230 - i * 34}" y="${-150 + i * 17}" width="30" height="54" rx="6" fill="#5a6070" stroke="#2a2f3f" stroke-width="4" transform="rotate(-27 ${-215 - i * 34} ${-123 + i * 17})"/>`).join('')}
        <line x1="40" y1="-160" x2="250" y2="-30" stroke="#9aa3b8" stroke-width="12"/><rect x="230" y="-60" width="80" height="60" rx="8" fill="#5a6070" stroke="#2a2f3f" stroke-width="4"/><circle cx="292" cy="-30" r="14" fill="#06122e" stroke="${C.cel}" stroke-width="4"/>
        <path d="M-90,-250 L-50,-290 L50,-290 L90,-250 L90,-150 L50,-110 L-50,-110 L-90,-150Z" fill="#c9a24a" stroke="#7a5a1e" stroke-width="6"/><path d="M-90,-250 L90,-250 M-90,-150 L90,-150" stroke="#7a5a1e" stroke-width="4"/>
        <circle cx="0" cy="-200" r="38" fill="#e8b03a" stroke="#fff1c2" stroke-width="5"/><circle cx="0" cy="-200" r="22" fill="none" stroke="#b98a1e" stroke-width="3"/><circle cx="0" cy="-200" r="6" fill="#7a5a1e"/>
        <rect x="-14" y="-320" width="28" height="36" fill="#9aa3b8"/>
        <ellipse cx="0" cy="-420" rx="250" ry="110" fill="#f4f6fb" stroke="#9aa3b8" stroke-width="8"/><ellipse cx="0" cy="-424" rx="190" ry="80" fill="none" stroke="#d5dcf0" stroke-width="5"/><ellipse cx="0" cy="-428" rx="120" ry="50" fill="none" stroke="#d5dcf0" stroke-width="5"/>
        <path d="M-150,-470 L0,-560 L150,-470" fill="none" stroke="#9aa3b8" stroke-width="5"/><rect x="-14" y="-580" width="28" height="40" rx="6" fill="#9aa3b8"/>
        <circle class="lz" cx="70" cy="-130" r="10" fill="${s.muda ? '#ff4b4b' : '#7CFFB2'}"/></g>`;
      box = [-460, -760, 920, 780];
      upd = (Q, lt, t) => { Q('.sd')[0].setAttribute('transform', `translate(0,${f(Math.sin(t * 0.9) * 10)}) rotate(${f(Math.sin(t * 0.5) * 2)} 0 -300)`);
        Q('.lz')[0].setAttribute('opacity', Math.floor(t * 2) % 2 ? 1 : 0.25);
        Q('.wv').forEach(e => { const k = +e.dataset.k; const q = ((t * 0.9 + k / 3) % 1); e.setAttribute('opacity', f(1 - q)); e.setAttribute('transform', `translate(0,${f(-q * 90)})`) }) };
    } else if (t0 === 'consola' || t0 === 'consola_cubo' || t0 === 'sensor_movimiento') {
      // consolas y sensor de movimiento genéricos, con carita, sin marca ni logos (2026-12-16). estado: "feliz" | "triste" (lágrima) | "sorpresa" | "apagado"; corona:true.
      // consola = torre (~560 de alto a escala 1; color para variar) · consola_cubo = cubito con cámara (~480) · sensor_movimiento = barra con cámaras sobre un pie (~300); fantasma:true = flota semitransparente.
      const st = s.estado || 'feliz', cubo = t0 === 'consola_cubo', sen = t0 === 'sensor_movimiento';
      const sc = c1 || (cubo ? C.cel : sen ? '#39415e' : '#343b57'), sd = shade(sc, 0.7), claro = parseInt(sc.slice(1, 3), 16) > 150, tin = claro ? C.navy : '#fff';
      const face = (y, g, r) => { // ojos separados g, radio r
        const ojo = x => st === 'apagado' ? `<path d="M${x - r},${y - r} l${2 * r},${2 * r} M${x + r},${y - r} l${-2 * r},${2 * r}" stroke="${tin}" stroke-width="9" stroke-linecap="round"/>`
          : `<ellipse class="oj" data-r="${r}" cx="${x}" cy="${y}" rx="${r}" ry="${r}" fill="#fff" stroke="${C.navy}" stroke-width="5"/><circle class="pu" cx="${x}" cy="${y + (st === 'triste' ? 6 : 0)}" r="${f(r * 0.5)}" fill="#1d2240"/>`;
        const my = y + r * 2.1, b = st === 'feliz' ? `<path d="M${-r * 1.5},${my - 6} Q0,${my + r * 1.5} ${r * 1.5},${my - 6}Z" fill="#6b2430" stroke="${C.navy}" stroke-width="5" stroke-linejoin="round"/>`
          : st === 'sorpresa' ? `<ellipse cx="0" cy="${my + 4}" rx="${r * 0.6}" ry="${r * 0.85}" fill="#6b2430" stroke="${C.navy}" stroke-width="5"/>`
          : `<path d="M${-r * 1.3},${my + r * 0.7} Q0,${my - r * 0.7} ${r * 1.3},${my + r * 0.7}" fill="none" stroke="${tin}" stroke-width="10" stroke-linecap="round"/>`;
        const cj = st === 'triste' ? `<path d="M${-g - r},${y - r - 14} L${-g + r},${y - r - 34} M${g + r},${y - r - 14} L${g - r},${y - r - 34}" stroke="${tin}" stroke-width="9" stroke-linecap="round"/><path class="lag" d="M${g + r * 0.4},${y + r} q-16,26 0,34 q16,-8 0,-34Z" fill="#6fd0ff"/>` : '';
        return ojo(-g) + ojo(g) + b + cj };
      const crown = y => s.corona ? `<g transform="translate(0,${y})"><path d="M-80,0 L-92,-92 L-44,-48 L0,-112 L44,-48 L92,-92 L80,0Z" fill="${C.oro}" stroke="${shade(C.oro, 0.7)}" stroke-width="6" stroke-linejoin="round"/><rect x="-82" y="-14" width="164" height="22" rx="6" fill="${shade(C.oro, 0.85)}"/><circle cx="0" cy="-34" r="11" fill="#d9433b"/></g>` : '';
      const pata = x => `<rect x="${x - 17}" y="-62" width="34" height="54" fill="${sd}"/><ellipse cx="${x}" cy="-8" rx="36" ry="15" fill="${C.navy}"/>`;
      const brazo = (x, k, y) => `<g class="br" data-k="${k}" data-x="${x}" data-y="${y}"><path d="M${x},${y} q${k * 46},30 ${k * 58},${st === 'triste' ? 110 : -70}" fill="none" stroke="${sd}" stroke-width="24" stroke-linecap="round"/><circle cx="${x + k * 58}" cy="${y + (st === 'triste' ? 110 : -70)}" r="22" fill="#fff" stroke="${C.navy}" stroke-width="5"/></g>`;
      if (cubo) h = `${pata(-70)}${pata(70)}${brazo(-160, -1, -220)}${brazo(160, 1, -220)}<path d="M-170,-390 L-120,-450 L210,-450 L170,-390Z" fill="${shade(sc, 1.12)}" stroke="${C.navy}" stroke-width="8" stroke-linejoin="round"/><path d="M170,-390 L210,-450 L210,-120 L170,-56Z" fill="${sd}" stroke="${C.navy}" stroke-width="8" stroke-linejoin="round"/><rect x="-170" y="-392" width="340" height="340" rx="34" fill="${sc}" stroke="${C.navy}" stroke-width="10"/>
        <circle cx="0" cy="-322" r="46" fill="${C.navy}"/><circle cx="0" cy="-322" r="31" fill="#24378a"/><circle class="lz" cx="0" cy="-322" r="15" fill="#7CFFB2"/><circle cx="-12" cy="-336" r="8" fill="#fff" opacity=".8"/>${face(-212, 64, 34)}${crown(-446)}`;
      else if (sen) h = `<rect x="-36" y="-110" width="72" height="80" fill="${sd}"/><rect x="-120" y="-40" width="240" height="38" rx="14" fill="${shade(sc, 0.55)}"/><rect x="-310" y="-260" width="620" height="158" rx="46" fill="${sc}" stroke="${C.navy}" stroke-width="10"/><rect x="-286" y="-244" width="572" height="126" rx="34" fill="#151a33"/>
        ${[-222, 222].map(x => `<circle cx="${x}" cy="-181" r="40" fill="#39415e"/><circle cx="${x}" cy="-181" r="26" fill="#0a0e24"/><circle class="lz" cx="${x}" cy="-181" r="11" fill="${st === 'apagado' ? '#5a6070' : '#7CFFB2'}"/>`).join('')}<g>${(() => { const o = face(-196, 66, 25); return claro ? o : o })()}</g>${crown(-256)}`;
      else h = `${pata(-72)}${pata(72)}${brazo(-150, -1, -270)}${brazo(150, 1, -270)}<rect x="-160" y="-560" width="320" height="508" rx="36" fill="${sc}" stroke="${C.navy}" stroke-width="10"/><rect x="-134" y="-536" width="268" height="60" rx="14" fill="${shade(sc, 0.8)}"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${-112 + i * 35}" y="-524" width="14" height="36" rx="6" fill="${shade(sc, 0.5)}"/>`).join('')}
        <rect x="-106" y="-132" width="150" height="12" rx="6" fill="${shade(sc, 0.45)}"/><circle class="lz" cx="96" cy="-126" r="13" fill="${st === 'triste' ? '#ff4b4b' : '#7CFFB2'}"/>${face(-360, 62, 36)}${crown(-556)}`;
      h = `<g class="cn"${s.fantasma ? ' opacity=".62"' : ''}>${h}</g>`;
      box = sen ? [-330, -380, 660, 390] : [-260, -690, 520, 700];
      upd = (Q, lt, t) => { const bl = ((t + 1.2) % 3.4) < 0.12 ? 0.15 : 1; Q('.oj').forEach(e => e.setAttribute('ry', f(+e.dataset.r * bl))); Q('.pu').forEach(e => e.setAttribute('opacity', bl < 1 ? 0 : 1));
        Q('.lz').forEach(e => e.setAttribute('opacity', st === 'apagado' ? 0.5 : f(0.65 + 0.35 * Math.sin(t * 5))));
        Q('.br').forEach(e => e.setAttribute('transform', `rotate(${f(st === 'triste' ? Math.sin(t * 2) * 3 : Math.sin(t * 8 + (+e.dataset.k)) * 12)} ${e.dataset.x} ${e.dataset.y})`));
        const l = Q('.lag')[0]; if (l) { const q = (t * 0.7) % 1; l.setAttribute('transform', `translate(0,${f(q * 90)})`); l.setAttribute('opacity', f(1 - q)) }
        Q('.cn')[0].setAttribute('transform', s.fantasma ? `translate(${f(Math.sin(t * 1.1) * 18)},${f(Math.sin(t * 1.6) * 22 - 30)})` : st === 'feliz' && s.anim !== 'quieto' ? `translate(0,${f(-Math.abs(Math.sin(t * 4.2)) * 26)})` : `rotate(${f(Math.sin(t * 1.4) * 1.5)} 0 0)`) };
    } else if (t0 === 'monitor_retro') {
      // monitor CRT beige de los 2000 con teclado, genérico y sin marca (2026-12-21). ~600 de alto a escala 1.
      // pantalla: "foto" (por defecto: escritorio con un ícono genérico de imagen y el nombre de archivo `archivo`), "arranque" (negro con barra de carga), "azul" (escritorio vacío).
      const sc = c1 || '#e3dcc8', sd = shade(sc, 0.78), pt = s.pantalla || 'foto', arch = s.archivo || 'fondo.bmp';
      let scr = '';
      if (pt === 'bloques') { // 2026-12-27: juego de bloques hecho solo con corchetes de texto, como en un computador sin gráficos
        const fil = ['', '', '', '', '[][]      ', '[]  [][][]', '[][][][]  [][]', '[][][][][][][]  '];
        scr = `<rect x="-230" y="-560" width="460" height="330" fill="#05070f"/><g font-family="DejaVu Sans Mono,monospace" font-weight="700" font-size="30" fill="#7CFFB2" xml:space="preserve">`
          + fil.map((r, k) => `<text x="-190" y="${-520 + k * 38}">${r}</text>`).join('') + `<text class="caida" x="-70" y="-520">[][][]</text><text x="-70" y="-482" class="caida2">  []</text></g><rect x="-200" y="-252" width="400" height="4" fill="#7CFFB2" opacity=".5"/>`;
      } else if (pt === 'naves' || pt === 'poder' || pt === 'gameover') { // 2026-12-28: juego de naves genérico de los 80 (diseño propio); "poder" = nave con escudo y dos ayudantes; "gameover" = nave destruida y GAME OVER
        const st = [...Array(26)].map((_, i) => `<rect class="est" data-x="${(i * 83) % 460}" data-v="${60 + (i % 5) * 50}" x="0" y="${-552 + (i * 47) % 310}" width="${4 + (i % 3) * 2}" height="3" fill="#fff" opacity=".7"/>`).join('');
        const nave = `<g class="nave"><path d="M-150,-400 l70,18 l-70,18 l12,-18Z" fill="${C.cel}"/><rect x="-160" y="-388" width="20" height="12" fill="${C.oro}"/>${pt === 'poder' ? `<circle cx="-115" cy="-382" r="52" fill="none" stroke="${C.oro}" stroke-width="5" opacity=".8" class="esc"/><circle class="opt" cx="-150" cy="-440" r="12" fill="#ff8a7a"/><circle class="opt" cx="-150" cy="-324" r="12" fill="#ff8a7a"/>` : ''}</g>`;
        const ene = [0, 1, 2].map(i => `<g class="ene" data-i="${i}"><circle cx="0" cy="${-500 + i * 90}" r="20" fill="#ff8a7a"/><circle cx="0" cy="${-500 + i * 90}" r="8" fill="#05070f"/></g>`).join('');
        const tiros = [0, 1, 2].map(i => `<rect class="tiro" data-i="${i}" x="0" y="-384" width="26" height="5" fill="#7CFFB2"/>`).join('');
        scr = `<rect x="-230" y="-560" width="460" height="330" fill="#05070f"/><g clip-path="none">${st}${pt === 'gameover' ? `<g class="bum">${[...Array(8)].map((_, i) => `<rect x="${-120 + Math.cos(i) * 30}" y="${-390 + Math.sin(i * 2) * 26}" width="12" height="12" fill="${[C.oro, '#ff8a7a', '#fff'][i % 3]}"/>`).join('')}</g><text class="go" x="0" y="-372" text-anchor="middle" font-family="DejaVu Sans Mono,monospace" font-weight="700" font-size="58" fill="#ff5a5a">GAME OVER</text>` : nave + tiros + ene}</g>`;
      } else if (pt === 'arranque') scr = `<rect x="-230" y="-560" width="460" height="330" fill="#05070f"/><rect x="-120" y="-380" width="240" height="22" rx="6" fill="none" stroke="#9aa3b8" stroke-width="4"/><rect class="bar" x="-116" y="-376" width="10" height="14" rx="4" fill="${C.cel}"/><circle class="ld" cx="0" cy="-450" r="36" fill="none" stroke="${C.cel}" stroke-width="8" stroke-dasharray="40 30"/>`;
      else scr = `<rect x="-230" y="-560" width="460" height="330" fill="${pt === 'azul' ? '#2a5bd7' : '#3f7ad9'}"/><rect x="-230" y="-262" width="460" height="32" fill="#1b2a6b"/><rect x="-224" y="-257" width="84" height="22" rx="8" fill="${C.oro}"/><text x="196" y="-240" font-family="Poppins" font-weight="700" font-size="16" fill="#fff" text-anchor="middle">10:00</text>`
        + (pt === 'foto' ? `<g class="ic"><rect x="-80" y="-500" width="160" height="124" rx="10" fill="#fff" stroke="#1b2a6b" stroke-width="6"/><rect x="-66" y="-486" width="132" height="96" fill="#cfe4ff"/><circle cx="34" cy="-462" r="13" fill="${C.oro}"/><path d="M-66,-390 L-26,-440 L4,-410 L28,-432 L66,-390Z" fill="#1b2a6b"/></g><rect x="-110" y="-360" width="220" height="40" rx="10" fill="#1b2a6b" opacity=".75"/><text x="0" y="-332" font-family="Poppins" font-weight="700" font-size="24" fill="#fff" text-anchor="middle">${arch}</text>` : '');
      h = `<g class="mon"><rect x="-150" y="-80" width="300" height="70" rx="14" fill="${sd}"/><rect x="-60" y="-160" width="120" height="90" fill="${sd}"/>
        <rect x="-280" y="-610" width="560" height="440" rx="36" fill="${sc}" stroke="#8a8370" stroke-width="8"/><path d="M-200,-170 L200,-170 L170,-130 L-170,-130Z" fill="${sd}"/>
        <rect x="-246" y="-576" width="492" height="362" rx="22" fill="#1a1f2e"/>${scr}<rect x="-230" y="-560" width="460" height="40" fill="#fff" opacity=".06"/>
        <circle class="pw" cx="220" cy="-192" r="9" fill="#7CFFB2"/><rect x="-250" y="-200" width="70" height="10" rx="5" fill="${sd}"/>
        <rect x="-230" y="-40" width="400" height="44" rx="10" fill="${sc}" stroke="#8a8370" stroke-width="5"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<rect x="${-218 + i * 42}" y="-32" width="34" height="12" rx="3" fill="${sd}"/><rect x="${-218 + i * 42}" y="-16" width="34" height="12" rx="3" fill="${sd}"/>`).join('')}
        <path d="M200,-20 q30,-30 60,-10" stroke="#8a8370" stroke-width="5" fill="none"/><ellipse cx="275" cy="-8" rx="28" ry="18" fill="${sc}" stroke="#8a8370" stroke-width="5"/></g>`;
      box = [-310, -640, 620, 650];
      upd = (Q, lt, t) => { const b = Q('.bar')[0]; if (b) b.setAttribute('width', f(10 + Math.min(1, lt / 2.5) * 222)); const l = Q('.ld')[0]; if (l) l.setAttribute('transform', `rotate(${f(t * 260)} 0 -450)`);
        const ic = Q('.ic')[0]; if (ic) ic.setAttribute('transform', `translate(0,${f(Math.sin(t * 2) * 4)})`); const ca = Q('.caida'); if (ca.length) { const st = Math.floor((t * 2.5) % 5) * 38; ca[0].setAttribute('transform', `translate(0,${st})`); Q('.caida2')[0].setAttribute('transform', `translate(0,${st})`) } Q('.pw')[0].setAttribute('opacity', f(0.6 + 0.4 * Math.sin(t * 4)));
        Q('.est').forEach(e => e.setAttribute('x', f(-226 + ((+e.dataset.x - t * +e.dataset.v) % 452 + 452) % 452))); const nv = Q('.nave')[0]; if (nv) nv.setAttribute('transform', `translate(0,${f(Math.sin(t * 2.2) * 40)})`);
        Q('.tiro').forEach(e => { const q = ((t * 1.6 + +e.dataset.i / 3) % 1); e.setAttribute('x', f(-70 + q * 300)); e.setAttribute('transform', `translate(0,${f(nv ? Math.sin((t - q / 1.6) * 2.2) * 40 : 0)})`) });
        Q('.ene').forEach(e => { const i = +e.dataset.i; e.setAttribute('transform', `translate(${f(200 - ((t * 60 + i * 50) % 140))},${f(Math.sin(t * 3 + i) * 20)})`) });
        Q('.opt').forEach((e, i) => e.setAttribute('transform', `translate(${f(Math.sin(t * 4 + i * 3) * 8)},0)`)); const go = Q('.go')[0]; if (go) go.setAttribute('opacity', (t * 2.5) % 1 < 0.7 ? 1 : 0.2); const bm = Q('.bum')[0]; if (bm) bm.setAttribute('transform', `translate(-170,-470) scale(${f(0.6 + Math.min(1, lt / 0.5) * 0.5)}) translate(120,390)`); };
    } else if (t0 === 'monitor_tienda') {
      // monitor plano moderno con una tienda de juegos genérica, sin marca ni logos (2027-01-02, video de los juegos con IA en Steam). ~600 de alto a escala 1.
      // Cuadrícula de 3x3 portadas propias (montañas, estrellas, planetas). ia:[índices] = esas portadas reciben un sello dorado «IA» (uno a uno desde t_ia, cada paso s;
      // aparecer:false = todos desde el cuadro 0). contador:true = barra «NUEVOS HOY» con un número que sube de `desde` a `hasta` en `t_cont` s (titulo cambia el rótulo).
      // aviso:true = la portada 0 se amplía con el recuadro «Contenido generado con IA» (como el aviso de las páginas de juegos).
      const ia = s.ia || [], ap = s.aparecer !== false, t_ia = s.t_ia || 0.3, paso = s.paso || 0.35;
      const pal = [['#2a5bd7', '#A9C8FF'], ['#6b2430', '#ff8a7a'], ['#173d2a', '#7CFFB2'], ['#3a2466', '#c9a8ff'], ['#1b2a6b', '#E8B03A'], ['#5a3a12', '#ffcf6b'], ['#0f4c5c', '#8ee6f0'], ['#4a1838', '#ff9ad1'], ['#20304f', '#ffffff']];
      const tw = 132, th = 96, gx = -212, gy = -520;
      const portada = (i, x, y) => { const [a, b] = pal[i % 9]; const m = i % 3;
        const arte = m === 0 ? `<path d="M${x},${y + th} L${x + 40},${y + 50} L${x + 66},${y + 74} L${x + 96},${y + 38} L${x + tw},${y + th}Z" fill="${b}" opacity=".85"/>`
          : m === 1 ? `<circle cx="${x + tw / 2}" cy="${y + th / 2}" r="26" fill="${b}"/><ellipse cx="${x + tw / 2}" cy="${y + th / 2}" rx="48" ry="9" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>`
            : `<path d="M${x + tw / 2},${y + 18} l9,22 l23,2 l-18,15 l6,23 l-20,-12 l-20,12 l6,-23 l-18,-15 l23,-2Z" fill="${b}"/>`;
        return `<g><rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="8" fill="${a}"/>${arte}<rect x="${x + 10}" y="${y + th - 20}" width="${50 + (i * 17) % 40}" height="9" rx="4" fill="#fff" opacity=".85"/></g>`; };
      let grid = '', sellos = '';
      for (let i = 0; i < 9; i++) { const x = gx + (i % 3) * (tw + 14), y = gy + Math.floor(i / 3) * (th + 12); grid += portada(i, x, y);
        const k = ia.indexOf(i); if (k >= 0) sellos += `<g class="sia" data-d="${ap ? f(t_ia + k * paso) : -1}" data-x="${x + tw - 26}" data-y="${y + 22}"><circle cx="${x + tw - 26}" cy="${y + 22}" r="22" fill="${C.oro}" stroke="#fff" stroke-width="4"/><text x="${x + tw - 26}" y="${y + 31}" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="24" fill="${C.navy}">IA</text></g>`; }
      const cont = s.contador ? `<rect x="-230" y="-590" width="460" height="52" fill="#0c1336"/><text x="-212" y="-555" font-family="Poppins" font-weight="800" font-size="24" fill="${C.cel}">${s.titulo || 'NUEVOS HOY'}</text><text class="num" x="212" y="-553" text-anchor="end" font-family="Poppins" font-weight="800" font-size="32" fill="${C.oro}">${s.desde || 0}</text>`
        : `<rect x="-230" y="-590" width="460" height="52" fill="#0c1336"/><text x="-212" y="-555" font-family="Poppins" font-weight="800" font-size="24" fill="${C.cel}">TIENDA DE JUEGOS</text><circle cx="200" cy="-564" r="9" fill="${C.oro}"/><circle cx="174" cy="-564" r="9" fill="#fff" opacity=".5"/>`;
      const aviso = s.aviso ? `<g class="av"><rect x="-200" y="-500" width="400" height="230" rx="14" fill="#f4f6fb" stroke="${C.oro}" stroke-width="7"/><rect x="-184" y="-484" width="140" height="100" rx="8" fill="${pal[0][0]}"/><path d="M-184,-384 L-144,-434 L-118,-410 L-88,-446 L-44,-384Z" fill="${pal[0][1]}"/>
        <text x="-30" y="-452" font-family="Poppins" font-weight="800" font-size="22" fill="${C.navy}">Juego nuevo</text><rect x="-30" y="-436" width="150" height="10" rx="5" fill="#c9d0e0"/><rect x="-30" y="-418" width="110" height="10" rx="5" fill="#c9d0e0"/>
        <rect x="-184" y="-366" width="368" height="80" rx="10" fill="#fff4d6" stroke="${C.oro}" stroke-width="4"/><circle cx="-150" cy="-326" r="20" fill="${C.oro}"/><text x="-150" y="-318" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="20" fill="${C.navy}">IA</text>
        <text x="-118" y="-334" font-family="Poppins" font-weight="800" font-size="19" fill="${C.navy}">Contenido generado</text><text x="-118" y="-308" font-family="Poppins" font-weight="800" font-size="19" fill="${C.navy}">con IA</text></g>` : '';
      h = `<g class="mt"><rect x="-130" y="-70" width="260" height="40" rx="14" fill="#2b3150"/><rect x="-34" y="-180" width="68" height="120" fill="#2b3150"/>
        <rect x="-290" y="-640" width="580" height="470" rx="26" fill="#0a0e24" stroke="#3a4266" stroke-width="6"/><rect x="-262" y="-612" width="524" height="414" rx="12" fill="#151b36"/>
        <g transform="translate(0,0)"><rect x="-246" y="-600" width="492" height="390" rx="8" fill="#151b36"/>${cont}${grid}${sellos}${aviso}</g>
        <rect x="-262" y="-612" width="524" height="40" fill="#fff" opacity=".04"/><circle class="pw" cx="0" cy="-186" r="6" fill="${C.cel}"/></g>`;
      box = [-310, -660, 620, 660];
      upd = (Q, lt, t) => { Q('.sia').forEach(e => { const d = +e.dataset.d, q = d < 0 ? 1 : Math.max(0, Math.min(1, (lt - d) / 0.25)); const sc = q <= 0 ? 0 : q < 1 ? 0.3 + 0.7 * q + 0.3 * Math.sin(q * Math.PI) : 1 + 0.05 * Math.sin(t * 4 + +e.dataset.x);
          e.setAttribute('transform', `translate(${e.dataset.x},${e.dataset.y}) scale(${f(sc)}) translate(${-e.dataset.x},${-e.dataset.y})`); e.setAttribute('opacity', q > 0 ? 1 : 0) });
        const n = Q('.num')[0]; if (n) { const a = +(s.desde || 0), b = +(s.hasta || 0), q = Math.min(1, lt / (s.t_cont || 3)); n.textContent = String(Math.round(a + (b - a) * (1 - (1 - q) ** 2))) }
        const av = Q('.av')[0]; if (av) { const q = Math.min(1, lt / 0.4), k = 0.6 + 0.52 * (1 - (1 - q) ** 3); av.setAttribute('transform', `translate(0,-385) scale(${f(k)}) translate(0,385)`); av.setAttribute('opacity', f(q)) }
        Q('.pw')[0].setAttribute('opacity', f(0.5 + 0.5 * Math.sin(t * 3))) };
    } else if (t0 === 'cartucho') {
      // cartucho de videojuego dorado de los 80, genérico y sin marca (etiqueta azul con montañas y estrellas propias), con carita (2026-12-23). ~560 de alto a escala 1.
      // estado: "feliz" | "triste" (lágrima) | "sorpresa"; corona:true.
      const st = s.estado || 'feliz', sc = c1 || '#e8b03a', sd = shade(sc, 0.72), sl = shade(sc, 1.15);
      const ojo = x => `<ellipse class="oj" data-r="26" cx="${x}" cy="-300" rx="26" ry="26" fill="#fff" stroke="${C.navy}" stroke-width="5"/><circle class="pu" cx="${x}" cy="${st === 'triste' ? -294 : -300}" r="13" fill="#1d2240"/>`;
      const boca = st === 'feliz' ? `<path d="M-40,-246 Q0,-200 40,-246Z" fill="#6b2430" stroke="${C.navy}" stroke-width="5" stroke-linejoin="round"/>`
        : st === 'sorpresa' ? `<ellipse cx="0" cy="-232" rx="18" ry="24" fill="#6b2430" stroke="${C.navy}" stroke-width="5"/>`
        : `<path d="M-36,-222 Q0,-250 36,-222" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M-80,-342 L-30,-332 M80,-342 L30,-332" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path class="lag" d="M62,-276 q-14,24 0,32 q14,-8 0,-32Z" fill="#6fd0ff"/>`;
      const brazo = (x, k) => `<g class="br" data-k="${k}" data-x="${x}"><path d="M${x},-250 q${k * 46},30 ${k * 58},${st === 'triste' ? 100 : -80}" fill="none" stroke="${sd}" stroke-width="24" stroke-linecap="round"/><circle cx="${x + k * 58}" cy="${-250 + (st === 'triste' ? 100 : -80)}" r="22" fill="#fff" stroke="${C.navy}" stroke-width="5"/></g>`;
      const pata = x => `<rect x="${x - 16}" y="-60" width="32" height="52" fill="${sd}"/><ellipse cx="${x}" cy="-8" rx="34" ry="14" fill="${C.navy}"/>`;
      h = `<g class="ct">${pata(-60)}${pata(60)}${brazo(-170, -1)}${brazo(170, 1)}
        <path d="M-170,-560 L170,-560 L170,-90 L140,-60 L-140,-60 L-170,-90Z" fill="${sc}" stroke="${sd}" stroke-width="10" stroke-linejoin="round"/>
        <rect x="-170" y="-560" width="340" height="40" fill="${sl}"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="-140" y="${-506 + i * 14}" width="280" height="6" rx="3" fill="${sd}" opacity=".55"/>`).join('')}
        <rect x="-130" y="-410" width="260" height="290" rx="18" fill="${C.navy2}" stroke="${sd}" stroke-width="6"/>
        <path d="M-120,-150 L-60,-210 L-20,-175 L40,-235 L120,-160 L120,-130 L-120,-130Z" fill="#24378a"/>${[[-90, -380], [70, -390], [100, -340], [-60, -350]].map(p => `<path d="M${p[0]},${p[1] - 9} l3,6 l7,1 l-5,5 l1,7 l-6,-3 l-6,3 l1,-7 l-5,-5 l7,-1Z" fill="${C.oro}"/>`).join('')}
        ${ojo(-52)}${ojo(52)}${boca}
        <rect x="-110" y="-58" width="220" height="16" rx="4" fill="${sd}"/>${[...Array(9)].map((_, i) => `<rect x="${-96 + i * 22}" y="-56" width="10" height="12" fill="${shade(sc, 0.5)}"/>`).join('')}
        ${s.corona ? `<g transform="translate(0,-560)"><path d="M-80,0 L-92,-92 L-44,-48 L0,-112 L44,-48 L92,-92 L80,0Z" fill="${C.oro}" stroke="${shade(C.oro, 0.7)}" stroke-width="6"/><circle cx="0" cy="-34" r="11" fill="#d9433b"/></g>` : ''}</g>`;
      box = [-270, -690, 540, 700];
      upd = (Q, lt, t) => { const bl = ((t + 0.7) % 3.3) < 0.12 ? 0.15 : 1; Q('.oj').forEach(e => e.setAttribute('ry', f(26 * bl))); Q('.pu').forEach(e => e.setAttribute('opacity', bl < 1 ? 0 : 1));
        Q('.br').forEach(e => e.setAttribute('transform', `rotate(${f(st === 'triste' ? Math.sin(t * 2) * 3 : Math.sin(t * 8 + (+e.dataset.k)) * 12)} ${e.dataset.x} -250)`));
        const l = Q('.lag')[0]; if (l) { const q = (t * 0.7) % 1; l.setAttribute('transform', `translate(0,${f(q * 80)})`); l.setAttribute('opacity', f(1 - q)) }
        Q('.ct')[0].setAttribute('transform', st === 'feliz' ? `translate(0,${f(-Math.abs(Math.sin(t * 4.2)) * 22)})` : st === 'sorpresa' ? `rotate(${f(Math.sin(t * 30) * 1.5)} 0 0)` : `rotate(${f(Math.sin(t * 1.4) * 1.5)} 0 0)`) };
    } else if (t0 === 'smartphone') {
      // celular inteligente genérico, sin marca ni logos de apps (2026-12-23). ~620 de alto a escala 1.
      // pantalla: "chat" (burbujas de conversación que aparecen una a una; aparecer:false = todas desde el inicio), "estado" (lista de contactos con su estado, como las primeras apps de 2009), "notif" (aviso en la pantalla bloqueada). sonar:true = vibra con ondas.
      const pt = s.pantalla || 'chat', sc = c1 || '#1b2a6b';
      const wave = (k) => `<g class="wv" data-k="${k}" fill="none" stroke="${C.oro}" stroke-width="9" stroke-linecap="round"><path d="M${190 + k * 34},-470 A${70 + k * 34},${70 + k * 34} 0 0 1 ${190 + k * 34},-330"/><path d="M${-190 - k * 34},-470 A${70 + k * 34},${70 + k * 34} 0 0 0 ${-190 - k * 34},-330"/></g>`;
      let scr = `<rect x="-150" y="-600" width="300" height="560" rx="30" fill="#eef3ff"/>`;
      const T = (x, y, t, sz, c, w) => `<text x="${x}" y="${y}" font-family="Poppins" font-weight="${w || 600}" font-size="${sz}" fill="${c}">${t}</text>`;
      if (pt === 'estado') {
        scr += `<rect x="-150" y="-600" width="300" height="70" rx="30" fill="${C.navy2}"/><rect x="-150" y="-560" width="300" height="30" fill="${C.navy2}"/>${T(-118, -552, 'Contactos', 26, '#fff', 800)}`;
        const st = s.estados || ['En el gimnasio', 'Batería baja', 'En una reunión', 'Durmiendo'];
        st.forEach((e, i) => { const y = -500 + i * 112; scr += `<g class="row" data-i="${i}"><circle cx="-104" cy="${y + 40}" r="30" fill="${[C.cel, C.oro, '#7CFFB2', '#ff9ab0'][i % 4]}"/><circle cx="-104" cy="${y + 32}" r="11" fill="#fff" opacity=".8"/><path d="M-124,${y + 62} q20,-22 40,0" fill="#fff" opacity=".8"/><rect x="-62" y="${y + 14}" width="${110 - i * 12}" height="14" rx="7" fill="#9aa7c7"/>${T(-62, y + 60, e, 22, C.navy, 700)}</g>` });
      } else if (pt === 'notif') {
        scr = `<rect x="-150" y="-600" width="300" height="560" rx="30" fill="${C.navy}"/>${T(-50, -470, '10:09', 52, '#fff', 800)}<g class="nt"><rect x="-130" y="-400" width="260" height="96" rx="20" fill="#f4f6fb"/><circle cx="-92" cy="-352" r="22" fill="#7CFFB2"/><rect x="-58" y="-376" width="120" height="13" rx="6" fill="${C.navy2}"/>${T(-58, -326, s.texto || 'Nuevo estado', 20, C.navy, 700)}</g>`;
      } else if (pt === 'descarga') {
        // (2026-12-30) actualización que se descarga, se rechaza y vuelve a empezar: barra en bucle, «✕ Rechazada» y contador de copias que sube (ritmo copias/s).
        scr += `<rect x="-150" y="-600" width="300" height="70" rx="30" fill="${C.navy2}"/><rect x="-150" y="-560" width="300" height="30" fill="${C.navy2}"/>${T(-118, -552, 'Actualización', 26, '#fff', 800)}`;
        scr += `<circle cx="0" cy="-430" r="54" fill="${C.cel}"/><path d="M0,-462 v52 M-22,-432 l22,24 l22,-24" stroke="${C.navy}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
        scr += `${T(-112, -340, s.titulo || 'Audífonos', 26, C.navy, 800)}${T(-112, -306, s.sub || 'Firmware · 18 MB', 22, '#5a6488', 600)}`;
        scr += `<rect x="-120" y="-280" width="240" height="22" rx="11" fill="#c9d1e8"/><rect class="pg" x="-120" y="-280" width="0" height="22" rx="11" fill="${C.oro}"/>`;
        scr += `<g class="rj" opacity="0"><rect x="-120" y="-244" width="240" height="56" rx="16" fill="#e5484d"/>${T(-92, -206, '✕ Rechazada', 28, '#fff', 800)}</g>`;
        scr += `<rect x="-120" y="-170" width="240" height="96" rx="18" fill="#fff" stroke="#c9d1e8" stroke-width="3"/>${T(-100, -130, 'Copias', 22, '#5a6488', 700)}<text class="nc" x="100" y="-96" text-anchor="end" font-family="Poppins" font-weight="800" font-size="46" fill="${C.navy}">1</text>`;
      } else if (pt === 'almacenamiento') {
        // (2026-12-30) almacenamiento que se llena: contador de GB (desde → gb en t_gb s), barra con «Datos del sistema» creciendo en dorado y aviso rojo.
        scr += `<rect x="-150" y="-600" width="300" height="70" rx="30" fill="${C.navy2}"/><rect x="-150" y="-560" width="300" height="30" fill="${C.navy2}"/>${T(-118, -552, 'Almacenamiento', 26, '#fff', 800)}`;
        scr += `${T(-120, -466, 'Datos del sistema', 24, '#5a6488', 700)}<text class="gb" x="-120" y="-394" font-family="Poppins" font-weight="800" font-size="64" fill="${C.navy}">0 GB</text>`;
        scr += `<rect x="-120" y="-360" width="240" height="34" rx="12" fill="#c9d1e8"/><rect x="-120" y="-360" width="60" height="34" rx="12" fill="${C.cel}"/><rect class="sb" x="-64" y="-360" width="0" height="34" fill="${C.oro}"/>`;
        scr += `<circle cx="-110" cy="-290" r="9" fill="${C.cel}"/>${T(-92, -282, 'Apps y fotos', 20, C.navy, 600)}<circle cx="-110" cy="-252" r="9" fill="${C.oro}"/>${T(-92, -244, 'Datos del sistema', 20, C.navy, 600)}`;
        scr += `<g class="av" opacity="0"><rect x="-130" y="-200" width="260" height="110" rx="20" fill="#e5484d"/>${T(-106, -152, '⚠ Almacenamiento', 24, '#fff', 800)}${T(-106, -116, 'casi lleno', 24, '#fff', 800)}</g>`;
      } else {
        const b = (x, y, w, mine, t) => `<g class="bb"><rect x="${x}" y="${y}" width="${w}" height="60" rx="20" fill="${mine ? '#c8f0d2' : '#fff'}" stroke="#c9d1e8" stroke-width="2"/>${T(x + 18, y + 39, t, 22, C.navy, 600)}${mine ? `<path d="M${x + w - 46},${y + 44} l6,6 l12,-14 M${x + w - 34},${y + 44} l6,6 l12,-14" stroke="#4a8be0" stroke-width="3.5" fill="none" stroke-linecap="round"/>` : ''}</g>`;
        scr += `<rect x="-150" y="-600" width="300" height="70" rx="30" fill="${C.navy2}"/><rect x="-150" y="-560" width="300" height="30" fill="${C.navy2}"/><circle cx="-108" cy="-552" r="20" fill="${C.oro}"/>${T(-78, -544, 'Mamá', 24, '#fff', 800)}`;
        scr += b(-130, -500, 190, false, '¿Qué más?') + b(-80, -420, 210, true, 'Todo bien ✌') + b(-130, -340, 230, false, '¿Ya almorzaste?') + b(-60, -260, 190, true, 'Ya casi 😅');
      }
      h = `${s.sonar ? wave(0) + wave(1) : ''}<g class="ph"><rect x="-172" y="-640" width="344" height="640" rx="54" fill="${sc}" stroke="#0a0e24" stroke-width="10"/>${scr}<rect x="-40" y="-628" width="80" height="16" rx="8" fill="#0a0e24"/><rect x="-60" y="-24" width="120" height="8" rx="4" fill="#9aa7c7"/></g>`;
      box = [-280, -700, 560, 710];
      upd = (Q, lt, t) => { const ring = s.sonar && (t % 1.6) < 1.1; Q('.ph')[0].setAttribute('transform', `rotate(${ring ? f(Math.sin(t * 60) * 2.5) : f(Math.sin(t * 1.3) * 1.2)} 0 -320)`);
        Q('.wv').forEach(e => { const k = +e.dataset.k; const q = ((t * 1.8 + k * 0.5) % 1); e.setAttribute('opacity', ring ? f(1 - q) : 0) });
        Q('.bb').forEach((e, i) => { const k = s.aparecer === false ? 1 : Math.max(0, Math.min(1, (lt - 0.2 - i * 0.45) / 0.25)); e.setAttribute('opacity', f(k)); e.setAttribute('transform', `translate(0,${f((1 - k) * 20)})`) });
        Q('.row').forEach((e, i) => { const k = Math.max(0, Math.min(1, (lt - 0.1 - i * 0.3) / 0.25)); e.setAttribute('opacity', f(k)) });
        const n = Q('.nt')[0]; if (n) { const k = s.aparecer === false ? 1 : Math.min(1, lt / 0.4); n.setAttribute('transform', `translate(0,${f((1 - k) * -60)})`); n.setAttribute('opacity', f(k)) }
        const pg = Q('.pg')[0]; if (pg) { const cyc = s.ciclo || 1.3, q = (lt % cyc) / cyc; pg.setAttribute('width', f(240 * Math.min(1, q / 0.7))); Q('.rj')[0].setAttribute('opacity', q > 0.72 ? 1 : 0);
          Q('.nc')[0].textContent = String(Math.floor((s.desde || 1) + lt / cyc)) }
        const gb = Q('.gb')[0]; if (gb) { const d = s.desde || 0, g2 = s.gb || 120, k = d === g2 ? 1 : Math.min(1, Math.max(0, lt / (s.t_gb || 2.5))), e = 1 - Math.pow(1 - k, 2), v = d + (g2 - d) * e;
          gb.textContent = `${Math.round(v)} GB`; Q('.sb')[0].setAttribute('width', f(176 * (0.1 + 0.9 * e))); Q('.av')[0].setAttribute('opacity', k > 0.85 ? f(0.75 + 0.25 * Math.abs(Math.sin(t * 6))) : 0) } };
    } else if (t0 === 'audifonos') {
      // (2026-12-30) estuche de audífonos inalámbricos genérico, sin marca ni logos: estuche blanco abierto con dos audífonos redondos y luz de estado.
      // rechaza:true = cada `ciclo` s una flecha de descarga baja y rebota con una ✕ roja (rechazan la actualización). sonar:true = ondas doradas. ~420 de alto a escala 1.
      const wv = (k) => `<g class="wv" data-k="${k}" fill="none" stroke="${C.oro}" stroke-width="9" stroke-linecap="round"><path d="M${200 + k * 34},-260 A${70 + k * 34},${70 + k * 34} 0 0 1 ${200 + k * 34},-120"/><path d="M${-200 - k * 34},-260 A${70 + k * 34},${70 + k * 34} 0 0 0 ${-200 - k * 34},-120"/></g>`;
      const bud = (x, r) => `<g class="bd" transform="translate(${x},-440) rotate(${r})"><rect x="-16" y="0" width="32" height="150" rx="16" fill="#ffffff" stroke="#b9c3dc" stroke-width="5"/><ellipse cx="${x < 0 ? -10 : 10}" cy="-18" rx="48" ry="38" fill="#ffffff" stroke="#b9c3dc" stroke-width="5"/><ellipse cx="${x < 0 ? -42 : 42}" cy="-22" rx="11" ry="17" fill="#2b3150"/><rect x="-10" y="134" width="20" height="12" rx="4" fill="${C.oro}"/></g>`;
      h = `${s.sonar ? wv(0) + wv(1) : ''}<g class="au"><g transform="rotate(-14 -170 -240)"><rect x="-170" y="-310" width="340" height="80" rx="40" fill="#e3e9f5" stroke="#9aa7c7" stroke-width="6"/></g>
        <rect x="-170" y="-240" width="340" height="240" rx="80" fill="#f4f6fb" stroke="#9aa7c7" stroke-width="7"/><rect x="-120" y="-226" width="240" height="26" rx="13" fill="#c9d1e3"/><path d="M-160,-180 H160" stroke="#d9dfee" stroke-width="6"/><circle class="led" cx="0" cy="-70" r="10" fill="#7CFFB2"/>
        ${bud(-95, -18)}${bud(95, 18)}</g>
        ${s.rechaza ? `<g class="ar" opacity="0"><circle cx="0" cy="-520" r="64" fill="${C.cel}" stroke="#fff" stroke-width="6"/><path d="M0,-560 v66 M-28,-522 l28,30 l28,-30" stroke="${C.navy}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g><g class="xx" opacity="0"><circle cx="120" cy="-420" r="58" fill="#e5484d" stroke="#fff" stroke-width="6"/><path d="M96,-444 l48,48 M144,-444 l-48,48" stroke="#fff" stroke-width="14" stroke-linecap="round"/></g>` : ''}`;
      box = [-290, -600, 580, 610];
      upd = (Q, lt, t) => { Q('.au')[0].setAttribute('transform', `rotate(${f(Math.sin(t * 1.4) * 1.5)} 0 -120)`); Q('.bd').forEach((e, i) => { const b0 = e.getAttribute('data-b') || e.getAttribute('transform'); e.setAttribute('data-b', b0); e.setAttribute('transform', `translate(0,${f(Math.sin(t * 2.2 + i * 1.7) * 10)}) ${b0}`) });
        Q('.led')[0].setAttribute('opacity', f(0.55 + 0.45 * Math.abs(Math.sin(t * 3))));
        Q('.wv').forEach(e => { const k = +e.dataset.k; const q = ((t * 1.8 + k * 0.5) % 1); e.setAttribute('opacity', f(1 - q)) });
        const ar = Q('.ar')[0]; if (ar) { const cyc = s.ciclo || 1.3, q = (lt % cyc) / cyc; const y = q < 0.55 ? -120 + q / 0.55 * 160 : 40 - (q - 0.55) / 0.45 * 220;
          ar.setAttribute('transform', `translate(0,${f(y)})`); ar.setAttribute('opacity', q < 0.9 ? 1 : f((1 - q) * 10));
          const x = Q('.xx')[0]; x.setAttribute('opacity', q > 0.5 && q < 0.95 ? 1 : 0); x.setAttribute('transform', `translate(0,0) scale(1)`) } };
    } else if (t0 === 'antena') {
      // (2026-12-31) torre de antena de celular genérica, ~720 de alto a escala 1: torre de celosía con 3 paneles y luz de aviso.
      // Por defecto emite ondas doradas. saturada:true = sobres de mensajes llegan de ambos lados y se amontonan alrededor de los paneles, las ondas se vuelven rojas y late un aviso «!» (red llena). Video del «Feliz año» por SMS.
      const sat = !!s.saturada, wc = sat ? '#e5484d' : C.oro;
      const wv = (k) => `<g class="wv" data-k="${k}" fill="none" stroke="${wc}" stroke-width="9" stroke-linecap="round"><path d="M${110 + k * 40},-660 A${80 + k * 40},${80 + k * 40} 0 0 1 ${110 + k * 40},-500"/><path d="M${-110 - k * 40},-660 A${80 + k * 40},${80 + k * 40} 0 0 0 ${-110 - k * 40},-500"/></g>`;
      let lat = ''; for (let i = 0; i < 9; i++) { const y0 = -i * 66, y1 = -(i + 1) * 66, w0 = 130 - i * 11, w1 = 130 - (i + 1) * 11; lat += `<path d="M${-w0},${y0} L${w1},${y1} M${w0},${y0} L${-w1},${y1} M${-w1},${y1} H${w1}" stroke="#8fa0c9" stroke-width="7"/>` }
      let env = ''; if (sat) { const rr = (k) => { const v = Math.sin(k * 99.13) * 43758.5; return v - Math.floor(v) };
        for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, sx = side * (520 + rr(i) * 140), sy = -180 - rr(i + 7) * 420, ex = side * (55 + rr(i + 3) * 150), ey = -470 - rr(i + 11) * 220;
          env += `<g class="sb" data-sx="${f(sx)}" data-sy="${f(sy)}" data-ex="${f(ex)}" data-ey="${f(ey)}" data-d="${f(i * 0.12)}" data-r="${f((rr(i + 5) - 0.5) * 40)}"><rect x="-34" y="-23" width="68" height="46" rx="7" fill="#ffffff" stroke="${C.navy2}" stroke-width="4"/><path d="M-30,-19 L0,4 L30,-19" stroke="${C.navy2}" stroke-width="4" fill="none" stroke-linejoin="round"/></g>` } }
      h = `${wv(0)}${wv(1)}<rect x="-150" y="-12" width="300" height="24" rx="10" fill="#2f3a5a"/><path d="M-130,0 L-31,-594 M130,0 L31,-594" stroke="#b9c3dc" stroke-width="14" stroke-linecap="round"/>${lat}
        <rect x="-8" y="-700" width="16" height="110" fill="#b9c3dc"/>${[-1, 0, 1].map(k => `<rect x="${k * 54 - 20}" y="-640" width="40" height="110" rx="8" fill="#e6eeff" stroke="#8fa0c9" stroke-width="5"/>`).join('')}
        <circle class="lz" cx="0" cy="-706" r="17" fill="#e5484d"/>${env}
        ${sat ? `<g class="al"><circle cx="0" cy="-820" r="52" fill="#e5484d" stroke="#fff" stroke-width="7"/><text x="0" y="-798" font-family="Poppins" font-weight="800" font-size="66" fill="#fff" text-anchor="middle">!</text></g>` : ''}`;
      box = [-320, -880, 640, 890];
      upd = (Q, lt, t) => { Q('.lz')[0].setAttribute('opacity', f(0.35 + 0.65 * Math.abs(Math.sin(t * (sat ? 7 : 2.5)))));
        Q('.wv').forEach(e => { const k = +e.dataset.k; const q = ((t * (sat ? 2.6 : 1.6) + k * 0.5) % 1); e.setAttribute('opacity', f(1 - q)) });
        Q('.sb').forEach((e, i) => { const q = Math.max(0, Math.min(1, (lt - +e.dataset.d) / 0.9)), k = 1 - (1 - q) ** 3;
          const x = +e.dataset.sx + (+e.dataset.ex - +e.dataset.sx) * k, y = +e.dataset.sy + (+e.dataset.ey - +e.dataset.sy) * k, j = q >= 1 ? Math.sin(t * 18 + i) * 4 : 0;
          e.setAttribute('transform', `translate(${f(x + j)},${f(y)}) rotate(${e.dataset.r})`); e.setAttribute('opacity', q > 0 ? 1 : 0) });
        const a = Q('.al')[0]; if (a) a.setAttribute('transform', `translate(0,-820) scale(${f(1 + 0.12 * Math.abs(Math.sin(t * 5)))}) translate(0,820)`) };
    } else if (t0 === 'consola_bolsillo') {
      // consola de bolsillo genérica de los 90, sin marca ni logos (2026-12-27): cuerpo azul marino, pantalla con bloques de colores que caen
      // y se completan en líneas, cruceta y dos botones dorados. ~620 de alto a escala 1. sonar:true = ondas doradas (suena la música).
      const sc = c1 || '#1b2a6b', sd = shade(sc, 0.7), sl = shade(sc, 1.35), cw = 24, X0 = -96, Y0 = -556;
      const pal = [C.oro, C.cel, '#ffffff', '#ff8a7a', '#7CFFB2'];
      const pila = ['........', '........', '........', '........', '........', '........', '........', '1.......', '12....3.', '1224.33.', '22443314', '0000..00'];
      let cells = ''; pila.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') cells += `<rect x="${X0 + x * cw + 1}" y="${Y0 + y * cw + 1}" width="${cw - 2}" height="${cw - 2}" rx="3" fill="${pal[+ch]}"/>` }));
      const wave = (k) => `<g class="wv" fill="none" stroke="${C.oro}" stroke-width="9" stroke-linecap="round"><path d="M${200 + k * 34},-430 A${70 + k * 34},${70 + k * 34} 0 0 1 ${200 + k * 34},-290"/><path d="M${-200 - k * 34},-430 A${70 + k * 34},${70 + k * 34} 0 0 0 ${-200 - k * 34},-290"/></g>`;
      h = `${s.sonar ? wave(0) + wave(1) : ''}<g class="cb"><rect x="-170" y="-640" width="340" height="630" rx="40" fill="${sc}" stroke="#0a0e24" stroke-width="10"/><rect x="-170" y="-640" width="340" height="40" rx="20" fill="${sl}" opacity=".35"/>
        <rect x="-130" y="-590" width="260" height="360" rx="22" fill="#2b3150"/><circle cx="-112" cy="-440" r="7" fill="#ff5a5a" class="led"/>
        <rect x="${X0}" y="${Y0}" width="${cw * 8}" height="${cw * 12}" fill="#0c1336"/>${cells}
        <rect class="linea" x="${X0}" y="${Y0 + 11 * cw}" width="${cw * 8}" height="${cw}" fill="#fff" opacity="0"/>
        <g class="pieza">${[0, 1, 2].map(k => `<rect x="${X0 + (4 + k) * cw + 1}" y="${Y0 + 1}" width="${cw - 2}" height="${cw - 2}" rx="3" fill="${C.oro}"/>`).join('')}<rect x="${X0 + 5 * cw + 1}" y="${Y0 + cw + 1}" width="${cw - 2}" height="${cw - 2}" rx="3" fill="${C.oro}"/></g>
        <g transform="translate(-80,-140)"><rect x="-58" y="-18" width="116" height="36" rx="8" fill="#0c1336"/><rect x="-18" y="-58" width="36" height="116" rx="8" fill="#0c1336"/></g>
        <circle cx="62" cy="-120" r="28" fill="${C.oro}" stroke="${sd}" stroke-width="5"/><circle cx="120" cy="-165" r="28" fill="${C.oro}" stroke="${sd}" stroke-width="5"/>
        <rect x="-60" y="-62" width="50" height="16" rx="8" fill="${sd}"/><rect x="10" y="-62" width="50" height="16" rx="8" fill="${sd}"/>
</g>`;
      box = [-290, -690, 580, 700];
      upd = (Q, lt, t) => { const ring = s.sonar; Q('.cb')[0].setAttribute('transform', `rotate(${f(Math.sin(t * 1.5) * 2)} 0 -320)`);
        const q = (t * 2.2) % 11; Q('.pieza')[0].setAttribute('transform', `translate(0,${Math.min(9, Math.floor(q)) * cw})`);
        Q('.linea')[0].setAttribute('opacity', q > 9.6 ? f(0.85 * Math.abs(Math.sin(t * 20))) : 0);
        Q('.wv').forEach((e, k) => { const r = ((t * 1.6 + k * 0.5) % 1); e.setAttribute('opacity', ring ? f(1 - r) : 0); e.setAttribute('transform', `translate(0,0)`) }) };
    } else if (t0 === 'estuche_juego' || t0 === 'regalo') {
      // estuche_juego (2026-12-28): estuche de videojuego genérico, sin marca ni logos (portada propia con montañas y estrellas). El disco sale por la derecha
      //   y gira con un brillo de arcoíris. contenido:"disco" (por defecto) | "codigo" (tarjeta de descarga con un código, sin disco); tachado:true = ✕ roja sobre el disco.
      //   ~460 de alto a escala 1. sale:false = el disco ya está afuera desde el cuadro 0.
      // regalo (2026-12-28): caja de regalo con moño dorado. abierto:true = la tapa vuela y el papel queda roto, y sale el contenido: "estuche" | "cartucho" (gris, genérico) | "codigo".
      //   retro:true = colores cálidos desteñidos y grano, como una foto de 1998. color = papel. ~520 de alto a escala 1 (cerrado ~330).
      const retro = !!s.retro, W2 = (c) => retro ? shade(c, 0.85) : c;
      const est = (x, y, k, cont, tach) => { // estuche con pies del estuche en (x,y)
        const cw = 300 * k, chh = 400 * k, x0 = x - cw / 2, y0 = y - chh;
        let g = `<g class="dsc" data-cx="${f(x + 30 * k)}" data-cy="${f(y0 + chh * 0.45)}" data-k="${k}">`;
        if (cont === 'codigo') g += `<g class="dsci"><rect x="${f(x - 110 * k)}" y="${f(y0 + chh * 0.25)}" width="${f(240 * k)}" height="${f(150 * k)}" rx="${f(14 * k)}" fill="#f4f6fb" stroke="${W2(C.oro)}" stroke-width="${f(6 * k)}"/><text x="${f(x + 10 * k)}" y="${f(y0 + chh * 0.25 + 58 * k)}" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="${f(30 * k)}" fill="${C.navy}">CÓDIGO</text><text x="${f(x + 10 * k)}" y="${f(y0 + chh * 0.25 + 108 * k)}" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="${f(26 * k)}" fill="#5a6488">X7K2-9QPL</text></g>`;
        else g += `<g class="dsci"><circle cx="${f(x)}" cy="${f(y0 + chh * 0.45)}" r="${f(150 * k)}" fill="${retro ? '#c9c2ad' : '#dfe6f5'}" stroke="#9aa7c7" stroke-width="${f(4 * k)}"/><g class="iri"><path d="M${f(x)},${f(y0 + chh * 0.45)} L${f(x + 150 * k)},${f(y0 + chh * 0.45 - 40 * k)} A${f(150 * k)},${f(150 * k)} 0 0 1 ${f(x + 130 * k)},${f(y0 + chh * 0.45 + 75 * k)}Z" fill="${C.cel}" opacity=".7"/><path d="M${f(x)},${f(y0 + chh * 0.45)} L${f(x - 150 * k)},${f(y0 + chh * 0.45 + 40 * k)} A${f(150 * k)},${f(150 * k)} 0 0 1 ${f(x - 130 * k)},${f(y0 + chh * 0.45 - 75 * k)}Z" fill="#ffb3d1" opacity=".55"/><path d="M${f(x)},${f(y0 + chh * 0.45)} L${f(x + 40 * k)},${f(y0 + chh * 0.45 + 145 * k)} A${f(150 * k)},${f(150 * k)} 0 0 1 ${f(x - 60 * k)},${f(y0 + chh * 0.45 + 137 * k)}Z" fill="#ffe28a" opacity=".6"/></g><circle cx="${f(x)}" cy="${f(y0 + chh * 0.45)}" r="${f(48 * k)}" fill="#c9d1e8"/><circle cx="${f(x)}" cy="${f(y0 + chh * 0.45)}" r="${f(20 * k)}" fill="${C.navy}"/></g>`;
        const tg = !tach ? '' : `<path class="tach" d="M${f(x - 120 * k + 150 * k)},${f(y0 + chh * 0.45 - 120 * k)} l${f(240 * k)},${f(240 * k)} M${f(x + 120 * k + 150 * k)},${f(y0 + chh * 0.45 - 120 * k)} l${f(-240 * k)},${f(240 * k)}" stroke="#e5484d" stroke-width="${f(30 * k)}" stroke-linecap="round"/>`;
        g += `</g><rect x="${f(x0)}" y="${f(y0)}" width="${f(cw)}" height="${f(chh)}" rx="${f(16 * k)}" fill="${W2('#1b2a6b')}" stroke="#0a0e24" stroke-width="${f(8 * k)}"/><rect x="${f(x0 + 18 * k)}" y="${f(y0 + 22 * k)}" width="${f(cw - 36 * k)}" height="${f(chh - 44 * k)}" rx="${f(10 * k)}" fill="${W2('#24378a')}"/><path d="M${f(x0 + 18 * k)},${f(y0 + chh - 22 * k)} L${f(x0 + 18 * k)},${f(y0 + chh * 0.62)} L${f(x - 40 * k)},${f(y0 + chh * 0.42)} L${f(x + 10 * k)},${f(y0 + chh * 0.52)} L${f(x + 70 * k)},${f(y0 + chh * 0.34)} L${f(x0 + cw - 18 * k)},${f(y0 + chh * 0.56)} L${f(x0 + cw - 18 * k)},${f(y0 + chh - 22 * k)}Z" fill="${W2('#101943')}"/><path d="M${f(x + 70 * k)},${f(y0 + chh * 0.34)} l${f(-22 * k)},${f(30 * k)} l${f(44 * k)},0Z" fill="#f4f6fb"/><circle cx="${f(x0 + cw - 70 * k)}" cy="${f(y0 + 90 * k)}" r="${f(30 * k)}" fill="${W2(C.oro)}"/>${[[-90, 80], [-40, 130], [30, 70]].map(p => `<circle cx="${f(x + p[0] * k)}" cy="${f(y0 + p[1] * k)}" r="${f(6 * k)}" fill="#fff"/>`).join('')}<rect x="${f(x0 + 40 * k)}" y="${f(y0 + chh - 74 * k)}" width="${f(cw - 80 * k)}" height="${f(28 * k)}" rx="${f(8 * k)}" fill="${W2(C.oro)}" opacity=".9"/>` + tg;
        return g;
      };
      const cartu = (x, y, k) => `<g><path d="M${f(x - 130 * k)},${f(y - 300 * k)} L${f(x + 130 * k)},${f(y - 300 * k)} L${f(x + 130 * k)},${f(y - 40 * k)} L${f(x + 105 * k)},${f(y)} L${f(x - 105 * k)},${f(y)} L${f(x - 130 * k)},${f(y - 40 * k)}Z" fill="${W2('#8d93a6')}" stroke="#4a5068" stroke-width="${f(7 * k)}"/><rect x="${f(x - 95 * k)}" y="${f(y - 260 * k)}" width="${f(190 * k)}" height="${f(150 * k)}" rx="${f(10 * k)}" fill="${W2('#24378a')}"/><path d="M${f(x - 95 * k)},${f(y - 120 * k)} L${f(x - 40 * k)},${f(y - 180 * k)} L${f(x)},${f(y - 150 * k)} L${f(x + 50 * k)},${f(y - 200 * k)} L${f(x + 95 * k)},${f(y - 140 * k)} L${f(x + 95 * k)},${f(y - 110 * k)} L${f(x - 95 * k)},${f(y - 110 * k)}Z" fill="${W2('#101943')}"/><circle cx="${f(x + 55 * k)}" cy="${f(y - 225 * k)}" r="${f(16 * k)}" fill="${W2(C.oro)}"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${f(x - 80 * k)}" y="${f(y - 90 * k + i * 14 * k)}" width="${f(160 * k)}" height="${f(6 * k)}" rx="${f(3 * k)}" fill="#6d7388"/>`).join('')}</g>`;
      if (t0 === 'estuche_juego') {
        h = `<g class="ej">${est(0, 0, 1, s.contenido || 'disco', s.tachado)}</g>`; box = [-200, -480, 560, 490];
      } else {
        const pc = W2(c1 || '#d94a4a'), pd = shade(pc, 0.72), cont = s.contenido || 'estuche', ab = !!s.abierto;
        const rib = W2(C.oro);
        let inner = '';
        if (ab) inner = `<g class="cont">${cont === 'cartucho' ? cartu(0, -170, 0.9) : cont === 'codigo' ? `<rect x="-130" y="-420" width="260" height="170" rx="16" fill="#f4f6fb" stroke="${rib}" stroke-width="7"/><text x="0" y="-354" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="34" fill="${C.navy}">CÓDIGO</text><text x="0" y="-298" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="30" fill="#5a6488">X7K2-9QPL</text>` : est(0, -150, 0.8, 'nada', false)}</g>`;
        const torn = ab ? `<path d="M-200,-250 l30,-26 l26,22 l30,-30 l24,26 l34,-24 l22,20 l30,-28 l26,24 l30,-22 l28,26 l20,-18 L200,-250Z" fill="${pd}"/>` : '';
        h = `<g class="rg"><ellipse cx="0" cy="0" rx="230" ry="26" fill="#000" opacity=".25"/>${inner}<rect x="-200" y="-250" width="400" height="250" rx="14" fill="${pc}" stroke="${pd}" stroke-width="8"/>${torn}<rect x="-26" y="-250" width="52" height="250" fill="${rib}"/>${[...Array(9)].map((_, i) => `<circle cx="${-160 + i * 40}" cy="${-200 + (i % 3) * 60}" r="7" fill="#fff" opacity=".35"/>`).join('')}
          <g class="tapa"><rect x="-222" y="-312" width="444" height="70" rx="12" fill="${pc}" stroke="${pd}" stroke-width="8"/><rect x="-26" y="-312" width="52" height="70" fill="${rib}"/><path d="M0,-312 C-40,-400 -150,-390 -110,-330 C-90,-305 -40,-312 0,-312Z M0,-312 C40,-400 150,-390 110,-330 C90,-305 40,-312 0,-312Z" fill="${rib}" stroke="${shade(C.oro, 0.7)}" stroke-width="6"/><circle cx="0" cy="-316" r="20" fill="${shade(C.oro, 0.85)}"/></g>
          ${retro ? [...Array(60)].map((_, i) => `<circle class="gr" cx="${f(((i * 97) % 500) - 250)}" cy="${f(-((i * 61) % 560))}" r="2.2" fill="#fff4d6" opacity=".25"/>`).join('') : ''}</g>`;
        box = [-260, -620, 520, 650];
      }
      upd = (Q, lt, t) => {
        const sale = s.sale === false ? 1 : Math.max(0, Math.min(1, (lt - 0.15) / 0.6)), e = 1 - (1 - sale) ** 3;
        Q('.dsc').forEach(g => { const k = +g.dataset.k; const di = g.querySelector('.dsci'); const iri = g.querySelector('.iri'); di.setAttribute('transform', `translate(${f(e * 150 * k)},0)`); if (iri) iri.setAttribute('transform', `rotate(${f(t * 140)} ${g.dataset.cx - 30 * k} ${g.dataset.cy})`); });
        Q('.tach').forEach(ta => { const q = Math.max(0, Math.min(1, (lt - 0.8) / 0.25)); ta.setAttribute('opacity', f(q)) });
        const tp = Q('.tapa')[0]; if (tp) { const q = s.abierto ? (s.sale === false ? 1 : Math.max(0, Math.min(1, (lt - 0.1) / 0.5))) : 0; tp.setAttribute('transform', `translate(${f(q * 170)},${f(-q * 190 + q * q * 40)}) rotate(${f(q * 28)} 0 -280)`) }
        const ct = Q('.cont')[0]; if (ct) { const q = s.sale === false ? 1 : Math.max(0, Math.min(1, (lt - 0.3) / 0.6)); ct.setAttribute('transform', `translate(0,${f((1 - (1 - q) ** 3) * -60 + (1 - q) * 120)})`); ct.setAttribute('opacity', f(Math.min(1, q * 3))) }
        const rg = Q('.rg')[0]; if (rg && !s.abierto) rg.setAttribute('transform', `rotate(${f(Math.sin(t * 9) * (((t % 2) < 0.5) ? 3 : 0))} 0 0)`);
        Q('.gr').forEach((g, i) => g.setAttribute('opacity', f(0.1 + 0.25 * Math.abs(Math.sin(t * 17 + i)))));
      };
    } else if (t0 === 'post_red') {
      // publicación de red social genérica (2026-12-28), sin logos de ninguna red: avatar con un control dorado, nombre, usuario, texto y contador de likes.
      // nombre, usuario, lineas:[…], likes (número final), desde (0), t_likes (s, 2), mas:true (+), respuesta:"@cuenta" (línea «Respondiendo a…»),
      // eliminado:true + t_eliminar (s) = la tarjeta se apaga y aparece «Esta publicación fue eliminada». Ancho 780 a escala 1; pies abajo al centro.
      const L = s.lineas || [s.texto || ''], Hc = 250 + L.length * 52 + (s.respuesta ? 44 : 0);
      const T = (x, y, t, sz, c, w, a) => `<text x="${x}" y="${y}" font-family="Poppins" font-weight="${w || 600}" font-size="${sz}" fill="${c}"${a ? ` text-anchor="${a}"` : ''}>${String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
      const y0 = -Hc; let yy = y0 + 70;
      h = `<g class="pr"><rect x="-384" y="${y0 + 8}" width="780" height="${Hc}" rx="34" fill="#000" opacity=".25"/><rect x="-390" y="${y0}" width="780" height="${Hc}" rx="34" fill="#ffffff" stroke="#d5dbec" stroke-width="4"/>
        <circle cx="-318" cy="${y0 + 70}" r="44" fill="${s.color_avatar || C.navy2}"/><g transform="translate(-318,${y0 + 70})"><rect x="-26" y="-14" width="52" height="28" rx="14" fill="${C.oro}"/><path d="M-14,-5 v10 M-19,0 h10" stroke="${C.navy}" stroke-width="4" stroke-linecap="round"/><circle cx="12" cy="-3" r="3.5" fill="${C.navy}"/><circle cx="18" cy="4" r="3.5" fill="${C.navy}"/></g>
        ${T(-256, y0 + 62, s.nombre || 'Cuenta', 34, C.navy, 800)}${T(-256, y0 + 102, (s.usuario || '@cuenta') + (s.fecha ? ' · ' + s.fecha : ''), 26, '#7a84a6', 600)}`;
      yy = y0 + 170; if (s.respuesta) { h += T(-350, yy - 8, 'Respondiendo a ' + s.respuesta, 26, '#4a7be0', 600); yy += 44 }
      L.forEach((ln, i) => { h += T(-350, yy + i * 52, ln, 38, '#1d2240', 700) });
      const yb = y0 + Hc - 50;
      h += `<rect x="-390" y="${yb - 52}" width="780" height="3" fill="#e3e7f2"/><g class="hrt" transform="translate(-320,${yb})"><path d="M0,10 C-30,-14 -26,-40 -8,-40 C0,-40 0,-32 0,-30 C0,-32 0,-40 8,-40 C26,-40 30,-14 0,10Z" fill="#e5484d" transform="translate(0,-8) scale(1.1)"/></g>${T(-282, yb + 2, '0', 34, '#e5484d', 800).replace('<text', '<text class="lk"')}
        <g transform="translate(130,${yb - 14})" stroke="#9aa3bf" stroke-width="5" fill="none"><path d="M-22,-14 h44 a10,10 0 0 1 10,10 v18 a10,10 0 0 1 -10,10 h-24 l-14,12 v-12 h-6 a10,10 0 0 1 -10,-10 v-18 a10,10 0 0 1 10,-10Z"/></g><g transform="translate(260,${yb - 14})" stroke="#9aa3bf" stroke-width="5" fill="none" stroke-linecap="round"><path d="M-24,-8 l10,-10 l10,10 M-14,-18 v26 h22 M24,8 l-10,10 l-10,-10 M14,18 v-26 h-22"/></g>
        ${s.eliminado ? `<g class="del" opacity="0"><rect x="-390" y="${y0}" width="780" height="${Hc}" rx="34" fill="#e9ecf4" opacity=".93"/><rect x="-330" y="${y0 + Hc / 2 - 50}" width="660" height="100" rx="20" fill="#d5dbec"/><circle cx="-270" cy="${y0 + Hc / 2}" r="26" fill="none" stroke="#7a84a6" stroke-width="7"/><path d="M-288,${y0 + Hc / 2 + 18} l36,-36" stroke="#7a84a6" stroke-width="7"/>${T(20, y0 + Hc / 2 + 12, 'Publicación eliminada', 36, '#5a6488', 800, 'middle')}</g>` : ''}</g>`;
      box = [-420, y0 - 30, 840, Hc + 60];
      const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      upd = (Q, lt, t) => {
        const tl = s.t_likes ?? 2, q = Math.max(0, Math.min(1, (lt - 0.2) / tl)), e = 1 - (1 - q) ** 2.4, n = (s.desde || 0) + ((s.likes || 0) - (s.desde || 0)) * e;
        const lk = Q('.lk')[0]; if (lk) lk.textContent = fmt(n) + (s.mas && q >= 1 ? '+' : '');
        const hr = Q('.hrt')[0]; if (hr) { const p = q < 1 && q > 0 ? 1 + 0.18 * Math.abs(Math.sin(lt * 14)) : 1; hr.setAttribute('transform', hr.getAttribute('transform').replace(/ scale\([^)]*\)/, '') + ` scale(${f(p)})`) }
        const d = Q('.del')[0]; if (d) d.setAttribute('opacity', f(Math.max(0, Math.min(1, (lt - (s.t_eliminar ?? 0)) / 0.3))));
        const pr = Q('.pr')[0]; const a = Math.max(0, Math.min(1, lt / 0.35)); pr.setAttribute('transform', `translate(0,${f((1 - a) * 60)})`); pr.setAttribute('opacity', f(a));
      };
    } else if (t0 === 'control_retro') {
      // control de videojuego rectangular de los 80, genérico y sin marca (2026-12-28): cruceta, SELECT/START y botones B y A dorados.
      // secuencia:"UUDDLRLRBA" (por defecto el código ↑↑↓↓←→←→BA) = cada botón se ilumina en orden desde t_sec (s, 0.3) cada paso (s, 0.28),
      // con la flecha o letra encima; repetir:true la repite. ~300 de alto y 700 de ancho a escala 1. Pies abajo al centro.
      const sc = c1 || '#c9cdd8', sd = shade(sc, 0.72), sq = s.secuencia || 'UUDDLRLRBA';
      const pos = { U: [-190, -205], D: [-190, -95], L: [-245, -150], R: [-135, -150], B: [150, -130], A: [245, -130] };
      const lbl = { U: '↑', D: '↓', L: '←', R: '→', B: 'B', A: 'A' };
      h = `<g class="crl"><rect x="-350" y="-300" width="700" height="290" rx="40" fill="${sc}" stroke="#4a5068" stroke-width="10"/><rect x="-330" y="-282" width="660" height="40" rx="18" fill="#fff" opacity=".25"/><rect x="-60" y="-300" width="120" height="16" fill="${sd}"/>
        <rect x="-300" y="-250" width="600" height="210" rx="22" fill="${C.navy2}"/>
        <g transform="translate(-190,-150)"><rect x="-90" y="-30" width="180" height="60" rx="10" fill="#1d2240"/><rect x="-30" y="-90" width="60" height="180" rx="10" fill="#1d2240"/><circle r="14" fill="#2c3360"/></g>
        ${['U', 'D', 'L', 'R'].map(k => `<rect class="bt bt${k}" x="${pos[k][0] - 30}" y="${pos[k][1] - 30}" width="60" height="60" rx="10" fill="${C.oro}" opacity="0"/>`).join('')}
        <rect x="-70" y="-150" width="60" height="22" rx="11" fill="#1d2240"/><rect x="20" y="-150" width="60" height="22" rx="11" fill="#1d2240"/>
        <text x="-40" y="-100" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="18" fill="${C.cel}">SELECT</text><text x="50" y="-100" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="18" fill="${C.cel}">START</text>
        ${['B', 'A'].map(k => `<circle cx="${pos[k][0]}" cy="${pos[k][1]}" r="46" fill="#d9433b" stroke="#7a1f1c" stroke-width="6"/><circle class="bt bt${k}" cx="${pos[k][0]}" cy="${pos[k][1]}" r="46" fill="${C.oro}" opacity="0"/><text x="${pos[k][0]}" y="${pos[k][1] + 86}" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="34" fill="${C.cel}">${k}</text>`).join('')}
        ${[...sq].map((k, i) => `<g class="pop" data-i="${i}" opacity="0"><circle cx="${pos[k][0]}" cy="${pos[k][1] - 120}" r="44" fill="#fff" stroke="${C.oro}" stroke-width="6"/><text x="${pos[k][0]}" y="${pos[k][1] - 103}" text-anchor="middle" font-family="DejaVu Sans,Poppins" font-weight="800" font-size="50" fill="${C.navy}">${lbl[k]}</text></g>`).join('')}
        ${s.barra ? [...sq].map((k, i) => `<g class="bar" data-i="${i}"><rect class="barf" x="${-340 + i * 68}" y="-440" width="60" height="70" rx="12" fill="#1d2240" stroke="${C.oro}" stroke-width="4"/><text x="${-310 + i * 68}" y="-390" text-anchor="middle" font-family="DejaVu Sans,Poppins" font-weight="800" font-size="40" fill="#fff">${lbl[k]}</text></g>`).join('') : ''}
        </g>`;
      box = [-380, -480, 760, 490];
      upd = (Q, lt, t) => {
        const t0s = s.t_sec ?? 0.3, ps = s.paso ?? 0.28, L = sq.length; let u = (lt - t0s) / ps; if (s.repetir && u > 0) u = u % (L + 4);
        const idx = Math.floor(u), fr = u - idx;
        Q('.bt').forEach(e => e.setAttribute('opacity', 0));
        if (idx >= 0 && idx < L) { const e = Q('.bt' + sq[idx])[0]; if (e) e.setAttribute('opacity', f(0.95 * (1 - fr * 0.6))) }
        Q('.pop').forEach(e => { const i = +e.dataset.i; const q = u - i; e.setAttribute('opacity', q >= 0 && q < 1.1 ? f(Math.min(1, (1.1 - q) * 3)) : 0); e.setAttribute('transform', `translate(0,${f(-Math.max(0, q) * 30)})`) });
        Q('.barf').forEach((e, i) => { const on = u >= i; e.setAttribute('fill', on ? (u - i < 1 ? C.oro : '#2c4096') : '#1d2240') });
        const done = u >= L && u < L + 3; Q('.crl')[0].setAttribute('transform', done ? `translate(0,${f(-Math.abs(Math.sin(lt * 10)) * 14)})` : `rotate(${f(Math.sin(t * 1.3) * 1.2)} 0 -150)`);
      };
    } else if (t0 === 'pinguino') {
      h = `<g class="pg"><ellipse cx="-40" cy="-8" rx="36" ry="14" fill="#f08a24"/><ellipse cx="40" cy="-8" rx="36" ry="14" fill="#f08a24"/><ellipse cx="0" cy="-200" rx="110" ry="180" fill="#1d2240"/><ellipse cx="0" cy="-170" rx="78" ry="140" fill="#f4f6fb"/><ellipse class="flL" cx="-108" cy="-200" rx="26" ry="80" fill="#1d2240"/><ellipse class="flR" cx="108" cy="-200" rx="26" ry="80" fill="#1d2240"/>${eye(-30, -300, 14)}${eye(30, -300, 14)}<path d="M-20,-272 L20,-272 L0,-246Z" fill="#f08a24"/><circle cx="-56" cy="-250" r="12" fill="#ff8a8a" opacity=".35"/><circle cx="56" cy="-250" r="12" fill="#ff8a8a" opacity=".35"/></g>`;
      box = [-170, -400, 340, 410];
      upd = (Q, lt, t) => { Q('.flL')[0].setAttribute('transform', `rotate(${f(20 + Math.sin(t * 6) * 18)} -100 -260)`); Q('.flR')[0].setAttribute('transform', `rotate(${f(-20 - Math.sin(t * 6) * 18)} 100 -260)`); Q('.pg')[0].setAttribute('transform', `rotate(${f(Math.sin(t * 4) * 5)} 0 0)`) };
    } else return null;
    return { svg: `<g>${h}</g>`, box, upd };
  }

  const CRIATURAS = ['escarabajo', 'hormiga', 'abeja', 'mariposa', 'perro', 'gato', 'pajaro', 'robot', 'pinguino', 'celular', 'caballero', 'mascota_virtual', 'sonda', 'consola', 'consola_cubo', 'sensor_movimiento', 'monitor_retro', 'cartucho', 'smartphone', 'consola_bolsillo', 'estuche_juego', 'regalo', 'post_red', 'control_retro', 'audifonos', 'antena', 'monitor_tienda'];
  window.PERSONAJES = {
    presets: Object.keys(PRESETS), criaturas: CRIATURAS, poses: Object.keys(POSES), objetos: Object.keys(ITEMS),
    build(spec) {
      if (typeof spec === 'string') spec = { p: spec.replace(/^char:/, '') };
      const s = Object.assign({}, spec); if (s.p === 'pájaro') s.p = 'pajaro'; if (s.p === 'pingüino') s.p = 'pinguino';
      return CRIATURAS.includes(s.p) ? bicho(s) : persona(s);
    },
    // crea un <svg> con el personaje; para usar como "hero"
    heroSvg(spec, w, h) {
      const r = this.build(spec); const [x, y, bw, bh] = r.box;
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      el.setAttribute('viewBox', `${x} ${y} ${bw} ${bh}`); el.setAttribute('width', w); el.setAttribute('height', h); el.style.overflow = 'visible';
      el.innerHTML = `<g transform="${spec.voltear ? 'scale(-1,1)' : ''}">${r.svg}</g>`;
      const cache = {}; const Q = s2 => cache[s2] || (cache[s2] = [...el.querySelectorAll(s2)]);
      return { el, upd: (lt, t) => r.upd(Q, lt, t), box: r.box };
    }
  };
})();
