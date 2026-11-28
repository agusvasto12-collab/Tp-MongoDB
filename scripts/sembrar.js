'use strict';

// Carga (o recarga) los datos de ejemplo usando el driver oficial.
// No necesita mongosh: solo Node.js y MongoDB corriendo.
//
// Uso: npm run seed

let config;
let dbModulo;
let semillas;

try {
  require('dotenv').config({ quiet: true });
  config = require('../src/config');
  dbModulo = require('../src/db');
  semillas = require('../src/semillas');
} catch (error) {
  if (error.code === 'MODULE_NOT_FOUND') {
    console.error('');
    console.error('  Faltan dependencias. Ejecutá primero:  npm run setup');
    console.error('');
    process.exit(1);
  }
  throw error;
}

(async () => {
  try {
    const resultado = await semillas.recargarSemillas();
    console.log(
      `Datos cargados en ${config.DB_PRINCIPAL} (${dbModulo.hostRedactado()}): ` +
        `${resultado.productos} productos, ${resultado.clientes} clientes, ${resultado.pedidos} pedidos.`
    );
    await dbModulo.cerrar();
    process.exit(0);
  } catch (error) {
    console.error('');
    console.error('  No se pudieron cargar los datos:', error.message);
    console.error(`  ${dbModulo.ayudaConexion(error)}`);
    console.error('');
    await dbModulo.cerrar();
    process.exit(1);
  }
})();
