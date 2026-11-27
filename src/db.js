'use strict';

// Módulo de conexión a MongoDB.
// Mantiene un único MongoClient y permite reconectar si el servidor
// todavía no está levantado cuando arranca la app.

const { MongoClient } = require('mongodb');
const config = require('./config');

let cliente = null;
let promesaConexion = null;

function opcionesCliente() {
  return {
    serverSelectionTimeoutMS: 2000,
    connectTimeoutMS: 2000,
    socketTimeoutMS: 10000,
    maxPoolSize: 10,
  };
}

/**
 * Devuelve el cliente conectado. Si la conexión falla, se limpia la
 * promesa para que el próximo request vuelva a intentar.
 */
async function obtenerCliente() {
  if (cliente) return cliente;

  if (!promesaConexion) {
    promesaConexion = (async () => {
      const nuevo = new MongoClient(config.URI, opcionesCliente());
      await nuevo.connect();
      cliente = nuevo;
      return nuevo;
    })().catch((error) => {
      promesaConexion = null;
      throw error;
    });
  }

  return promesaConexion;
}

async function obtenerDb(nombre = config.DB_PRINCIPAL) {
  const c = await obtenerCliente();
  return c.db(nombre);
}

/** Host sin usuario ni contraseña, para mostrar en la interfaz. */
function hostRedactado() {
  try {
    return new URL(config.URI).host;
  } catch {
    return 'desconocido';
  }
}

function esAtlas() {
  return config.URI.startsWith('mongodb+srv://') || hostRedactado().includes('.mongodb.net');
}

/** Traduce los errores de conexión más comunes a una ayuda concreta. */
function ayudaConexion(error) {
  const mensaje = String(error && error.message ? error.message : error);

  if (mensaje.includes('ECONNREFUSED')) {
    return 'No hay un servidor MongoDB escuchando en 127.0.0.1:27017. Abrí otra terminal y ejecutá "npm run db".';
  }
  if (mensaje.includes('authentication failed') || mensaje.includes('bad auth')) {
    return 'Usuario o contraseña incorrectos en MONGODB_URI. Revisá el archivo .env.';
  }
  if (mensaje.includes('IP') || mensaje.includes('whitelist') || mensaje.includes('not allowed')) {
    return 'Tu IP no está habilitada en Atlas. Agregala en Network Access → IP Access List.';
  }
  if (mensaje.includes('ENOTFOUND') || mensaje.includes('querySrv')) {
    return 'No se pudo resolver el host de Atlas. Revisá la cadena de conexión y tu conexión a internet.';
  }
  return 'Revisá que MongoDB esté corriendo y que MONGODB_URI sea correcta.';
}

/** Estado de la conexión para el indicador de la interfaz. */
async function estado() {
  const inicio = Date.now();

  try {
    const c = await obtenerCliente();
    const db = c.db(config.DB_PRINCIPAL);
    await db.command({ ping: 1 });

    let version = null;
    try {
      const info = await db.admin().serverInfo();
      version = info.version || null;
    } catch {
      // serverInfo puede no estar permitido en algunos despliegues.
    }

    return {
      conectado: true,
      db: config.DB_PRINCIPAL,
      host: hostRedactado(),
      atlas: esAtlas(),
      version,
      latenciaMs: Date.now() - inicio,
    };
  } catch (error) {
    return {
      conectado: false,
      db: config.DB_PRINCIPAL,
      host: hostRedactado(),
      atlas: esAtlas(),
      error: error.name || 'Error',
      mensaje: error.message || String(error),
      ayuda: ayudaConexion(error),
      latenciaMs: Date.now() - inicio,
    };
  }
}

async function cerrar() {
  if (cliente) {
    await cliente.close();
    cliente = null;
    promesaConexion = null;
  }
}

module.exports = {
  obtenerCliente,
  obtenerDb,
  estado,
  cerrar,
  ayudaConexion,
  hostRedactado,
  esAtlas,
};
