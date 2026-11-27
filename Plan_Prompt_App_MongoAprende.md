# Plan + Prompt — Mini Web Educativa de MongoDB ("MongoAprende")

## 1. Concepto general
Aplicación web educativa tipo "tutorial interactivo + playground". A la izquierda: el contenido
teórico del TP (las 36 preguntas con respuestas y links). A la derecha (o abajo): una consola
interactiva que ejecuta los comandos reales de MongoDB contra una base de datos de ejemplo
de ventas (local con MongoDB Community o remota gratis con Atlas, pregunta 36 del TP).

## 2. Stack tecnológico (simple y gratis)
- Backend: Node.js + Express
- Driver: mongodb (oficial) o Mongoose
- Frontend: HTML + CSS + JavaScript puro (sin frameworks, para que sea sencillo de entender)
- BD: MongoDB local o Atlas M0 (gratis)
- Opcional: pruebas con datos semilla cargados desde un archivo .js (pregunta 35: load())

## 3. Módulos / Pantallas de la app

### Módulo A — Guía teórica (cubre preguntas 1 a 7, 16, 18-19, 34, 36)
- Acordeón con las 36 preguntas del TP, cada una con:
  - Respuesta resumida
  - Cita/extracción textual del link oficial
  - Link de referencia (mongodb.com/docs...)
- Vista jerárquica gráfica: Base de datos → Colecciones → Documentos (pregunta 4):
  dibujo tipo árbol con ejemplo de la BD de ventas.

### Módulo B — Consola MongoShell interactiva (cubre preguntas 8 a 15, 17, 20-27, 30-33)
Una terminal emulada en el navegador donde el usuario "tipea" o elige comandos y el backend
los ejecuta de verdad. Comandos soportados:
- use miTienda (8, 9) · db (10) · db.createCollection("productos") (11)
- insertOne (12) · informe { acknowledged, insertedId } (13) · insertMany (14)
- find() (15) · find({ precio: { $eq: 50 } }) (17) · error E11000 al duplicar _id (20)
- show dbs (21) · show collections (22) · help (23)
- deleteOne (24, 25: borra solo el primero) · deleteMany({}) (26) · deleteMany(filtro) (27: borra todos)
- updateOne con $set (30, 31) · $unset (32) · updateMany (33)

### Módulo C — Constructor visual de consultas (cubre 16, 17, 34)
- Formulario: elegir colección → elegir operador relacional ($eq, $gt, $gte, $lt, $lte, $ne, $in, $nin)
- Combinar con operadores lógicos ($and, $or, $not, $nor) y ver el filtro JSON + los resultados.
- La app muestra el comando mongosh equivalente y lo ejecuta (aprendizaje bidireccional).

### Módulo D — Base de datos de ejemplo: tienda/ventas (demuestra por qué es bueno MongoDB)
Colecciones:
- productos: { _id, nombre, precio, categoria, stock }            ← filtros, operadores
- clientes:  { _id, nombre, email, ciudad }                        ← consultas simples
- pedidos:   { _id, clienteId, items: [...embebidos...], total, fecha } ← documentos embebidos
  (esto muestra la ventaja de MongoDB vs SQL Server: preguntas 6 y 7 del TP)

### Módulo E — Datos semilla y carga por archivo (cubre 35)
- Botón "Cargar datos de ejemplo" que ejecuta load("datos.js") / mongosh --file
- El archivo datos.js se muestra en pantalla para que se vea la técnica del TP.

### Módulo F — Modo examen / autoevaluación (refuerza todo el TP)
- Quiz interactivo con preguntas tipo opción múltiple generadas desde las 36 respuestas,
  con retroalimentación y puntaje.

## 4. Cobertura de las 36 preguntas (tabla de verificación)
| Preguntas | Funcionalidad en la app |
|---|---|
| 1–5, 18–19 | Guía teórica + esquema gráfico + ejemplo BSON visible |
| 6–7 | Comparación visual MongoDB vs SQL Server (tabla=collección, fila=documento) |
| 8–15, 17, 21–23 | Consola interactiva (use, db, insertOne/Many, find, show dbs/collections, help) |
| 16, 34 | Constructor de filtros con operadores comparación y lógicos |
| 20 | Botón "Probar duplicar _id" que muestra el error E11000 real |
| 24–27, 30–33 | CRUD de eliminación y actualización ($set, $unset) en consola |
| 28–29 | drop() y dropDatabase() con confirmación y advertencia de permanencia |
| 35 | Carga desde archivo .js visible en la app |
| 36 | Sección "Desplegar gratis en Atlas" con pasos y capturas del flujo M0 |

## 5. Estructura de archivos propuesta
```
mongo-aprende/
├── server.js                 # Express + rutas API que ejecutan mongodb driver
├── db.js                     # Conexión (local o Atlas, cadena mongodb+srv://)
├── datos.js                  # Semillas (productos, clientes, pedidos) — visible en la app
├── /public
│   ├── index.html            # Acordeón de 36 preguntas + enlace a consola
│   ├── teoria.html           # Guía + esquema DB→Colecciones→Documentos + vs SQL Server
│   ├── consola.html          # Terminal emulada (consola interactiva)
│   ├── consultas.html        # Constructor visual de filtros (operadores)
│   ├── quiz.html             # Modo examen
│   ├── css/estilos.css
│   └── js/ (consola.js, consultas.js, quiz.js, datos.js)
└── package.json
```

## 6. Roadmap paso a paso
1. Instalar Node.js y MongoDB local (o crear Atlas M0 gratuito).
2. Crear la BD "miTienda" y cargar datos.js (load()).
3. Armar server.js con endpoints: /api/ejecutar (recibe comando JSON seguro y lo corre),
   /api/colecciones, /api/preguntas (sirve las 36 preguntas/respuestas/links).
4. Construir teoria.html con el acordeón de las 36 preguntas (contenido del TP).
5. Construir consola.html: input → endpoint /api/ejecutar → muestra resultado JSON
   (incluido el E11000 cuando corresponde).
6. Construir consultas.html con selectores de operadores.
7. Construir quiz.html.
8. Pulir estilos, probar flujo completo y preparar demo en vivo para la entrega.

====================================================================================
PROMPT LISTO PARA COPIAR Y USAR CON UN ASISTENTE DE CÓDIGO
====================================================================================

Necesito que me construyas una mini aplicación web educativa llamada "MongoAprende" que enseñe
MongoDB a partir de 36 preguntas de un trabajo práctico. Debe combinar TUTORIAL + PLAYGROUND:
la app muestra las preguntas/respuestas/links y además permite ejecutar los comandos reales
contra una base de datos de ejemplo de ventas.

STACK: Node.js + Express + driver oficial mongodb + frontend HTML/CSS/JS puro (sin frameworks).
Base de datos MongoDB local o Atlas M0 gratuito (cadena mongodb+srv://).

BASE DE DATOS DE EJEMPLO "miTienda" con estas colecciones y datos semilla (archivo datos.js
que se cargue con load() y también con un botón en la app):
- productos: { nombre, precio, categoria, stock } (12 productos con precios variados: 25, 50,
  80, 120, etc., para poder practicar filtros de precio = 50)
- clientes: { nombre, email, ciudad } (6 clientes)
- pedidos: { clienteId, items: [{ producto, cantidad, precio }], total, fecha }
  (pedidos con arrays embebidos para demostrar la ventaja de MongoDB sobre SQL Server)

REQUISITOS FUNCIONALES (mapear cada pregunta del TP a una función visible):
1. Página "Teoría": acordeón con 36 preguntas sobre MongoDB (qué es MongoDB, elementos
   esenciales DB/colección/documento, formato BSON, análogos en SQL Server: documento=fila,
   colección=tabla, clave primaria _id, operadores relacionales $eq/$gt/$gte/$lt/$lte/$ne/$in/$nin,
   operadores lógicos $and/$or/$not/$nor, crear servidor remoto gratis en Atlas). Cada pregunta
   con respuesta y link oficial mongodb.com/docs.
2. Esquema gráfico dibujado en pantalla: Base de datos miTienda → colecciones → documentos
   (árbol con los datos de ejemplo reales).
3. Consola interactiva tipo mongosh en el navegador que EJECUTE DE VERDAD en la base de datos:
   use, db, createCollection, insertOne (mostrar informe { acknowledged, insertedId }),
   insertMany, find(), find con filtros, deleteOne (borra solo el primero que coincide),
   deleteMany({}) borra todo, deleteMany(filtro) borra todos los que coinciden, updateOne con
   $set, $unset, updateMany, drop(), dropDatabase(), show dbs, show collections, help.
   Mostrar siempre el comando equivalente en mongosh junto al resultado.
4. Botón especial "Probar duplicar _id": inserta un documento con _id manual duplicado y
   muestra el error real E11000 / code 11000 explicado.
5. Constructor visual de consultas: selects para elegir colección, campo, operador relacional
   y operador lógico; genera el filtro JSON, muestra el comando find() equivalente y ejecuta
   la consulta mostrando resultados en tabla/cards.
6. Sección "Datos semilla": mostrar el contenido del archivo datos.js y un botón
   "Recargar datos de ejemplo" que lo ejecute (load/drop + insertMany).
7. Sección "Atlas gratis": pasos numerados con el flujo de crear cluster M0 gratuito
   (crear cuenta → Build a Database → Free M0 → usuario DB → IP allowlist → connection string).
8. Quiz de autoevaluación: 15 preguntas de opción múltiple basadas en las 36 respuestas,
   con corrección inmediata y puntaje final.
9. Advertencias visuales antes de ejecutar operaciones destructivas (drop, deleteMany({}),
   dropDatabase) indicando que el borrado es permanente.
10. Diseño simple, limpio y responsive, con el contenido teórico siempre accesible
    (menú lateral o pestañas: Teoría / Esquema / Consola / Consultas / Quiz / Atlas).

ENTREGABLE: código completo y funcional, con README que explique: cómo instalar dependencias,
cómo levantar MongoDB (local o Atlas), cómo cargar datos.js, cómo iniciar el servidor y cómo
usar cada pantalla. Escribe código comentado en español, simple, ideal para estudiantes que
están aprendiendo MongoDB por primera vez.
