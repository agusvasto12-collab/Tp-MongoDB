Plan definitivo — MongoAprende
1. Decisiones cerradas
Tema	Decisión
Contenido teórico	Preguntas.md es la fuente de verdad: 36 preguntas, respuestas y links ya escritos
Consola	Entrada libre estilo mongosh + paleta de ejemplos por pregunta
Base de datos	MongoDB local 9.0 para la demo + guía Atlas M0 documentada
Stack	Express 5 + driver oficial mongodb + HTML/CSS/JS puro, sin frameworks
Backend	CommonJS, para que datos.js sirva tanto a Node como a load() de mongosh
Entorno actual	Node 26.13, MongoDB 9.0 y mongosh 2.14 instalados; mongod no está corriendo
2. Ajustes importantes respecto del plan anterior
2.1 use real por sesión (Q8 y Q9)
El TP pregunta explícitamente cómo crear una base con use miNuevaBase y cómo activar una base. Si la consola estuviera fija en miTienda, esas preguntas quedarían mal cubiertas.
Solución: la consola mantiene una base actual por sesión:
- El cliente genera un ID de sesión y lo manda en el header X-Sesion.
- El servidor guarda en memoria { dbActual } por sesión; arranca en miTienda.
- use miNuevaBase cambia la base actual. Si no existe, avisa que se creará al insertar el primer documento (Q8).
- El prompt de la consola pasa a mostrar miNuevaBase>.
- db, show collections, createCollection, find, insert, delete, update, drop y dropDatabase operan sobre la base actual.
- show dbs lista todas las bases; después del primer insert, aparece miNuevaBase.
- Esquema y Constructor de consultas quedan fijos en miTienda para no complicar la UI; la consola es el lugar donde se practica use.
- Nombres permitidos: ^[A-Za-z][A-Za-z0-9_]{0,30}$, prohibidos admin, local, config y system.*.
- Si se publica online, se restringe o se deshabilita la creación de bases; queda documentado.
Esto cubre Q8, Q9 y Q29 de forma fiel, sin perder seguridad.
2.2 _id numérico en productos (Q19 y Q20)
Para que el ejemplo de clave duplicada coincida exactamente con el TP:
- productos usa _id manuales numéricos: 1 a 12.
- clientes y pedidos usan ObjectId(...), para mostrar ambos casos.
- El botón “Probar duplicar _id” usa el producto _id: 10 y muestra el error real:
MongoServerError: E11000 duplicate key error collection: miTienda.productos
index: _id_ dup key: { _id: 10 }
- No modifica datos: el _id ya existe, así que la inserción se rechaza.
- Si el usuario borró el producto 10, se toma otro producto existente o se pide recargar los datos.
Esto también hace más fáciles los comandos del TP (deleteOne({ _id: 10 }), updateOne({ _id: 10 }, ...)).
2.3 Confirmaciones y advertencias
Operación	Comportamiento
deleteOne(filtro)	Ejecuta, pero avisa si el filtro coincide con varios: “borrará solo el primero”
updateOne(filtro, ...)	Ejecuta, pero avisa si coincide con varios
deleteMany({})	Pide confirmación explícita y muestra cuántos documentos se borrarán
deleteMany(filtro)	Muestra la cantidad de coincidencias y pide confirmación
updateMany({})	Pide confirmación y muestra cuántos documentos se modificarán
updateMany(filtro, ...)	Muestra la cantidad y pide confirmación
drop()	Pide confirmación y muestra el conteo de la colección
dropDatabase()	Pide confirmación; si es miTienda, exige escribir el nombre de la base
load("datos.js") / recarga	Pide confirmación y avisa que se recrean productos, clientes y pedidos
El servidor calcula el impacto antes de ejecutar y devuelve { requiereConfirmacion: true, impacto }; la UI muestra el modal y reintenta con confirmar: true.
2.4 Contenido desde Preguntas.md
No hay que redactar las 36: se curan desde el archivo.
- preguntas.json tendrá 36 entradas con: número, bloque, pregunta, respuesta, tabla si corresponde, código si corresponde, fuente y comando de práctica.
- Se preservan las respuestas y links del TP; se normaliza el formato de las tablas de Q16/Q34 y los bloques de código de Q15/Q22/Q23.
- Se agrega un callout “En esta app” cuando el TP usa nombres como miBase, tienda o miNuevaBase, explicando que la demo usa miTienda y que la consola permite cambiar de base.
- Q4 muestra el árbol exacto del TP (tienda → productos → documentos) y, al lado, el árbol vivo de miTienda.
- Se verifican los 36 links; los que apuntan a versiones upcoming, v8.3 o v5.1 se mantienen como fuente del TP y, si hace falta, se agrega el equivalente actual.
- Se puede sumar un script npm run links que chequee las URLs y reporte cuáles fallan.
2.5 datos.js y Q35
- Se muestra primero el snippet mínimo del TP:
db = db.getSiblingDB('miBase');
db.productos.insertMany([
  { nombre: "Teclado", precio: 50 },
  { nombre: "Mouse", precio: 25 }
]);
- Debajo, el datos.js completo que usa la app, con las 3 colecciones y comentarios en español.
- El mismo archivo funciona:
- con load("datos.js") en mongosh,
- con mongosh --file datos.js,
- con el botón “Recargar datos” de la app (vía require()).
- La recarga elimina solo productos, clientes y pedidos; no toca colecciones creadas por el usuario.
2.6 Quiz y enlaces
- 15 preguntas derivadas de las 36 respuestas, con 4 opciones, explicación y link a la pregunta teórica (index.html#p20).
- Corrección inmediata, puntaje final, revisión de errores y opción de reintentar.
- Cada pregunta del quiz apunta al bloque teórico correspondiente.
3. Arquitectura final (resumen)
Navegador (HTML/CSS/JS puro)
   │  fetch /api/*
   ▼
Express 5
   ├─ /api/preguntas, /api/quiz, /api/consola/ejemplos   → contenido JSON
   ├─ /api/estado                                         → conexión
   ├─ /api/consola                                        → parser + ejecutor
   ├─ /api/demo/duplicar-id                               → E11000 real
   ├─ /api/esquema                                        → árbol vivo + BSON
   ├─ /api/consultas/meta, /api/consultas/ejecutar        → constructor
   └─ /api/semillas/archivo, /api/semillas/recargar       → datos.js
   │
   ▼
Driver oficial mongodb 7.9.1
   │
   ▼
MongoDB local 9.0 (dbpath ./data)  ó  Atlas M0 (mongodb+srv://)
Consola — gramática final:
use, db, show dbs, show collections, help, createCollection, insertOne, insertMany, find, findOne, countDocuments, deleteOne, deleteMany, updateOne, updateMany, drop, dropDatabase, load("datos.js").
Parseo seguro: json5 para claves sin comillas/comillas simples; soporte de ObjectId("...") e ISODate("..."); rechazo de $where, $function, $accumulator, __proto__, constructor; lista blanca de métodos; límite de 50 documentos y 5 segundos.
Endpoints nuevos respecto del plan anterior:
- GET /api/consola/sesion → devuelve la base actual de la sesión.
- X-Sesion en todas las llamadas de consola.
4. Datos de ejemplo (12 / 6 / 6)
productos (12) — _id numérico 1..12, precios 25, 50, 80, 120, 150, etc. Al menos tres productos con precio 50 para que deleteOne vs deleteMany sea evidente.
clientes (6) — _id ObjectId, nombre, email, ciudad.
pedidos (6) — _id ObjectId, clienteId ObjectId, items embebidos (productoId, nombre, cantidad, precio), total, fecha.
Demos garantizadas:
- find({ precio: { $eq: 50 } }) → 3 documentos.
- deleteOne({ precio: 50 }) → borra 1 de 3.
- deleteMany({ precio: 50 }) → borra los 3.
- updateOne({ _id: 10 }, { $set: { precio: 55 } }) → modifica el Teclado.
- updateOne({ _id: 10 }, { $unset: { stock: "" } }) → elimina el campo.
- Duplicar _id: 10 → E11000 exacto.
- load("datos.js") → restaura 12/6/6.
5. Cobertura de las 36 preguntas
Preguntas	Dónde se cubre
1–5	Teoría + Esquema: qué es MongoDB, elementos, árbol DB→colecciones→documentos, BSON y límite de 16 MB
6–7	Esquema: tabla comparativa documento=fila, colección=tabla, ejemplo de pedidos embebidos vs JOIN
8–9	Consola: use miNuevaBase + insert → la base aparece en show dbs; use miTienda
10–11	Consola: db, createCollection (incluye error 48 si ya existe)
12–14	Consola: insertOne, informe { acknowledged, insertedId }, insertMany
15–17	Consola + Constructor: find(), find({precio:{$eq:50}}), operadores
18–20	Teoría + Consola: _id manual/automático, ObjectId, botón E11000 con _id: 10
21–23	Consola: show dbs, show collections, help
24–27	Consola: deleteOne vs deleteMany, conteos y confirmaciones
28–29	Consola: drop(), dropDatabase() con advertencias
30–33	Consola: $set, $unset, updateMany, matchedCount/modifiedCount
34	Constructor: $and, $or, $not, $nor
35	Datos: datos.js visible, load(), mongosh --file, botón de recarga
36	Atlas: pasos M0, checklist, connection string y estado de conexión
6. Fases de implementación
Fase	Entregable	Criterio para avanzar
0. Decisiones	✅ Cerrada	36 preguntas, consola libre, local + Atlas
1. Fundaciones	package.json, .env, db.js, server.js, rutas.js, npm run db, layout/nav/CSS, datos.js, semillas	npm start, /api/estado, datos 12/6/6
2. Consola	Parser, ejecutor, sesión use, formateo EJSON, UI, paleta de ejemplos, botón E11000, tests	Todos los comandos del TP funcionando
3. Teoría + Esquema	preguntas.json desde Preguntas.md, acordeón, búsqueda, deep links, árbol vivo, BSON, comparación SQL	MVP demostrable
4. Constructor	Meta de campos, filas de condiciones, lógica, ejecución, resultados, “abrir en consola”	$and/$or/$nor/$not/$in/$nin
5. Datos + Quiz + Atlas	Visor de datos.js, recarga, quiz de 15, guía Atlas, estado	Las 7 páginas completas
6. Pulido + QA	Responsive, accesibilidad, estados de error, npm test, npm run smoke, README, guion de demo	Checklist de aceptación
7. Criterios de aceptación actualizados
- npm run db levanta MongoDB local y npm start sirve la app en http://127.0.0.1:3000.
- use miNuevaBase + db.miColeccion.insertOne({x:1}) crea la base y aparece en show dbs; use miTienda vuelve a la demo.
- Duplicar _id: 10 devuelve E11000 con dup key: { _id: 10 } y explicación, sin modificar datos.
- deleteOne({precio:50}) borra 1 de 3; deleteMany({precio:50}) borra los 3; deleteMany({}) pide confirmación.
- updateOne con $set y $unset muestra matchedCount/modifiedCount y el documento actualizado.
- Las 36 preguntas se renderizan desde preguntas.json, con tablas y código bien formateados, y sus links verificados.
- El esquema se arma desde la base real y muestra _id numérico en productos y ObjectId en clientes/pedidos.
- El constructor genera y ejecuta filtros con operadores relacionales y lógicos.
- El quiz tiene 15 preguntas, feedback inmediato, puntaje y links a la teoría.
- Atlas M0 está documentado con pasos, checklist, connection string y troubleshooting.
- npm test y npm run smoke pasan; README y guion de demo completos.
8. Próximo paso
No modifiqué ningún archivo: esto es solo el plan. Cuando pases a modo Build/Agent, arranco por la Fase 1 (fundaciones) y sigo el orden acordado. Si preferís empezar volcando primero las 36 preguntas de Preguntas.md a preguntas.json, decímelo y cambio el orden.