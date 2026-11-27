'use strict';

// Ejecutor de los comandos de la consola.
// Recibe el AST del parser y ejecuta operaciones reales contra MongoDB.

const config = require('../config');
const { obtenerDb, obtenerCliente } = require('../db');
const { obtenerSesion, cambiarDb } = require('./sesion');
const {
  parsearLinea,
  ErrorComando,
  validarNombreDb,
  esObjetoPlano,
} = require('./parser');
const { aMongosh, serializar } = require('./formato');
const { recargarSemillas } = require('../semillas');

const OPERADORES_ACTUALIZACION = new Set([
  '$set',
  '$unset',
  '$inc',
  '$mul',
  '$rename',
  '$min',
  '$max',
  '$currentDate',
  '$push',
  '$pull',
  '$addToSet',
  '$pop',
]);

const TEXTO_AYUDA = `Comandos soportados por MongoAprende:

  use <base>                       Cambia la base actual
  db                               Muestra la base actual
  show dbs                         Lista las bases de datos
  show collections                 Lista las colecciones de la base actual
  db.createCollection("nombre")    Crea una colección
  db.<col>.insertOne({...})        Inserta un documento
  db.<col>.insertMany([...])       Inserta varios documentos
  db.<col>.find(filtro?)           Muestra hasta 50 documentos
  db.<col>.findOne(filtro?)        Muestra un documento
  db.<col>.countDocuments(filtro?) Cuenta documentos
  db.<col>.deleteOne(filtro)       Elimina el primero que coincide
  db.<col>.deleteMany(filtro)      Elimina todos los que coinciden
  db.<col>.updateOne(filtro, upd)  Modifica el primero que coincide
  db.<col>.updateMany(filtro, upd) Modifica todos los que coinciden
  db.<col>.drop()                  Elimina la colección
  db.dropDatabase()                Elimina la base actual
  load("datos.js")                 Recarga los datos de ejemplo
  help                             Muestra esta ayuda

Operadores de actualización: $set, $unset, $inc, $push, $pull, etc.`;

function exigirArgs(args, min, max, nombre) {
  if (args.length < min || args.length > max) {
    const esperado = min === max ? `${min}` : `entre ${min} y ${max}`;
    throw new ErrorComando(
      `${nombre} espera ${esperado} argumento(s); recibió ${args.length}.`
    );
  }
}

function exigirObjeto(valor, nombre) {
  if (!esObjetoPlano(valor)) {
    throw new ErrorComando(`${nombre} debe ser un objeto.`);
  }
}

function exigirFiltro(valor) {
  if (valor === undefined) return {};
  exigirObjeto(valor, 'El filtro');
  return valor;
}

function validarActualizacion(update) {
  exigirObjeto(update, 'La actualización');

  const claves = Object.keys(update);
  if (claves.length === 0) {
    throw new ErrorComando('La actualización está vacía.');
  }

  for (const clave of claves) {
    if (!clave.startsWith('$')) {
      throw new ErrorComando(
        'La actualización debe usar operadores como $set o $unset.',
        'Ejemplo: { $set: { precio: 55 } }'
      );
    }
    if (!OPERADORES_ACTUALIZACION.has(clave)) {
      throw new ErrorComando(`Operador de actualización no soportado: ${clave}`);
    }
    if (!esObjetoPlano(update[clave])) {
      throw new ErrorComando(`El valor de ${clave} debe ser un objeto.`);
    }
  }
}

function pedirConfirmacion(base, accion, impacto, advertencia) {
  return {
    ...base,
    ok: false,
    requiereConfirmacion: true,
    accion,
    impacto,
    advertencia,
  };
}

async function usarBase(ast, sesion, base) {
  validarNombreDb(ast.db);
  cambiarDb(sesion.id, ast.db);

  let existe = false;
  try {
    const cliente = await obtenerCliente();
    const { databases } = await cliente.db().admin().listDatabases({ nameOnly: true });
    existe = databases.some((d) => d.name === ast.db);
  } catch {
    // Si no hay conexión o permisos, igual permitimos el cambio de contexto.
  }

  return {
    ...base,
    dbActual: ast.db,
    texto: existe
      ? `switched to db ${ast.db}`
      : `switched to db ${ast.db}\nLa base todavía no existe: MongoDB la crea cuando insertás el primer documento.`,
    resultado: { db: ast.db, existe },
    explicacion:
      'use cambia el contexto de la sesión. La creación de la base es diferida: se persiste al insertar el primer documento.',
  };
}

async function mostrarBases(base) {
  try {
    const cliente = await obtenerCliente();
    const { databases } = await cliente.db().admin().listDatabases();

    const lista = databases.map((d) => ({
      nombre: d.name,
      tamanioMB: d.sizeOnDisk ? Number((d.sizeOnDisk / 1024 / 1024).toFixed(2)) : 0,
    }));

    const texto = lista
      .map((d) => `${d.nombre.padEnd(24)} ${d.tamanioMB} MB`)
      .join('\n');

    return { ...base, texto, resultado: lista };
  } catch (error) {
    if (error.code === 13) {
      return {
        ...base,
        texto: `No tenés permisos para listar todas las bases. Base actual: ${base.dbActual}`,
        resultado: [],
        advertencia: 'En Atlas, el usuario de la base puede tener permisos limitados.',
      };
    }
    throw error;
  }
}

async function mostrarColecciones(db, base) {
  const lista = await db.listCollections({}, { nameOnly: true }).toArray();
  const nombres = lista.map((c) => c.name).sort((a, b) => a.localeCompare(b));

  return {
    ...base,
    texto: nombres.length ? nombres.join('\n') : '(la base no tiene colecciones)',
    resultado: nombres,
  };
}

async function crearColeccion(db, ast, base) {
  await db.createCollection(ast.coleccion, ast.opciones || {});
  return {
    ...base,
    texto: '{ ok: 1 }',
    resultado: { ok: 1 },
    explicacion: `Se creó la colección "${ast.coleccion}" en la base ${base.dbActual}.`,
  };
}

async function borrarBase(db, sesion, confirmar, base) {
  if (!confirmar) {
    let colecciones = 0;
    try {
      colecciones = (await db.listCollections({}, { nameOnly: true }).toArray()).length;
    } catch {
      // Si falla el conteo, igual mostramos la advertencia.
    }

    return pedirConfirmacion(
      base,
      'dropDatabase',
      { base: sesion.dbActual, colecciones },
      `Vas a eliminar la base "${sesion.dbActual}" completa (${colecciones} colecciones). Esta operación es permanente.`
    );
  }

  const resultado = await db.dropDatabase();
  return {
    ...base,
    texto: `{ ok: 1, dropped: "${resultado.dropped || sesion.dbActual}" }`,
    resultado: serializar(resultado),
    explicacion:
      'db.dropDatabase() elimina la base actual con todas sus colecciones e índices. Después podés recargar los datos de ejemplo.',
  };
}

async function cargarSemillas(confirmar, base) {
  if (!confirmar) {
    return pedirConfirmacion(
      base,
      'recargar-semillas',
      { colecciones: ['productos', 'clientes', 'pedidos'] },
      'Se eliminarán y recrearán las colecciones productos, clientes y pedidos de miTienda.'
    );
  }

  const conteos = await recargarSemillas();
  return {
    ...base,
    texto: `Datos cargados en miTienda:\n  productos: ${conteos.productos}\n  clientes: ${conteos.clientes}\n  pedidos: ${conteos.pedidos}`,
    resultado: conteos,
    explicacion:
      'load("datos.js") ejecuta el archivo de semillas. En esta app equivale al botón "Recargar datos de ejemplo".',
  };
}

async function ejecutarOperacion(db, ast, confirmar, base) {
  const { coleccion, metodo, args, cadena } = ast;
  const col = db.collection(coleccion);

  switch (metodo) {
    case 'insertOne': {
      exigirArgs(args, 1, 1, 'insertOne');
      exigirObjeto(args[0], 'El documento');
      const resultado = await col.insertOne(args[0]);
      return {
        ...base,
        texto: aMongosh(resultado),
        resultado: serializar(resultado),
        informe: serializar(resultado),
        explicacion:
          'acknowledged indica que el servidor confirmó la escritura. insertedId es el _id generado o el que enviaste.',
      };
    }

    case 'insertMany': {
      exigirArgs(args, 1, 1, 'insertMany');
      if (!Array.isArray(args[0])) {
        throw new ErrorComando('insertMany espera un array de documentos.');
      }
      if (args[0].length === 0) {
        throw new ErrorComando('El array de insertMany está vacío.');
      }
      if (args[0].length > config.LIMITE_INSERT_MANY) {
        throw new ErrorComando(
          `insertMany acepta como máximo ${config.LIMITE_INSERT_MANY} documentos en esta app.`
        );
      }
      args[0].forEach((doc, i) => exigirObjeto(doc, `El documento ${i + 1}`));

      const resultado = await col.insertMany(args[0]);
      return {
        ...base,
        texto: aMongosh(resultado),
        resultado: serializar(resultado),
        informe: serializar(resultado),
        explicacion:
          'insertedCount indica cuántos documentos se insertaron. insertedIds contiene los _id asignados.',
      };
    }

    case 'find': {
      exigirArgs(args, 0, 2, 'find');
      const filtro = exigirFiltro(args[0]);
      const proyeccion = args[1];
      if (proyeccion !== undefined) exigirObjeto(proyeccion, 'La proyección');

      let limite = config.LIMITE_DOCS;
      let orden = null;

      for (const op of cadena) {
        if (op.metodo === 'limit') {
          const n = op.args[0];
          if (!Number.isInteger(n) || n < 1) {
            throw new ErrorComando('limit() espera un número entero mayor que cero.');
          }
          limite = Math.min(n, config.LIMITE_DOCS);
        } else if (op.metodo === 'sort') {
          exigirObjeto(op.args[0], 'sort()');
          orden = op.args[0];
        } else {
          throw new ErrorComando(`.${op.metodo}() no está soportado en esta app.`);
        }
      }

      let cursor = col.find(
        filtro,
        proyeccion !== undefined ? { projection: proyeccion } : {}
      );
      if (orden) cursor = cursor.sort(orden);
      cursor = cursor.limit(limite);

      const documentos = await cursor.toArray();
      const total = await col.countDocuments(filtro);

      return {
        ...base,
        texto: aMongosh(documentos),
        resultado: {
          documentos: serializar(documentos),
          total,
          mostrados: documentos.length,
          limite,
        },
        explicacion:
          total > documentos.length
            ? `find() coincide con ${total} documentos; la app muestra hasta ${limite}.`
            : 'find() devuelve un cursor; la app muestra los documentos como un array.',
      };
    }

    case 'findOne': {
      exigirArgs(args, 0, 2, 'findOne');
      const filtro = exigirFiltro(args[0]);
      const proyeccion = args[1];
      if (proyeccion !== undefined) exigirObjeto(proyeccion, 'La proyección');

      const documento = await col.findOne(
        filtro,
        proyeccion !== undefined ? { projection: proyeccion } : {}
      );

      return {
        ...base,
        texto: aMongosh(documento),
        resultado: { documento: serializar(documento) },
        explicacion: documento
          ? 'findOne() devuelve el primer documento que coincide con el filtro.'
          : 'No se encontró ningún documento que coincida con el filtro.',
      };
    }

    case 'countDocuments': {
      exigirArgs(args, 0, 1, 'countDocuments');
      const filtro = exigirFiltro(args[0]);
      const total = await col.countDocuments(filtro);

      return {
        ...base,
        texto: String(total),
        resultado: { total },
        explicacion: 'countDocuments() cuenta los documentos que coinciden con el filtro.',
      };
    }

    case 'deleteOne': {
      exigirArgs(args, 1, 1, 'deleteOne');
      const filtro = exigirFiltro(args[0]);
      const coincidencias = await col.countDocuments(filtro);
      const resultado = await col.deleteOne(filtro);

      return {
        ...base,
        texto: aMongosh(resultado),
        resultado: { ...serializar(resultado), coincidencias },
        advertencia:
          coincidencias > 1
            ? `El filtro coincide con ${coincidencias} documentos, pero deleteOne borró solo el primero.`
            : undefined,
        explicacion:
          'deleteOne() elimina como máximo un documento, aunque el filtro coincida con varios.',
      };
    }

    case 'deleteMany': {
      exigirArgs(args, 1, 1, 'deleteMany');
      const filtro = exigirFiltro(args[0]);
      const coincidencias = await col.countDocuments(filtro);

      if (!confirmar) {
        return pedirConfirmacion(
          base,
          'deleteMany',
          { coleccion, coincidencias },
          `Se eliminarán ${coincidencias} documento(s) de ${coleccion}. Esta operación es permanente.`
        );
      }

      const resultado = await col.deleteMany(filtro);
      return {
        ...base,
        texto: aMongosh(resultado),
        resultado: { ...serializar(resultado), coincidencias },
        explicacion:
          'deleteMany() elimina todos los documentos que coinciden con el filtro. deletedCount indica cuántos se borraron.',
      };
    }

    case 'updateOne': {
      exigirArgs(args, 2, 2, 'updateOne');
      const filtro = exigirFiltro(args[0]);
      validarActualizacion(args[1]);

      const coincidencias = await col.countDocuments(filtro);
      const resultado = await col.updateOne(filtro, args[1]);
      const documento = await col.findOne(filtro);

      return {
        ...base,
        texto: aMongosh(resultado),
        resultado: {
          ...serializar(resultado),
          coincidencias,
          documento: serializar(documento),
        },
        advertencia:
          coincidencias > 1
            ? `El filtro coincide con ${coincidencias} documentos, pero updateOne modificó solo el primero.`
            : undefined,
        explicacion:
          'matchedCount indica cuántos documentos coincidieron; modifiedCount, cuántos cambiaron realmente.',
      };
    }

    case 'updateMany': {
      exigirArgs(args, 2, 2, 'updateMany');
      const filtro = exigirFiltro(args[0]);
      validarActualizacion(args[1]);

      const coincidencias = await col.countDocuments(filtro);

      if (!confirmar) {
        return pedirConfirmacion(
          base,
          'updateMany',
          { coleccion, coincidencias },
          `Se modificarán ${coincidencias} documento(s) de ${coleccion}. Revisá el filtro antes de continuar.`
        );
      }

      const resultado = await col.updateMany(filtro, args[1]);
      return {
        ...base,
        texto: aMongosh(resultado),
        resultado: { ...serializar(resultado), coincidencias },
        explicacion:
          'updateMany() modifica todos los documentos que coinciden con el filtro.',
      };
    }

    case 'drop': {
      exigirArgs(args, 0, 0, 'drop');
      const coincidencias = await col.countDocuments();

      if (!confirmar) {
        return pedirConfirmacion(
          base,
          'drop',
          { coleccion, documentos: coincidencias },
          `Vas a eliminar la colección "${coleccion}" con ${coincidencias} documento(s). Esta operación es permanente.`
        );
      }

      let eliminada = true;
      try {
        await col.drop();
      } catch (error) {
        if (error.code === 26 || error.codeName === 'NamespaceNotFound') {
          eliminada = false;
        } else {
          throw error;
        }
      }

      return {
        ...base,
        texto: String(eliminada),
        resultado: { dropped: eliminada },
        explicacion: eliminada
          ? 'drop() elimina la colección completa, incluidos sus documentos e índices.'
          : 'La colección no existía, así que no había nada para eliminar.',
      };
    }

    default:
      throw new ErrorComando(
        `El método "${metodo}" no está soportado.`,
        'Escribí help para ver la lista de comandos.'
      );
  }
}

/**
 * Punto de entrada de la consola.
 * Devuelve siempre un objeto con ok:true/false, listo para la interfaz.
 */
async function ejecutarLinea({ linea, sesionId, confirmar = false }) {
  const ast = parsearLinea(linea);
  const sesion = obtenerSesion(sesionId);

  const base = {
    ok: true,
    tipo: ast.tipo,
    comando: ast.texto,
    mongosh: ast.texto,
    dbActual: sesion.dbActual,
  };

  if (ast.tipo === 'vacio') {
    return { ...base, texto: '' };
  }

  if (ast.tipo === 'help') {
    return { ...base, texto: TEXTO_AYUDA, resultado: { ayuda: true } };
  }

  if (ast.tipo === 'db') {
    return { ...base, texto: sesion.dbActual, resultado: sesion.dbActual };
  }

  if (ast.tipo === 'use') {
    return usarBase(ast, sesion, base);
  }

  if (ast.tipo === 'load') {
    return cargarSemillas(Boolean(confirmar), base);
  }

  const db = await obtenerDb(sesion.dbActual);

  switch (ast.tipo) {
    case 'showDbs':
      return mostrarBases(base);
    case 'showCollections':
      return mostrarColecciones(db, base);
    case 'createCollection':
      return crearColeccion(db, ast, base);
    case 'dropDatabase':
      return borrarBase(db, sesion, Boolean(confirmar), base);
    case 'operacion':
      return ejecutarOperacion(db, ast, Boolean(confirmar), base);
    default:
      throw new ErrorComando('Tipo de comando no soportado.');
  }
}

/** Traduce errores de comandos y de MongoDB a una respuesta amigable. */
function respuestaError(base, error) {
  const contexto = base || {};

  if (error instanceof ErrorComando) {
    return {
      ...contexto,
      ok: false,
      error: { tipo: 'ErrorComando', mensaje: error.message },
      sugerencia: error.sugerencia,
      explicacion: 'El comando no se ejecutó. Corregilo y volvé a intentar.',
    };
  }

  if (error && (error.code === 11000 || error.code === 11001)) {
    return {
      ...contexto,
      ok: false,
      error: {
        tipo: 'MongoServerError',
        nombre: 'MongoServerError',
        codigo: 11000,
        mensaje: error.message,
        claveDuplicada: error.keyValue || null,
      },
      explicacion:
        'MongoDB no permite duplicar el _id: es un índice único por definición. La segunda inserción se rechaza completa.',
      sugerencia: 'Usá otro _id o dejá que MongoDB lo genere automáticamente.',
    };
  }

  if (error && error.code === 48) {
    return {
      ...contexto,
      ok: false,
      error: {
        tipo: 'MongoServerError',
        nombre: 'MongoServerError',
        codigo: 48,
        mensaje: error.message,
      },
      explicacion:
        'La colección ya existe. createCollection solo crea colecciones nuevas; podés insertar directamente en la existente.',
    };
  }

  if (error && error.code === 26) {
    return {
      ...contexto,
      ok: false,
      error: {
        tipo: 'MongoServerError',
        nombre: 'MongoServerError',
        codigo: 26,
        mensaje: error.message,
      },
      explicacion: 'La colección o la base no existe.',
    };
  }

  if (error && error.code === 13) {
    return {
      ...contexto,
      ok: false,
      error: {
        tipo: 'MongoServerError',
        nombre: 'MongoServerError',
        codigo: 13,
        mensaje: error.message,
      },
      explicacion: 'El usuario de MongoDB no tiene permisos para esta operación.',
    };
  }

  if (error && error.code === 2) {
    return {
      ...contexto,
      ok: false,
      error: {
        tipo: 'MongoServerError',
        nombre: 'MongoServerError',
        codigo: 2,
        mensaje: error.message,
      },
      explicacion: 'MongoDB rechazó un valor del comando. Revisá los tipos y los operadores.',
    };
  }

  if (
    error &&
    (error.name === 'MongoServerSelectionError' ||
      error.name === 'MongoNetworkError' ||
      error.name === 'MongoTimeoutError')
  ) {
    return {
      ...contexto,
      ok: false,
      sin_conexion: true,
      error: {
        tipo: error.name,
        mensaje: error.message,
      },
      explicacion:
        'No se pudo conectar con MongoDB. Revisá que esté corriendo (npm run db) o la cadena de Atlas.',
    };
  }

  return {
    ...contexto,
    ok: false,
    error: {
      tipo: (error && error.name) || 'Error',
      mensaje: (error && error.message) || String(error),
    },
    explicacion: 'Ocurrió un error inesperado al ejecutar el comando.',
  };
}

module.exports = { ejecutarLinea, respuestaError, TEXTO_AYUDA };
