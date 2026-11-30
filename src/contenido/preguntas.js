'use strict';

// Contenido de las 36 preguntas del TP.
// Se transcribe desde Documentos/Preguntas.md y se agregan ejemplos prácticos
// para los botones "Probar en la consola".

module.exports = [
  {
    n: 1,
    bloque: 'Fundamentos',
    pregunta: '¿Qué es MongoDB?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `MongoDB es una base de datos NoSQL orientada a documentos. Almacena los registros como documentos BSON dentro de colecciones, y su modelo de datos flexible permite estructurar la información de forma similar a los objetos del código de la aplicación. Además, soporta transacciones ACID multi-documento, alta disponibilidad mediante réplicas y escalamiento horizontal mediante sharding.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/upcoming/',
    practica: null,
  },
  {
    n: 2,
    bloque: 'Fundamentos',
    pregunta: '¿Qué necesitamos para trabajar?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Se necesita el servidor MongoDB (Community Server o Atlas) y una interfaz de administración. Las opciones principales son mongosh (shell de línea de comandos basado en JavaScript/Node.js) y MongoDB Compass (interfaz gráfica). mongosh permite ejecutar comandos directamente contra un despliegue; Compass ofrece operaciones CRUD visuales y análisis de datos.`,
      },
      {
        tipo: 'nota',
        contenido: `Esta app emula un subconjunto de mongosh en el navegador. Los comandos se ejecutan de verdad contra MongoDB, pero no es un shell completo.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/v8.3/core/databases-and-collections/',
    practica: null,
  },
  {
    n: 3,
    bloque: 'Fundamentos',
    pregunta: '¿Cuáles son los elementos esenciales?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Los tres elementos esenciales son: base de datos (database), colección (collection) y documento (document). Una base de datos agrupa colecciones; una colección agrupa documentos; y el documento es la unidad básica de datos, compuesto por pares campo-valor.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/v8.3/core/databases-and-collections/',
    practica: null,
  },
  {
    n: 4,
    bloque: 'Fundamentos',
    pregunta: 'Gráficamente, ¿cómo se verían los elementos esenciales en un esquema?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `La jerarquía es: Base de datos → Colecciones → Documentos (pares campo-valor). Cada documento puede contener subdocumentos y arrays anidados.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'texto',
        contenido: `Base de datos: "tienda"
 └── Colección: "productos"
   ├── Documento: { _id: ObjectId("..."), nombre: "Teclado", precio: 50, stock: 100 }
   ├── Documento: { _id: ObjectId("..."), nombre: "Mouse", precio: 25, stock: 200 }
   └── Documento: { _id: ObjectId("..."), nombre: "Monitor", precio: 150, especificaciones: { pulgadas: 24, panel: "IPS" } }`,
      },
      {
        tipo: 'nota',
        contenido: `En esta app la base de ejemplo se llama miTienda. En la página Esquema vas a ver este mismo árbol, pero construido con los datos reales.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/core/document/',
    practica: null,
  },
  {
    n: 5,
    bloque: 'Fundamentos',
    pregunta: '¿Qué formato utiliza para representar los datos en un documento?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Utiliza el formato BSON (Binary JSON), una representación binaria de JSON que soporta más tipos de datos que JSON estándar, incluyendo fechas, datos binarios y tipos numéricos específicos. El límite máximo de tamaño de un documento BSON es de 16 megabytes.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/core/document/',
    practica: null,
  },
  {
    n: 6,
    bloque: 'MongoDB vs SQL Server',
    pregunta: 'Un documento, ¿qué representaría análogamente en Microsoft SQL Server?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Análogamente representaría una fila (row/registro) de una tabla. En MongoDB el documento es la unidad básica de datos; en SQL Server, la fila es la unidad de registro dentro de una tabla. La diferencia clave es que el documento MongoDB puede contener estructuras anidadas (subdocumentos y arrays) sin necesidad de tablas adicionales.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/upcoming/',
    practica: null,
  },
  {
    n: 7,
    bloque: 'MongoDB vs SQL Server',
    pregunta: 'Una colección, ¿qué representaría análogamente en Microsoft SQL Server?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Análogamente representaría una tabla. La diferencia principal es que la colección MongoDB no impone un esquema rígido predefinido: los documentos dentro de una misma colección pueden tener campos distintos.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/upcoming/',
    practica: null,
  },
  {
    n: 8,
    bloque: 'Bases y colecciones',
    pregunta: '¿Con qué comando creamos una base de datos?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con el comando use <nombreBase>. MongoDB crea la base de datos de forma diferida: solo existe realmente cuando se inserta el primer documento en una colección dentro de ella.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `use miNuevaBase
db.miColeccion.insertOne( { x: 1 } )`,
      },
      {
        tipo: 'nota',
        contenido: `En la consola de esta app podés probar use miNuevaBase y después insertar un documento. La base aparecerá en show dbs.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/mongodb-shell/run-commands.md',
    practica: 'use miNuevaBase',
  },
  {
    n: 9,
    bloque: 'Bases y colecciones',
    pregunta: '¿Con qué comando activamos la base de datos con la que tenemos que trabajar?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con el comando use <database>, que cambia el contexto de la sesión de mongosh a la base de datos indicada. Si la base no existe, el contexto cambia igualmente, pero la base no se persiste hasta que se inserten datos.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `use miBase`,
      },
      {
        tipo: 'nota',
        contenido: `En esta app, use cambia la base actual de la consola para esa sesión. La base principal de la demo es miTienda.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/v8.3/core/databases-and-collections/',
    practica: 'use miTienda',
  },
  {
    n: 10,
    bloque: 'Bases y colecciones',
    pregunta: '¿Con qué comando podemos saber qué base de datos se encuentra activa en ese momento?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con el comando db, que devuelve el nombre de la base de datos actual. Por defecto, mongosh utiliza test si no se ha seleccionado otra.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `db`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/mongodb-shell/run-commands.md',
    practica: 'db',
  },
  {
    n: 11,
    bloque: 'Bases y colecciones',
    pregunta: '¿Con qué comando creamos una colección?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Explícitamente con db.createCollection("nombre"). Si no se crea explícitamente, MongoDB crea la colección automáticamente al insertar el primer documento o al crear un índice.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `db.createCollection("productos")`,
      },
      {
        tipo: 'nota',
        contenido: `Si la colección ya existe, MongoDB devuelve el error 48 (NamespaceExists). En la app podés probar con un nombre nuevo.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/v8.3/core/databases-and-collections/',
    practica: 'db.createCollection("nuevaColeccion")',
  },
  {
    n: 12,
    bloque: 'Inserción',
    pregunta: '¿Con qué comando insertamos un documento en una colección?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con db.coleccion.insertOne(documento).`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `db.productos.insertOne( { nombre: "Teclado", precio: 50 } )`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/v8.3/core/databases-and-collections/',
    practica: 'db.productos.insertOne({ nombre: "Teclado", precio: 50 })',
  },
  {
    n: 13,
    bloque: 'Inserción',
    pregunta: 'Cuando insertamos un documento, ¿qué informe obtenemos como resultado?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Se obtiene un documento de confirmación con acknowledged: true e insertedId (el _id generado o especificado). Si el documento no incluye _id, MongoDB genera un ObjectId único de 12 bytes.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `{ acknowledged: true, insertedId: ObjectId("...") }`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/reference/method/db.collection.insertOne/',
    practica: 'db.productos.insertOne({ nombre: "Mouse", precio: 25 })',
  },
  {
    n: 14,
    bloque: 'Inserción',
    pregunta: '¿Con qué comando insertamos múltiples documentos en una colección?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con db.coleccion.insertMany([doc1, doc2, ...]), pasando un array de documentos. El resultado incluye acknowledged: true e insertedIds con los identificadores asignados.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `db.productos.insertMany( [ { nombre: "Mouse", precio: 25 }, { nombre: "Monitor", precio: 150 } ] )`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/reference/method/db.collection.insertMany/',
    practica: 'db.productos.insertMany([{ nombre: "Mouse", precio: 25 }, { nombre: "Monitor", precio: 150 }])',
  },
  {
    n: 15,
    bloque: 'Consultas y operadores',
    pregunta: '¿Con qué comando mostramos todos los documentos almacenados en una colección?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con db.coleccion.find() sin argumentos. Para mostrar un solo documento se usa findOne().`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `db.productos.find()`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/v5.1/tutorial/query-documents/',
    practica: 'db.productos.find()',
  },
  {
    n: 16,
    bloque: 'Consultas y operadores',
    pregunta: '¿Cuáles son los operadores relacionales?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `En MongoDB se denominan operadores de comparación:`,
      },
      {
        tipo: 'tabla',
        columnas: ['Operador', 'Descripción'],
        filas: [
          ['$eq', 'Igual a un valor especificado'],
          ['$gt', 'Mayor que'],
          ['$gte', 'Mayor o igual que'],
          ['$in', 'Coincide con cualquier valor de un array'],
          ['$lt', 'Menor que'],
          ['$lte', 'Menor o igual que'],
          ['$ne', 'Distinto de'],
          ['$nin', 'No coincide con ningún valor de la lista'],
        ],
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/reference/mql/query-predicates/',
    practica: 'db.productos.find({ precio: { $gt: 50 } })',
  },
  {
    n: 17,
    bloque: 'Consultas y operadores',
    pregunta: '¿Cómo puedo mostrar documentos según una condición? (ej.: precio igual a 50)',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Usando find() con un filtro de igualdad directa o con $eq explícito. Ambas formas son equivalentes.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `db.productos.find( { precio: 50 } )
db.productos.find( { precio: { $eq: 50 } } )`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/v5.1/tutorial/query-documents/',
    practica: 'db.productos.find({ precio: { $eq: 50 } })',
  },
  {
    n: 18,
    bloque: 'Clave primaria y duplicados',
    pregunta: '¿Se requiere una clave principal? ¿Qué se crea en ese caso?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Sí. Todo documento requiere el campo _id, que actúa como clave primaria y debe ser único en la colección. Si no se especifica, MongoDB lo genera automáticamente como un ObjectId. El campo _id es inmutable una vez creado el documento.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/core/document/',
    practica: 'db.productos.find({ _id: 10 })',
  },
  {
    n: 19,
    bloque: 'Clave primaria y duplicados',
    pregunta: '¿Esa clave principal se puede cargar de manera manual? ¿O de manera automática?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Ambas formas son posibles. Si se omite _id, MongoDB genera un ObjectId automáticamente. Si se especifica manualmente, el valor puede ser de cualquier tipo BSON excepto arrays o expresiones regulares, y debe ser único.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `db.productos.insertOne( { _id: 10, nombre: "Teclado" } )   // manual
db.productos.insertOne( { nombre: "Mouse" } )                 // automático (ObjectId)`,
      },
      {
        tipo: 'nota',
        contenido: `Los productos de esta app usan _id numérico (1 a 12) para que los ejemplos sean fáciles de escribir. Clientes y pedidos usan ObjectId.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/core/document/',
    practica: 'db.productos.insertOne({ _id: 99, nombre: "Producto demo" })',
  },
  {
    n: 20,
    bloque: 'Clave primaria y duplicados',
    pregunta: '¿Qué pasa si inserto un documento con un id manual y luego intento cargar otro con el mismo id?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `La segunda inserción falla con un error de clave duplicada (E11000, código 11000). MongoDB no permite valores duplicados en _id porque es un índice único por definición.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'texto',
        contenido: `MongoServerError: E11000 duplicate key error collection: miBase.productos index: _id_ dup key: { _id: 10 }`,
      },
      {
        tipo: 'nota',
        contenido: `En la consola tenés el botón "Probar duplicar _id": intenta insertar un documento con el _id del producto 10 y muestra el error real sin modificar los datos.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/reference/method/db.collection.insertOne/',
    practica: 'db.productos.insertOne({ _id: 10, nombre: "Duplicado" })',
  },
  {
    n: 21,
    bloque: 'Administración',
    pregunta: '¿Con qué comando podemos ver todas las bases de datos?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con show dbs (o su alias show databases).`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `show dbs`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/mongodb-shell/run-commands.md',
    practica: 'show dbs',
  },
  {
    n: 22,
    bloque: 'Administración',
    pregunta: '¿Con qué comando podemos ver todas las colecciones de una base de datos?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con el comando show collections, que lista todas las colecciones de la base de datos activa.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `use miBase
show collections`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/mongodb-shell/run-commands.md',
    practica: 'show collections',
  },
  {
    n: 23,
    bloque: 'Administración',
    pregunta: '¿Con qué comando podemos ver todos los comandos esenciales del Shell?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con el comando help, que muestra los comandos esenciales disponibles en mongosh.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `help`,
      },
      {
        tipo: 'nota',
        contenido: `En esta app, help muestra el subconjunto de comandos que la consola puede ejecutar.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/mongodb-shell/reference/access-mdb-shell-help/',
    practica: 'help',
  },
  {
    n: 24,
    bloque: 'Eliminación',
    pregunta: '¿Con qué comando podemos eliminar un documento de una colección?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con db.coleccion.deleteOne(filtro), que elimina el primer documento que coincide con el filtro.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `db.productos.deleteOne( { nombre: "Teclado" } )`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/reference/method/db.collection.deleteOne/',
    practica: 'db.productos.deleteOne({ _id: 10 })',
  },
  {
    n: 25,
    bloque: 'Eliminación',
    pregunta: '¿Cómo elimino un documento según una condición? (ej.: precio = 50) ¿Borra el primero o todos?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con deleteOne({ precio: 50 }) se borra solo el primero que coincide, aunque existan múltiples documentos con ese valor. Para borrar todos los que cumplen la condición se usa deleteMany().`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `db.productos.deleteOne( { precio: 50 } )   // borra solo el primero`,
      },
      {
        tipo: 'nota',
        contenido: `Los datos de ejemplo tienen tres productos con precio 50. Así se puede ver la diferencia entre deleteOne y deleteMany.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/reference/method/db.collection.deleteOne/',
    practica: 'db.productos.deleteOne({ precio: 50 })',
  },
  {
    n: 26,
    bloque: 'Eliminación',
    pregunta: '¿Con qué comando podemos eliminar todos los documentos de una colección?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con db.coleccion.deleteMany({}), pasando un filtro vacío. Para colecciones grandes, puede ser más eficiente usar drop() y recrear la colección (y sus índices).`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `db.productos.deleteMany( {} )`,
      },
      {
        tipo: 'nota',
        contenido: `La app pide confirmación antes de ejecutar deleteMany({}) porque el borrado es permanente.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/upcoming/reference/method/db.collection.deleteMany/',
    practica: 'db.productos.deleteMany({})',
  },
  {
    n: 27,
    bloque: 'Eliminación',
    pregunta: '¿Cómo elimino muchos documentos según una condición? (ej.: precio = 50) ¿Borra el primero o todos?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con db.coleccion.deleteMany({ precio: 50 }) se borran todos los documentos que cumplen la condición. El resultado incluye deletedCount con el número de documentos eliminados.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `db.productos.deleteMany( { precio: 50 } )   // borra TODOS los de precio 50`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/upcoming/reference/method/db.collection.deleteMany/',
    practica: 'db.productos.deleteMany({ precio: 50 })',
  },
  {
    n: 28,
    bloque: 'Eliminación',
    pregunta: '¿Con qué comando podemos eliminar una colección?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con db.coleccion.drop(), que elimina la colección completa junto con todos sus documentos e índices.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `db.productos.drop()`,
      },
      {
        tipo: 'nota',
        contenido: `La app pide confirmación y muestra cuántos documentos se van a perder.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/reference/method/db.collection.drop/',
    practica: 'db.productos.drop()',
  },
  {
    n: 29,
    bloque: 'Eliminación',
    pregunta: '¿Con qué comando podemos eliminar una base de datos?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con db.dropDatabase(), que elimina la base de datos activa. Primero hay que posicionarse en ella con use.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `use miBase
db.dropDatabase()`,
      },
      {
        tipo: 'nota',
        contenido: `Si borrás miTienda, podés restaurarla desde la página Datos con el botón "Recargar datos de ejemplo".`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/reference/method/db.dropDatabase/',
    practica: 'db.dropDatabase()',
  },
  {
    n: 30,
    bloque: 'Actualización',
    pregunta: '¿Con qué comando podemos modificar un documento en una colección?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con db.coleccion.updateOne(filtro, actualizacion), que modifica el primer documento que coincide con el filtro. Se utilizan operadores de actualización como $set.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `db.productos.updateOne( { nombre: "Teclado" }, { $set: { precio: 55 } } )`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/reference/method/db.collection.updateOne/',
    practica: 'db.productos.updateOne({ _id: 10 }, { $set: { precio: 55 } })',
  },
  {
    n: 31,
    bloque: 'Actualización',
    pregunta: '¿Con qué comando podemos agregar un campo a un documento en una colección?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con updateOne() (o updateMany()) usando el operador $set. Si el campo no existe, $set lo crea; si existe, actualiza su valor sin afectar los demás campos del documento.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `db.productos.updateOne( { nombre: "Teclado" }, { $set: { stock: 100 } } )`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/reference/operator/update/set/',
    practica: 'db.productos.updateOne({ _id: 10 }, { $set: { stock: 100 } })',
  },
  {
    n: 32,
    bloque: 'Actualización',
    pregunta: '¿Con qué comando podemos eliminar un campo de un documento en una colección?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con el operador $unset dentro de un updateOne() o updateMany(), que elimina el campo indicado del documento.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `db.productos.updateOne( { nombre: "Teclado" }, { $unset: { stock: "" } } )`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/reference/operator/update/unset/',
    practica: 'db.productos.updateOne({ _id: 10 }, { $unset: { stock: "" } })',
  },
  {
    n: 33,
    bloque: 'Actualización',
    pregunta: '¿Con qué comando podemos modificar múltiples documentos en una colección?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con db.coleccion.updateMany(filtro, actualizacion), que modifica todos los documentos que coinciden con el filtro. Con un filtro vacío {} se actualizan todos los documentos de la colección.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `db.productos.updateMany( { precio: 50 }, { $set: { precio: 45 } } )`,
      },
      {
        tipo: 'nota',
        contenido: `La app muestra cuántos documentos se van a modificar y pide confirmación antes de ejecutar updateMany.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/reference/method/db.collection.updateMany/',
    practica: 'db.productos.updateMany({ precio: 50 }, { $set: { precio: 45 } })',
  },
  {
    n: 34,
    bloque: 'Operadores lógicos',
    pregunta: '¿Cuáles son los operadores lógicos?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Los operadores lógicos principales son:`,
      },
      {
        tipo: 'tabla',
        columnas: ['Operador', 'Descripción'],
        filas: [
          ['$and', 'Une cláusulas con AND lógico; devuelve documentos que cumplen todas'],
          ['$or', 'Une cláusulas con OR lógico; devuelve documentos que cumplen al menos una'],
          ['$not', 'Invierte el efecto de un predicado de consulta'],
          ['$nor', 'Une cláusulas con NOR lógico; devuelve documentos que no cumplen ninguna'],
        ],
      },
      {
        tipo: 'nota',
        contenido: `$and, $or y $nor combinan condiciones a nivel de consulta. $not se aplica a una condición de campo, por ejemplo: { precio: { $not: { $gt: 50 } } }.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/manual/reference/mql/query-predicates/',
    practica: 'db.productos.find({ $or: [ { categoria: "Audio" }, { precio: { $lt: 30 } } ] })',
  },
  {
    n: 35,
    bloque: 'Datos y Atlas',
    pregunta: '¿Cómo creamos una colección a partir de un archivo .js de JavaScript?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con la función load("archivo.js") dentro de mongosh. El archivo contiene comandos JavaScript que se ejecutan en el contexto de la sesión. También se puede ejecutar directamente desde la línea de comandos con mongosh --file archivo.js.`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `// Archivo datos.js
db = db.getSiblingDB('miBase');
db.productos.insertMany( [
  { nombre: "Teclado", precio: 50 },
  { nombre: "Mouse", precio: 25 }
] );`,
      },
      {
        tipo: 'codigo',
        lenguaje: 'javascript',
        contenido: `load( "datos.js" )`,
      },
      {
        tipo: 'nota',
        contenido: `La página Datos muestra el datos.js completo de esta app y permite recargarlo con un botón.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/mongodb-shell/write-scripts/',
    practica: 'load("datos.js")',
  },
  {
    n: 36,
    bloque: 'Datos y Atlas',
    pregunta: '¿Cómo creamos un servidor remoto de base de datos de manera gratuita en MongoDB?',
    bloques: [
      {
        tipo: 'texto',
        contenido: `Con MongoDB Atlas, el servicio de base de datos en la nube de MongoDB. Los pasos esenciales son:`,
      },
      {
        tipo: 'tabla',
        columnas: ['Paso', 'Acción'],
        filas: [
          ['1', 'Crear una cuenta gratuita en cloud.mongodb.com'],
          ['2', 'Crear un cluster gratuito M0 (que no expira)'],
          ['3', 'Configurar un usuario de base de datos'],
          ['4', 'Agregar la IP de conexión a la lista de accesos permitidos'],
          ['5', 'Obtener la cadena de conexión mongodb+srv://... y conectarse'],
        ],
      },
      {
        tipo: 'codigo',
        lenguaje: 'texto',
        contenido: `mongodb+srv://USUARIO:PASSWORD@cluster0.xxxxx.mongodb.net/miTienda?retryWrites=true&w=majority`,
      },
      {
        tipo: 'nota',
        contenido: `La página Atlas tiene la guía completa con checklist y solución de problemas.`,
      },
    ],
    fuente: 'https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/',
    practica: null,
  },
];
