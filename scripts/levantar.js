'use strict';

// Levanta todo con un solo comando:
//   1. Inicia MongoDB local si todavía no está corriendo.
//   2. Carga los datos de ejemplo si la base está vacía.
//   3. Inicia el servidor web.
//
// Uso:
//   npm run up              Arranca todo.
//   npm run up -- --reseed  Fuerza la recarga de los datos de ejemplo.

let config;
let dbModulo;
let semillas;
let comun;

try {
  require('dotenv').config({ quiet: true });
  config = require('../src/config');
  dbModulo = require('../src/db');
  semillas = require('../src/semillas');
  comun = require('./comun');
} catch (error) {
  if (error.code === 'MODULE_NOT_FOUND') {
    console.error('');
    console.error('  Faltan dependencias. Ejecutá primero:  npm run setup');
    console.error('');
    process.exit(1);
  }
  throw error;
}

const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const raiz = path.join(__dirname, '..');
const carpetaDatos = path.join(raiz, 'data');
const forzarSemillas = process.argv.includes('--reseed');

let procesoMongo = null;
let procesoServidor = null;
let cerrando = false;

function log(...mensajes) {
  console.log(...mensajes);
}

async function detenerMongo() {
  if (!procesoMongo) return;

  const proceso = procesoMongo;
  procesoMongo = null;

  // Apagado ordenado: el comando "shutdown" funciona en Windows, Linux y macOS.
  try {
    const { MongoClient } = require('mongodb');
    const cliente = new MongoClient(config.URI, {
      serverSelectionTimeoutMS: 1500,
      connectTimeoutMS: 1500,
    });
    await cliente.connect();
    try {
      await cliente.db('admin').command({ shutdown: 1, force: true });
    } catch {
      // Al apagarse, el servidor corta la conexión: es lo esperado.
    }
    await cliente.close().catch(() => {});
  } catch {
    // Si no se pudo conectar, se termina el proceso directamente.
  }

  try {
    proceso.kill();
  } catch {
    // El proceso ya terminó.
  }
}

async function apagar() {
  if (cerrando) return;
  cerrando = true;

  if (procesoServidor && !procesoServidor.killed) {
    try {
      procesoServidor.kill();
    } catch {
      // El proceso ya terminó.
    }
  }

  await detenerMongo();
}

async function prepararSemillas() {
  try {
    const db = await dbModulo.obtenerDb(config.DB_PRINCIPAL);
    const existentes = await db.collection('productos').countDocuments();

    if (existentes > 0 && !forzarSemillas) {
      log(
        `  Datos: ya hay ${existentes} productos en ${config.DB_PRINCIPAL}. ` +
          'Usá "npm run up -- --reseed" para recargar.'
      );
      return;
    }

    const resultado = await semillas.recargarSemillas();
    log(
      `  Datos: ${resultado.productos} productos, ` +
        `${resultado.clientes} clientes, ${resultado.pedidos} pedidos.`
    );
  } catch (error) {
    log('');
    log(`  No se pudo conectar a MongoDB: ${error.message}`);
    log(`  ${dbModulo.ayudaConexion(error)}`);
    log('');
    await apagar();
    process.exit(1);
  } finally {
    await dbModulo.cerrar();
  }
}

async function main() {
  log('');
  log('  MongoAprende · arranque completo');
  log('');

  // 1. El puerto web debe estar libre.
  if (await comun.puertoEscuchando(config.HOST, config.PUERTO)) {
    log(`  El puerto ${config.PUERTO} ya está ocupado.`);
    log(`  Probá con otro:  $env:PORT=3001; npm run up   (PowerShell)`);
    log('                   PORT=3001 npm run up          (bash)');
    log('');
    process.exit(1);
  }

  // 2. MongoDB.
  const usaAtlas = dbModulo.esAtlas();
  const hostMongo = dbModulo.hostRedactado();
  const [host, puertoTexto] = hostMongo.split(':');
  const puertoMongo = Number(puertoTexto) || 27017;
  const esLocal = ['127.0.0.1', 'localhost', '::1', '0.0.0.0'].includes(host);

  if (usaAtlas) {
    log(`  MongoDB: Atlas (${hostMongo}). No se inicia nada local.`);
  } else if (!esLocal) {
    log(`  MongoDB: remoto (${hostMongo}). No se inicia nada local.`);
  } else if (await comun.puertoEscuchando(host, puertoMongo)) {
    log(`  MongoDB: ya está corriendo en ${hostMongo}.`);
  } else {
    const binario = comun.detectarMongod();

    if (!binario) {
      log('  ✗ No se encontró el ejecutable "mongod".');
      log('');
      log('    Elegí una opción:');
      log('      1) Instalar MongoDB Community: https://www.mongodb.com/try/download/community');
      log('      2) Usar Docker:  docker compose up -d mongo   y volvé a ejecutar "npm run up"');
      log('      3) Usar MongoDB Atlas y editar MONGODB_URI en .env');
      log('');
      log('    Si ya lo tenés instalado, definí MONGOD_BIN con la ruta completa.');
      log('');
      process.exit(1);
    }

    fs.mkdirSync(carpetaDatos, { recursive: true });
    const rutaLog = path.join(carpetaDatos, 'mongod.log');
    log(`  MongoDB: iniciando ${binario}`);
    log(`           registro en ${rutaLog}`);

    const descriptorLog = fs.openSync(rutaLog, 'a');

    procesoMongo = spawn(
      binario,
      ['--dbpath', carpetaDatos, '--port', String(puertoMongo), '--bind_ip', host],
      { stdio: ['ignore', descriptorLog, descriptorLog] }
    );

    fs.closeSync(descriptorLog);

    procesoMongo.on('error', async (error) => {
      log(`  ✗ No se pudo iniciar mongod: ${error.message}`);
      procesoMongo = null;
      await apagar();
      process.exit(1);
    });

    const listo = await comun.esperarPuerto(host, puertoMongo, 25000);

    if (!listo) {
      log(`  ✗ MongoDB no respondió en ${host}:${puertoMongo} después de 25 segundos.`);
      log(`    Revisá el registro: ${path.join(carpetaDatos, 'mongod.log')}`);
      log('');
      await apagar();
      process.exit(1);
    }
  }

  // 3. Datos de ejemplo.
  await prepararSemillas();

  // 4. Servidor web.
  log('');
  log(`  Iniciando la web en http://${config.HOST}:${config.PUERTO}`);
  log('');

  procesoServidor = spawn(process.execPath, [path.join(raiz, 'server.js')], {
    stdio: 'inherit',
  });

  procesoServidor.on('exit', async (codigo) => {
    // Si ya estamos cerrando por Ctrl+C, el handler de SIGINT se encarga
    // de apagar MongoDB y salir. Evitamos cortar ese apagado ordenado.
    if (cerrando) return;
    await apagar();
    process.exit(codigo || 0);
  });

  procesoServidor.on('error', async (error) => {
    log(`  ✗ No se pudo iniciar el servidor: ${error.message}`);
    await apagar();
    process.exit(1);
  });
}

process.on('SIGINT', async () => {
  log('');
  log('  Cerrando MongoAprende...');
  await apagar();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await apagar();
  process.exit(0);
});

main();
