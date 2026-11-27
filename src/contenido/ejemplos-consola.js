'use strict';

// Paleta de comandos de ejemplo para la consola.
// Cada grupo está asociado a un bloque de preguntas del TP.

module.exports = [
  {
    grupo: 'Bases y colecciones',
    preguntas: '8–11',
    comandos: [
      {
        etiqueta: 'Crear/usar una base',
        linea: 'use miNuevaBase',
        nota: 'La base se crea cuando insertás el primer documento.',
      },
      {
        etiqueta: 'Volver a la base de la demo',
        linea: 'use miTienda',
        nota: 'La app trabaja sobre miTienda por defecto.',
      },
      {
        etiqueta: 'Ver la base actual',
        linea: 'db',
        nota: 'Devuelve el nombre de la base activa.',
      },
      {
        etiqueta: 'Ver todas las bases',
        linea: 'show dbs',
        nota: 'Muestra las bases y su tamaño en disco.',
      },
      {
        etiqueta: 'Ver colecciones',
        linea: 'show collections',
        nota: 'Lista las colecciones de la base actual.',
      },
      {
        etiqueta: 'Crear una colección',
        linea: 'db.createCollection("nuevaColeccion")',
        nota: 'Si ya existe, MongoDB devuelve el error 48.',
      },
    ],
  },
  {
    grupo: 'Inserción',
    preguntas: '12–14',
    comandos: [
      {
        etiqueta: 'Insertar un documento',
        linea: 'db.productos.insertOne({ nombre: "Teclado", precio: 50 })',
        nota: 'Mirá el informe acknowledged e insertedId.',
      },
      {
        etiqueta: 'Insertar varios documentos',
        linea: 'db.productos.insertMany([{ nombre: "Mouse", precio: 25 }, { nombre: "Monitor", precio: 150 }])',
        nota: 'El resultado incluye insertedCount e insertedIds.',
      },
    ],
  },
  {
    grupo: 'Consultas y operadores',
    preguntas: '15–17, 34',
    comandos: [
      {
        etiqueta: 'Mostrar todos los productos',
        linea: 'db.productos.find()',
        nota: 'La app muestra hasta 50 documentos.',
      },
      {
        etiqueta: 'Precio igual a 50',
        linea: 'db.productos.find({ precio: { $eq: 50 } })',
        nota: 'Hay tres productos con precio 50.',
      },
      {
        etiqueta: 'Precio mayor que 50',
        linea: 'db.productos.find({ precio: { $gt: 50 } })',
        nota: 'Operador $gt.',
      },
      {
        etiqueta: 'Precio entre 50 y 120',
        linea: 'db.productos.find({ precio: { $gte: 50, $lte: 120 } })',
        nota: 'Se pueden combinar operadores en el mismo campo.',
      },
      {
        etiqueta: 'Categoría en una lista',
        linea: 'db.productos.find({ categoria: { $in: ["Audio", "Monitores"] } })',
        nota: 'Operador $in.',
      },
      {
        etiqueta: 'Combinar con $or',
        linea: 'db.productos.find({ $or: [ { categoria: "Audio" }, { precio: { $lt: 30 } } ] })',
        nota: 'Devuelve los que cumplen al menos una condición.',
      },
    ],
  },
  {
    grupo: 'Clave primaria y duplicados',
    preguntas: '18–20',
    comandos: [
      {
        etiqueta: 'Buscar por _id',
        linea: 'db.productos.find({ _id: 10 })',
        nota: 'Los productos usan _id numérico.',
      },
      {
        etiqueta: 'Insertar con _id manual',
        linea: 'db.productos.insertOne({ _id: 99, nombre: "Producto demo", precio: 10 })',
        nota: 'Si lo ejecutás dos veces, aparece E11000.',
      },
      {
        etiqueta: 'Probar duplicar _id',
        linea: '',
        nota: 'Usá el botón "Probar duplicar _id" de la consola.',
      },
    ],
  },
  {
    grupo: 'Administración',
    preguntas: '21–23',
    comandos: [
      { etiqueta: 'Ver bases', linea: 'show dbs', nota: 'Incluye miTienda y las bases que crees.' },
      { etiqueta: 'Ver colecciones', linea: 'show collections', nota: 'productos, clientes y pedidos.' },
      { etiqueta: 'Ver ayuda', linea: 'help', nota: 'Lista los comandos soportados por la app.' },
    ],
  },
  {
    grupo: 'Eliminación',
    preguntas: '24–29',
    comandos: [
      {
        etiqueta: 'Eliminar un documento por _id',
        linea: 'db.productos.deleteOne({ _id: 10 })',
        nota: 'Borra como máximo un documento.',
      },
      {
        etiqueta: 'Eliminar uno de precio 50',
        linea: 'db.productos.deleteOne({ precio: 50 })',
        nota: 'Aunque haya tres, borra solo el primero.',
      },
      {
        etiqueta: 'Eliminar todos los de precio 50',
        linea: 'db.productos.deleteMany({ precio: 50 })',
        nota: 'La app pide confirmación y muestra cuántos se borrarán.',
      },
      {
        etiqueta: 'Eliminar todos los documentos',
        linea: 'db.productos.deleteMany({})',
        nota: 'Operación destructiva: pide confirmación.',
      },
      {
        etiqueta: 'Eliminar una colección',
        linea: 'db.productos.drop()',
        nota: 'Borra la colección completa.',
      },
      {
        etiqueta: 'Eliminar la base actual',
        linea: 'db.dropDatabase()',
        nota: 'Después podés recargar los datos desde la página Datos.',
      },
    ],
  },
  {
    grupo: 'Actualización',
    preguntas: '30–33',
    comandos: [
      {
        etiqueta: 'Cambiar el precio de un producto',
        linea: 'db.productos.updateOne({ _id: 10 }, { $set: { precio: 55 } })',
        nota: 'Mirá matchedCount y modifiedCount.',
      },
      {
        etiqueta: 'Agregar o actualizar un campo',
        linea: 'db.productos.updateOne({ _id: 10 }, { $set: { stock: 100 } })',
        nota: '$set crea el campo si no existe.',
      },
      {
        etiqueta: 'Eliminar un campo',
        linea: 'db.productos.updateOne({ _id: 10 }, { $unset: { stock: "" } })',
        nota: '$unset quita el campo del documento.',
      },
      {
        etiqueta: 'Actualizar varios documentos',
        linea: 'db.productos.updateMany({ precio: 50 }, { $set: { precio: 45 } })',
        nota: 'La app muestra cuántos documentos se modificarán.',
      },
    ],
  },
  {
    grupo: 'Datos de ejemplo',
    preguntas: '35',
    comandos: [
      {
        etiqueta: 'Recargar datos.js',
        linea: 'load("datos.js")',
        nota: 'Recrea productos, clientes y pedidos en miTienda.',
      },
    ],
  },
];
