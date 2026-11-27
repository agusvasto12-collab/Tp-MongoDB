'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { ObjectId } = require('mongodb');

const {
  parsearLinea,
  parsearValor,
  validarNombreColeccion,
  validarNombreDb,
  ErrorComando,
} = require('../src/consola/parser');

test('reconoce comandos simples', () => {
  assert.deepEqual(parsearLinea('use miTienda'), {
    tipo: 'use',
    db: 'miTienda',
    texto: 'use miTienda',
  });
  assert.equal(parsearLinea('db').tipo, 'db');
  assert.equal(parsearLinea('show dbs').tipo, 'showDbs');
  assert.equal(parsearLinea('show databases').tipo, 'showDbs');
  assert.equal(parsearLinea('show collections').tipo, 'showCollections');
  assert.equal(parsearLinea('help').tipo, 'help');
  assert.equal(parsearLinea('load("datos.js")').tipo, 'load');
  assert.equal(parsearLinea('db.dropDatabase()').tipo, 'dropDatabase');
});

test('parsea db.coleccion.metodo con JSON5', () => {
  const ast = parsearLinea("db.productos.find({ precio: { $eq: 50 }, categoria: 'Audio' })");
  assert.equal(ast.tipo, 'operacion');
  assert.equal(ast.coleccion, 'productos');
  assert.equal(ast.metodo, 'find');
  assert.deepEqual(ast.args[0], { precio: { $eq: 50 }, categoria: 'Audio' });
});

test('parsea cadenas limit y sort', () => {
  const ast = parsearLinea('db.productos.find({}).limit(5).sort({ precio: 1 })');
  assert.equal(ast.cadena.length, 2);
  assert.deepEqual(ast.cadena[0], { metodo: 'limit', args: [5] });
  assert.deepEqual(ast.cadena[1], { metodo: 'sort', args: [{ precio: 1 }] });
});

test('parsea createCollection', () => {
  const ast = parsearLinea('db.createCollection("nuevaColeccion")');
  assert.equal(ast.tipo, 'createCollection');
  assert.equal(ast.coleccion, 'nuevaColeccion');
});

test('parsea ObjectId e ISODate', () => {
  const valor = parsearValor('{ _id: ObjectId("650000000000000000000101"), fecha: ISODate("2025-01-01T00:00:00Z") }');
  assert.ok(valor._id instanceof ObjectId);
  assert.equal(valor._id.toHexString(), '650000000000000000000101');
  assert.ok(valor.fecha instanceof Date);
  assert.equal(valor.fecha.toISOString(), '2025-01-01T00:00:00.000Z');
});

test('rechaza operadores peligrosos', () => {
  assert.throws(
    () => parsearLinea('db.productos.find({ $where: "this.precio > 0" })'),
    ErrorComando
  );
  assert.throws(
    () => parsearLinea('db.productos.find({ precio: { $function: {} } })'),
    ErrorComando
  );
});

test('rechaza JSON malformado', () => {
  assert.throws(() => parsearLinea('db.productos.find({ precio: 50 '), ErrorComando);
  assert.throws(() => parsearLinea('db.productos.find({ precio: }'), ErrorComando);
});

test('valida nombres de colección y base', () => {
  assert.doesNotThrow(() => validarNombreColeccion('productos'));
  assert.throws(() => validarNombreColeccion('123'), ErrorComando);
  assert.throws(() => validarNombreColeccion('con espacio'), ErrorComando);

  assert.doesNotThrow(() => validarNombreDb('miNuevaBase'));
  assert.throws(() => validarNombreDb('admin'), ErrorComando);
  assert.throws(() => validarNombreDb('local'), ErrorComando);
});

test('rechaza comandos no reconocidos', () => {
  assert.throws(() => parsearLinea('db.adminCommand({ listDatabases: 1 })'), ErrorComando);
  assert.throws(() => parsearLinea('console.log("hola")'), ErrorComando);
});
