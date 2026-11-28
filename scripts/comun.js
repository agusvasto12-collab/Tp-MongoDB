'use strict';

// Utilidades compartidas por los scripts de arranque.
// Solo usa módulos nativos de Node: también funciona antes de "npm install".

const fs = require('node:fs');
const net = require('node:net');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

/**
 * Busca el ejecutable de mongod:
 *   1. Variable MONGOD_BIN.
 *   2. PATH del sistema.
 *   3. Rutas habituales de instalación.
 * Devuelve la ruta o null si no lo encuentra.
 */
function detectarMongod() {
  if (process.env.MONGOD_BIN && fs.existsSync(process.env.MONGOD_BIN)) {
    return process.env.MONGOD_BIN;
  }

  const comando = process.platform === 'win32' ? 'where' : 'which';
  const resultado = spawnSync(comando, ['mongod'], { encoding: 'utf8' });
  if (resultado.status === 0) {
    const linea = String(resultado.stdout || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)[0];
    if (linea && fs.existsSync(linea)) return linea;
  }

  const rutas = [];

  if (process.platform === 'win32') {
    const base = 'C:\\Program Files\\MongoDB\\Server';
    try {
      const versiones = fs
        .readdirSync(base)
        .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
      for (const version of versiones) {
        rutas.push(path.join(base, version, 'bin', 'mongod.exe'));
      }
    } catch {
      // La carpeta no existe: MongoDB no está instalado ahí.
    }
  } else {
    rutas.push('/usr/bin/mongod', '/usr/local/bin/mongod', '/opt/homebrew/bin/mongod');
  }

  for (const ruta of rutas) {
    if (fs.existsSync(ruta)) return ruta;
  }

  return null;
}

/** true si hay algo escuchando en host:puerto. */
function puertoEscuchando(host, puerto, timeoutMs = 800) {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port: puerto });
    let terminado = false;

    const finalizar = (valor) => {
      if (terminado) return;
      terminado = true;
      socket.destroy();
      resolve(valor);
    };

    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finalizar(true));
    socket.once('timeout', () => finalizar(false));
    socket.once('error', () => finalizar(false));
  });
}

/** Espera hasta que host:puerto acepte conexiones. */
async function esperarPuerto(host, puerto, timeoutMs = 25000) {
  const inicio = Date.now();

  while (Date.now() - inicio < timeoutMs) {
    if (await puertoEscuchando(host, puerto)) return true;
    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  return false;
}

module.exports = { detectarMongod, puertoEscuchando, esperarPuerto };
