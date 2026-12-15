// Uso: node render.js <carpeta_video> [--frames t1,t2,...]  (con --frames solo saca PNG de prueba)
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { chromium } = require('playwright');
const dir = path.resolve(process.argv[2]);
const here = __dirname;
const tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'), 'utf8'));
const BIB = require('./biblioteca.js');
const MARCA = tl.meta.marca || 'minksoft', PERFIL = BIB.perfil(MARCA);
BIB.copiar(dir, MARCA);
tl.meta._marca = Object.assign({ nombre: MARCA }, PERFIL.visual || {});
for (const sc of tl.scenes) for (const k of ['bg']) if (typeof sc[k] === 'string' && sc[k].startsWith('img:')) sc[k] = 'img:' + BIB.resolverImagen(sc[k].slice(4), dir);
if (typeof tl.meta.bg === 'string' && tl.meta.bg.startsWith('img:')) tl.meta.bg = 'img:' + BIB.resolverImagen(tl.meta.bg.slice(4), dir);
tl.meta._cities = JSON.parse(fs.readFileSync(path.join(BIB.LIB, 'datos', 'worldmap_cities.json'), 'utf8'));
tl.meta._paises = JSON.parse(fs.readFileSync(path.join(BIB.LIB, 'datos', 'paises.json'), 'utf8'));
// íconos 3D de Microsoft Fluent Emoji (licencia MIT): nombres en snake_case, p. ej. "floppy_disk"
const names = new Set([...(tl.meta.floats || [])]);
for (const sc of tl.scenes) { if (sc.hero && typeof sc.hero === 'string' && !sc.hero.startsWith('char:')) names.add(sc.hero); for (const n of (sc.floats || [])) names.add(n); }
const cache = path.join(require('os').homedir(), '.cache', 'fluent'); fs.mkdirSync(cache, { recursive: true });
const { execFileSync } = require('child_process');
for (const n of names) {
  const f = path.join(cache, n + '.png');
  if (!fs.existsSync(f)) {
    const folder = (n.charAt(0).toUpperCase() + n.slice(1)).replace(/_/g, ' ');
    const url = `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/${encodeURIComponent(folder)}/3D/${n}_3d.png`;
    try { execFileSync('curl', ['-sfL', '-m', '60', '-o', f, url]); }
    catch (e) { console.error(`ÍCONO NO ENCONTRADO: "${n}" (${url}). Revisa el nombre en github.com/microsoft/fluentui-emoji/tree/main/assets`); process.exit(3); }
  }
  fs.copyFileSync(f, path.join(dir, 'fl_' + n + '.png'));
}
let html = fs.readFileSync(path.join(here, 'template.html'), 'utf8');
const extraCss = `<style>${PERFIL.css}</style>` + (tl.meta.css ? `<style>${tl.meta.css}</style>` : '');
const scenesJs = BIB.codigo();
html = html.replace('<script>', () => `${extraCss}<script>window.VIDEO=${JSON.stringify(tl)};</script>\n<script>${scenesJs}</script>\n<script>`);
fs.writeFileSync(path.join(dir, 'page.html'), html);
(async () => {
  const b = await chromium.launch();
  const SS = Math.max(1, Math.min(2, +(tl.meta.ss || 1)));  // "ss":2 = calidad alta: dibuja cada cuadro a 2160x3840 y lo reduce (bordes y letras más nítidos)
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: SS });
  p.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exitCode = 2; });
  await p.goto('file://' + path.join(dir, 'page.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  const fi = process.argv.indexOf('--frames');
  if (fi > 0) {
    for (const t of process.argv[fi + 1].split(',').map(Number)) {
      await p.evaluate(t => seek(t), t);
      await p.screenshot({ path: path.join(dir, `frame_${t}.png`) });
    }
    await b.close(); return;
  }
  const fps = tl.meta.fps || tl.fps || 30, n = Math.ceil(tl.total * fps);
  // --tramo k/N: renderiza solo la parte k de N (para no pasar el límite de tiempo de un comando); luego une con unir_tramos.sh
  const ti = process.argv.indexOf('--tramo'); let i0 = 0, i1 = n, partName = null;
  if (ti > 0) { const [k, N] = process.argv[ti + 1].split('/').map(Number); i0 = Math.floor(n * (k - 1) / N); i1 = Math.floor(n * k / N); partName = `tramo_${k}.mp4`; }
  const tmp = path.join(dir, partName ? partName + '.tmp.mp4' : 'video_noaudio.tmp.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-vf', (SS > 1 ? 'scale=1080:1920:flags=lanczos,' : '') + 'scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', String(tl.meta.crf || 14),  // "crf" opcional por video o marca (14 si no se indica)
    '-tune', 'animation', '-profile:v', 'high', '-level', '4.2',
    '-maxrate', '20M', '-bufsize', '40M', '-g', String(fps * 2), '-bf', '2',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = i0; i < i1; i++) {
    await p.evaluate(t => seek(t), i / fps);
    const buf = await p.screenshot({ type: 'jpeg', quality: 100 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`frame ${i}/${n}`);
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
  fs.renameSync(tmp, path.join(dir, partName || 'video_noaudio.mp4'));
  await b.close();
  console.log('OK video sin audio');
})();
