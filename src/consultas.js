'use strict';

// Constructor visual de consultas.
// Valida los campos y operadores contra el esquema real y arma
// un filtro de MongoDB seguro.

const config = require('./config');
const { obtenerDb } = require('./db');
const { obtenerEsquema } = require('./esquema');
const { coercionarValor } = require('./util/tipos');
const { aMongosh } = require('./consola/formato');

const OPERADORES = ['$eq', '$ne', '$gt', '$gte', '$lt', '$lte', '$in', '$nin', '$exists'];
const LOGICAS = ['$and', '$or', '$nor'];

async function obtenerMeta() {
  const esquema = await obtenerEsquema();

  return {
    db: esquema.db,
    colecciones: esquema.colecciones.map((c) => ({
      nombre: c.nombre,
      documentos: c.documentos,
      campos: c.campos.map((f) => ({ nombre: f.nombre, tipos: f.tipos })),
    })),
    operadores: OPERADORES,
    logicas: LOGICAS,
  };
}

/**
 * Construye un filtro a partir de condiciones del formulario.
 * `campos` es un objeto: { precio: { tipos: ['number'] }, ... }.
 */
function construirFiltro(condiciones, logica = '$and', campos = {}) {
  if (!LOGICAS.includes(logica)) {
    throw new Error('Operador lógico inválido.');
  }
  if (!Array.isArray(condiciones)) {
    throw new Error('Las condiciones deben ser un array.');
  }
  if (condiciones.length > 10) {
    throw new Error('El constructor acepta como máximo 10 condiciones.');
  }

  const partes = condiciones.map((c, i) => construirCondicion(c, campos, i));

  if (partes.length === 0) return {};
  if (partes.length === 1 && logica !== '$nor') return partes[0];

  return { [logica]: partes };
}

function construirCondicion(condicion, campos, indice) {
  if (!condicion || typeof condicion !== 'object') {
    throw new Error(`La condición ${indice + 1} no es válida.`);
  }

  const campo = String(condicion.campo || '').trim();
  if (!campo) {
    throw new Error(`La condición ${indice + 1} no tiene campo.`);
  }
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(campo)) {
    throw new Error(`El campo "${campo}" no es válido para el constructor básico.`);
  }

  const info = campos[campo];
  if (!info) {
    throw new Error(`El campo "${campo}" no existe en la colección elegida.`);
  }

  const operador = String(condicion.operador || '$eq');
  if (!OPERADORES.includes(operador)) {
    throw new Error(`El operador "${operador}" no está soportado.`);
  }

  const tipo = (info.tipos || []).find((t) => t !== 'null') || 'string';
  if (tipo === 'array' || tipo === 'object') {
    throw new Error(
      `El campo "${campo}" es de tipo ${tipo}; usá la consola para consultas avanzadas.`
    );
  }

  let valor;

  if (operador === '$exists') {
    valor = condicion.valor === true || condicion.valor === 'true';
  } else if (operador === '$in' || operador === '$nin') {
    let lista = condicion.valor;
    if (typeof lista === 'string') {
      lista = lista.split(',').map((v) => v.trim()).filter(Boolean);
    }
    if (!Array.isArray(lista) || lista.length === 0) {
      throw new Error(`La condición ${indice + 1}: $in/$nin necesita una lista de valores.`);
    }
    valor = lista.map((v) => coercionarValor(v, tipo));
  } else {
    valor = coercionarValor(condicion.valor, tipo);
  }

  let expresion = { [operador]: valor };
  if (condicion.negar) {
    expresion = { $not: expresion };
  }

  return { [campo]: expresion };
}

async function ejecutarConsulta({ coleccion, condiciones = [], logica = '$and', limite = 20 }) {
  const meta = await obtenerMeta();
  const colMeta = meta.colecciones.find((c) => c.nombre === coleccion);

  if (!colMeta) {
    throw new Error(`La colección "${coleccion}" no existe en ${meta.db}.`);
  }

  const campos = Object.fromEntries(colMeta.campos.map((f) => [f.nombre, f]));
  const filtro = construirFiltro(condiciones, logica, campos);
  const lim = Math.min(Math.max(Number(limite) || 20, 1), config.LIMITE_DOCS);

  const db = await obtenerDb(config.DB_PRINCIPAL);
  const col = db.collection(coleccion);

  const documentos = await col.find(filtro).limit(lim).toArray();
  const total = await col.countDocuments(filtro);
  const filtroTexto = aMongosh(filtro);

  return {
    coleccion,
    filtro,
    filtroTexto,
    comando: `db.${coleccion}.find(${filtroTexto}).limit(${lim})`,
    documentos,
    total,
    mostrados: documentos.length,
  };
}

module.exports = {
  obtenerMeta,
  ejecutarConsulta,
  construirFiltro,
  OPERADORES,
  LOGICAS,
};
