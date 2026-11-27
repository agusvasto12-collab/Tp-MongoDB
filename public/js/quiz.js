// Quiz de autoevaluación de 15 preguntas.

import { api } from './api.js';
import { qs, qsa } from './dom.js';
import { toast } from './ui.js';

const CLAVE_MEJOR = 'mongoaprende:quiz-mejor';

const estado = {
  preguntas: [],
  indice: 0,
  seleccionada: null,
  respondida: false,
  aciertos: 0,
  respuestas: [],
  mejor: 0,
};

function leerMejor() {
  try {
    const valor = Number(localStorage.getItem(CLAVE_MEJOR));
    return Number.isFinite(valor) ? valor : 0;
  } catch {
    return 0;
  }
}

function guardarMejor(valor) {
  try {
    localStorage.setItem(CLAVE_MEJOR, String(valor));
  } catch {
    // Si el navegador bloquea localStorage, no es crítico.
  }
}

function pintarMejor() {
  const nodo = qs('#mejor-puntaje');
  if (nodo) nodo.textContent = estado.mejor > 0 ? `${estado.mejor}/15` : '—';
}

function mostrarSeccion(cual) {
  qs('#quiz-inicio').classList.toggle('oculto', cual !== 'inicio');
  qs('#quiz-juego').classList.toggle('oculto', cual !== 'juego');
  qs('#quiz-resultado').classList.toggle('oculto', cual !== 'resultado');
}

function letra(indice) {
  return String.fromCharCode(65 + indice);
}

function seleccionar(indice) {
  if (estado.respondida) return;
  const pregunta = estado.preguntas[estado.indice];
  if (!pregunta || indice < 0 || indice >= pregunta.opciones.length) return;

  estado.seleccionada = indice;
  qsa('#opciones .opcion').forEach((boton, i) => {
    boton.classList.toggle('seleccionada', i === indice);
  });
  qs('#btn-responder').disabled = false;
}

function renderPregunta() {
  const pregunta = estado.preguntas[estado.indice];
  if (!pregunta) return;

  const total = estado.preguntas.length;

  qs('#progreso-texto').textContent = `Pregunta ${estado.indice + 1} de ${total}`;
  qs('#progreso-aciertos').textContent = `${estado.aciertos} acierto(s)`;
  qs('#progreso-barra').style.width = `${(estado.indice / total) * 100}%`;

  qs('#pregunta-texto').textContent = pregunta.pregunta;

  const contenedor = qs('#opciones');
  contenedor.innerHTML = '';

  pregunta.opciones.forEach((texto, indice) => {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'opcion';
    boton.dataset.indice = String(indice);

    const marca = document.createElement('span');
    marca.className = 'letra';
    marca.textContent = letra(indice);

    const contenido = document.createElement('span');
    contenido.textContent = texto;

    boton.append(marca, contenido);
    boton.addEventListener('click', () => seleccionar(indice));
    contenedor.appendChild(boton);
  });

  const feedback = qs('#feedback');
  feedback.className = 'quiz-feedback oculto';
  feedback.innerHTML = '';

  qs('#enlace-teoria').classList.add('oculto');
  qs('#btn-responder').classList.remove('oculto');
  qs('#btn-responder').disabled = true;
  qs('#btn-siguiente').classList.add('oculto');

  estado.seleccionada = null;
  estado.respondida = false;
}

function responder() {
  if (estado.respondida) return;

  const pregunta = estado.preguntas[estado.indice];
  if (!pregunta) return;

  if (estado.seleccionada === null) {
    toast('Elegí una opción antes de responder.', 'alerta');
    return;
  }

  const elegida = estado.seleccionada;
  const correcta = pregunta.correcta;
  const acerto = elegida === correcta;

  estado.respondida = true;
  if (acerto) estado.aciertos += 1;
  estado.respuestas.push({ ...pregunta, elegida });

  qsa('#opciones .opcion').forEach((boton, indice) => {
    boton.disabled = true;
    boton.classList.remove('seleccionada');
    if (indice === correcta) boton.classList.add('correcta');
    if (indice === elegida && !acerto) boton.classList.add('incorrecta');
  });

  const feedback = qs('#feedback');
  feedback.className = `quiz-feedback ${acerto ? 'ok' : 'mal'}`;
  feedback.innerHTML = '';

  const titulo = document.createElement('strong');
  titulo.textContent = acerto ? '¡Correcto!' : 'No era esa respuesta.';

  const explicacion = document.createElement('span');
  explicacion.textContent = pregunta.explicacion;

  feedback.append(titulo, explicacion);

  const enlace = qs('#enlace-teoria');
  enlace.href = `index.html#p-${pregunta.teoria}`;
  enlace.textContent = `Ver la pregunta ${pregunta.teoria} en teoría`;
  enlace.classList.remove('oculto');

  qs('#btn-responder').classList.add('oculto');

  const siguiente = qs('#btn-siguiente');
  siguiente.textContent =
    estado.indice === estado.preguntas.length - 1 ? 'Ver resultado' : 'Siguiente';
  siguiente.classList.remove('oculto');
  siguiente.focus();

  qs('#progreso-aciertos').textContent = `${estado.aciertos} acierto(s)`;
  qs('#progreso-barra').style.width =
    `${((estado.indice + 1) / estado.preguntas.length) * 100}%`;
}

function crearRevision() {
  const contenedor = qs('#revision');
  contenedor.innerHTML = '';

  const incorrectas = estado.respuestas.filter((r) => r.elegida !== r.correcta);

  if (incorrectas.length === 0) {
    const aviso = document.createElement('div');
    aviso.className = 'aviso aviso-ok';
    const p = document.createElement('p');
    p.textContent = 'No hay respuestas para repasar: contestaste todo bien.';
    aviso.appendChild(p);
    contenedor.appendChild(aviso);
    return;
  }

  for (const respuesta of incorrectas) {
    const item = document.createElement('div');
    item.className = 'revision-item';

    const pregunta = document.createElement('div');
    pregunta.className = 'pregunta-revision';
    pregunta.textContent = `${respuesta.n}. ${respuesta.pregunta}`;

    const respuestas = document.createElement('div');
    respuestas.className = 'respuesta-revision';

    const tuya = document.createElement('span');
    tuya.className = 'mala';
    tuya.textContent = `Tu respuesta: ${respuesta.opciones[respuesta.elegida]}`;

    const buena = document.createElement('span');
    buena.className = 'buena';
    buena.textContent = `Correcta: ${respuesta.opciones[respuesta.correcta]}`;

    respuestas.append(tuya, document.createElement('br'), buena);

    const enlace = document.createElement('a');
    enlace.href = `index.html#p-${respuesta.teoria}`;
    enlace.textContent = `Repasar pregunta ${respuesta.teoria} del TP`;
    enlace.style.fontSize = '0.78rem';

    item.append(pregunta, respuestas, enlace);
    contenedor.appendChild(item);
  }
}

function mostrarResultado() {
  const total = estado.preguntas.length;
  const aciertos = estado.aciertos;
  const errores = total - aciertos;
  const porcentaje = Math.round((aciertos / total) * 100);

  qs('#puntaje-numero').textContent = String(aciertos);
  qs('#resultado-aciertos').textContent = String(aciertos);
  qs('#resultado-errores').textContent = String(errores);
  qs('#resultado-porcentaje').textContent = `${porcentaje}%`;

  const circulo = qs('#puntaje-circulo');
  circulo.className = `puntaje-circulo ${aciertos >= 10 ? 'aprobado' : 'desaprobado'}`;

  let titulo = 'A seguir practicando';
  let mensaje = 'Repasá las preguntas del TP y volvé a intentarlo. La consola es una buena forma de fijar los comandos.';

  if (aciertos === total) {
    titulo = '¡Perfecto!';
    mensaje = 'Respondiste las 15 preguntas bien. Dominás los conceptos centrales del TP.';
  } else if (aciertos >= 12) {
    titulo = '¡Muy bien!';
    mensaje = 'Tenés una base sólida. Revisá las respuestas marcadas para llegar al 15/15.';
  } else if (aciertos >= 9) {
    titulo = 'Buen trabajo';
    mensaje = 'Vas por buen camino. Repasá los conceptos de las preguntas que fallaste y probá los comandos en la consola.';
  }

  qs('#resultado-titulo').textContent = titulo;
  qs('#resultado-mensaje').textContent = mensaje;

  if (aciertos > estado.mejor) {
    estado.mejor = aciertos;
    guardarMejor(aciertos);
  }
  pintarMejor();

  crearRevision();
  mostrarSeccion('resultado');
  qs('#resultado-titulo').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function siguiente() {
  if (!estado.respondida) return;

  if (estado.indice === estado.preguntas.length - 1) {
    mostrarResultado();
    return;
  }

  estado.indice += 1;
  renderPregunta();
  qs('#pregunta-texto').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function comenzar() {
  if (estado.preguntas.length === 0) {
    toast('El quiz todavía se está cargando.', 'alerta');
    return;
  }

  estado.indice = 0;
  estado.seleccionada = null;
  estado.respondida = false;
  estado.aciertos = 0;
  estado.respuestas = [];

  mostrarSeccion('juego');
  renderPregunta();
  qs('#pregunta-texto').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function conectarEventos() {
  qs('#btn-comenzar').addEventListener('click', comenzar);
  qs('#btn-responder').addEventListener('click', responder);
  qs('#btn-siguiente').addEventListener('click', siguiente);
  qs('#btn-reintentar').addEventListener('click', comenzar);

  document.addEventListener('keydown', (evento) => {
    if (qs('#quiz-juego').classList.contains('oculto')) return;
    if (evento.ctrlKey || evento.metaKey || evento.altKey) return;

    if (['1', '2', '3', '4'].includes(evento.key)) {
      evento.preventDefault();
      seleccionar(Number(evento.key) - 1);
    }
  });
}

async function iniciar() {
  estado.mejor = leerMejor();
  pintarMejor();
  conectarEventos();

  try {
    const datos = await api.quiz();
    estado.preguntas = datos.preguntas || [];
    if (estado.preguntas.length === 0) {
      toast('El quiz no tiene preguntas cargadas.', 'error');
    }
  } catch (error) {
    toast(error.message || 'No se pudo cargar el quiz', 'error');
    const inicio = qs('#quiz-inicio');
    const aviso = document.createElement('div');
    aviso.className = 'aviso aviso-error';
    const p = document.createElement('p');
    p.textContent = 'No se pudo cargar el quiz. Revisá que el servidor esté corriendo.';
    aviso.appendChild(p);
    inicio.appendChild(aviso);
  }
}

iniciar();
