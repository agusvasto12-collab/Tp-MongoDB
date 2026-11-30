'use strict';

// Verifica que todos los enlaces y recursos internos del frontend existan.
// Uso: npm run links

const fs = require('node:fs');
const path = require('node:path');

const PUBLIC = path.join(__dirname, '..', 'public');
const RAIZ = path.join(__dirname, '..');
// El index principal vive en la raíz del proyecto y se sirve desde Express.
const INDEX_RAIZ = path.join(RAIZ, 'index.html');

function recorrer(dir) {
  const salida = [];
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    const completo = path.join(dir, entrada.name);
    if (entrada.isDirectory()) salida.push(...recorrer(completo));
    else salida.push(completo);
  }
  return salida;
}

function esExterno(ruta) {
  return (
    /^(https?:)?\/\//i.test(ruta) ||
    /^(mailto:|tel:|data:|javascript:)/i.test(ruta) ||
    ruta.startsWith('#')
  );
}

const archivos = recorrer(PUBLIC);
const htmls = archivos.filter((a) => a.endsWith('.html'));
if (fs.existsSync(INDEX_RAIZ)) htmls.push(INDEX_RAIZ);
const js = archivos.filter((a) => a.endsWith('.js'));

const faltantes = [];
let revisados = 0;

// 1) href y src de los HTML.
for (const archivo of htmls) {
  const contenido = fs.readFileSync(archivo, 'utf8');
  const regex = /\b(?:href|src)\s*=\s*["']([^"']+)["']/gi;
  let coincidencia;

  while ((coincidencia = regex.exec(contenido)) !== null) {
    const ruta = coincidencia[1].trim();
    if (!ruta || esExterno(ruta)) continue;

    const limpia = ruta.split('#')[0].split('?')[0];
    if (!limpia) continue;

    revisados += 1;

    const destino = limpia.startsWith('/')
      ? path.join(PUBLIC, limpia.slice(1))
      : path.resolve(path.dirname(archivo), limpia);

    // Los enlaces "index.html" apuntan al index de la raíz, no a public/.
    const destinoFinal =
      !fs.existsSync(destino) && path.basename(limpia) === 'index.html' ? INDEX_RAIZ : destino;

    if (!fs.existsSync(destinoFinal)) {
      faltantes.push({
        archivo: path.relative(RAIZ, archivo),
        ruta,
      });
    }
  }
}

// 2) Enlaces del menú generado por nav.js.
const nav = path.join(PUBLIC, 'js', 'nav.js');
let enlacesNav = 0;

if (fs.existsSync(nav)) {
  const contenido = fs.readFileSync(nav, 'utf8');
  const regex = /href:\s*'([^']+)'/g;
  let coincidencia;

  while ((coincidencia = regex.exec(contenido)) !== null) {
    const ruta = coincidencia[1];
    enlacesNav += 1;
    revisados += 1;

    const destino = path.join(PUBLIC, ruta);
    const destinoFinal =
      !fs.existsSync(destino) && ruta === 'index.html' ? INDEX_RAIZ : destino;
    if (!fs.existsSync(destinoFinal)) {
      faltantes.push({ archivo: 'js/nav.js', ruta });
    }
  }
}

// 3) Imports relativos entre módulos JavaScript.
for (const archivo of js) {
  const contenido = fs.readFileSync(archivo, 'utf8');
  const regex = /from\s+['"](\.\/[^'"]+)['"]/g;
  let coincidencia;

  while ((coincidencia = regex.exec(contenido)) !== null) {
    const ruta = coincidencia[1];
    revisados += 1;

    const destino = path.resolve(path.dirname(archivo), ruta);
    if (!fs.existsSync(destino)) {
      faltantes.push({
        archivo: path.relative(PUBLIC, archivo),
        ruta,
      });
    }
  }
}

console.log('\nVerificación de enlaces internos');
console.log(`  Archivos HTML: ${htmls.length}`);
console.log(`  Módulos JS:    ${js.length}`);
console.log(`  Enlaces del menú: ${enlacesNav}`);
console.log(`  Referencias revisadas: ${revisados}`);

if (faltantes.length === 0) {
  console.log('\n  OK: no falta ningún archivo.\n');
} else {
  console.log(`\n  FALTAN ${faltantes.length} referencia(s):\n`);
  for (const faltante of faltantes) {
    console.log(`   - ${faltante.archivo} → ${faltante.ruta}`);
  }
  console.log('');
  process.exitCode = 1;
}
