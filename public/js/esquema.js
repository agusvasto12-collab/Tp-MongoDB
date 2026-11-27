// Página de esquema: árbol de la base y detalle de cada colección.

import { api } from './api.js';
import { enviarAConsola, formatearMongosh, qs } from './dom.js';
import { copiar, toast } from './ui.js';

let colecciones = [];
let seleccionada = null;

function crearStat(id, valor) {
  const nodo = qs(id);
  if (nodo) nodo.textContent = valor;
}

function renderStats(esquema) {
  crearStat('#stat-base', esquema.db || '—');
  crearStat('#stat-colecciones', String(esquema.colecciones.length));

  const total = esquema.colecciones.reduce((suma, c) => suma + (c.documentos || 0), 0);
  crearStat('#stat-documentos', total.toLocaleString('es-AR'));

  const nombres = new Set();
  for (const coleccion of esquema.colecciones) {
    for (const campo of coleccion.campos || []) nombres.add(campo.nombre);
  }
  crearStat('#stat-campos', String(nombres.size));
}

function renderArbol(esquema) {
  const nombreBase = qs('#arbol-nombre-base');
  if (nombreBase) nombreBase.textContent = esquema.db || 'miTienda';

  const contenedor = qs('#arbol-colecciones');
  contenedor.innerHTML = '';

  if (esquema.colecciones.length === 0) {
    const p = document.createElement('p');
    p.className = 'texto-3';
    p.style.fontSize = '0.8rem';
    p.textContent = 'La base no tiene colecciones.';
    contenedor.appendChild(p);
    return;
  }

  for (const coleccion of esquema.colecciones) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = `arbol-coleccion ${coleccion.nombre === seleccionada ? 'activo' : ''}`;
    boton.dataset.nombre = coleccion.nombre;

    const icono = document.createElement('span');
    icono.textContent = '▤';
    icono.style.color = 'var(--texto-3)';

    const nombre = document.createElement('span');
    nombre.textContent = coleccion.nombre;

    const conteo = document.createElement('span');
    conteo.className = 'conteo';
    conteo.textContent = String(coleccion.documentos);

    boton.append(icono, nombre, conteo);
    boton.addEventListener('click', () => {
      seleccionada = coleccion.nombre;
      marcarActiva();
      renderDetalle(coleccion);
    });

    contenedor.appendChild(boton);
  }
}

function marcarActiva() {
  document.querySelectorAll('.arbol-coleccion').forEach((boton) => {
    boton.classList.toggle('activo', boton.dataset.nombre === seleccionada);
  });
}

function tablaCampos(campos) {
  const scroll = document.createElement('div');
  scroll.className = 'tabla-scroll campos-tabla';

  const tabla = document.createElement('table');
  tabla.className = 'tabla';

  const thead = document.createElement('thead');
  const fila = document.createElement('tr');
  for (const titulo of ['Campo', 'Tipos', 'Ejemplo']) {
    const th = document.createElement('th');
    th.textContent = titulo;
    fila.appendChild(th);
  }
  thead.appendChild(fila);

  const tbody = document.createElement('tbody');

  if (!campos || campos.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 3;
    td.textContent = 'Sin campos para inferir.';
    td.style.color = 'var(--texto-3)';
    tr.appendChild(td);
    tbody.appendChild(tr);
  }

  for (const campo of campos || []) {
    const tr = document.createElement('tr');

    const tdNombre = document.createElement('td');
    tdNombre.textContent = campo.nombre;

    const tdTipos = document.createElement('td');
    const tipos = document.createElement('div');
    tipos.className = 'fila';
    tipos.style.gap = '4px';
    for (const tipo of campo.tipos || []) {
      const badge = document.createElement('span');
      badge.className = 'badge badge-azul';
      badge.style.fontSize = '0.65rem';
      badge.textContent = tipo;
      tipos.appendChild(badge);
    }
    tdTipos.appendChild(tipos);

    const tdEjemplo = document.createElement('td');
    const texto = formatearMongosh(campo.ejemplo).replaceAll('\n', ' ');
    tdEjemplo.textContent = texto.length > 64 ? `${texto.slice(0, 64)}…` : texto;

    tr.append(tdNombre, tdTipos, tdEjemplo);
    tbody.appendChild(tr);
  }

  tabla.append(thead, tbody);
  scroll.appendChild(tabla);
  return scroll;
}

function renderDetalle(coleccion) {
  const detalle = qs('#detalle');
  detalle.innerHTML = '';

  const cabecera = document.createElement('div');
  cabecera.className = 'detalle-cabecera';

  const info = document.createElement('div');
  const h2 = document.createElement('h2');
  h2.textContent = coleccion.nombre;
  const p = document.createElement('p');
  p.textContent = `${coleccion.documentos} documento(s) · ${(coleccion.campos || []).length} campo(s) detectado(s)`;
  info.append(h2, p);

  const acciones = document.createElement('div');
  acciones.className = 'grupo-botones';

  const abrir = document.createElement('button');
  abrir.type = 'button';
  abrir.className = 'btn btn-chico btn-primario';
  abrir.textContent = 'Abrir en la consola';
  abrir.addEventListener('click', () => {
    enviarAConsola(`db.${coleccion.nombre}.find().limit(5)`);
  });

  const copiarJson = document.createElement('button');
  copiarJson.type = 'button';
  copiarJson.className = 'btn btn-chico';
  copiarJson.textContent = 'Copiar ejemplo JSON';
  copiarJson.disabled = !coleccion.ejemplo;
  copiarJson.addEventListener('click', () => {
    if (coleccion.ejemplo) copiar(JSON.stringify(coleccion.ejemplo, null, 2));
  });

  acciones.append(abrir, copiarJson);
  cabecera.append(info, acciones);

  const grilla = document.createElement('div');
  grilla.className = 'grilla-2';

  const cajaCampos = document.createElement('div');
  const tituloCampos = document.createElement('h3');
  tituloCampos.textContent = 'Campos detectados';
  const notaCampos = document.createElement('p');
  notaCampos.className = 'texto-3';
  notaCampos.style.fontSize = '0.76rem';
  notaCampos.textContent = 'Inferidos de una muestra de hasta 5 documentos.';
  cajaCampos.append(tituloCampos, tablaCampos(coleccion.campos), notaCampos);

  const cajaEjemplo = document.createElement('div');
  const tituloEjemplo = document.createElement('h3');
  tituloEjemplo.textContent = 'Documento de ejemplo';

  if (coleccion.ejemplo) {
    const pre = document.createElement('div');
    pre.className = 'ejemplo-doc';
    pre.textContent = formatearMongosh(coleccion.ejemplo);
    cajaEjemplo.append(tituloEjemplo, pre);
  } else {
    const vacio = document.createElement('div');
    vacio.className = 'estado-vacio';
    const icono = document.createElement('div');
    icono.className = 'estado-vacio-icono';
    icono.textContent = '◇';
    const texto = document.createElement('p');
    texto.textContent = 'La colección no tiene documentos.';
    vacio.append(icono, texto);
    cajaEjemplo.append(tituloEjemplo, vacio);
  }

  if (coleccion.bsonBytes) {
    const bson = document.createElement('div');
    bson.className = 'bson-caja';

    const titulo = document.createElement('h4');
    titulo.textContent = `BSON del ejemplo · ${coleccion.bsonBytes} bytes`;

    const hex = document.createElement('div');
    hex.className = 'bson-hex';
    const bytes = (coleccion.bsonHex || '').match(/.{1,2}/g) || [];
    hex.textContent = bytes.join(' ');
    if (coleccion.bsonBytes > 256) {
      hex.textContent += ' …';
    }

    bson.append(titulo, hex);
    cajaEjemplo.appendChild(bson);
  }

  grilla.append(cajaCampos, cajaEjemplo);
  detalle.append(cabecera, grilla);

  const nota = document.createElement('div');
  nota.className = 'aviso';
  const notaTexto = document.createElement('p');
  notaTexto.textContent =
    'MongoDB no impone un esquema rígido: dos documentos de la misma colección pueden tener campos distintos. Los tipos que ves son los que realmente aparecen en los datos.';
  nota.appendChild(notaTexto);
  detalle.appendChild(nota);
}

function render(esquema) {
  renderStats(esquema);
  renderArbol(esquema);

  if (esquema.colecciones.length === 0) {
    const detalle = qs('#detalle');
    detalle.innerHTML = '';
    const vacio = document.createElement('div');
    vacio.className = 'estado-vacio';
    const icono = document.createElement('div');
    icono.className = 'estado-vacio-icono';
    icono.textContent = '◇';
    const p = document.createElement('p');
    p.textContent = 'No hay colecciones en la base.';
    const small = document.createElement('small');
    small.textContent = 'Cargá los datos de ejemplo desde la página Datos.';
    vacio.append(icono, p, small);
    detalle.appendChild(vacio);
    return;
  }

  const nombres = esquema.colecciones.map((c) => c.nombre);
  if (!seleccionada || !nombres.includes(seleccionada)) {
    seleccionada = nombres.includes('productos') ? 'productos' : nombres[0];
  }

  marcarActiva();
  renderDetalle(esquema.colecciones.find((c) => c.nombre === seleccionada));
}

async function cargar(mostrarCarga = true) {
  const boton = qs('#btn-actualizar');
  const detalle = qs('#detalle');

  if (mostrarCarga) {
    boton.disabled = true;
    boton.textContent = 'Actualizando…';
  }

  try {
    const esquema = await api.esquema();
    colecciones = esquema.colecciones || [];
    render(esquema);
    if (mostrarCarga) toast('Esquema actualizado', 'ok');
  } catch (error) {
    detalle.innerHTML = '';
    const aviso = document.createElement('div');
    aviso.className = 'aviso aviso-error';
    const p = document.createElement('p');
    p.textContent = error.message || 'No se pudo leer el esquema.';
    const small = document.createElement('small');
    small.textContent = 'Revisá que MongoDB esté corriendo y recargá la página.';
    aviso.append(p, small);
    detalle.appendChild(aviso);
    toast('No se pudo cargar el esquema', 'error');
  } finally {
    boton.disabled = false;
    boton.textContent = 'Actualizar';
  }
}

qs('#btn-actualizar')?.addEventListener('click', () => cargar(true));
cargar(false);
