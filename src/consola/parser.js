'use strict';

// Parser de comandos estilo mongosh.
//
// No ejecuta JavaScript: convierte el texto en una estructura segura
// (AST) que después interpreta el ejecutor.
//
// Acepta claves sin comillas y comillas simples gracias a JSON5, y
// entiende ObjectId("...") e ISODate("...").

const JSON5 = require('json5');
const { ObjectId } = require('mongodb');
const config = require('../config');

class ErrorComando extends Error {
  constructor(mensaje, sugerencia = '') {
    super(mensaje);
    this.name = 'ErrorComando';
    this.sugerencia = sugerencia;
  }
}

const METODOS_SOPORTADOS = [
  'insertOne',
  'insertMany',
  'find',
  'findOne',
  'countDocuments',
  'deleteOne',
  'deleteMany',
  'updateOne',
  'updateMany',
  'drop',
];

const CAMPOS_PROHIBIDOS = ['$where', '$function', '$accumulator'];
const CLAVES_PROHIBIDAS = ['__proto__', 'constructor', 'prototype'];

function quitarPuntoYComa(linea) {
  return linea.trim().replace(/;+\s*$/, '');
}

/**
 * Extrae el contenido de una llamada balanceada.
 * `inicio` es el índice que está justo después del paréntesis de apertura.
 */
function extraerLlamada(texto, inicio) {
  let profundidad = 1;
  let comilla = null;
  let escape = false;

  for (let i = inicio; i < texto.length; i++) {
    const c = texto[i];

    if (comilla) {
      if (escape) {
        escape = false;
        continue;
      }
      if (c === '\\') {
        escape = true;
        continue;
      }
      if (c === comilla) {
        comilla = null;
      }
      continue;
    }

    if (c === '"' || c === "'" || c === '`') {
      comilla = c;
      continue;
    }

    if (c === '(') {
      profundidad++;
    } else if (c === ')') {
      profundidad--;
      if (profundidad === 0) {
        return {
          args: texto.slice(inicio, i),
          resto: texto.slice(i + 1),
        };
      }
    }
  }

  throw new ErrorComando('Faltan paréntesis de cierre.');
}

/** Separa argumentos por comas de primer nivel. */
function separarArgumentos(texto) {
  const t = String(texto || '').trim();
  if (!t) return [];

  const partes = [];
  let inicio = 0;
  let profundidad = 0;
  let comilla = null;
  let escape = false;

  for (let i = 0; i < t.length; i++) {
    const c = t[i];

    if (comilla) {
      if (escape) {
        escape = false;
        continue;
      }
      if (c === '\\') {
        escape = true;
        continue;
      }
      if (c === comilla) {
        comilla = null;
      }
      continue;
    }

    if (c === '"' || c === "'" || c === '`') {
      comilla = c;
      continue;
    }

    if (c === '(' || c === '{' || c === '[') {
      profundidad++;
    } else if (c === ')' || c === '}' || c === ']') {
      profundidad--;
    } else if (c === ',' && profundidad === 0) {
      partes.push(t.slice(inicio, i).trim());
      inicio = i + 1;
    }
  }

  const ultima = t.slice(inicio).trim();
  if (ultima) partes.push(ultima);

  return partes;
}

function esObjetoPlano(valor) {
  return (
    valor !== null &&
    typeof valor === 'object' &&
    !Array.isArray(valor) &&
    !(valor instanceof Date) &&
    !(valor instanceof ObjectId)
  );
}

function revivir(valor, centinelas) {
  if (typeof valor === 'string') {
    const centinela = centinelas.find((c) => c.clave === valor);
    if (!centinela) return valor;

    if (centinela.tipo === 'oid') {
      return new ObjectId(centinela.valor);
    }

    const fecha = new Date(centinela.valor);
    if (Number.isNaN(fecha.getTime())) {
      throw new ErrorComando(`Fecha inválida: ${centinela.valor}`);
    }
    return fecha;
  }

  if (typeof valor === 'number') {
    if (!Number.isFinite(valor)) {
      throw new ErrorComando('Solo se permiten números finitos.');
    }
    return valor;
  }

  if (Array.isArray(valor)) {
    return valor.map((v) => revivir(v, centinelas));
  }

  if (esObjetoPlano(valor)) {
    const salida = {};
    for (const [clave, v] of Object.entries(valor)) {
      if (CLAVES_PROHIBIDAS.includes(clave)) {
        throw new ErrorComando(`Campo no permitido por seguridad: ${clave}`);
      }
      if (CAMPOS_PROHIBIDOS.includes(clave)) {
        throw new ErrorComando(`Operador no permitido por seguridad: ${clave}`);
      }
      salida[clave] = revivir(v, centinelas);
    }
    return salida;
  }

  if (valor === null || typeof valor === 'boolean') {
    return valor;
  }

  if (valor === undefined) {
    throw new ErrorComando('El valor undefined no está permitido.');
  }

  return valor;
}

/**
 * Convierte un fragmento de texto en un valor de JavaScript/BSON.
 * Soporta ObjectId("..."), ISODate("...") y new Date("...").
 */
function parsearValor(texto) {
  let t = String(texto || '').trim();
  if (!t) throw new ErrorComando('Valor vacío.');

  const centinelas = [];

  // ObjectId("650000000000000000000001")
  t = t.replace(/ObjectId\s*\(\s*(['"])([0-9a-fA-F]{24})\1\s*\)/g, (_, __, hex) => {
    const clave = `__MONGOAPRENDE_OID_${centinelas.length}__`;
    centinelas.push({ clave, tipo: 'oid', valor: hex });
    return JSON.stringify(clave);
  });

  // ISODate("2025-03-15T10:00:00Z") o new Date("...")
  t = t.replace(/(?:ISODate|new\s+Date)\s*\(\s*(['"])([^'"]+)\1\s*\)/g, (_, __, iso) => {
    const clave = `__MONGOAPRENDE_DATE_${centinelas.length}__`;
    centinelas.push({ clave, tipo: 'date', valor: iso });
    return JSON.stringify(clave);
  });

  let valor;
  try {
    valor = JSON5.parse(t);
  } catch (error) {
    throw new ErrorComando(
      `No se pudo interpretar el valor: ${error.message}`,
      'Usá comillas en los textos y llaves para los objetos. Ejemplo: { precio: { $gt: 50 } }'
    );
  }

  return revivir(valor, centinelas);
}

function validarNombreColeccion(nombre) {
  if (!/^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(String(nombre || ''))) {
    throw new ErrorComando(
      `Nombre de colección inválido: "${nombre}".`,
      'Usá letras, números y guiones bajos; debe empezar con una letra.'
    );
  }
}

function validarNombreDb(nombre) {
  const n = String(nombre || '').trim();

  if (!/^[A-Za-z][A-Za-z0-9_]{0,30}$/.test(n)) {
    throw new ErrorComando(
      `Nombre de base inválido: "${nombre}".`,
      'Usá letras, números y guiones bajos; debe empezar con una letra.'
    );
  }

  if (config.NOMBRES_DB_RESERVADOS.includes(n.toLowerCase())) {
    throw new ErrorComando(
      `La base "${n}" está reservada y la app no puede usarla.`,
      'Probá con miTienda o con un nombre como miNuevaBase.'
    );
  }
}

/**
 * Convierte una línea de la consola en un AST.
 */
function parsearLinea(entrada) {
  const original = String(entrada == null ? '' : entrada);
  const linea = quitarPuntoYComa(original);

  if (!linea) return { tipo: 'vacio', texto: '' };
  if (linea.startsWith('//')) return { tipo: 'vacio', texto: '' };

  let m = linea.match(/^use\s+([^\s]+)$/i);
  if (m) return { tipo: 'use', db: m[1], texto: linea };

  m = linea.match(/^show\s+(dbs|databases)$/i);
  if (m) return { tipo: 'showDbs', texto: linea };

  m = linea.match(/^show\s+collections$/i);
  if (m) return { tipo: 'showCollections', texto: linea };

  if (/^help$/i.test(linea)) return { tipo: 'help', texto: linea };
  if (/^db$/i.test(linea)) return { tipo: 'db', texto: linea };

  m = linea.match(/^load\s*\(\s*(['"])(.+?)\1\s*\)$/i);
  if (m) return { tipo: 'load', archivo: m[2], texto: linea };

  if (/^db\.dropDatabase\s*\(\s*\)$/i.test(linea)) {
    return { tipo: 'dropDatabase', texto: linea };
  }

  // db.createCollection("nombre", opciones?)
  m = linea.match(/^db\.createCollection\s*\(/i);
  if (m) {
    const { args, resto } = extraerLlamada(linea, m[0].length);
    if (resto.trim()) {
      throw new ErrorComando('Texto inesperado después de createCollection().');
    }

    const partes = separarArgumentos(args);
    if (partes.length < 1 || partes.length > 2) {
      throw new ErrorComando('createCollection espera 1 o 2 argumentos.');
    }

    const nombre = parsearValor(partes[0]);
    if (typeof nombre !== 'string') {
      throw new ErrorComando('El nombre de la colección debe ser un texto entre comillas.');
    }
    validarNombreColeccion(nombre);

    const opciones = partes[1] ? parsearValor(partes[1]) : undefined;
    if (opciones !== undefined && !esObjetoPlano(opciones)) {
      throw new ErrorComando('Las opciones de createCollection deben ser un objeto.');
    }

    return { tipo: 'createCollection', coleccion: nombre, opciones, texto: linea };
  }

  // db.<coleccion>.<metodo>(...)
  m = linea.match(/^db\.([A-Za-z_][A-Za-z0-9_]*)\.([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
  if (m) {
    const coleccion = m[1];
    const metodo = m[2];
    validarNombreColeccion(coleccion);

    const { args, resto } = extraerLlamada(linea, m[0].length);
    const valores = separarArgumentos(args).map(parsearValor);

    // Cadenas opcionales: .limit(5), .sort({ precio: 1 })
    let cadenaTexto = resto.trim();
    const cadena = [];

    while (cadenaTexto.startsWith('.')) {
      const mCadena = cadenaTexto.match(/^\.([A-Za-z]+)\s*\(/);
      if (!mCadena) {
        throw new ErrorComando(`No se pudo interpretar la cadena "${cadenaTexto}".`);
      }

      const { args: argsCadena, resto: restoCadena } = extraerLlamada(
        cadenaTexto,
        mCadena[0].length
      );

      cadena.push({
        metodo: mCadena[1],
        args: separarArgumentos(argsCadena).map(parsearValor),
      });

      cadenaTexto = restoCadena.trim();
    }

    if (cadenaTexto) {
      throw new ErrorComando(`Texto inesperado: "${cadenaTexto}".`);
    }

    return { tipo: 'operacion', coleccion, metodo, args: valores, cadena, texto: linea };
  }

  throw new ErrorComando(
    'Comando no reconocido.',
    'Probá con: use miTienda · db · show dbs · show collections · db.productos.find() · help'
  );
}

module.exports = {
  parsearLinea,
  parsearValor,
  separarArgumentos,
  validarNombreColeccion,
  validarNombreDb,
  esObjetoPlano,
  ErrorComando,
  METODOS_SOPORTADOS,
};
