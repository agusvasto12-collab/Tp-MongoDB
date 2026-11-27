'use strict';

// Levanta un MongoDB local usando la carpeta ./data del proyecto.
// Así no hace falta instalar MongoDB como servicio de Windows.

const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.join(__dirname, '..');
const carpetaDatos = path.join(raiz, 'data');
const puerto = process.env.MONGODB_PORT || '27017';
const binario = process.env.MONGOD_BIN || 'mongod';

fs.mkdirSync(carpetaDatos, { recursive: true });

console.log('');
console.log('  Iniciando MongoDB local');
console.log(`  Carpeta de datos: ${carpetaDatos}`);
console.log(`  Puerto:           ${puerto}`);
console.log('  Dejá esta terminal abierta. Para detenerlo, presioná Ctrl+C.');
console.log('');

const mongod = spawn(
  binario,
  ['--dbpath', carpetaDatos, '--port', puerto, '--bind_ip', '127.0.0.1'],
  { stdio: 'inherit' }
);

mongod.on('error', (error) => {
  if (error.code === 'ENOENT') {
    console.error('');
    console.error('No se encontró el ejecutable "mongod".');
    console.error('Instalá MongoDB Community o agregá su carpeta bin al PATH.');
    console.error('Ruta habitual en Windows: C:\\Program Files\\MongoDB\\Server\\9.0\\bin');
    console.error('También podés definir MONGOD_BIN con la ruta completa.');
  } else {
    console.error('No se pudo iniciar mongod:', error.message);
  }
  process.exit(1);
});

mongod.on('exit', (codigo) => {
  console.log(`mongod terminó con código ${codigo}.`);
  process.exit(codigo || 0);
});

process.on('SIGINT', () => {
  mongod.kill('SIGINT');
});
