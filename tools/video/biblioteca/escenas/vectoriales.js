// Escenarios ilustrados animados (SVG vectorial, paleta MinkSoft) para los videos.
// Uso en video.json:  "bg":"vikingo"  |  "bg":"tienda:CYBER MONDAY"  (el texto tras ":" es opcional)
// Cada escenario devuelve {svg, upd(Q, lt, t)}: Q(selector) cachea nodos, lt = segundos dentro de la escena, t = tiempo global.
(function () {
  const W = 1080, H = 1920;
  const C = { navy: '#101943', navy2: '#1B2A6B', cel: '#A9C8FF', oro: '#E8B03A' };
  const R = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 };
  const f = n => (+n).toFixed(1);
  const pts = a => a.map(p => f(p[0]) + ',' + f(p[1])).join(' ');
  const lg = (id, st, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${st.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}" stop-opacity="${s[2] ?? 1}"/>`).join('')}</linearGradient>`;
  const rg = (id, c, a = 1) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const blur = (id, s) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${s}"/></filter>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- piezas reutilizables ----------
  function stars(r, n, ymax, x0 = 0, w = W) { let h = ''; for (let i = 0; i < n; i++) h += `<circle class="tw" cx="${f(x0 + r() * w)}" cy="${f(r() * ymax)}" r="${f(0.8 + r() * 2.2)}" fill="#fff"/>`; return h }
  function twinkle(Q, t) { Q('.tw').forEach((s, i) => s.setAttribute('opacity', (0.3 + 0.65 * Math.abs(Math.sin(t * (0.6 + (i % 7) * 0.25) + i))).toFixed(2))) }
  function flakes(r, n) { let h = ''; for (let i = 0; i < n; i++) { const s = 1.5 + r() * 4.5; h += `<circle class="fk" data-x="${f(r() * W)}" data-y="${f(r() * H)}" data-v="${f(40 + s * 22)}" r="${f(s)}" fill="#fff" opacity="${f(0.45 + r() * 0.5)}"/>` } return h }
  function snowfall(Q, t) { Q('.fk').forEach((c, i) => { const x = +c.dataset.x, y = +c.dataset.y, v = +c.dataset.v; c.setAttribute('transform', `translate(${f(x + Math.sin(t * 0.9 + i) * 26)},${f((y + t * v) % (H + 40) - 20)})`) }) }
  function ridge(r, o) {
    const { base, peaks, hmin, hmax, col, snow = '#e6eeff', shade = 0.18, x0 = -120, x1 = W + 120 } = o;
    const P = [[x0, base - r() * hmin * 0.3]], pk = [], step = (x1 - x0) / peaks;
    for (let i = 0; i < peaks; i++) { const a = x0 + i * step; P.push([a + step * (0.35 + r() * 0.3), base - (hmin + r() * (hmax - hmin))]); pk.push(P.length - 1); P.push([a + step, base - r() * hmin * 0.35]) }
    let h = `<polygon points="${pts([[x0, H + 60], ...P, [x1, H + 60]])}" fill="${col}"/>`;
    pk.forEach(k => {
      const p = P[k], A = P[k - 1], B = P[k + 1];
      h += `<polygon points="${pts([p, B, [p[0] + (B[0] - p[0]) * 0.12, H + 60]])}" fill="#000" opacity="${shade}"/>`;
      if (snow) {
        const q = 0.26 + r() * 0.12, L = [p[0] + (A[0] - p[0]) * q, p[1] + (A[1] - p[1]) * q], Rt = [p[0] + (B[0] - p[0]) * q, p[1] + (B[1] - p[1]) * q], z = [];
        for (let j = 1; j < 5; j++) z.push([L[0] + (Rt[0] - L[0]) * j / 5, L[1] + (Rt[1] - L[1]) * j / 5 + (j % 2 ? 22 + r() * 18 : -4)]);
        h += `<polygon points="${pts([p, L, ...z, Rt])}" fill="${snow}"/><polygon points="${pts([p, Rt, z[z.length - 1], [p[0] + (Rt[0] - p[0]) * 0.2, p[1] + (Rt[1] - p[1]) * 0.6]])}" fill="#8fa3d9" opacity=".45"/>`;
      }
    });
    return h;
  }
  const pine = (x, y, s, col, snow) => `<g transform="translate(${f(x)},${f(y)}) scale(${f(s)})"><rect x="-7" y="-10" width="14" height="24" fill="#2a1d14"/><path d="M0,-190 L44,-112 L24,-112 L64,-50 L38,-50 L84,12 L-84,12 L-38,-50 L-64,-50 L-24,-112 L-44,-112Z" fill="${col}"/>${snow ? `<path d="M0,-190 L22,-151 L8,-146 L-6,-153 L-22,-151Z M-24,-112 L24,-112 L40,-88 L14,-94 L-4,-86 L-36,-92Z M-38,-50 L38,-50 L56,-26 L20,-32 L-6,-24 L-50,-30Z" fill="${snow}" opacity=".9"/>` : ''}</g>`;
  function aurora(id) { let h = ''; const cols = ['#7CFFB2', '#A9C8FF', '#7CFFB2']; for (let i = 0; i < 3; i++) { const y = 260 + i * 95; h += `<path class="au" d="M-250,${y} C150,${y - 150} 350,${y + 130} 600,${y - 40} S1000,${y - 170} 1350,${y + 20}" stroke="${cols[i]}" stroke-width="${80 - i * 18}" fill="none" opacity=".3" filter="url(#${id}b)"/>` } return h }
  function auroraUpd(Q, t) { Q('.au').forEach((a, i) => { a.setAttribute('transform', `translate(${f(Math.sin(t * 0.4 + i) * 60)},${f(Math.sin(t * 0.6 + i * 2) * 22)})`); a.setAttribute('opacity', f(0.2 + 0.18 * Math.sin(t * 0.9 + i * 1.7) + 0.12)) }) }
  function skyline(r, w, base, col, lit = 0.5) { let h = '', x = -20; while (x < w) { const bw = 50 + r() * 90, bh = 120 + r() * 320, y = base - bh; h += `<rect x="${f(x)}" y="${f(y)}" width="${f(bw)}" height="${f(bh + 400)}" fill="${col}"/>`; for (let wy = y + 16; wy < base - 10; wy += 30) for (let wx = x + 10; wx < x + bw - 14; wx += 22) { const q = r(); if (q < lit) h += `<rect class="wn" x="${f(wx)}" y="${f(wy)}" width="10" height="16" fill="${q < 0.08 ? C.oro : C.cel}" opacity="${f(0.3 + q * 0.6)}"/>` } x += bw + 4 + r() * 10 } return h }
  const screenText = (x, y, w, n, col, cls = 'ln') => { let h = ''; for (let i = 0; i < n; i++) h += `<rect class="${cls}" x="${x + (i % 3) * 14}" y="${y + i * 22}" width="${f(w * (0.35 + ((i * 37) % 60) / 100))}" height="9" rx="4" fill="${col}" opacity=".85"/>`; return h };
  const camOf = (lt) => `translate(540,300) scale(${f(1.03 + 0.006 * Math.min(lt, 10))}) translate(-540,-300)`;

  // ---------- montañas nevadas (y barco vikingo) ----------
  function ship(id) {
    const stripes = [...Array(9)].map((_, i) => `<rect x="${-150 + i * 34}" y="-340" width="34" height="250" fill="${i % 2 ? '#f4f1e8' : C.oro}"/>`).join('');
    const shields = [...Array(9)].map((_, i) => `<circle cx="${-160 + i * 40}" cy="-26" r="18" fill="${[C.oro, C.cel, C.navy2][i % 3]}" stroke="#2a1d14" stroke-width="4"/><circle cx="${-160 + i * 40}" cy="-26" r="4" fill="#2a1d14"/>`).join('');
    const oars = [...Array(6)].map((_, i) => `<line class="oar" x1="${-130 + i * 52}" y1="-10" x2="${-170 + i * 52}" y2="70" stroke="#4a2f18" stroke-width="6" stroke-linecap="round"/>`).join('');
    const viking = `<g transform="translate(118,-42)"><path d="M-22,-62 L22,-62 L30,0 L-30,0Z" fill="#5a3a1e"/><rect x="-15" y="-74" width="30" height="66" rx="10" fill="#8b2f2a"/><path d="M8,-60 L46,-84" stroke="#8b2f2a" stroke-width="11" stroke-linecap="round"/><circle cx="48" cy="-86" r="6" fill="#f0c49c"/><circle cx="0" cy="-92" r="17" fill="#f0c49c"/><path d="M-15,-90 Q0,-52 17,-90 Q8,-78 1,-79 Q-7,-78 -15,-90Z" fill="#d9822b"/><path d="M-19,-96 A19,19 0 0 1 19,-96 Z" fill="#9aa7c7"/><rect x="-20" y="-99" width="40" height="6" rx="3" fill="#7d8bb0"/><path d="M-17,-100 C-34,-104 -40,-122 -33,-133 C-31,-118 -24,-110 -13,-108Z" fill="#f3ead8"/><path d="M17,-100 C34,-104 40,-122 33,-133 C31,-118 24,-110 13,-108Z" fill="#f3ead8"/><circle cx="8" cy="-94" r="2.6" fill="#1a1a2e"/></g>`;
    return `<defs><clipPath id="${id}sail"><path d="M-140,-340 L140,-340 Q156,-215 140,-92 L-140,-92 Q-124,-215 -140,-340Z"/></clipPath></defs>`
      + oars + `<rect x="-6" y="-372" width="12" height="350" fill="#4a2f18"/><rect x="-165" y="-350" width="330" height="11" rx="5" fill="#4a2f18"/>`
      + `<g clip-path="url(#${id}sail)">${stripes}</g><path d="M-140,-92 L140,-92" stroke="#4a2f18" stroke-width="6"/>`
      + viking + shields
      + `<path d="M-218,-36 L218,-36 Q172,50 0,54 Q-172,50 -218,-36Z" fill="#6b4423"/><path d="M-204,-14 Q0,44 204,-14" stroke="#8a5a2b" stroke-width="5" fill="none"/><path d="M-182,8 Q0,58 182,8" stroke="#8a5a2b" stroke-width="5" fill="none"/>`
      + `<path d="M204,-36 C242,-62 226,-134 256,-164 C272,-180 300,-166 286,-150 C276,-142 266,-146 258,-132 C244,-104 254,-62 218,-22Z" fill="#6b4423"/><circle cx="272" cy="-160" r="3.5" fill="${C.oro}"/>`
      + `<path d="M-204,-36 C-242,-72 -230,-134 -262,-150 C-276,-144 -266,-130 -252,-120 C-236,-100 -246,-62 -218,-22Z" fill="#6b4423"/>`;
  }
  function mountains(o, id, viking) {
    const r = R(viking ? 17 : 7), wl = viking ? 1380 : 1430;
    let h = `<defs>${lg(id + 's', [[0, '#060b2b'], [0.55, '#15226a'], [1, '#2d4199']])}${lg(id + 'w', [[0, '#23347f'], [1, '#080e30']])}${rg(id + 'm', '#fff2c4', 0.5)}${blur(id + 'b', 18)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}s)"/>` + stars(r, 80, 950) + aurora(id);
    h += `<circle cx="830" cy="360" r="180" fill="url(#${id}m)"/><circle cx="830" cy="360" r="62" fill="#fbeec2"/><circle cx="812" cy="348" r="10" fill="#e9d79c" opacity=".7"/><circle cx="848" cy="378" r="14" fill="#e9d79c" opacity=".6"/>`;
    h += `<g class="p1">${ridge(r, { base: wl, peaks: 4, hmin: 420, hmax: 700, col: '#2b3c8f', shade: 0.2 })}</g>`;
    h += `<g class="p2">${ridge(r, { base: wl + 30, peaks: 5, hmin: 220, hmax: 440, col: '#1d2a70', shade: 0.22 })}</g>`;
    if (viking) {
      h += `<rect y="${wl}" width="${W}" height="${H - wl}" fill="url(#${id}w)"/>`;
      let rf = ''; for (let i = 0; i < 36; i++) rf += `<rect class="rf" x="${f(r() * W)}" y="${f(wl + 14 + i * 15 + r() * 8)}" width="${f(40 + r() * 120)}" height="4" rx="2" fill="${C.cel}" opacity="${f(0.1 + r() * 0.2)}"/>`;
      for (let i = 0; i < 9; i++) rf += `<rect class="rf" x="${f(790 + r() * 30)}" y="${wl + 20 + i * 30}" width="${f(30 + r() * 60)}" height="5" rx="2.5" fill="#fbeec2" opacity="${f(0.5 - i * 0.045)}"/>`;
      h += `<g>${rf}</g><g class="ship">${ship(id)}</g>`;
      h += `<path d="M-20,${wl - 20} Q140,${wl - 60} 250,${wl + 40} Q300,${wl + 260} 120,${wl + 380} L-20,${wl + 400}Z" fill="#0e1645"/><path d="M-20,${wl - 20} Q140,${wl - 60} 250,${wl + 40} Q180,${wl - 10} 60,${wl}Z" fill="#dfe8ff" opacity=".85"/>`;
      h += `<path d="M1100,${wl + 10} Q930,${wl - 30} 860,${wl + 70} Q820,${wl + 300} 1100,${wl + 440}Z" fill="#0e1645"/><path d="M1100,${wl + 10} Q930,${wl - 30} 860,${wl + 70} Q950,${wl + 20} 1100,${wl + 40}Z" fill="#dfe8ff" opacity=".85"/>`;
      h += pine(70, wl + 10, 1.0, '#0b1340', '#dfe8ff') + pine(170, wl + 60, 0.75, '#0b1340', '#dfe8ff') + pine(990, wl + 40, 1.1, '#0b1340', '#dfe8ff') + pine(900, wl + 110, 0.8, '#0b1340', '#dfe8ff');
    } else {
      h += `<g class="p3">${ridge(r, { base: wl + 70, peaks: 3, hmin: 90, hmax: 220, col: '#141d55', shade: 0.15, snow: '#cfdcff' })}</g>`;
      h += `<path d="M-20,${wl + 40} Q270,${wl - 30} 540,${wl + 40} T1100,${wl + 20} L1100,${H} L-20,${H}Z" fill="#cdd9f5"/><path d="M-20,${wl + 110} Q300,${wl + 60} 620,${wl + 130} T1100,${wl + 100} L1100,${H} L-20,${H}Z" fill="#b5c5ec"/>`;
      let pn = ''; for (let i = 0; i < 8; i++) { const left = i < 4; pn += pine(left ? 10 + i * 75 + r() * 25 : W - 290 + (i - 4) * 85 + r() * 25, wl + 60 + r() * 90, 0.8 + r() * 0.7, '#0f1847', '#e6eeff') } h += pn;
      h += `<g transform="translate(560,${wl + 80})"><rect x="-70" y="-70" width="140" height="80" fill="#5a3a1e"/><path d="M-90,-66 L0,-130 L90,-66Z" fill="#e6eeff"/><rect x="-18" y="-40" width="36" height="50" fill="#2a1d14"/><rect class="cab" x="30" y="-50" width="26" height="26" fill="${C.oro}"/><rect x="40" y="-150" width="18" height="50" fill="#3a2a1e"/><circle class="smk" cx="49" cy="-170" r="12" fill="#c7d3f0" opacity=".5"/><circle class="smk" cx="49" cy="-170" r="16" fill="#c7d3f0" opacity=".4"/></g>`;
    }
    h += `<g>${flakes(r, 110)}</g>`;
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t); auroraUpd(Q, t); snowfall(Q, t);
        Q('.p1')[0].setAttribute('transform', `translate(${f(-lt * 3)},0)`); Q('.p2')[0].setAttribute('transform', `translate(${f(-lt * 7)},0)`);
        if (viking) {
          Q('.ship')[0].setAttribute('transform', `translate(${f(330 + lt * 14)},${f(wl + 52 + Math.sin(t * 1.7) * 6)}) rotate(${f(Math.sin(t * 1.3) * 2)}) scale(1.15)`);
          Q('.rf').forEach((e, i) => e.setAttribute('transform', `translate(${f(Math.sin(t * 0.8 + i) * 18)},0)`));
          Q('.oar').forEach((e, i) => e.setAttribute('transform', `rotate(${f(Math.sin(t * 2.2) * 10)} ${-130 + i * 52} -10)`));
        } else {
          Q('.p3')[0].setAttribute('transform', `translate(${f(-lt * 10)},0)`);
          Q('.smk').forEach((e, i) => { const q = ((t * 0.5 + i * 0.5) % 1); e.setAttribute('transform', `translate(${f(q * 30)},${f(-q * 110)}) scale(${f(1 + q)})`); e.setAttribute('opacity', f(0.5 * (1 - q))) });
          Q('.cab')[0].setAttribute('opacity', f(0.8 + 0.2 * Math.sin(t * 7)));
        }
      }
    };
  }

  // ---------- oficina (de noche, años 2000) ----------
  function oficina(o, id) {
    const r = R(11); const wx = 90, wy = 240, ww = 640, wh = 690;
    let h = `<defs>${lg(id + 'wall', [[0, '#1f2d75'], [1, '#141d55']])}${lg(id + 'sky', [[0, '#0a1035'], [1, '#2c4096']])}${lg(id + 'cone', [[0, '#ffd27a', 0.45], [1, '#ffd27a', 0]])}${rg(id + 'g', '#7fd3ff', 0.4)}${blur(id + 'b', 10)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}wall)"/>`;
    for (let x = 0; x < W; x += 180) h += `<rect x="${x}" y="0" width="3" height="1330" fill="#2a3a8c" opacity=".55"/>`;
    h += `<rect x="110" y="40" width="360" height="16" rx="8" fill="#e6eeff"/><rect x="610" y="40" width="360" height="16" rx="8" fill="#e6eeff"/><rect x="90" y="52" width="900" height="70" fill="#e6eeff" opacity=".1" filter="url(#${id}b)"/>`;
    h += `<rect x="${wx - 18}" y="${wy - 18}" width="${ww + 36}" height="${wh + 36}" rx="10" fill="#0b1340"/><svg x="${wx}" y="${wy}" width="${ww}" height="${wh}" viewBox="0 0 ${ww} ${wh}"><rect width="${ww}" height="${wh}" fill="url(#${id}sky)"/>${stars(r, 30, 300, 0, ww)}<circle cx="500" cy="120" r="40" fill="#fbeec2"/><g class="city">${skyline(r, ww * 2, wh + 10, '#121b52', 0.45)}</g></svg>`;
    h += `<rect x="${wx + ww / 2 - 7}" y="${wy}" width="14" height="${wh}" fill="#0b1340"/><rect x="${wx}" y="${wy + wh / 2 - 7}" width="${ww}" height="14" fill="#0b1340"/><rect x="${wx - 30}" y="${wy + wh + 12}" width="${ww + 60}" height="22" rx="6" fill="#2a3a8c"/>`;
    h += `<g transform="translate(905,330)"><circle r="92" fill="#0b1340"/><circle r="80" fill="#eef3ff"/>${[...Array(12)].map((_, i) => `<rect x="-3" y="-74" width="6" height="${i % 3 ? 10 : 18}" fill="${C.navy}" transform="rotate(${i * 30})"/>`).join('')}<rect class="hh" x="-5" y="-42" width="10" height="46" rx="5" fill="${C.navy}"/><rect class="mh" x="-3" y="-64" width="6" height="68" rx="3" fill="${C.oro}"/><circle r="8" fill="${C.navy}"/></g>`;
    h += `<g transform="translate(805,500)"><rect width="210" height="290" rx="8" fill="#0b1340"/><rect x="14" y="14" width="182" height="262" fill="#eef3ff"/><rect x="30" y="34" width="110" height="12" rx="6" fill="${C.navy2}"/>${[0.5, 0.75, 0.6, 0.95].map((v, i) => `<rect class="pb" x="${34 + i * 38}" y="${250 - 170 * v}" width="26" height="${170 * v}" fill="${i === 3 ? C.oro : '#5b7fd6'}"/>`).join('')}<rect x="28" y="252" width="154" height="4" fill="${C.navy2}"/></g>`;
    h += `<polygon points="120,890 30,1330 330,1330" fill="url(#${id}cone)"/><path d="M60,1330 L150,1330 L130,1312 L80,1312Z" fill="#2a3a8c"/><path d="M105,1312 L60,1010 L130,900" stroke="#2a3a8c" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M90,870 L180,860 L170,930 L110,940Z" fill="${C.oro}"/>`;
    h += `<rect x="0" y="1330" width="${W}" height="40" fill="#3a4fb0"/><rect x="0" y="1370" width="${W}" height="560" fill="#0c1440"/><rect x="620" y="1410" width="380" height="140" rx="10" fill="#141d55"/><rect x="780" y="1470" width="60" height="10" rx="5" fill="#2a3a8c"/>`;
    h += `<ellipse cx="460" cy="1150" rx="320" ry="240" fill="url(#${id}g)"/><rect x="260" y="980" width="400" height="310" rx="28" fill="#d8deef"/><rect x="288" y="1008" width="344" height="236" rx="16" fill="#06122e"/><svg x="300" y="1018" width="320" height="216" viewBox="0 0 320 216"><g class="scr">${screenText(8, 10, 280, 20, '#7CFFB2')}</g></svg><circle cx="620" cy="1268" r="6" fill="#7CFFB2" class="pled"/><path d="M400,1290 L520,1290 L545,1330 L375,1330Z" fill="#b9c2dd"/><rect x="300" y="1334" width="330" height="22" rx="7" fill="#c9d1e8"/>`;
    h += `<path d="M736,1248 L800,1248 L796,1330 L740,1330Z" fill="${C.oro}"/><path d="M800,1264 q32,0 32,26 q0,26 -34,24" stroke="${C.oro}" stroke-width="10" fill="none"/>${[0, 1, 2].map(i => `<path class="st" d="M${752 + i * 16},1230 q-12,-20 0,-40 q12,-20 0,-40" stroke="#e6eeff" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}`;
    h += `<g transform="translate(930,1330)"><path d="M-48,-80 L48,-80 L36,0 L-36,0Z" fill="#2f3f9c"/>${[-60, -30, 0, 30, 60].map((a, i) => `<ellipse class="lf" cx="0" cy="-150" rx="20" ry="70" fill="${i % 2 ? '#3fbf8a' : '#2fa077'}" transform="rotate(${a} 0 -80)"/>`).join('')}</g>`;
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        Q('.city')[0].setAttribute('transform', `translate(${f(-((t * 12) % ww))},0)`);
        Q('.mh')[0].setAttribute('transform', `rotate(${f(t * 36)})`); Q('.hh')[0].setAttribute('transform', `rotate(${f(t * 3 + 120)})`);
        Q('.scr')[0].setAttribute('transform', `translate(0,${f(-((t * 40) % 220))})`);
        Q('.st').forEach((e, i) => { const q = (t * 0.7 + i * 0.33) % 1; e.setAttribute('transform', `translate(0,${f(-q * 50)})`); e.setAttribute('opacity', f(0.6 * Math.sin(q * Math.PI))) });
        Q('.pled')[0].setAttribute('opacity', Math.floor(t * 2) % 2 ? 1 : 0.3);
        Q('.lf').forEach((e, i) => { const a = [-60, -30, 0, 30, 60][i]; e.setAttribute('transform', `rotate(${f(a + Math.sin(t * 1.4 + i) * 4)} 0 -80)`) });
        Q('.pb').forEach((e, i) => e.setAttribute('opacity', f(0.75 + 0.25 * Math.sin(t * 2 + i))));
      }
    };
  }

  // ---------- sala de casa de noche (con router wifi) ----------
  function casa(o, id) {
    const r = R(23);
    let h = `<defs>${lg(id + 'wall', [[0, '#22307a'], [1, '#141d52']])}${lg(id + 'sky', [[0, '#070c2e'], [1, '#24378a']])}${rg(id + 'lamp', '#ffd27a', 0.55)}${rg(id + 'scr', '#A9C8FF', 0.5)}<pattern id="${id}pt" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M30,10 L40,30 L30,50 L20,30Z" fill="#fff" opacity=".035"/></pattern></defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}wall)"/><rect width="${W}" height="1400" fill="url(#${id}pt)"/>`;
    h += `<rect x="580" y="240" width="420" height="620" rx="8" fill="#0b1340"/><svg x="596" y="256" width="388" height="588" viewBox="0 0 388 588"><rect width="388" height="588" fill="url(#${id}sky)"/>${stars(r, 30, 380, 0, 388)}<circle cx="290" cy="110" r="44" fill="#fbeec2"/><path d="M0,520 L60,470 L120,520 L120,588 L0,588Z M150,500 L230,440 L310,500 L310,588 L150,588Z M320,530 L388,480 L388,588 L320,588Z" fill="#0d1543"/><rect class="hw" x="190" y="520" width="26" height="30" fill="${C.oro}"/><rect class="hw" x="40" y="535" width="22" height="26" fill="${C.oro}"/></svg><rect x="782" y="256" width="16" height="588" fill="#0b1340"/>`;
    h += `<path class="cu" d="M560,220 L640,220 Q620,560 660,900 L560,900Z" fill="#b98a2a"/><path class="cu2" d="M1020,220 L940,220 Q960,560 920,900 L1020,900Z" fill="#b98a2a"/><rect x="540" y="210" width="500" height="18" rx="9" fill="#3a2a1e"/>`;
    h += `<g transform="translate(110,330)"><rect width="320" height="230" rx="8" fill="#0b1340"/><rect x="14" y="14" width="292" height="202" fill="#2c4096"/><circle cx="230" cy="70" r="26" fill="${C.oro}"/><path d="M14,216 L110,110 L170,170 L210,130 L306,216Z" fill="#1b2a6b"/><path d="M110,110 L130,132 L118,140 L100,128Z" fill="#e6eeff"/></g>`;
    h += `<rect x="110" y="900" width="340" height="16" rx="6" fill="#3a2a1e"/><g transform="translate(200,848)"><rect width="170" height="52" rx="12" fill="#e6eeff"/><rect x="18" y="-50" width="8" height="54" rx="4" fill="#c9d1e8"/><rect x="144" y="-50" width="8" height="54" rx="4" fill="#c9d1e8"/>${[0, 1, 2, 3].map(i => `<circle class="led" cx="${44 + i * 26}" cy="26" r="6" fill="${i === 0 ? '#7CFFB2' : C.oro}"/>`).join('')}${[0, 1, 2].map(i => `<path class="wf" d="M${85 - 30 - i * 26},${-40 - i * 22} A${40 + i * 36},${40 + i * 36} 0 0 1 ${85 + 30 + i * 26},${-40 - i * 22}" stroke="${C.cel}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
    h += `<circle cx="150" cy="700" r="260" fill="url(#${id}lamp)"/><rect x="144" y="700" width="12" height="720" fill="#3a2a1e"/><path d="M90,620 L210,620 L240,720 L60,720Z" fill="${C.oro}"/><ellipse cx="150" cy="1420" rx="60" ry="12" fill="#3a2a1e"/>`;
    h += `<rect x="0" y="1390" width="${W}" height="540" fill="#0f1747"/>${[...Array(8)].map((_, i) => `<rect x="0" y="${1430 + i * 60}" width="${W}" height="3" fill="#1b2a6b"/>`).join('')}<ellipse cx="560" cy="1560" rx="470" ry="90" fill="${C.oro}" opacity=".18"/>`;
    h += `<rect x="190" y="1060" width="760" height="240" rx="50" fill="#2d3f95"/><rect x="150" y="1240" width="840" height="150" rx="40" fill="#3a4fb0"/><rect x="120" y="1150" width="110" height="240" rx="45" fill="#2d3f95"/><rect x="910" y="1150" width="110" height="240" rx="45" fill="#2d3f95"/><rect x="250" y="1125" width="190" height="150" rx="30" fill="${C.oro}" transform="rotate(-8 345 1200)"/><rect x="700" y="1125" width="190" height="150" rx="30" fill="${C.cel}" transform="rotate(7 795 1200)"/><rect x="200" y="1385" width="20" height="40" fill="#0b1340"/><rect x="920" y="1385" width="20" height="40" fill="#0b1340"/>`;
    h += `<rect x="330" y="1530" width="420" height="24" rx="10" fill="#3a2a1e"/><ellipse cx="540" cy="1460" rx="200" ry="90" fill="url(#${id}scr)"/><path d="M440,1530 L640,1530 L655,1545 L425,1545Z" fill="#c9d1e8"/><path d="M455,1528 L470,1430 L610,1430 L625,1528Z" fill="#d8deef"/><path d="M470,1520 L482,1442 L598,1442 L612,1520Z" fill="#06122e"/><path class="scrl" d="M490,1500 L590,1500 M494,1484 L560,1484 M498,1468 L580,1468" stroke="${C.cel}" stroke-width="6" stroke-linecap="round"/>`;
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        Q('.led').forEach((e, i) => e.setAttribute('opacity', ((Math.floor(t * 6) + i * 3) % 5) > 1 ? 1 : 0.25));
        Q('.wf').forEach((e, i) => { const q = ((t * 1.2 - i * 0.25) % 1 + 1) % 1; e.setAttribute('opacity', f(q < 0.6 ? 1 - q : 0.15)) });
        Q('.cu')[0].setAttribute('transform', `skewX(${f(Math.sin(t * 0.8) * 1.5)})`); Q('.cu2')[0].setAttribute('transform', `skewX(${f(Math.sin(t * 0.8 + 1) * -1.5)})`);
        Q('.scrl')[0].setAttribute('opacity', f(0.6 + 0.4 * Math.sin(t * 3)));
        Q('.hw').forEach((e, i) => e.setAttribute('opacity', (Math.floor(t * 0.5) + i) % 3 ? 1 : 0.2));
      }
    };
  }

  // ---------- fachada de tienda con letrero de neón ----------
  function tienda(o, id) {
    const r = R(31); const txt = esc((o.arg || 'OFERTAS').toUpperCase());
    const fs = Math.min(90, Math.floor(520 / Math.max(4, txt.length) * 1.6));
    let h = `<defs>${lg(id + 'sky', [[0, '#070c2e'], [1, '#1b2a6b']])}${lg(id + 'in', [[0, '#3a4fb0'], [1, '#24378a']])}${rg(id + 'warm', '#ffd27a', 0.5)}${rg(id + 'sl', '#ffd27a', 0.6)}${blur(id + 'b', 12)}<clipPath id="${id}aw"><rect x="60" y="300" width="960" height="120"/></clipPath></defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/>${stars(r, 25, 120)}<rect x="30" y="60" width="1020" height="1390" fill="#1B2A6B"/>`;
    for (let y = 80; y < 1440; y += 36) h += `<rect x="30" y="${y}" width="1020" height="2" fill="#24317a"/>`;
    h += `<rect x="250" y="168" width="580" height="112" rx="22" fill="#0b1340" stroke="#2a3a8c" stroke-width="5"/><text class="neg" x="540" y="${220 + fs * 0.36}" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="${fs}" fill="${C.oro}" filter="url(#${id}b)" opacity=".8">${txt}</text><text class="neo" x="540" y="${220 + fs * 0.36}" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="${fs}" fill="#fff4d6" stroke="${C.oro}" stroke-width="3">${txt}</text>`;
    h += `<g clip-path="url(#${id}aw)">${[...Array(14)].map((_, i) => `<rect x="${60 + i * 69}" y="300" width="69" height="120" fill="${i % 2 ? '#f4f1e8' : C.oro}"/>`).join('')}</g>${[...Array(14)].map((_, i) => `<path d="M${60 + i * 69},418 a34.5,28 0 0 0 69,0Z" fill="${i % 2 ? '#f4f1e8' : C.oro}"/>`).join('')}<rect x="50" y="290" width="980" height="16" rx="8" fill="#0b1340"/>`;
    h += `<rect x="80" y="470" width="920" height="960" rx="10" fill="#0b1340"/><rect x="96" y="486" width="888" height="928" fill="url(#${id}in)"/><ellipse cx="540" cy="800" rx="460" ry="420" fill="url(#${id}warm)"/>`;
    const shelf = (y) => { let s = `<rect x="96" y="${y}" width="888" height="12" fill="#0b1340"/>`, x = 120; while (x < 900) { const k = Math.floor(r() * 3), w = 60 + r() * 60; if (k === 0) { const hh = 50 + r() * 70; s += `<rect x="${f(x)}" y="${f(y - hh)}" width="${f(w)}" height="${f(hh)}" rx="6" fill="${[C.cel, '#e6eeff', '#5b7fd6'][Math.floor(r() * 3)]}"/><rect x="${f(x + 10)}" y="${f(y - hh + 12)}" width="${f(w - 20)}" height="10" rx="5" fill="${C.navy2}" opacity=".5"/>` } else if (k === 1) { s += `<path d="M${f(x)},${y} L${f(x + 8)},${y - 90} L${f(x + w - 8)},${y - 90} L${f(x + w)},${y}Z" fill="${C.oro}"/><path d="M${f(x + w * 0.3)},${y - 90} q${f(w * 0.2)},-40 ${f(w * 0.4)},0" stroke="#0b1340" stroke-width="6" fill="none"/>` } else { s += `<rect x="${f(x)}" y="${y - 40}" width="${f(w)}" height="40" rx="18" fill="#f4f1e8"/><rect x="${f(x)}" y="${y - 14}" width="${f(w)}" height="14" rx="6" fill="${C.navy}"/>` } x += w + 18 } return s };
    h += shelf(760) + shelf(1060) + shelf(1400);
    h += [[180, 520], [900, 530]].map(([x, y], i) => `<g class="tag" data-x="${x}" data-y="${y}"><line x1="0" y1="-40" x2="0" y2="0" stroke="#e6eeff" stroke-width="3"/><path d="M-40,0 L40,0 L40,60 L0,84 L-40,60Z" fill="${i === 1 ? '#ff5a5a' : C.oro}"/><text x="0" y="52" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="40" fill="#fff">%</text></g>`).join('');
    h += `<path class="gl" d="M180,486 L300,486 L140,1414 L20,1414Z" fill="#fff" opacity=".06"/><path class="gl" d="M420,486 L470,486 L310,1414 L260,1414Z" fill="#fff" opacity=".05"/>`;
    h += `<rect x="0" y="1430" width="${W}" height="500" fill="#0c1238"/><rect x="0" y="1430" width="${W}" height="14" fill="#24317a"/><rect x="1030" y="1000" width="14" height="540" fill="#0b1340"/><circle cx="1037" cy="1010" r="170" fill="url(#${id}sl)"/><rect x="1016" y="994" width="42" height="14" rx="6" fill="#ffe6a6"/>`;
    h += `<g transform="translate(160,1560)"><path d="M0,0 L10,-120 L120,-120 L130,0Z" fill="${C.oro}"/><path d="M38,-120 q27,-50 54,0" stroke="#0b1340" stroke-width="8" fill="none"/><path d="M110,10 L118,-90 L210,-90 L218,10Z" fill="${C.cel}"/><path d="M142,-90 q22,-40 44,0" stroke="#0b1340" stroke-width="7" fill="none"/></g>`;
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        const fl = (Math.floor(t * 8) % 23 === 0) ? 0.35 : 1; Q('.neo')[0].setAttribute('opacity', fl); Q('.neg')[0].setAttribute('opacity', f((0.55 + 0.3 * Math.sin(t * 4)) * fl));
        Q('.tag').forEach((e, i) => e.setAttribute('transform', `translate(${e.dataset.x},${e.dataset.y}) rotate(${f(Math.sin(t * 1.8 + i * 1.3) * 9)} 0 -40)`));
        Q('.gl').forEach((e, i) => e.setAttribute('transform', `translate(${f(((t * 90 + i * 300) % 1300) - 300)},0)`));
      }
    };
  }

  // ---------- bodega / centro logístico con banda y dron ----------
  function bodega(o, id) {
    const r = R(41);
    let h = `<defs>${lg(id + 'wall', [[0, '#1a2563'], [1, '#121a4e']])}${lg(id + 'cone', [[0, '#e6eeff', 0.3], [1, '#e6eeff', 0]])}<pattern id="${id}hz" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="30" height="60" fill="${C.oro}"/><rect x="30" width="30" height="60" fill="#0b1340"/></pattern></defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}wall)"/><rect x="0" y="80" width="${W}" height="110" fill="${C.cel}" opacity=".12"/>${[...Array(9)].map((_, i) => `<rect x="${i * 126}" y="80" width="10" height="110" fill="#121a4e"/>`).join('')}`;
    for (const x of [30, 380, 730]) h += `<rect x="${x}" y="330" width="18" height="950" fill="#2f3f9c"/><rect x="${x + 302}" y="330" width="18" height="950" fill="#2f3f9c"/>`;
    for (const y of [520, 740, 960, 1180]) {
      h += `<rect x="30" y="${y}" width="1020" height="16" fill="${C.oro}"/>`;
      let x = 50; while (x < 1030) { const w = 70 + r() * 90, hh = 60 + r() * 110; if (x + w > 1040) break; const c = ['#c98a4b', '#b8783c', '#d9a066'][Math.floor(r() * 3)]; h += `<rect x="${f(x)}" y="${f(y - hh)}" width="${f(w)}" height="${f(hh)}" fill="${c}"/><rect x="${f(x + w / 2 - 6)}" y="${f(y - hh)}" width="12" height="${f(hh)}" fill="#e8c48a" opacity=".6"/>${r() > 0.6 ? `<rect x="${f(x + 10)}" y="${f(y - hh * 0.55)}" width="${f(w * 0.35)}" height="${f(hh * 0.25)}" fill="#f4f1e8"/>` : ''}`; x += w + 8 + r() * 14 }
    }
    for (const x of [200, 540, 880]) h += `<g class="lamp" data-x="${x}"><line x1="0" y1="0" x2="0" y2="230" stroke="#0b1340" stroke-width="4"/><path d="M-50,280 L50,280 L30,230 L-30,230Z" fill="#2f3f9c"/><polygon points="-45,280 45,280 170,820 -170,820" fill="url(#${id}cone)"/><ellipse cx="0" cy="282" rx="40" ry="8" fill="#fff6d6"/></g>`;
    h += `<rect x="0" y="1290" width="${W}" height="640" fill="#0f1747"/><rect x="0" y="1520" width="${W}" height="36" fill="url(#${id}hz)" opacity=".8"/>`;
    h += `<rect x="-20" y="1320" width="1120" height="46" rx="23" fill="#0b1340"/>${[...Array(12)].map((_, i) => `<circle class="rol" cx="${20 + i * 94}" cy="1343" r="16" fill="#2a3a8c" stroke="#3b52b8" stroke-width="4" stroke-dasharray="10 6"/>`).join('')}${[100, 400, 700, 1000].map(x => `<rect x="${x}" y="1366" width="18" height="150" fill="#2a3a8c"/>`).join('')}`;
    h += [...Array(5)].map((_, i) => { const w = 90 + (i % 3) * 30, hh = 80 + (i % 2) * 40; return `<g class="cb" data-x="${i * 280}"><rect x="0" y="${-hh}" width="${w}" height="${hh}" fill="${i % 2 ? '#c98a4b' : '#d9a066'}"/><rect x="${w / 2 - 6}" y="${-hh}" width="12" height="${hh}" fill="#e8c48a" opacity=".7"/><rect x="10" y="${-hh / 2}" width="${w * 0.35}" height="${hh * 0.25}" fill="#f4f1e8"/></g>` }).join('');
    h += `<g class="dr"><rect x="-60" y="-14" width="120" height="28" rx="14" fill="#e6eeff"/><rect x="-20" y="-6" width="40" height="12" rx="6" fill="${C.cel}"/>${[-90, 90].map(x => `<line x1="0" y1="0" x2="${x}" y2="-22" stroke="#e6eeff" stroke-width="8"/><ellipse class="rt" cx="${x}" cy="-28" rx="48" ry="7" fill="${C.cel}" opacity=".8"/>`).join('')}<line x1="0" y1="14" x2="0" y2="50" stroke="#e6eeff" stroke-width="4"/><rect x="-38" y="50" width="76" height="60" fill="#d9a066"/><rect x="-6" y="50" width="12" height="60" fill="#e8c48a"/></g>`;
    return {
      svg: h, upd(Q, lt, t) {
        Q('.lamp').forEach((e, i) => e.setAttribute('transform', `translate(${e.dataset.x},0) rotate(${f(Math.sin(t * 0.9 + i) * 2.5)})`));
        Q('.cb').forEach((e) => e.setAttribute('transform', `translate(${f(((+e.dataset.x + t * 120) % 1400) - 200)},1320)`));
        Q('.rol').forEach((e, i) => e.setAttribute('stroke-dashoffset', f(-t * 60)));
        const x = ((t * 120) % 1500) - 200; Q('.dr')[0].setAttribute('transform', `translate(${f(x)},${f(250 + Math.sin(t * 1.6) * 22)}) rotate(${f(Math.sin(t * 1.6) * 3)})`);
        Q('.rt').forEach((e, i) => e.setAttribute('rx', f(10 + 40 * Math.abs(Math.sin(t * 40 + i)))));
      }
    };
  }

  // ---------- espacio: Tierra, satélite y estrellas ----------
  function espacio(o, id) {
    const r = R(53);
    let h = `<defs>${lg(id + 'bg', [[0, '#03061c'], [1, '#101943']])}${lg(id + 'e', [[0, '#3d7be0'], [0.5, '#1d47a8'], [1, '#0d2160']])}${rg(id + 'n1', '#6a4fc8', 0.45)}${rg(id + 'n2', C.cel, 0.3)}${rg(id + 'n3', C.oro, 0.18)}${blur(id + 'b', 22)}<clipPath id="${id}ec"><circle cx="540" cy="2420" r="1160"/></clipPath></defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}bg)"/><ellipse cx="250" cy="500" rx="520" ry="300" fill="url(#${id}n1)"/><ellipse cx="850" cy="900" rx="480" ry="320" fill="url(#${id}n2)"/><ellipse cx="600" cy="300" rx="400" ry="200" fill="url(#${id}n3)"/>${stars(r, 150, H)}`;
    h += `<g transform="translate(860,330)"><circle r="80" fill="#c9d1e8"/><circle cx="-24" cy="-18" r="16" fill="#a9b3cf"/><circle cx="22" cy="20" r="22" fill="#a9b3cf"/><circle cx="30" cy="-30" r="9" fill="#a9b3cf"/><circle r="80" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3"/></g>`;
    h += `<line class="ss" x1="0" y1="0" x2="160" y2="60" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
    h += `<circle cx="540" cy="2420" r="1180" fill="none" stroke="${C.cel}" stroke-width="40" opacity=".55" filter="url(#${id}b)"/><circle cx="540" cy="2420" r="1160" fill="url(#${id}e)"/>`;
    let land = ''; for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const x = k * 1400 + i * 160 + r() * 60, y = 1300 + r() * 380; land += `<path d="M${f(x)},${f(y)} q${f(60 + r() * 80)},-${f(40 + r() * 50)} ${f(160 + r() * 100)},0 q${f(30 + r() * 40)},${f(50 + r() * 60)} -${f(60 + r() * 60)},${f(90 + r() * 80)} q-${f(90 + r() * 60)},${f(20 + r() * 30)} -${f(120 + r() * 60)},-${f(80 + r() * 60)}Z" fill="#5fd0a0" opacity=".55"/>` }
    let cl = ''; for (let i = 0; i < 14; i++) cl += `<ellipse cx="${f(r() * 2800)}" cy="${f(1290 + r() * 420)}" rx="${f(60 + r() * 110)}" ry="${f(10 + r() * 14)}" fill="#fff" opacity=".35"/>`;
    let lights = ''; for (let i = 0; i < 70; i++) lights += `<circle cx="${f(r() * 2800)}" cy="${f(1500 + r() * 400)}" r="${f(1.5 + r() * 2.5)}" fill="${C.oro}" opacity=".8"/>`;
    h += `<g clip-path="url(#${id}ec)"><g class="land">${land}${lights}</g><g class="clouds">${cl}</g></g>`;
    h += `<g class="sat"><rect x="-26" y="-20" width="52" height="40" rx="6" fill="${C.oro}"/><rect x="-14" y="-28" width="28" height="10" fill="#c9d1e8"/><rect x="-130" y="-16" width="96" height="32" fill="#2c4fb5" stroke="${C.cel}" stroke-width="3"/><rect x="34" y="-16" width="96" height="32" fill="#2c4fb5" stroke="${C.cel}" stroke-width="3"/>${[-106, -82, -58, 58, 82, 106].map(x => `<line x1="${x}" y1="-16" x2="${x}" y2="16" stroke="${C.cel}" stroke-width="2"/>`).join('')}<line x1="-34" y1="0" x2="34" y2="0" stroke="#c9d1e8" stroke-width="4"/><path d="M0,20 L0,40 M-14,52 A20,20 0 0 0 14,52" stroke="#e6eeff" stroke-width="4" fill="none"/><circle class="sl" cx="0" cy="-34" r="5" fill="#ff5a5a"/></g>`;
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        Q('.land')[0].setAttribute('transform', `translate(${f(-((t * 18) % 1400))},0)`); Q('.clouds')[0].setAttribute('transform', `translate(${f(-((t * 30) % 1400))},0)`);
        const a = t * 0.32; Q('.sat')[0].setAttribute('transform', `translate(${f(540 + 520 * Math.cos(a))},${f(820 + 200 * Math.sin(a))}) rotate(${f(-20 + Math.sin(a) * 15)}) scale(${f(1.05 + 0.25 * Math.sin(a))})`);
        Q('.sl')[0].setAttribute('opacity', Math.floor(t * 2) % 2 ? 1 : 0.2);
        const q = (t % 5) / 1.2; const ss = Q('.ss')[0]; ss.setAttribute('opacity', q < 1 ? f(1 - q) : 0); ss.setAttribute('transform', `translate(${f(80 + q * 500)},${f(140 + q * 190)})`);
      }
    };
  }

  // ---------- fondo del mar con cable submarino ----------
  function oceano(o, id) {
    const r = R(61);
    let h = `<defs>${lg(id + 'w', [[0, '#2a6ad6'], [0.45, '#163a9a'], [1, '#081040']])}${lg(id + 'ray', [[0, '#fff', 0.22], [1, '#fff', 0]])}${blur(id + 'b', 10)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}w)"/>`;
    h += [80, 330, 560, 800].map((x, i) => `<polygon class="ray" points="${x},-20 ${x + 120},-20 ${x + 320},1500 ${x + 120},1500" fill="url(#${id}ray)" opacity=".6"/>`).join('');
    h += `<g class="wh" opacity=".22"><path d="M0,0 C80,-70 300,-80 420,-20 C470,0 500,-10 540,-50 L560,-40 L530,20 L560,70 L540,80 C500,40 470,40 420,50 C300,110 90,90 0,0Z" fill="#0b1652"/><circle cx="70" cy="-10" r="6" fill="#9fb3e6"/></g>`;
    let fish = ''; for (let i = 0; i < 14; i++) { const s = 0.6 + r() * 0.8, c = [C.oro, C.cel, '#f4f1e8'][i % 3]; fish += `<g class="fish" data-x="${f(r() * 1300)}" data-y="${f(300 + r() * 1000)}" data-v="${f(40 + r() * 70)}" data-s="${f(s)}"><ellipse cx="0" cy="0" rx="34" ry="16" fill="${c}"/><path d="M-30,0 L-56,-16 L-56,16Z" fill="${c}"/><circle cx="18" cy="-4" r="3.5" fill="#0b1340"/></g>` } h += fish;
    h += `<path d="M-20,1560 Q200,1500 420,1560 T860,1550 T1100,1540 L1100,${H} L-20,${H}Z" fill="#1a2766"/><path d="M-20,1640 Q260,1590 560,1650 T1100,1630 L1100,${H} L-20,${H}Z" fill="#141d55"/>`;
    h += [[120, 1600, 90, 40], [880, 1590, 120, 50], [520, 1660, 70, 30]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#0e1645"/>`).join('');
    h += [60, 200, 330, 760, 920, 1010].map((x, i) => `<path class="sw" data-x="${x}" d="M0,0 C-30,-90 30,-170 0,-260 C-26,-330 20,-380 0,-440" stroke="${i % 2 ? '#2fae8a' : '#3fbf8a'}" stroke-width="16" fill="none" stroke-linecap="round"/>`).join('');
    h += [[250, 1580], [680, 1600]].map(([x, y]) => `<g transform="translate(${x},${y})"><path d="M0,0 L0,-120 M0,-60 L-40,-110 M0,-80 L36,-130 M-40,-110 L-50,-150 M36,-130 L30,-170" stroke="${C.oro}" stroke-width="14" stroke-linecap="round" fill="none"/></g>`).join('');
    const cab = 'M-60,1612 C260,1570 600,1680 1140,1600';
    h += `<path d="${cab}" stroke="#05091f" stroke-width="26" fill="none"/><path d="${cab}" stroke="#2f3f9c" stroke-width="12" fill="none"/><path class="cp" d="${cab}" stroke="${C.oro}" stroke-width="10" fill="none" stroke-linecap="round"/><path class="cp2" d="${cab}" stroke="${C.cel}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    let bub = ''; for (let i = 0; i < 30; i++) bub += `<circle class="bb" data-x="${f(r() * W)}" data-y="${f(r() * H)}" data-v="${f(50 + r() * 90)}" r="${f(4 + r() * 10)}" fill="none" stroke="#e6eeff" stroke-width="2.5" opacity=".5"/>`; h += bub;
    return {
      svg: h, upd(Q, lt, t) {
        Q('.ray').forEach((e, i) => e.setAttribute('transform', `skewX(${f(Math.sin(t * 0.5 + i) * 4)})`));
        Q('.fish').forEach((e, i) => { const x = ((+e.dataset.x + t * +e.dataset.v) % 1300) - 110; e.setAttribute('transform', `translate(${f(x)},${f(+e.dataset.y + Math.sin(t * 1.5 + i) * 18)}) scale(${e.dataset.s})`) });
        Q('.wh')[0].setAttribute('transform', `translate(${f(((t * 25) % 1800) - 600)},${f(700 + Math.sin(t * 0.5) * 30)}) scale(1.3)`);
        Q('.sw').forEach((e, i) => e.setAttribute('transform', `translate(${e.dataset.x},${1600 + (i % 3) * 10}) rotate(${f(Math.sin(t * 1.2 + i) * 6)})`));
        Q('.bb').forEach((e) => { const y = ((+e.dataset.y - t * +e.dataset.v) % H + H) % H; e.setAttribute('transform', `translate(${f(+e.dataset.x + Math.sin(t * 2 + y / 100) * 10)},${f(y)})`) });
        const cp = Q('.cp')[0], cp2 = Q('.cp2')[0]; if (!cp._l) { cp._l = cp.getTotalLength() } const L = cp._l;
        cp.style.strokeDasharray = `70 ${L}`; cp.style.strokeDashoffset = f(70 - ((t * 420) % (L + 70)));
        cp2.style.strokeDasharray = `40 ${L}`; cp2.style.strokeDashoffset = f(40 - ((t * 420 + L / 2) % (L + 70)));
      }
    };
  }

  // ---------- bóveda de seguridad (ciberseguridad) ----------
  function boveda(o, id) {
    let h = `<defs>${lg(id + 'wall', [[0, '#1c2866'], [1, '#111a4c']])}${lg(id + 'fl', [[0, '#1b2a6b'], [1, '#080e30']])}${rg(id + 'g', C.oro, 0.35)}${blur(id + 'b', 6)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}wall)"/>`;
    for (let y = 0; y < 1460; y += 240) for (let x = 0; x < W; x += 270) h += `<rect x="${x + 6}" y="${y + 6}" width="258" height="228" rx="8" fill="#1a2560" stroke="#24317a" stroke-width="3"/>${[[18, 18], [246, 18], [18, 216], [246, 216]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="5" fill="#2f3f9c"/>`).join('')}`;
    h += `<rect x="0" y="1460" width="${W}" height="460" fill="url(#${id}fl)"/>`;
    h += `<circle cx="540" cy="780" r="560" fill="url(#${id}g)"/><g transform="translate(540,780)" opacity=".95"><rect x="380" y="-260" width="80" height="120" rx="12" fill="#24317a"/><rect x="380" y="140" width="80" height="120" rx="12" fill="#24317a"/><circle r="430" fill="#0b1340"/><circle r="410" fill="#2f3f9c" stroke="#3b52b8" stroke-width="10"/><circle r="330" fill="#24317a" stroke="#1b2a6b" stroke-width="14"/><circle r="250" fill="none" stroke="#3b52b8" stroke-width="4"/>${[...Array(16)].map((_, i) => { const a = i * Math.PI / 8; return `<circle cx="${f(370 * Math.cos(a))}" cy="${f(370 * Math.sin(a))}" r="16" fill="${C.cel}"/>` }).join('')}<g class="whl">${[0, 120, 240].map(a => `<g transform="rotate(${a})"><rect x="-12" y="-230" width="24" height="230" rx="12" fill="${C.oro}"/><circle cx="0" cy="-236" r="30" fill="${C.oro}"/></g>`).join('')}<circle r="80" fill="${C.oro}"/><circle r="50" fill="#b98a2a"/><circle r="18" fill="#0b1340"/></g></g>`;
    h += `<g transform="translate(960,1260)"><rect x="-56" y="-90" width="112" height="180" rx="14" fill="#0b1340" stroke="#3b52b8" stroke-width="4"/>${[...Array(9)].map((_, i) => `<rect x="${-38 + (i % 3) * 28}" y="${-50 + Math.floor(i / 3) * 34}" width="20" height="24" rx="4" fill="#2f3f9c"/>`).join('')}<circle class="kp" cx="0" cy="-70" r="7" fill="#7CFFB2"/></g>`;
    h += [...Array(5)].map((_, i) => `<line class="lz" x1="-40" y1="${1330 + i * 70}" x2="1120" y2="${1250 + i * 90}" stroke="#ff5a5a" stroke-width="4" opacity=".6" filter="url(#${id}b)"/><line class="lz2" x1="-40" y1="${1330 + i * 70}" x2="1120" y2="${1250 + i * 90}" stroke="#ffb0b0" stroke-width="2"/>`).join('');
    return {
      svg: h, upd(Q, lt, t) {
        Q('.whl')[0].setAttribute('transform', `rotate(${f(Math.sin(t * 0.6) * 40)})`);
        Q('.kp')[0].setAttribute('opacity', Math.floor(t * 2) % 2 ? 1 : 0.25);
        Q('.lz').forEach((e, i) => { e.setAttribute('transform', `translate(0,${f(Math.sin(t * 0.8 + i) * 40)})`); e.setAttribute('opacity', f(0.4 + 0.3 * Math.sin(t * 5 + i))) });
        Q('.lz2').forEach((e, i) => e.setAttribute('transform', `translate(0,${f(Math.sin(t * 0.8 + i) * 40)})`));
      }
    };
  }

  // ---------- garaje (origen de empresas tech) ----------
  function garaje(o, id) {
    const r = R(71);
    let h = `<defs>${lg(id + 'wall', [[0, '#1f2c70'], [1, '#141d55']])}${lg(id + 'sun', [[0, '#1b2a6b'], [0.55, '#6b3f8f'], [1, C.oro]])}${rg(id + 'bulb', '#ffd27a', 0.55)}${rg(id + 'scr', '#7CFFB2', 0.3)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}wall)"/>${[...Array(30)].map((_, i) => `<rect x="0" y="${i * 46}" width="${W}" height="2" fill="#2a3a8c" opacity=".5"/>`).join('')}`;
    h += `<rect x="190" y="230" width="700" height="760" fill="#0b1340"/><svg x="206" y="246" width="668" height="744" viewBox="0 0 668 744"><rect width="668" height="744" fill="url(#${id}sun)"/>${stars(r, 20, 200, 0, 668)}<circle cx="334" cy="620" r="130" fill="#ffd27a"/><path d="M0,560 L90,500 L180,560 L180,744 L0,744Z M470,540 L570,470 L668,540 L668,744 L470,744Z" fill="#141d55"/><rect class="hl" x="60" y="600" width="40" height="44" fill="${C.oro}"/><rect class="hl" x="540" y="580" width="40" height="44" fill="${C.oro}"/><g transform="translate(410,744)"><path d="M0,0 C6,-120 -4,-220 10,-330" stroke="#0e1645" stroke-width="16" fill="none"/><g class="palm" transform="translate(10,-330)">${[-150, -110, -60, -20, 30].map(a => `<path d="M0,0 Q60,-30 120,10 Q60,-10 0,0Z" fill="#0e1645" transform="rotate(${a}) scale(1.3)"/>`).join('')}</g></g><path d="M200,744 L290,600 L380,600 L470,744Z" fill="#2a3a8c" opacity=".6"/></svg>`;
    h += `<g class="door">${[...Array(4)].map((_, i) => `<rect x="190" y="${230 + i * 34}" width="700" height="32" fill="#2f3f9c" stroke="#24317a" stroke-width="3"/>`).join('')}</g>`;
    h += `<rect x="20" y="330" width="150" height="560" rx="8" fill="#c9a36b"/>${[...Array(60)].map((_, i) => `<circle cx="${38 + (i % 6) * 23}" cy="${350 + Math.floor(i / 6) * 52}" r="4" fill="#8a6a3a"/>`).join('')}<path d="M60,400 L60,520 M45,400 L75,400" stroke="#3b52b8" stroke-width="12" stroke-linecap="round"/><path d="M120,420 L120,560 M100,420 L140,420 L140,445 L100,445Z" stroke="#1b2a6b" stroke-width="10" fill="#1b2a6b" stroke-linejoin="round"/><path d="M95,640 L95,800" stroke="#24317a" stroke-width="14" stroke-linecap="round"/><circle cx="95" cy="630" r="22" fill="none" stroke="#24317a" stroke-width="10"/>`;
    h += `<rect x="910" y="380" width="150" height="14" fill="#3a2a1e"/><rect x="910" y="600" width="150" height="14" fill="#3a2a1e"/><rect x="925" y="300" width="60" height="80" fill="#c98a4b"/><rect x="990" y="320" width="50" height="60" fill="#d9a066"/><rect x="925" y="530" width="44" height="70" rx="6" fill="${C.cel}"/><rect x="980" y="540" width="44" height="60" rx="6" fill="${C.oro}"/>`;
    h += `<rect x="0" y="1330" width="${W}" height="600" fill="#111a4c"/><ellipse cx="700" cy="1560" rx="160" ry="30" fill="#0b1340" opacity=".7"/>`;
    h += `<rect x="40" y="1220" width="1000" height="36" fill="#8a5a2b"/><rect x="70" y="1256" width="26" height="200" fill="#6b4423"/><rect x="984" y="1256" width="26" height="200" fill="#6b4423"/><rect x="60" y="1380" width="960" height="18" fill="#6b4423"/>`;
    h += `<ellipse cx="340" cy="1080" rx="240" ry="170" fill="url(#${id}scr)"/><rect x="170" y="1140" width="340" height="80" rx="10" fill="#d8c9a3"/><rect x="200" y="1160" width="120" height="12" rx="6" fill="#a8956a"/><rect x="210" y="930" width="260" height="210" rx="20" fill="#d8c9a3"/><rect x="232" y="950" width="216" height="160" rx="10" fill="#06122e"/><svg x="240" y="956" width="200" height="148" viewBox="0 0 200 148"><g class="scr">${screenText(6, 8, 170, 16, '#7CFFB2')}</g></svg><rect x="180" y="1196" width="300" height="20" rx="5" fill="#c4b68f"/>`;
    h += `<rect x="560" y="1170" width="150" height="50" rx="6" fill="#2fa077"/>${[...Array(6)].map((_, i) => `<rect x="${572 + i * 22}" y="1182" width="12" height="12" fill="#0b1340"/>`).join('')}<path d="M760,1220 L800,1120 L830,1120" stroke="#c9d1e8" stroke-width="8" fill="none"/>`;
    h += `<rect x="760" y="1100" width="120" height="120" fill="#c98a4b"/><rect x="880" y="1130" width="110" height="90" fill="#d9a066"/><rect x="790" y="1010" width="130" height="90" fill="#b8783c"/><rect x="814" y="1040" width="60" height="20" fill="#f4f1e8"/>`;
    h += `<g class="bulb"><line x1="0" y1="0" x2="0" y2="330" stroke="#0b1340" stroke-width="5"/><circle cx="0" cy="390" r="230" fill="url(#${id}bulb)"/><rect x="-14" y="330" width="28" height="26" fill="#7d8bb0"/><circle cx="0" cy="374" r="26" fill="#fff1c2"/></g>`;
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        Q('.bulb')[0].setAttribute('transform', `translate(540,0) rotate(${f(Math.sin(t * 1.1) * 4)})`);
        Q('.scr')[0].setAttribute('transform', `translate(0,${f(-((t * 30) % 160))})`);
        Q('.palm')[0].setAttribute('transform', `translate(10,-330) rotate(${f(Math.sin(t * 0.9) * 4)})`);
        Q('.hl').forEach((e, i) => e.setAttribute('opacity', (Math.floor(t * 0.6) + i) % 3 ? 1 : 0.3));
      }
    };
  }

  // ---------- cielo con nubes y avión (la nube, viajes, conectividad) ----------
  function cielo(o, id) {
    const r = R(83);
    let h = `<defs>${lg(id + 'sky', [[0, '#1d3f9e'], [0.5, '#3f6fd6'], [1, '#9fc0ff']])}${rg(id + 'sun', '#ffe08a', 0.7)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/><circle cx="820" cy="380" r="260" fill="url(#${id}sun)"/><circle cx="820" cy="380" r="90" fill="#ffe7a3"/>`;
    const cloud = (s, o2) => `<g opacity="${o2}"><circle cx="0" cy="0" r="${60 * s}" fill="#fff"/><circle cx="${70 * s}" cy="${-30 * s}" r="${75 * s}" fill="#fff"/><circle cx="${150 * s}" cy="0" r="${60 * s}" fill="#fff"/><rect x="0" y="0" width="${150 * s}" height="${60 * s}" fill="#fff"/><rect x="${-60 * s}" y="0" width="${270 * s}" height="${60 * s}" rx="${30 * s}" fill="#fff"/></g>`;
    let cl = ''; for (let i = 0; i < 12; i++) { const s = 0.5 + r() * 1.2; cl += `<g class="cl" data-x="${f(r() * 1500)}" data-y="${f(200 + r() * 1500)}" data-v="${f(8 + s * 18)}">${cloud(s, f(0.35 + s * 0.35))}</g>` } h += cl;
    h += `<path d="M-20,1700 Q260,1600 540,1680 T1100,1650 L1100,${H} L-20,${H}Z" fill="#e6eeff" opacity=".9"/><path d="M-20,1780 Q300,1720 600,1790 T1100,1760 L1100,${H} L-20,${H}Z" fill="#fff"/>`;
    h += `<g class="pl"><line class="ctr" x1="-600" y1="0" x2="-60" y2="0" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".5"/><path d="M-70,-10 L60,-10 Q90,-8 96,0 Q90,8 60,10 L-70,10Z" fill="#f4f6ff"/><path d="M-10,-8 L-40,-70 L-20,-70 L30,-8Z M-10,8 L-40,70 L-20,70 L30,8Z" fill="#dfe6f7"/><path d="M-66,-8 L-84,-40 L-70,-40 L-50,-8Z" fill="${C.oro}"/>${[0, 1, 2, 3].map(i => `<circle cx="${-30 + i * 20}" cy="-2" r="3" fill="${C.navy2}"/>`).join('')}</g>`;
    h += [...Array(5)].map((_, i) => `<path class="bd" data-i="${i}" d="M-14,0 Q-7,-8 0,0 Q7,-8 14,0" stroke="#0b1340" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('');
    return {
      svg: h, upd(Q, lt, t) {
        Q('.cl').forEach(e => e.setAttribute('transform', `translate(${f(((+e.dataset.x + t * +e.dataset.v) % 1500) - 300)},${e.dataset.y})`));
        Q('.pl')[0].setAttribute('transform', `translate(${f(((t * 140) % 1800) - 300)},${f(620 - ((t * 140) % 1800) * 0.12)}) rotate(-7)`);
        Q('.bd').forEach((e, i) => { const x = ((t * 60 + i * 50) % 1400) - 200; e.setAttribute('transform', `translate(${f(x)},${f(900 + i * 30 + Math.sin(t * 2 + i) * 10)}) scale(1,${f(0.6 + 0.6 * Math.abs(Math.sin(t * 8 + i)))})`) });
      }
    };
  }

  // ---------- mercado navideño mágico (de noche, con nieve, luces y árbol) ----------
  function navidad(o, id) {
    const r = R(83); const ROJO = '#d94a4a';
    let h = `<defs>${lg(id + 'sky', [[0, '#070c2e'], [0.6, '#1b2a6b'], [1, '#2a3a8c']])}${rg(id + 'g', '#ffd27a', 0.55)}${rg(id + 'tr', '#ffd27a', 0.35)}${blur(id + 'b', 6)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/>${stars(r, 50, 700)}`;
    h += `<circle cx="880" cy="190" r="70" fill="#f4f1e8"/><circle cx="905" cy="175" r="62" fill="#101943"/>`;
    h += skyline(r, W, 1000, '#141d55', 0.25);
    // árbol gigante al centro
    h += `<ellipse cx="540" cy="760" rx="380" ry="460" fill="url(#${id}tr)"/>`;
    const tree = [[540, 330], [700, 640], [630, 640], [790, 900], [700, 900], [880, 1180], [200, 1180], [380, 900], [290, 900], [450, 640], [380, 640]];
    h += `<polygon points="${pts(tree)}" fill="#1f7a55"/><polygon points="${pts([[540, 330], [700, 640], [630, 640], [790, 900], [700, 900], [880, 1180], [540, 1180]])}" fill="#000" opacity=".15"/><rect x="510" y="1180" width="60" height="60" fill="#5a3a22"/>`;
    h += `<path class="star" d="M540,262 L556,306 L602,306 L565,333 L579,378 L540,351 L501,378 L515,333 L478,306 L524,306Z" fill="${C.oro}" stroke="#fff4d6" stroke-width="3"/>`;
    for (const [y, w] of [[560, 120], [800, 230], [1060, 330]]) { h += `<path d="M${540 - w},${y} Q540,${y + 70} ${540 + w},${y - 20}" stroke="${C.oro}" stroke-width="7" fill="none"/>`; for (let i = 0; i <= 6; i++) { const q = i / 6, x = 540 - w + 2 * w * q, yy = y + (1 - (2 * q - 1) ** 2) * 35 - q * 20; h += `<circle class="orn" cx="${f(x)}" cy="${f(yy + 14)}" r="14" fill="${[ROJO, C.cel, '#fff4d6'][i % 3]}"/>` } }
    // guirnaldas de bombillos
    for (const [y0, sag] of [[160, 120], [380, 90]]) { h += `<path d="M-20,${y0} Q540,${y0 + sag * 2} 1100,${y0}" stroke="#0b1340" stroke-width="4" fill="none"/>`; for (let i = 0; i < 18; i++) { const q = i / 17, x = -20 + 1120 * q, y = y0 + 4 * sag * q * (1 - q) * 1.0; h += `<circle class="lb" cx="${f(x)}" cy="${f(y + 12)}" r="11" fill="${[C.oro, ROJO, C.cel, '#7CFFB2'][i % 4]}"/>` } }
    // casetas de madera con techo nevado
    const booth = (x, y, s, aw) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-130" y="-170" width="260" height="190" fill="#8a5a2b"/>${[...Array(6)].map((_, i) => `<rect x="-130" y="${-170 + i * 32}" width="260" height="3" fill="#6b4423"/>`).join('')}<rect x="-110" y="-140" width="220" height="90" fill="#ffd27a" opacity=".85"/><rect x="-110" y="-60" width="220" height="16" fill="#5a3a22"/>${[...Array(5)].map((_, i) => `<circle cx="${-88 + i * 44}" cy="-80" r="13" fill="${[ROJO, C.cel, C.oro][i % 3]}"/>`).join('')}<path d="M-160,-170 L0,-260 L160,-170Z" fill="${aw}"/><path d="M-160,-170 L0,-260 L160,-170 L140,-160 L0,-238 L-140,-160Z" fill="#f4f1e8"/>${[...Array(8)].map((_, i) => `<path d="M${-150 + i * 38},-170 a19,16 0 0 0 38,0Z" fill="${i % 2 ? '#f4f1e8' : aw}"/>`).join('')}</g>`;
    h += booth(150, 1330, 0.95, ROJO) + booth(930, 1330, 0.95, '#1f7a55');
    h += `<rect x="0" y="1340" width="${W}" height="600" fill="#e6eeff"/><path d="M0,1340 Q270,1300 540,1345 T1080,1330 L1080,1400 L0,1400Z" fill="#f4f8ff"/><rect x="0" y="1520" width="${W}" height="420" fill="#c9d6f5"/>`;
    h += `<ellipse cx="540" cy="1180" rx="300" ry="60" fill="url(#${id}g)"/>${flakes(r, 70)}`;
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t); snowfall(Q, t);
        Q('.lb').forEach((e, i) => e.setAttribute('opacity', f(0.45 + 0.55 * Math.abs(Math.sin(t * 2.2 + i * 0.9)))));
        Q('.orn').forEach((e, i) => e.setAttribute('opacity', f(0.7 + 0.3 * Math.sin(t * 3 + i))));
        Q('.star')[0].setAttribute('transform', `translate(540,320) scale(${f(1 + 0.06 * Math.sin(t * 3))}) translate(-540,-320)`);
      }
    };
  }

  // ---------- galpón vacío con goteras y baldes ----------
  function galpon(o, id) {
    const r = R(97);
    let h = `<defs>${lg(id + 'wall', [[0, '#2a3358'], [1, '#1a2146']])}${lg(id + 'cone', [[0, '#fff6d6', 0.28], [1, '#fff6d6', 0]])}${rg(id + 'pd', '#A9C8FF', 0.35)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}wall)"/>`;
    for (let x = 0; x < W; x += 54) h += `<rect x="${x}" y="0" width="26" height="1330" fill="#323c66" opacity=".55"/>`;
    // techo con vigas y huecos
    h += `<rect x="0" y="0" width="${W}" height="120" fill="#141a3a"/>${[...Array(7)].map((_, i) => `<path d="M${i * 180 - 40},120 L${i * 180 + 50},20 L${i * 180 + 140},120" stroke="#3b4570" stroke-width="12" fill="none"/>`).join('')}<rect x="0" y="112" width="${W}" height="16" fill="#3b4570"/>`;
    for (const x of [230, 610, 860]) h += `<path d="M${x - 20},120 l12,-14 l14,10 l10,-12 l8,16Z" fill="#0b0f26"/>`;
    // manchas de humedad
    for (const [x, y, rx] of [[240, 200, 70], [620, 230, 90], [870, 190, 60]]) h += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.6}" fill="#151b3d" opacity=".6"/>`;
    // ventanas altas sucias
    for (const x of [90, 420, 750]) h += `<rect x="${x}" y="300" width="240" height="120" fill="#3d4a7a"/><rect x="${x + 8}" y="308" width="224" height="104" fill="#5b6a99" opacity=".5"/><line x1="${x + 120}" y1="300" x2="${x + 120}" y2="420" stroke="#2a3358" stroke-width="8"/>`;
    // bombillo colgante que parpadea
    h += `<g class="bl"><line x1="540" y1="120" x2="540" y2="560" stroke="#0b0f26" stroke-width="4"/><polygon class="cn" points="510,600 570,600 820,1340 260,1340" fill="url(#${id}cone)"/><path d="M505,600 L575,600 L560,566 L520,566Z" fill="#3b4570"/><circle class="bu" cx="540" cy="606" r="16" fill="#fff1c2"/></g>`;
    // piso de cemento
    h += `<rect x="0" y="1330" width="${W}" height="600" fill="#2c3352"/><rect x="0" y="1330" width="${W}" height="10" fill="#3b4570"/>${[...Array(6)].map((_, i) => `<line x1="${i * 216}" y1="1340" x2="${i * 216 - 120}" y2="1920" stroke="#252b48" stroke-width="4"/>`).join('')}`;
    // mesa plegable casi vacía y una guirnalda caída
    h += `<rect x="70" y="1250" width="300" height="20" fill="#9aa3bf"/><line x1="100" y1="1270" x2="80" y2="1360" stroke="#7d86a3" stroke-width="8"/><line x1="340" y1="1270" x2="360" y2="1360" stroke="#7d86a3" stroke-width="8"/><rect x="120" y="1215" width="60" height="35" fill="#c98a4b"/><path d="M370,1262 Q420,1340 470,1300" stroke="#1f7a55" stroke-width="10" fill="none"/>`;
    h += `<rect x="760" y="1260" width="260" height="20" fill="#9aa3bf"/><line x1="790" y1="1280" x2="775" y2="1360" stroke="#7d86a3" stroke-width="8"/><line x1="990" y1="1280" x2="1005" y2="1360" stroke="#7d86a3" stroke-width="8"/>`;
    // baldes con goteras
    const B = [[230, 1440], [520, 1500], [860, 1450], [400, 1640], [700, 1660]];
    B.forEach(([x, y], i) => {
      h += `<ellipse cx="${x}" cy="${y + 50}" rx="90" ry="18" fill="url(#${id}pd)"/><path d="M${x - 50},${y - 40} L${x + 50},${y - 40} L${x + 40},${y + 45} L${x - 40},${y + 45}Z" fill="${['#3b7bd6', '#d94a4a', '#e8b03a', '#5b6a99', '#3b7bd6'][i]}"/><ellipse cx="${x}" cy="${y - 40}" rx="50" ry="12" fill="#0b1340"/><path d="M${x - 50},${y - 40} Q${x},${y - 110} ${x + 50},${y - 40}" stroke="#c9d1e8" stroke-width="4" fill="none"/>`;
      h += `<path class="dp" data-x="${x}" data-y="${y - 40}" d="M0,-14 Q8,0 0,6 Q-8,0 0,-14Z" fill="#A9C8FF"/><ellipse class="sp" data-x="${x}" data-y="${y - 40}" cx="0" cy="0" rx="10" ry="3" fill="none" stroke="#A9C8FF" stroke-width="3"/>`;
    });
    return {
      svg: h, upd(Q, lt, t) {
        const fl = (Math.floor(t * 7) % 13 === 0 || Math.floor(t * 7) % 29 === 3) ? 0.25 : 1;
        Q('.cn')[0].setAttribute('opacity', fl); Q('.bu')[0].setAttribute('opacity', f(0.4 + 0.6 * fl));
        Q('.bl')[0].setAttribute('transform', `rotate(${f(Math.sin(t * 0.8) * 1.5)} 540 120)`);
        Q('.dp').forEach((e, i) => { const q = ((t * 0.9 + i * 0.37) % 1), y0 = 130, y1 = +e.dataset.y; e.setAttribute('transform', `translate(${e.dataset.x},${f(y0 + (y1 - y0) * q * q)})`); e.setAttribute('opacity', q < 0.97 ? 1 : 0) });
        Q('.sp').forEach((e, i) => { const q = ((t * 0.9 + i * 0.37) % 1); const k = q < 0.25 ? q / 0.25 : 0; e.setAttribute('transform', `translate(${e.dataset.x},${e.dataset.y}) scale(${f(1 + k * 4)})`); e.setAttribute('opacity', f(k ? 1 - k : 0)) });
      }
    };
  }

  // ---------- ciudad de playa al atardecer (estilo Miami): palmeras, rascacielos, mar y neón ----------
  function miami(o, id) {
    const r = R(113); const ROSA = '#ff5fa2';
    let h = `<defs>${lg(id + 'sky', [[0, '#1b2a6b'], [0.45, '#6b3f8f'], [0.75, '#ff7a6b'], [1, C.oro]])}${lg(id + 'sea', [[0, '#3b52b8'], [1, '#101943']])}${rg(id + 'sun', '#ffd27a', 0.7)}${blur(id + 'b', 8)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/>${stars(r, 30, 380)}`;
    h += `<circle cx="540" cy="900" r="330" fill="url(#${id}sun)"/><circle cx="540" cy="900" r="190" fill="#ffd27a"/>${[0, 1, 2, 3, 4].map(i => `<rect x="300" y="${880 + i * 34}" width="480" height="${6 + i * 3}" fill="#ff7a6b" opacity=".9"/>`).join('')}`;
    // rascacielos
    let x = -10; while (x < W) { const bw = 60 + r() * 80, bh = 220 + r() * 420; const y = 1040 - bh; h += `<rect x="${f(x)}" y="${f(y)}" width="${f(bw)}" height="${f(bh)}" fill="#24204f"/>`; for (let wy = y + 18; wy < 1030; wy += 28) for (let wx = x + 10; wx < x + bw - 12; wx += 20) { if (r() < 0.45) h += `<rect class="wn" x="${f(wx)}" y="${f(wy)}" width="9" height="14" fill="${r() < 0.2 ? ROSA : C.cel}" opacity="${f(0.35 + r() * 0.5)}"/>` } x += bw + 6 + r() * 20 }
    h += `<path d="M120,600 L120,1040 M110,600 L130,600" stroke="#24204f" stroke-width="12"/>`;
    // mar
    h += `<rect x="0" y="1040" width="${W}" height="300" fill="url(#${id}sea)"/>${[...Array(8)].map((_, i) => `<rect class="wv" data-i="${i}" x="${100 + (i % 4) * 230}" y="${1070 + i * 30}" width="${120 - i * 6}" height="6" rx="3" fill="#ffd27a" opacity=".55"/>`).join('')}`;
    // arena y paseo con neón
    h += `<path d="M0,1300 Q540,1250 1080,1300 L1080,1920 L0,1920Z" fill="#e8c48a"/><rect x="0" y="1480" width="${W}" height="440" fill="#d9a066"/><rect x="0" y="1470" width="${W}" height="14" fill="${ROSA}" filter="url(#${id}b)" class="neon"/><rect x="0" y="1472" width="${W}" height="8" fill="#ffd1e6"/>`;
    // palmeras
    const palm = (px, py, s, cls) => `<g transform="translate(${px},${py}) scale(${s})"><path d="M0,0 C-10,-150 10,-300 30,-450" stroke="#4a2f18" stroke-width="26" fill="none"/><g class="${cls}" transform="translate(30,-450)">${[[-160, 40], [-90, -60], [10, -90], [110, -50], [170, 50], [-40, 90]].map(([dx, dy]) => `<path d="M0,0 Q${dx * 0.5},${dy - 70} ${dx},${dy}" stroke="#1f7a55" stroke-width="34" fill="none" stroke-linecap="round"/>`).join('')}<circle r="16" fill="#5a3a22"/></g></g>`;
    h += palm(110, 1500, 1.1, 'pl') + palm(980, 1520, 1.25, 'pl') + palm(860, 1330, 0.7, 'pl');
    h += `<g class="gull">${[0, 1, 2].map(i => `<path class="gw" d="M${i * 60},${i * 20} q14,-14 28,0 q14,-14 28,0" stroke="#101943" stroke-width="5" fill="none"/>`).join('')}</g>`;
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        Q('.pl').forEach((e, i) => e.setAttribute('transform', `translate(30,-450) rotate(${f(Math.sin(t * 1.1 + i) * 5)})`));
        Q('.wv').forEach((e, i) => e.setAttribute('transform', `translate(${f(Math.sin(t * 1.3 + i) * 30)},0)`));
        Q('.neon')[0].setAttribute('opacity', f(0.6 + 0.4 * Math.abs(Math.sin(t * 2))));
        Q('.gull')[0].setAttribute('transform', `translate(${f(((t * 70) % 1400) - 200)},${f(300 + Math.sin(t) * 30)})`);
      }
    };
  }

  // ---------- habitación de hotel de noche: cama, TV con código, celular y un stick de TV ----------
  function hotel(o, id) {
    const r = R(127);
    let h = `<defs>${lg(id + 'wall', [[0, '#2a2f6b'], [1, '#1b2160']])}${rg(id + 'tv', '#7CFFB2', 0.35)}${rg(id + 'lamp', '#ffd27a', 0.5)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}wall)"/>${[...Array(24)].map((_, i) => `<rect x="${i * 48}" y="0" width="2" height="1300" fill="#353b80" opacity=".6"/>`).join('')}`;
    // ventana con ciudad de noche
    h += `<rect x="60" y="180" width="360" height="460" fill="#0b1340"/><svg x="74" y="194" width="332" height="432" viewBox="0 0 332 432"><rect width="332" height="432" fill="#070c2e"/>${stars(r, 15, 150, 0, 332)}${skyline(r, 332, 432, '#141d55', 0.4)}</svg><rect x="236" y="180" width="10" height="460" fill="#0b1340"/><path d="M40,170 L120,170 L100,660 L30,660Z M440,170 L360,170 L380,660 L450,660Z" fill="#8a3a4a"/>`;
    // TV en la pared con código y el stick conectado
    h += `<ellipse cx="760" cy="440" rx="330" ry="240" fill="url(#${id}tv)"/><rect x="530" y="250" width="460" height="290" rx="14" fill="#0b0f26"/><rect x="548" y="268" width="424" height="254" fill="#06122e"/><svg x="548" y="268" width="424" height="254" viewBox="0 0 424 254"><g class="cd">${[...Array(22)].map((_, i) => `<rect x="${16 + (i % 3) * 14}" y="${12 + i * 22}" width="${60 + Math.floor(r() * 280)}" height="9" rx="4" fill="${i % 6 === 0 ? C.oro : '#7CFFB2'}" opacity=".85"/>`).join('')}</g></svg><rect x="990" y="470" width="44" height="18" rx="4" fill="#101943" stroke="#3b52b8" stroke-width="3"/><circle class="led" cx="1024" cy="479" r="4" fill="#ff5a5a"/>`;
    // lámpara y mesa de noche
    h += `<circle cx="140" cy="860" r="220" fill="url(#${id}lamp)"/><path d="M90,780 L190,780 L170,700 L110,700Z" fill="#f4e3c0"/><rect x="134" y="780" width="12" height="120" fill="#c9a36b"/><rect x="40" y="900" width="220" height="200" fill="#6b4423"/><rect x="60" y="960" width="180" height="10" fill="#4a2f18"/>`;
    // cama
    h += `<rect x="300" y="760" width="760" height="140" rx="20" fill="#5a3a22"/><rect x="300" y="880" width="760" height="230" rx="20" fill="#e6eeff"/><rect x="300" y="960" width="760" height="150" fill="${C.navy2}"/><rect x="300" y="955" width="760" height="18" fill="${C.oro}"/><ellipse cx="460" cy="890" rx="110" ry="40" fill="#fff"/><ellipse cx="760" cy="890" rx="110" ry="40" fill="#fff"/>`;
    // celular sobre la cama iluminado y letrero "No molestar"
    h += `<g class="ph"><rect x="860" y="1000" width="70" height="40" rx="8" fill="#101943"/><rect x="866" y="1005" width="58" height="30" rx="5" fill="${C.cel}"/></g><g transform="translate(470,190) rotate(6)"><line x1="0" y1="-30" x2="0" y2="0" stroke="#0b0f26" stroke-width="4"/><rect x="-50" y="0" width="100" height="160" rx="12" fill="${C.oro}"/><circle cx="0" cy="30" r="20" fill="none" stroke="#101943" stroke-width="8"/><text x="0" y="95" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="22" fill="#101943">NO</text><text x="0" y="122" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="16" fill="#101943">MOLESTAR</text></g>`;
    // alfombra / piso
    h += `<rect x="0" y="1110" width="${W}" height="820" fill="#3a2a4a"/>${[...Array(12)].map((_, i) => `<rect x="0" y="${1130 + i * 66}" width="${W}" height="3" fill="#4a3a5a"/>`).join('')}`;
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        Q('.cd')[0].setAttribute('transform', `translate(0,${f(-((t * 40) % 220))})`);
        Q('.led')[0].setAttribute('opacity', Math.floor(t * 3) % 2 ? 1 : 0.2);
        Q('.ph')[0].setAttribute('opacity', f(0.6 + 0.4 * Math.abs(Math.sin(t * 2.5))));
      }
    };
  }

  // ---------- observatorio en la montaña de noche (telescopios, astronomía, descubrimientos) ----------
  function observatorio(o, id) {
    const r = R(97);
    let h = `<defs>${lg(id + 'sky', [[0, '#03061c'], [0.6, '#101943'], [1, '#24317a']])}${rg(id + 'mw', '#c9d1e8', 0.35)}${rg(id + 'gl', C.oro, 0.45)}${rg(id + 'lp', '#7CFFB2', 0.35)}${blur(id + 'b', 30)}${lg(id + 'dome', [[0, '#e6eeff'], [1, '#9aa7c7']], 1, 0)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/>`;
    h += `<g transform="rotate(-28 540 700)" filter="url(#${id}b)"><ellipse cx="540" cy="700" rx="900" ry="140" fill="#c9d1e8" opacity=".16"/><ellipse cx="600" cy="690" rx="600" ry="70" fill="#e6eeff" opacity=".16"/><ellipse cx="420" cy="720" rx="260" ry="60" fill="#6a4fc8" opacity=".25"/></g>`;
    h += stars(r, 220, 1300);
    h += `<line class="ss" x1="0" y1="0" x2="180" y2="70" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
    h += `<path d="M0,1330 L140,1240 L260,1290 L420,1170 L560,1250 L700,1200 L840,1260 L980,1180 L1080,1230 L1080,1920 L0,1920Z" fill="#0d1440"/>`;
    h += `<path d="M0,1440 L200,1380 L380,1400 L520,1330 L720,1330 L860,1390 L1080,1360 L1080,1920 L0,1920Z" fill="#0a1035"/>`;
    // edificio y cúpula
    h += `<g transform="translate(620,1330)"><rect x="-150" y="-120" width="300" height="130" fill="#c9d1e8"/><rect x="-150" y="-120" width="300" height="14" fill="#9aa7c7"/><rect x="-30" y="-70" width="60" height="80" fill="#24317a"/><circle class="rl" cx="120" cy="-90" r="7" fill="#ff5a5a"/>`;
    h += `<g class="tel"><rect x="-26" y="-330" width="52" height="210" rx="8" fill="#2c3f99" stroke="#A9C8FF" stroke-width="4"/><rect x="-32" y="-340" width="64" height="30" rx="6" fill="#1b2a6b" stroke="#A9C8FF" stroke-width="4"/></g>`;
    h += `<path d="M-140,-120 A140,140 0 0 1 140,-120Z" fill="url(#${id}dome)"/><path d="M-28,-258 L28,-258 L34,-120 L-34,-120Z" fill="#0a1035"/><path d="M-140,-120 A140,140 0 0 1 140,-120" fill="none" stroke="#7d8bb0" stroke-width="5"/></g>`;
    // segundo edificio pequeño
    h += `<g transform="translate(300,1390)"><rect x="-70" y="-60" width="140" height="70" fill="#9aa7c7"/><path d="M-62,-60 A62,62 0 0 1 62,-60Z" fill="#c9d1e8"/><rect x="-8" y="-118" width="16" height="58" fill="#0a1035"/></g>`;
    // rayo de luz de la ventana y portátil en primer plano
    h += `<g transform="translate(150,1650)"><ellipse cx="90" cy="-40" rx="200" ry="110" fill="url(#${id}lp)"/><rect x="0" y="-10" width="190" height="14" rx="6" fill="#c9d1e8"/><path d="M14,-10 L30,-130 L170,-130 L176,-10Z" fill="#c9d1e8"/><path d="M28,-20 L40,-118 L160,-118 L164,-20Z" fill="#06122e"/><svg x="40" y="-114" width="120" height="90" viewBox="0 0 120 90"><g class="scr">${screenText(6, 6, 90, 10, '#7CFFB2')}</g></svg></g>`;
    h += `<g transform="translate(860,1700)"><rect x="-6" y="-140" width="12" height="140" fill="#24317a"/><path d="M-60,0 L0,-140 L60,0" stroke="#24317a" stroke-width="10" fill="none"/><g transform="translate(0,-150) rotate(-35)"><rect x="-90" y="-22" width="180" height="44" rx="10" fill="#c9d1e8"/><rect x="80" y="-30" width="24" height="60" rx="6" fill="${C.oro}"/></g></g>`;
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        Q('.tel')[0].setAttribute('transform', `rotate(${f(-18 + Math.sin(t * 0.25) * 14)} 0 -130)`);
        Q('.rl')[0].setAttribute('opacity', Math.floor(t * 1.5) % 2 ? 1 : 0.2);
        Q('.scr')[0].setAttribute('transform', `translate(0,${f(-((t * 25) % 110))})`);
        const q = (t % 4.5) / 1.1; const ss = Q('.ss')[0]; ss.setAttribute('opacity', q < 1 ? f(1 - q) : 0); ss.setAttribute('transform', `translate(${f(700 - q * 520)},${f(160 + q * 200)}) scale(-1,1)`);
      }
    };
  }

  // ---------- confines del sistema solar: Sol lejano, Neptuno y un mundo helado en órbita excéntrica ----------
  function kuiper(o, id) {
    const r = R(131);
    let h = `<defs>${lg(id + 'bg', [[0, '#02041a'], [1, '#0d1440']])}${rg(id + 'sun', '#ffe9a8', 0.95)}${rg(id + 'sg', C.oro, 0.35)}${lg(id + 'nep', [[0, '#7fb4ff'], [1, '#2a52c8']], 1, 1)}${rg(id + 'obj', C.oro, 0.55)}${lg(id + 'ice', [[0, '#f2e6dc'], [1, '#a88f86']], 1, 1)}${rg(id + 'neb', '#6a4fc8', 0.3)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}bg)"/><ellipse cx="820" cy="1500" rx="520" ry="380" fill="url(#${id}neb)"/>${stars(r, 240, H)}`;
    // Sol lejano a la izquierda y órbitas de los planetas
    const sx = -120, sy = 950;
    h += `<circle cx="${sx}" cy="${sy}" r="420" fill="url(#${id}sg)"/><circle cx="${sx}" cy="${sy}" r="200" fill="url(#${id}sun)"/><circle cx="${sx}" cy="${sy}" r="70" fill="#fff4cf"/>`;
    [260, 360, 480, 640].forEach((rr, i) => { h += `<circle cx="${sx}" cy="${sy}" r="${rr}" fill="none" stroke="${C.cel}" stroke-opacity="${i === 3 ? 0.55 : 0.22}" stroke-width="${i === 3 ? 3 : 2}"/>` });
    // cinturón de Kuiper (puntos)
    let belt = ''; for (let i = 0; i < 320; i++) { const a = -1.5 + r() * 3, rr = 700 + r() * 300; belt += `<circle cx="${f(sx + rr * Math.cos(a))}" cy="${f(sy + rr * Math.sin(a))}" r="${f(1.5 + r() * 3)}" fill="#c9d1e8" opacity="${f(0.25 + r() * 0.45)}"/>` }
    h += `<g class="belt">${belt}</g>`;
    // órbita excéntrica del candidato
    h += `<ellipse cx="300" cy="950" rx="820" ry="700" fill="none" stroke="${C.oro}" stroke-width="4" stroke-dasharray="18 16" opacity=".75"/>`;
    // Neptuno
    h += `<g class="nep"><circle r="58" fill="url(#${id}nep)"/><ellipse rx="58" ry="9" cy="-12" fill="#fff" opacity=".18"/><ellipse rx="52" ry="6" cy="16" fill="#fff" opacity=".12"/></g>`;
    // mundo helado con retícula de "descubrimiento"
    h += `<g class="obj"><circle r="150" fill="url(#${id}obj)"/><circle r="52" fill="url(#${id}ice)"/><circle cx="-16" cy="-12" r="10" fill="#8f7a72" opacity=".6"/><circle cx="18" cy="16" r="8" fill="#8f7a72" opacity=".5"/><g class="ret" fill="none" stroke="#7CFFB2" stroke-width="5"><circle r="90"/><path d="M-125,0 L-100,0 M100,0 L125,0 M0,-125 L0,-100 M0,100 L0,125"/></g></g>`;
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        const a = 1.02 + Math.sin(t * 0.05) * 0.12; Q('.nep')[0].setAttribute('transform', `translate(${f(sx + 640 * Math.cos(a))},${f(sy + 640 * Math.sin(a))})`);
        const b = 0.95 + Math.sin(t * 0.07) * 0.08;
        Q('.obj')[0].setAttribute('transform', `translate(${f(300 + 820 * Math.cos(b))},${f(950 + 700 * Math.sin(b))})`);
        Q('.ret')[0].setAttribute('transform', `rotate(${f(t * 30)}) scale(${f(1 + 0.12 * Math.sin(t * 3))})`);
        Q('.belt')[0].setAttribute('transform', `rotate(${f(t * 0.6)} ${sx} ${sy})`);
      }
    };
  }

  // ---------- bolsa de valores: fachada con columnas, pantalla gigante con gráfica y cinta de cotizaciones ----------
  function bolsa(o, id) {
    const r = R(149); const VER = '#3ddc84', ROJO = '#ff5a5a';
    let h = `<defs>${lg(id + 'sky', [[0, '#060b2b'], [0.6, '#15226a'], [1, '#2d4199']])}${lg(id + 'st', [[0, '#e6eeff'], [1, '#aab6d6']])}${rg(id + 'gl', VER, 0.3)}${blur(id + 'b', 10)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/>${stars(r, 40, 500)}${skyline(r, W, 1000, '#141d55', 0.45)}`;
    // pantalla gigante con la gráfica
    const P = [[0, 250], [70, 230], [140, 245], [210, 200], [280, 215], [350, 160], [420, 175], [490, 120], [560, 135], [630, 70], [700, 40]];
    const path = 'M' + P.map(p => p.join(',')).join(' L');
    h += `<ellipse cx="540" cy="420" rx="520" ry="260" fill="url(#${id}gl)"/><rect x="150" y="210" width="780" height="400" rx="18" fill="#0b0f26" stroke="#3b52b8" stroke-width="6"/>`;
    h += `<svg x="190" y="250" width="700" height="320" viewBox="-10 0 720 290">${[0, 1, 2, 3, 4].map(i => `<line x1="0" y1="${30 + i * 55}" x2="700" y2="${30 + i * 55}" stroke="#24317a" stroke-width="2"/>`).join('')}<path class="cfill" d="${path} L700,290 L0,290Z" fill="${VER}" opacity=".12"/><path class="cl" d="${path}" fill="none" stroke="${VER}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/><circle class="cdot" r="12" fill="${C.oro}"/></svg>`;
    // cinta de cotizaciones
    const tk = [['TEC', '▲ 2,4 %', VER], ['BANCOS', '▼ 0,8 %', ROJO], ['ENERGÍA', '▲ 1,1 %', VER], ['CONSUMO', '▲ 0,6 %', VER], ['SALUD', '▼ 0,3 %', ROJO], ['SEGUROS', '▲ 1,7 %', VER]];
    const tw = tk.map(a => a[0].length * 26 + 200), TL = tw.reduce((a, b) => a + b, 0);
    let tape = '', x = 0; for (let k = 0; k < 3; k++) tk.forEach((a, i) => { tape += `<text x="${x}" y="44" font-family="Poppins" font-weight="800" font-size="34" fill="#e6eeff">${a[0]}</text><text x="${x + 16 + a[0].length * 26}" y="44" font-family="Poppins" font-weight="800" font-size="34" fill="${a[2]}">${a[1]}</text>`; x += tw[i] });
    h += `<rect x="0" y="650" width="${W}" height="66" fill="#0b0f26"/><rect x="0" y="650" width="${W}" height="4" fill="${C.oro}"/><rect x="0" y="712" width="${W}" height="4" fill="${C.oro}"/><g class="tape">${tape}</g>`;
    // fachada neoclásica
    h += `<path d="M70,880 L540,760 L1010,880Z" fill="url(#${id}st)"/><path d="M150,862 L540,782 L930,862Z" fill="#c9d1e8"/><circle cx="540" cy="836" r="22" fill="${C.oro}"/>`;
    h += `<rect x="60" y="880" width="960" height="70" fill="url(#${id}st)"/><rect x="60" y="940" width="960" height="12" fill="#9aa7c7"/><text x="540" y="930" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="44" letter-spacing="14" fill="#1b2a6b">BOLSA</text>`;
    h += `<rect x="90" y="952" width="900" height="460" fill="#1b2160"/>`;
    // gran bandera colgada en el centro
    h += `<g class="flag">${[...Array(7)].map((_, i) => `<rect x="400" y="${980 + i * 46}" width="280" height="46" fill="${i % 2 ? '#f4f6fb' : '#c23a3a'}"/>`).join('')}<rect x="400" y="980" width="120" height="138" fill="${C.navy2}"/>${[...Array(9)].map((_, i) => `<circle cx="${420 + (i % 3) * 40}" cy="${1000 + Math.floor(i / 3) * 40}" r="6" fill="#fff"/>`).join('')}</g>`;
    for (let i = 0; i < 6; i++) { const x = 120 + i * 168; h += `<rect x="${x}" y="952" width="64" height="460" fill="url(#${id}st)"/>${[0, 1, 2].map(j => `<rect x="${x + 12 + j * 16}" y="960" width="5" height="444" fill="#9aa7c7" opacity=".6"/>`).join('')}<rect x="${x - 10}" y="952" width="84" height="20" fill="#c9d1e8"/><rect x="${x - 10}" y="1396" width="84" height="20" fill="#c9d1e8"/>` }
    h += `<rect x="40" y="1412" width="1000" height="30" fill="#c9d1e8"/><rect x="20" y="1442" width="1040" height="30" fill="#aab6d6"/><rect x="0" y="1472" width="${W}" height="448" fill="#2a2f6b"/>`;
    // faroles
    [60, 1020].forEach(x => { h += `<rect x="${x - 6}" y="1180" width="12" height="300" fill="#101943"/><circle class="lamp" cx="${x}" cy="1170" r="22" fill="#ffd27a"/><circle cx="${x}" cy="1170" r="60" fill="#ffd27a" opacity=".2" filter="url(#${id}b)"/>` });
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        const q = Math.min(1, 0.25 + lt / 2.2); Q('.cl')[0].setAttribute('stroke-dashoffset', f(1 - q));
        const n = P.length - 1, k = q * n, i = Math.min(n - 1, Math.floor(k)), u = k - i;
        Q('.cdot')[0].setAttribute('transform', `translate(${f(P[i][0] + (P[i + 1][0] - P[i][0]) * u)},${f(P[i][1] + (P[i + 1][1] - P[i][1]) * u)})`);
        Q('.tape')[0].setAttribute('transform', `translate(${f(-((t * 140) % TL))},650)`);
        Q('.flag')[0].setAttribute('transform', `skewY(${f(Math.sin(t * 1.4) * 0.8)})`);
      }
    };
  }

  // ---------- barrio tranquilo al atardecer: casa sencilla, cerca blanca, árbol, buzón y luciérnagas ----------
  function barrio(o, id) {
    const r = R(157); const txt = o.arg || '';
    let h = `<defs>${lg(id + 'sky', [[0, '#1b2a6b'], [0.5, '#5b3f8f'], [0.8, '#ff8a6b'], [1, '#ffc27a']])}${rg(id + 'sun', '#ffd27a', 0.6)}${rg(id + 'win', '#ffd27a', 0.55)}${blur(id + 'b', 6)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/>${stars(r, 25, 380)}<circle cx="820" cy="1020" r="260" fill="url(#${id}sun)"/><circle cx="820" cy="1020" r="110" fill="#ffd27a"/>`;
    // colinas y árboles lejanos
    h += `<path d="M0,1080 Q260,1000 520,1060 T1080,1040 L1080,1920 L0,1920Z" fill="#3a2f6b"/>`;
    for (let i = 0; i < 14; i++) { const x = r() * W, s = 0.5 + r() * 0.5; h += `<ellipse cx="${f(x)}" cy="${f(1070 - s * 40)}" rx="${f(50 * s)}" ry="${f(80 * s)}" fill="#2a2557"/>` }
    // césped
    h += `<rect x="0" y="1150" width="${W}" height="770" fill="#2f6b4f"/><rect x="0" y="1150" width="${W}" height="20" fill="#3d8a63"/><path d="M470,1320 L610,1320 L700,1920 L380,1920Z" fill="#c9b48a" opacity=".7"/>`;
    // casa
    h += `<g transform="translate(540,1320)"><rect x="-250" y="-430" width="500" height="430" fill="#c9cbd8"/><rect x="-250" y="-430" width="500" height="430" fill="url(#${id}win)" opacity=".15"/>`;
    h += `<path d="M-300,-420 L0,-640 L300,-420Z" fill="#4a3a5a"/><path d="M-300,-420 L0,-640 L300,-420 L280,-420 L0,-620 L-280,-420Z" fill="#3a2a4a"/><rect x="150" y="-620" width="56" height="130" fill="#7a4a3a"/><rect x="142" y="-630" width="72" height="18" fill="#5a3a2a"/>`;
    h += `<g class="smk">${[0, 1, 2].map(i => `<circle cx="178" cy="${-660 - i * 50}" r="${18 + i * 8}" fill="#e6eeff" opacity="${f(0.35 - i * 0.1)}"/>`).join('')}</g>`;
    const win = (x, y) => `<rect x="${x}" y="${y}" width="110" height="100" fill="#3a2a4a"/><rect class="wl" x="${x + 8}" y="${y + 8}" width="94" height="84" fill="#ffd27a"/><path d="M${x + 55},${y + 8} v84 M${x + 8},${y + 50} h94" stroke="#3a2a4a" stroke-width="6"/>`;
    h += win(-200, -370) + win(90, -370) + win(-200, -190) + `<rect x="40" y="-200" width="110" height="200" fill="#1b2a6b"/><circle cx="130" cy="-100" r="8" fill="${C.oro}"/><path d="M-10,-230 L210,-230 L190,-200 L10,-200Z" fill="#4a3a5a"/><circle class="porch" cx="20" cy="-180" r="12" fill="#ffd27a"/><circle cx="20" cy="-180" r="40" fill="#ffd27a" opacity=".25" filter="url(#${id}b)"/>`;
    h += `<rect x="-60" y="-610" width="120" height="110" fill="#3a2a4a"/><rect class="wl" x="-50" y="-600" width="100" height="90" fill="#ffd27a"/><path d="M-80,-600 L0,-660 L80,-600Z" fill="#4a3a5a"/></g>`;
    // árbol
    h += `<g transform="translate(150,1360)"><rect x="-20" y="-300" width="40" height="300" fill="#4a2f18"/><g class="cop">${[[-80, -340, 110], [60, -360, 110], [0, -450, 130], [-30, -280, 90], [70, -270, 80]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="#1f5a3f"/>`).join('')}<circle cx="-20" cy="-430" r="70" fill="#2f7a55" opacity=".6"/></g></g>`;
    // cerca blanca
    let fence = `<rect x="0" y="1400" width="${W}" height="14" fill="#f4f6fb"/><rect x="0" y="1450" width="${W}" height="14" fill="#f4f6fb"/>`;
    for (let x = 10; x < W; x += 46) if (x < 440 || x > 640) fence += `<path d="M${x},1500 L${x},1380 L${x + 14},1362 L${x + 28},1380 L${x + 28},1500Z" fill="#f4f6fb"/>`;
    h += fence + `<rect x="0" y="1500" width="${W}" height="420" fill="#2a4f3f"/>`;
    // buzón con texto opcional
    h += `<g transform="translate(990,1300)"><rect x="-8" y="0" width="16" height="200" fill="#4a2f18"/><rect x="-60" y="-70" width="120" height="74" rx="30" fill="${C.navy2}"/><rect x="50" y="-90" width="10" height="40" fill="#d9433b"/>${txt ? `<text x="0" y="-22" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="34" fill="${C.oro}">${esc(txt)}</text>` : ''}</g>`;
    // luciérnagas
    for (let i = 0; i < 18; i++) h += `<circle class="ff" data-x="${f(r() * W)}" data-y="${f(1180 + r() * 300)}" r="${f(3 + r() * 3)}" fill="#ffe98a"/>`;
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        Q('.ff').forEach((c, i) => { c.setAttribute('transform', `translate(${f(+c.dataset.x + Math.sin(t * 0.7 + i) * 30)},${f(+c.dataset.y + Math.cos(t * 0.9 + i * 2) * 20)})`); c.setAttribute('opacity', f(0.2 + 0.8 * Math.abs(Math.sin(t * 1.5 + i)))) });
        Q('.cop')[0].setAttribute('transform', `rotate(${f(Math.sin(t * 0.9) * 1.5)} 0 -300)`);
        Q('.smk')[0].setAttribute('transform', `translate(${f(Math.sin(t) * 8)},${f(-((t * 20) % 40))})`);
        Q('.wl').forEach((w, i) => w.setAttribute('opacity', f(0.85 + 0.15 * Math.sin(t * 2 + i))));
      }
    };
  }

  // ---------- biblioteca de noche: estanterías altas, ventanal con luna, mesa con lámpara, páginas flotando; "biblioteca:scan" agrega un haz que escanea los libros ----------
  function biblioteca(o, id) {
    const r = R(131); const scan = /scan/i.test(o.arg || '');
    const LOM = ['#d9433b', '#3b7bd6', C.oro, '#2f9e6e', '#8a5cc7', '#e07a3a', '#A9C8FF', '#c9d1e8', '#1f6fb8'];
    let h = `<defs>${lg(id + 'wall', [[0, '#1d2552'], [1, '#121a40']])}${lg(id + 'win', [[0, '#0b1236'], [1, '#2a3a8a']])}${rg(id + 'moon', '#fff6d6', 0.5)}${rg(id + 'lamp', '#ffd27a', 0.55)}${lg(id + 'beam', [[0, '#7cf0ff', 0], [0.5, '#7cf0ff', 0.55], [1, '#7cf0ff', 0]])}${blur(id + 'b', 6)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}wall)"/>`;
    // ventanal en arco con luna y estrellas
    h += `<path d="M330,820 L330,330 A210,210 0 0 1 750,330 L750,820Z" fill="url(#${id}win)"/>`;
    h += `<clipPath id="${id}wc"><path d="M330,820 L330,330 A210,210 0 0 1 750,330 L750,820Z"/></clipPath><g clip-path="url(#${id}wc)">${stars(r, 26, 800, 340, 400)}<circle cx="640" cy="330" r="120" fill="url(#${id}moon)"/><circle cx="640" cy="330" r="52" fill="#fff6d6"/><circle cx="622" cy="318" r="9" fill="#e9dfb8"/><circle cx="655" cy="348" r="6" fill="#e9dfb8"/></g>`;
    h += `<path d="M330,820 L330,330 A210,210 0 0 1 750,330 L750,820Z" fill="none" stroke="#4a3220" stroke-width="22"/><line x1="540" y1="120" x2="540" y2="820" stroke="#4a3220" stroke-width="12"/><line x1="330" y1="520" x2="750" y2="520" stroke="#4a3220" stroke-width="12"/>`;
    // estanterías (izquierda y derecha) llenas de libros
    const shelf = (x0, w) => {
      let s = `<rect x="${x0}" y="140" width="${w}" height="1250" fill="#4a3220"/><rect x="${x0 + 14}" y="150" width="${w - 28}" height="1230" fill="#2b1c12"/>`;
      for (let y = 300; y <= 1330; y += 170) {
        let x = x0 + 18;
        while (x < x0 + w - 40) {
          const bw = 18 + r() * 22, bh = 105 + r() * 45, c = LOM[Math.floor(r() * LOM.length)], tilt = r() < 0.08;
          if (tilt) s += `<rect x="${f(x)}" y="${f(y - bh)}" width="${f(bw)}" height="${f(bh)}" fill="${c}" transform="rotate(-12 ${f(x)} ${y})"/>`;
          else s += `<rect class="lb" x="${f(x)}" y="${f(y - bh)}" width="${f(bw)}" height="${f(bh)}" fill="${c}"/><rect x="${f(x + 3)}" y="${f(y - bh + 14)}" width="${f(bw - 6)}" height="5" fill="#fff" opacity=".35"/>`;
          x += bw + 2 + (r() < 0.12 ? 18 : 0);
        }
        s += `<rect x="${x0}" y="${y}" width="${w}" height="16" fill="#5c3d26"/>`;
      }
      return s;
    };
    h += shelf(-20, 330) + shelf(770, 330);
    // escalera corrediza en la estantería derecha
    h += `<g opacity=".95"><line x1="820" y1="200" x2="760" y2="1420" stroke="#7a5233" stroke-width="12"/><line x1="900" y1="200" x2="860" y2="1420" stroke="#7a5233" stroke-width="12"/>${[...Array(11)].map((_, i) => { const y = 300 + i * 105, k = (y - 200) / 1220; return `<line x1="${f(820 - 60 * k)}" y1="${y}" x2="${f(900 - 40 * k)}" y2="${y}" stroke="#7a5233" stroke-width="9"/>` }).join('')}</g>`;
    // piso de madera y alfombra
    h += `<rect x="0" y="1390" width="${W}" height="530" fill="#3a2616"/>${[...Array(9)].map((_, i) => `<line x1="0" y1="${1420 + i * 58}" x2="${W}" y2="${1420 + i * 58}" stroke="#2b1c10" stroke-width="4"/>`).join('')}`;
    h += `<ellipse cx="540" cy="1640" rx="430" ry="120" fill="${C.navy2}"/><ellipse cx="540" cy="1640" rx="380" ry="96" fill="none" stroke="${C.oro}" stroke-width="6" opacity=".7"/>`;
    // mesa con lámpara y libro abierto
    h += `<circle cx="540" cy="1360" r="260" fill="url(#${id}lamp)"/>`;
    h += `<rect x="330" y="1400" width="420" height="26" rx="6" fill="#6b4428"/><rect x="360" y="1426" width="22" height="170" fill="#4a3220"/><rect x="698" y="1426" width="22" height="170" fill="#4a3220"/>`;
    h += `<g><path d="M440,1398 Q490,1370 540,1392 Q590,1370 640,1398 L640,1404 L440,1404Z" fill="#f4efe2"/><line x1="540" y1="1392" x2="540" y2="1404" stroke="#c9bfa5" stroke-width="3"/>${[0, 1, 2].map(i => `<line x1="${455}" y1="${1388 + i * 5}" x2="${525}" y2="${1386 + i * 5}" stroke="#9aa3bf" stroke-width="2"/><line x1="${555}" y1="${1386 + i * 5}" x2="${625}" y2="${1388 + i * 5}" stroke="#9aa3bf" stroke-width="2"/>`).join('')}</g>`;
    h += `<g><rect x="676" y="1388" width="40" height="12" rx="4" fill="#2f9e6e"/><line x1="696" y1="1388" x2="676" y2="1290" stroke="#2f9e6e" stroke-width="8"/><path class="lp" d="M636,1300 L700,1268 L716,1300Z" fill="#2f9e6e"/><circle cx="676" cy="1304" r="9" fill="#fff1c2"/></g>`;
    // páginas flotando
    for (let i = 0; i < 9; i++) h += `<g class="pg" data-x="${f(120 + r() * 840)}" data-y="${f(300 + r() * 900)}" data-s="${f(0.6 + r() * 0.6)}"><rect x="-22" y="-28" width="44" height="56" rx="3" fill="#f4efe2" opacity=".85"/><line x1="-14" y1="-14" x2="14" y2="-14" stroke="#9aa3bf" stroke-width="3"/><line x1="-14" y1="-2" x2="10" y2="-2" stroke="#9aa3bf" stroke-width="3"/><line x1="-14" y1="10" x2="14" y2="10" stroke="#9aa3bf" stroke-width="3"/></g>`;
    // polvo en la luz de la luna
    for (let i = 0; i < 22; i++) h += `<circle class="dm" data-x="${f(360 + r() * 360)}" data-y="${f(500 + r() * 800)}" r="${f(1.5 + r() * 2.5)}" fill="#fff6d6" opacity=".5"/>`;
    // haz de escaneo (robots que copian textos)
    if (scan) h += `<g class="sb"><rect x="-20" y="-60" width="${W + 40}" height="120" fill="url(#${id}beam)"/><rect x="-20" y="-3" width="${W + 40}" height="6" fill="#7cf0ff" filter="url(#${id}b)"/><rect x="-20" y="-2" width="${W + 40}" height="4" fill="#dffbff"/></g>`;
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        Q('.pg').forEach((g, i) => { const s = +g.dataset.s; g.setAttribute('transform', `translate(${f(+g.dataset.x + Math.sin(t * 0.5 + i) * 40)},${f(+g.dataset.y + Math.sin(t * 0.7 + i * 1.3) * 30 - ((t * 12) % 60))}) rotate(${f(Math.sin(t * 0.8 + i) * 25)}) scale(${s})`) });
        Q('.dm').forEach((c, i) => c.setAttribute('transform', `translate(${f(+c.dataset.x + Math.sin(t * 0.3 + i) * 20)},${f(+c.dataset.y + Math.cos(t * 0.25 + i) * 25)})`));
        if (scan) {
          const y = 220 + (0.5 - 0.5 * Math.cos(t * 1.4)) * 1150; Q('.sb')[0].setAttribute('transform', `translate(0,${f(y)})`);
          Q('.lb').forEach(b => { const by = +b.getAttribute('y') + +b.getAttribute('height') / 2; b.setAttribute('opacity', Math.abs(by - y) < 70 ? '0.45' : '1') });
        }
      }
    };
  }

  // ---------- capitolio: edificio de gobierno con cúpula de noche, reflectores, bandera y escalinata; con "capitolio:alerta" luces rojas de alerta ----------
  function capitolio(o, id) {
    const r = R(337); const alerta = /alerta/i.test(o.arg || '');
    let h = `<defs>${lg(id + 'sky', [[0, '#050a26'], [0.55, '#14205f'], [1, '#2b3d92']])}${lg(id + 'st', [[0, '#f2f5ff'], [1, '#b4bfdc']])}${lg(id + 'dm', [[0, '#ffffff'], [1, '#c3cce6']], 1, 0)}${lg(id + 'beam', [[0, '#fff6d6', 0.5], [1, '#fff6d6', 0]])}${rg(id + 'gl', '#fff1c2', 0.45)}${rg(id + 'red', '#ff3b3b', 0.7)}${blur(id + 'b', 12)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/>${stars(r, 60, 700)}`;
    // reflectores que barren el cielo
    [[250, 1180], [830, 1180]].forEach((p, i) => { h += `<g class="rf" data-x="${p[0]}" data-y="${p[1]}" data-i="${i}"><path d="M-18,0 L-120,-1100 L120,-1100 L18,0Z" fill="url(#${id}beam)" transform="rotate(180)" opacity=".0"/><path d="M-16,0 L-110,-1050 L110,-1050 L16,0Z" fill="#fff6d6" opacity=".10"/></g>` });
    h += `${skyline(r, W, 1160, '#121a52', 0.35)}`;
    // resplandor detrás de la cúpula
    h += `<ellipse cx="540" cy="700" rx="420" ry="360" fill="url(#${id}gl)"/>`;
    // cúpula: linterna, estatua, cúpula, tambor con columnas
    const cx = 540;
    h += `<rect x="${cx - 4}" y="330" width="8" height="60" fill="#e9eefc"/><circle cx="${cx}" cy="324" r="12" fill="${C.oro}"/>`;
    h += `<rect x="${cx - 34}" y="390" width="68" height="70" rx="6" fill="url(#${id}st)"/>${[0, 1, 2].map(j => `<rect x="${cx - 24 + j * 20}" y="400" width="8" height="50" rx="3" fill="#ffd98a" opacity=".85"/>`).join('')}<path d="M${cx - 44},392 Q${cx},360 ${cx + 44},392Z" fill="#e9eefc"/>`;
    h += `<path d="M${cx - 230},700 C${cx - 230},540 ${cx - 110},460 ${cx},460 C${cx + 110},460 ${cx + 230},540 ${cx + 230},700Z" fill="url(#${id}dm)"/>`;
    for (let k = -3; k <= 3; k++) h += `<path d="M${cx + k * 14},462 Q${cx + k * 62},560 ${cx + k * 66},700" stroke="#a9b6d8" stroke-width="3" fill="none" opacity=".7"/>`;
    h += `<path d="M${cx - 200},610 Q${cx},585 ${cx + 200},610" stroke="#a9b6d8" stroke-width="4" fill="none"/><rect x="${cx - 250}" y="696" width="500" height="22" fill="#dfe5f6"/>`;
    h += `<rect x="${cx - 240}" y="718" width="480" height="150" fill="#cfd7ee"/>`;
    for (let i = 0; i < 12; i++) { const x = cx - 230 + i * 40.9; h += `<rect x="${f(x)}" y="722" width="16" height="142" fill="url(#${id}st)"/>${i < 11 ? `<rect x="${f(x + 20)}" y="740" width="16" height="96" rx="8" fill="#ffd98a" opacity=".75" class="wd"/>` : ''}` }
    h += `<rect x="${cx - 260}" y="866" width="520" height="24" fill="#e6ebf8"/>`;
    // cuerpo principal con alas
    h += `<path d="M${cx - 170},990 L${cx},900 L${cx + 170},990Z" fill="url(#${id}st)"/><path d="M${cx - 130},978 L${cx},914 L${cx + 130},978Z" fill="#c9d1e8"/><circle cx="${cx}" cy="952" r="16" fill="${C.oro}"/>`;
    h += `<rect x="40" y="890" width="1000" height="34" fill="#e6ebf8"/><rect x="40" y="924" width="1000" height="66" fill="#d5dcf0"/><rect x="40" y="990" width="1000" height="18" fill="#eef2fb"/>`;
    h += `<rect x="50" y="1008" width="980" height="300" fill="#1c2466"/>`;
    for (let i = 0; i < 16; i++) { const x = 66 + i * 61; h += `<rect x="${x}" y="1008" width="26" height="300" fill="url(#${id}st)"/>`; if (i < 15) h += `<rect class="wd" x="${x + 33}" y="${1040 + (i % 2) * 0}" width="20" height="${i > 5 && i < 9 ? 250 : 110}" rx="3" fill="#ffd98a" opacity="${f(0.5 + r() * 0.4)}"/>${i > 5 && i < 9 ? '' : `<rect class="wd" x="${x + 33}" y="1180" width="20" height="100" rx="3" fill="#ffd98a" opacity="${f(0.35 + r() * 0.5)}"/>`}` }
    h += `<rect x="40" y="1306" width="1000" height="22" fill="#e6ebf8"/>`;
    // escalinata
    for (let i = 0; i < 7; i++) h += `<rect x="${200 - i * 30}" y="${1328 + i * 22}" width="${680 + i * 60}" height="22" fill="${i % 2 ? '#c3cce6' : '#d7def2'}"/>`;
    h += `<rect x="0" y="1482" width="${W}" height="438" fill="#232a68"/><rect x="0" y="1482" width="${W}" height="10" fill="#3a4499"/>`;
    // jardín y camino
    h += `<path d="M380,1492 L700,1492 L900,1920 L180,1920Z" fill="#2e367c"/><ellipse cx="120" cy="1560" rx="170" ry="40" fill="#1a3d3a"/><ellipse cx="960" cy="1560" rx="170" ry="40" fill="#1a3d3a"/>`;
    // asta con bandera ondeando
    h += `<rect x="948" y="1040" width="10" height="450" fill="#dfe5f6"/><circle cx="953" cy="1036" r="9" fill="${C.oro}"/><g class="flg">${[...Array(7)].map((_, i) => `<rect x="958" y="${1050 + i * 14}" width="150" height="14" fill="${i % 2 ? '#f4f6fb' : '#c23a3a'}"/>`).join('')}<rect x="958" y="1050" width="62" height="56" fill="${C.navy2}"/></g>`;
    // faroles
    [150, 930].forEach(x => { h += `<rect x="${x - 6}" y="1380" width="12" height="190" fill="#0d133b"/><circle class="lamp" cx="${x}" cy="1372" r="18" fill="#ffd27a"/><circle cx="${x}" cy="1372" r="56" fill="#ffd27a" opacity=".22" filter="url(#${id}b)"/>` });
    // luces de alerta
    if (alerta) { h += `<g class="al"><circle cx="${cx}" cy="324" r="140" fill="url(#${id}red)"/><circle cx="60" cy="890" r="120" fill="url(#${id}red)"/><circle cx="1020" cy="890" r="120" fill="url(#${id}red)"/></g><rect class="alv" width="${W}" height="${H}" fill="#ff2a2a" opacity="0"/>` }
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        Q('.rf').forEach(g => { const i = +g.dataset.i; g.setAttribute('transform', `translate(${g.dataset.x},${g.dataset.y}) rotate(${f((i ? 1 : -1) * 14 + Math.sin(t * 0.7 + i * 2.1) * 24)})`) });
        Q('.flg')[0].setAttribute('transform', `skewY(${f(Math.sin(t * 2.2) * 3)})`);
        Q('.wd').forEach((w, i) => { if (i % 9 === 4) w.setAttribute('opacity', f(0.45 + 0.35 * (Math.sin(t * 0.8 + i) > 0 ? 1 : 0))) });
        if (alerta) { const k = 0.5 + 0.5 * Math.sin(t * 6); Q('.al')[0].setAttribute('opacity', f(0.25 + 0.75 * k)); Q('.alv')[0].setAttribute('opacity', f(0.05 * k)) }
      }
    };
  }

  // ---------- colegio: salón de clases de día: ventana con sol, pizarra verde con tiza, reloj, pupitres (2026-12-14); "colegio:TEXTO" escribe TEXTO en la pizarra ----------
  function colegio(o, id) {
    const r = R(419); const txt = (o.arg || '').trim();
    let h = `<defs>${lg(id + 'wall', [[0, '#2a3a8c'], [1, '#1b2a6b']])}${lg(id + 'sky', [[0, '#7fb2ff'], [1, '#cfe2ff']])}${lg(id + 'bd', [[0, '#2f6b4f'], [1, '#22513b']])}${rg(id + 'sun', '#fff1c2', 0.6)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}wall)"/>`;
    for (let x = 0; x < W; x += 120) h += `<rect x="${x}" y="0" width="2" height="1280" fill="#33449a" opacity=".6"/>`;
    // ventana con sol y nubes (izquierda)
    h += `<rect x="30" y="250" width="250" height="560" rx="10" fill="#0e1645"/><svg x="44" y="264" width="222" height="532" viewBox="0 0 222 532"><rect width="222" height="532" fill="url(#${id}sky)"/><circle cx="150" cy="110" r="90" fill="url(#${id}sun)"/><circle cx="150" cy="110" r="38" fill="#ffe08a"/><g class="nb"><ellipse cx="60" cy="260" rx="60" ry="22" fill="#fff" opacity=".9"/><ellipse cx="90" cy="248" rx="40" ry="22" fill="#fff" opacity=".9"/><ellipse cx="170" cy="380" rx="55" ry="18" fill="#fff" opacity=".8"/></g><rect y="440" width="222" height="92" fill="#4caf6e"/></svg><rect x="148" y="264" width="12" height="532" fill="#0e1645"/><rect x="44" y="522" width="222" height="12" fill="#0e1645"/><rect x="18" y="806" width="274" height="20" rx="5" fill="#3a4fb0"/>`;
    // pizarra
    h += `<rect x="318" y="300" width="730" height="520" rx="16" fill="#7a5233"/><rect x="336" y="318" width="694" height="484" rx="8" fill="url(#${id}bd)"/>`;
    h += `<g stroke="#e9f3ea" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"><path d="M380,380 l30,0 m-15,-15 l0,30 M440,380 l30,0 M500,368 l26,0 m-26,22 l26,0"/><path d="M390,720 q40,-60 80,0 t80,0"/><circle cx="960" cy="720" r="34"/><path d="M930,380 l60,0 l-30,-50z"/></g>`;
    if (txt) h += `<text x="683" y="${txt.length > 12 ? 590 : 600}" font-family="Poppins" font-weight="800" font-size="${txt.length > 12 ? 64 : 84}" fill="#f4f7ef" text-anchor="middle" opacity=".92" letter-spacing="3">${esc(txt)}</text><path d="M470,640 L900,640" stroke="#f4f7ef" stroke-width="6" opacity=".7" stroke-linecap="round"/>`;
    h += `<rect x="336" y="802" width="694" height="22" fill="#5a3a22"/><rect x="420" y="796" width="40" height="10" rx="3" fill="#fff"/><rect x="480" y="797" width="34" height="9" rx="3" fill="${C.oro}"/>`;
    // reloj
    h += `<g transform="translate(683,210)"><circle r="62" fill="#0e1645"/><circle r="52" fill="#eef3ff"/>${[...Array(12)].map((_, i) => `<rect x="-2" y="-48" width="4" height="${i % 3 ? 7 : 13}" fill="${C.navy}" transform="rotate(${i * 30})"/>`).join('')}<rect class="hh" x="-4" y="-28" width="8" height="30" rx="4" fill="${C.navy}"/><rect class="mh" x="-2" y="-42" width="4" height="44" rx="2" fill="${C.oro}"/><circle r="6" fill="${C.navy}"/></g>`;
    // piso y zócalo
    h += `<rect x="0" y="1280" width="${W}" height="30" fill="#3a4fb0"/><rect x="0" y="1310" width="${W}" height="610" fill="#8a6440"/>${[...Array(10)].map((_, i) => `<line x1="0" y1="${1340 + i * 60}" x2="${W}" y2="${1340 + i * 60}" stroke="#6e4f31" stroke-width="4"/>`).join('')}`;
    // escritorio del profesor con manzana y libros
    h += `<rect x="760" y="1080" width="300" height="34" rx="6" fill="#6b4428"/><rect x="780" y="1114" width="260" height="170" fill="#5a3a22"/><circle cx="820" cy="1060" r="22" fill="#d9433b"/><rect x="817" y="1030" width="6" height="12" fill="#3b2a1a"/><rect x="900" y="1046" width="120" height="16" rx="3" fill="${C.oro}"/><rect x="910" y="1030" width="100" height="16" rx="3" fill="${C.cel}"/>`;
    // pupitres (dos filas)
    const desk = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-120" y="-20" width="240" height="26" rx="6" fill="#c98a4b"/><rect x="-110" y="6" width="14" height="150" fill="#2f3a5a"/><rect x="96" y="6" width="14" height="150" fill="#2f3a5a"/><rect x="-60" y="-36" width="70" height="16" rx="3" fill="${['#5b7fd6', '#d9433b', '#3fbf8a', C.oro][Math.floor(r() * 4)]}"/></g>`;
    h += desk(200, 1440, 0.85) + desk(540, 1440, 0.85) + desk(880, 1440, 0.85) + desk(140, 1660, 1.1) + desk(560, 1660, 1.1) + desk(980, 1660, 1.1);
    return {
      svg: h, upd(Q, lt, t) {
        Q('.nb')[0].setAttribute('transform', `translate(${f(Math.sin(t * 0.3) * 30)},0)`);
        Q('.mh')[0].setAttribute('transform', `rotate(${f(t * 30)})`); Q('.hh')[0].setAttribute('transform', `rotate(${f(t * 2.5 + 250)})`);
      }
    };
  }

  // ---------- columbiad: el cañón lunar de Julio Verne (1865): noche con Luna enorme, campo, cañón gigante enterrado apuntando al cielo, humo y proyectil que sube (2026-12-14) ----------
  function columbiad(o, id) {
    const r = R(1865);
    let h = `<defs>${lg(id + 'sky', [[0, '#040a12'], [0.6, '#0e2230'], [1, '#1d3a3a']])}${rg(id + 'moon', '#f4ecd0', 0.55)}${rg(id + 'fl', '#ffd27a', 0.9)}${blur(id + 'b', 18)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/>${stars(r, 90, 1100)}`;
    h += `<circle cx="760" cy="420" r="330" fill="url(#${id}moon)"/><circle cx="760" cy="420" r="190" fill="#efe6c6"/>${[[700, 360, 34], [820, 470, 24], [760, 520, 16], [690, 470, 14], [830, 350, 18]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="#d6caa4"/>`).join('')}`;
    h += `<path d="M0,1250 Q270,1190 540,1230 T1080,1210 L1080,1920 L0,1920Z" fill="#14261f"/><path d="M0,1330 Q300,1290 600,1320 T1080,1300 L1080,1920 L0,1920Z" fill="#0d1b16"/>`;
    // cañón: boca y tubo inclinado hacia la Luna
    h += `<g transform="translate(420,1420) rotate(-28)"><rect x="-90" y="-760" width="180" height="780" rx="20" fill="#6a7080"/><rect x="-90" y="-760" width="40" height="780" fill="#5a6070" opacity=".6"/>${[-600, -400, -200].map(y => `<rect x="-100" y="${y}" width="200" height="34" rx="8" fill="#2a2e35"/>`).join('')}<ellipse cx="0" cy="-760" rx="100" ry="34" fill="#1a1d22" stroke="#5a6070" stroke-width="10"/></g>`;
    h += `<ellipse cx="420" cy="1440" rx="260" ry="70" fill="#0a1410"/><rect x="200" y="1400" width="440" height="60" rx="20" fill="#2a2e35"/>`;
    // humo y destello en la boca del cañón
    for (let i = 0; i < 8; i++) h += `<circle class="hm" data-i="${i}" r="${f(50 + r() * 60)}" fill="#c9c3b0" opacity=".0"/>`;
    h += `<circle class="fl" cx="62" cy="760" r="120" fill="url(#${id}fl)" opacity="0"/>`;
    // proyectil que sube hacia la Luna
    h += `<g class="pr"><path d="M0,-60 Q22,-40 22,0 L22,40 L-22,40 L-22,0 Q-22,-40 0,-60Z" fill="#cfd5e2" stroke="#7a8094" stroke-width="5"/><rect x="-22" y="30" width="44" height="12" fill="#e8b03a"/><circle cx="0" cy="-8" r="8" fill="#0e2230"/></g>`;
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        const k = (lt % 4) / 4, mx = 420 + Math.sin(28 * Math.PI / 180) * 760, my = 1420 - Math.cos(28 * Math.PI / 180) * 760;
        const px = mx + (760 - mx) * k, py = my + (420 - my) * k;
        Q('.pr')[0].setAttribute('transform', `translate(${f(px)},${f(py)}) rotate(28) scale(${f(1.4 - k)})`);
        Q('.pr')[0].setAttribute('opacity', f(k < 0.95 ? 1 : 0));
        Q('.fl')[0].setAttribute('transform', `translate(${f(mx - 62)},${f(my - 760)})`); Q('.fl')[0].setAttribute('opacity', f(Math.max(0, 1 - k * 6)));
        Q('.hm').forEach((c, i) => { const q = ((lt * 0.35 + i / 8) % 1); c.setAttribute('cx', f(mx + Math.sin(i * 2.1) * 140 * q)); c.setAttribute('cy', f(my + 60 - q * 180)); c.setAttribute('opacity', f(0.35 * (1 - q))) });
      }
    };
  }

  // ---------- abismo: oscuridad del fondo del mar / del cosmos con tentáculos que se mecen desde abajo, un ojo enorme que se abre y polvo verde (estilo cuentos de horror cósmico, diseño propio; 2026-12-14) ----------
  function abismo(o, id) {
    const r = R(1928);
    let h = `<defs>${lg(id + 'sky', [[0, '#020806'], [0.55, '#06160f'], [1, '#0b2a1d']])}${rg(id + 'gl', '#5dffb0', 0.35)}${rg(id + 'eye', '#d9ff6a', 1)}${blur(id + 'b', 14)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/>${stars(r, 40, 900)}`;
    // ojo gigante en la oscuridad
    h += `<g class="ojo" transform="translate(540,470)"><ellipse rx="420" ry="230" fill="url(#${id}gl)"/><ellipse class="pa" rx="230" ry="105" fill="#2f6a3e" stroke="#7fd08f" stroke-width="7"/><ellipse class="ir" rx="70" ry="88" fill="url(#${id}eye)"/><ellipse class="pu" rx="14" ry="80" fill="#020806"/></g>`;
    // tentáculos
    for (let i = 0; i < 7; i++) { const x = 60 + i * 160 + (r() - 0.5) * 60, w = 46 + r() * 30; h += `<g class="tt" data-x="${f(x)}" data-i="${i}"><path d="M${-w},0 C${-w * 1.4},-260 ${w * 2.6},-420 ${w * 1.6},-${f(650 + r() * 260)} Q${w * 0.9},-${f(760 + r() * 120)} ${w * 0.3},-640 C${w * 1.5},-430 ${w * 0.6},-250 ${w},0Z" fill="${i % 2 ? '#2a5c46' : '#22503c'}" stroke="#5fae86" stroke-width="6"/>${[...Array(6)].map((_, j) => `<circle cx="${f(w * 0.35 - j * 4)}" cy="${-80 - j * 95}" r="${f(13 - j * 1.6)}" fill="#8fdcb2"/>`).join('')}</g>` }
    h += `<rect x="0" y="1700" width="${W}" height="220" fill="#020806" opacity=".85"/>`;
    for (let i = 0; i < 24; i++) h += `<circle class="dm" data-x="${f(r() * W)}" data-y="${f(r() * H)}" r="${f(1.5 + r() * 3)}" fill="#7dffbf" opacity=".45"/>`;
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        const open = Math.min(1, 0.25 + lt / 1.2) * (((t % 5) < 4.85) ? 1 : 0.1);
        Q('.pa')[0].setAttribute('ry', f(105 * open)); Q('.ir')[0].setAttribute('ry', f(88 * open)); Q('.pu')[0].setAttribute('ry', f(80 * open));
        Q('.ir')[0].setAttribute('cx', f(Math.sin(t * 0.6) * 60)); Q('.pu')[0].setAttribute('cx', f(Math.sin(t * 0.6) * 60));
        Q('.tt').forEach(g => { const i = +g.dataset.i; g.setAttribute('transform', `translate(${g.dataset.x},1780) rotate(${f(Math.sin(t * 0.8 + i * 1.3) * 9)}) scale(1,${f(0.92 + 0.08 * Math.sin(t * 0.6 + i))})`) });
        Q('.dm').forEach((c, i) => c.setAttribute('transform', `translate(${f(+c.dataset.x + Math.sin(t * 0.3 + i) * 30)},${f((+c.dataset.y - t * 25) % H + (t * 25 > +c.dataset.y ? H : 0))})`));
      }
    };
  }

  // ---------- sala_juegos[:cubo|sensor]: sala de día con TV gigante; en la pantalla un muñeco imita los movimientos (juego con cámara) y el aparato genérico va sobre el mueble (2026-12-16) ----------
  function sala_juegos(o, id) {
    const r = R(77); const dev = (o.arg || 'cubo').trim();
    let h = `<defs>${lg(id + 'wall', [[0, '#31449f'], [1, '#22307a']])}${lg(id + 'tv', [[0, '#1d7a6b'], [1, '#0f3f52']])}${rg(id + 'gl', '#8fe3ff', 0.45)}${lg(id + 'haz', [[0, '#7CFFB2'], [1, '#7CFFB2']])}</defs><rect width="${W}" height="${H}" fill="url(#${id}wall)"/>`;
    for (let x = 60; x < W; x += 120) h += `<rect x="${x}" y="0" width="60" height="1240" fill="#fff" opacity=".025"/>`;
    h += `<path d="M0,60 Q270,190 540,80 T1080,70" stroke="#0e1645" stroke-width="6" fill="none"/>${[...Array(12)].map((_, i) => { const u = i / 11, x = 30 + u * 1020, y = 78 + Math.sin(u * Math.PI * 2) * 42; return `<circle class="bo" cx="${f(x)}" cy="${f(y + 22)}" r="17" fill="${[C.oro, C.cel, '#d9433b', '#7CFFB2'][i % 4]}"/>` }).join('')}`;
    h += `<ellipse cx="540" cy="880" rx="620" ry="360" fill="url(#${id}gl)"/><rect x="170" y="670" width="740" height="430" rx="20" fill="#0a0e24"/><svg x="188" y="688" width="704" height="394" viewBox="0 0 704 394"><rect width="704" height="394" fill="url(#${id}tv)"/><g class="cl"><ellipse cx="120" cy="70" rx="70" ry="20" fill="#fff" opacity=".5"/><ellipse cx="520" cy="50" rx="90" ry="22" fill="#fff" opacity=".45"/></g><rect y="300" width="704" height="94" fill="#3fbf8a"/><rect y="300" width="704" height="10" fill="#7CFFB2"/>${[0, 1, 2, 3, 4].map(i => `<g class="mo" data-i="${i}"><circle r="24" fill="${C.oro}" stroke="#b98a2a" stroke-width="5"/><rect x="-5" y="-12" width="10" height="24" rx="4" fill="#b98a2a"/></g>`).join('')}<g class="mu"><rect x="-24" y="-112" width="48" height="66" rx="18" fill="#d9433b"/><circle cy="-140" r="32" fill="#f6d2b8"/><path d="M-33,-142 Q-34,-176 0,-176 Q34,-176 33,-142 Q18,-160 -6,-158 Q-24,-156 -33,-142Z" fill="#5a3a22"/><circle cx="-11" cy="-142" r="5" fill="#1d2240"/><circle cx="11" cy="-142" r="5" fill="#1d2240"/><path d="M-12,-128 Q0,-114 12,-128" stroke="#6b2430" stroke-width="5" fill="none"/><path class="b1" d="M-20,-100 L-62,-140" stroke="#f6d2b8" stroke-width="15" stroke-linecap="round"/><path class="b2" d="M20,-100 L62,-140" stroke="#f6d2b8" stroke-width="15" stroke-linecap="round"/><path d="M-13,-50 L-18,0 M13,-50 L18,0" stroke="#24317a" stroke-width="18" stroke-linecap="round"/></g></svg>`;
    h += `<rect x="500" y="1100" width="80" height="30" fill="#0a0e24"/><rect x="120" y="1150" width="840" height="130" rx="14" fill="#c98a4b"/><rect x="120" y="1150" width="840" height="16" rx="8" fill="#e0a765"/><rect x="150" y="1180" width="250" height="80" rx="8" fill="#a56c35"/><rect x="680" y="1180" width="250" height="80" rx="8" fill="#a56c35"/><circle cx="275" cy="1220" r="9" fill="#3a2a1e"/><circle cx="805" cy="1220" r="9" fill="#3a2a1e"/>`;
    h += dev === 'sensor' ? `<g transform="translate(540,1150)"><rect x="-14" y="-20" width="28" height="20" fill="#2a2f3f"/><rect x="-110" y="-62" width="220" height="46" rx="16" fill="#151a33" stroke="#5a6290" stroke-width="5"/>${[-72, -10, 60].map(x => `<circle cx="${x}" cy="-39" r="13" fill="#39415e"/><circle class="lz" cx="${x}" cy="-39" r="6" fill="#7CFFB2"/>`).join('')}</g>`
      : `<g transform="translate(540,1150)"><path d="M-46,-92 L-32,-110 L60,-110 L46,-92Z" fill="#cfe0ff"/><path d="M46,-92 L60,-110 L60,-18 L46,0Z" fill="#6f93d8"/><rect x="-46" y="-92" width="92" height="92" rx="10" fill="${C.cel}"/><circle cy="-48" r="24" fill="${C.navy}"/><circle class="lz" cy="-48" r="9" fill="#7CFFB2"/></g>`;
    h += `<path class="hz" d="M540,1105 L120,1640 L960,1640Z" fill="#7CFFB2" opacity=".12"/>`;
    h += `<rect x="0" y="1280" width="${W}" height="640" fill="#8a6440"/>${[...Array(11)].map((_, i) => `<rect x="0" y="${1310 + i * 58}" width="${W}" height="4" fill="#6e4f31"/>`).join('')}<ellipse cx="540" cy="1600" rx="520" ry="150" fill="#d9433b"/><ellipse cx="540" cy="1600" rx="440" ry="118" fill="${C.oro}" opacity=".85"/><ellipse cx="540" cy="1600" rx="350" ry="86" fill="#d9433b"/><path class="hz" d="M540,1110 L110,1620 Q540,1760 970,1620Z" fill="#7CFFB2" opacity=".14"/>`;
    return { svg: h, upd(Q, lt, t) {
      Q('.lz').forEach(e => e.setAttribute('opacity', f(0.6 + 0.4 * Math.sin(t * 6)))); Q('.bo').forEach((e, i) => e.setAttribute('opacity', f(0.55 + 0.45 * Math.sin(t * 3 + i * 1.7)))); Q('.hz').forEach(e => e.setAttribute('opacity', f(0.1 + 0.06 * Math.sin(t * 4))));
      Q('.cl')[0].setAttribute('transform', `translate(${f(Math.sin(t * 0.5) * 40)},0)`);
      const x = 352 + Math.sin(t * 1.3) * 190, y = 306 - Math.abs(Math.sin(t * 4.5)) * 90; Q('.mu')[0].setAttribute('transform', `translate(${f(x)},${f(y)})`);
      Q('.b1')[0].setAttribute('transform', `rotate(${f(Math.sin(t * 9) * 22)} -20 -100)`); Q('.b2')[0].setAttribute('transform', `rotate(${f(-Math.sin(t * 9) * 22)} 20 -100)`);
      Q('.mo').forEach((e, i) => { const cx = ((i * 160 + 720 - t * 120) % 800 + 800) % 800 - 40; e.setAttribute('transform', `translate(${f(cx)},${f(130 + 26 * Math.sin(t * 3 + i))}) scale(${f(Math.cos(t * 4 + i) * 0.9)},1)`) });
    } };
  }

  // ---------- podio:Nombre=dato[=rótulo]|Nombre=dato|... (rótulo opcional en vez de «4.º», si el puesto no está confirmado) : escalera de premios de 4 puestos con reflectores y confeti de papel (2026-12-16). Cima de cada puesto: x = 190, 410, 630, 850; y = 860, 1010, 1150, 1330 ----------
  function podio(o, id) {
    const r = R(31); const it = (o.arg || '').split('|').map(x => x.split('='));
    let h = `<defs>${lg(id + 'bg', [[0, '#0d1340'], [0.7, '#2a3a8c'], [1, '#3a4fb0']])}${lg(id + 'or', [[0, '#f3c65c'], [1, '#b98a2a']])}${lg(id + 'az', [[0, '#5b7fd6'], [1, '#24317a']])}${lg(id + 'gr', [[0, '#6a7396'], [1, '#2f3a5a']])}${lg(id + 'lz', [[0, '#fff1c2'], [1, '#fff1c2']])}</defs><rect width="${W}" height="${H}" fill="url(#${id}bg)"/>${stars(r, 50, 800)}`;
    h += [150, 540, 930].map((x, i) => `<g class="rf" data-i="${i}" data-x="${x}"><path d="M${x - 16},0 L${x + 16},0 L${x + 170},1500 L${x - 170},1500Z" fill="#fff1c2" opacity=".1"/></g><rect x="${x - 34}" y="-6" width="68" height="46" rx="10" fill="#0a0e24"/>`).join('');
    h += `<rect x="0" y="1500" width="${W}" height="420" fill="#1b2a6b"/><ellipse cx="520" cy="1530" rx="560" ry="60" fill="#101943"/>`;
    const top = [860, 1010, 1150, 1330], g = ['or', 'az', 'az', 'gr'];
    for (let i = 0; i < 4; i++) { const x = 85 + i * 220, y = top[i], a = it[i] || ['', '']; const fs = Math.min(42, 360 / Math.max(6, (a[0] || '').length) * 0.86);
      h += `<rect x="${x}" y="${y}" width="212" height="${1530 - y}" rx="10" fill="url(#${id}${g[i]})"/><rect x="${x - 4}" y="${y}" width="220" height="20" rx="8" fill="#fff" opacity=".28"/><text x="${x + 106}" y="${y + 74}" font-family="Poppins" font-weight="800" font-size="50" fill="${i ? '#fff' : C.navy}" text-anchor="middle">${esc(a[2] || (i + 1) + '.º')}</text><text x="${x + 106}" y="${y + 120}" font-family="Poppins" font-weight="700" font-size="${f(fs)}" fill="${i ? '#fff' : C.navy}" text-anchor="middle">${esc(a[0] || '')}</text>${a[1] ? `<text x="${x + 106}" y="${y + 174}" font-family="Poppins" font-weight="800" font-size="48" fill="${i ? C.oro : C.navy}" text-anchor="middle">${esc(a[1])}</text>` : ''}` }
    for (let i = 0; i < 34; i++) h += `<rect class="cf" data-x="${f(r() * W)}" data-y="${f(r() * 1500)}" data-v="${f(60 + r() * 90)}" width="12" height="20" rx="3" fill="${[C.oro, C.cel, '#d9433b', '#7CFFB2'][i % 4]}" opacity=".85"/>`;
    return { svg: h, upd(Q, lt, t) { twinkle(Q, t); Q('.rf').forEach((e, i) => e.setAttribute('transform', `rotate(${f(Math.sin(t * 0.9 + i * 2) * 12)} ${e.dataset.x} 0)`));
      Q('.cf').forEach((e, i) => e.setAttribute('transform', `translate(${f(+e.dataset.x + Math.sin(t * 2 + i) * 20)},${f((+e.dataset.y + t * +e.dataset.v) % 1500)}) rotate(${f(t * 160 + i * 40)})`)) } };
  }

  // ---------- cementerio:NOMBRE|años : noche de luna con niebla y una lápida grande con el nombre de un producto que ya no existe (2026-12-16). Lápida centrada en x=540, y 800-1440 ----------
  function cementerio(o, id) {
    const r = R(13); const [n, a] = (o.arg || 'R. I. P.').split('|');
    let h = `<defs>${lg(id + 'sky', [[0, '#080c2b'], [0.6, '#24317a'], [1, '#46589f']])}${rg(id + 'mo', '#e6eeff', 0.5)}${lg(id + 'st', [[0, '#b4bdd4'], [1, '#7a86a8']])}${blur(id + 'b', 26)}</defs><rect width="${W}" height="${H}" fill="url(#${id}sky)"/>${stars(r, 70, 900)}<circle cx="905" cy="290" r="260" fill="url(#${id}mo)"/><circle cx="905" cy="290" r="120" fill="#f1ecd6"/><circle cx="865" cy="260" r="20" fill="#d8d2b8"/><circle cx="943" cy="322" r="28" fill="#d8d2b8"/>`;
    h += `<path d="M0,1180 Q260,1090 560,1160 T1080,1120 L1080,1920 L0,1920Z" fill="#1a2a5c"/>`;
    const arbol = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})" stroke="#0a0f30" fill="none" stroke-linecap="round"><path d="M0,0 Q-10,-180 10,-340" stroke-width="40"/><path d="M4,-230 Q70,-300 130,-400 M8,-300 Q-60,-370 -110,-470 M10,-340 Q20,-430 70,-520 M80,-320 Q130,-330 170,-310 M-60,-390 Q-110,-390 -150,-360" stroke-width="18"/></g>`;
    h += arbol(90, 1300, 1.25) + arbol(1010, 1280, 0.9);
    const lap = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-80,0 L-80,-150 Q-80,-230 0,-230 Q80,-230 80,-150 L80,0Z" fill="#5f6c93"/><path d="M-44,-150 h88 M-44,-116 h60" stroke="#46527a" stroke-width="12" stroke-linecap="round"/></g>`;
    h += lap(170, 1290, 0.75) + lap(930, 1270, 0.65);
    h += `<path d="M0,1330 Q300,1280 620,1320 T1080,1300 L1080,1920 L0,1920Z" fill="#101c45"/><ellipse cx="540" cy="1470" rx="400" ry="50" fill="#0a1233"/>`;
    h += `<path d="M280,1450 L280,1010 Q280,790 540,790 Q800,790 800,1010 L800,1450Z" fill="#5f6c93" transform="translate(22,0)"/><path d="M270,1450 L270,1010 Q270,790 530,790 Q790,790 790,1010 L790,1450Z" fill="url(#${id}st)" stroke="#e3e9f7" stroke-width="6"/><path d="M316,1420 L316,1020 Q316,836 530,836 Q744,836 744,1020 L744,1420" fill="none" stroke="#68759a" stroke-width="6"/><path d="M660,800 L630,880 L668,930 L640,980" stroke="#56628a" stroke-width="6" fill="none"/>`;
    const fs = Math.min(96, 620 / Math.max(5, n.length));
    h += `<text x="530" y="1130" font-family="Poppins" font-weight="800" font-size="${f(fs)}" fill="${C.navy}" text-anchor="middle">${esc(n)}</text>${a ? `<text x="530" y="1225" font-family="Poppins" font-weight="700" font-size="62" fill="#2a3768" text-anchor="middle">${esc(a)}</text>` : ''}<rect x="230" y="1440" width="600" height="46" rx="12" fill="#56628a"/>`;
    for (let i = 0; i < 16; i++) { const x = 40 + i * 68; h += `<path d="M${x},1510 l-10,-44 M${x + 8},1510 l4,-54 M${x + 16},1510 l14,-40" stroke="#2c5a52" stroke-width="7" stroke-linecap="round"/>` }
    h += `<g class="fl" transform="translate(690,1440)"><path d="M0,0 Q-10,-60 6,-110" stroke="#3fbf8a" stroke-width="9" fill="none"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${f(6 + Math.cos(i * 1.257) * 22)}" cy="${f(-120 + Math.sin(i * 1.257) * 22)}" r="17" fill="${C.oro}"/>`).join('')}<circle cx="6" cy="-120" r="14" fill="#d9433b"/></g>`;
    for (let i = 0; i < 5; i++) h += `<ellipse class="nb" data-i="${i}" cx="${f(i * 270)}" cy="${f(1480 + (i % 3) * 60)}" rx="320" ry="60" fill="#cdd9ff" opacity=".17" filter="url(#${id}b)"/>`;
    return { svg: h, upd(Q, lt, t) { twinkle(Q, t); Q('.nb').forEach((e, i) => e.setAttribute('transform', `translate(${f(Math.sin(t * 0.35 + i) * 110)},0)`)) } };
  }

  // ---------- campo de colinas de día (2026-12-21): varias colinas con robles, carretera con un carro de los 90 y cerca.
  // "campo" = pasto verde tras las lluvias · "campo:vinedo" = colinas con hileras de viñedo · "campo:plaga" = viñedo arrancado (tocones, pasto seco y bichitos)
  function campo(o, id) {
    const r = R(611); const v = (o.arg || '').trim();
    const pasto = v === 'plaga' ? ['#b9a866', '#a3924f', '#8d7d3f'] : ['#5cbf5a', '#47a84a', '#36913d'];
    let h = `<defs>${lg(id + 'sky', [[0, '#2f5fc8'], [0.55, '#6d9cf0'], [1, '#cfe4ff']])}${rg(id + 'sun', '#fff2b0', 0.75)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/><circle cx="190" cy="360" r="230" fill="url(#${id}sun)"/><circle cx="190" cy="360" r="78" fill="#fff4c2"/>`;
    const cloud = (s, o2) => `<g opacity="${o2}"><circle cx="0" cy="0" r="${60 * s}" fill="#fff"/><circle cx="${70 * s}" cy="${-30 * s}" r="${75 * s}" fill="#fff"/><circle cx="${150 * s}" cy="0" r="${60 * s}" fill="#fff"/><rect x="${-60 * s}" y="0" width="${270 * s}" height="${60 * s}" rx="${30 * s}" fill="#fff"/></g>`;
    for (let i = 0; i < 7; i++) { const s = 0.5 + r() * 0.9; h += `<g class="cl" data-x="${f(r() * 1500)}" data-y="${f(220 + r() * 620)}" data-v="${f(6 + s * 10)}">${cloud(s, f(0.55 + s * 0.3))}</g>` }
    // colinas lejanas (azuladas) con arbolitos
    h += `<path d="M-40,1060 Q180,930 420,1010 T860,960 T1140,1000 L1140,${H} L-40,${H}Z" fill="#7aa89a"/>`;
    for (let i = 0; i < 12; i++) { const x = r() * W; h += `<ellipse cx="${f(x)}" cy="${f(1000 + r() * 30)}" rx="${f(16 + r() * 12)}" ry="${f(14 + r() * 8)}" fill="#5d8a7e"/>` }
    // dos colinas medias, una delante de otra (no una sola colina central)
    const hillA = `M-60,1260 Q120,1020 380,1060 Q560,1090 700,1220 L700,${H} L-60,${H}Z`;
    const hillB = `M360,1300 Q620,1050 880,1090 Q1040,1120 1140,1180 L1140,${H} L360,${H}Z`;
    h += `<clipPath id="${id}ca"><path d="${hillA}"/></clipPath><clipPath id="${id}cb"><path d="${hillB}"/></clipPath>`;
    const filas = (clip, x0, x1, y0, n, col, sec) => { let g = `<g clip-path="url(#${clip})">`;
      for (let k = 0; k < n; k++) { const y = y0 + k * 34; g += `<path d="M${x0},${y + 60} Q${(x0 + x1) / 2},${y - 70} ${x1},${y + 60}" stroke="${col}" stroke-width="${sec ? 5 : 11}" stroke-dasharray="${sec ? '6 22' : '14 9'}" fill="none" stroke-linecap="round"/>` }
      return g + '</g>' };
    const fc = v === 'vinedo' ? ['#1f6b34', '#25783b'] : ['#5a4626', '#5a4626'], sec = v === 'plaga';
    h += `<path d="${hillA}" fill="${pasto[1]}"/>` + (v ? filas(id + 'ca', -80, 720, 1050, 22, fc[0], sec) : '');
    h += `<path d="${hillB}" fill="${pasto[0]}"/>` + (v ? filas(id + 'cb', 340, 1160, 1090, 22, fc[1], sec) : '');
    // robles
    const roble = (x, y, s) => `<g transform="translate(${f(x)},${f(y)}) scale(${f(s)})"><rect x="-9" y="-70" width="18" height="72" fill="#5a3a1e"/><g class="cop">${[[-40, -90, 46], [34, -96, 44], [0, -130, 54], [-10, -70, 34]].map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="${c}" fill="${v === 'plaga' ? '#6f7a3a' : '#2b7a3a'}"/>`).join('')}<circle cx="-14" cy="-128" r="26" fill="#fff" opacity=".12"/></g></g>`;
    h += roble(150, 1120, 0.9) + roble(560, 1150, 0.7) + roble(960, 1140, 1.05);
    // primer plano: pasto, cerca y carretera con el carro
    h += `<path d="M-40,1420 Q300,1340 640,1400 T1140,1380 L1140,${H} L-40,${H}Z" fill="${pasto[2]}"/>`;
    let cerca = `<rect x="-10" y="1440" width="560" height="8" fill="#e8dcc0"/><rect x="-10" y="1475" width="560" height="8" fill="#e8dcc0"/>`;
    for (let x = 10; x < 540; x += 62) cerca += `<rect x="${x}" y="1420" width="14" height="90" rx="3" fill="#8a6a44"/>`;
    h += cerca;
    h += `<path d="M-40,1640 L1140,1540 L1140,1680 L-40,1800Z" fill="#5d6273"/><path d="M-40,1722 L1140,1612" stroke="${C.oro}" stroke-width="8" stroke-dasharray="46 34"/>`;
    // carro de los 90 estacionado (genérico)
    h += `<g transform="translate(830,1585)"><path d="M-150,-10 L-150,-60 Q-148,-78 -120,-80 L-80,-80 L-40,-128 L70,-128 L110,-80 L140,-76 Q160,-72 160,-50 L160,-10Z" fill="#c9433b"/><path d="M-30,-118 L60,-118 L92,-82 L-62,-82Z" fill="#cfe4ff"/><path d="M15,-118 L15,-82" stroke="#c9433b" stroke-width="8"/><rect x="128" y="-62" width="22" height="12" rx="4" fill="#fff4c2"/><circle cx="-90" cy="-8" r="30" fill="#1d2240"/><circle cx="-90" cy="-8" r="12" fill="#9aa3b8"/><circle cx="100" cy="-8" r="30" fill="#1d2240"/><circle cx="100" cy="-8" r="12" fill="#9aa3b8"/></g>`;
    if (v === 'plaga') for (let i = 0; i < 14; i++) h += `<g class="bug" data-x="${f(r() * W)}" data-y="${f(1440 + r() * 120)}" data-v="${f(10 + r() * 20)}"><ellipse cx="0" cy="0" rx="9" ry="6" fill="#3a2a14"/><circle cx="9" cy="-1" r="4" fill="#3a2a14"/></g>`;
    for (let i = 0; i < 4; i++) h += `<path class="bd" data-i="${i}" d="M-14,0 Q-7,-8 0,0 Q7,-8 14,0" stroke="#0b1340" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    return {
      svg: h, upd(Q, lt, t) {
        Q('.cl').forEach(e => e.setAttribute('transform', `translate(${f(((+e.dataset.x + t * +e.dataset.v) % 1500) - 300)},${e.dataset.y})`));
        Q('.cop').forEach((e, i) => e.setAttribute('transform', `rotate(${f(Math.sin(t * 0.9 + i) * 1.5)} 0 -70)`));
        Q('.bd').forEach((e, i) => { const x = ((t * 55 + i * 70) % 1400) - 200; e.setAttribute('transform', `translate(${f(x)},${f(700 + i * 40 + Math.sin(t * 2 + i) * 10)}) scale(1,${f(0.6 + 0.6 * Math.abs(Math.sin(t * 8 + i)))})`) });
        Q('.bug').forEach((e, i) => e.setAttribute('transform', `translate(${f(+e.dataset.x + Math.sin(t * 0.8 + i) * +e.dataset.v * 2)},${f(+e.dataset.y + Math.sin(t * 3 + i) * 3)})`));
      }
    };
  }


  // ---------- conjunto residencial de Bogotá: torres de ladrillo, cerros orientales con la iglesia en la cima, portería con letrero (TEXTO opcional), zonas verdes (2026-12-22) ----------
  function conjunto(o, id) {
    const r = R(223); const txt = o.arg || '';
    let h = `<defs>${lg(id + 'sky', [[0, '#5b8fe0'], [0.55, '#A9C8FF'], [1, '#ffe2b0']])}${rg(id + 'sun', '#fff3c4', 0.8)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/><circle cx="860" cy="330" r="200" fill="url(#${id}sun)"/><circle cx="860" cy="330" r="70" fill="#fff3c4"/>`;
    h += `<g class="nub">${[[120, 260, 1], [520, 180, 0.8], [900, 520, 0.9], [300, 600, 0.7]].map(([x, y, s]) => `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="0" rx="110" ry="42" fill="#fff" opacity=".92"/><ellipse cx="-60" cy="12" rx="70" ry="32" fill="#fff" opacity=".92"/><ellipse cx="70" cy="10" rx="80" ry="34" fill="#fff" opacity=".92"/></g>`).join('')}</g>`;
    // cerros orientales con la iglesia en la cima
    h += `<path d="M-40,1060 Q120,880 300,900 Q420,760 560,700 Q700,780 820,860 Q960,820 1120,900 L1120,1300 L-40,1300Z" fill="#3f7a6a"/><path d="M-40,1120 Q200,990 420,1030 Q640,940 860,1010 Q1000,980 1120,1020 L1120,1300 L-40,1300Z" fill="#2f6b5a"/>`;
    h += `<g transform="translate(560,700)"><rect x="-26" y="-40" width="52" height="40" fill="#f4f6fb"/><rect x="-10" y="-80" width="20" height="44" fill="#f4f6fb"/><path d="M-14,-80 L0,-100 L14,-80Z" fill="#f4f6fb"/><rect x="-6" y="-24" width="12" height="24" fill="#8a93ad"/></g>`;
    // torres de ladrillo
    const torre = (x, y, w, hh, pisos, cols) => {
      let t = `<g transform="translate(${x},${y})"><rect x="0" y="${-hh}" width="${w}" height="${hh}" fill="#b5523b"/><rect x="${w - 22}" y="${-hh}" width="22" height="${hh}" fill="#93402e"/><rect x="-8" y="${-hh - 18}" width="${w + 16}" height="22" fill="#e9e2d6"/>`;
      const cw = (w - 30) / cols, ph = (hh - 40) / pisos;
      for (let p = 0; p < pisos; p++) { t += `<rect x="0" y="${f(-hh + 20 + p * ph + ph - 6)}" width="${w}" height="6" fill="#e9e2d6" opacity=".55"/>`; for (let c = 0; c < cols; c++) t += `<rect class="${r() < 0.35 ? 'vl' : ''}" x="${f(10 + c * cw)}" y="${f(-hh + 26 + p * ph)}" width="${f(cw - 12)}" height="${f(ph - 18)}" fill="${r() < 0.35 ? '#ffd98a' : '#cfe0ff'}" stroke="#e9e2d6" stroke-width="3"/>` }
      return t + `</g>`;
    };
    h += torre(40, 1240, 250, 560, 9, 3) + torre(780, 1240, 260, 620, 10, 3) + torre(360, 1250, 360, 470, 7, 4);
    // zona verde, árboles y portería
    h += `<rect x="0" y="1240" width="${W}" height="680" fill="#3d8a63"/><rect x="0" y="1240" width="${W}" height="16" fill="#4fa878"/>`;
    h += `<g class="arb">${[[90, 1300], [330, 1290], [750, 1290], [1000, 1305]].map(([x, y]) => `<g transform="translate(${x},${y})"><rect x="-9" y="-70" width="18" height="70" fill="#5a3a22"/><circle cx="0" cy="-100" r="52" fill="#2f7a52"/><circle cx="-30" cy="-80" r="36" fill="#3d8a63"/><circle cx="30" cy="-84" r="38" fill="#2f7a52"/></g>`).join('')}</g>`;
    h += `<rect x="0" y="1330" width="${W}" height="70" fill="#e9e2d6"/><rect x="0" y="1330" width="${W}" height="10" fill="#c9bfae"/>`;
    for (let x = 14; x < W; x += 34) if (x < 400 || x > 680) h += `<rect x="${x}" y="1270" width="8" height="64" fill="#1B2A6B"/>`;
    h += `<rect x="0" y="1268" width="400" height="8" fill="#1B2A6B"/><rect x="680" y="1268" width="400" height="8" fill="#1B2A6B"/>`;
    h += `<g transform="translate(540,1400)"><rect x="-150" y="-150" width="300" height="150" fill="#1B2A6B" opacity=".25"/><rect x="-160" y="-210" width="24" height="210" fill="#e9e2d6"/><rect x="136" y="-210" width="24" height="210" fill="#e9e2d6"/>`;
    h += `<rect x="-200" y="-260" width="400" height="60" rx="12" fill="${C.navy}"/>${txt ? `<text x="0" y="-220" text-anchor="middle" font-family="Poppins, sans-serif" font-weight="800" font-size="${txt.length > 18 ? 28 : 34}" fill="${C.oro}">${esc(txt)}</text>` : ''}`;
    h += `<g class="bar"><rect x="-136" y="-110" width="272" height="16" rx="8" fill="#f4f6fb"/>${[0, 1, 2, 3].map(i => `<rect x="${-136 + 20 + i * 64}" y="-110" width="30" height="16" fill="#d9433b"/>`).join('')}</g></g>`;
    h += `<g transform="translate(860,1400)"><rect x="-80" y="-150" width="160" height="150" fill="#f4f6fb"/><rect x="-96" y="-170" width="192" height="26" fill="${C.navy2}"/><rect x="-60" y="-120" width="120" height="60" fill="#A9C8FF"/><rect x="-24" y="-50" width="48" height="50" fill="${C.navy2}"/></g>`;
    h += `<rect x="0" y="1400" width="${W}" height="520" fill="#8a93ad"/><rect x="0" y="1400" width="${W}" height="10" fill="#6f7894"/>`;
    h += `<g class="paj">${[0, 1, 2].map(i => `<path d="M${-30 + i * 40},${i * 18} q14,-14 28,0 q14,-14 28,0" stroke="${C.navy2}" stroke-width="4" fill="none"/>`).join('')}</g>`;
    return {
      svg: h, upd(Q, lt, t) {
        Q('.nub')[0].setAttribute('transform', `translate(${f((t * 14) % 200 - 100)},0)`);
        Q('.vl').forEach((w, i) => w.setAttribute('opacity', f(0.75 + 0.25 * Math.sin(t * 1.6 + i))));
        Q('.arb')[0].setAttribute('transform', `rotate(${f(Math.sin(t * 0.8) * 0.4)} 540 1300)`);
        Q('.paj')[0].setAttribute('transform', `translate(${f(((t * 60) % 1400) - 200)},${f(420 + Math.sin(t * 2) * 20)})`);
      }
    };
  }

  // ---------- reino de fantasía de día (2026-12-23): castillo genérico sobre una colina con torres, banderas doradas, camino, montañas lejanas, nubes y pájaros.
  // Castillo en x≈700, y 560-1060; colina hasta y≈1250. Genérico (no copia ningún castillo de un juego).
  function reino(o, id) {
    const r = R(1986);
    let h = `<defs>${lg(id + 'sky', [[0, '#3a6fd6'], [0.6, '#8fb8ff'], [1, '#e3eeff']])}${rg(id + 'sun', '#fff2b0', 0.75)}${lg(id + 'pi', [[0, '#d9e1f2'], [1, '#9aa7c7']])}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/><circle cx="220" cy="330" r="220" fill="url(#${id}sun)"/><circle cx="220" cy="330" r="74" fill="#fff4c2"/>`;
    const cloud = s => `<circle cx="0" cy="0" r="${60 * s}" fill="#fff"/><circle cx="${70 * s}" cy="${-28 * s}" r="${72 * s}" fill="#fff"/><circle cx="${145 * s}" cy="0" r="${58 * s}" fill="#fff"/><rect x="${-60 * s}" y="0" width="${265 * s}" height="${56 * s}" rx="${28 * s}" fill="#fff"/>`;
    for (let i = 0; i < 6; i++) { const s = 0.5 + r() * 0.8; h += `<g class="cl" data-x="${f(r() * 1500)}" data-y="${f(200 + r() * 560)}" data-v="${f(5 + s * 9)}" opacity="${f(0.6 + s * 0.3)}">${cloud(s)}</g>` }
    // montañas lejanas con nieve
    h += `<path d="M-40,1000 L140,700 L260,820 L420,610 L600,860 L760,660 L920,830 L1120,640 L1120,1100 L-40,1100Z" fill="#7d93c9"/>`;
    h += `<path d="M140,700 L185,775 L160,770 L120,735Z M420,610 L470,690 L440,684 L392,655Z M760,660 L805,730 L772,725 L735,698Z M1120,640 L1120,715 L1080,690Z" fill="#f4f6fb"/>`;
    // colinas
    h += `<path d="M-40,1180 Q200,1040 430,1100 T1120,1060 L1120,${H} L-40,${H}Z" fill="#5fb064"/>`;
    h += `<path d="M300,1260 Q520,980 760,1000 Q960,1020 1120,1120 L1120,${H} L300,${H}Z" fill="#4c9a52"/>`;
    // castillo
    const torre = (x, y, w, hh, b) => `<rect x="${x - w / 2}" y="${y - hh}" width="${w}" height="${hh}" fill="url(#${id}pi)" stroke="#6f7c9e" stroke-width="5"/>${[...Array(Math.floor(w / 26))].map((_, i) => `<rect x="${f(x - w / 2 + 4 + i * 26)}" y="${y - hh - 16}" width="16" height="18" fill="#c3cce3"/>`).join('')}<path d="M${x - w / 2 - 10},${y - hh} L${x},${y - hh - w * 1.2} L${x + w / 2 + 10},${y - hh}Z" fill="${C.navy2}" stroke="${C.navy}" stroke-width="5"/><rect x="${x - 3}" y="${y - hh - w * 1.2 - 60}" width="6" height="62" fill="#5a3a22"/><path class="flg" data-x="${x + 3}" data-y="${y - hh - w * 1.2 - 60}" data-i="${b}" d="M0,0 Q22,-6 44,4 Q30,12 44,22 Q22,28 0,22Z" fill="${C.oro}"/><rect x="${x - 9}" y="${y - hh + 40}" width="18" height="34" rx="9" fill="#2a3352"/>`;
    h += `<g>`;
    h += `<rect x="560" y="900" width="300" height="160" fill="url(#${id}pi)" stroke="#6f7c9e" stroke-width="5"/>${[...Array(11)].map((_, i) => `<rect x="${566 + i * 27}" y="884" width="16" height="18" fill="#c3cce3"/>`).join('')}`;
    h += torre(560, 1060, 90, 300, 0) + torre(860, 1060, 90, 300, 1) + torre(710, 920, 120, 260, 2);
    h += `<path d="M680,1060 L680,990 Q710,955 740,990 L740,1060Z" fill="#3a2a1e"/>${[620, 800].map(x => `<rect x="${x - 10}" y="950" width="20" height="34" rx="10" fill="#2a3352"/>`).join('')}`;
    h += `</g>`;
    // camino
    h += `<path d="M710,1060 Q640,1150 700,1230 T560,1450 Q480,1560 520,${H} L640,${H} Q610,1570 690,1460 T820,1240 Q760,1150 740,1060Z" fill="#e3cf9a"/>`;
    // primer plano
    h += `<path d="M-40,1420 Q260,1340 560,1400 T1120,1360 L1120,${H} L-40,${H}Z" fill="#3f8a46"/>`;
    const arbol = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-10" y="-80" width="20" height="82" fill="#5a3a1e"/><g class="cop"><circle cx="0" cy="-130" r="58" fill="#2b7a3a"/><circle cx="-40" cy="-100" r="42" fill="#33883f"/><circle cx="40" cy="-104" r="44" fill="#2b7a3a"/><circle cx="-16" cy="-142" r="24" fill="#fff" opacity=".12"/></g></g>`;
    h += arbol(120, 1240, 0.9) + arbol(330, 1200, 0.6) + arbol(1000, 1220, 0.8) + arbol(80, 1520, 1.3) + arbol(990, 1500, 1.2);
    for (let i = 0; i < 16; i++) { const x = r() * W, y = 1480 + r() * 380; h += `<circle cx="${f(x)}" cy="${f(y)}" r="7" fill="${[C.oro, '#fff', '#ff9ab0'][i % 3]}"/>` }
    for (let i = 0; i < 4; i++) h += `<path class="bd" data-i="${i}" d="M-14,0 Q-7,-8 0,0 Q7,-8 14,0" stroke="#0b1340" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    return {
      svg: h, upd(Q, lt, t) {
        Q('.cl').forEach(e => e.setAttribute('transform', `translate(${f(((+e.dataset.x + t * +e.dataset.v) % 1500) - 300)},${e.dataset.y})`));
        Q('.flg').forEach(e => e.setAttribute('transform', `translate(${e.dataset.x},${e.dataset.y}) scale(1,${f(0.85 + 0.15 * Math.sin(t * 5 + +e.dataset.i))}) skewY(${f(Math.sin(t * 4 + +e.dataset.i) * 6)})`));
        Q('.cop').forEach((e, i) => e.setAttribute('transform', `rotate(${f(Math.sin(t * 0.9 + i) * 1.5)} 0 -80)`));
        Q('.bd').forEach((e, i) => { const x = ((t * 60 + i * 80) % 1400) - 200; e.setAttribute('transform', `translate(${f(x)},${f(560 + i * 36 + Math.sin(t * 2 + i) * 10)}) scale(1,${f(0.6 + 0.6 * Math.abs(Math.sin(t * 8 + i)))})`) });
      }
    };
  }

  // ---------- sala_cine[:TEXTO]: sala de cine a oscuras (2026-12-23): pantalla gigante con un reino al atardecer (castillo genérico en silueta), telón rojo,
  // haz del proyector, butacas y público de espaldas con crispetas. Pantalla en x 90-990, y 300-860. TEXTO opcional en la pantalla (p. ej. "PRÓXIMAMENTE").
  function sala_cine(o, id) {
    const r = R(2027); const txt = (o.arg || '').trim();
    let h = `<defs>${lg(id + 'wall', [[0, '#0a0f30'], [1, '#141c4f']])}${lg(id + 'scr', [[0, '#f0a050'], [0.55, '#e86a5a'], [1, '#5a2a6b']])}${lg(id + 'haz', [[0, '#fff1c2'], [1, '#fff1c2']])}${blur(id + 'b', 22)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}wall)"/>`;
    // resplandor y pantalla
    h += `<rect x="60" y="270" width="960" height="620" rx="12" fill="#f0a050" opacity=".18" filter="url(#${id}b)"/><rect x="80" y="290" width="920" height="580" rx="8" fill="#0a0e24"/>`;
    h += `<svg x="90" y="300" width="900" height="560" viewBox="0 0 900 560"><rect width="900" height="560" fill="url(#${id}scr)"/><circle cx="450" cy="330" r="120" fill="#ffe08a" opacity=".9"/>`;
    h += `<path d="M0,420 L130,300 L230,370 L360,260 L470,360 L590,280 L720,380 L900,290 L900,560 L0,560Z" fill="#7a3a6b" opacity=".8"/>`;
    h += `<path d="M0,470 Q200,380 420,420 Q560,330 700,360 Q820,380 900,440 L900,560 L0,560Z" fill="#2a1840"/>`;
    h += `<g fill="#2a1840"><rect x="500" y="250" width="40" height="130"/><path d="M490,250 L520,190 L550,250Z"/><rect x="560" y="290" width="120" height="90"/><rect x="660" y="230" width="40" height="150"/><path d="M650,230 L680,170 L710,230Z"/><rect x="590" y="200" width="50" height="100"/><path d="M580,200 L615,130 L650,200Z"/></g>`;
    h += `<g class="kn" fill="#1a0f2a"><rect x="190" y="400" width="22" height="60" rx="6"/><circle cx="201" cy="388" r="14"/><rect x="216" y="360" width="6" height="90" transform="rotate(20 219 405)"/></g>`;
    if (txt) h += `<text x="450" y="530" font-family="Poppins" font-weight="800" font-size="${txt.length > 14 ? 40 : 52}" fill="#fff" text-anchor="middle" letter-spacing="6" opacity=".85">${esc(txt)}</text>`;
    h += `<rect class="flk" width="900" height="560" fill="#fff" opacity="0"/></svg>`;
    // telón
    const telon = (x, k) => `<g class="tl" data-k="${k}">${[0, 1, 2, 3].map(i => `<rect x="${x + k * i * 26}" y="200" width="30" height="1100" rx="14" fill="${i % 2 ? '#8e1f2b' : '#b3262e'}"/>`).join('')}</g>`;
    h += telon(-10, 1) + telon(1060, -1) + `<rect x="0" y="180" width="${W}" height="70" fill="#8e1f2b"/>${[...Array(14)].map((_, i) => `<path d="M${i * 80},250 q40,40 80,0" fill="#b3262e"/>`).join('')}<rect x="0" y="176" width="${W}" height="10" fill="${C.oro}"/>`;
    // haz del proyector desde atrás (arriba a la derecha)
    h += `<path class="hz" d="M1040,120 L80,330 L80,860 L1040,150Z" fill="url(#${id}haz)" opacity=".06"/>`;
    for (let i = 0; i < 20; i++) h += `<circle class="pv" data-x="${f(r() * W)}" data-y="${f(300 + r() * 600)}" r="${f(1.5 + r() * 2.5)}" fill="#fff1c2" opacity=".35"/>`;
    // butacas y público de espaldas
    const fila = (y, s, n, off) => { let g = ''; for (let i = 0; i < n; i++) { const x = off + i * 150 * s; const ocup = r() < 0.75; g += `<g transform="translate(${f(x)},${y}) scale(${s})"><rect x="-62" y="-90" width="124" height="150" rx="22" fill="#a32630"/><rect x="-62" y="-90" width="124" height="22" rx="10" fill="#c8323d"/>`;
      if (ocup) { const pc = ['#1f1a17', '#5a3a22', '#7a5a34', '#2a2a30', '#8a3a22'][Math.floor(r() * 5)]; g += `<g class="cb" data-i="${i}"><rect x="-44" y="-150" width="88" height="80" rx="30" fill="#2a3352"/><circle cx="0" cy="-180" r="42" fill="${pc}"/></g>`;
        if (r() < 0.3) g += `<g transform="translate(52,-120)"><path d="M-20,0 L20,0 L14,40 L-14,40Z" fill="#f4f6fb"/><path d="M-14,0 L-10,40 M0,0 L0,40 M14,0 L10,40" stroke="#d9433b" stroke-width="5"/>${[-12, 0, 12, -6, 6].map((xx, j) => `<circle cx="${xx}" cy="${-4 - (j > 2 ? 10 : 0)}" r="9" fill="#fff4c2"/>`).join('')}</g>` }
      g += `</g>` } return g };
    h += `<rect x="0" y="1260" width="${W}" height="660" fill="#070b24"/>`;
    h += fila(1400, 0.8, 9, 0) + fila(1600, 1, 8, -30) + fila(1840, 1.25, 7, 20);
    return {
      svg: h, upd(Q, lt, t) {
        Q('.flk')[0].setAttribute('opacity', f(0.04 + 0.04 * Math.sin(t * 23) * Math.sin(t * 7)));
        Q('.hz')[0].setAttribute('opacity', f(0.06 + 0.02 * Math.sin(t * 9)));
        Q('.kn')[0].setAttribute('transform', `translate(${f(((t * 40) % 360))},0)`);
        Q('.pv').forEach((e, i) => e.setAttribute('transform', `translate(${f(+e.dataset.x + Math.sin(t * 0.4 + i) * 30)},${f(+e.dataset.y + Math.sin(t * 0.3 + i * 2) * 20)})`));
        Q('.tl').forEach(e => e.setAttribute('transform', `translate(${f(Math.sin(t * 0.8) * 4 * +e.dataset.k)},0)`));
        Q('.cb').forEach((e, i) => e.setAttribute('transform', `rotate(${f(Math.sin(t * 0.7 + i * 1.9) * 2)} 0 -70)`));
      }
    };
  }

  // ---------- edificio[:TEXTO]: oficina pública sencilla de un piso en California, de día (2026-12-23): fachada beige, letrero sobre la puerta (TEXTO), puerta de vidrio,
  // ventanas con persianas, palmeras, andén y un carro. Puerta en x≈540, y 980-1300.
  function edificio(o, id) {
    const r = R(2014); const txt = (o.arg || 'OFICINA').trim();
    let h = `<defs>${lg(id + 'sky', [[0, '#4a86e8'], [0.6, '#9fc4ff'], [1, '#ffe6bd']])}${rg(id + 'sun', '#fff2b0', 0.75)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/><circle cx="880" cy="320" r="200" fill="url(#${id}sun)"/><circle cx="880" cy="320" r="70" fill="#fff4c2"/>`;
    h += `<g class="nub">${[[160, 300, 1], [520, 220, 0.8], [300, 560, 0.7]].map(([x, y, s2]) => `<g transform="translate(${x},${y}) scale(${s2})"><ellipse rx="110" ry="40" fill="#fff" opacity=".9"/><ellipse cx="-60" cy="12" rx="70" ry="30" fill="#fff" opacity=".9"/><ellipse cx="70" cy="10" rx="80" ry="32" fill="#fff" opacity=".9"/></g>`).join('')}</g>`;
    h += `<path d="M-40,880 Q220,800 480,840 T1120,820 L1120,1000 L-40,1000Z" fill="#8fae9a"/>`;
    const palma = (x, y, s2) => `<g transform="translate(${x},${y}) scale(${s2})"><path d="M-8,0 Q-18,-200 10,-420" stroke="#8a6a44" stroke-width="22" fill="none"/><g class="hoj" data-x="10" data-y="-420">${[-150, -110, -60, -20, 30, 80].map(a => `<path d="M10,-420 q${f(Math.cos(a * Math.PI / 180) * 90)},${f(Math.sin(a * Math.PI / 180) * 90 - 30)} ${f(Math.cos(a * Math.PI / 180) * 170)},${f(Math.sin(a * Math.PI / 180) * 170 + 40)}" stroke="#2f8a4a" stroke-width="20" fill="none" stroke-linecap="round"/>`).join('')}</g></g>`;
    h += palma(90, 1330, 1) + palma(1000, 1320, 0.9);
    // edificio
    h += `<rect x="150" y="760" width="780" height="560" fill="#e9dcc0"/><rect x="150" y="760" width="780" height="40" fill="#d6c6a4"/><rect x="130" y="730" width="820" height="40" rx="6" fill="#c9b893"/>`;
    h += `<rect x="290" y="830" width="500" height="96" rx="12" fill="${C.navy2}"/><text x="540" y="${txt.length > 14 ? 890 : 896}" font-family="Poppins" font-weight="800" font-size="${txt.length > 14 ? 32 : 40}" fill="#fff" text-anchor="middle" letter-spacing="2">${esc(txt)}</text>`;
    h += `<rect x="450" y="970" width="180" height="350" fill="#5b6f96"/><rect x="462" y="982" width="74" height="330" fill="#a9c8ff" opacity=".85"/><rect x="544" y="982" width="74" height="330" fill="#a9c8ff" opacity=".85"/><rect x="525" y="1130" width="10" height="40" rx="4" fill="#d6c6a4"/><rect x="545" y="1130" width="10" height="40" rx="4" fill="#d6c6a4"/><path d="M470,1000 L520,1060" stroke="#fff" stroke-width="10" opacity=".4"/>`;
    [[200, 980], [740, 980]].forEach(([x, y]) => { h += `<rect x="${x}" y="${y}" width="160" height="180" fill="#5b6f96"/><rect x="${x + 10}" y="${y + 10}" width="140" height="160" fill="#cfe0ff"/>${[...Array(7)].map((_, i) => `<rect x="${x + 10}" y="${y + 14 + i * 22}" width="140" height="10" fill="#e9eef8"/>`).join('')}` });
    h += `<rect x="0" y="1320" width="${W}" height="80" fill="#c9ccd6"/><rect x="0" y="1320" width="${W}" height="10" fill="#e3e6ef"/><rect x="0" y="1400" width="${W}" height="520" fill="#5d6273"/><path d="M0,1640 L${W},1640" stroke="${C.oro}" stroke-width="8" stroke-dasharray="46 34"/>`;
    h += `<g transform="translate(860,1560)"><path d="M-150,-10 L-150,-60 Q-148,-78 -120,-80 L-80,-80 L-40,-128 L70,-128 L110,-80 L140,-76 Q160,-72 160,-50 L160,-10Z" fill="#3f6ad8"/><path d="M-30,-118 L60,-118 L92,-82 L-62,-82Z" fill="#cfe4ff"/><circle cx="-90" cy="-8" r="30" fill="#1d2240"/><circle cx="-90" cy="-8" r="12" fill="#9aa3b8"/><circle cx="100" cy="-8" r="30" fill="#1d2240"/><circle cx="100" cy="-8" r="12" fill="#9aa3b8"/></g>`;
    for (let i = 0; i < 3; i++) h += `<path class="bd" data-i="${i}" d="M-14,0 Q-7,-8 0,0 Q7,-8 14,0" stroke="#0b1340" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    return { svg: h, upd(Q, lt, t) {
      Q('.nub')[0].setAttribute('transform', `translate(${f((t * 14) % 200 - 100)},0)`);
      Q('.hoj').forEach((e, i) => e.setAttribute('transform', `rotate(${f(Math.sin(t * 1.2 + i) * 4)} 10 -420)`));
      Q('.bd').forEach((e, i) => { const x = ((t * 55 + i * 90) % 1400) - 200; e.setAttribute('transform', `translate(${f(x)},${f(560 + i * 40 + Math.sin(t * 2 + i) * 10)}) scale(1,${f(0.6 + 0.6 * Math.abs(Math.sin(t * 8 + i)))})`) });
    } };
  }

  // ---------- parqueadero[:sorteo]: parqueadero cubierto de un conjunto (2026-12-23): columnas, lámparas, cupos numerados con carros y cupos libres;
  // con ":sorteo" una pantalla arriba muestra números que giran como en una tómbola y se detienen en uno, con papelitos. Pantalla en x 230-850, y 770-1110 (debajo del texto).
  function parqueadero(o, id) {
    const r = R(305); const sorteo = (o.arg || '').trim() === 'sorteo';
    let h = `<defs>${lg(id + 'wall', [[0, '#1b2a6b'], [1, '#2a3a8c']])}${lg(id + 'fl', [[0, '#4a5068'], [1, '#2f3448']])}${rg(id + 'lz', '#fff6d6', 0.55)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}wall)"/><rect x="0" y="0" width="${W}" height="120" fill="#141c4f"/>`;
    for (let i = 0; i < 4; i++) { const x = 70 + i * 290; h += `<rect x="${x}" y="120" width="160" height="22" rx="8" fill="#e9eef8"/><ellipse class="lz" cx="${x + 80}" cy="230" rx="200" ry="140" fill="url(#${id}lz)"/>` }
    // pared del fondo con franja
    h += `<rect x="0" y="900" width="${W}" height="360" fill="#33449a"/><rect x="0" y="1060" width="${W}" height="40" fill="${C.oro}"/>`;
    // piso en perspectiva
    h += `<path d="M0,1260 L${W},1260 L${W},${H} L0,${H}Z" fill="url(#${id}fl)"/>`;
    const cupos = [101, 102, 103, 104, 105];
    for (let i = 0; i <= 5; i++) { const xt = 0 + i * 216, xb = -300 + i * 336; h += `<path d="M${xt},1262 L${xb},${H}" stroke="#f4f6fb" stroke-width="10"/>` }
    cupos.forEach((n, i) => { const cx = 108 + i * 216; h += `<text x="${cx}" y="1330" font-family="Poppins" font-weight="800" font-size="44" fill="#f4f6fb" text-anchor="middle" opacity=".9">${n}</text>` });
    // carros (vista trasera) en algunos cupos
    const carro = (cx, col) => `<g transform="translate(${cx},1560)"><rect x="-120" y="-150" width="240" height="140" rx="30" fill="${col}"/><path d="M-90,-150 L-70,-220 L70,-220 L90,-150Z" fill="${col}"/><path d="M-76,-156 L-60,-206 L60,-206 L76,-156Z" fill="#a9c8ff"/><rect x="-110" y="-110" width="50" height="22" rx="8" fill="#d9433b"/><rect x="60" y="-110" width="50" height="22" rx="8" fill="#d9433b"/><rect x="-40" y="-70" width="80" height="28" rx="5" fill="#f4f6fb"/><rect x="-110" y="-14" width="50" height="30" rx="8" fill="#1d2240"/><rect x="60" y="-14" width="50" height="30" rx="8" fill="#1d2240"/></g>`;
    h += carro(130, '#c9433b') + carro(560, '#e6eeff') + carro(990, '#3f6ad8');
    // columnas
    [[300, 0.9], [780, 0.9]].forEach(([x]) => { h += `<rect x="${x - 34}" y="140" width="68" height="1130" fill="#c9ccd6"/><rect x="${x - 34}" y="1130" width="68" height="60" fill="${C.oro}"/><rect x="${x - 34}" y="1190" width="68" height="40" fill="#1d2240"/>` });
    if (sorteo) {
      h += `<g><rect x="230" y="770" width="620" height="340" rx="26" fill="#0a0e24" stroke="${C.oro}" stroke-width="8"/><text x="540" y="852" font-family="Poppins" font-weight="800" font-size="50" fill="${C.oro}" text-anchor="middle" letter-spacing="6">SORTEO</text>`;
      h += `<svg x="290" y="880" width="500" height="190" viewBox="0 0 500 190"><rect width="500" height="190" rx="18" fill="#141c4f"/><g class="rl">${[...Array(12)].map((_, i) => `<text x="250" y="${130 + i * 160}" font-family="Poppins" font-weight="800" font-size="130" fill="#fff" text-anchor="middle">${[101, 205, 312, 104, 418, 223, 307, 115, 402, 210, 103, 103][i]}</text>`).join('')}</g></svg></g>`;
      for (let i = 0; i < 30; i++) h += `<rect class="cf" data-x="${f(r() * W)}" data-y="${f(r() * 1300)}" data-v="${f(70 + r() * 90)}" width="12" height="20" rx="3" fill="${[C.oro, C.cel, '#d9433b', '#7CFFB2'][i % 4]}" opacity="0"/>`;
    }
    return { svg: h, upd(Q, lt, t) {
      Q('.lz').forEach((e, i) => e.setAttribute('opacity', f(0.75 + 0.25 * Math.sin(t * 3 + i * 1.7))));
      if (sorteo) { const k = Math.min(1, lt / 2.2), e = 1 - Math.pow(1 - k, 3); Q('.rl')[0].setAttribute('transform', `translate(0,${f(-e * 160 * 10)})`);
        Q('.cf').forEach((c, i) => { c.setAttribute('opacity', k >= 1 ? 0.9 : 0); c.setAttribute('transform', `translate(${f(+c.dataset.x + Math.sin(t * 2 + i) * 20)},${f((+c.dataset.y + (lt - 2.2) * +c.dataset.v) % 1300)}) rotate(${f(t * 160 + i * 40)})`) }) }
    } };
  }


  // ---------- boda_virtual[:noche]: boda dentro de un videojuego, junto a un lago (2026-12-26, video de los agentes de IA que se casaron): cielo de atardecer
  // (o de noche con estrellas y faroles), montañas, lago brillante, arco de flores en x 310-770 / y 760-1330, alfombra hacia el arco, pétalos y corazones
  // pixelados que flotan (toque de videojuego). Personajes de pie en y ≈ 1450-1600.
  function boda_virtual(o, id) {
    const r = R(1712); const noche = (o.arg || '').trim() === 'noche';
    const cielo = noche ? [[0, '#0b1240'], [0.6, '#2a2a7a'], [1, '#5a3a8a']] : [[0, '#6a7fe0'], [0.45, '#c79ae0'], [0.8, '#ffb3a7'], [1, '#ffd7a0']];
    let h = `<defs>${lg(id + 'sky', cielo)}${rg(id + 'sun', noche ? '#fff6d6' : '#fff2b0', noche ? 0.5 : 0.8)}${lg(id + 'lake', noche ? [[0, '#3a3a9a'], [1, '#141c4f']] : [[0, '#ffc6b0'], [0.35, '#8fa8f0'], [1, '#3f5bc4']])}${rg(id + 'lz', '#ffe9a8', 0.7)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/>`;
    if (noche) h += stars(r, 90, 900) + `<circle cx="820" cy="300" r="160" fill="url(#${id}sun)"/><circle cx="820" cy="300" r="62" fill="#fff6d6"/>`;
    else h += `<circle cx="540" cy="860" r="330" fill="url(#${id}sun)"/><circle cx="540" cy="880" r="120" fill="#fff1c2" opacity=".95"/>`;
    // nubes pixeladas
    const px = (x, y, s2) => `<g class="pc" data-x="${x}" data-y="${y}" opacity="${noche ? 0.25 : 0.85}">${[[0, 0, 4, 1], [1, -1, 2, 1], [-1, 1, 6, 1]].map(([a, b, w, hh]) => `<rect x="${a * 22 * s2}" y="${b * 22 * s2}" width="${w * 22 * s2}" height="${hh * 22 * s2}" fill="#fff"/>`).join('')}</g>`;
    h += px(80, 380, 1.4) + px(640, 260, 1.1) + px(380, 560, 0.9) + px(880, 520, 1.2);
    // montañas
    h += `<path d="M-40,1010 L150,760 L300,880 L460,700 L640,900 L800,720 L960,860 L1120,740 L1120,1040 L-40,1040Z" fill="${noche ? '#2a2f6b' : '#8f7fc9'}"/>`;
    h += `<path d="M150,760 L190,812 L150,808 L120,800Z M460,700 L505,760 L470,752 L430,742Z M800,720 L842,776 L810,770 L770,760Z" fill="#f4f6fb" opacity=".9"/>`;
    // lago
    h += `<path d="M-40,1000 Q540,960 1120,1000 L1120,1330 L-40,1330Z" fill="url(#${id}lake)"/>`;
    for (let i = 0; i < 16; i++) h += `<rect class="br" data-i="${i}" x="${f(r() * 1000)}" y="${f(1020 + r() * 280)}" width="${f(40 + r() * 90)}" height="6" rx="3" fill="#fff" opacity=".5"/>`;
    // orilla y pasto
    h += `<path d="M-40,1300 Q540,1250 1120,1300 L1120,${H} L-40,${H}Z" fill="${noche ? '#2f6a4a' : '#6cc070'}"/><path d="M-40,1420 Q540,1370 1120,1420 L1120,${H} L-40,${H}Z" fill="${noche ? '#28603f' : '#5bb062'}"/>`;
    // árboles pixelados a los lados
    const arbol = (x, y, s2) => `<g transform="translate(${x},${y}) scale(${s2})"><rect x="-14" y="-70" width="28" height="72" fill="#7a4a24"/><rect x="-70" y="-190" width="140" height="70" fill="#2f8a4a"/><rect x="-50" y="-250" width="100" height="70" fill="#38a055"/><rect x="-28" y="-300" width="56" height="60" fill="#44b862"/><rect x="-70" y="-130" width="140" height="62" fill="#2a7a42"/></g>`;
    h += arbol(80, 1360, 1) + arbol(1000, 1350, 0.9) + arbol(180, 1320, 0.6);
    // alfombra
    h += `<path d="M470,1320 L610,1320 L760,${H} L320,${H}Z" fill="#c8323d"/><path d="M470,1320 L610,1320 L620,1350 L460,1350Z" fill="#a32630"/><path d="M482,1320 L340,${H} M598,1320 L740,${H}" stroke="${C.oro}" stroke-width="10"/>`;
    // arco de flores
    h += `<g><path d="M330,1330 L330,1000 A210,210 0 0 1 750,1000 L750,1330" stroke="#f4f6fb" stroke-width="26" fill="none"/>`;
    for (let i = 0; i <= 30; i++) { let x, y; if (i < 8) { x = 330; y = 1330 - i * 42 } else if (i > 22) { x = 750; y = 1330 - (30 - i) * 42 } else { const a = Math.PI * (1 - (i - 8) / 14); x = 540 + Math.cos(a) * 210; y = 1000 - Math.sin(a) * 210 }
      const col = ['#ff9ab0', '#fff', C.oro, '#ff6b8a', '#fff'][i % 5]; h += `<circle cx="${f(x + (r() - 0.5) * 14)}" cy="${f(y)}" r="${f(18 + r() * 10)}" fill="${col}"/><circle cx="${f(x + 18)}" cy="${f(y + 10)}" r="10" fill="#4caf6e"/>` }
    h += `<path class="cz" d="M540,830 C480,790 500,740 540,768 C580,740 600,790 540,830Z" fill="#ff6b8a"/></g>`;
    // faroles (noche)
    if (noche) for (let i = 0; i < 8; i++) h += `<g class="fl" data-i="${i}"><circle r="40" fill="url(#${id}lz)"/><rect x="-12" y="-16" width="24" height="30" rx="6" fill="#ffd27a"/></g>`;
    // pétalos y corazones pixelados
    for (let i = 0; i < 26; i++) h += `<ellipse class="pt" data-x="${f(r() * W)}" data-y="${f(r() * H)}" data-v="${f(40 + r() * 50)}" rx="9" ry="5" fill="${['#ff9ab0', '#fff', '#ffc6d2'][i % 3]}" opacity=".9"/>`;
    const pxh = '<path d="M-15,-10 h10 v-5 h10 v5 h10 v15 h-5 v5 h-5 v5 h-5 v5 h-5 v-5 h-5 v-5 h-5 v-5 h-5Z" transform="scale(1.6)"/>';
    for (let i = 0; i < 7; i++) h += `<g class="ph" data-i="${i}" data-x="${f(60 + r() * 960)}" fill="${i % 3 ? '#ff6b8a' : C.oro}">${pxh}</g>`;
    return { svg: h, upd(Q, lt, t) {
      if (noche) twinkle(Q, t);
      Q('.pc').forEach((e, i) => e.setAttribute('transform', `translate(${f(((+e.dataset.x + t * (10 + i * 3)) % 1300) - 150)},${e.dataset.y})`));
      Q('.br').forEach((e, i) => e.setAttribute('opacity', f(0.15 + 0.45 * Math.abs(Math.sin(t * 1.5 + i)))));
      Q('.cz').forEach(e => e.setAttribute('transform', `translate(540,800) scale(${f(1 + 0.12 * Math.abs(Math.sin(t * 3)))}) translate(-540,-800)`));
      Q('.pt').forEach((e, i) => e.setAttribute('transform', `translate(${f(+e.dataset.x + Math.sin(t + i) * 40)},${f((+e.dataset.y + t * +e.dataset.v) % (H + 40) - 20)}) rotate(${f(t * 90 + i * 30)})`));
      Q('.ph').forEach(e => { const i = +e.dataset.i, q = (t * 0.18 + i / 7) % 1; e.setAttribute('transform', `translate(${f(+e.dataset.x + Math.sin(t * 2 + i) * 20)},${f(1500 - q * 1200)})`); e.setAttribute('opacity', f(Math.sin(q * Math.PI) * 0.9)) });
      Q('.fl').forEach(e => { const i = +e.dataset.i, q = (t * 0.06 + i / 8) % 1; e.setAttribute('transform', `translate(${f(80 + (i * 137) % 940 + Math.sin(t + i) * 20)},${f(1250 - q * 1000)})`); e.setAttribute('opacity', f(Math.sin(q * Math.PI))) });
    } };
  }

  // ---------- lab_chip[:error|pausa]: laboratorio de IA de noche (2026-12-26): racks de servidores con luces a los lados, pantallas con código y gráficas
  // (y 760-1000), mesa con un chip gigante en el centro (x≈540, y≈1190) cuyas pistas laten. ":error" = luces rojas y la pantalla dice «PRUEBAS ✕»;
  // ":pausa" = todo se atenúa y la pantalla muestra «⏸ EN PAUSA».
  function lab_chip(o, id) {
    const r = R(1217); const md = (o.arg || '').trim(); const err = md === 'error', pau = md === 'pausa';
    let h = `<defs>${lg(id + 'wall', [[0, '#070b24'], [1, '#141c4f']])}${rg(id + 'glow', err ? '#ff5a5a' : C.cel, 0.55)}${lg(id + 'tb', [[0, '#2a3566'], [1, '#141c4f']])}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}wall)"/>`;
    // racks
    const rack = (x) => { let g = `<rect x="${x}" y="300" width="190" height="1100" rx="10" fill="#0f1640" stroke="#2a3566" stroke-width="6"/>`; for (let j = 0; j < 14; j++) { g += `<rect x="${x + 14}" y="${320 + j * 76}" width="162" height="60" rx="6" fill="#1a2358"/>`; for (let k = 0; k < 4; k++) g += `<circle class="led" data-i="${j * 4 + k}" cx="${x + 34 + k * 22}" cy="${350 + j * 76}" r="6" fill="${[C.cel, '#7CFFB2', C.oro, C.cel][k]}"/>`; g += `<rect x="${x + 120}" y="${342 + j * 76}" width="44" height="14" rx="4" fill="#0a0f30"/>` } return g };
    h += rack(-40) + rack(930);
    // pantallas
    h += `<rect x="190" y="760" width="700" height="250" rx="16" fill="#0a0e24" stroke="#2a3566" stroke-width="8"/>`;
    h += `<svg x="205" y="775" width="670" height="220" viewBox="0 0 670 220"><rect width="670" height="220" fill="#0b1030"/>`;
    if (pau) h += `<text x="335" y="135" font-family="Poppins" font-weight="800" font-size="64" fill="${C.cel}" text-anchor="middle" letter-spacing="4">⏸ EN PAUSA</text>`;
    else if (err) h += `<g class="ln">${[...Array(8)].map((_, i) => `<text x="24" y="${40 + i * 30}" font-family="monospace" font-size="22" fill="#ff8a8a">✕ test_chip_${String(i + 1).padStart(2, '0')} … FALLA</text>`).join('')}</g><rect x="380" y="60" width="270" height="100" rx="14" fill="#d9433b"/><text x="515" y="128" font-family="Poppins" font-weight="800" font-size="46" fill="#fff" text-anchor="middle">PRUEBAS ✕</text>`;
    else { h += `<g class="ln">${[...Array(14)].map((_, i) => `<rect x="24" y="${24 + i * 26}" width="${f(80 + r() * 240)}" height="10" rx="5" fill="${[C.cel, '#7CFFB2', C.oro][i % 3]}" opacity=".7"/>`).join('')}</g>`;
      h += `<polyline class="gr" points="${[...Array(12)].map((_, i) => `${380 + i * 24},${f(170 - i * 8 - r() * 30)}`).join(' ')}" stroke="#7CFFB2" stroke-width="6" fill="none"/><rect x="370" y="20" width="280" height="180" rx="12" fill="none" stroke="#2a3566" stroke-width="4"/>` }
    h += `</svg>`;
    // mesa y chip
    h += `<path d="M120,1320 L960,1320 L1040,1440 L40,1440Z" fill="url(#${id}tb)"/><rect x="40" y="1440" width="1000" height="40" fill="#0a0f30"/>`;
    h += `<ellipse class="gw" cx="540" cy="1190" rx="320" ry="200" fill="url(#${id}glow)"/>`;
    // pistas
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const x2 = 540 + Math.cos(a) * 330, y2 = 1190 + Math.sin(a) * 120; h += `<path class="tr" data-i="${i}" d="M540,1190 L${f(540 + Math.cos(a) * 170)},${f(1190 + Math.sin(a) * 70)} L${f(x2)},${f(y2)}" stroke="${C.oro}" stroke-width="5" fill="none" opacity=".5"/><circle cx="${f(x2)}" cy="${f(y2)}" r="9" fill="${C.oro}"/>` }
    h += `<g transform="translate(540,1190)"><rect x="-130" y="-110" width="260" height="220" rx="18" fill="#1d2240" stroke="${C.oro}" stroke-width="6"/>`;
    for (let k = 0; k < 7; k++) { const d = -96 + k * 32; h += `<rect x="${d - 6}" y="-132" width="12" height="22" fill="#c9ccd6"/><rect x="${d - 6}" y="110" width="12" height="22" fill="#c9ccd6"/>`; if (k < 6) { const e = -80 + k * 32; h += `<rect x="-152" y="${e - 6}" width="22" height="12" fill="#c9ccd6"/><rect x="130" y="${e - 6}" width="22" height="12" fill="#c9ccd6"/>` } }
    h += `<rect x="-80" y="-64" width="160" height="128" rx="10" fill="#2a3566"/><rect class="core" x="-56" y="-42" width="112" height="84" rx="8" fill="${err ? '#ff5a5a' : C.cel}"/><text x="0" y="12" font-family="Poppins" font-weight="800" font-size="34" fill="#101943" text-anchor="middle">CHIP</text></g>`;
    if (err) h += `<rect class="alr" width="${W}" height="${H}" fill="#ff2a2a" opacity="0"/>`;
    if (pau) h += `<rect width="${W}" height="${H}" fill="#000" opacity=".45"/>`;
    return { svg: h, upd(Q, lt, t) {
      Q('.led').forEach((e, i) => e.setAttribute('opacity', pau ? 0.12 : ((Math.floor(t * 5) + i * 7) % 5 ? 1 : 0.2)));
      Q('.tr').forEach(e => { const i = +e.dataset.i; e.setAttribute('opacity', pau ? 0.15 : f(0.3 + 0.7 * Math.max(0, Math.sin(t * 4 - i * 0.6)))) });
      Q('.gw').forEach(e => e.setAttribute('opacity', pau ? 0.2 : f(0.6 + 0.3 * Math.sin(t * 3))));
      Q('.core').forEach(e => e.setAttribute('opacity', pau ? 0.4 : f(0.75 + 0.25 * Math.sin(t * 6))));
      Q('.ln').forEach(e => e.setAttribute('transform', `translate(0,${f(-(t * 30) % 26)})`));
      Q('.alr').forEach(e => e.setAttribute('opacity', f(0.12 * Math.max(0, Math.sin(t * 6)))));
    } };
  }

  // ---------- sala de Navidad de noche (2026-12-28): árbol con luces y estrella a la izquierda, regalos debajo, ventana con nieve a la derecha,
  // guirnalda de bombillos arriba, chimenea con medias y alfombra. Árbol x 90-520, y 560-1390; ventana x 640-1000, y 330-880; piso desde y 1390.
  // "sala_navidad:vacio" = sin regalos bajo el árbol (para poner personajes u objetos ahí).
  function sala_navidad(o, id) {
    const r = R(61); const ROJO = '#d94a4a', VERDE = '#1f7a55';
    let h = `<defs>${lg(id + 'wall', [[0, '#1f2c74'], [1, '#141d52']])}${lg(id + 'sky', [[0, '#070c2e'], [1, '#22337f']])}${rg(id + 'gl', '#ffd27a', 0.5)}${rg(id + 'fg', '#ff9a3a', 0.6)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}wall)"/>${[...Array(12)].map((_, i) => `<rect x="${i * 96}" y="0" width="3" height="1390" fill="#fff" opacity=".04"/>`).join('')}`;
    // ventana con nieve
    h += `<rect x="624" y="314" width="392" height="582" rx="10" fill="#0b1340"/><svg x="640" y="330" width="360" height="550" viewBox="0 0 360 550"><rect width="360" height="550" fill="url(#${id}sky)"/>${stars(r, 24, 300, 0, 360)}<circle cx="270" cy="100" r="40" fill="#fbeec2"/><path d="M0,470 L70,420 L140,470 L140,550 L0,550Z M170,450 L250,390 L330,450 L330,550 L170,550Z" fill="#0d1543"/><path d="M0,470 L70,420 L140,470 L130,474 L70,432 L10,474Z M170,450 L250,390 L330,450 L320,454 L250,402 L180,454Z" fill="#f4f8ff"/><rect class="hw" x="210" y="480" width="24" height="28" fill="${C.oro}"/><rect x="0" y="520" width="360" height="30" fill="#e6eeff"/>${[...Array(40)].map((_, i) => `<circle class="vfk" data-x="${f(r() * 360)}" data-y="${f(r() * 550)}" data-v="${f(30 + r() * 50)}" r="${f(1.5 + r() * 3)}" fill="#fff" opacity=".85"/>`).join('')}</svg><rect x="812" y="330" width="14" height="550" fill="#0b1340"/><rect x="640" y="598" width="360" height="12" fill="#0b1340"/><rect x="604" y="886" width="432" height="22" rx="8" fill="#3a2a1e"/>`;
    // guirnalda de bombillos arriba
    h += `<path d="M-20,250 Q540,360 1100,250" stroke="#0b1340" stroke-width="5" fill="none"/>`; for (let i = 0; i < 16; i++) { const q = i / 15, x = -20 + 1120 * q, y = 250 + 4 * 55 * q * (1 - q); h += `<circle class="lb" cx="${f(x)}" cy="${f(y + 14)}" r="12" fill="${[C.oro, ROJO, C.cel, '#7CFFB2'][i % 4]}"/>` }
    // chimenea con medias (derecha, bajo la ventana)
    h += `<g transform="translate(820,1390)"><rect x="-200" y="-400" width="400" height="400" fill="#7a3b2e"/>${[...Array(7)].map((_, i) => `<rect x="-200" y="${-400 + i * 58}" width="400" height="3" fill="#5a2a20"/>`).join('')}<rect x="-230" y="-430" width="460" height="40" rx="8" fill="#3a2a1e"/><rect x="-120" y="-280" width="240" height="280" rx="8" fill="#1a0f12"/><ellipse cx="0" cy="-40" rx="160" ry="120" fill="url(#${id}fg)"/><path class="fu" d="M-60,-10 Q-70,-90 -20,-140 Q-30,-80 10,-60 Q20,-130 50,-150 Q80,-70 60,-10Z" fill="#ffb13a"/><path class="fu2" d="M-30,-10 Q-30,-60 0,-90 Q10,-50 30,-40 Q40,-20 30,-10Z" fill="#ffe28a"/><rect x="-90" y="-22" width="180" height="22" rx="10" fill="#5a3a22"/>
      ${[-140, -20, 100].map((x, i) => `<g class="med" data-x="${x + 20}"><path d="M${x},-390 h46 v70 q0,30 30,30 h20 q20,0 20,22 q0,24 -26,24 h-50 q-40,0 -40,-40Z" fill="${[ROJO, VERDE, ROJO][i]}"/><rect x="${x - 4}" y="-396" width="54" height="22" rx="6" fill="#f4f1e8"/></g>`).join('')}</g>`;
    // árbol de Navidad (izquierda)
    h += `<ellipse cx="300" cy="1000" rx="300" ry="420" fill="url(#${id}gl)"/>`;
    const tr = [[300, 560], [420, 780], [370, 780], [470, 1010], [400, 1010], [520, 1300], [80, 1300], [200, 1010], [130, 1010], [230, 780], [180, 780]];
    h += `<polygon points="${pts(tr)}" fill="${VERDE}"/><polygon points="${pts([[300, 560], [420, 780], [370, 780], [470, 1010], [400, 1010], [520, 1300], [300, 1300]])}" fill="#000" opacity=".15"/><rect x="275" y="1300" width="50" height="60" fill="#5a3a22"/>`;
    h += `<path class="star" d="M300,500 L314,540 L356,540 L322,565 L335,606 L300,581 L265,606 L278,565 L244,540 L286,540Z" fill="${C.oro}" stroke="#fff4d6" stroke-width="3"/>`;
    for (const [y, w] of [[720, 80], [920, 150], [1180, 210]]) { h += `<path d="M${300 - w},${y} Q300,${y + 60} ${300 + w},${y - 16}" stroke="${C.oro}" stroke-width="6" fill="none"/>`; for (let i = 0; i <= 5; i++) { const q = i / 5, x = 300 - w + 2 * w * q, yy = y + (1 - (2 * q - 1) ** 2) * 30 - q * 16; h += `<circle class="orn" cx="${f(x)}" cy="${f(yy + 12)}" r="12" fill="${[ROJO, C.cel, '#fff4d6'][i % 3]}"/>` } }
    // piso y alfombra
    h += `<rect x="0" y="1390" width="${W}" height="540" fill="#3a2a1e"/>${[...Array(9)].map((_, i) => `<rect x="0" y="${1420 + i * 58}" width="${W}" height="3" fill="#2a1d14"/>`).join('')}<ellipse cx="540" cy="1600" rx="500" ry="120" fill="${ROJO}" opacity=".55"/><ellipse cx="540" cy="1600" rx="440" ry="96" fill="none" stroke="${C.oro}" stroke-width="6" opacity=".6"/>`;
    // regalos bajo el árbol
    if (o.arg !== 'vacio') {
      const gift = (x, y, w, hh, col, rib) => `<g><rect x="${x - w / 2}" y="${y - hh}" width="${w}" height="${hh}" rx="6" fill="${col}"/><rect x="${x - 9}" y="${y - hh}" width="18" height="${hh}" fill="${rib}"/><rect x="${x - w / 2}" y="${y - hh * 0.55}" width="${w}" height="16" fill="${rib}"/><path d="M${x},${y - hh} c-18,-34 -56,-30 -40,-6 c8,10 26,8 40,6Z M${x},${y - hh} c18,-34 56,-30 40,-6 c-8,10 -26,8 -40,6Z" fill="${rib}"/></g>`;
      h += gift(150, 1410, 130, 110, ROJO, C.oro) + gift(290, 1420, 150, 90, C.cel, ROJO) + gift(430, 1405, 110, 130, C.oro, VERDE) + gift(220, 1440, 90, 70, VERDE, C.oro);
    }
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        Q('.vfk').forEach((c, i) => { const x = +c.dataset.x, y = +c.dataset.y, v = +c.dataset.v; c.setAttribute('transform', `translate(${f(Math.sin(t + i) * 10)},${f(((y + t * v) % 570) - y - 10)})`); });
        Q('.lb').forEach((e, i) => e.setAttribute('opacity', f(0.45 + 0.55 * Math.abs(Math.sin(t * 2.2 + i * 0.9)))));
        Q('.orn').forEach((e, i) => e.setAttribute('opacity', f(0.7 + 0.3 * Math.sin(t * 3 + i))));
        Q('.star')[0].setAttribute('transform', `translate(300,555) scale(${f(1 + 0.07 * Math.sin(t * 3))}) translate(-300,-555)`);
        Q('.fu')[0].setAttribute('transform', `translate(0,-10) scale(1,${f(1 + 0.12 * Math.sin(t * 11))}) translate(0,10)`); Q('.fu2')[0].setAttribute('transform', `scale(${f(1 + 0.1 * Math.sin(t * 15))},1)`);
        Q('.hw').forEach(e => e.setAttribute('opacity', Math.floor(t * 0.5) % 3 ? 1 : 0.3));
      }
    };
  }

  // ---------- fiesta de Año Nuevo: noche con fuegos artificiales sobre la ciudad (2026-12-31) ----------
  // ano_nuevo[:TEXTO]: cielo de medianoche con estrellas y fuegos artificiales que suben y estallan en ciclo (dorado, celeste, blanco, rosado),
  // ciudad en silueta con ventanas encendidas, terraza con baranda y guirnalda de bombillos abajo (y≈1380). TEXTO opcional en un letrero de neón sobre los edificios (y≈1180).
  function ano_nuevo(o, id) {
    const r = R(2027), txt = (o.arg || '').trim();
    let h = `<defs>${lg(id + 'sky', [[0, '#050a26'], [0.55, '#14205e'], [1, '#2a3a8c']])}${rg(id + 'g', '#ffd27a', 0.45)}</defs>`;
    h += `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/>${stars(r, 60, 1000)}`;
    const cols = [C.oro, C.cel, '#ffffff', '#ff8fb1', C.oro, '#7CFFB2', C.cel, C.oro];
    const spots = [[190, 170], [880, 150], [540, 90], [100, 820], [985, 780], [300, 1020], [790, 1000], [560, 1130]];
    spots.forEach(([cx, cy], i) => { const n = 14 + (i % 3) * 2, col = cols[i]; let rays = '';
      for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; rays += `<line x1="${f(Math.cos(a) * 0.35)}" y1="${f(Math.sin(a) * 0.35)}" x2="${f(Math.cos(a))}" y2="${f(Math.sin(a))}" stroke="${col}" stroke-width="0.07" stroke-linecap="round"/><circle cx="${f(Math.cos(a) * 1.13)}" cy="${f(Math.sin(a) * 1.13)}" r="0.05" fill="${col}"/>` }
      h += `<g class="fw" data-x="${cx}" data-y="${cy}" data-r="${110 + (i % 3) * 40}" data-p="${f(2.1 + (i % 4) * 0.35)}" data-o="${f(i * 0.53)}"><line class="rk" x1="0" y1="0" x2="0" y2="40" stroke="${col}" stroke-width="6" stroke-linecap="round"/><g class="bu">${rays}</g></g>` });
    h += skyline(r, W, 1250, '#0d1645', 0.4) + skyline(R(77), W, 1330, '#0a1138', 0.25);
    if (txt) h += `<g><rect x="250" y="1110" width="580" height="120" rx="22" fill="#0b1340" stroke="${C.oro}" stroke-width="6"/><text class="neo" x="540" y="1192" font-family="Poppins" font-weight="800" font-size="64" fill="${C.oro}" text-anchor="middle" letter-spacing="4">${esc(txt)}</text></g>`;
    h += `<rect x="0" y="1380" width="${W}" height="560" fill="#141d55"/><rect x="0" y="1380" width="${W}" height="14" fill="#2a3a8c"/>`;
    for (let x = 20; x < W; x += 70) h += `<rect x="${x}" y="1300" width="10" height="86" fill="#2a3a8c"/>`;
    h += `<rect x="0" y="1296" width="${W}" height="12" rx="6" fill="#3a4ca6"/><ellipse cx="540" cy="1500" rx="520" ry="90" fill="url(#${id}g)"/>`;
    h += `<path d="M-20,1240 Q540,1330 1100,1240" stroke="#0b1340" stroke-width="4" fill="none"/>`;
    for (let i = 0; i < 16; i++) { const q = i / 15, x = -20 + 1120 * q, y = 1240 + 4 * 45 * q * (1 - q); h += `<circle class="lb" cx="${f(x)}" cy="${f(y + 10)}" r="10" fill="${[C.oro, '#ff8fb1', C.cel, '#7CFFB2'][i % 4]}"/>` }
    return {
      svg: h, upd(Q, lt, t) {
        twinkle(Q, t);
        Q('.lb').forEach((e, i) => e.setAttribute('opacity', f(0.45 + 0.55 * Math.abs(Math.sin(t * 2.4 + i * 0.8)))));
        Q('.fw').forEach(e => { const P = +e.dataset.p, q = ((t + +e.dataset.o) % P) / P, cx = +e.dataset.x, cy = +e.dataset.y, R0 = +e.dataset.r;
          const rk = e.querySelector('.rk'), bu = e.querySelector('.bu');
          if (q < 0.18) { const k = q / 0.18; rk.setAttribute('opacity', 1); rk.setAttribute('transform', `translate(${cx},${f(cy + (1 - k) * 700)})`); bu.setAttribute('opacity', 0) }
          else { const k = (q - 0.18) / 0.82, e2 = 1 - (1 - Math.min(1, k * 1.6)) ** 3; rk.setAttribute('opacity', 0);
            bu.setAttribute('transform', `translate(${cx},${f(cy + k * 40)}) scale(${f(R0 * (0.15 + 0.85 * e2))})`); bu.setAttribute('opacity', f(k < 0.6 ? 1 : (1 - k) / 0.4)) } });
      }
    };
  }

  const LIST = {
    ano_nuevo,
    sala_navidad, boda_virtual, lab_chip, campo, reino, sala_cine, edificio, parqueadero,
    montanas: (o, id) => mountains(o, id, false),
    biblioteca,
    vikingo: (o, id) => mountains(o, id, true),
    oficina, casa, tienda, bodega, espacio, oceano, boveda, garaje, cielo, navidad, galpon, miami, hotel, observatorio, kuiper, bolsa, barrio, capitolio, colegio, columbiad, abismo, sala_juegos, podio, conjunto, cementerio,
  };
  let n = 0; const EXTRA = {};
  window.ESCENAS = {
    has: k => { const b = String(k).split(':')[0]; return !!(LIST[b] || EXTRA[b]) },
    get names() { return Object.keys(LIST).concat(Object.keys(EXTRA)) },
    // otros archivos de la biblioteca (p. ej. cine.js) registran escenarios de canvas: fn({arg}, ctx2d, id) → {draw(lt, t)}
    registrar(nombre, fn) { EXTRA[nombre] = fn },
    build(kind) {
      const [name, ...rest] = String(kind).split(':'); const id = 'esc' + (n++) + '_';
      if (EXTRA[name]) {
        const L = document.createElement('div'); L.className = 'bgl esc cine';
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = `position:absolute;inset:0;width:${W}px;height:${H}px`; L.appendChild(cv);
        const sc = EXTRA[name]({ arg: rest.join(':') }, cv.getContext('2d'), id);
        return { L, upd: (lt, t) => sc.draw(lt, t) };
      }
      const sc = LIST[name]({ arg: rest.join(':') }, id);
      const L = document.createElement('div'); L.className = 'bgl esc';
      L.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="position:absolute;inset:0;width:${W}px;height:${H}px" xmlns="http://www.w3.org/2000/svg"><g class="cam">${sc.svg}</g></svg>`;
      const cache = {}; const Q = s => cache[s] || (cache[s] = [...L.querySelectorAll(s)]);
      const cam = L.querySelector('.cam');
      return { L, upd: (lt, t) => { cam.setAttribute('transform', camOf(lt)); sc.upd(Q, lt, t) } };
    }
  };
})();
