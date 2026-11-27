'use strict';

// Configuración central de la aplicación.
// Las variables de entorno se cargan en server.js con dotenv.

const path = require('node:path');

const RAIZ = path.join(__dirname, '..');

module.exports = {
  RAIZ,

  // Conexión a MongoDB. Por defecto, el servidor local.
  URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017',

  // Base de datos principal de la demo.
  DB_PRINCIPAL: process.env.MONGODB_DB || 'miTienda',

  // Servidor web.
  PUERTO: Number(process.env.PORT) || 3000,
  HOST: process.env.HOST || '127.0.0.1',

  // Límites didácticos y de seguridad.
  LIMITE_DOCS: 50,
  LIMITE_INSERT_MANY: 100,
  MAX_TIME_MS: 5000,

  // Rutas de archivos.
  RUTA_DATOS: path.join(RAIZ, 'datos.js'),
  RUTA_CONTENIDO: path.join(__dirname, 'contenido'),

  // Bases que la consola nunca puede tocar.
  NOMBRES_DB_RESERVADOS: ['admin', 'local', 'config'],
};
