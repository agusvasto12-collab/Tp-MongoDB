'use strict';

// Arma el esquema que muestra la página "Esquema":
// base de datos → colecciones → campos y documento de ejemplo.

const { BSON } = require('mongodb');
const config = require('./config');
const { obtenerDb } = require('./db');
const { inferirCampos } = require('./util/tipos');

async function obtenerEsquema() {
  const db = await obtenerDb(config.DB_PRINCIPAL);
  const lista = await db.listCollections({}, { nameOnly: true }).toArray();
  const nombres = lista.map((c) => c.name).sort((a, b) => a.localeCompare(b));

  const colecciones = [];

  for (const nombre of nombres) {
    const col = db.collection(nombre);
    const documentos = await col.countDocuments();
    const muestra = await col.find({}).limit(5).toArray();
    const campos = inferirCampos(muestra);
    const ejemplo = muestra[0] || null;

    let bsonHex = null;
    let bsonBytes = null;

    if (ejemplo) {
      const buffer = BSON.serialize(ejemplo);
      bsonBytes = buffer.length;
      // Mostramos como máximo los primeros 256 bytes.
      bsonHex = buffer.subarray(0, 256).toString('hex');
    }

    colecciones.push({
      nombre,
      documentos,
      campos,
      ejemplo,
      bsonHex,
      bsonBytes,
    });
  }

  return { db: config.DB_PRINCIPAL, colecciones };
}

module.exports = { obtenerEsquema };
