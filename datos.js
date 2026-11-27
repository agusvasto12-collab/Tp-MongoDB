'use strict';

// Datos de ejemplo de MongoAprende.
//
// Este archivo funciona de dos maneras:
//   1. En mongosh:  load("datos.js")
//   2. En Node:     require("./datos.js")
//
// En mongosh detecta la variable global `db` y carga los datos en miTienda.
// En Node exporta los arrays para que el servidor los inserte.

(function () {
  const esMongosh = typeof db !== 'undefined' && typeof print === 'function';

  function crearDatos(ObjectId) {
    // Genera un ObjectId estable: 65000000000000000000 + 4 dígitos.
    const oid = (n) => new ObjectId('65000000000000000000' + String(n).padStart(4, '0'));
    const fecha = (iso) => new Date(iso);

    const productos = [
      { _id: 1, nombre: 'Monitor 24 pulgadas', precio: 150, categoria: 'Monitores', stock: 8 },
      { _id: 2, nombre: 'Monitor 27 pulgadas', precio: 220, categoria: 'Monitores', stock: 5 },
      { _id: 3, nombre: 'Mouse inalámbrico', precio: 25, categoria: 'Periféricos', stock: 40 },
      { _id: 4, nombre: 'Teclado mecánico', precio: 50, categoria: 'Periféricos', stock: 30 },
      { _id: 5, nombre: 'Teclado de membrana', precio: 50, categoria: 'Periféricos', stock: 25 },
      { _id: 6, nombre: 'Auriculares', precio: 80, categoria: 'Audio', stock: 18 },
      { _id: 7, nombre: 'Webcam', precio: 120, categoria: 'Periféricos', stock: 0 },
      { _id: 8, nombre: 'Parlante Bluetooth', precio: 80, categoria: 'Audio', stock: 15 },
      { _id: 9, nombre: 'Disco SSD 1 TB', precio: 120, categoria: 'Almacenamiento', stock: 20 },
      { _id: 10, nombre: 'Teclado', precio: 50, categoria: 'Periféricos', stock: 100 },
      { _id: 11, nombre: 'Hub USB', precio: 25, categoria: 'Accesorios', stock: 50 },
      { _id: 12, nombre: 'Soporte para notebook', precio: 45, categoria: 'Accesorios', stock: 10 },
    ];

    const clientes = [
      { _id: oid(101), nombre: 'Ana Pérez', email: 'ana@example.com', ciudad: 'Buenos Aires' },
      { _id: oid(102), nombre: 'Bruno Gómez', email: 'bruno@example.com', ciudad: 'Córdoba' },
      { _id: oid(103), nombre: 'Carla Díaz', email: 'carla@example.com', ciudad: 'Rosario' },
      { _id: oid(104), nombre: 'Diego Fernández', email: 'diego@example.com', ciudad: 'Mendoza' },
      { _id: oid(105), nombre: 'Elena Ruiz', email: 'elena@example.com', ciudad: 'La Plata' },
      { _id: oid(106), nombre: 'Facundo Sosa', email: 'facundo@example.com', ciudad: 'Salta' },
    ];

    const porId = new Map(productos.map((p) => [p._id, p]));

    // Arma un ítem embebido tomando nombre y precio del producto real.
    const item = (productoId, cantidad) => {
      const p = porId.get(productoId);
      return {
        productoId: p._id,
        nombre: p.nombre,
        cantidad,
        precio: p.precio,
      };
    };

    const pedido = (numero, clienteId, items, fechaIso) => ({
      _id: oid(numero),
      clienteId,
      items,
      total: items.reduce((suma, i) => suma + i.cantidad * i.precio, 0),
      fecha: fecha(fechaIso),
    });

    const pedidos = [
      pedido(201, oid(101), [item(1, 1), item(4, 2)], '2025-03-15T10:00:00Z'),
      pedido(202, oid(102), [item(3, 1), item(11, 1)], '2025-03-18T15:30:00Z'),
      pedido(203, oid(103), [item(6, 1), item(8, 1)], '2025-04-02T09:15:00Z'),
      pedido(204, oid(101), [item(9, 1), item(12, 1)], '2025-04-10T18:45:00Z'),
      pedido(205, oid(104), [item(2, 1), item(10, 1)], '2025-04-22T12:00:00Z'),
      pedido(206, oid(105), [item(5, 1), item(7, 1)], '2025-05-05T20:10:00Z'),
    ];

    return { productos, clientes, pedidos };
  }

  if (esMongosh) {
    // Modo mongosh: `db` ya existe y apunta a la base de la sesión.
    // Usamos getSiblingDB para asegurar el nombre miTienda.
    const datos = crearDatos(ObjectId);
    const tienda = db.getSiblingDB('miTienda');

    tienda.productos.drop();
    tienda.clientes.drop();
    tienda.pedidos.drop();

    tienda.productos.insertMany(datos.productos);
    tienda.clientes.insertMany(datos.clientes);
    tienda.pedidos.insertMany(datos.pedidos);

    print('Datos cargados en miTienda: 12 productos, 6 clientes, 6 pedidos.');
  } else if (typeof module !== 'undefined' && module.exports) {
    // Modo Node: exportamos los arrays para src/semillas.js.
    module.exports = crearDatos(require('mongodb').ObjectId);
  }
})();
