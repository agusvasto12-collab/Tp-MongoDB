// Utilidades de DOM compartidas por las páginas.

import { copiar } from './ui.js';

/** Escapa texto para insertarlo como HTML. */
export function escapar(valor) {
  return String(valor == null ? '' : valor)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function qs(selector, raiz = document) {
  return raiz.querySelector(selector);
}

export function qsa(selector, raiz = document) {
  return [...raiz.querySelectorAll(selector)];
}

/** Quita tildes y pasa a minúsculas para buscar sin acentos. */
export function normalizar(texto) {
  return String(texto == null ? '' : texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/** Convierte un valor EJSON (o BSON) a texto con aspecto de mongosh. */
export function formatearMongosh(valor, indent = 0) {
  const pad = '  '.repeat(indent);
  const padHijo = '  '.repeat(indent + 1);

  if (valor === null) return 'null';
  if (valor === undefined) return 'undefined';

  if (valor && typeof valor === 'object' && valor.$oid) {
    return `ObjectId('${valor.$oid}')`;
  }
  if (valor && typeof valor === 'object' && valor.$date !== undefined) {
    const fecha = new Date(valor.$date);
    return Number.isNaN(fecha.getTime())
      ? String(valor.$date)
      : `ISODate('${fecha.toISOString()}')`;
  }
  if (valor && typeof valor === 'object' && valor.$numberLong) {
    return `NumberLong('${valor.$numberLong}')`;
  }
  if (valor instanceof Date) return `ISODate('${valor.toISOString()}')`;
  if (typeof valor === 'string') return JSON.stringify(valor);
  if (typeof valor === 'number' || typeof valor === 'boolean') return String(valor);

  if (Array.isArray(valor)) {
    if (valor.length === 0) return '[]';
    return `[\n${valor.map((v) => padHijo + formatearMongosh(v, indent + 1)).join(',\n')}\n${pad}]`;
  }

  if (typeof valor === 'object') {
    const entradas = Object.entries(valor).filter(([k]) => !k.startsWith('$'));
    if (entradas.length === 0) return '{}';
    return `{\n${entradas
      .map(([k, v]) => `${padHijo}${k}: ${formatearMongosh(v, indent + 1)}`)
      .join(',\n')}\n${pad}}`;
  }

  return String(valor);
}

/** Bloque de código con botón para copiar. */
export function bloqueCodigo(codigo, { lenguaje = 'javascript', copiarBoton = true } = {}) {
  const caja = document.createElement('div');
  caja.className = 'bloque-codigo';

  if (lenguaje || copiarBoton) {
    const cabecera = document.createElement('div');
    cabecera.className = 'bloque-codigo-cabecera';

    const etiqueta = document.createElement('span');
    etiqueta.textContent = lenguaje;
    cabecera.appendChild(etiqueta);

    if (copiarBoton) {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'btn-copiar';
      boton.textContent = 'Copiar';
      boton.addEventListener('click', () => copiar(codigo));
      cabecera.appendChild(boton);
    }

    caja.appendChild(cabecera);
  }

  const pre = document.createElement('pre');
  const code = document.createElement('code');
  code.textContent = codigo;
  pre.appendChild(code);
  caja.appendChild(pre);

  return caja;
}

/** Guarda un comando y abre la consola con él precargado. */
export function enviarAConsola(comando) {
  try {
    sessionStorage.setItem('mongoaprende:cmd', comando);
  } catch {
    // Si el navegador bloquea sessionStorage, igual navegamos.
  }
  location.href = 'consola.html';
}

/** Crea un botón de "Probar en la consola". */
export function botonConsola(comando, texto = 'Probar en la consola') {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'btn btn-chico';
  boton.textContent = texto;
  boton.addEventListener('click', () => enviarAConsola(comando));
  return boton;
}

export function iconoExterno() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<path d="M14 4h6v6M20 4l-8 8M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>';
  return svg;
}

/** Muestra un mensaje de error dentro de un contenedor. */
export function mostrarError(contenedor, mensaje, detalle = '') {
  contenedor.innerHTML = '';
  const aviso = document.createElement('div');
  aviso.className = 'aviso aviso-error';
  const p = document.createElement('p');
  p.textContent = mensaje;
  aviso.appendChild(p);
  if (detalle) {
    const small = document.createElement('small');
    small.textContent = detalle;
    aviso.appendChild(small);
  }
  contenedor.appendChild(aviso);
}
