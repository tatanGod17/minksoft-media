// BIBLIOTECA COMPARTIDA · escenarios cinematográficos generados por código (canvas 2D, sin imágenes externas).
// Los puede usar cualquier marca ("bg":"cine_nebulosa"); el perfil de marca decide el tono (tipografía, gradación, transiciones).
// Cada escenario: ESCENAS.registrar(nombre, (o, ctx, id) => ({ draw(lt, t) })) — o.arg = texto tras ":" en el nombre.
// Estilo: luz volumétrica, niebla, texturas (piedra, papel, metal), siluetas a contraluz; nada de caricatura. (2026-12-14)
(function () {
  if (!window.ESCENAS || !ESCENAS.registrar) return;
  const REG = {}; const reg = (n, fn) => { REG[n] = fn; ESCENAS.registrar(n, fn) };
  const W = 1080, H = 1920;
  const R = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 };
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  const hh = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967295 };
  const sm = t => t * t * (3 - 2 * t);
  // ruido de valor fractal (0..1) en una rejilla w×h
  function fbm(w, h, esc, oct, seed) {
    const out = new Float32Array(w * h);
    for (let o = 0; o < oct; o++) {
      const f = esc * (1 << o), amp = 1 / (1 << o);
      for (let y = 0; y < h; y++) {
        const fy = y / h * f, y0 = Math.floor(fy), ty = sm(fy - y0);
        for (let x = 0; x < w; x++) {
          const fx = x / w * f, x0 = Math.floor(fx), tx = sm(fx - x0);
          const a = hh(x0, y0, seed + o), b = hh(x0 + 1, y0, seed + o), c = hh(x0, y0 + 1, seed + o), d = hh(x0 + 1, y0 + 1, seed + o);
          out[y * w + x] += ((a + (b - a) * tx) + ((c + (d - c) * tx) - (a + (b - a) * tx)) * ty) * amp;
        }
      }
    }
    const k = 1 / (2 - 1 / (1 << (oct - 1))); for (let i = 0; i < out.length; i++) out[i] *= k;
    return out;
  }
  // textura a partir de ruido: col(v, x, y) → [r, g, b, a]
  function textura(w, h, esc, oct, seed, col) {
    const c = cv(w, h), x = c.getContext('2d'), d = x.createImageData(w, h), n = fbm(w, h, esc, oct, seed);
    for (let i = 0, p = 0; i < n.length; i++, p += 4) { const k = col(n[i], i % w, (i / w) | 0); d.data[p] = k[0]; d.data[p + 1] = k[1]; d.data[p + 2] = k[2]; d.data[p + 3] = k[3] ?? 255 }
    x.putImageData(d, 0, 0); return c;
  }
  const mezcla = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  function estrellas(seed, n, ymax = H) { const r = R(seed); return Array.from({ length: n }, () => ({ x: r() * W, y: r() * ymax, r: 0.4 + r() * r() * 2.6, f: r() * 6, v: 0.5 + r() * 2 })) }
  function pintaEstrellas(g, E, t, alfa = 1, dx = 0) { g.fillStyle = '#E5DED0'; for (const s of E) { g.globalAlpha = alfa * (0.35 + 0.65 * Math.abs(Math.sin(t * s.v + s.f))); g.beginPath(); g.arc((s.x + dx + W) % W, s.y, s.r, 0, 7); g.fill() } g.globalAlpha = 1 }
  function halo(g, x, y, r, col, a) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2) }
  // niebla: textura de ruido suave que se desplaza
  // niebla: textura suave con bordes difuminados (arriba/abajo y a los lados) para que nunca se vean rectángulos; copias superpuestas que se desplazan
  const NIEBLA = (() => textura(270, 240, 3, 5, 77, (v, x, y) => { const fy = Math.sin(Math.PI * y / 240), fx = Math.sin(Math.PI * x / 270); const a = Math.max(0, v - 0.42) * 2.2 * fy * fy * fx; return [229, 222, 208, Math.min(255, a * 150)] }))();
  function niebla(g, t, y, alto, alfa, vel = 14) { g.globalAlpha = alfa * 0.75; const paso = W * 0.6, off = (t * vel) % paso; for (let x = -paso - off; x < W; x += paso) g.drawImage(NIEBLA, x, y, W, alto); g.globalAlpha = 1 }
  function vineta(g, k = 0.85) { const gr = g.createRadialGradient(W / 2, H * 0.45, H * 0.25, W / 2, H * 0.45, H * 0.75); gr.addColorStop(0, 'rgba(4,4,7,0)'); gr.addColorStop(1, `rgba(4,4,7,${k})`); g.fillStyle = gr; g.fillRect(0, 0, W, H) }

  // ---------- cine_estudio: estudio del siglo XIX de noche; vela, luz de luna por la ventana, estanterías en sombra y un escritor en silueta a contraluz (arg "vacio" = sin persona) ----------
  reg('cine_estudio', (o, g) => {
    const vacio = /vacio/.test(o.arg || ''), r = R(1865);
    const pared = textura(270, 480, 6, 5, 11, v => mezcla([12, 11, 16], [34, 30, 38], v * v));
    const madera = textura(270, 120, 18, 4, 5, (v, x) => mezcla([22, 14, 10], [58, 38, 24], (Math.sin(x * 0.25 + v * 9) * 0.5 + 0.5) * 0.6 + v * 0.4));
    const libros = []; for (let f = 0; f < 7; f++) { let x = 700; while (x < W + 40) { const w = 18 + r() * 26, h = 120 + r() * 50; libros.push({ x, y: 260 + f * 170 + (170 - h), w, h, c: [[52, 30, 38], [30, 34, 48], [56, 44, 28], [28, 40, 34], [44, 26, 22]][(r() * 5) | 0] }); x += w + 2 } }
    const E = estrellas(3, 40, 520);
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#09090D'; g.fillRect(0, 0, W, H);
      g.drawImage(pared, 0, 0, W, H);
      // ventana con cielo nocturno y luna
      g.save(); g.beginPath(); g.rect(70, 230, 420, 640); g.clip();
      const sk = g.createLinearGradient(0, 230, 0, 870); sk.addColorStop(0, '#0b0a14'); sk.addColorStop(1, '#2a1c34'); g.fillStyle = sk; g.fillRect(70, 230, 420, 640);
      pintaEstrellas(g, E, t, 0.7); halo(g, 360, 380, 260, 'rgba(229,222,208,A)', 0.35); g.fillStyle = '#e9e2cf'; g.beginPath(); g.arc(360, 380, 62, 0, 7); g.fill();
      niebla(g, t, 600, 300, 0.5, 10); g.restore();
      g.strokeStyle = '#0a0a0e'; g.lineWidth = 22; g.strokeRect(70, 230, 420, 640); g.lineWidth = 12; g.beginPath(); g.moveTo(280, 230); g.lineTo(280, 870); g.moveTo(70, 550); g.lineTo(490, 550); g.stroke();
      // haz de luz de luna (volumétrico)
      g.globalCompositeOperation = 'screen'; const bm = g.createLinearGradient(280, 550, 700, 1500); bm.addColorStop(0, 'rgba(200,205,230,0.16)'); bm.addColorStop(1, 'rgba(200,205,230,0)');
      g.fillStyle = bm; g.beginPath(); g.moveTo(90, 300); g.lineTo(480, 300); g.lineTo(1000, 1500); g.lineTo(380, 1600); g.closePath(); g.fill();
      for (let i = 0; i < 40; i++) { const px = 200 + hh(i, 1, 9) * 600 + Math.sin(t * 0.3 + i) * 30, py = 500 + ((hh(i, 2, 9) * 1100 - t * 8 * (1 + hh(i, 3, 9))) % 1100 + 1100) % 1100; g.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(t + i)); g.fillStyle = '#E5DED0'; g.beginPath(); g.arc(px, py, 1.2 + hh(i, 4, 9) * 2, 0, 7); g.fill() }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      // estanterías en sombra
      g.fillStyle = '#0b0a0d'; g.fillRect(680, 200, 420, 1260); for (const b of libros) { g.fillStyle = `rgb(${b.c})`; g.fillRect(b.x, b.y, b.w, b.h); g.fillStyle = 'rgba(183,154,98,0.35)'; g.fillRect(b.x + 3, b.y + 14, b.w - 6, 3) }
      for (let f = 0; f < 8; f++) { g.fillStyle = '#120d0b'; g.fillRect(680, 250 + f * 170, 420, 14) }
      const sh = g.createLinearGradient(680, 0, 1080, 0); sh.addColorStop(0, 'rgba(9,9,13,0.25)'); sh.addColorStop(1, 'rgba(9,9,13,0.85)'); g.fillStyle = sh; g.fillRect(680, 200, 420, 1260);
      // escritorio
      g.drawImage(madera, 0, 1380, W, 540); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 1380, W, 18);
      // papeles y libro abierto
      g.fillStyle = '#6e6450'; g.save(); g.translate(600, 1430); g.rotate(-0.06); g.fillRect(-120, -14, 240, 150); g.restore(); g.fillStyle = '#5a5140'; g.save(); g.translate(400, 1455); g.rotate(0.1); g.fillRect(-100, -8, 180, 120); g.restore();
      // vela
      const fl = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.3 + 1) + 0.05 * Math.sin(t * 31);
      g.globalCompositeOperation = 'screen'; halo(g, 820, 1300, 760 * fl, 'rgba(255,170,80,A)', 0.42); halo(g, 820, 1300, 240, 'rgba(255,210,140,A)', 0.5); g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#d8ccb0'; g.fillRect(800, 1310, 40, 110); g.fillStyle = '#3a2a18'; g.fillRect(770, 1418, 100, 16);
      g.save(); g.translate(820, 1300); g.scale(1, fl); const fg = g.createRadialGradient(0, -20, 2, 0, -20, 40); fg.addColorStop(0, '#fff6d6'); fg.addColorStop(0.5, '#ffbe5a'); fg.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = fg; g.beginPath(); g.moveTo(0, -70 + Math.sin(t * 9) * 4); g.quadraticCurveTo(18, -20, 0, 6); g.quadraticCurveTo(-18, -20, 0, -70 + Math.sin(t * 9) * 4); g.fill(); g.restore();
      // escritor en silueta (perfil, barba), escribiendo
      if (!vacio) {
        g.save(); g.translate(430, 1390);
        const pen = Math.sin(t * 5) * 6;
        const cuerpo = new Path2D('M-170,0 C-180,-160 -150,-300 -60,-340 C-40,-350 -10,-352 10,-346 C70,-330 100,-250 110,-160 L170,-120 C190,-110 200,-80 180,-60 L60,0 Z');
        const cabeza = new Path2D('M-30,-350 C-60,-380 -62,-450 -30,-482 C0,-510 50,-500 66,-470 C76,-452 74,-440 82,-428 L72,-420 C78,-404 74,-394 64,-390 C70,-370 60,-350 40,-338 C20,-326 -10,-330 -30,-350 Z');
        const barba = new Path2D('M40,-400 C70,-380 76,-340 52,-312 C30,-296 0,-310 -6,-336 Z');
        const brazo = new Path2D(`M60,-250 C120,-220 170,-150 ${200 + pen},-${70 - pen * 0.3} L${210 + pen},-${58 - pen * 0.3} C150,-120 100,-180 40,-215 Z`);
        g.fillStyle = '#050507'; [cuerpo, cabeza, barba, brazo].forEach(p => g.fill(p));
        g.strokeStyle = `rgba(255,180,100,${0.55 * fl})`; g.lineWidth = 3; g.shadowColor = 'rgba(255,170,80,0.8)'; g.shadowBlur = 14; [cabeza, barba, brazo].forEach(p => g.stroke(p)); g.shadowBlur = 0;
        g.strokeStyle = '#e8dcc0'; g.lineWidth = 3; g.beginPath(); g.moveTo(205 + pen, -64); g.lineTo(240 + pen, -110); g.stroke(); g.restore();
      }
      niebla(g, t, 1100, 600, 0.12, 8); vineta(g, 0.9);
    } };
  });

  // ---------- cine_pergamino: papel antiguo a la luz de una vela, con letra manuscrita que se va escribiendo (arg = título, p. ej. "De la Terre à la Lune · 1865") ----------
  reg('cine_pergamino', (o, g) => {
    const tit = o.arg || '';
    const papel = textura(270, 480, 5, 6, 21, (v, x, y) => { const e = Math.min(x, 270 - x, y, 480 - y) / 60; const q = Math.min(1, e); return mezcla([60, 44, 26], [214, 196, 158], (0.55 + v * 0.45) * (0.35 + 0.65 * q)) });
    const r = R(7), lineas = Array.from({ length: 13 }, (_, i) => ({ y: 640 + i * 66, w: 560 + r() * 260, seg: Array.from({ length: 34 }, () => r()) }));
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#09090D'; g.fillRect(0, 0, W, H);
      g.save(); g.translate(W / 2, H / 2); g.rotate(-0.04); g.drawImage(papel, -560, -900, 1120, 1800); g.restore();
      // manchas
      g.globalAlpha = 0.18; for (let i = 0; i < 6; i++) halo(g, 150 + hh(i, 1, 4) * 800, 300 + hh(i, 2, 4) * 1300, 60 + hh(i, 3, 4) * 140, 'rgba(70,45,20,A)', 0.8); g.globalAlpha = 1;
      if (/calculos/.test(o.arg || '')) { // diagrama de trayectoria Tierra → Luna dibujado a tinta, que se traza con el tiempo
        const q = Math.min(1, lt / 3.5); g.strokeStyle = 'rgba(30,20,12,0.85)'; g.lineWidth = 3; g.fillStyle = 'rgba(30,20,12,0.85)';
        g.beginPath(); g.arc(250, 1420, 90, 0, 7); g.stroke(); g.beginPath(); g.arc(820, 980, 50, 0, 7); g.stroke();
        g.font = 'italic 700 34px GTitulo, serif'; g.textAlign = 'center'; g.fillText('Terre', 250, 1560); g.fillText('Lune', 820, 1075);
        g.setLineDash([10, 10]); g.beginPath(); for (let i = 0; i <= 60 * q; i++) { const u = i / 60, x = 250 + (820 - 250) * u, y = 1420 + (980 - 1420) * u - Math.sin(u * Math.PI) * 260; i ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke(); g.setLineDash([]);
        for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(250, 1420, 120 + i * 70, -1.2, -0.5); g.globalAlpha = 0.25; g.stroke(); g.globalAlpha = 1 }
      }
      if (tit && !/calculos/.test(tit)) { g.fillStyle = 'rgba(28,18,10,0.92)'; g.font = 'italic 700 64px Playfair, "Playfair Display", GTitulo, serif'; g.textAlign = 'center'; g.fillText(tit, W / 2, 520) }
      // letra manuscrita que avanza con el tiempo
      const k = Math.min(1, lt / 4.5); g.strokeStyle = 'rgba(30,20,12,0.85)'; g.lineWidth = 3.2; g.lineCap = 'round';
      if (!/calculos/.test(o.arg || '')) lineas.forEach((L, i) => { const p = Math.max(0, Math.min(1, k * lineas.length - i)); if (p <= 0) return; g.beginPath(); const x0 = (W - L.w) / 2; const n = Math.floor(L.seg.length * p);
        for (let j = 0; j < n; j++) { const x = x0 + j / L.seg.length * L.w, a = L.seg[j]; if (a < 0.12) { g.moveTo(x + 14, L.y); continue } g.moveTo(x, L.y); g.bezierCurveTo(x + 4, L.y - 22 * a, x + 10, L.y + 8, x + 16, L.y - 6 * a) } g.stroke() });
      // luz de vela por la izquierda y oscuridad
      const fl = 0.9 + 0.1 * Math.sin(t * 11) * Math.sin(t * 6.1);
      const lg = g.createRadialGradient(150, 1200, 100, 150, 1200, 1300 * fl); lg.addColorStop(0, 'rgba(255,170,80,0.25)'); lg.addColorStop(0.5, 'rgba(9,9,13,0.15)'); lg.addColorStop(1, 'rgba(9,9,13,0.85)'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
      vineta(g, 0.9);
    } };
  });

  // ---------- cine_grabado: recreación en estilo grabado del siglo XIX del cañón lunar de Julio Verne (Columbiad) con la Luna, el humo y la multitud ----------
  reg('cine_grabado', (o, g) => {
    const base = cv(W, H), b = base.getContext('2d'), r = R(1865);
    b.fillStyle = '#2a2318'; b.fillRect(0, 0, W, H);
    const pap = textura(270, 480, 7, 5, 31, v => mezcla([30, 25, 17], [92, 78, 54], v)); b.globalAlpha = 0.9; b.drawImage(pap, 0, 0, W, H); b.globalAlpha = 1;
    b.strokeStyle = 'rgba(14,11,7,0.55)'; b.lineWidth = 1.4;
    for (let y = 0; y < 1250; y += 7) { b.globalAlpha = 0.25 + 0.6 * (1 - y / 1250); b.beginPath(); for (let x = 0; x <= W; x += 30) b.lineTo(x, y + Math.sin(x * 0.01 + y) * 1.2); b.stroke() }
    b.globalAlpha = 1;
    // luna con sombreado cruzado
    b.save(); b.beginPath(); b.arc(760, 420, 200, 0, 7); b.clip(); b.fillStyle = '#c9b993'; b.fillRect(560, 220, 400, 400);
    b.strokeStyle = 'rgba(40,30,18,0.5)'; for (let i = -400; i < 400; i += 9) { b.beginPath(); b.moveTo(560 + i, 220); b.lineTo(960 + i, 620); b.stroke() } for (let i = 0; i < 9; i++) { b.beginPath(); b.arc(680 + r() * 180, 340 + r() * 170, 10 + r() * 30, 0, 7); b.stroke() } b.restore();
    // terreno
    b.fillStyle = '#1a150e'; b.beginPath(); b.moveTo(0, 1300); for (let x = 0; x <= W; x += 40) b.lineTo(x, 1290 + Math.sin(x * 0.02) * 20); b.lineTo(W, H); b.lineTo(0, H); b.fill();
    b.strokeStyle = 'rgba(160,138,98,0.25)'; for (let y = 1320; y < H; y += 9) { b.beginPath(); b.moveTo(0, y); b.lineTo(W, y + Math.sin(y) * 4); b.stroke() }
    // cañón: tubo inclinado con sombreado de grabado
    b.save(); b.translate(380, 1420); b.rotate(-0.42); b.fillStyle = '#16120c'; b.fillRect(-95, -900, 190, 920);
    b.strokeStyle = 'rgba(190,168,120,0.55)'; b.lineWidth = 1.6; for (let x = -80; x < 80; x += 7) { b.globalAlpha = Math.max(0, 0.9 - (x + 80) / 180); b.beginPath(); b.moveTo(x, -900); b.lineTo(x, 20); b.stroke() } b.globalAlpha = 1;
    b.fillStyle = '#0b0906'; for (const y of [-700, -460, -220]) b.fillRect(-105, y, 210, 30); b.beginPath(); b.ellipse(0, -900, 98, 30, 0, 0, 7); b.fill(); b.restore();
    // multitud en silueta
    b.fillStyle = '#0d0b07'; for (let i = 0; i < 70; i++) { const x = 520 + r() * 560, y = 1330 + r() * 120, s = 0.6 + r() * 0.6; b.beginPath(); b.arc(x, y - 30 * s, 8 * s, 0, 7); b.fill(); b.fillRect(x - 8 * s, y - 22 * s, 16 * s, 40 * s); if (r() < 0.4) b.fillRect(x - 10 * s, y - 44 * s, 20 * s, 8 * s) }
    const mx = 380 + Math.sin(0.42) * 900, my = 1420 - Math.cos(0.42) * 900;
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.drawImage(base, 0, 0);
      // humo punteado
      for (let i = 0; i < 26; i++) { const q = ((lt * 0.12 + i / 26) % 1); const x = mx + Math.sin(i * 1.7) * 180 * q + 40, y = my + 80 - q * 340; g.globalAlpha = 0.22 * (1 - q); halo(g, x, y, 90 + 160 * q, 'rgba(200,184,150,A)', 0.9) } g.globalAlpha = 1;
      // estela del proyectil hacia la Luna
      const k = (lt % 5) / 5; if (k < 0.8) { const px = mx + (760 - mx) * k, py = my + (420 - my) * k; g.globalCompositeOperation = 'screen'; halo(g, px, py, 60, 'rgba(255,230,180,A)', 0.8); g.strokeStyle = 'rgba(255,230,180,0.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(mx, my); g.lineTo(px, py); g.stroke(); g.globalCompositeOperation = 'source-over' }
      vineta(g, 0.92);
    } };
  });

  // ---------- cine_nebulosa: espacio profundo con nebulosa violeta y dorada, polvo y estrellas en tres profundidades ----------
  reg('cine_nebulosa', (o, g) => {
    const neb = textura(360, 640, 2.2, 6, 41, (v, x, y) => { const w = Math.max(0, v - 0.38) * 2.4; const c = mezcla([9, 9, 13], [56, 35, 66], Math.min(1, w)); const gold = Math.max(0, v - 0.66) * 3; return mezcla(c, [183, 154, 98], Math.min(0.8, gold)) });
    const neb2 = textura(270, 480, 4, 5, 43, v => { const a = Math.max(0, v - 0.5) * 2; return [120, 80, 140, Math.min(255, a * 120)] });
    const E1 = estrellas(5, 260), E2 = estrellas(6, 90), E3 = estrellas(7, 25);
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#09090D'; g.fillRect(0, 0, W, H);
      g.save(); g.translate(W / 2, H / 2); g.rotate(t * 0.004); g.scale(1.25 + 0.01 * lt, 1.25 + 0.01 * lt); g.drawImage(neb, -W / 2, -H / 2, W, H); g.restore();
      g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.7; g.drawImage(neb2, -t * 6 % 60 - 30, 0, W + 60, H); g.globalAlpha = 1;
      halo(g, 600, 820, 420, 'rgba(183,154,98,A)', 0.18);
      pintaEstrellas(g, E1, t, 0.55, -t * 2); pintaEstrellas(g, E2, t, 0.85, -t * 5);
      for (const s of E3) { g.globalAlpha = 0.6 + 0.4 * Math.sin(t * s.v + s.f); halo(g, (s.x - t * 9 + W) % W, s.y, 18 + s.r * 6, 'rgba(229,222,208,A)', 0.6) } g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over'; vineta(g, 0.8);
    } };
  });

  // ---------- cine_cohete: lanzamiento nocturno de un cohete genérico (sin logos) junto a su torre, con llama, nubes de humo y resplandor ----------
  reg('cine_cohete', (o, g) => {
    const humo = textura(270, 240, 4, 5, 51, v => { const a = Math.max(0, v - 0.35) * 1.8; return [210, 196, 176, Math.min(255, a * 255)] });
    const E = estrellas(9, 120, 900);
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over';
      const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#07070c'); sk.addColorStop(0.6, '#1a1422'); sk.addColorStop(1, '#5a3a22'); g.fillStyle = sk; g.fillRect(0, 0, W, H);
      pintaEstrellas(g, E, t, 0.5);
      const sube = Math.max(0, lt - 0.6); const y0 = 1500 - 22 * sube * sube;
      // resplandor del motor
      g.globalCompositeOperation = 'screen'; halo(g, 540, y0 + 120, 900, 'rgba(255,150,60,A)', 0.45); g.globalCompositeOperation = 'source-over';
      // torre de lanzamiento (celosía)
      g.strokeStyle = '#0d0b10'; g.lineWidth = 10; g.strokeRect(250, 520, 120, 1100); g.lineWidth = 4; for (let y = 520; y < 1620; y += 60) { g.beginPath(); g.moveTo(250, y); g.lineTo(370, y + 60); g.moveTo(370, y); g.lineTo(250, y + 60); g.stroke() }
      g.fillStyle = '#0d0b10'; g.fillRect(370, 760, 120, 14); g.fillRect(370, 1000, 120, 14);
      // cohete
      g.save(); g.translate(540, y0);
      const cg = g.createLinearGradient(-60, 0, 60, 0); cg.addColorStop(0, '#2a2620'); cg.addColorStop(0.35, '#d8cfbd'); cg.addColorStop(0.6, '#9d9486'); cg.addColorStop(1, '#1a1814'); g.fillStyle = cg;
      g.beginPath(); g.moveTo(-58, 0); g.lineTo(-58, -820); g.lineTo(-38, -900); g.lineTo(-24, -1000); g.lineTo(0, -1060); g.lineTo(24, -1000); g.lineTo(38, -900); g.lineTo(58, -820); g.lineTo(58, 0); g.closePath(); g.fill();
      g.fillStyle = 'rgba(10,10,12,0.8)'; for (const y of [-260, -520, -760]) g.fillRect(-58, y, 116, 18); g.fillRect(-58, -120, 116, 40);
      g.fillStyle = '#1a1814'; [[-58, 0, -100, 40], [58, 0, 100, 40]].forEach(([a, b2, c, d]) => { g.beginPath(); g.moveTo(a, -120); g.lineTo(c, d); g.lineTo(a, b2); g.fill() });
      // llama
      const fl = 1 + 0.08 * Math.sin(t * 40) + 0.05 * Math.sin(t * 23);
      const fg = g.createLinearGradient(0, 0, 0, 380 * fl); fg.addColorStop(0, '#fff8e0'); fg.addColorStop(0.3, '#ffc060'); fg.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = fg;
      g.beginPath(); g.moveTo(-50, 10); g.quadraticCurveTo(-70, 200 * fl, 0, 380 * fl); g.quadraticCurveTo(70, 200 * fl, 50, 10); g.fill(); g.restore();
      // nubes de humo que crecen desde la base
      for (let i = 0; i < 14; i++) { const q = Math.min(1, (lt * 0.25 + i / 14) % 1.2); const side = i % 2 ? 1 : -1, x = 540 + side * (60 + q * 520 * (0.6 + hh(i, 1, 2))), y = 1620 - q * 120 * hh(i, 2, 2), s = 260 + q * 520;
        g.globalAlpha = 0.85 * (1 - q * 0.6); g.drawImage(humo, x - s / 2, y - s * 0.45, s, s * 0.9) } g.globalAlpha = 1;
      g.globalCompositeOperation = 'screen'; halo(g, 540, 1640, 600, 'rgba(255,170,90,A)', 0.25); g.globalCompositeOperation = 'source-over';
      vineta(g, 0.75);
    } };
  });

  // ---------- cine_luna: la Luna de cerca, con cráteres, terminador y estrellas; se desplaza lentamente ----------
  reg('cine_luna', (o, g) => {
    const S = 900, tex = cv(S, S), x = tex.getContext('2d'), n = fbm(225, 225, 5, 6, 61), d = x.createImageData(225, 225), rr = R(61);
    const cr = Array.from({ length: 60 }, () => ({ x: rr() * 225, y: rr() * 225, r: 2 + rr() * rr() * 26 }));
    for (let j = 0; j < 225; j++) for (let i = 0; i < 225; i++) { let v = 0.45 + n[j * 225 + i] * 0.5; for (const c of cr) { const dd = Math.hypot(i - c.x, j - c.y) / c.r; if (dd < 1) v -= 0.18 * (1 - dd); else if (dd < 1.25) v += 0.1 * (1.25 - dd) * 4 } const k = Math.max(0, Math.min(1, v)); const p = (j * 225 + i) * 4; d.data[p] = 120 + k * 120; d.data[p + 1] = 116 + k * 114; d.data[p + 2] = 108 + k * 104; d.data[p + 3] = 255 }
    const tmp = cv(225, 225); tmp.getContext('2d').putImageData(d, 0, 0); x.imageSmoothingEnabled = true; x.drawImage(tmp, 0, 0, S, S);
    const E = estrellas(13, 220);
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#07070a'; g.fillRect(0, 0, W, H); pintaEstrellas(g, E, t, 0.6, -t * 1.5);
      const cx = 700 - lt * 6, cy = 1250, Rr = 760;
      g.save(); g.beginPath(); g.arc(cx, cy, Rr, 0, 7); g.clip(); g.drawImage(tex, cx - Rr, cy - Rr, Rr * 2, Rr * 2);
      const sh = g.createLinearGradient(cx - Rr, 0, cx + Rr, 0); sh.addColorStop(0, 'rgba(5,5,8,0.97)'); sh.addColorStop(0.42, 'rgba(5,5,8,0.75)'); sh.addColorStop(0.62, 'rgba(5,5,8,0)'); g.fillStyle = sh; g.fillRect(cx - Rr, cy - Rr, Rr * 2, Rr * 2);
      const limb = g.createRadialGradient(cx, cy, Rr * 0.6, cx, cy, Rr); limb.addColorStop(0, 'rgba(0,0,0,0)'); limb.addColorStop(1, 'rgba(0,0,0,0.55)'); g.fillStyle = limb; g.fillRect(cx - Rr, cy - Rr, Rr * 2, Rr * 2); g.restore();
      g.globalCompositeOperation = 'screen'; halo(g, cx + Rr * 0.6, cy - Rr * 0.6, 500, 'rgba(229,222,208,A)', 0.08); g.globalCompositeOperation = 'source-over'; vineta(g, 0.7);
    } };
  });

  // ---------- cine_oceano: océano de noche con luna entre nubes, reflejo y olas; arg "capsula" = una cápsula baja con tres paracaídas ----------
  reg('cine_oceano', (o, g) => {
    const cap = /capsula/.test(o.arg || '');
    const nubes = textura(270, 240, 3, 5, 71, v => { const a = Math.max(0, v - 0.45) * 2; return [40, 36, 50, Math.min(255, a * 255)] });
    const E = estrellas(17, 80, 800);
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over';
      const sk = g.createLinearGradient(0, 0, 0, 1150); sk.addColorStop(0, '#08080d'); sk.addColorStop(1, '#262033'); g.fillStyle = sk; g.fillRect(0, 0, W, 1150);
      pintaEstrellas(g, E, t, 0.5); halo(g, 640, 420, 380, 'rgba(229,222,208,A)', 0.3); g.fillStyle = '#e6dfcc'; g.beginPath(); g.arc(640, 420, 70, 0, 7); g.fill();
      g.globalAlpha = 0.9; const off = (t * 10) % W; g.drawImage(nubes, -off, 200, W, 600); g.drawImage(nubes, W - off, 200, W, 600); g.globalAlpha = 1;
      // mar
      const sea = g.createLinearGradient(0, 1150, 0, H); sea.addColorStop(0, '#16131f'); sea.addColorStop(1, '#07070a'); g.fillStyle = sea; g.fillRect(0, 1150, W, H - 1150);
      for (let y = 1160; y < H; y += 8 + (y - 1150) * 0.03) { const k = (y - 1150) / 770; g.strokeStyle = `rgba(150,140,170,${0.06 + 0.1 * (1 - k)})`; g.lineWidth = 1 + k * 3; g.beginPath(); for (let xx = 0; xx <= W; xx += 20) g.lineTo(xx, y + Math.sin(xx * 0.012 * (1 + k) + t * (1 + k) + y) * (2 + k * 10)); g.stroke() }
      // reflejo de la luna (destellos)
      g.globalCompositeOperation = 'screen'; for (let i = 0; i < 160; i++) { const y = 1160 + hh(i, 1, 5) * 760, k = (y - 1150) / 770, xx = 640 + (hh(i, 2, 5) - 0.5) * (80 + k * 520); g.globalAlpha = Math.max(0, Math.sin(t * (2 + hh(i, 3, 5) * 4) + i)) * 0.7; g.fillStyle = '#efe8d6'; g.fillRect(xx, y, 6 + k * 30, 2 + k * 3) } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      if (cap) { const y = 1190 + Math.min(1, lt / 6) * 170; g.save(); g.translate(560, y);
        [[-150, -260], [0, -300], [150, -260]].forEach(([dx, dy]) => { g.strokeStyle = 'rgba(229,222,208,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(dx - 80, dy + 40); g.moveTo(0, 0); g.lineTo(dx + 80, dy + 40); g.stroke(); const pg = g.createLinearGradient(0, dy - 80, 0, dy + 40); pg.addColorStop(0, '#d9cfbd'); pg.addColorStop(1, '#6a5f55'); g.fillStyle = pg; g.beginPath(); g.ellipse(dx, dy + 30, 95, 70, 0, Math.PI, 0); g.fill() });
        const cg = g.createLinearGradient(-40, 0, 40, 0); cg.addColorStop(0, '#1a1814'); cg.addColorStop(0.5, '#9d9486'); cg.addColorStop(1, '#1a1814'); g.fillStyle = cg; g.beginPath(); g.moveTo(-50, 70); g.lineTo(-18, 0); g.lineTo(18, 0); g.lineTo(50, 70); g.closePath(); g.fill(); g.restore() }
      niebla(g, t, 1000, 380, 0.25, 16); vineta(g, 0.8);
    } };
  });

  // ---------- cine_transmision: habitación oscura con un televisor antiguo encendido (imagen granulada de la Tierra), líneas de barrido y estática ----------
  reg('cine_transmision', (o, g) => {
    const est = [0, 1, 2, 3].map(k => textura(120, 90, 30, 1, 90 + k, v => [v * 255, v * 255, v * 255]));
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#060608'; g.fillRect(0, 0, W, H);
      const fl = 0.85 + 0.15 * Math.sin(t * 50) * Math.sin(t * 13);
      g.globalCompositeOperation = 'screen'; halo(g, 540, 1300, 900, 'rgba(170,190,220,A)', 0.22 * fl); g.globalCompositeOperation = 'source-over';
      // mueble y televisor
      g.fillStyle = '#17120e'; g.fillRect(170, 1600, 740, 320); g.fillStyle = '#2a2018'; g.beginPath(); g.roundRect(230, 1040, 620, 540, 40); g.fill();
      g.fillStyle = '#0b0b0d'; g.beginPath(); g.roundRect(270, 1080, 440, 400, 60); g.fill();
      g.save(); g.beginPath(); g.roundRect(285, 1095, 410, 370, 54); g.clip();
      g.fillStyle = '#1b1d24'; g.fillRect(285, 1095, 410, 370);
      const ex = 490, ey = 1280; const eg = g.createRadialGradient(ex - 30, ey - 30, 10, ex, ey, 120); eg.addColorStop(0, '#d8dde6'); eg.addColorStop(1, '#3a404c'); g.fillStyle = eg; g.beginPath(); g.arc(ex, ey, 110, 0, 7); g.fill();
      g.fillStyle = 'rgba(20,22,28,0.5)'; g.beginPath(); g.arc(ex + 40, ey, 110, -1.2, 1.2); g.fill();
      g.globalAlpha = 0.35; g.drawImage(est[Math.floor(t * 20) % 4], 285, 1095, 410, 370); g.globalAlpha = 1;
      g.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = 1095; y < 1465; y += 5) g.fillRect(285, y, 410, 2);
      const sb = ((t * 120) % 470) + 1095; g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(285, sb, 410, 30);
      g.restore();
      g.fillStyle = '#b79a62'; g.beginPath(); g.arc(780, 1180, 22, 0, 7); g.arc(780, 1260, 22, 0, 7); g.fill();
      for (let i = 0; i < 8; i++) { g.fillStyle = '#0d0a08'; g.fillRect(740, 1320 + i * 22, 80, 10) }
      vineta(g, 0.92);
    } };
  });

  // ---------- cine_abismo: mar negro en tormenta, niebla y una silueta colosal que se insinúa entre la bruma, con relámpagos (horror cósmico; diseño propio) ----------
  reg('cine_abismo', (o, g) => {
    const nubes = textura(270, 300, 3, 6, 81, v => { const a = Math.max(0, v - 0.3) * 1.6; return mezcla([9, 9, 13], [56, 35, 66], Math.min(1, a)) });
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.drawImage(nubes, 0, 0, W, 1300);
      // relámpago
      const rl = (t % 6.3) < 0.18 ? 1 - ((t % 6.3) / 0.18) : ((t % 6.3) > 0.28 && (t % 6.3) < 0.36 ? 0.6 : 0);
      if (rl > 0) { g.globalCompositeOperation = 'screen'; g.globalAlpha = rl * 0.6; g.drawImage(nubes, 0, 0, W, 1300); g.globalAlpha = 1; halo(g, 760, 300, 700, 'rgba(200,190,230,A)', 0.35 * rl); g.globalCompositeOperation = 'source-over' }
      // silueta colosal (cabeza abovedada con tentáculos) entre la bruma
      const sube = Math.min(1, lt / 5); g.save(); g.translate(540, 1240 - 120 * sube); g.globalAlpha = 0.85;
      g.fillStyle = '#060509'; g.beginPath(); g.moveTo(-300, 140); g.bezierCurveTo(-320, -220, -180, -470, 0, -480); g.bezierCurveTo(180, -470, 320, -220, 300, 140); g.closePath(); g.fill();
      for (let i = 0; i < 7; i++) { const x = -240 + i * 80, a = Math.sin(t * 0.8 + i) * 40; g.beginPath(); g.moveTo(x - 26, 60); g.bezierCurveTo(x - 30 + a, 200, x + a * 1.5, 320, x + a * 2, 420); g.bezierCurveTo(x + 20 + a, 300, x + 30, 200, x + 26, 60); g.fill() }
      const ojo = 0.5 + 0.5 * Math.sin(t * 0.7); g.globalAlpha = 0.5 + 0.4 * ojo; g.globalCompositeOperation = 'screen'; halo(g, -90, -250, 60, 'rgba(183,154,98,A)', 0.9); halo(g, 90, -250, 60, 'rgba(183,154,98,A)', 0.9);
      g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      niebla(g, t, 900, 700, 0.55, 12);
      // mar negro con crestas
      const sea = g.createLinearGradient(0, 1300, 0, H); sea.addColorStop(0, '#0c0b12'); sea.addColorStop(1, '#030305'); g.fillStyle = sea; g.fillRect(0, 1300, W, H - 1300);
      for (let y = 1310; y < H; y += 10 + (y - 1300) * 0.04) { const k = (y - 1300) / 620; g.strokeStyle = `rgba(110,100,130,${0.08 + 0.12 * (1 - k) + rl * 0.2})`; g.lineWidth = 1 + k * 3; g.beginPath(); for (let xx = 0; xx <= W; xx += 20) g.lineTo(xx, y + Math.sin(xx * 0.01 * (1 + k) + t * 1.6 * (1 + k) + y) * (4 + k * 16)); g.stroke() }
      niebla(g, t * 1.4, 1250, 400, 0.4, 20); vineta(g, 0.9);
    } };
  });
  // ---------- cine_cosmos: campo profundo de galaxias con parallax en tres planos, una galaxia espiral que gira y bruma violeta; la cámara avanza hacia la inmensidad ----------
  reg('cine_cosmos', (o, g) => {
    const neb = textura(270, 480, 2.5, 6, 101, v => { const a = Math.max(0, v - 0.45) * 2.2; return mezcla([9, 9, 13], [56, 35, 66], Math.min(1, a)) });
    const r = R(2024), gal = Array.from({ length: 70 }, () => ({ x: r() * W, y: r() * H, z: 0.3 + r() * 1.7, a: r() * Math.PI, e: 0.3 + r() * 0.7, s: 4 + r() * 14, c: r() < 0.25 ? [183, 154, 98] : [229, 222, 208] }));
    const E = estrellas(31, 320);
    const espiral = cv(700, 700), e = espiral.getContext('2d'), rr = R(9);
    for (let i = 0; i < 9000; i++) { const brazo = i % 2, t2 = rr() * 4.2, ang = t2 * 2.4 + brazo * Math.PI + (rr() - 0.5) * 0.5, rad = 18 + t2 * 75 + (rr() - 0.5) * 30; e.globalAlpha = 0.15 + rr() * 0.5 * (1 - t2 / 4.2); e.fillStyle = rr() < 0.15 ? '#B79A62' : '#E5DED0'; e.fillRect(350 + Math.cos(ang) * rad, 350 + Math.sin(ang) * rad * 0.55, 1.6, 1.6) }
    const gcore = e.createRadialGradient(350, 350, 0, 350, 350, 90); gcore.addColorStop(0, 'rgba(255,240,210,0.9)'); gcore.addColorStop(1, 'rgba(255,240,210,0)'); e.globalAlpha = 1; e.fillStyle = gcore; e.fillRect(0, 0, 700, 700);
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#09090D'; g.fillRect(0, 0, W, H);
      const zz = 1 + lt * 0.035; g.save(); g.translate(W / 2, H / 2); g.scale(1.2 * zz, 1.2 * zz); g.drawImage(neb, -W / 2, -H / 2, W, H); g.restore();
      g.globalCompositeOperation = 'screen';
      pintaEstrellas(g, E, t, 0.6);
      for (const q of gal) { const k = 1 + lt * 0.05 * q.z, x = W / 2 + (q.x - W / 2) * k, y = H / 2 + (q.y - H / 2) * k; if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue; g.save(); g.translate(x, y); g.rotate(q.a); g.scale(1, q.e); halo(g, 0, 0, q.s * q.z * k * 1.3, `rgba(${q.c},A)`, 0.8); g.restore() }
      g.save(); g.translate(W / 2, 1230); g.rotate(-0.35 + t * 0.01); const sc = 1.35 + lt * 0.035; g.scale(sc, sc); g.globalAlpha = 1; g.drawImage(espiral, -350, -350); g.drawImage(espiral, -350, -350); g.restore(); halo(g, W / 2, 1230, 520, 'rgba(183,154,98,A)', 0.16);
      g.globalCompositeOperation = 'source-over'; vineta(g, 0.85);
    } };
  });

  // ---------- cine_capsula: la cápsula-proyectil victoriana (latón, remaches, ventanillas encendidas) atravesando el espacio, con la Tierra detrás y estrellas en estela ----------
  reg('cine_capsula', (o, g) => {
    const E = estrellas(41, 260); const metal = textura(120, 240, 8, 4, 111, v => mezcla([70, 52, 30], [196, 160, 98], v));
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#07070a'; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#E5DED0'; for (const s2 of E) { const L = 3 + s2.r * 7; g.globalAlpha = 0.2 + 0.35 * s2.r / 3; g.lineWidth = s2.r * 0.9; const x = (s2.x - t * 40 * s2.r + W * 3) % W, y = (s2.y + t * 70 * s2.r) % H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L * 0.6, y - L); g.stroke() } g.globalAlpha = 1;
      // la Tierra, lejos, abajo a la izquierda
      const ex = 200, ey = 1700 + lt * 8; const eg = g.createRadialGradient(ex + 60, ey - 60, 20, ex, ey, 260); eg.addColorStop(0, '#9fb3c4'); eg.addColorStop(0.6, '#3b4a5c'); eg.addColorStop(1, '#0b0e14'); g.fillStyle = eg; g.beginPath(); g.arc(ex, ey, 260, 0, 7); g.fill();
      g.globalCompositeOperation = 'screen'; halo(g, ex, ey, 330, 'rgba(160,190,220,A)', 0.18); g.globalCompositeOperation = 'source-over';
      // cápsula
      const cx = 700 + Math.sin(lt * 0.4) * 20 - lt * 8, cy = 1380 - lt * 10; g.save(); g.translate(cx, cy); g.scale(0.85, 0.85); g.rotate(-0.55 + Math.sin(t * 0.3) * 0.03);
      const body = new Path2D('M-120,260 L-120,-140 Q-120,-330 0,-420 Q120,-330 120,-140 L120,260 Z');
      g.save(); g.clip(body); g.drawImage(metal, -120, -420, 240, 680); const sh = g.createLinearGradient(-120, 0, 120, 0); sh.addColorStop(0, 'rgba(0,0,0,0.8)'); sh.addColorStop(0.45, 'rgba(255,230,180,0.15)'); sh.addColorStop(1, 'rgba(0,0,0,0.85)'); g.fillStyle = sh; g.fillRect(-120, -420, 240, 680); g.restore();
      g.strokeStyle = '#2a1d10'; g.lineWidth = 4; g.stroke(body); for (const y of [-160, 40, 220]) { g.fillStyle = '#3a2814'; g.fillRect(-122, y, 244, 12); for (let x = -105; x <= 105; x += 21) { g.fillStyle = '#d8b878'; g.beginPath(); g.arc(x, y + 6, 2.6, 0, 7); g.fill() } }
      for (const [wx, wy] of [[0, -60], [0, 130]]) { g.fillStyle = '#2a1d10'; g.beginPath(); g.arc(wx, wy, 34, 0, 7); g.fill(); const wg = g.createRadialGradient(wx, wy, 2, wx, wy, 28); wg.addColorStop(0, '#fff1c8'); wg.addColorStop(1, '#c2803a'); g.fillStyle = wg; g.beginPath(); g.arc(wx, wy, 26, 0, 7); g.fill() }
      g.globalCompositeOperation = 'screen'; halo(g, 0, -60, 120, 'rgba(255,190,110,A)', 0.35); halo(g, 0, 130, 120, 'rgba(255,190,110,A)', 0.35); g.restore(); g.globalCompositeOperation = 'source-over';
      vineta(g, 0.8);
    } };
  });

  // ---------- cine_tierra: la Tierra saliendo sobre el horizonte de la Luna (recreación original), en silencio y a oscuras ----------
  reg('cine_tierra', (o, g) => {
    const suelo = textura(270, 160, 10, 6, 121, v => mezcla([28, 27, 30], [132, 128, 122], v * v));
    const nubes = textura(200, 200, 5, 5, 123, v => { const a = Math.max(0, v - 0.5) * 2.5; return [235, 235, 240, Math.min(255, a * 255)] });
    const E = estrellas(51, 200, 1300);
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#050508'; g.fillRect(0, 0, W, H); pintaEstrellas(g, E, t, 0.5);
      const ey = 1230 - lt * 9, ex = 640, Rr = 200;
      g.save(); g.beginPath(); g.arc(ex, ey, Rr, 0, 7); g.clip();
      const oc = g.createRadialGradient(ex - 60, ey - 60, 10, ex, ey, Rr); oc.addColorStop(0, '#6f8aa3'); oc.addColorStop(1, '#1d2a3a'); g.fillStyle = oc; g.fillRect(ex - Rr, ey - Rr, Rr * 2, Rr * 2);
      g.globalAlpha = 0.85; g.drawImage(nubes, ex - Rr - (t * 4 % 40), ey - Rr, Rr * 2 + 40, Rr * 2); g.globalAlpha = 1;
      const sh = g.createLinearGradient(ex - Rr, 0, ex + Rr, 0); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.55, 'rgba(0,0,0,0.15)'); sh.addColorStop(0.75, 'rgba(0,0,0,0.92)'); g.fillStyle = sh; g.fillRect(ex - Rr, ey - Rr, Rr * 2, Rr * 2); g.restore();
      g.globalCompositeOperation = 'screen'; halo(g, ex - 40, ey, 300, 'rgba(150,180,215,A)', 0.16); g.globalCompositeOperation = 'source-over';
      // horizonte lunar
      g.save(); g.beginPath(); g.moveTo(0, 1180); for (let x = 0; x <= W; x += 30) g.lineTo(x, 1180 + Math.sin(x * 0.006) * 40 + Math.sin(x * 0.03) * 8); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.clip();
      g.drawImage(suelo, 0, 1120, W, 800); const lg = g.createLinearGradient(0, 1150, 0, H); lg.addColorStop(0, 'rgba(0,0,0,0.1)'); lg.addColorStop(1, 'rgba(0,0,0,0.85)'); g.fillStyle = lg; g.fillRect(0, 1120, W, 800); g.restore();
      vineta(g, 0.8);
    } };
  });

  // ---------- cine_portal: geometría sagrada dorada (triángulo, círculos en razón áurea y espiral) que gira lentamente sobre una nebulosa; firma de cierre ----------
  reg('cine_portal', (o, g) => {
    const neb = textura(270, 480, 2.4, 6, 131, v => { const a = Math.max(0, v - 0.42) * 2.4; return mezcla([9, 9, 13], [56, 35, 66], Math.min(1, a)) });
    const E = estrellas(61, 240); const PHI = 1.618;
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#09090D'; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H / 2); g.rotate(t * 0.006); g.scale(1.3, 1.3); g.drawImage(neb, -W / 2, -H / 2, W, H); g.restore();
      g.globalCompositeOperation = 'screen'; pintaEstrellas(g, E, t, 0.55);
      const cx = W / 2, cy = 820, ap = Math.min(1, lt / 2.5); g.save(); g.translate(cx, cy); g.rotate(t * 0.04); g.strokeStyle = 'rgba(183,154,98,0.75)';
      for (let k = 0; k < 5; k++) { g.globalAlpha = ap * (0.55 - k * 0.08); g.lineWidth = 2.2; g.beginPath(); g.arc(0, 0, 330 / Math.pow(PHI, k), 0, 7); g.stroke() }
      g.globalAlpha = ap * 0.8; g.lineWidth = 3; g.beginPath(); for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / 3; g.lineTo(Math.cos(a) * 330, Math.sin(a) * 330) } g.closePath(); g.stroke();
      g.globalAlpha = ap * 0.45; g.lineWidth = 1.6; g.beginPath(); let a = 0, rr2 = 4; g.moveTo(0, 0); for (let i = 0; i < 260; i++) { a += 0.06; rr2 *= 1.0185; g.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2) } g.stroke(); g.restore();
      halo(g, cx, cy, 260, 'rgba(183,154,98,A)', 0.14 * ap); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; vineta(g, 0.85);
    } };
  });

  // ---------- cine_montana: monte en tormenta de noche (p. ej. el Hermón del Libro de Enoc) con luces que descienden del cielo hacia la cumbre y relámpagos ----------
  reg('cine_montana', (o, g) => {
    const nubes = textura(270, 300, 3, 6, 141, v => { const a = Math.max(0, v - 0.32) * 1.7; return mezcla([9, 9, 13], [56, 35, 66], Math.min(1, a)) });
    const roca = textura(270, 300, 9, 6, 143, v => mezcla([12, 11, 15], [52, 48, 58], v * v));
    const r = R(200), luces = Array.from({ length: 34 }, () => ({ x: 200 + r() * 680, v: 0.6 + r() * 0.8, f: r(), s: 2 + r() * 3 }));
    const cresta = []; for (let x = -20; x <= W + 20; x += 20) { const d = Math.abs(x - 560) / 560; cresta.push([x, 760 + d * d * 520 + (hh(x, 1, 3) - 0.5) * 60]) }
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.drawImage(nubes, -((t * 6) % 40), 0, W + 40, 1300);
      const rl = (t % 5.7) < 0.15 ? 1 - (t % 5.7) / 0.15 : ((t % 5.7) > 0.24 && (t % 5.7) < 0.31 ? 0.5 : 0);
      if (rl) { g.globalCompositeOperation = 'screen'; halo(g, 700, 380, 800, 'rgba(210,200,240,A)', 0.4 * rl); g.globalCompositeOperation = 'source-over' }
      g.globalCompositeOperation = 'screen'; for (const L of luces) { const q = ((lt * 0.12 * L.v + L.f) % 1); const x = L.x + (560 - L.x) * q * 0.85, y = -40 + q * 760; g.strokeStyle = `rgba(229,222,208,${0.5 * (1 - q * 0.5)})`; g.lineWidth = L.s * 0.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - (560 - L.x) * 0.05, y - 70); g.stroke(); halo(g, x, y, 14 + L.s * 4, 'rgba(229,222,208,A)', 0.8) } g.globalCompositeOperation = 'source-over';
      halo(g, 560, 760, 260, 'rgba(183,154,98,A)', 0.12 + 0.05 * Math.sin(t * 2));
      g.save(); g.beginPath(); g.moveTo(-20, H); cresta.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W + 20, H); g.closePath(); g.clip(); g.drawImage(roca, 0, 700, W, 1220);
      const sh = g.createLinearGradient(0, 760, 0, H); sh.addColorStop(0, `rgba(0,0,0,${0.25 - rl * 0.2})`); sh.addColorStop(1, 'rgba(0,0,0,0.9)'); g.fillStyle = sh; g.fillRect(0, 700, W, 1220); g.restore();
      g.strokeStyle = `rgba(229,222,208,${0.25 + rl * 0.5})`; g.lineWidth = 2; g.beginPath(); cresta.slice(14, 44).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      niebla(g, t, 1150, 500, 0.4, 12); vineta(g, 0.85);
    } };
  });

  // ---------- cine_gigante: una silueta colosal camina entre la niebla al anochecer, con la cabeza en las nubes y antorchas diminutas de una aldea a sus pies (escala, no caricatura) ----------
  reg('cine_gigante', (o, g) => {
    const cielo = textura(270, 300, 3, 6, 151, v => mezcla([14, 12, 18], [70, 52, 58], Math.min(1, v * 1.1)));
    const r = R(151), antorchas = Array.from({ length: 22 }, () => ({ x: 80 + r() * 920, y: 1560 + r() * 120, f: r() * 6 }));
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.drawImage(cielo, 0, 0, W, 1500);
      halo(g, 760, 1180, 700, 'rgba(183,120,80,A)', 0.22);
      niebla(g, t * 0.6, 500, 700, 0.35, 8);
      // gigante: silueta orgánica, alta y encorvada, de brazos largos, con borde de luz; avanza muy despacio entre la niebla
      const gx = 520 + lt * 6, sw = Math.sin(t * 0.8); g.save(); g.translate(gx, 1640);
      const cuerpo = new Path2D('M-62,0 C-70,-200 -88,-420 -108,-620 C-150,-820 -172,-950 -152,-1060 C-122,-1112 -62,-1132 -30,-1142 L30,-1142 C62,-1132 122,-1112 152,-1060 C172,-950 150,-820 110,-620 C90,-420 72,-200 62,0 L22,0 C16,-200 6,-400 0,-560 C-6,-400 -16,-200 -22,0 Z');
      const bi = new Path2D(`M-140,-1050 C-200,-930 -222,-800 ${-214 + sw * 10},-620 C${-210 + sw * 12},-520 ${-200 + sw * 14},-460 ${-188 + sw * 16},-420 L${-160 + sw * 16},-430 C${-172 + sw * 12},-520 -178,-640 -176,-780 C-170,-900 -140,-990 -112,-1040 Z`);
      const bd = new Path2D(`M140,-1050 C200,-930 222,-800 ${214 - sw * 10},-620 C${210 - sw * 12},-520 ${200 - sw * 14},-460 ${188 - sw * 16},-420 L${160 - sw * 16},-430 C${172 - sw * 12},-520 178,-640 176,-780 C170,-900 140,-990 112,-1040 Z`);
      const cabeza = new Path2D('M-50,-1150 C-62,-1230 -40,-1300 8,-1302 C58,-1300 72,-1236 58,-1170 C48,-1140 -36,-1130 -50,-1150 Z');
      g.fillStyle = '#060509'; [cuerpo, bi, bd, cabeza].forEach(pth => g.fill(pth));
      g.strokeStyle = 'rgba(214,170,120,0.35)'; g.lineWidth = 4; g.shadowColor = 'rgba(214,150,90,0.6)'; g.shadowBlur = 18; [cabeza, bd].forEach(pth => g.stroke(pth)); g.shadowBlur = 0;
      const oj = 0.4 + 0.3 * Math.sin(t * 0.6); g.globalCompositeOperation = 'screen'; halo(g, -14, -1225, 16, 'rgba(183,154,98,A)', oj); halo(g, 24, -1225, 16, 'rgba(183,154,98,A)', oj); g.globalCompositeOperation = 'source-over'; g.restore();
      niebla(g, t * 0.8, 820, 600, 0.55, 10);
      // suelo y aldea
      const sg = g.createLinearGradient(0, 1480, 0, H); sg.addColorStop(0, '#0d0b10'); sg.addColorStop(1, '#030305'); g.fillStyle = sg; g.fillRect(0, 1480, W, H - 1480);
      g.globalCompositeOperation = 'screen'; for (const a of antorchas) { const k = 0.6 + 0.4 * Math.sin(t * 9 + a.f); halo(g, a.x, a.y, 26 * k, 'rgba(255,170,80,A)', 0.8); g.fillStyle = '#ffd79a'; g.fillRect(a.x - 1.5, a.y - 3, 3, 6) } g.globalCompositeOperation = 'source-over';
      niebla(g, t * 1.2, 1350, 400, 0.45, 18); vineta(g, 0.85);
    } };
  });

  // ---------- cine_cueva: cueva del desierto con un haz de luz que entra por la abertura, vasijas de barro y un rollo antiguo (p. ej. las cuevas de Qumrán) ----------
  reg('cine_cueva', (o, g) => {
    const roca = textura(270, 480, 7, 6, 161, v => mezcla([18, 14, 12], [92, 72, 54], v * v));
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.drawImage(roca, 0, 0, W, H);
      // abertura con cielo del desierto
      g.save(); g.beginPath(); g.ellipse(700, 520, 210, 260, -0.2, 0, 7); g.clip(); const sk = g.createLinearGradient(0, 260, 0, 780); sk.addColorStop(0, '#d9c39a'); sk.addColorStop(1, '#8a6a48'); g.fillStyle = sk; g.fillRect(480, 250, 440, 540); g.restore();
      // haz de luz con polvo
      g.globalCompositeOperation = 'screen'; const bm = g.createLinearGradient(700, 520, 420, 1500); bm.addColorStop(0, 'rgba(240,210,160,0.32)'); bm.addColorStop(1, 'rgba(240,210,160,0)'); g.fillStyle = bm; g.beginPath(); g.moveTo(560, 380); g.lineTo(860, 640); g.lineTo(640, 1650); g.lineTo(160, 1500); g.closePath(); g.fill();
      for (let i = 0; i < 50; i++) { const x = 300 + hh(i, 1, 6) * 500 + Math.sin(t * 0.3 + i) * 20, y = 600 + ((hh(i, 2, 6) * 1000 - t * 10) % 1000 + 1000) % 1000; g.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(t + i)); g.fillStyle = '#f2e3c4'; g.beginPath(); g.arc(x, y, 1.2 + hh(i, 3, 6) * 2, 0, 7); g.fill() } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      // suelo, vasijas y rollo
      const sg = g.createLinearGradient(0, 1400, 0, H); sg.addColorStop(0, '#2a2018'); sg.addColorStop(1, '#0a0806'); g.fillStyle = sg; g.fillRect(0, 1420, W, 500);
      [[300, 1500, 1], [430, 1520, 0.85], [720, 1490, 0.95]].forEach(([x, y, k]) => { const jg = g.createLinearGradient(x - 60 * k, 0, x + 60 * k, 0); jg.addColorStop(0, '#2a1d12'); jg.addColorStop(0.4, '#9c7a52'); jg.addColorStop(1, '#1e150d'); g.fillStyle = jg; g.beginPath(); g.moveTo(x - 50 * k, y); g.quadraticCurveTo(x - 75 * k, y - 160 * k, x - 45 * k, y - 230 * k); g.lineTo(x + 45 * k, y - 230 * k); g.quadraticCurveTo(x + 75 * k, y - 160 * k, x + 50 * k, y); g.closePath(); g.fill(); g.fillStyle = '#5a4430'; g.beginPath(); g.ellipse(x, y - 236 * k, 52 * k, 14 * k, 0, 0, 7); g.fill() });
      g.save(); g.translate(560, 1560); g.rotate(-0.08); g.fillStyle = '#c9b48c'; g.fillRect(-90, -18, 180, 36); g.fillStyle = '#8a7350'; g.beginPath(); g.ellipse(-90, 0, 14, 22, 0, 0, 7); g.ellipse(90, 0, 14, 22, 0, 0, 7); g.fill(); g.restore();
      const vg = g.createRadialGradient(560, 900, 300, 560, 900, 1200); vg.addColorStop(0, 'rgba(4,4,7,0)'); vg.addColorStop(1, 'rgba(4,4,7,0.92)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    } };
  });

  // ---------- COMPOSICIONES (2026-12-14): combinan escenarios de canvas en una sola pantalla, estilo reels de misterio ----------
  // "mosaico:A|B|C|D" → cuadrícula 2×2 (cada cuadro es un 9:16 completo a la mitad); "dividida:A|B|Etiqueta A|Etiqueta B" → mitad superior e inferior.
  const sub = spec => { const [n, ...a] = spec.split(':'); const c = cv(W, H), x = c.getContext('2d'); if (!REG[n]) throw new Error('escenario de canvas desconocido en composición: ' + n); return { c, s: REG[n]({ arg: a.join(':') }, x) } };
  function linea(g, x0, y0, x1, y1) { g.strokeStyle = '#050507'; g.lineWidth = 14; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = 'rgba(183,154,98,0.8)'; g.lineWidth = 3; g.stroke() }
  reg('mosaico', (o, g) => {
    const S = (o.arg || 'cine_cosmos|cine_luna|cine_nebulosa|cine_tierra').split('|').slice(0, 4).map(sub);
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#09090D'; g.fillRect(0, 0, W, H);
      S.forEach((q, i) => { q.s.draw(lt + i * 0.7, t + i * 3.1); const x = (i % 2) * W / 2, y = Math.floor(i / 2) * H / 2, z = 1.06 + 0.02 * Math.sin(t * 0.3 + i);
        g.save(); g.beginPath(); g.rect(x, y, W / 2, H / 2); g.clip(); g.translate(x + W / 4, y + H / 4); g.scale(z, z); g.drawImage(q.c, -W / 4, -H / 4, W / 2, H / 2); g.restore() });
      linea(g, W / 2, 0, W / 2, H); linea(g, 0, H / 2, W, H / 2);
      const d = g.createRadialGradient(W / 2, H * 0.45, 100, W / 2, H * 0.45, 700); d.addColorStop(0, 'rgba(4,4,7,0.55)'); d.addColorStop(1, 'rgba(4,4,7,0)'); g.fillStyle = d; g.fillRect(0, 0, W, H);
    } };
  });
  reg('dividida', (o, g) => {
    const p = (o.arg || 'cine_grabado|cine_cohete').split('|'); const A = sub(p[0]), B = sub(p[1]); const la = p[2] || '', lb = p[3] || '';
    const rot = (txt, y) => { if (!txt) return; g.font = '800 36px GTexto, Inter, sans-serif'; txt = txt.toUpperCase(); g.textAlign = 'left'; g.fillStyle = 'rgba(9,9,13,0.6)'; const w = g.measureText(txt).width; g.fillRect(52, y - 46, w + 40, 64); g.fillStyle = '#E5DED0'; g.fillText(txt, 72, y); g.fillStyle = '#B79A62'; g.fillRect(52, y - 46, 4, 64) };
    return { draw(lt, t) {
      A.s.draw(lt, t); B.s.draw(lt, t + 2);
      g.globalCompositeOperation = 'source-over'; g.drawImage(A.c, 0, 480, W, 960, 0, 0, W, 960); g.drawImage(B.c, 0, 480, W, 960, 0, 960, W, 960);
      linea(g, 0, 960, W, 960); rot(la, 330); rot(lb, 1260);
    } };
  });

})();
