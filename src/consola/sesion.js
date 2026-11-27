'use strict';

// Estado de la consola por sesión.
// Cada pestaña del navegador manda un ID en el header X-Sesion.
// El servidor recuerda cuál es la base actual de esa sesión.

const config = require('../config');

const sesiones = new Map();
const TTL_MS = 2 * 60 * 60 * 1000; // 2 horas

function limpiarViejas() {
  const ahora = Date.now();
  for (const [id, sesion] of sesiones) {
    if (ahora - sesion.actualizadoEn > TTL_MS) {
      sesiones.delete(id);
    }
  }
}

function obtenerSesion(id) {
  limpiarViejas();

  const clave = String(id || '').trim() || 'anonima';
  let sesion = sesiones.get(clave);

  if (!sesion) {
    sesion = {
      id: clave,
      dbActual: config.DB_PRINCIPAL,
      actualizadoEn: Date.now(),
    };
    sesiones.set(clave, sesion);
  }

  sesion.actualizadoEn = Date.now();
  return sesion;
}

function cambiarDb(id, nombre) {
  const sesion = obtenerSesion(id);
  sesion.dbActual = nombre;
  sesion.actualizadoEn = Date.now();
  return sesion;
}

module.exports = { obtenerSesion, cambiarDb };
