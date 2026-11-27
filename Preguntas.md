1. ¿Qué es MongoDB?
MongoDB es una base de datos NoSQL orientada a documentos. Almacena los registros como documentos BSON dentro de colecciones, y su modelo de datos flexible permite estructurar la información de forma similar a los objetos del código de la aplicación. Además, soporta transacciones ACID multi-documento, alta disponibilidad mediante réplicas y escalamiento horizontal mediante sharding.
Fuente: https://www.mongodb.com/docs/upcoming/ 
2. ¿Qué necesitamos para trabajar?
Se necesita el servidor MongoDB (Community Server o Atlas) y una interfaz de administración. Las opciones principales son mongosh (shell de línea de comandos basado en JavaScript/Node.js) y MongoDB Compass (interfaz gráfica). mongosh permite ejecutar comandos directamente contra un despliegue; Compass ofrece operaciones CRUD visuales y análisis de datos.
Fuente: https://www.mongodb.com/docs/v8.3/core/databases-and-collections/ 
3. ¿Cuáles son los elementos esenciales?
Los tres elementos esenciales son: base de datos (database), colección (collection) y documento (document). Una base de datos agrupa colecciones; una colección agrupa documentos; y el documento es la unidad básica de datos, compuesto por pares campo-valor.
Fuente: https://www.mongodb.com/docs/v8.3/core/databases-and-collections/ 
4. Gráficamente, ¿cómo se verían los elementos esenciales en un esquema?
La jerarquía es: Base de datos → Colecciones → Documentos (pares campo-valor). Cada documento puede contener subdocumentos y arrays anidados.
```
Base de datos: "tienda"
 └── Colección: "productos"
  	├── Documento: { _id: ObjectId("..."), nombre: "Teclado", precio: 50, stock: 100 }
  	├── Documento: { _id: ObjectId("..."), nombre: "Mouse", precio: 25, stock: 200 }
  	└── Documento: { _id: ObjectId("..."), nombre: "Monitor", precio: 150, especificaciones: { pulgadas: 24, panel: "IPS" } }
 
```
Fuente: https://www.mongodb.com/docs/manual/core/document/ 
 
 

5. ¿Qué formato utiliza para representar los datos en un documento?
Utiliza el formato BSON (Binary JSON), una representación binaria de JSON que soporta más tipos de datos que JSON estándar, incluyendo fechas, datos binarios y tipos numéricos específicos. El límite máximo de tamaño de un documento BSON es de 16 megabytes.
Fuente: https://www.mongodb.com/docs/manual/core/document/ 
6. Un documento, ¿qué representaría análogamente en Microsoft SQL Server?
Análogamente representaría una fila (row/registro) de una tabla. En MongoDB el documento es la unidad básica de datos; en SQL Server, la fila es la unidad de registro dentro de una tabla. La diferencia clave es que el documento MongoDB puede contener estructuras anidadas (subdocumentos y arrays) sin necesidad de tablas adicionales.
Fuente: https://www.mongodb.com/docs/upcoming/ 
7. Una colección, ¿qué representaría análogamente en Microsoft SQL Server?
Análogamente representaría una tabla. La diferencia principal es que la colección MongoDB no impone un esquema rígido predefinido: los documentos dentro de una misma colección pueden tener campos distintos.
Fuente: https://www.mongodb.com/docs/upcoming/ 
8. ¿Con qué comando creamos una base de datos?
Con el comando `use <nombreBase>`. MongoDB crea la base de datos de forma diferida: solo existe realmente cuando se inserta el primer documento en una colección dentro de ella.
```
 use miNuevaBase
db.miColeccion.insertOne( { x: 1 } )

 ```

Fuente: https://www.mongodb.com/docs/mongodb-shell/run-commands.md 
9. ¿Con qué comando activamos la base de datos con la que tenemos que trabajar?
Con el comando `use <database>`, que cambia el contexto de la sesión de mongosh a la base de datos indicada. Si la base no existe, el contexto cambia igualmente, pero la base no se persiste hasta que se inserten datos.
```
 use miBase
```
Fuente: https://www.mongodb.com/docs/v8.3/core/databases-and-collections/ 
 
 
10. ¿Con qué comando podemos saber qué base de datos se encuentra activa en ese momento?
Con el comando `db`, que devuelve el nombre de la base de datos actual. Por defecto, mongosh utiliza `test` si no se ha seleccionado otra.
```
 db
```
Fuente: https://www.mongodb.com/docs/mongodb-shell/run-commands.md 
11. ¿Con qué comando creamos una colección?
Explícitamente con `db.createCollection("nombre")`. Si no se crea explícitamente, MongoDB crea la colección automáticamente al insertar el primer documento o al crear un índice.
```
db.createCollection("productos")
```
Fuente: https://www.mongodb.com/docs/v8.3/core/databases-and-collections/ 
12. ¿Con qué comando insertamos un documento en una colección?
Con `db.coleccion.insertOne(documento)`.
```
db.productos.insertOne( { nombre: "Teclado", precio: 50 } )
```
Fuente: https://www.mongodb.com/docs/v8.3/core/databases-and-collections/ 

13. Cuando insertamos un documento, ¿qué informe obtenemos como resultado?
Se obtiene un documento de confirmación con `acknowledged: true` y `insertedId` (el `_id` generado o especificado). Si el documento no incluye `_id`, MongoDB genera un ObjectId único de 12 bytes.
```
 { acknowledged: true, insertedId: ObjectId("...") }
```
Fuente: https://www.mongodb.com/docs/manual/reference/method/db.collection.insertOne/ 
 
 
 
  
14. ¿Con qué comando insertamos múltiples documentos en una colección?
Con `db.coleccion.insertMany([doc1, doc2, ...])`, pasando un array de documentos. El resultado incluye `acknowledged: true` e `insertedIds` con los identificadores asignados.
```
db.productos.insertMany( [ { nombre: "Mouse", precio: 25 }, { nombre: "Monitor", precio: 150 } ] )
```
Fuente: https://www.mongodb.com/docs/manual/reference/method/db.collection.insertMany/ 
15. ¿Con qué comando mostramos todos los documentos almacenados en una colección?
Con db.coleccion.find() sin argumentos. Para mostrar un solo documento se usa findOne().

db.productos.find()

Fuente: https://www.mongodb.com/docs/v5.1/tutorial/query-documents/ 
16. ¿Cuáles son los operadores relacionales?
En MongoDB se denominan operadores de comparación: 
Operador
Descripción
`$eq`
Igual a un valor especificado
`$gt`
Mayor que
`$gte`
 Mayor o igual que
`$in` 
Coincide con cualquier valor de un array
`$lt`
Menor que
`$lte`
Menor o igual que
`$ne`
Distinto de
`$nin` 
No coincide con ningún valor de la lista


Fuente: https://www.mongodb.com/docs/manual/reference/mql/query-predicates/ 

17. ¿Cómo puedo mostrar documentos según una condición? (ej.: precio igual a 50)
Usando `find()` con un filtro de igualdad directa o con `$eq` explícito. Ambas formas son equivalentes.

 ```
db.productos.find( { precio: 50 } )
db.productos.find( { precio: { $eq: 50 } } )
```
Fuente: https://www.mongodb.com/docs/v5.1/tutorial/query-documents/ 
18. ¿Se requiere una clave principal? ¿Qué se crea en ese caso?
Sí. Todo documento requiere el campo `_id`, que actúa como clave primaria y debe ser único en la colección. Si no se especifica, MongoDB lo genera automáticamente como un ObjectId. El campo `_id` es inmutable una vez creado el documento.
Fuente: https://www.mongodb.com/docs/manual/core/document/ 

19. ¿Esa clave principal se puede cargar de manera manual? ¿O de manera automática?
Ambas formas son posibles. Si se omite `_id`, MongoDB genera un ObjectId automáticamente. Si se especifica manualmente, el valor puede ser de cualquier tipo BSON excepto arrays o expresiones regulares, y debe ser único.

 ```
db.productos.insertOne( { _id: 10, nombre: "Teclado" } )   // manual
db.productos.insertOne( { nombre: "Mouse" } )                 // automático (ObjectId)
```
Fuente: https://www.mongodb.com/docs/manual/core/document/ 
20. ¿Qué pasa si inserto un documento con un id manual y luego intento cargar otro con el mismo id?
La segunda inserción falla con un error de clave duplicada (E11000, código 11000). MongoDB no permite valores duplicados en _id porque es un índice único por definición.

MongoServerError: E11000 duplicate key error collection: miBase.productos index: _id_ dup key: { _id: 10 }

Fuente: https://www.mongodb.com/docs/manual/reference/method/db.collection.insertOne/ 
21. ¿Con qué comando podemos ver todas las bases de datos?
Con `show dbs` (o su alias `show databases`).

 ```
show dbs
```
Fuente: https://www.mongodb.com/docs/mongodb-shell/run-commands.md 
22. ¿Con qué comando podemos ver todas las colecciones de una base de datos?
Con el comando show collections, que lista todas las colecciones de la base de datos activa.

use miBase
show collections

Fuente: https://www.mongodb.com/docs/mongodb-shell/run-commands.md 
23. ¿Con qué comando podemos ver todos los comandos esenciales del Shell?
Con el comando help, que muestra los comandos esenciales disponibles en mongosh.

help

Fuente: https://www.mongodb.com/docs/mongodb-shell/reference/access-mdb-shell-help/ 
24. ¿Con qué comando podemos eliminar un documento de una colección?
Con db.coleccion.deleteOne(filtro), que elimina el primer documento que coincide con el filtro.

db.productos.deleteOne( { nombre: "Teclado" } )

Fuente: https://www.mongodb.com/docs/manual/reference/method/db.collection.deleteOne/ 
25. ¿Cómo elimino un documento según una condición? (ej.: precio = 50) ¿Borra el primero o todos?
Con `deleteOne({ precio: 50 })` se borra solo el primero que coincide, aunque existan múltiples documentos con ese valor. Para borrar todos los que cumplen la condición se usa `deleteMany()`.
 
```
db.productos.deleteOne( { precio: 50 } )   // borra solo el primero
```
Fuente: https://www.mongodb.com/docs/manual/reference/method/db.collection.deleteOne/ 
26. ¿Con qué comando podemos eliminar todos los documentos de una colección?
Con `db.coleccion.deleteMany({})`, pasando un filtro vacío. Para colecciones grandes, puede ser más eficiente usar `drop()` y recrear la colección (y sus índices).
```
db.productos.deleteMany( {} )
```
Fuente: https://www.mongodb.com/docs/upcoming/reference/method/db.collection.deleteMany/



27. ¿Cómo elimino muchos documentos según una condición? (ej.: precio = 50) ¿Borra el primero o todos?
Con `db.coleccion.deleteMany({ precio: 50 })` se borran todos los documentos que cumplen la condición. El resultado incluye `deletedCount` con el número de documentos eliminados.
```
db.productos.deleteMany( { precio: 50 } )   // borra TODOS los de precio 50
```
Fuente: https://www.mongodb.com/docs/upcoming/reference/method/db.collection.deleteMany/ 

28. ¿Con qué comando podemos eliminar una colección?
Con db.coleccion.drop(), que elimina la colección completa junto con todos sus documentos e índices.

db.productos.drop()

Fuente: https://www.mongodb.com/docs/manual/reference/method/db.collection.drop/ 

29. ¿Con qué comando podemos eliminar una base de datos?
Con db.dropDatabase(), que elimina la base de datos activa. Primero hay que posicionarse en ella con use.

use miBase
db.dropDatabase()

Fuente: https://www.mongodb.com/docs/manual/reference/method/db.dropDatabase/ 
30. ¿Con qué comando podemos modificar un documento en una colección?
Con db.coleccion.updateOne(filtro, actualizacion), que modifica el primer documento que coincide con el filtro. Se utilizan operadores de actualización como $set.

db.productos.updateOne( { nombre: "Teclado" }, { $set: { precio: 55 } } )

Fuente: https://www.mongodb.com/docs/manual/reference/method/db.collection.updateOne/ 
31. ¿Con qué comando podemos agregar un campo a un documento en una colección?
Con updateOne() (o updateMany()) usando el operador $set. Si el campo no existe, $set lo crea; si existe, actualiza su valor sin afectar los demás campos del documento.

db.productos.updateOne( { nombre: "Teclado" }, { $set: { stock: 100 } } )

Fuente: https://www.mongodb.com/docs/manual/reference/operator/update/set/ 


32. ¿Con qué comando podemos eliminar un campo de un documento en una colección?
Con el operador $unset dentro de un updateOne() o updateMany(), que elimina el campo indicado del documento.

db.productos.updateOne( { nombre: "Teclado" }, { $unset: { stock: "" } } )

Fuente: https://www.mongodb.com/docs/manual/reference/operator/update/unset/ 
33. ¿Con qué comando podemos modificar múltiples documentos en una colección?
Con db.coleccion.updateMany(filtro, actualizacion), que modifica todos los documentos que coinciden con el filtro. Con un filtro vacío {} se actualizan todos los documentos de la colección.

db.productos.updateMany( { precio: 50 }, { $set: { precio: 45 } } )

Fuente: https://www.mongodb.com/docs/manual/reference/method/db.collection.updateMany/ 
34. ¿Cuáles son los operadores lógicos?
Los operadores lógicos principales son:
Operador
Descripción
`$and`
Une cláusulas con AND lógico; devuelve documentos que cumplen todas
 `$or`
Une cláusulas con OR lógico; devuelve documentos que cumplen al menos una
`$not`
Invierte el efecto de un predicado de consulta
`$nor`
Une cláusulas con NOR lógico; devuelve documentos que no cumplen ninguna 


Fuente: https://www.mongodb.com/docs/manual/reference/mql/query-predicates/ 

35. ¿Cómo creamos una colección a partir de un archivo .js de JavaScript?
Con la función `load("archivo.js")` dentro de mongosh. El archivo contiene comandos JavaScript que se ejecutan en el contexto de la sesión. También se puede ejecutar directamente desde la línea de comandos con `mongosh --file archivo.js`.

 Archivo `datos.js`:
```javascript
db = db.getSiblingDB('miBase');
db.productos.insertMany( [
  { nombre: "Teclado", precio: 50 },
  { nombre: "Mouse", precio: 25 }
] );
```
En mongosh:
```
load( "datos.js" )
```
Fuente: https://www.mongodb.com/docs/mongodb-shell/write-scripts/ 
36. ¿Cómo creamos un servidor remoto de base de datos de manera gratuita en MongoDB?
Con MongoDB Atlas, el servicio de base de datos en la nube de MongoDB. Los pasos esenciales son: (1) crear una cuenta gratuita en cloud.mongodb.com; (2) crear un cluster gratuito M0 (que no expira); (3) configurar un usuario de base de datos; (4) agregar la IP de conexión a la lista de accesos permitidos; (5) obtener la cadena de conexión `mongodb+srv://...` y conectarse con mongosh, Compass o un driver.
Fuente: https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/
