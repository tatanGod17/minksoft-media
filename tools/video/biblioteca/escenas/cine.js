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


  // =====================================================================================================================
  // FAROS Y MAR (2026-12-15, expediente 003 «El faro de las islas Flannan»): desapariciones, naufragios, océano
  // =====================================================================================================================
  const CIELO_T = () => textura(270, 300, 2.6, 6, 301, v => { const a = Math.max(0, v - 0.3) * 1.75; return mezcla([8, 8, 13], [66, 56, 84], Math.min(1, a * a * 1.3)) });
  const ROCA_T = () => textura(270, 300, 8, 6, 303, (v, x) => { const k = v * v * (0.75 + 0.25 * Math.sin(x * 0.5 + v * 12)); return mezcla([9, 9, 13], [92, 86, 98], k) });
  // mar de noche: oleaje por capas con crestas; y0 = horizonte, amp = fuerza
  function mar(g, t, y0, amp = 1, luz = 'rgba(176,170,200,A)', n = 11, sinFondo) {
    for (let k = 0; k < n; k++) {
      const q = k / (n - 1), y = y0 + Math.pow(q, 1.7) * (H - y0) * 0.92, A = (3 + q * 46) * amp, f = 0.016 - q * 0.0115, v = 0.9 + q * 0.5;
      const Y = x => y + Math.sin(x * f + t * v + k * 1.9) * A * 0.6 + Math.sin(x * f * 2.3 - t * v * 0.8 + k * 4.1) * A * 0.28 + Math.abs(Math.sin(x * f * 0.7 + t * 0.5 + k)) * -A * 0.45;
      const gr = g.createLinearGradient(0, y - A, 0, y + 60 + q * 200); const b = 1 - q * 0.45;
      gr.addColorStop(0, `rgb(${46 * b | 0},${42 * b | 0},${62 * b | 0})`); gr.addColorStop(0.35, `rgb(${20 * b | 0},${18 * b | 0},${30 * b | 0})`); gr.addColorStop(1, '#07070b');
      g.fillStyle = gr; g.beginPath(); g.moveTo(-10, H + 10); for (let x = -10; x <= W + 20; x += 18) g.lineTo(x, Y(x)); g.lineTo(W + 10, H + 10); g.closePath(); g.fill();
      g.strokeStyle = luz.replace('A', (0.10 + 0.16 * q).toFixed(3)); g.lineWidth = 1 + q * 2.4; g.beginPath(); for (let x = -10; x <= W + 20; x += 18) g.lineTo(x, Y(x)); g.stroke();
      // espuma rota en las crestas
      g.fillStyle = '#d9d4e4'; for (let i = 0; i < 26; i++) { const x = ((hh(i, k, 8) * 1300 + t * (12 + q * 26)) % 1200) - 60, s = Math.sin(x * f + t * v + k * 1.9); if (s > -0.2) continue; g.globalAlpha = (-s - 0.2) * 0.34 * (0.4 + q * 0.6); g.beginPath(); g.ellipse(x, Y(x) + 2 + q * 5, 5 + q * 22, 1 + q * 2.6, 0, 0, 7); g.fill() } g.globalAlpha = 1;
    }
  }
  // bocanada suave (espuma, rocío): sprite de ruido con borde difuminado, sin discos duros
  const BOCANADAS = [0, 1, 2].map(k => textura(96, 96, 4, 5, 401 + k, (v, x, y) => { const d = Math.hypot(x - 48, y - 48) / 48, a = Math.max(0, 1 - d * d) * Math.max(0, v * 1.9 - 0.5 - d * 0.35); return [226, 222, 238, Math.min(255, a * 255)] }));
  function espuma(g, x, y, r, i = 0, giro = 0) { g.save(); g.translate(x, y); g.rotate(giro + i); g.drawImage(BOCANADAS[i % 3], -r, -r, r * 2, r * 2); g.restore() }
  // haz de luz con bordes difuminados (se calcula una sola vez): pts en el lienzo, de (x0,y0) a (x1,y1) se apaga
  function hazSuave(pts, x0, y0, x1, y1, col, a, des = 9) { const c = cv(W / 4, H / 4), x = c.getContext('2d'); x.filter = `blur(${des}px)`; x.scale(0.25, 0.25); const q = x.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); x.fillStyle = q; x.beginPath(); pts.forEach(p => x.lineTo(p[0], p[1])); x.closePath(); x.fill(); return c }
  function lluvia(g, t, n, a, inc = 0.22) { g.strokeStyle = '#cfcbdc'; g.lineWidth = 1.5; for (let i = 0; i < n; i++) { const v = 1500 + hh(i, 2, 4) * 900, y = (hh(i, 1, 4) * H * 1.3 + t * v) % (H * 1.3) - 200, x = (hh(i, 3, 4) * 1500 - (y * inc)) ; g.globalAlpha = a * (0.3 + 0.7 * hh(i, 5, 4)); const L = 26 + hh(i, 6, 4) * 44; g.beginPath(); g.moveTo(x, y); g.lineTo(x - L * inc, y + L); g.stroke() } g.globalAlpha = 1 }
  // torre del faro: base en (0,0), alto h; luz = 0..1 (lámpara encendida); puerta = luz de la puerta
  function torre(g, h, luz, puerta, dia = 0) {
    const w = h * 0.115, tw = h * 0.078;
    const b = g.createLinearGradient(-w, 0, w, 0); const c = dia ? [['#24222c', 0], ['#8f8b98', 0.35], ['#c2beca', 0.55], ['#3a3743', 1]] : [['#0f0e14', 0], ['#4d4958', 0.3], ['#8d8798', 0.52], ['#1a1822', 1]]; c.forEach(([k, p]) => b.addColorStop(p, k));
    // casa de los fareros
    g.fillStyle = dia ? '#4a4752' : '#1d1b25'; g.fillRect(-h * 0.46, -h * 0.17, h * 0.46, h * 0.17); g.fillStyle = dia ? '#2b2932' : '#100f15'; g.beginPath(); g.moveTo(-h * 0.49, -h * 0.165); g.lineTo(-h * 0.43, -h * 0.25); g.lineTo(-h * 0.02, -h * 0.25); g.lineTo(h * 0.02, -h * 0.165); g.closePath(); g.fill(); g.fillRect(-h * 0.36, -h * 0.31, h * 0.035, h * 0.07); g.fillRect(-h * 0.16, -h * 0.31, h * 0.035, h * 0.07);
    for (const x of [-0.40, -0.29, -0.18]) { g.fillStyle = puerta ? `rgba(240,196,120,${0.85 * puerta})` : '#08080c'; g.fillRect(h * x, -h * 0.125, h * 0.034, h * 0.055) }
    g.fillStyle = b; g.beginPath(); g.moveTo(-w, 2); g.lineTo(-tw, -h * 0.80); g.lineTo(tw, -h * 0.80); g.lineTo(w, 2); g.closePath(); g.fill();
    g.fillStyle = '#08080c'; for (const y of [0.22, 0.42, 0.62]) g.fillRect(-h * 0.011, -h * y, h * 0.022, h * 0.04);
    g.fillStyle = puerta ? `rgba(240,196,120,${puerta})` : '#08080c'; g.fillRect(-h * 0.022, -h * 0.075, h * 0.044, h * 0.077);
    g.fillStyle = '#15141b'; g.fillRect(-tw * 1.45, -h * 0.825, tw * 2.9, h * 0.026); g.strokeStyle = '#2d2a36'; g.lineWidth = Math.max(1.4, h * 0.004); g.strokeRect(-tw * 1.4, -h * 0.87, tw * 2.8, h * 0.045); for (let x = -1.4; x <= 1.4; x += 0.35) { g.beginPath(); g.moveTo(tw * x, -h * 0.87); g.lineTo(tw * x, -h * 0.825); g.stroke() }
    g.fillStyle = luz ? '#ffe9bd' : (dia ? '#3b3a46' : '#171620'); g.fillRect(-tw * 0.82, -h * 0.935, tw * 1.64, h * 0.11); g.strokeStyle = '#0b0b10'; g.lineWidth = Math.max(1.4, h * 0.005); for (let x = -0.82; x <= 0.83; x += 0.41) { g.beginPath(); g.moveTo(tw * x, -h * 0.935); g.lineTo(tw * x, -h * 0.825); g.stroke() }
    if (!luz) { g.fillStyle = 'rgba(200,196,215,0.25)'; g.beginPath(); g.moveTo(-tw * 0.7, -h * 0.93); g.lineTo(-tw * 0.3, -h * 0.93); g.lineTo(-tw * 0.6, -h * 0.83); g.lineTo(-tw * 0.75, -h * 0.83); g.fill() }
    g.fillStyle = '#121118'; g.beginPath(); g.moveTo(-tw, -h * 0.932); g.quadraticCurveTo(0, -h * 1.03, tw, -h * 0.932); g.closePath(); g.fill(); g.fillRect(-h * 0.004, -h * 1.03, h * 0.008, h * 0.05);
  }
  // figura humana en silueta (pies en 0,0): abrigo largo y gorra; s = escala (1 ≈ 100 px)
  function figura(g, x, y, s, col = '#050508', paso = 0, borde) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.beginPath(); g.moveTo(-9 - paso, 0); g.lineTo(-11, -42); g.quadraticCurveTo(-17, -66, -11, -76); g.quadraticCurveTo(0, -84, 11, -76); g.quadraticCurveTo(17, -66, 11, -42); g.lineTo(9 + paso, 0); g.lineTo(3 + paso, 0); g.lineTo(0, -34); g.lineTo(-3 - paso, 0); g.closePath(); g.fill(); g.beginPath(); g.ellipse(0, -90, 7.5, 9, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(1, -96, 9, 4, 0, 0, 7); g.fill(); if (borde) { g.strokeStyle = borde; g.lineWidth = 1.4; g.beginPath(); g.moveTo(11, -42); g.quadraticCurveTo(17, -66, 11, -76); g.moveTo(6.5, -84); g.quadraticCurveTo(9, -90, 6, -95); g.stroke() } g.restore() }
  // vapor de 1900 de perfil (línea de flotación en 0,0)
  function vapor(g, x, y, s, t, luces = 1) {
    g.save(); g.translate(x, y); g.rotate(Math.sin(t * 0.9) * 0.025); g.scale(s, s);
    g.fillStyle = '#060609'; g.beginPath(); g.moveTo(-170, -34); g.lineTo(168, -42); g.lineTo(150, 14); g.lineTo(-150, 14); g.closePath(); g.fill(); g.fillRect(-70, -66, 120, 34); g.fillRect(-30, -86, 50, 22); g.fillRect(-2, -132, 22, 50); g.fillRect(-112, -150, 5, 120); g.fillRect(96, -150, 5, 112); g.strokeStyle = '#0a0a0f'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-168, -34); g.lineTo(-110, -150); g.lineTo(98, -150); g.lineTo(166, -42); g.stroke();
    for (let i = 0; i < 14; i++) { const q = ((t * 0.16 + i / 14) % 1); g.globalAlpha = 0.28 * (1 - q); g.fillStyle = '#2c2936'; g.beginPath(); g.arc(9 - q * 190, -138 - q * 90 - Math.sin(i * 3) * 8, 10 + q * 46, 0, 7); g.fill() } g.globalAlpha = 1;
    if (luces) { g.fillStyle = '#f0c070'; for (const q of [-56, -32, -8, 16, 34]) g.fillRect(q, -54, 8, 8); g.globalCompositeOperation = 'screen'; halo(g, -10, -50, 120, 'rgba(240,180,100,A)', 0.30); halo(g, -110, -150, 34, 'rgba(255,230,180,A)', 0.9); g.globalCompositeOperation = 'source-over' } g.restore();
  }

  // ---------- cine_faro[:apagado|encendido|barco|tres|cosmos]: isla con faro sobre el acantilado, de noche, mar agitado. «apagado» (por defecto) sin luz; «encendido» haz giratorio; «barco» un vapor pasa delante; «tres» tres siluetas junto a la puerta; «cosmos» cielo abierto con la Vía Láctea; se combinan con «+» ----------
  reg('cine_faro', (o, g) => {
    const a = o.arg || '', enc = /encendido|tres/.test(a), barco = /barco/.test(a), tres = /tres/.test(a), cos = /cosmos/.test(a);
    const cielo = CIELO_T(), roca = ROCA_T(), E = estrellas(307, cos ? 420 : 60, 1300);
    const via = cos && textura(270, 480, 3.2, 6, 311, (v, x, y) => { const d = Math.abs((x - 135) * 0.82 + (y - 190) * 0.42) / 95, f = Math.max(0, 1 - d * d), w = Math.max(0, v - 0.34) * 2.3; return [150 * w + 60, 118 * w + 46, 165 * w + 66, 255 * Math.min(1, f * w * 1.15)] });
    const bx = tres ? 640 : cos ? 560 : 610, by = tres ? 1330 : cos ? 1440 : 1270, th = tres ? 560 : cos ? 250 : 470;
    const perfil = []; for (let x = -20; x <= W + 20; x += 14) { const d = (x - bx) / (cos ? 360 : 430); const e = Math.max(0, Math.abs(d) - 0.55); perfil.push([x, by + e * e * 1500 * (x < bx ? 1.0 : 1.5) + (hh(x, 3, 5) - 0.5) * (e > 0 ? 46 : 8)]) }
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#08080c'; g.fillRect(0, 0, W, H);
      if (cos) { const z = 1.15 + lt * 0.012; g.save(); g.translate(W / 2, 620); g.scale(z, z); g.translate(-W / 2, -620); g.drawImage(via, 0, -60, W, 1700); g.restore(); g.globalCompositeOperation = 'screen'; pintaEstrellas(g, E, t, 0.85); g.globalCompositeOperation = 'source-over' }
      else { pintaEstrellas(g, E, t, 0.35); const off = (t * 9) % W; g.globalAlpha = 0.94; g.drawImage(cielo, -off, -40, W + 2, 1500); g.save(); g.translate(2 * W - off, 0); g.scale(-1, 1); g.drawImage(cielo, 0, -40, W + 2, 1500); g.restore(); g.globalAlpha = 1 }
      const rl = !cos && !tres && (t % 6.3) < 0.5 ? Math.max(0, Math.sin((t % 6.3) * 22)) * (1 - (t % 6.3) / 0.5) : 0;
      g.globalCompositeOperation = 'screen'; halo(g, bx - 60, by - 120, 760, 'rgba(120,112,160,A)', 0.20 + rl * 0.35); g.globalCompositeOperation = 'source-over';
      mar(g, t * 0.8, by + (cos ? 130 : 190), cos ? 0.35 : 0.7, undefined, 4);
      // haz giratorio (proyección: largo y brillo según el ángulo)
      const haz = delante => { if (!enc) return; const an = t * 0.62, ly = by - th * 0.88; for (const q of [0, Math.PI]) { const c = Math.cos(an + q), s = Math.sin(an + q); if ((s > 0) !== delante) continue; const L = 1500 * c, ab = 60 + 150 * Math.abs(s), al = 0.20 + 0.32 * Math.abs(s); const bg = g.createLinearGradient(bx, ly, bx + L, ly); bg.addColorStop(0, `rgba(255,232,188,${al + 0.25})`); bg.addColorStop(0.35, `rgba(240,214,170,${al * 0.5})`); bg.addColorStop(1, 'rgba(229,222,208,0)'); g.globalCompositeOperation = 'screen'; g.fillStyle = bg; g.beginPath(); g.moveTo(bx, ly - 6); g.lineTo(bx + L, ly - ab); g.lineTo(bx + L, ly + ab); g.lineTo(bx, ly + 6); g.closePath(); g.fill(); if (delante) halo(g, bx, ly, 190 + 260 * Math.abs(s), 'rgba(255,230,180,A)', 0.35 + 0.35 * Math.abs(s)); g.globalCompositeOperation = 'source-over' } };
      haz(false);
      // isla
      g.save(); g.beginPath(); g.moveTo(-20, H); perfil.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W + 20, H); g.closePath(); g.clip(); g.drawImage(roca, 0, by - 60, W, 820);
      const sh = g.createLinearGradient(0, by, 0, by + 420); sh.addColorStop(0, `rgba(6,6,10,${0.25 - rl * 0.25})`); sh.addColorStop(1, 'rgba(6,6,10,0.88)'); g.fillStyle = sh; g.fillRect(0, by - 60, W, 900); g.restore();
      g.strokeStyle = `rgba(200,194,220,${0.28 + rl * 0.6})`; g.lineWidth = 2.5; g.beginPath(); perfil.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      if (tres) { g.globalCompositeOperation = 'screen'; halo(g, bx, by - 20, 260, 'rgba(240,180,100,A)', 0.4); g.globalCompositeOperation = 'source-over' }
      g.save(); g.translate(bx, by + 4); torre(g, th, enc ? 1 : 0, tres ? 0.95 : 0); g.restore();
      if (enc) { g.globalCompositeOperation = 'screen'; halo(g, bx, by - th * 0.88, 120, 'rgba(255,236,196,A)', 0.95); g.globalCompositeOperation = 'source-over' }
      if (tres) { const b = 'rgba(240,196,130,0.75)'; figura(g, bx - 128, by + 16, 1.1, '#050508', 2, b); figura(g, bx - 78, by + 22, 1.16, '#050508', 3); figura(g, bx + 84, by + 18, 1.1, '#050508', 2); const fx2 = bx - 104, fy = by - 30 + Math.sin(t * 2) * 2; g.globalCompositeOperation = 'screen'; halo(g, fx2, fy, 70, 'rgba(255,200,120,A)', 0.75); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ffe3a8'; g.fillRect(fx2 - 4, fy - 6, 8, 12) }
      haz(true);
      // rompiente al pie del acantilado
      g.fillStyle = '#d9d4e4'; for (let i = 0; i < 90; i++) { const q = (t * 0.35 + hh(i, 1, 12)) % 1, x = bx + (hh(i, 2, 12) - 0.5) * 1150, yb = by + (cos ? 190 : 330); g.globalAlpha = 0.5 * Math.sin(q * Math.PI) * (cos ? 0.25 : 1); espuma(g, x, yb - Math.sin(q * Math.PI) * 130 * hh(i, 3, 12), 14 + hh(i, 4, 12) * 60, i, t * 0.2) } g.globalAlpha = 1;
      if (barco) vapor(g, 150 + lt * 34, by + 372 + Math.sin(t * 1.1) * 9, 1.15, t);
      mar(g, t, by + (cos ? 215 : 350), cos ? 0.5 : 1.05, undefined, 8);
      niebla(g, t, by - 120, 620, cos ? 0.22 : 0.42, 18); if (!cos) lluvia(g, t, tres ? 60 : 130, tres ? 0.2 : 0.36); vineta(g, 0.86);
    } };
  });

  // ---------- cine_carta[:islas]: carta náutica antigua a la luz de una lámpara: costa real de Escocia (Natural Earth 1:10m, dominio público), rosa de los vientos, rumbos y un punto dorado que late sobre las islas Flannan; la luz avanza hacia el punto ----------
  const ESCOCIA = ["266,1172 274,1174 282,1178 290,1173 292,1165 296,1158 297,1149 304,1149 320,1149 333,1143 340,1143 346,1137 355,1138 362,1136 375,1143 384,1141 392,1143 398,1149 399,1163 397,1171 405,1174 407,1181 405,1188 411,1192 416,1198 418,1205 423,1212 425,1223 432,1226 426,1218 434,1219 438,1228 436,1239 430,1243 423,1245 418,1250 413,1259 413,1266 420,1259 429,1253 437,1254 450,1252 455,1257 457,1269 461,1282 465,1291 465,1298 463,1307 460,1314 458,1322 454,1313 450,1306 454,1297 452,1286 442,1275 436,1280 444,1284 443,1292 444,1299 442,1311 437,1317 445,1314 453,1316 454,1324 450,1334 444,1338 440,1344 432,1340 423,1342 418,1353 417,1362 415,1370 409,1375 400,1383 393,1383 386,1376 380,1371 372,1369 365,1369 363,1376 356,1380 341,1381 334,1382 329,1377 331,1370 334,1360 331,1353 324,1352 317,1350 313,1343 310,1336 309,1328 306,1321 302,1315 295,1308 288,1307 279,1319 272,1322 271,1329 273,1336 276,1345 268,1349 266,1356 264,1364 261,1357 259,1368 252,1366 245,1361 238,1365 226,1362 216,1350 207,1350 199,1348 197,1335 191,1330 185,1324 180,1318 174,1313 170,1306 166,1299 172,1293 178,1286 183,1280 191,1282 200,1280 211,1269 215,1263 208,1264 201,1262 195,1257 193,1250 200,1241 208,1246 216,1244 222,1238 229,1238 233,1231 241,1218 245,1210 244,1202 248,1196 248,1189 252,1180 261,1176","771,1750 760,1750 749,1750 740,1750 733,1750 726,1750 719,1750 712,1750 702,1750 674,1750 667,1750 659,1750 651,1750 644,1750 636,1750 628,1750 621,1750 614,1750 607,1750 600,1750 592,1750 599,1750 609,1750 616,1750 608,1750 600,1750 591,1750 584,1750 577,1750 569,1750 561,1750 553,1750 546,1750 530,1750 522,1750 511,1750 503,1750 511,1750 520,1750 528,1750 521,1750 513,1750 497,1750 488,1750 498,1750 491,1750 482,1750 491,1750 500,1750 508,1750 518,1750 529,1750 536,1750 544,1750 553,1750 567,1750 574,1750 581,1750 589,1750 602,1744 609,1733 612,1726 614,1713 616,1704 617,1697 624,1693 630,1688 621,1689 611,1680 610,1672 614,1663 618,1657 624,1652 610,1641 607,1634 611,1628 609,1620 617,1613 608,1613 599,1613 591,1615 579,1618 571,1626 568,1634 559,1634 552,1637 545,1638 543,1631 558,1611 566,1607 575,1600 584,1590 586,1575 595,1564 602,1555 607,1549 614,1548 623,1546 639,1537 638,1529 645,1531 653,1536 668,1537 693,1524 702,1526 706,1532 720,1542 724,1548 725,1540 719,1527 714,1519 716,1512 724,1511 730,1507 739,1530 744,1535 751,1537 759,1534 762,1526 756,1530 747,1527 739,1520 723,1485 724,1476 731,1462 737,1454 744,1448 735,1445 729,1438 728,1431 729,1416 729,1407 742,1401 749,1398 752,1391 745,1390 744,1383 748,1376 754,1371 754,1362 751,1353 755,1347 756,1340 751,1349 745,1353 741,1359 734,1358 733,1350 728,1356 724,1362 721,1369 718,1376 713,1371 708,1365 708,1358 711,1348 711,1341 708,1350 700,1352 694,1341 689,1334 689,1327 688,1320 682,1310 669,1292 664,1286 669,1275 672,1259 676,1250 678,1243 684,1238 686,1231 689,1216 694,1207 701,1209 699,1202 710,1196 718,1200 729,1197 729,1190 719,1192 684,1190 677,1188 670,1192 671,1199 671,1207 658,1210 653,1215 645,1214 639,1218 636,1226 628,1233 619,1233 618,1224 614,1232 605,1229 601,1221 602,1214 595,1219 586,1215 582,1209 578,1218 583,1223 585,1230 584,1239 586,1247 579,1251 573,1247 562,1236 545,1223 538,1220 533,1214 526,1215 520,1222 519,1229 522,1237 525,1247 528,1255 520,1257 518,1249 519,1242 514,1236 510,1230 500,1217 496,1211 494,1203 494,1196 494,1188 499,1183 505,1187 506,1198 510,1204 515,1199 511,1191 509,1183 508,1176 511,1168 512,1161 519,1152 526,1141 531,1130 531,1121 536,1113 540,1103 545,1098 552,1094 556,1084 552,1076 550,1066 544,1059 535,1056 528,1047 523,1041 527,1035 528,1024 526,1009 526,998 530,992 537,990 544,993 568,998 559,993 549,989 544,981 538,977 533,966 537,979 532,985 528,977 528,969 533,956 541,942 532,956 527,950 525,957 526,965 524,974 525,981 523,989 519,997 517,1005 509,1005 506,994 501,983 504,995 495,994 494,987 491,994 487,1003 491,1012 481,1011 479,1004 477,995 478,988 479,978 491,957 498,954 503,949 507,939 517,932 523,924 517,930 510,931 505,937 503,944 488,955 479,969 475,977 468,980 463,990 467,996 469,1003 475,1016 478,1026 473,1031 466,1038 463,1045 462,1052 460,1061 461,1068 458,1078 457,1085 454,1094 449,1100 455,1107 452,1118 446,1123 438,1122 431,1125 426,1113 427,1104 434,1096 434,1085 436,1075 434,1068 440,1055 438,1048 445,1043 448,1034 454,1028 461,1019 453,1025 446,1029 441,1022 440,1014 444,1005 449,997 442,1002 449,978 439,986 438,994 437,985 441,976 449,964 454,959 456,947 447,952 449,944 453,937 456,930 448,930 449,921 451,914 459,910 457,901 461,895 467,889 478,888 487,890 494,887 501,877 504,868 500,876 495,881 487,887 475,884 469,878 463,885 466,874 475,875 482,869 474,872 468,868 474,857 479,851 482,843 490,840 497,841 512,836 496,838 487,834 497,821 500,813 494,819 489,824 486,833 478,838 471,847 464,853 455,864 448,873 440,879 434,875 431,867 419,868 403,854 405,847 415,848 421,852 430,837 440,841 448,841 441,839 431,834 419,841 412,842 401,840 392,838 386,842 379,838 380,831 400,824 408,820 419,827 416,820 423,820 430,820 422,816 433,808 441,802 434,806 427,805 432,798 417,799 417,792 420,785 422,777 427,772 434,773 439,779 451,779 444,778 438,774 436,767 429,766 433,755 440,751 450,754 463,756 455,754 449,749 440,746 443,734 445,724 454,721 461,728 469,729 463,725 458,719 463,713 456,715 450,719 441,716 434,718 436,708 442,703 458,700 463,695 454,699 446,700 446,692 436,702 427,705 423,695 423,688 419,681 418,673 420,666 421,658 433,664 438,669 450,666 457,666 449,661 441,665 438,657 432,649 426,645 427,637 431,631 438,633 436,626 425,624 425,616 425,608 425,601 431,597 439,600 440,611 444,617 448,611 448,603 442,596 445,587 453,588 455,598 463,601 465,592 473,592 478,597 489,603 483,597 478,592 471,589 478,588 485,588 492,592 500,598 506,605 503,597 492,588 491,579 481,575 477,569 471,564 464,554 471,552 478,556 483,551 481,543 487,539 480,538 478,530 470,521 479,521 488,518 495,519 505,519 512,519 521,525 516,519 509,518 503,514 499,508 495,501 496,494 498,487 507,492 507,484 514,481 502,471 509,461 512,452 513,444 529,445 534,450 535,459 538,451 546,454 551,459 545,467 541,477 549,472 554,465 558,456 567,453 577,459 574,466 571,474 576,469 581,464 589,459 595,463 601,457 612,455 618,450 626,454 635,455 645,454 657,446 668,442 675,447 685,445 694,448 689,439 693,432 697,438 707,436 717,439 728,438 729,448 726,456 721,462 720,469 727,472 727,479 724,486 720,495 714,504 705,511 695,514 685,523 682,531 677,536 653,556 645,560 641,569 633,573 626,578 621,583 614,578 620,584 625,590 623,598 616,597 609,601 600,597 591,599 585,593 590,602 599,600 605,604 616,607 626,603 630,609 637,608 644,600 632,625 626,632 619,625 607,634 595,637 590,642 579,651 576,658 584,653 593,644 601,638 611,641 621,635 621,642 614,648 611,656 603,661 595,663 599,670 605,674 611,669 616,663 614,656 628,654 638,656 659,642 666,645 673,641 679,634 685,630 703,628 711,634 725,639 735,638 741,633 760,632 767,634 781,636 788,637 797,639 804,636 812,633 819,637 830,632 844,632 848,638 863,650 864,658 867,665 870,674 867,683 863,689 849,706 839,730 837,740 836,748 837,756 827,772 823,779 822,786 823,794 820,802 814,807 809,817 801,823 796,829 794,839 791,847 791,854 787,860 775,870 771,876 764,885 754,884 728,888 719,893 708,906 698,906 706,909 713,905 739,893 744,887 751,891 756,897 754,904 757,911 770,914 775,919 781,923 775,930 770,936 758,942 746,938 738,939 730,947 724,954 717,965 706,969 696,975 687,976 670,971 660,971 652,966 645,959 649,966 654,973 660,977 668,977 689,983 696,982 720,987 725,992 732,991 741,987 747,979 753,969 774,969 779,975 784,981 794,984 805,992 828,998 833,1005 842,1021 858,1044 860,1051 866,1056 871,1061 885,1066 886,1073 888,1080 890,1087 890,1101 889,1109 893,1119 892,1126 893,1134 896,1142 897,1150 899,1157 901,1167 906,1177 908,1184 913,1191 914,1201 921,1231 924,1238 929,1244 935,1249 935,1256 932,1263 939,1259 945,1264 955,1269 978,1276 1002,1293 1007,1299 1008,1307 1015,1315 1018,1325 1019,1332 1024,1340 1030,1344 1035,1349 1039,1358 1052,1364 1046,1374 1040,1386 1046,1406 1059,1432 1079,1464 1081,1471 1080,1478 1079,1471 1071,1464 1062,1467 1054,1467 1040,1449 1032,1444 1017,1450 1008,1450 1001,1447 994,1446 984,1452 993,1450 1003,1454 1011,1454 1030,1450 1036,1455 1044,1469 1052,1476 1059,1479 1065,1486 1075,1496 1083,1501 1088,1510 1092,1516 1102,1550 1103,1557 1104,1566 1101,1577 1095,1581 1086,1592 1073,1608 1067,1614 1074,1618 1080,1622 1089,1634 1096,1636 1105,1642 1108,1635 1113,1629 1115,1618 1118,1610 1127,1602 1138,1601 1145,1601 1157,1601 1166,1605 1176,1604 1200,1611 1200,1618 1200,1642 1200,1651 1200,1661 1200,1673 1200,1680 1200,1692 1200,1701 1200,1716 1200,1734 1200,1742 1200,1750 1192,1750 1200,1750 1193,1750 1185,1750 1200,1750 1193,1750 1182,1750 1173,1750 1166,1750 1159,1750 1151,1750 1144,1750 1151,1750 1158,1750 1165,1750 1156,1750 1149,1750 1141,1750 1133,1750 1125,1750 1115,1750 1108,1750 1115,1750 1123,1750 1141,1750 1132,1750 1143,1750 1172,1750 1186,1750 1200,1750 1193,1750 1186,1750 1178,1750 1171,1750 1160,1750 1153,1750 1138,1750 1109,1750 1102,1750 1094,1750 1083,1750 1075,1750 1068,1750 1045,1750 1035,1750 1021,1750 1002,1750 984,1750 977,1750 965,1750 957,1750 950,1750 943,1750 936,1750 929,1750 921,1750 905,1750 919,1750 910,1750 902,1750 893,1750 880,1750 871,1750 862,1750 854,1750 845,1750 835,1750 843,1750 850,1750 837,1750 827,1750 806,1750 796,1750 768,1750 749,1750 740,1750 731,1750 724,1750 717,1750 710,1750 703,1750 693,1750 686,1750 678,1750 671,1750 664,1750 657,1750 650,1750 643,1750 629,1750 622,1750 614,1750 607,1750 600,1750 592,1750 600,1750 587,1750 574,1750 551,1750 543,1750 536,1750 528,1750 519,1750 512,1750 505,1750 498,1750 490,1750 482,1750 471,1750 463,1750 456,1750 446,1750 436,1750 450,1750 457,1750 465,1750 475,1750 492,1750 500,1750 508,1750 517,1750 524,1750 531,1750 524,1750 533,1750 540,1750 551,1750 560,1750 576,1750 587,1750 598,1750 607,1750 627,1750 634,1750 641,1750 649,1750 663,1750 672,1750 686,1750 704,1750 712,1750 723,1750 731,1750 738,1750 747,1750 754,1750 763,1750 777,1750 789,1750 799,1750 791,1750 780,1750 771,1750","560,1540 562,1547 555,1540 547,1534 555,1530 560,1538","613,1533 613,1545 605,1549 600,1554 595,1562 586,1569 579,1569 580,1562 571,1559 567,1550 563,1542 562,1533 562,1522 561,1515 577,1508 586,1510 593,1514 596,1522 600,1530 607,1534","377,1122 384,1124 383,1131 377,1125","506,1082 505,1089 501,1096 490,1096 480,1091 475,1084 474,1077 473,1069 470,1060 472,1049 478,1041 485,1038 492,1041 496,1047 500,1062 503,1070 500,1079","510,1032 501,1025 498,1016 494,1009 492,1002 499,1000 504,1005 507,1012 511,1018 512,1027","400,1037 401,1045 397,1051 389,1056 381,1057 377,1064 369,1066 368,1057 377,1051 374,1044 369,1039 371,1032 376,1027 367,1026 362,1035 354,1046 350,1039 354,1027 353,1019 354,1012 364,1006 366,1013 371,1008 378,1002 383,997 389,993 391,1004 392,1016 393,1024 398,1029 398,1036","381,960 387,955 385,964 384,972 376,975 377,967 381,960","426,958 431,952 438,953 436,960 428,977 418,996 416,1004 410,1009 408,1018 400,1023 395,1015 394,1005 395,998 404,991 412,989 404,984 408,974 414,968 426,958","386,885 377,885 377,878 385,882","313,871 322,869 315,876 310,882 306,890 297,887 294,878 304,875 311,872","438,892 441,899 434,900 427,904 435,903 425,915 417,914 408,914 399,919 392,920 377,923 367,924 363,915 369,910 375,915 383,913 394,909 401,903 392,906 384,907 383,900 388,893 394,889 401,886 403,879 394,882 386,878 372,872 366,868 371,862 375,854 383,849 390,847 397,850 402,858 407,869 420,874 427,876 433,881 438,886 442,893","353,842 350,850 341,858 336,863 329,865 332,857 337,849 344,843 352,839","250,774 247,782 243,788 234,786 237,778 241,771 244,764 245,771","368,764 376,770 375,782 370,787 362,782 356,776 360,767 368,764","266,709 272,713 268,720 265,728 254,726 262,730 265,739 264,746 255,744 263,746 268,751 258,753 251,752 247,739 248,732 245,724 248,716 249,706 246,697 253,693 264,699 269,705 261,705 254,699 258,705 265,709","264,677 271,681 264,684 271,689 261,693 250,687 250,678 258,677","396,705 396,687 402,681 401,674 403,683 402,690 402,697 405,705 398,709","279,642 286,646 281,651 275,644 271,650 276,656 270,661 259,663 267,665 275,663 276,671 269,671 262,672 256,667 248,658 241,660 233,654 237,648 241,640 251,640 259,635 263,643 270,635 273,642","341,705 329,703 324,696 318,687 324,683 321,676 326,671 331,680 337,685 336,677 340,669 334,663 334,655 341,658 348,666 354,671 361,670 369,681 368,674 362,667 362,659 360,650 358,643 364,639 368,633 374,638 378,644 383,649 388,669 388,676 388,686 384,693 389,698 390,705 388,712 396,712 395,719 403,717 410,721 416,726 423,723 429,719 442,722 441,730 438,737 432,741 427,748 421,754 412,766 403,770 400,763 403,756 408,747 421,739 414,740 405,740 401,731 400,739 396,747 391,740 386,735 368,743 373,736 365,738 362,730 353,719 350,712 356,708 364,712 360,705 352,705 351,698 346,693 340,697 341,705","307,527 306,520 313,522 307,528","298,624 290,619 282,610 294,601 303,598 297,594 303,589 310,589 305,584 298,580 289,579 281,573 288,569 294,564 300,560 290,563 290,556 282,552 279,545 282,538 289,533 287,525 296,524 304,527 303,534 306,543 306,536 313,531 321,534 321,525 315,519 322,505 329,500 342,496 365,476 371,469 379,469 382,476 385,483 380,496 378,505 374,511 369,516 363,522 369,527 377,525 382,519 386,527 380,532 373,531 366,531 363,538 355,545 350,551 343,552 335,553 354,551 361,552 363,559 363,566 357,570 346,568 352,574 350,581 343,583 336,581 335,588 329,582 325,573 327,565 334,561 327,563 321,569 323,579 328,584 330,591 321,593 322,603 316,607 309,607 306,615 298,624","739,399 747,400 743,406 743,415 735,416 732,405 739,399","706,409 716,405 711,411 701,411 698,403 692,396 686,390 691,382 699,382 705,386 713,396 715,403 708,406","764,372 766,380 759,383 755,389 743,387 737,375 729,378 722,381 712,383 708,376 709,368 710,361 705,366 702,375 695,370 693,363 695,356 695,346 703,337 714,336 720,340 728,343 735,351 728,356 724,362 728,368 733,362 740,364 747,366 754,368 752,376 759,381 762,372","784,341 785,349 778,351 776,344 770,349 774,343 772,335 779,336 785,340","733,340 724,337 721,330 729,326 736,328 737,336","752,326 757,321 758,314 764,320 760,326 761,334 754,330","795,306 791,312 787,319 779,317 771,324 772,317 777,312 784,303 781,310 790,307","729,300 736,293 735,300 744,303 748,310 747,319 743,308 736,311 730,304","978,35 978,43 969,40 961,34 974,32","944,76 948,69 941,81 947,85 937,89 943,93 941,100 940,109 934,105 930,112 932,119 937,126 938,133 933,138 933,147 932,154 933,162 927,166 926,174 925,182 925,189 919,182 914,174 916,167 919,159 923,146 925,137 922,129 920,122 923,115 916,114 909,108 914,115 910,121 906,128 897,123 902,117 895,118 887,117 881,113 879,106 882,98 889,98 897,100 903,104 906,97 913,98 916,90 925,88 917,84 910,79 906,73 905,60 901,67 896,62 887,63 890,56 894,50 904,57 912,56 904,52 904,45 908,39 917,37 921,29 922,36 921,45 917,52 917,61 918,68 915,75 921,71 929,70 923,66 929,61 936,66 938,73 931,76 938,81 942,74","956,18 956,27 947,25 953,35 953,42 951,51 952,58 945,57 937,57 934,33 939,28 942,36 941,29 942,21 942,14 950,11 954,17","965,21 958,20 958,12 962,3 963,-4 967,-12 969,-4 973,-11 980,-8 979,-1 974,5 971,13 974,21 966,21","947,127 947,135 941,129 945,123","963,82 957,91 950,91 954,85 962,83","266,1172 254,1178 249,1185 248,1194 244,1200 245,1208 241,1218 233,1228 233,1236 226,1239 216,1244 208,1246 202,1241 191,1248 193,1255 199,1261 208,1264 215,1263 211,1269 200,1280 191,1282 183,1280 178,1286 172,1293 165,1296 167,1303 174,1313 180,1318 185,1324 189,1330 197,1332 198,1344 207,1350 214,1350 224,1356 238,1365 245,1361 250,1366 257,1368 257,1360 261,1366 265,1360 265,1352 274,1347 277,1339 270,1331 272,1323 279,1319 285,1310 291,1306 302,1315 306,1321 309,1328 310,1336 313,1343 317,1350 324,1352 331,1353 334,1360 330,1368 329,1377 334,1382 341,1381 351,1377 359,1379 363,1372 371,1370 381,1378 388,1384 391,1391 386,1396 379,1392 370,1389 363,1395 362,1404 362,1412 369,1417 377,1419 375,1427 379,1433 376,1441 377,1455 379,1463 385,1472 391,1476 395,1482 392,1491 390,1500 382,1502 389,1505 391,1512 398,1517 390,1516 380,1523 383,1530 390,1535 392,1542 392,1549 395,1556 396,1565 400,1573 400,1583 398,1591 404,1603 401,1610 396,1622 392,1629 386,1643 385,1654 380,1665 381,1677 381,1689 372,1705 367,1712 363,1720 363,1728 354,1728 354,1735 358,1742 362,1735 363,1745 368,1750 361,1750 352,1750 344,1750 335,1750 325,1750 317,1750 305,1750 298,1750 294,1742 294,1749 284,1750 277,1750 266,1750 245,1750 238,1750 231,1750 224,1750 232,1750 224,1750 215,1750 202,1750 194,1750 182,1750 173,1750 162,1750 152,1750 145,1750 138,1750 147,1750 138,1750 131,1750 122,1750 113,1750 100,1750 107,1750 100,1750 93,1750 86,1750 78,1750 71,1750 64,1750 57,1750 50,1750 43,1750 36,1750 29,1750 20,1750 13,1750 6,1750 -6,1750 -13,1750 -4,1750 5,1750 13,1750 -14,1750 6,1750 15,1750 22,1750 15,1750 6,1750 -6,1750 -23,1750 -30,1750 -38,1750 -45,1750 -52,1750 -45,1750 -37,1750 -28,1750 -21,1750 -14,1750 -7,1750 5,1750 -10,1750 -18,1750 -25,1750 -36,1750 -44,1750 -52,1750 -60,1750 -51,1750 -41,1750 -34,1750 -27,1750 -20,1750 -12,1750 -32,1750 -40,1750 -55,1750 -56,1742 -56,1750 -48,1750 -42,1746 -44,1738 -39,1743 -37,1750 -27,1750 -19,1749 -8,1750 -15,1747 -22,1746 -22,1739 -19,1724 -27,1721 -28,1714 -20,1713 -10,1707 -4,1702 3,1704 -2,1698 -1,1689 4,1683 18,1684 25,1683 33,1683 43,1683 50,1679 65,1673 72,1674 76,1668 97,1665 91,1660 80,1660 78,1653 77,1646 70,1648 66,1658 57,1673 45,1676 39,1680 42,1673 31,1675 23,1675 15,1670 9,1665 4,1674 -3,1677 -10,1684 -30,1687 -24,1681 5,1655 9,1649 16,1648 20,1641 21,1634 24,1627 33,1614 23,1610 25,1603 29,1595 36,1580 40,1574 43,1566 53,1572 60,1571 59,1563 67,1563 74,1560 78,1566 78,1559 85,1551 70,1552 77,1548 79,1541 70,1540 29,1545 21,1549 14,1548 13,1539 9,1545 5,1530 11,1526 12,1517 5,1518 5,1527 3,1518 -4,1524 -9,1532 -16,1534 -25,1531 -25,1524 -15,1517 -15,1510 -22,1515 -20,1507 -27,1509 -29,1516 -37,1518 -43,1512 -51,1512 -53,1505 -46,1505 -47,1497 -39,1499 -49,1495 -52,1488 -60,1485 -52,1483 -45,1479 -38,1485 -41,1476 -29,1473 -23,1469 -12,1473 -4,1473 -13,1472 -27,1463 -29,1454 -27,1447 -27,1440 -19,1437 -11,1436 11,1433 5,1428 11,1419 11,1412 -10,1412 -21,1418 -31,1416 -29,1409 -27,1402 -19,1401 -16,1408 -14,1401 -21,1394 -25,1388 -26,1380 -22,1373 -28,1377 -36,1370 -29,1368 -32,1360 -30,1353 -36,1347 -41,1353 -47,1358 -45,1365 -45,1372 -51,1365 -48,1357 -46,1349 -50,1343 -45,1336 -39,1332 -32,1335 -25,1336 -29,1344 -24,1338 -14,1338 -18,1330 -14,1322 -7,1325 14,1327 21,1328 31,1330 38,1326 45,1333 50,1338 50,1346 55,1352 57,1361 59,1354 61,1347 65,1341 67,1332 78,1333 85,1335 94,1337 102,1337 109,1335 113,1341 118,1346 127,1349 122,1344 116,1338 122,1334 132,1334 126,1329 121,1322 111,1322 112,1315 128,1304 132,1297 141,1295 150,1293 157,1289 159,1278 164,1269 169,1260 157,1262 151,1267 150,1260 145,1265 137,1272 141,1264 135,1260 132,1268 129,1261 122,1263 109,1264 98,1256 95,1249 101,1245 110,1235 124,1234 133,1236 125,1233 132,1232 124,1224 128,1217 139,1218 147,1220 141,1216 147,1211 143,1205 135,1206 132,1198 139,1199 137,1192 133,1185 139,1180 144,1174 148,1168 151,1155 160,1156 168,1153 165,1160 170,1154 177,1150 182,1144 189,1143 183,1149 191,1149 199,1152 198,1142 203,1137 204,1145 212,1150 216,1157 216,1164 219,1157 218,1149 216,1141 214,1148 206,1144 210,1135 219,1130 226,1135 226,1143 230,1149 233,1156 235,1166 229,1171 223,1176 231,1177 224,1187 218,1194 233,1182 240,1178 244,1171 241,1164 242,1157 237,1149 233,1142 237,1134 235,1127 242,1127 253,1122 259,1127 255,1117 250,1109 257,1110 264,1112 272,1117 277,1126 285,1130 294,1133 300,1137 296,1143 286,1148 279,1154 270,1164 266,1171","0,1540 1,1548 -6,1544 -1,1539","125,1184 130,1191 123,1192 123,1185","1,1575 -13,1571 -6,1568 -1,1574"];
  reg('cine_carta', (o, g) => {
    const DX = 130, DY = 560, FX = 228 + DX, FY = 512 + DY; // islas Flannan (58,29° N, 7,59° O) en el lienzo
    const papel = textura(270, 480, 5, 6, 321, v => mezcla([52, 40, 27], [150, 124, 84], v));
    const c = cv(W, H), x = c.getContext('2d'); x.drawImage(papel, 0, 0, W, H);
    x.strokeStyle = 'rgba(40,26,14,0.35)'; x.lineWidth = 1.2; for (let k = 0; k < 32; k++) { const an = k * Math.PI / 16; x.beginPath(); x.moveTo(250, 1560); x.lineTo(250 + Math.cos(an) * 2400, 1560 + Math.sin(an) * 2400); x.stroke() }
    x.save(); x.translate(DX, DY); const P = ESCOCIA.map(s => new Path2D('M' + s.split(' ').join('L') + 'Z'));
    for (let k = 5; k > 0; k--) { x.strokeStyle = `rgba(34,22,12,${0.10 + 0.03 * (5 - k)})`; x.lineWidth = k * 9; x.lineJoin = 'round'; P.forEach(p => x.stroke(p)) }
    x.fillStyle = '#6b5636'; P.forEach(p => x.fill(p)); x.strokeStyle = '#24170b'; x.lineWidth = 2.6; P.forEach(p => x.stroke(p)); x.restore();
    // rosa de los vientos
    x.save(); x.translate(250, 1560); x.strokeStyle = '#2a1b0d'; x.lineWidth = 2; for (const r2 of [104, 96, 40]) { x.beginPath(); x.arc(0, 0, r2, 0, 7); x.stroke() } for (let k = 0; k < 8; k++) { x.save(); x.rotate(k * Math.PI / 4); const L = k % 2 ? 66 : 92; x.fillStyle = '#2a1b0d'; x.beginPath(); x.moveTo(0, -L); x.lineTo(12, -12); x.lineTo(0, 0); x.closePath(); x.fill(); x.fillStyle = '#a68a5a'; x.beginPath(); x.moveTo(0, -L); x.lineTo(-12, -12); x.lineTo(0, 0); x.closePath(); x.fill(); x.restore() } x.restore();
    let fuentes = false; const letras = () => { x.fillStyle = '#22150a'; x.textAlign = 'center'; x.font = '700 46px GTitulo, serif'; x.save(); x.translate(800, 1290); x.rotate(0.12); x.fillText('ESCOCIA', 0, 0); x.restore(); x.font = '700 25px GTitulo, serif'; x.save(); x.translate(120, 1270); x.rotate(-1.35); x.fillText('OCÉANO  ATLÁNTICO', 0, 0); x.restore() };
    const E = estrellas(5, 1);
    return { draw(lt, t) {
      if (!fuentes && document.fonts.check('700 46px GTitulo')) { letras(); fuentes = true } else if (!fuentes) { document.fonts.load('700 46px GTitulo'); }
      const q = sm(Math.min(1, lt / 4.5)), z = 1.0 + q * 0.16; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#09090D'; g.fillRect(0, 0, W, H);
      g.save(); g.translate(FX, FY); g.scale(z, z); g.rotate(-0.02 + q * 0.015); g.translate(-FX, -FY); g.drawImage(c, 0, 0);
      const pu = (t * 0.55) % 1; g.strokeStyle = '#e8c47c'; g.lineWidth = 4; g.globalAlpha = Math.min(1, lt * 1.2); g.beginPath(); g.arc(FX, FY, 17, 0, 7); g.stroke(); g.globalAlpha *= 1 - pu; g.beginPath(); g.arc(FX, FY, 17 + pu * 80, 0, 7); g.stroke(); g.globalAlpha = 1; g.fillStyle = '#ffe2a0'; for (const [a, b, r2] of [[0, 0, 5], [-8, 5, 2.4], [7, 7, 2.6], [5, -8, 2.2], [-6, -6, 2]]) { g.beginPath(); g.arc(FX + a, FY + b, r2, 0, 7); g.fill() } g.restore();
      // penumbra: solo la lámpara ilumina la zona de las islas
      const lx = 620 - q * 220, ly = 1280 - q * 170, fl = 1 + 0.03 * Math.sin(t * 9) + 0.02 * Math.sin(t * 23); const d = g.createRadialGradient(lx, ly, 60, lx, ly, 900 * fl); d.addColorStop(0, 'rgba(9,7,5,0.02)'); d.addColorStop(0.4, 'rgba(9,7,6,0.42)'); d.addColorStop(0.75, 'rgba(8,7,9,0.86)'); d.addColorStop(1, 'rgba(7,7,10,0.97)'); g.fillStyle = d; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'screen'; halo(g, lx, ly, 560, 'rgba(230,170,90,A)', 0.16 * fl); halo(g, FX, FY, 150, 'rgba(255,214,140,A)', 0.4); g.globalCompositeOperation = 'source-over'; niebla(g, t * 0.6, 900, 700, 0.16, 12);
    } };
  });

  // ---------- cine_desembarco: un bote de remos con un farol se acerca entre la niebla a un acantilado con escalones tallados; arriba, el faro apagado ----------
  reg('cine_desembarco', (o, g) => {
    const roca = ROCA_T(), cielo = textura(270, 300, 2.4, 5, 331, v => mezcla([34, 32, 44], [112, 106, 124], Math.min(1, v * 1.05)));
    const pf = []; for (let x = 300; x <= W + 20; x += 12) { const d = Math.max(0, (560 - x) / 260); pf.push([x, 1000 + d * d * 620 + (hh(x, 1, 9) - 0.5) * 34]) }
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.drawImage(cielo, -((t * 7) % 60), -40, W + 60, 1600); const s0 = g.createLinearGradient(0, 0, 0, 1500); s0.addColorStop(0, 'rgba(9,9,13,0.9)'); s0.addColorStop(0.5, 'rgba(9,9,13,0.55)'); s0.addColorStop(1, 'rgba(9,9,13,0.2)'); g.fillStyle = s0; g.fillRect(0, 0, W, 1600);
      mar(g, t * 0.6, 1400, 0.35, undefined, 4);
      g.save(); g.translate(790, 1010); torre(g, 330, 0, 0, 1); g.restore();
      g.save(); g.beginPath(); g.moveTo(300, H); pf.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W + 20, H); g.closePath(); g.clip(); g.drawImage(roca, 0, 900, W, 900); const sh = g.createLinearGradient(0, 1000, 0, 1680); sh.addColorStop(0, 'rgba(30,28,38,0.2)'); sh.addColorStop(1, 'rgba(5,5,9,0.85)'); g.fillStyle = sh; g.fillRect(0, 900, W, 1020);
      // escalones en zigzag y baranda
      let px = 640, py = 1560; for (let k = 0; k < 5; k++) { const dir = k % 2 ? -1 : 1, n = 11, dx = 22 * dir, dy = -10.5; for (let i = 0; i < n; i++) { g.fillStyle = `rgba(176,170,186,${0.5 - k * 0.04})`; g.fillRect(px, py, 24, 3.5); g.fillStyle = 'rgba(8,8,12,0.55)'; g.fillRect(px, py + 3.5, 24, 7); px += dx; py += dy } } g.restore();
      g.strokeStyle = 'rgba(210,204,224,0.35)'; g.lineWidth = 2.5; g.beginPath(); pf.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      niebla(g, t, 1080, 560, 0.5, 14); mar(g, t, 1440, 0.55, undefined, 4);
      // bote con farol: avanza hacia la roca
      const bx = 300 + lt * 24, byy = 1500 + Math.sin(t * 1.2) * 12; g.globalCompositeOperation = 'screen'; halo(g, bx + 60, byy - 60, 420, 'rgba(170,160,190,A)', 0.4); g.globalCompositeOperation = 'source-over'; g.save(); g.translate(bx, byy); g.scale(1.25, 1.25); g.rotate(Math.sin(t * 1.2 + 0.6) * 0.04); const rm = Math.sin(t * 2.1);
      figura(g, -74, -14, 0.98, '#07070b'); figura(g, 8, -12, 0.92, '#07070b'); figura(g, 92, -22, 1.18, '#07070b', 2, 'rgba(240,196,130,0.8)');
      g.fillStyle = '#0b0a0f'; g.beginPath(); g.moveTo(-170, -52); g.quadraticCurveTo(0, -22, 178, -62); g.quadraticCurveTo(140, 22, 92, 26); g.lineTo(-104, 26); g.quadraticCurveTo(-150, 14, -170, -52); g.fill(); g.strokeStyle = 'rgba(183,154,98,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-170, -52); g.quadraticCurveTo(0, -22, 178, -62); g.stroke();
      g.strokeStyle = '#17141b'; g.lineWidth = 7; g.beginPath(); g.moveTo(-40, -44); g.lineTo(-140 - rm * 60, 44); g.moveTo(40, -44); g.lineTo(-60 - rm * 60, 52); g.stroke();
      g.globalCompositeOperation = 'screen'; halo(g, 128, -112, 230, 'rgba(255,196,110,A)', 0.55); halo(g, 128, -112, 42, 'rgba(255,236,196,A)', 1); g.restore(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 30; i++) { const y = 1545 + hh(i, 1, 2) * 200; g.globalAlpha = 0.5 * Math.max(0, Math.sin(t * 3 + i * 2)); g.fillStyle = '#e8b870'; g.fillRect(bx + 128 + (hh(i, 2, 2) - 0.5) * 130, y, 34, 3) } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      mar(g, t, 1590, 0.8, undefined, 4); niebla(g, t * 1.3, 1400, 420, 0.3, 22); vineta(g, 0.9);
    } };
  });

  // ---------- interior del faro: muro curvo de piedra, ventana al mar, literas vacías y lámpara apagada sobre la mesa ----------
  const MURO_T = () => textura(270, 480, 7, 6, 341, (v, x, y) => { const j = (y % 34 < 1.4 || ((x + ((y / 34 | 0) % 2) * 27) % 54) < 1.2) ? 0.55 : 1; return mezcla([15, 14, 20], [72, 68, 82], v * v * j) });
  reg('cine_camarote', (o, g) => {
    const muro = MURO_T(), tela = textura(200, 80, 5, 5, 343, (v, x, y) => mezcla([34, 32, 42], [150, 144, 156], v * (0.7 + 0.3 * Math.sin(x * 0.12 + y * 0.09 + v * 9))));
    const HZ = hazSuave([[715, 800], [915, 800], [760, 1740], [60, 1640]], 815, 850, 360, 1680, '196,196,228', 0.5, 8);
    const cielo = textura(120, 160, 3, 5, 345, v => mezcla([60, 60, 80], [170, 168, 186], v));
    const litera = (y, k) => {
      const mz = g.createLinearGradient(0, y + 96, 0, y + 150); mz.addColorStop(0, '#5b4433'); mz.addColorStop(1, '#17100c'); g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(40, y + 150, 600, 40); g.fillStyle = mz; g.fillRect(34, y + 96, 616, 54);
      // colchón y manta revuelta, echada hacia los pies
      const col = g.createLinearGradient(0, y + 40, 0, y + 100); col.addColorStop(0, '#a9a4b2'); col.addColorStop(1, '#4c4857'); g.fillStyle = col; g.fillRect(58, y + 48, 570, 50);
      g.save(); g.beginPath(); g.moveTo(36, y + 150); g.lineTo(36, y + 40); g.bezierCurveTo(110, y + 10 - k * 8, 180, y + 34, 250, y + 20); g.bezierCurveTo(320, y + 2, 350, y + 40, 418, y + 34 + k * 6); g.bezierCurveTo(446, y + 56, 424, y + 90, 400, y + 118); g.bezierCurveTo(380, y + 190 + k * 16, 330, y + 150, 280, y + 196); g.bezierCurveTo(220, y + 170, 170, y + 214, 120, y + 178); g.lineTo(36, y + 190); g.closePath(); g.clip(); g.drawImage(tela, 30, y - 20, 430, 250); g.lineWidth = 6; for (let i = 0; i < 7; i++) { g.strokeStyle = i % 2 ? 'rgba(214,210,228,0.16)' : 'rgba(6,6,10,0.4)'; g.beginPath(); g.moveTo(80 + i * 52, y - 30); g.bezierCurveTo(110 + i * 44, y + 40, 40 + i * 62, y + 90, 70 + i * 54, y + 220); g.stroke() } g.restore();
      // almohada hundida
      const al = g.createLinearGradient(0, y - 12, 0, y + 58); al.addColorStop(0, '#d8d4e2'); al.addColorStop(1, '#6b6678'); g.fillStyle = al; g.beginPath(); g.moveTo(466, y + 50); g.bezierCurveTo(452, y + 10, 478, y - 4, 510, y + 2); g.bezierCurveTo(540, y + 16, 566, y + 14, 596, y - 4); g.bezierCurveTo(632, y - 2, 628, y + 34, 618, y + 52); g.closePath(); g.fill(); g.strokeStyle = 'rgba(30,28,40,0.45)'; g.lineWidth = 4; g.beginPath(); g.moveTo(510, y + 4); g.quadraticCurveTo(548, y + 40, 594, y - 2); g.stroke();
      const s = g.createLinearGradient(40, 0, 660, 0); s.addColorStop(0, 'rgba(8,8,12,0.72)'); s.addColorStop(0.7, 'rgba(8,8,12,0.1)'); s.addColorStop(1, 'rgba(8,8,12,0.1)'); g.fillStyle = s; g.fillRect(34, y - 50, 620, 100 + 100) };
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.drawImage(muro, 0, 0, W, H); const cs = g.createLinearGradient(0, 0, W, 0); cs.addColorStop(0, 'rgba(6,6,10,0.85)'); cs.addColorStop(0.6, 'rgba(6,6,10,0.25)'); cs.addColorStop(1, 'rgba(6,6,10,0.7)'); g.fillStyle = cs; g.fillRect(0, 0, W, H);
      // ventana
      g.save(); g.beginPath(); g.moveTo(700, 1130); g.lineTo(700, 800); g.quadraticCurveTo(815, 690, 930, 800); g.lineTo(930, 1130); g.closePath(); g.clip(); g.drawImage(cielo, 690 - (t * 3 % 20), 690, 280, 460); g.fillStyle = '#2a2838'; g.fillRect(690, 1040, 260, 100); g.strokeStyle = 'rgba(220,216,232,0.5)'; g.lineWidth = 2; for (let k = 0; k < 5; k++) { g.beginPath(); for (let x = 690; x < 950; x += 10) g.lineTo(x, 1048 + k * 18 + Math.sin(x * 0.07 + t * 1.6 + k * 2) * 3); g.stroke() } g.restore();
      g.strokeStyle = '#0d0c12'; g.lineWidth = 20; g.beginPath(); g.moveTo(700, 1136); g.lineTo(700, 800); g.quadraticCurveTo(815, 690, 930, 800); g.lineTo(930, 1136); g.closePath(); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(815, 745); g.lineTo(815, 1130); g.moveTo(700, 940); g.lineTo(930, 940); g.stroke();
      // literas vacías
      g.fillStyle = '#120e0c'; g.fillRect(34, 880, 24, 760); g.fillRect(626, 880, 22, 760); litera(1010, 0); litera(1330, 1);
      g.globalCompositeOperation = 'screen'; g.drawImage(HZ, 0, 0, W, H);
      for (let i = 0; i < 60; i++) { const x = 220 + hh(i, 1, 6) * 620 + Math.sin(t * 0.3 + i) * 26, y = 800 + ((hh(i, 2, 6) * 900 - t * 9) % 900 + 900) % 900; g.globalAlpha = 0.2 + 0.4 * Math.abs(Math.sin(t * 0.8 + i)); g.fillStyle = '#E5DED0'; g.beginPath(); g.arc(x, y, 1 + hh(i, 3, 6) * 1.9, 0, 7); g.fill() } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      // mesa con la lámpara limpia, apagada
      const m = g.createLinearGradient(0, 1480, 0, 1560); m.addColorStop(0, '#4a3626'); m.addColorStop(1, '#17100b'); g.fillStyle = m; g.fillRect(680, 1480, 420, 46); g.fillStyle = '#0e0a08'; g.fillRect(720, 1526, 30, 400); g.fillRect(1010, 1526, 30, 400);
      g.save(); g.translate(850, 1480); const la = g.createLinearGradient(-60, 0, 60, 0); la.addColorStop(0, '#3b2a14'); la.addColorStop(0.35, '#e0bd7c'); la.addColorStop(0.55, '#a8834a'); la.addColorStop(1, '#2a1c0c'); g.fillStyle = la; g.beginPath(); g.moveTo(-58, 0); g.lineTo(-44, -20); g.lineTo(-20, -30); g.quadraticCurveTo(-56, -58, -40, -86); g.lineTo(40, -86); g.quadraticCurveTo(56, -58, 20, -30); g.lineTo(44, -20); g.lineTo(58, 0); g.closePath(); g.fill(); g.fillRect(-26, -106, 52, 22);
      const vi = g.createLinearGradient(-36, 0, 36, 0); vi.addColorStop(0, 'rgba(220,220,236,0.42)'); vi.addColorStop(0.3, 'rgba(220,220,236,0.10)'); vi.addColorStop(0.8, 'rgba(220,220,236,0.08)'); vi.addColorStop(1, 'rgba(220,220,236,0.5)'); g.fillStyle = vi; g.beginPath(); g.moveTo(-22, -106); g.quadraticCurveTo(-50, -160, -22, -206); g.lineTo(-18, -290); g.lineTo(18, -290); g.lineTo(22, -206); g.quadraticCurveTo(50, -160, 22, -106); g.closePath(); g.fill(); g.strokeStyle = 'rgba(230,230,244,0.35)'; g.lineWidth = 2; g.stroke(); const br = (lt * 0.35) % 1; g.globalCompositeOperation = 'screen'; halo(g, -20, -206 + br * 100, 34, 'rgba(230,230,255,A)', 0.5 * Math.sin(br * Math.PI)); g.restore(); g.globalCompositeOperation = 'source-over';
      niebla(g, t * 0.5, 1300, 600, 0.14, 8); vineta(g, 0.9);
    } };
  });

  // ---------- cine_reloj[:detenido|s]: reloj antiguo de pared en la penumbra; late y se detiene (por defecto a 1,1 s; «cine_reloj:0.8» cambia el instante; «cine_reloj:anda» no se detiene) ----------
  reg('cine_reloj', (o, g) => {
    const alto = /anda/.test(o.arg || '') ? 1e9 : (parseFloat(o.arg) || 1.1), muro = MURO_T(), esf = textura(240, 240, 6, 5, 351, v => mezcla([120, 110, 92], [214, 204, 182], v));
    const ROM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    return { draw(lt, t) {
      const T = Math.min(lt, alto), par = lt >= alto, cx = 540, cy = 1150, z = 1 + lt * 0.03; g.globalCompositeOperation = 'source-over'; g.drawImage(muro, 0, 0, W, H); g.fillStyle = 'rgba(6,6,10,0.72)'; g.fillRect(0, 0, W, H);
      g.save(); g.translate(cx, cy); g.scale(z, z);
      g.globalCompositeOperation = 'screen'; halo(g, -60, -60, 620, 'rgba(170,165,200,A)', 0.16); g.globalCompositeOperation = 'source-over';
      const mg = g.createRadialGradient(-90, -110, 40, 0, 0, 400); mg.addColorStop(0, '#8a6b40'); mg.addColorStop(0.6, '#3b2a18'); mg.addColorStop(1, '#0f0a07'); g.fillStyle = mg; g.beginPath(); g.arc(0, 0, 362, 0, 7); g.fill(); g.strokeStyle = '#B79A62'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 312, 0, 7); g.stroke();
      g.save(); g.beginPath(); g.arc(0, 0, 304, 0, 7); g.clip(); g.drawImage(esf, -306, -306, 612, 612); const s = g.createRadialGradient(-90, -110, 30, 0, 0, 330); s.addColorStop(0, 'rgba(10,8,12,0.08)'); s.addColorStop(0.6, 'rgba(10,8,12,0.45)'); s.addColorStop(1, 'rgba(10,8,12,0.88)'); g.fillStyle = s; g.fillRect(-306, -306, 612, 612); g.restore();
      g.fillStyle = '#17110b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 46px GTitulo, serif'; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.save(); g.rotate(a); g.translate(0, -238); g.fillText(ROM[k], 0, 0); g.restore() } for (let k = 0; k < 60; k++) { g.save(); g.rotate(k * Math.PI / 30); g.fillRect(-1.5, -292, k % 5 ? 2 : 5, k % 5 ? 10 : 18); g.restore() } g.textBaseline = 'alphabetic';
      // segundero: salta a medio segundo con rebote; al detenerse tiembla y queda quieto
      const n = Math.floor(T / 0.5), fr = T / 0.5 - n; const sal = n + (fr < 0.2 ? sm(fr / 0.2) : 1) - 1; const tem = par ? Math.sin((lt - alto) * 46) * 0.035 * Math.exp(-(lt - alto) * 5) : 0; const as = 3.9 + sal * Math.PI / 30 + tem;
      const aguja = (a, L, w, c) => { g.save(); g.rotate(a); g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10; g.shadowOffsetX = 5; g.shadowOffsetY = 7; g.fillStyle = c; g.beginPath(); g.moveTo(-w, 34); g.lineTo(-w * 0.8, -L * 0.7); g.lineTo(0, -L); g.lineTo(w * 0.8, -L * 0.7); g.lineTo(w, 34); g.closePath(); g.fill(); g.restore() };
      aguja(3.36 * Math.PI / 6, 165, 10, '#120d09'); aguja(21.6 * Math.PI / 30, 246, 7, '#120d09'); aguja(as, 268, 3, '#7a5a26'); g.fillStyle = '#B79A62'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill();
      // cristal
      g.globalCompositeOperation = 'screen'; const cr = g.createLinearGradient(-300, -300, 60, 60); cr.addColorStop(0, 'rgba(210,210,240,0.26)'); cr.addColorStop(0.5, 'rgba(210,210,240,0.03)'); cr.addColorStop(1, 'rgba(210,210,240,0)'); g.fillStyle = cr; g.beginPath(); g.arc(0, 0, 304, 0, 7); g.fill(); g.restore(); g.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 40; i++) { const x = hh(i, 1, 7) * W + (par ? 0 : Math.sin(t * 0.4 + i) * 14), y = 600 + hh(i, 2, 7) * 1100; g.globalAlpha = 0.3 * hh(i, 3, 7); g.fillStyle = '#E5DED0'; g.beginPath(); g.arc(x, y, 1 + hh(i, 4, 7) * 2, 0, 7); g.fill() } g.globalAlpha = 1; vineta(g, 0.92);
    } };
  });

  // ---------- cine_percha: entrada en penumbra; tres perchas de hierro, dos vacías y un abrigo que nadie se llevó; la puerta entreabierta deja entrar viento y luz fría ----------
  reg('cine_percha', (o, g) => {
    const tab = textura(270, 480, 14, 5, 361, (v, x) => { const j = (x % 45) < 1.6 ? 0.3 : 1; return mezcla([14, 12, 16], [74, 62, 58], v * v * j + 0.05) }), lana = textura(160, 240, 22, 4, 363, (v, x) => mezcla([24, 23, 33], [118, 112, 136], v * (0.6 + 0.4 * Math.sin(x * 0.16 + 1.2))));
    const HZ = hazSuave([[W + 40, 480], [0, 800], [0, 1820], [W + 40, 1640]], W, 900, 160, 1250, '184,182,220', 0.6, 22);
    const ab = new Path2D('M-26,-6 Q-70,20 -128,58 Q-156,90 -168,250 L-176,430 L-118,440 L-104,250 L-112,560 Q-60,588 0,584 Q60,588 116,560 L104,250 L118,440 L176,430 L168,250 Q156,90 128,58 Q70,20 26,-6 Q0,14 -26,-6 Z');
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.drawImage(tab, 0, 0, W, H); const cs = g.createLinearGradient(0, 0, W, 0); cs.addColorStop(0, 'rgba(6,6,10,0.88)'); cs.addColorStop(0.55, 'rgba(6,6,10,0.42)'); cs.addColorStop(1, 'rgba(6,6,10,0.1)'); g.fillStyle = cs; g.fillRect(0, 0, W, H);
      // puerta entreabierta: franja de luz fría que respira
      const ap = 64 + 16 * Math.sin(t * 0.9) + lt * 5, x0 = W - ap; const lz = g.createLinearGradient(x0, 0, W, 0); lz.addColorStop(0, '#8d8aa6'); lz.addColorStop(1, '#d6d3e6'); g.fillStyle = lz; g.fillRect(x0, 300, ap, 1400); g.fillStyle = '#0a090d'; g.fillRect(x0 - 26, 270, 26, 1450); g.fillRect(x0 - 26, 270, ap + 40, 30);
      g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.85 + 0.15 * Math.sin(t * 0.9); g.drawImage(HZ, 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      // listón y perchas
      const ly = 880; const lg = g.createLinearGradient(0, ly - 34, 0, ly + 34); lg.addColorStop(0, '#5a4634'); lg.addColorStop(1, '#1c140e'); g.fillStyle = lg; g.fillRect(70, ly - 34, 850, 68); g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(70, ly + 34, 850, 16);
      const gancho = x => { g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(x - 12, ly + 20, 20, 34, 0, 0, 7); g.fill(); g.strokeStyle = '#0e0d12'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, ly - 14); g.lineTo(x, ly + 34); g.quadraticCurveTo(x + 3, ly + 66, x + 32, ly + 50); g.stroke(); g.strokeStyle = 'rgba(200,196,222,0.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 5, ly - 14); g.lineTo(x + 5, ly + 32); g.quadraticCurveTo(x + 8, ly + 58, x + 31, ly + 45); g.stroke(); g.lineCap = 'butt' };
      gancho(190); gancho(800); for (const x of [190, 800]) { const s = g.createLinearGradient(0, 950, 0, 1500); s.addColorStop(0, 'rgba(0,0,0,0.22)'); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.beginPath(); g.ellipse(x - 10, 1200, 110, 290, 0, 0, 7); g.fill() }
      // abrigo: se mece con el viento
      const an = Math.sin(t * 1.25) * 0.028 - 0.018; gancho(490); g.save(); g.translate(506, ly + 44); g.fillStyle = 'rgba(0,0,0,0.5)'; g.save(); g.translate(-38, 18); g.rotate(an); g.fill(ab); g.restore(); g.rotate(an); g.transform(1, 0, Math.sin(t * 1.25 + 0.7) * 0.03, 1, 0, 0);
      g.save(); g.clip(ab); g.drawImage(lana, -180, -10, 360, 610); const sh = g.createLinearGradient(-180, 0, 180, 0); sh.addColorStop(0, 'rgba(4,4,8,0.9)'); sh.addColorStop(0.55, 'rgba(4,4,8,0.35)'); sh.addColorStop(0.9, 'rgba(190,186,220,0.18)'); sh.addColorStop(1, 'rgba(200,196,230,0.45)'); g.fillStyle = sh; g.fillRect(-190, -20, 380, 640);
      g.strokeStyle = 'rgba(4,4,8,0.75)'; g.lineWidth = 5; g.beginPath(); g.moveTo(4, 10); g.lineTo(10, 584); g.stroke(); g.lineWidth = 3; for (const x of [-62, -34, 46, 74]) { g.beginPath(); g.moveTo(x, 270); g.quadraticCurveTo(x * 1.1, 420, x * 1.25, 580); g.stroke() } g.restore();
      g.fillStyle = '#16151e'; g.beginPath(); g.moveTo(-28, -8); g.lineTo(-84, 34); g.lineTo(-58, 128); g.lineTo(4, 60); g.lineTo(62, 128); g.lineTo(84, 34); g.lineTo(28, -8); g.quadraticCurveTo(0, 14, -28, -8); g.fill(); g.strokeStyle = 'rgba(200,196,226,0.35)'; g.lineWidth = 2; g.stroke();
      for (const [x, y] of [[-22, 170], [30, 170], [-22, 260], [32, 260], [-22, 350], [34, 350]]) { g.fillStyle = '#B79A62'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,200,0.7)'; g.beginPath(); g.arc(x + 2, y - 3, 2.6, 0, 7); g.fill() } g.restore();
      // ráfaga: gotas y polvo que entran por la puerta
      g.globalCompositeOperation = 'screen'; g.strokeStyle = '#d6d3e6'; for (let i = 0; i < 46; i++) { const q = (t * (0.25 + hh(i, 1, 3) * 0.3) + hh(i, 2, 3)) % 1, x = W - q * 900, y = 500 + hh(i, 3, 3) * 1100 + q * 140 + Math.sin(t * 2 + i) * 12; g.globalAlpha = 0.5 * (1 - q) * Math.min(1, q * 8); g.lineWidth = 1 + hh(i, 4, 3) * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16 + 22 * hh(i, 5, 3), y - 4); g.stroke() } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      niebla(g, t * 1.6, 1350, 560, 0.3, 26); vineta(g, 0.88);
    } };
  });

  // escritura a mano: traza un texto que aparece de izquierda a derecha
  function escribe(x, txt, px, py, p) { if (p <= 0) return; const w = x.measureText(txt).width; x.save(); x.beginPath(); x.rect(px - 20, py - 90, (w + 40) * Math.min(1, p), 130); x.clip(); x.fillText(txt, px, py); x.restore() }
  // ---------- cine_diario:<línea 1>/<línea 2>/<línea 3>[|borra]: cuaderno abierto junto a una vela; las líneas se escriben solas; con «|borra» la tinta se deshace en polvo (documento falso, leyenda desmentida) ----------
  reg('cine_diario', (o, g) => {
    const [tx, modo] = (o.arg || '').split('|'), L = (tx || '').split('/').filter(Boolean), borra = /borra/.test(modo || '');
    const pap = textura(240, 300, 6, 6, 371, v => mezcla([120, 98, 66], [222, 204, 166], v)), mad = textura(270, 240, 16, 4, 373, (v, x, y) => mezcla([14, 9, 7], [64, 42, 27], (Math.sin(y * 0.3 + v * 9) * 0.5 + 0.5) * 0.5 + v * 0.5));
    const tinta = cv(W, 800), tx2 = tinta.getContext('2d'); const motas = Array.from({ length: 420 }, (_, i) => ({ x: 170 + hh(i, 1, 41) * 740, l: i % Math.max(1, L.length), dy: (hh(i, 2, 41) - 0.5) * 46, v: hh(i, 3, 41) }));
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#09090D'; g.fillRect(0, 0, W, H); g.drawImage(mad, 0, 820, W, 1100); const s0 = g.createLinearGradient(0, 780, 0, 1050); s0.addColorStop(0, '#09090D'); s0.addColorStop(1, 'rgba(9,9,13,0)'); g.fillStyle = s0; g.fillRect(0, 780, W, 300);
      const ox = 540, oy = 1290, z = 1 + lt * 0.02; g.save(); g.translate(ox, oy); g.scale(z, z); g.rotate(-0.035); g.translate(-540, -400);
      g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(96, 96, 910, 650); g.fillStyle = '#2a1a10'; g.fillRect(84, 60, 912, 668); g.drawImage(pap, 100, 70, 880, 640); const pg = g.createLinearGradient(100, 0, 980, 0); pg.addColorStop(0, 'rgba(30,18,8,0.55)'); pg.addColorStop(0.08, 'rgba(30,18,8,0.05)'); pg.addColorStop(0.9, 'rgba(30,18,8,0.1)'); pg.addColorStop(1, 'rgba(30,18,8,0.6)'); g.fillStyle = pg; g.fillRect(100, 70, 880, 640);
      g.strokeStyle = 'rgba(70,48,26,0.35)'; g.lineWidth = 2; for (let y = 170; y < 690; y += 76) { g.beginPath(); g.moveTo(130, y); g.lineTo(950, y); g.stroke() }
      const DES = borra ? Math.max(0, Math.min(1, (lt - 0.25) / 1.7)) : 0, Y = i => 238 + i * 152;
      tx2.clearRect(0, 0, W, 800); tx2.fillStyle = '#1d120a'; tx2.font = 'italic 800 68px GNum, "Playfair Display", serif'; tx2.textAlign = 'left'; L.forEach((l, i) => escribe(tx2, l, 160, Y(i), borra ? 1 : (lt - 0.2 - i * 1.25) / 1.1));
      if (DES > 0) { tx2.globalCompositeOperation = 'destination-out'; for (const m of motas) { const q = Math.max(0, DES * 1.7 - m.v * 0.7); if (q <= 0) continue; tx2.globalAlpha = Math.min(1, q * 1.6); tx2.beginPath(); tx2.arc(m.x, Y(m.l) - 20 + m.dy, 10 + q * 46, 0, 7); tx2.fill() } tx2.globalAlpha = 1; tx2.globalCompositeOperation = 'source-over' }
      g.drawImage(tinta, 0, 0);
      if (DES > 0) { g.fillStyle = '#1d120a'; for (const m of motas) { const q = Math.max(0, Math.min(1, DES * 1.7 - m.v * 0.7)); if (q <= 0 || q >= 1) continue; g.globalAlpha = (1 - q) * 0.9; g.beginPath(); g.arc(m.x + q * 120 * (m.v + 0.3), Y(m.l) - 20 + m.dy - q * 190, 4.5 * (1 - q * 0.6), 0, 7); g.fill() } g.globalAlpha = 1 } g.restore();
      // vela
      const fl = 1 + 0.06 * Math.sin(t * 11) + 0.04 * Math.sin(t * 27), vx = 890, vy = 850; g.globalCompositeOperation = 'multiply'; const d = g.createRadialGradient(vx - 160, 1240, 80, vx - 160, 1240, 900); d.addColorStop(0, '#fff'); d.addColorStop(0.5, '#7a6a5c'); d.addColorStop(1, '#0b0a0e'); g.fillStyle = d; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'screen'; halo(g, vx, vy - 40, 420 * fl, 'rgba(255,170,80,A)', 0.32); halo(g, vx, vy - 44, 60 * fl, 'rgba(255,226,160,A)', 0.9); g.globalCompositeOperation = 'source-over'; const ce = g.createLinearGradient(vx - 26, 0, vx + 26, 0); ce.addColorStop(0, '#6a5a44'); ce.addColorStop(0.5, '#e8d9b6'); ce.addColorStop(1, '#5a4a36'); g.fillStyle = ce; g.fillRect(vx - 24, vy, 48, 120); g.fillStyle = '#3a2c18'; g.beginPath(); g.ellipse(vx, vy + 124, 70, 18, 0, 0, 7); g.fill(); g.fillStyle = '#ffe6ad'; g.beginPath(); g.moveTo(vx - 11, vy - 18); g.quadraticCurveTo(vx - 13, vy - 46, vx + Math.sin(t * 9) * 3, vy - 78 * fl); g.quadraticCurveTo(vx + 13, vy - 46, vx + 11, vy - 18); g.quadraticCurveTo(vx, vy - 6, vx - 11, vy - 18); g.fill();
      vineta(g, 0.85);
    } };
  });

  // ---------- cine_pizarra:<línea 1>/<línea 2>/…: pizarra de anotaciones colgada en el muro; las líneas se escriben con tiza ----------
  reg('cine_pizarra', (o, g) => {
    const L = (o.arg || '').split('/').filter(Boolean), muro = MURO_T(), piz = textura(240, 240, 7, 6, 381, v => mezcla([16, 17, 22], [52, 54, 62], v)), gr = textura(200, 160, 60, 2, 383, v => [0, 0, 0, v > 0.66 ? 150 : 0]);
    const HZ = hazSuave([[-60, 700], [-60, 1260], [960, 1800], [1060, 1260]], 0, 800, 900, 1560, '196,196,228', 0.42, 20);
    const tiza = cv(W, 900), x = tiza.getContext('2d');
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.drawImage(muro, 0, 0, W, H); g.fillStyle = 'rgba(6,6,10,0.6)'; g.fillRect(0, 0, W, H); const z = 1 + lt * 0.016; g.save(); g.translate(540, 1240); g.scale(z, z); g.rotate(0.012); g.translate(-540, -400);
      g.strokeStyle = '#2d2433'; g.lineWidth = 5; g.beginPath(); g.moveTo(250, 40); g.lineTo(540, -90); g.lineTo(830, 40); g.stroke(); g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(118, 58, 880, 730); const ma = g.createLinearGradient(0, 30, 0, 780); ma.addColorStop(0, '#6b4f34'); ma.addColorStop(1, '#2a1c11'); g.fillStyle = ma; g.fillRect(100, 34, 880, 730); g.drawImage(piz, 134, 68, 812, 662); g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 6; g.strokeRect(134, 68, 812, 662);
      g.globalAlpha = 0.16; espuma(g, 460, 400, 300, 1); espuma(g, 700, 560, 240, 2); g.globalAlpha = 1;
      x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, 900); x.fillStyle = '#e9e6ee'; x.strokeStyle = '#e9e6ee'; L.forEach((l, i) => { x.font = (i ? 'italic 800 64px' : '800 72px') + ' GNum, "Playfair Display", serif'; escribe(x, l, 190, 180 + i * 142, (lt - 0.1 - i * 0.62) / 0.62) }); const q = Math.min(1, Math.max(0, (lt - 0.6) / 0.4)); x.lineWidth = 4; x.beginPath(); x.moveTo(188, 212); x.lineTo(188 + 690 * q, 206); if (q > 0) x.stroke(); x.globalCompositeOperation = 'destination-out'; x.drawImage(gr, 130, 60, 820, 680); g.globalAlpha = 0.95; g.drawImage(tiza, 0, 0); g.globalAlpha = 1; g.restore();
      // luz fría de la mañana desde la ventana
      g.globalCompositeOperation = 'screen'; g.drawImage(HZ, 0, 0, W, H); for (let i = 0; i < 44; i++) { const px = hh(i, 1, 16) * W + Math.sin(t * 0.3 + i) * 22, y = 700 + ((hh(i, 2, 16) * 1000 - t * 8) % 1000 + 1000) % 1000; g.globalAlpha = 0.15 + 0.35 * Math.abs(Math.sin(t * 0.7 + i)); g.fillStyle = '#E5DED0'; g.beginPath(); g.arc(px, y, 1 + hh(i, 3, 16) * 2, 0, 7); g.fill() } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; vineta(g, 0.9);
    } };
  });

  // ---------- cine_muelle: plataforma en lo alto del acantilado tras el temporal: barandas de hierro retorcidas y las cuerdas rotas de un salvavidas arrancado; muy abajo, el mar ----------
  reg('cine_muelle', (o, g) => {
    const cielo = CIELO_T(), roca = ROCA_T();
    const hierro = (pts, w) => { g.lineCap = 'round'; g.lineJoin = 'round'; const tr = (c, l, dx) => { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(pts[0][0] + dx, pts[0][1]); for (let i = 1; i < pts.length; i++) g.quadraticCurveTo(pts[i][0] + dx, pts[i][1], pts[i][2] + dx, pts[i][3]); g.stroke() }; tr('#07070a', w + 5, 0); tr('#3a343c', w, 0); tr('rgba(206,200,226,0.55)', w * 0.22, w * 0.25) ; g.lineCap = 'butt' };
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; const off = (t * 10) % 60; g.drawImage(cielo, -off, -40, W + 60, 1250); g.globalCompositeOperation = 'screen'; halo(g, 300, 980, 700, 'rgba(130,124,168,A)', 0.36); g.globalCompositeOperation = 'source-over';
      mar(g, t, 1060, 0.8, undefined, 9);
      // abismo entre el borde y el mar
      const pl = [[-20, 1500], [180, 1478], [420, 1492], [640, 1470], [860, 1484], [1100, 1462]];
      // nubes de espuma que suben por el acantilado
      for (let i = 0; i < 150; i++) { const ci = (t * 0.28 + (i % 3) * 0.33) % 1, a = hh(i, 1, 22), x = [250, 620, 900][i % 3] + (a - 0.5) * 420 * (0.4 + ci), y = 1520 - Math.sin(ci * Math.PI) * (520 * hh(i, 2, 22) + 60); g.globalAlpha = 0.6 * Math.sin(ci * Math.PI); espuma(g, x, y, 24 + hh(i, 3, 22) * 120, i, t * 0.15) } g.globalAlpha = 1;
      g.save(); g.beginPath(); g.moveTo(-20, H); pl.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W + 20, H); g.closePath(); g.clip(); g.drawImage(roca, 0, 1440, W, 560); const sh = g.createLinearGradient(0, 1460, 0, 1800); sh.addColorStop(0, 'rgba(120,114,136,0.28)'); sh.addColorStop(1, 'rgba(5,5,9,0.9)'); g.fillStyle = sh; g.fillRect(0, 1440, W, 600); g.restore(); g.strokeStyle = 'rgba(220,214,236,0.5)'; g.lineWidth = 3; g.beginPath(); pl.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      // barandas: un tramo recto, luego dobladas hacia adentro
      const v = Math.sin(t * 7) * 1.2; hierro([[70, 1500], [70, 1380, 72, 1180]], 17); hierro([[290, 1496], [292, 1380, 300, 1176]], 17); hierro([[500, 1492], [500, 1390, 566, 1250], [600, 1180, 690 + v, 1216]], 17); hierro([[730, 1482], [742, 1420, 822, 1370], [900, 1330, 930 + v, 1404]], 17);
      hierro([[-20, 1192], [160, 1186, 300, 1180], [420, 1172, 500, 1226], [590, 1300, 640 + v, 1180], [660, 1100, 742 + v, 1120]], 13); hierro([[-20, 1330], [160, 1326, 296, 1322], [400, 1322, 512, 1370], [640, 1420, 700, 1330], [760, 1250, 850 + v, 1300]], 13);
      // cuerdas rotas donde colgaba el salvavidas
      const w = Math.sin(t * 2.3) * 22; g.strokeStyle = '#8f7c58'; g.lineWidth = 8; g.lineCap = 'round'; for (const [x, dx, l] of [[130, 60, 150], [236, 46, 108]]) { g.beginPath(); g.moveTo(x, 1186); g.quadraticCurveTo(x + dx * 0.2 + w * 0.5, 1186 + l * 0.6, x + dx + w, 1186 + l); g.stroke(); g.lineWidth = 2.5; for (let k = -2; k < 3; k++) { g.beginPath(); g.moveTo(x + dx + w, 1186 + l); g.lineTo(x + dx + w + k * 7 + 8, 1186 + l + 24); g.stroke() } g.lineWidth = 8; g.fillStyle = '#6e5e40'; g.fillRect(x - 11, 1172, 22, 24) } g.lineCap = 'butt';
      niebla(g, t * 1.4, 1150, 560, 0.4, 30); lluvia(g, t, 150, 0.38, 0.34); vineta(g, 0.86);
    } };
  });

  // ---------- cine_ola: una pared de agua descomunal se levanta de noche frente a una cornisa con tres siluetas diminutas (escala e inmensidad) ----------
  reg('cine_ola', (o, g) => {
    const cielo = CIELO_T(), roca = ROCA_T();
    // agua estirada en vertical: vetas que suben por la pared
    const agua = textura(300, 260, 1, 1, 391, () => [0, 0, 0, 0]); { const n = fbm(300, 260, 9, 5, 392), x = agua.getContext('2d'), d = x.createImageData(300, 260); for (let y = 0, p = 0; y < 260; y++) for (let k = 0; k < 300; k++, p += 4) { const v = n[((y * 0.28) | 0) * 300 + (k + ((y * y * 0.0016) | 0)) % 300], w = Math.pow(Math.max(0, v - 0.28) * 1.75, 1.8), c = mezcla([8, 8, 15], [118, 114, 152], Math.min(1, w)); d.data[p] = c[0]; d.data[p + 1] = c[1]; d.data[p + 2] = c[2]; d.data[p + 3] = 255 } x.putImageData(d, 0, 0) }
    return { draw(lt, t) {
      const s = sm(Math.min(1, (lt + 0.6) / 5.5)), al = 1300 - s * 480; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#08080c'; g.fillRect(0, 0, W, H); g.drawImage(cielo, -((t * 8) % 60), -40, W + 60, 1700);
      g.globalCompositeOperation = 'screen'; halo(g, 560, al + 40, 820, 'rgba(150,144,190,A)', 0.42); g.globalCompositeOperation = 'source-over';
      // perfil de la cresta: montaña de agua con el pico a la izquierda, rota e irregular
      const Y = x => al + Math.pow(Math.abs(x - 330) / 760, 1.7) * 420 + Math.sin(x * 0.013 + t * 0.9) * 16 + Math.sin(x * 0.037 - t * 1.4) * 8 + (hh((x / 18) | 0, 1, 33) - 0.5) * 10;
      const borde = () => { g.beginPath(); g.moveTo(-30, H); for (let x = -30; x <= W + 30; x += 18) g.lineTo(x, Y(x)); g.lineTo(W + 30, H); g.closePath() };
      g.save(); borde(); g.clip(); const de = (t * 30) % 90; g.drawImage(agua, -50, al - 130 - de, W + 100, 1250); const sh = g.createLinearGradient(0, al, 0, al + 900); sh.addColorStop(0, 'rgba(190,184,226,0.30)'); sh.addColorStop(0.16, 'rgba(40,38,58,0.20)'); sh.addColorStop(0.55, 'rgba(8,8,14,0.55)'); sh.addColorStop(1, 'rgba(5,5,9,0.96)'); g.fillStyle = sh; g.fillRect(-30, al - 60, W + 60, H);
      // labio que se curva: sombra profunda bajo la cresta
      for (let i = 0; i < 60; i++) { const x = -20 + i * 19, y = Y(x) + 78 + 22 * Math.sin(i * 0.9 + t * 0.5); const r2 = 60 + 30 * hh(i, 2, 33); const k = g.createRadialGradient(x, y, 0, x, y, r2); k.addColorStop(0, 'rgba(4,4,9,0.34)'); k.addColorStop(1, 'rgba(4,4,9,0)'); g.fillStyle = k; g.fillRect(x - r2, y - r2, r2 * 2, r2 * 2) }
      // regueros de espuma que caen por la pared
      for (let i = 0; i < 70; i++) { const x = hh(i, 3, 33) * 1180 - 50, f = (t * (0.10 + hh(i, 4, 33) * 0.12) + hh(i, 5, 33)) % 1; g.globalAlpha = 0.34 * Math.sin(f * Math.PI); const y = Y(x) + 30 + f * 520, w = 12 + hh(i, 6, 33) * 26; g.drawImage(BOCANADAS[i % 3], x - w, y - w * 3.4, w * 2, w * 6.8) } g.restore(); g.globalAlpha = 1;
      // cresta blanca y rocío arrancado por el viento
      for (let i = 0; i < 190; i++) { const x = hh(i, 7, 33) * 1160 - 40, j2 = Math.sin(t * 2 + i) * 5, d = Math.max(0.25, 1 - Math.abs(x - 330) / 900); g.globalAlpha = (0.35 + 0.5 * hh(i, 8, 33)) * d; espuma(g, x + j2, Y(x) + (hh(i, 9, 33) - 0.3) * 46, (16 + hh(i, 10, 33) * 46) * (0.6 + d * 0.6), i, Math.sin(t * 0.6 + i) * 0.3) }
      for (let i = 0; i < 90; i++) { const x = hh(i, 11, 33) * 900 - 60, f = (t * (0.3 + hh(i, 12, 33) * 0.4) + hh(i, 13, 33)) % 1; g.globalAlpha = 0.34 * (1 - f) * Math.min(1, f * 6); espuma(g, x + f * 330, Y(x) - 20 - f * 130 + f * f * 120, 20 + f * 90, i, t * 0.4) } g.fillStyle = '#e9e6f2';
      for (let i = 0; i < 170; i++) { const x = hh(i, 14, 33) * 900 - 40, f = (t * (0.4 + hh(i, 15, 33) * 0.5) + hh(i, 16, 33)) % 1; g.globalAlpha = 0.6 * (1 - f); g.beginPath(); g.arc(x + f * 280, Y(x) - 110 * f + f * f * 260, 0.9 + 2.2 * hh(i, 17, 33), 0, 7); g.fill() } g.globalAlpha = 1;
      // cornisa con las tres siluetas, muy pequeñas
      const cp = []; for (let x = 520; x <= W + 20; x += 14) { const d = Math.max(0, (690 - x) / 120); cp.push([x, 1500 + d * d * 330 + (hh(x, 1, 14) - 0.5) * 16]) } g.globalCompositeOperation = 'screen'; halo(g, 800, 1420, 330, 'rgba(150,144,186,A)', 0.42); g.globalCompositeOperation = 'source-over'; g.save(); g.beginPath(); g.moveTo(520, H); cp.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W + 20, H); g.closePath(); g.clip(); g.drawImage(roca, 400, 1450, 740, 520); const rs = g.createLinearGradient(0, 1490, 0, 1800); rs.addColorStop(0, 'rgba(8,8,12,0.1)'); rs.addColorStop(1, 'rgba(5,5,9,0.95)'); g.fillStyle = rs; g.fillRect(480, 1440, 640, 600); g.restore(); g.strokeStyle = 'rgba(224,218,242,0.6)'; g.lineWidth = 2.5; g.beginPath(); cp.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      g.globalCompositeOperation = 'screen'; halo(g, 772, 1440, 110, 'rgba(255,200,120,A)', 0.6); g.globalCompositeOperation = 'source-over'; figura(g, 742, 1504, 0.82, '#040407', 4); figura(g, 796, 1506, 0.82, '#040407', 3); figura(g, 900, 1503, 0.8, '#040407', 6); g.fillStyle = '#ffe3a8'; g.beginPath(); g.arc(770, 1456, 4.5, 0, 7); g.fill();
      niebla(g, t * 1.5, 1480, 440, 0.3, 26); lluvia(g, t, 130, 0.34, 0.3); vineta(g, 0.82);
    } };
  });

  // silueta alada (un Vigilante) a contraluz: alas grandes, túnica larga; reutilizable
  function vigilante(g, x, y, k, t, brazo = 0) {
    g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#060509';
    const al = Math.sin(t * 0.8) * 0.04;
    [-1, 1].forEach(sd => { g.save(); g.scale(sd, 1); g.rotate(al); g.beginPath(); g.moveTo(20, -560); g.bezierCurveTo(160, -760, 360, -760, 420, -620); g.bezierCurveTo(330, -600, 300, -540, 340, -470); g.bezierCurveTo(260, -480, 220, -420, 250, -350); g.bezierCurveTo(170, -380, 120, -330, 120, -260); g.bezierCurveTo(70, -330, 40, -420, 20, -480); g.closePath(); g.fill(); g.restore() });
    g.beginPath(); g.moveTo(-90, 0); g.bezierCurveTo(-80, -200, -70, -400, -50, -560); g.lineTo(50, -560); g.bezierCurveTo(70, -400, 80, -200, 90, 0); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(0, -610, 38, 50, 0, 0, 7); g.fill();
    g.save(); g.translate(40, -520); g.rotate(-1.2 + brazo); g.fillRect(-12, 0, 24, 220); g.restore();
    g.restore();
  }
  function personaSil(g, x, y, k, pose = 0, t = 0) { // figura humana sencilla a contraluz (pose 0 de pie, 1 corriendo, 2 martillando)
    g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#050407';
    const c = pose === 1 ? Math.sin(t * 10) * 0.5 : 0;
    g.beginPath(); g.ellipse(0, -170, 16, 20, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(-26, -150); g.lineTo(26, -150); g.lineTo(22, -70); g.lineTo(-22, -70); g.closePath(); g.fill();
    [[-10, c], [10, -c]].forEach(([dx, a]) => { g.save(); g.translate(dx, -72); g.rotate(a); g.fillRect(-7, 0, 14, 72); g.restore() });
    if (pose === 2) { const m = Math.max(0, Math.sin(t * 5)) * 1.6; g.save(); g.translate(18, -140); g.rotate(-2.2 + m); g.fillRect(-6, 0, 12, 70); g.fillRect(-18, 62, 36, 18); g.restore() }
    else [[-24, c], [24, -c]].forEach(([dx, a]) => { g.save(); g.translate(dx, -146); g.rotate(a * 1.4 + (pose === 1 ? 0.3 : 0)); g.fillRect(-6, 0, 12, 66); g.restore() });
    g.restore();
  }

  // ---------- cine_forja: forja antigua; un Vigilante alado enseña a un herrero que martilla una espada al rojo; chispas en cada golpe ----------
  reg('cine_forja', (o, g) => {
    const pared = textura(270, 480, 7, 5, 171, v => mezcla([14, 10, 9], [58, 40, 30], v * v));
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.drawImage(pared, 0, 0, W, H);
      const fl = 0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 7.7);
      g.globalCompositeOperation = 'screen'; halo(g, 820, 1260, 900 * fl, 'rgba(255,120,40,A)', 0.45); halo(g, 820, 1300, 260, 'rgba(255,200,120,A)', 0.7); g.globalCompositeOperation = 'source-over';
      // horno
      g.fillStyle = '#120c09'; g.beginPath(); g.moveTo(640, 1500); g.lineTo(640, 1180); g.quadraticCurveTo(820, 1000, 1000, 1180); g.lineTo(1000, 1500); g.fill();
      const hg = g.createRadialGradient(820, 1320, 10, 820, 1320, 150); hg.addColorStop(0, '#fff1c0'); hg.addColorStop(0.4, '#ff9a3a'); hg.addColorStop(1, 'rgba(120,30,0,0.2)'); g.fillStyle = hg; g.beginPath(); g.ellipse(820, 1330, 130, 110 * fl, 0, 0, 7); g.fill();
      vigilante(g, 300, 1560, 1.05, t, 0.4 + Math.sin(t * 0.7) * 0.1);
      // yunque, herrero y espada al rojo
      g.fillStyle = '#0a0708'; g.beginPath(); g.moveTo(460, 1460); g.lineTo(700, 1460); g.lineTo(660, 1500); g.lineTo(620, 1500); g.lineTo(620, 1600); g.lineTo(540, 1600); g.lineTo(540, 1500); g.lineTo(500, 1500); g.closePath(); g.fill();
      g.strokeStyle = '#ff8a3a'; g.lineWidth = 8; g.shadowColor = '#ffb060'; g.shadowBlur = 24; g.beginPath(); g.moveTo(500, 1452); g.lineTo(690, 1440); g.stroke(); g.shadowBlur = 0;
      personaSil(g, 600, 1660, 1.7, 2, t);
      // chispas en cada golpe
      const fase = (t * 5 / (2 * Math.PI)) % 1, golpe = fase > 0.25 && fase < 0.55 ? 1 - (fase - 0.25) / 0.3 : 0;
      if (golpe > 0) { g.globalCompositeOperation = 'screen'; for (let i = 0; i < 40; i++) { const a = -Math.PI * (0.1 + hh(i, 1, Math.floor(t * 0.8)) * 0.8), v = 120 + hh(i, 2, 7) * 380, q = 1 - golpe; const x = 600 + Math.cos(a) * v * q, y = 1445 + Math.sin(a) * v * q + 300 * q * q; g.fillStyle = '#ffd28a'; g.globalAlpha = golpe; g.fillRect(x, y, 4, 4) } g.globalAlpha = 1; halo(g, 600, 1445, 180, 'rgba(255,200,120,A)', 0.6 * golpe); g.globalCompositeOperation = 'source-over' }
      niebla(g, t, 1100, 500, 0.15, 10); vineta(g, 0.85);
    } };
  });

  // ---------- cine_astrologo: colina de noche; un Vigilante alado señala el cielo junto a un humano y las constelaciones se van trazando en dorado ----------
  reg('cine_astrologo', (o, g) => {
    const E = estrellas(181, 260, 1300), r = R(181);
    const cons = Array.from({ length: 4 }, (_, k) => Array.from({ length: 5 }, () => [120 + k * 230 + r() * 160, 220 + r() * 760]));
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; const sk = g.createLinearGradient(0, 0, 0, 1500); sk.addColorStop(0, '#07060c'); sk.addColorStop(1, '#241a30'); g.fillStyle = sk; g.fillRect(0, 0, W, H);
      pintaEstrellas(g, E, t, 0.8);
      g.globalCompositeOperation = 'screen'; const q = Math.min(1, lt / 1.1);
      cons.forEach((c, k) => { const n = Math.floor((q * 1.2 - k * 0.15) * 5 * 1.0); g.strokeStyle = 'rgba(214,180,110,0.95)'; g.lineWidth = 3.4; g.beginPath(); c.slice(0, Math.max(0, Math.min(5, n))).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); c.forEach(([x, y], i) => { if (i < n) halo(g, x, y, 22, 'rgba(229,222,208,A)', 0.9) }) });
      g.strokeStyle = 'rgba(183,154,98,0.18)'; g.lineWidth = 2; g.beginPath(); g.arc(540, 640, 420, 0, 7); g.stroke(); g.beginPath(); g.arc(540, 640, 260, 0, 7); g.stroke(); g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#060509'; g.beginPath(); g.moveTo(0, 1560); g.quadraticCurveTo(540, 1380, W, 1560); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      vigilante(g, 360, 1500, 0.95, t, 0.2); personaSil(g, 660, 1490, 1.3, 0, t);
      niebla(g, t, 1350, 400, 0.25, 8); vineta(g, 0.8);
    } };
  });

  // ---------- cine_cosecha: trigal al anochecer; pasan las piernas de un gigante entre la niebla y su sombra seca y arrasa el trigo ----------
  reg('cine_cosecha', (o, g) => {
    const cielo = textura(270, 300, 3, 6, 191, v => mezcla([30, 20, 18], [120, 80, 50], Math.min(1, v * 1.1)));
    const r = R(191), tallos = Array.from({ length: 520 }, () => ({ x: r() * W, y: 1280 + r() * 640, h: 170 + r() * 240, f: r() * 6 })).sort((a, b) => a.y - b.y);
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; g.drawImage(cielo, 0, 0, W, 1400); halo(g, 540, 1250, 700, 'rgba(200,120,60,A)', 0.25);
      // piernas del gigante que cruzan en la niebla
      const px = -560 + lt * 230; g.fillStyle = 'rgba(8,6,10,0.92)';
      [0, 1].forEach(k => { const zx = px + k * 220 + Math.sin(t * 1.2 + k * Math.PI) * 60; g.beginPath(); g.moveTo(zx - 60, 1360); g.bezierCurveTo(zx - 70, 900, zx - 40, 400, zx - 10, -50); g.lineTo(zx + 70, -50); g.bezierCurveTo(zx + 60, 400, zx + 60, 900, zx + 50, 1360); g.closePath(); g.fill() });
      niebla(g, t, 900, 600, 0.5, 10);
      const sombra = px + 320;
      g.fillStyle = '#120d0a'; g.fillRect(0, 1320, W, 600);
      for (const s of tallos) { const seco = s.x < sombra; const sw = Math.sin(t * 2 + s.f) * (seco ? 2 : 8); const h = seco ? s.h * (0.35 + 0.2 * hh(s.x | 0, 1, 2)) : s.h;
        g.strokeStyle = seco ? '#4a3f35' : '#d4a85c'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(s.x, s.y); g.quadraticCurveTo(s.x + sw * 0.5, s.y - h * 0.6, s.x + sw, s.y - h); g.stroke();
        if (!seco) { g.fillStyle = '#f0c878'; g.beginPath(); g.ellipse(s.x + sw, s.y - h - 14, 8, 22, 0.2, 0, 7); g.fill() } }
      // granos y polvo que se lleva el viento detrás de la sombra
      g.globalCompositeOperation = 'screen'; for (let i = 0; i < 70; i++) { const x = (sombra - hh(i, 1, 4) * 500 + t * 60 * hh(i, 2, 4)) % W, y = 1250 + hh(i, 3, 4) * 500 - (t * 30 % 200); if (x > sombra || x < 0) continue; g.fillStyle = '#d8b070'; g.globalAlpha = 0.5; g.fillRect(x, y, 3, 3) } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      const sg = g.createLinearGradient(sombra - 400, 0, sombra, 0); sg.addColorStop(0, 'rgba(4,3,6,0.55)'); sg.addColorStop(1, 'rgba(4,3,6,0)'); g.fillStyle = sg; g.fillRect(0, 1250, Math.max(0, sombra), 670);
      vineta(g, 0.8);
    } };
  });

  // ---------- cine_aldea: aldea antigua de noche; las personas huyen mientras una sombra colosal la cubre y las ventanas se apagan (sin violencia explícita) ----------
  reg('cine_aldea', (o, g) => {
    const r = R(201), casas = Array.from({ length: 9 }, (_, i) => ({ x: 40 + i * 118 + r() * 30, w: 90 + r() * 50, h: 120 + r() * 90, v: r() }));
    const gente = Array.from({ length: 7 }, () => ({ x: 200 + r() * 800, v: 80 + r() * 90, k: 0.95 + r() * 0.35, f: r() * 6 }));
    const E = estrellas(203, 120, 900);
    return { draw(lt, t) {
      g.globalCompositeOperation = 'source-over'; const sk = g.createLinearGradient(0, 0, 0, 1450); sk.addColorStop(0, '#0a080e'); sk.addColorStop(0.6, '#2c1c26'); sk.addColorStop(1, '#6a3a24'); g.fillStyle = sk; g.fillRect(0, 0, W, H); pintaEstrellas(g, E, t, 0.6); g.globalCompositeOperation = 'screen'; halo(g, 540, 1420, 760, 'rgba(255,130,50,A)', 0.45 + 0.08 * Math.sin(t * 7)); g.globalCompositeOperation = 'source-over';
      // sombra colosal (mano) que desciende sobre la aldea
      const d = Math.min(1, lt / 3.2), hy = -500 + d * 900; g.fillStyle = 'rgba(4,3,6,0.96)';
      g.beginPath(); g.moveTo(180, hy - 600); g.lineTo(900, hy - 600); g.bezierCurveTo(920, hy, 860, hy + 120, 780, hy + 180);
      for (let k = 0; k < 4; k++) { const fx = 760 - k * 150; g.lineTo(fx, hy + 180); g.quadraticCurveTo(fx - 20, hy + 420, fx - 55, hy + 430); g.quadraticCurveTo(fx - 90, hy + 420, fx - 95, hy + 200) }
      g.bezierCurveTo(220, hy + 120, 160, hy, 180, hy - 600); g.fill(); g.strokeStyle = 'rgba(255,160,90,0.45)'; g.lineWidth = 4; g.shadowColor = 'rgba(255,140,60,0.8)'; g.shadowBlur = 20; g.stroke(); g.shadowBlur = 0;
      g.globalCompositeOperation = 'screen'; halo(g, 540, 1350, 600, 'rgba(255,150,70,A)', 0.25 * (1 - d * 0.6)); g.globalCompositeOperation = 'source-over';
      // casas y ventanas que se apagan
      const sue = g.createLinearGradient(0, 1420, 0, H); sue.addColorStop(0, '#3a2418'); sue.addColorStop(1, '#0a070a'); g.fillStyle = sue; g.fillRect(0, 1420, W, 500);
      for (const c of casas) { const y = 1430; g.fillStyle = '#0d0a0e'; g.fillRect(c.x, y - c.h, c.w, c.h); g.beginPath(); g.moveTo(c.x - 10, y - c.h); g.lineTo(c.x + c.w / 2, y - c.h - 60); g.lineTo(c.x + c.w + 10, y - c.h); g.fill();
        const on = c.v > d * 1.1; if (on) { g.fillStyle = '#ffb860'; g.fillRect(c.x + c.w * 0.3, y - c.h * 0.6, 18, 24); g.globalCompositeOperation = 'screen'; halo(g, c.x + c.w * 0.3 + 9, y - c.h * 0.6 + 12, 50, 'rgba(255,170,90,A)', 0.6); g.globalCompositeOperation = 'source-over' } }
      for (const p of gente) personaSil(g, ((p.x - lt * p.v) % W + W) % W, 1500 + p.k * 40, p.k, 1, t + p.f);
      niebla(g, t, 1250, 500, 0.35, 16); vineta(g, 0.9);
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
