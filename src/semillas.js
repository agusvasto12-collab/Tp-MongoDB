'use strict';

// Carga de los datos de ejemplo en la base principal.

const fs = require('node:fs');
const config = require('./config');
const { obtenerDb } = require('./db');
const datos = require('../datos.js');

const COLECCIONES = ['productos', 'clientes', 'pedidos'];

/**
 * Elimina y vuelve a crear las tres colecciones de la demo.
 * No toca otras colecciones que el usuario haya creado.
 */
async function recargarSemillas() {
  const db = await obtenerDb(config.DB_PRINCIPAL);

  for (const nombre of COLECCIONES) {
    try {
      await db.collection(nombre).drop();
    } catch (error) {
      // 26 = NamespaceNotFound: la colección todavía no existe.
      if (error.code !== 26 && error.codeName !== 'NamespaceNotFound') {
        throw error;
      }
    }
  }

  const rProductos = await db.collection('productos').insertMany(datos.productos);
  const rClientes = await db.collection('clientes').insertMany(datos.clientes);
  const rPedidos = await db.collection('pedidos').insertMany(datos.pedidos);

  return {
    productos: rProductos.insertedCount,
    clientes: rClientes.insertedCount,
    pedidos: rPedidos.insertedCount,
  };
}

function leerArchivoSemillas() {
  return fs.readFileSync(config.RUTA_DATOS, 'utf8');
}

module.exports = { recargarSemillas, leerArchivoSemillas, COLECCIONES };
