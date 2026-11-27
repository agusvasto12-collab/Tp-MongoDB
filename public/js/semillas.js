// Página de datos de ejemplo: muestra datos.js y permite recargarlo.

import { api } from './api.js';
import { bloqueCodigo, qs } from './dom.js';
import { confirmar, copiar, toast } from './ui.js';

let codigo = '';

function pintarConteos(conteos) {
  const productos = Number(conteos.productos ?? 0);
  const clientes = Number(conteos.clientes ?? 0);
  const pedidos = Number(conteos.pedidos ?? 0);

  qs('#conteo-productos').textContent = String(productos);
  qs('#conteo-clientes').textContent = String(clientes);
  qs('#conteo-pedidos').textContent = String(pedidos);

  qs('#badge-productos').textContent = `${productos} docs`;
  qs('#badge-clientes').textContent = `${clientes} docs`;
  qs('#badge-pedidos').textContent = `${pedidos} docs`;
}

function conteosDesdeEsquema(esquema) {
  const mapa = { productos: 0, clientes: 0, pedidos: 0 };
  for (const coleccion of esquema.colecciones || []) {
    if (coleccion.nombre in mapa) mapa[coleccion.nombre] = coleccion.documentos || 0;
  }
  return mapa;
}

function pintarCodigo() {
  const contenedor = qs('#codigo-archivo');
  contenedor.innerHTML = '';
  contenedor.appendChild(bloqueCodigo(codigo, { lenguaje: '', copiarBoton: false }));
  qs('#lineas-codigo').textContent = `${codigo.split('\n').length} líneas`;
}

async function cargar() {
  const contenedor = qs('#codigo-archivo');

  try {
    const [archivo, esquema] = await Promise.all([api.archivoSemillas(), api.esquema()]);
    codigo = archivo.codigo || '';
    pintarCodigo();
    pintarConteos(conteosDesdeEsquema(esquema));
  } catch (error) {
    contenedor.innerHTML = '';
    const aviso = document.createElement('div');
    aviso.className = 'aviso aviso-error';
    const p = document.createElement('p');
    p.textContent = error.message || 'No se pudo cargar datos.js.';
    aviso.appendChild(p);
    contenedor.appendChild(aviso);
    toast('No se pudieron cargar los datos', 'error');
  }
}

async function recargar() {
  const boton = qs('#btn-recargar');

  const confirmado = await confirmar({
    titulo: 'Recargar datos de ejemplo',
    mensaje:
      'Se van a eliminar y recrear las colecciones productos, clientes y pedidos de miTienda. Los cambios que hayas hecho en ellas se pierden.',
    detalle:
      'productos: 12 documentos\nclientes: 6 documentos\npedidos: 6 documentos\n\nLas demás colecciones no se modifican.',
    textoBoton: 'Recargar datos',
    palabra: 'RECARGAR',
  });

  if (!confirmado) return;

  boton.disabled = true;
  boton.textContent = 'Recargando…';

  try {
    const respuesta = await api.recargarSemillas();
    pintarConteos(respuesta.conteos || {});
    toast('Datos de ejemplo recargados', 'ok');
  } catch (error) {
    toast(error.message || 'No se pudieron recargar los datos', 'error');
  } finally {
    boton.disabled = false;
    boton.textContent = 'Recargar datos de ejemplo';
  }
}

function descargar() {
  if (!codigo) {
    toast('El archivo todavía no está cargado', 'alerta');
    return;
  }

  const blob = new Blob([codigo], { type: 'text/javascript;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = 'datos.js';
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  URL.revokeObjectURL(url);
  toast('datos.js descargado', 'ok');
}

qs('#codigo-load').appendChild(
  bloqueCodigo('use miTienda\nload("datos.js")', { lenguaje: 'mongosh' })
);

qs('#btn-recargar')?.addEventListener('click', recargar);
qs('#btn-descargar')?.addEventListener('click', descargar);
qs('#btn-copiar')?.addEventListener('click', () => {
  if (!codigo) {
    toast('El archivo todavía no está cargado', 'alerta');
    return;
  }
  copiar(codigo);
});

cargar();
