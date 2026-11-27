'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { ObjectId } = require('mongodb');

const { construirFiltro } = require('../src/consultas');

const campos = {
  precio: { nombre: 'precio', tipos: ['number'] },
  stock: { nombre: 'stock', tipos: ['number'] },
  categoria: { nombre: 'categoria', tipos: ['string'] },
  _id: { nombre: '_id', tipos: ['number'] },
  clienteId: { nombre: 'clienteId', tipos: ['objectId'] },
  fecha: { nombre: 'fecha', tipos: ['date'] },
  items: { nombre: 'items', tipos: ['array'] },
};

test('sin condiciones devuelve un filtro vacío', () => {
  assert.deepEqual(construirFiltro([], '$and', campos), {});
});

test('una condición usa $eq por defecto', () => {
  const filtro = construirFiltro(
    [{ campo: 'precio', operador: '$eq', valor: '50' }],
    '$and',
    campos
  );
  assert.deepEqual(filtro, { precio: { $eq: 50 } });
});

test('combina con $and y $or', () => {
  const condiciones = [
    { campo: 'precio', operador: '$gte', valor: 50 },
    { campo: 'stock', operador: '$gt', valor: 0 },
  ];

  assert.deepEqual(construirFiltro(condiciones, '$and', campos), {
    $and: [{ precio: { $gte: 50 } }, { stock: { $gt: 0 } }],
  });

  assert.deepEqual(construirFiltro(condiciones, '$or', campos), {
    $or: [{ precio: { $gte: 50 } }, { stock: { $gt: 0 } }],
  });
});

test('$nor envuelve aunque haya una sola condición', () => {
  const filtro = construirFiltro(
    [{ campo: 'categoria', operador: '$eq', valor: 'Audio' }],
    '$nor',
    campos
  );
  assert.deepEqual(filtro, { $nor: [{ categoria: { $eq: 'Audio' } }] });
});

test('$not niega una condición de campo', () => {
  const filtro = construirFiltro(
    [{ campo: 'precio', operador: '$gt', valor: 50, negar: true }],
    '$and',
    campos
  );
  assert.deepEqual(filtro, { precio: { $not: { $gt: 50 } } });
});

test('$in y $nin convierten listas separadas por comas', () => {
  const filtro = construirFiltro(
    [{ campo: 'precio', operador: '$in', valor: '25, 50, 80' }],
    '$and',
    campos
  );
  assert.deepEqual(filtro, { precio: { $in: [25, 50, 80] } });
});

test('convierte ObjectId y fechas', () => {
  const filtro = construirFiltro(
    [
      { campo: 'clienteId', operador: '$eq', valor: '650000000000000000000101' },
      { campo: 'fecha', operador: '$gte', valor: '2025-03-01' },
    ],
    '$and',
    campos
  );

  assert.ok(filtro.$and[0].clienteId.$eq instanceof ObjectId);
  assert.ok(filtro.$and[1].fecha.$gte instanceof Date);
});

test('rechaza campos desconocidos y arrays', () => {
  assert.throws(
    () => construirFiltro([{ campo: 'inexistente', operador: '$eq', valor: 1 }], '$and', campos),
    /no existe/
  );
  assert.throws(
    () => construirFiltro([{ campo: 'items', operador: '$eq', valor: 1 }], '$and', campos),
    /tipo array/
  );
});

test('rechaza operadores inválidos', () => {
  assert.throws(
    () => construirFiltro([{ campo: 'precio', operador: '$where', valor: 1 }], '$and', campos),
    /no está soportado/
  );
});
