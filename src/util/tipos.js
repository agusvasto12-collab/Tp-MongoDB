'use strict';

// Utilidades para inferir tipos de campos y convertir valores
// que llegan desde el constructor de consultas.

const { ObjectId } = require('mongodb');

function tipoDeValor(valor) {
  if (valor === null) return 'null';
  if (valor === undefined) return 'undefined';
  if (valor instanceof ObjectId) return 'objectId';
  if (valor instanceof Date) return 'date';
  if (Array.isArray(valor)) return 'array';
  if (typeof valor === 'number') return 'number';
  if (typeof valor === 'string') return 'string';
  if (typeof valor === 'boolean') return 'boolean';
  if (typeof valor === 'object') return 'object';
  return typeof valor;
}

/**
 * Recorre una muestra de documentos y devuelve los campos encontrados
 * con sus tipos y un valor de ejemplo.
 */
function inferirCampos(documentos) {
  const mapa = new Map();

  for (const doc of documentos) {
    if (!doc || typeof doc !== 'object') continue;

    for (const [campo, valor] of Object.entries(doc)) {
      let info = mapa.get(campo);
      if (!info) {
        info = { nombre: campo, tipos: new Set(), ejemplo: valor };
        mapa.set(campo, info);
      }
      info.tipos.add(tipoDeValor(valor));
    }
  }

  return [...mapa.values()].map((info) => ({
    nombre: info.nombre,
    tipos: [...info.tipos],
    ejemplo: info.ejemplo,
  }));
}

/**
 * Convierte un valor de formulario al tipo del campo.
 * Ejemplo: el texto "50" se convierte al número 50 para precio.
 */
function coercionarValor(valor, tipo) {
  if (tipo === 'objectId') {
    if (valor instanceof ObjectId) return valor;
    const texto = String(valor || '').trim();
    if (!/^[0-9a-fA-F]{24}$/.test(texto)) {
      throw new Error('El valor debe ser un ObjectId de 24 caracteres hexadecimales.');
    }
    return new ObjectId(texto);
  }

  if (tipo === 'date') {
    if (valor instanceof Date) return valor;
    const fecha = new Date(valor);
    if (Number.isNaN(fecha.getTime())) {
      throw new Error('La fecha no es válida.');
    }
    return fecha;
  }

  if (tipo === 'number') {
    const numero = Number(valor);
    if (!Number.isFinite(numero)) {
      throw new Error('El valor debe ser numérico.');
    }
    return numero;
  }

  if (tipo === 'boolean') {
    if (typeof valor === 'boolean') return valor;
    return String(valor).toLowerCase() === 'true';
  }

  if (tipo === 'array' || tipo === 'object') {
    throw new Error(
      `El campo es de tipo ${tipo}; el constructor básico no permite filtrarlo. Usá la consola para consultas avanzadas.`
    );
  }

  return String(valor);
}

module.exports = { tipoDeValor, inferirCampos, coercionarValor };
