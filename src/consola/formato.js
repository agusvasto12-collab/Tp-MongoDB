'use strict';

// Convierte documentos de MongoDB a texto con aspecto de mongosh
// y a JSON seguro para enviar por HTTP (EJSON).

const { BSON, ObjectId } = require('mongodb');
const { EJSON } = BSON;

function aMongosh(valor, indent = 0) {
  const pad = '  '.repeat(indent);
  const padHijo = '  '.repeat(indent + 1);

  if (valor === null) return 'null';
  if (valor === undefined) return 'undefined';

  if (valor instanceof ObjectId) {
    return `ObjectId('${valor.toHexString()}')`;
  }

  if (valor instanceof Date) {
    return `ISODate('${valor.toISOString()}')`;
  }

  if (typeof valor === 'string') {
    return JSON.stringify(valor);
  }

  if (typeof valor === 'number' || typeof valor === 'boolean') {
    return String(valor);
  }

  if (Array.isArray(valor)) {
    if (valor.length === 0) return '[]';
    const items = valor.map((v) => padHijo + aMongosh(v, indent + 1));
    return `[\n${items.join(',\n')}\n${pad}]`;
  }

  if (typeof valor === 'object') {
    const entradas = Object.entries(valor);
    if (entradas.length === 0) return '{}';
    const items = entradas.map(
      ([clave, v]) => `${padHijo}${clave}: ${aMongosh(v, indent + 1)}`
    );
    return `{\n${items.join(',\n')}\n${pad}}`;
  }

  return String(valor);
}

/** Convierte ObjectId/Date a JSON seguro ({ $oid }, { $date }). */
function serializar(valor) {
  return EJSON.serialize(valor);
}

module.exports = { aMongosh, serializar };
