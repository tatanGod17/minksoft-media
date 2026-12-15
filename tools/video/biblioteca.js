// Acceso a la BIBLIOTECA COMPARTIDA y a los PERFILES DE MARCA (lo usan render.js, snap.js y build_audio.py vía catalogo.json).
// Capas: motor (este repo: render.js, build_audio.py, mix.sh…) · biblioteca/ (assets de todas las marcas, con metadatos en catalogo.json) · marcas/<marca>/ (identidad: marca.json + tema.css + archivos propios como logos).
const fs = require('fs'), path = require('path');
const HERE = __dirname, LIB = path.join(HERE, 'biblioteca'), MARCAS = path.join(HERE, 'marcas');
const catalogo = () => JSON.parse(fs.readFileSync(path.join(LIB, 'catalogo.json'), 'utf8'));
const perfil = (marca = 'minksoft') => {
  const dir = path.join(MARCAS, marca);
  if (!fs.existsSync(dir)) throw new Error(`marca desconocida: ${marca} (ver tools/video/marcas/)`);
  const p = JSON.parse(fs.readFileSync(path.join(dir, 'marca.json'), 'utf8'));
  const css = fs.existsSync(path.join(dir, 'tema.css')) ? fs.readFileSync(path.join(dir, 'tema.css'), 'utf8') : '';
  return { dir, ...p, css };
};
// código de escenarios y personajes compartidos (todas las marcas pueden usar cualquiera)
const codigo = () => ['escenas', 'personajes'].flatMap(sub => fs.readdirSync(path.join(LIB, sub)).filter(f => f.endsWith('.js')).sort((a, b) => (a === 'vectoriales.js' ? -1 : b === 'vectoriales.js' ? 1 : a.localeCompare(b))).map(f => fs.readFileSync(path.join(LIB, sub, f), 'utf8'))).join('\n');
// copia a la carpeta del video: fuentes y datos compartidos + archivos de la marca (logos, etc.)
function copiar(dir, marca = 'minksoft') {
  for (const sub of ['fuentes', 'datos']) for (const f of fs.readdirSync(path.join(LIB, sub))) fs.copyFileSync(path.join(LIB, sub, f), path.join(dir, f));
  const md = path.join(MARCAS, marca);
  for (const f of fs.readdirSync(md)) if (!/\.(json|css|md)$/.test(f)) fs.copyFileSync(path.join(md, f), path.join(dir, f));
}
// "img:<id del catálogo>" o "img:archivo.jpg" (archivo ya en la carpeta del video). Devuelve el nombre de archivo a usar.
function resolverImagen(ref, dir) {
  if (fs.existsSync(path.join(dir, ref))) return ref;
  const a = catalogo().assets.find(x => x.id === ref);
  if (!a || !a.archivo) throw new Error(`imagen no encontrada en la biblioteca: ${ref}`);
  const src = path.join(LIB, a.archivo), name = path.basename(a.archivo);
  fs.copyFileSync(src, path.join(dir, name)); return name;
}
module.exports = { HERE, LIB, MARCAS, catalogo, perfil, codigo, copiar, resolverImagen };
