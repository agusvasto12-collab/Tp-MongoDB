'use strict';

// Quiz de autoevaluación: 15 preguntas basadas en las 36 respuestas.
// `correcta` es el índice de la opción correcta (0 a 3).
// `teoria` es el número de pregunta del TP para volver a la guía.

module.exports = [
  {
    n: 1,
    pregunta: '¿Qué es MongoDB?',
    opciones: [
      'Una base de datos relacional con tablas y filas',
      'Una base de datos NoSQL orientada a documentos',
      'Un lenguaje de consultas para SQL Server',
      'Un sistema operativo para servidores',
    ],
    correcta: 1,
    explicacion:
      'MongoDB es NoSQL y orientada a documentos: guarda documentos BSON dentro de colecciones.',
    teoria: 1,
  },
  {
    n: 2,
    pregunta: '¿Cuál es la unidad básica de datos en MongoDB?',
    opciones: ['La tabla', 'La fila', 'El documento', 'El índice'],
    correcta: 2,
    explicacion:
      'El documento es la unidad básica. Está compuesto por pares campo-valor y puede contener subdocumentos y arrays.',
    teoria: 3,
  },
  {
    n: 3,
    pregunta: 'Una colección de MongoDB se parece a...',
    opciones: ['Una tabla de SQL Server', 'Una fila de SQL Server', 'Una base de datos completa', 'Una clave foránea'],
    correcta: 0,
    explicacion:
      'Una colección agrupa documentos, igual que una tabla agrupa filas. La diferencia es que no impone un esquema rígido.',
    teoria: 7,
  },
  {
    n: 4,
    pregunta: 'Un documento de MongoDB se parece a...',
    opciones: ['Una tabla', 'Una fila o registro', 'Un índice', 'Un usuario'],
    correcta: 1,
    explicacion:
      'Un documento representa un registro, análogo a una fila de SQL Server, pero puede tener estructuras anidadas.',
    teoria: 6,
  },
  {
    n: 5,
    pregunta: '¿Qué formato usa MongoDB para almacenar los documentos y cuál es el tamaño máximo?',
    opciones: [
      'JSON, sin límite',
      'BSON, 16 MB',
      'XML, 4 MB',
      'CSV, 1 GB',
    ],
    correcta: 1,
    explicacion:
      'BSON es la representación binaria de JSON. Un documento BSON puede medir como máximo 16 MB.',
    teoria: 5,
  },
  {
    n: 6,
    pregunta: '¿Cuándo se crea realmente una base de datos con use miNuevaBase?',
    opciones: [
      'Inmediatamente al ejecutar use',
      'Cuando se inserta el primer documento en una colección',
      'Solo si se ejecuta createDatabase()',
      'Cuando se reinicia MongoDB',
    ],
    correcta: 1,
    explicacion:
      'La creación es diferida: use cambia el contexto, pero la base se persiste al insertar el primer documento.',
    teoria: 8,
  },
  {
    n: 7,
    pregunta: '¿Qué comando muestra la base de datos activa?',
    opciones: ['show dbs', 'db', 'use', 'show collections'],
    correcta: 1,
    explicacion: 'db devuelve el nombre de la base actual de la sesión.',
    teoria: 10,
  },
  {
    n: 8,
    pregunta: '¿Con qué comando se crea una colección explícitamente?',
    opciones: [
      'db.createCollection("productos")',
      'db.newCollection("productos")',
      'create table productos',
      'db.productos.create()',
    ],
    correcta: 0,
    explicacion:
      'db.createCollection("nombre") crea la colección. Si no se crea explícitamente, MongoDB la crea al insertar el primer documento.',
    teoria: 11,
  },
  {
    n: 9,
    pregunta: '¿Qué devuelve insertOne()?',
    opciones: [
      '{ insertado: true }',
      '{ acknowledged: true, insertedId: ... }',
      'Solo el documento insertado',
      'Un array con todos los documentos',
    ],
    correcta: 1,
    explicacion:
      'insertOne devuelve acknowledged e insertedId. Si no enviaste _id, MongoDB genera un ObjectId.',
    teoria: 13,
  },
  {
    n: 10,
    pregunta: '¿Qué recibe insertMany()?',
    opciones: [
      'Un solo documento',
      'Un array de documentos',
      'Una colección completa',
      'Una cadena de texto',
    ],
    correcta: 1,
    explicacion:
      'insertMany recibe un array de documentos y devuelve insertedCount e insertedIds.',
    teoria: 14,
  },
  {
    n: 11,
    pregunta: '¿Cómo se muestran todos los documentos de una colección?',
    opciones: [
      'db.productos.all()',
      'db.productos.find()',
      'db.productos.show()',
      'show productos',
    ],
    correcta: 1,
    explicacion:
      'find() sin argumentos devuelve un cursor con todos los documentos. findOne() devuelve uno solo.',
    teoria: 15,
  },
  {
    n: 12,
    pregunta: '¿Qué operador significa "mayor que"?',
    opciones: ['$eq', '$gt', '$lt', '$ne'],
    correcta: 1,
    explicacion: '$gt significa greater than (mayor que). $lt es menor que.',
    teoria: 16,
  },
  {
    n: 13,
    pregunta: '¿Qué error aparece al insertar un _id duplicado?',
    opciones: [
      'E11000 duplicate key error, código 11000',
      'Error 404 Not Found',
      'E10000 unique field error',
      'No aparece ningún error: MongoDB lo reemplaza',
    ],
    correcta: 0,
    explicacion:
      'El _id es único. La segunda inserción falla con E11000 y código 11000; no se inserta nada.',
    teoria: 20,
  },
  {
    n: 14,
    pregunta: '¿Cuál es la diferencia entre deleteOne() y deleteMany()?',
    opciones: [
      'deleteOne borra el primero que coincide; deleteMany borra todos los que coinciden',
      'deleteOne borra todos; deleteMany borra uno',
      'Los dos borran exactamente lo mismo',
      'deleteMany solo funciona con un filtro vacío',
    ],
    correcta: 0,
    explicacion:
      'deleteOne elimina como máximo un documento. deleteMany elimina todos los que cumplen el filtro.',
    teoria: 25,
  },
  {
    n: 15,
    pregunta: '¿Qué hacen $set y $unset en una actualización?',
    opciones: [
      '$set elimina un campo y $unset lo agrega',
      '$set agrega o actualiza un campo y $unset lo elimina',
      'Los dos eliminan el documento',
      'Los dos crean una colección nueva',
    ],
    correcta: 1,
    explicacion:
      '$set agrega el campo si no existe o actualiza su valor. $unset elimina el campo indicado.',
    teoria: 31,
  },
];
