// Consola: ejecuta comandos reales y los muestra con aspecto de mongosh.

import { api } from './api.js';
import { escapar, formatearMongosh, qs } from './dom.js';
import { textoValor, toast } from './ui.js';

const salida = qs('#salida');
const entrada = qs('#entrada');
const botonEjecutar = qs('#btn-ejecutar');
const prompt = qs('#prompt');
const dbBadge = qs('#db-badge');

const estado = {
  dbActual: 'miTienda',
  historial: [],
  indiceHistorial: 0,
  borrador: '',
  ejecutando: false,
};

function actualizarPrompt() {
  prompt.textContent = `${estado.dbActual}>`;
  dbBadge.textContent = estado.dbActual;
}

function irAlFinal() {
  salida.scrollTop = salida.scrollHeight;
}

function mostrarBienvenida() {
  salida.innerHTML = '';
  const div = document.createElement('div');
  div.className = 'bienvenida';
  div.innerHTML =
    '<strong>Bienvenido a MongoAprende.</strong> Esta consola ejecuta comandos reales ' +
    'contra MongoDB.<br>Probá <code>use miTienda</code>, <code>db.productos.find()</code> ' +
    'o escribí <code>help</code> para ver todo lo que podés hacer.';
  salida.appendChild(div);
}

function agregarComando(linea) {
  const bloque = document.createElement('div');
  bloque.className = 'salida-bloque';

  const fila = document.createElement('div');
  fila.className = 'salida-comando';

  const signo = document.createElement('span');
  signo.className = 'prompt';
  signo.textContent = `${estado.dbActual}>`;

  const texto = document.createElement('span');
  texto.className = 'comando-texto';
  texto.textContent = linea;

  fila.append(signo, texto);
  bloque.appendChild(fila);
  salida.appendChild(bloque);
  irAlFinal();
  return bloque;
}

function agregarTexto(bloque, texto, tenue = false) {
  if (texto === undefined || texto === null || texto === '') return;
  const pre = document.createElement('pre');
  pre.className = `salida-texto${tenue ? ' tenue' : ''}`;
  pre.textContent = texto;
  const contenedor = document.createElement('div');
  contenedor.className = 'salida-resultado';
  contenedor.appendChild(pre);
  bloque.appendChild(contenedor);
  irAlFinal();
}

function agregarNota(bloque, texto, sugerencia = false) {
  if (!texto) return;
  const nota = document.createElement('p');
  nota.className = `salida-nota${sugerencia ? ' sugerencia' : ''}`;
  nota.textContent = texto;
  bloque.appendChild(nota);
  irAlFinal();
}

function agregarInforme(bloque, informe) {
  if (!informe || typeof informe !== 'object') return;

  const contenedor = document.createElement('div');
  contenedor.className = 'informe-escritura';

  for (const [clave, valor] of Object.entries(informe)) {
    const dato = document.createElement('span');
    dato.className = 'dato';
    dato.innerHTML = `${escapar(clave)}: <strong>${escapar(textoValor(valor))}</strong>`;
    contenedor.appendChild(dato);
  }

  bloque.appendChild(contenedor);
  irAlFinal();
}

function agregarError(bloque, respuesta) {
  const error = respuesta.error || {};
  const caja = document.createElement('div');
  caja.className = 'salida-error';

  const titulo = document.createElement('span');
  titulo.className = 'titulo-error';
  const nombre = error.nombre || error.tipo || 'Error';
  titulo.textContent = error.codigo ? `${nombre} · código ${error.codigo}` : nombre;

  const mensaje = document.createElement('span');
  mensaje.textContent = error.mensaje || 'Ocurrió un error al ejecutar el comando.';

  caja.append(titulo, mensaje);

  if (error.claveDuplicada) {
    const duplicada = document.createElement('span');
    duplicada.textContent = `\nClave duplicada: ${formatearMongosh(error.claveDuplicada)}`;
    caja.appendChild(duplicada);
  }

  bloque.appendChild(caja);

  if (respuesta.explicacion) agregarNota(bloque, respuesta.explicacion);
  if (respuesta.sugerencia) agregarNota(bloque, respuesta.sugerencia, true);
  if (respuesta.ayuda) agregarNota(bloque, respuesta.ayuda, true);
  if (respuesta.advertencia) agregarNota(bloque, respuesta.advertencia);

  irAlFinal();
}

function agregarConfirmacion(bloque, respuesta, linea) {
  const caja = document.createElement('div');
  caja.className = 'salida-confirmar';

  const p = document.createElement('p');
  p.textContent = respuesta.advertencia || 'Esta operación es destructiva. ¿Querés continuar?';

  const detalle = document.createElement('pre');
  detalle.textContent = JSON.stringify(respuesta.impacto || {}, null, 2);

  const botones = document.createElement('div');
  botones.className = 'grupo-botones';

  const cancelar = document.createElement('button');
  cancelar.type = 'button';
  cancelar.className = 'btn btn-chico';
  cancelar.textContent = 'Cancelar';

  const aceptar = document.createElement('button');
  aceptar.type = 'button';
  aceptar.className = 'btn btn-chico btn-peligro';
  aceptar.textContent = 'Confirmar';

  cancelar.addEventListener('click', () => {
    caja.remove();
    agregarNota(bloque, 'Operación cancelada. No se modificó ningún dato.');
    entrada.focus();
  });

  aceptar.addEventListener('click', () => {
    caja.remove();
    ejecutarEnBloque(linea, true, bloque);
  });

  botones.append(cancelar, aceptar);
  caja.append(p, detalle, botones);
  bloque.appendChild(caja);
  irAlFinal();
}

function renderRespuesta(bloque, respuesta) {
  if (respuesta && respuesta.dbActual) {
    estado.dbActual = respuesta.dbActual;
    actualizarPrompt();
  }

  if (respuesta && respuesta.requiereConfirmacion) {
    agregarConfirmacion(bloque, respuesta, respuesta.comando);
    return;
  }

  if (!respuesta || respuesta.ok === false) {
    agregarError(bloque, respuesta || {});
    return;
  }

  if (respuesta.texto) agregarTexto(bloque, respuesta.texto);
  if (respuesta.informe) agregarInforme(bloque, respuesta.informe);
  if (respuesta.advertencia) agregarNota(bloque, respuesta.advertencia);
  if (respuesta.explicacion) agregarNota(bloque, respuesta.explicacion);
}

function ocupado(valor) {
  estado.ejecutando = valor;
  entrada.disabled = valor;
  botonEjecutar.disabled = valor;
  botonEjecutar.textContent = valor ? 'Ejecutando…' : 'Ejecutar';
}

async function ejecutarEnBloque(linea, confirmar, bloque) {
  if (estado.ejecutando) return;
  ocupado(true);

  try {
    const respuesta = await api.consola(linea, confirmar);
    renderRespuesta(bloque, respuesta);
  } catch (error) {
    const caja = document.createElement('div');
    caja.className = 'salida-error';
    const titulo = document.createElement('span');
    titulo.className = 'titulo-error';
    titulo.textContent = 'Sin conexión';
    const mensaje = document.createElement('span');
    mensaje.textContent =
      error.message || 'No se pudo hablar con el servidor de MongoAprende.';
    caja.append(titulo, mensaje);
    bloque.appendChild(caja);
    agregarNota(bloque, 'Revisá que el servidor esté corriendo con npm start.', true);
  } finally {
    ocupado(false);
    entrada.focus();
    irAlFinal();
  }
}

function recordar(linea) {
  const historial = estado.historial;
  if (historial[historial.length - 1] !== linea) historial.push(linea);
  if (historial.length > 100) historial.shift();
  estado.indiceHistorial = historial.length;
  estado.borrador = '';
}

async function ejecutar(linea, { recordarComando = true } = {}) {
  const texto = String(linea || '').trim();
  if (!texto || estado.ejecutando) return;

  entrada.value = '';
  if (recordarComando) recordar(texto);

  const bloque = agregarComando(texto);
  await ejecutarEnBloque(texto, false, bloque);
}

function navegarHistorial(direccion) {
  const historial = estado.historial;
  if (historial.length === 0) return;

  if (direccion < 0) {
    if (estado.indiceHistorial === historial.length) estado.borrador = entrada.value;
    estado.indiceHistorial = Math.max(0, estado.indiceHistorial - 1);
    entrada.value = historial[estado.indiceHistorial] || '';
  } else {
    if (estado.indiceHistorial < historial.length) estado.indiceHistorial += 1;
    entrada.value =
      estado.indiceHistorial === historial.length
        ? estado.borrador
        : historial[estado.indiceHistorial] || '';
  }

  const largo = entrada.value.length;
  entrada.setSelectionRange(largo, largo);
}

async function duplicarDemo() {
  if (estado.ejecutando) return;

  const bloque = agregarComando('db.productos.insertOne({ _id: <duplicado> })');
  ocupado(true);

  try {
    const respuesta = await api.duplicarId();
    if (respuesta && respuesta.comando) {
      const texto = bloque.querySelector('.comando-texto');
      if (texto) texto.textContent = respuesta.comando;
    }
    renderRespuesta(bloque, respuesta);
  } catch (error) {
    const caja = document.createElement('div');
    caja.className = 'salida-error';
    caja.textContent = error.message || 'No se pudo ejecutar la demo.';
    bloque.appendChild(caja);
  } finally {
    ocupado(false);
    entrada.focus();
    irAlFinal();
  }
}

function limpiar() {
  mostrarBienvenida();
  entrada.focus();
}

function renderPaleta(grupos) {
  const contenedor = qs('#paleta');
  contenedor.innerHTML = '';

  let total = 0;

  for (const grupo of grupos || []) {
    const caja = document.createElement('div');
    caja.className = 'paleta-grupo';

    const titulo = document.createElement('h3');
    titulo.className = 'paleta-grupo-titulo';
    const nombre = document.createElement('span');
    nombre.textContent = grupo.grupo;
    const preguntas = document.createElement('span');
    preguntas.className = 'badge';
    preguntas.style.fontSize = '0.62rem';
    preguntas.textContent = grupo.preguntas || '';
    titulo.append(nombre, preguntas);
    caja.appendChild(titulo);

    for (const comando of grupo.comandos || []) {
      total += 1;

      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'paleta-item';
      boton.title = comando.linea
        ? `Clic para cargar · doble clic para ejecutar\n${comando.linea}`
        : comando.nota || '';

      const flecha = document.createElement('span');
      flecha.className = 'flecha';
      flecha.textContent = '›';

      const texto = document.createElement('span');
      texto.className = 'paleta-texto';
      texto.textContent = comando.etiqueta;

      if (comando.linea) {
        const chico = document.createElement('small');
        chico.textContent =
          comando.linea.length > 58 ? `${comando.linea.slice(0, 58)}…` : comando.linea;
        texto.appendChild(chico);
      }

      boton.append(flecha, texto);

      boton.addEventListener('click', () => {
        if (comando.linea) {
          entrada.value = comando.linea;
          entrada.focus();
        } else {
          duplicarDemo();
        }
      });

      boton.addEventListener('dblclick', (evento) => {
        evento.preventDefault();
        if (comando.linea) ejecutar(comando.linea);
        else duplicarDemo();
      });

      caja.appendChild(boton);
    }

    contenedor.appendChild(caja);
  }

  qs('#paleta-total').textContent = `${total} comandos`;
}

async function cargarSesion() {
  try {
    const sesion = await api.sesion();
    if (sesion && sesion.dbActual) {
      estado.dbActual = sesion.dbActual;
      actualizarPrompt();
    }
  } catch {
    // Si falla, seguimos con la base por defecto.
  }
}

async function cargarPaleta() {
  try {
    const datos = await api.ejemplos();
    renderPaleta(datos.grupos || []);
  } catch {
    const contenedor = qs('#paleta');
    contenedor.innerHTML = '';
    const p = document.createElement('p');
    p.className = 'texto-3';
    p.textContent = 'No se pudieron cargar los ejemplos.';
    contenedor.appendChild(p);
  }
}

function comandoPendiente() {
  let comando = null;
  try {
    comando = sessionStorage.getItem('mongoaprende:cmd');
    if (comando) sessionStorage.removeItem('mongoaprende:cmd');
  } catch {
    // sessionStorage puede estar bloqueado.
  }

  if (!comando) {
    const parametro = new URLSearchParams(location.search).get('cmd');
    if (parametro) comando = parametro;
  }

  return comando;
}

function conectarEventos() {
  botonEjecutar?.addEventListener('click', () => ejecutar(entrada.value));

  entrada?.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') {
      evento.preventDefault();
      ejecutar(entrada.value);
    } else if (evento.key === 'ArrowUp') {
      evento.preventDefault();
      navegarHistorial(-1);
    } else if (evento.key === 'ArrowDown') {
      evento.preventDefault();
      navegarHistorial(1);
    } else if (evento.key === 'Escape') {
      entrada.value = '';
    }
  });

  document.addEventListener('keydown', (evento) => {
    if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 'l') {
      evento.preventDefault();
      limpiar();
    }
  });

  qs('#btn-limpiar')?.addEventListener('click', limpiar);
  qs('#btn-ayuda')?.addEventListener('click', () => ejecutar('help'));
  qs('#btn-recargar')?.addEventListener('click', () => ejecutar('load("datos.js")'));
  qs('#btn-duplicar')?.addEventListener('click', duplicarDemo);
}

async function iniciar() {
  mostrarBienvenida();
  actualizarPrompt();
  conectarEventos();

  await Promise.all([cargarSesion(), cargarPaleta()]);

  const pendiente = comandoPendiente();
  if (pendiente) {
    entrada.value = pendiente;
    toast('Comando cargado. Presioná Enter para ejecutarlo.', 'info');
  }

  entrada.focus();
}

iniciar();
