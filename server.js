'use strict';

// Punto de entrada del servidor Express.

require('dotenv').config({ quiet: true });

const path = require('node:path');
const express = require('express');

const config = require('./src/config');
const rutas = require('./src/rutas');
const { cerrar, hostRedactado } = require('./src/db');

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '256kb' }));

// Registro simple de cada request, sin mostrar datos sensibles.
app.use((req, res, next) => {
  const inicio = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - inicio;
    console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${ms} ms)`);
  });
  next();
});

app.use('/api', rutas);

// Archivos estáticos del frontend.
app.use(
  express.static(path.join(__dirname, 'public'), {
    extensions: ['html'],
    // Sin caché larga: si editás el frontend, el navegador toma los cambios.
    maxAge: 0,
  })
);

// La página principal (Teoría) vive en la raíz del proyecto.
app.get(['/', '/index', '/index.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// 404
app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({
      ok: false,
      error: { tipo: 'NoEncontrado', mensaje: 'La ruta de la API no existe.' },
    });
  }

  res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

// Manejo central de errores.
app.use((error, req, res, next) => {
  if (error && error.type === 'entity.parse.failed') {
    return res.status(400).json({
      ok: false,
      error: { tipo: 'JSONInvalido', mensaje: 'El cuerpo del request no es JSON válido.' },
    });
  }

  console.error('[servidor]', error);

  if (req.path.startsWith('/api/')) {
    return res.status(500).json({
      ok: false,
      error: { tipo: 'ErrorInterno', mensaje: 'Ocurrió un error inesperado en el servidor.' },
    });
  }

  res.status(500).send('Error interno del servidor.');
});

const servidor = app.listen(config.PUERTO, config.HOST, () => {
  console.log('');
  console.log('  MongoAprende');
  console.log(`  Servidor:  http://${config.HOST}:${config.PUERTO}`);
  console.log(`  MongoDB:   ${hostRedactado()} / base ${config.DB_PRINCIPAL}`);
  console.log('  Consola:   http://localhost:' + config.PUERTO + '/consola.html');
  console.log('');
});

servidor.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`El puerto ${config.PUERTO} ya está ocupado. Probá con otro: PORT=3001 npm start`);
  } else {
    console.error('No se pudo iniciar el servidor:', error);
  }
  process.exit(1);
});

async function apagar(senal) {
  console.log(`\nRecibí ${senal}. Cerrando...`);
  servidor.close(async () => {
    await cerrar();
    process.exit(0);
  });
}

process.on('SIGINT', () => apagar('SIGINT'));
process.on('SIGTERM', () => apagar('SIGTERM'));
