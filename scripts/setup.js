'use strict';

// Prepara el proyecto después de descargarlo:
//   - Verifica la versión de Node.js.
//   - Instala las dependencias si faltan.
//   - Crea .env a partir de .env.example.
//   - Detecta MongoDB local y explica cómo seguir.
//
// Uso: npm run setup

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { detectarMongod } = require('./comun');

const raiz = path.join(__dirname, '..');
const NODE_MINIMO = [20, 19, 0];

function compararVersiones(a, b) {
  const largo = Math.max(a.length, b.length);
  for (let i = 0; i < largo; i++) {
    const x = a[i] || 0;
    const y = b[i] || 0;
    if (x !== y) return x - y;
  }
  return 0;
}

function main() {
  console.log('');
  console.log('  Preparando MongoAprende');
  console.log('');

  // 1. Versión de Node.js.
  const version = process.versions.node.split('.').map(Number);
  console.log(`  Node.js: ${process.versions.node}`);

  if (compararVersiones(version, NODE_MINIMO) < 0) {
    console.error(`  ✗ Se necesita Node.js ${NODE_MINIMO.join('.')} o superior.`);
    console.error('    Descargalo en https://nodejs.org/ y volvé a ejecutar "npm run setup".');
    console.error('');
    process.exit(1);
  }

  // 2. Dependencias.
  const tieneDependencias =
    fs.existsSync(path.join(raiz, 'node_modules', 'mongodb')) &&
    fs.existsSync(path.join(raiz, 'node_modules', 'express'));

  if (tieneDependencias) {
    console.log('  Dependencias: ya instaladas.');
  } else {
    console.log('  Dependencias: instalando con npm...');
    console.log('');

    // Node 24 no permite ejecutar "npm.cmd" sin shell; con shell:true funciona
    // en Windows, macOS y Linux.
    const resultado = spawnSync('npm install --no-audit --no-fund', {
      stdio: 'inherit',
      cwd: raiz,
      shell: true,
    });

    if (resultado.status !== 0) {
      console.error('');
      console.error('  ✗ Falló "npm install". Revisá tu conexión a internet y volvé a intentar.');
      console.error('');
      process.exit(1);
    }
  }

  // 3. Archivo de configuración.
  const rutaEnv = path.join(raiz, '.env');
  const rutaEjemplo = path.join(raiz, '.env.example');

  if (fs.existsSync(rutaEnv)) {
    console.log('  Configuración: .env ya existe (no se modifica).');
  } else {
    fs.copyFileSync(rutaEjemplo, rutaEnv);
    console.log('  Configuración: .env creado desde .env.example.');
  }

  // 4. MongoDB local.
  const mongod = detectarMongod();

  if (mongod) {
    console.log(`  MongoDB local: ${mongod}`);
  } else {
    console.log('  MongoDB local: no se encontró "mongod".');
    console.log('    Elegí una opción:');
    console.log('      1) Instalar MongoDB Community: https://www.mongodb.com/try/download/community');
    console.log('      2) Usar Docker:  docker compose up -d mongo');
    console.log('      3) Usar MongoDB Atlas y editar MONGODB_URI en .env');
  }

  console.log('');
  console.log('  Listo. Para levantar todo con un solo comando:');
  console.log('');
  console.log('      npm run up');
  console.log('');
  console.log('  La web queda en http://127.0.0.1:3000');
  console.log('  Guía completa: Documentos/arranque.md');
  console.log('');
}

main();
