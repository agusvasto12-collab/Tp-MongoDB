// Página de teoría: renderiza las 36 preguntas y sus filtros.

import { api } from './api.js';
import {
  bloqueCodigo,
  botonConsola,
  escapar,
  iconoExterno,
  normalizar,
  qs,
  qsa,
} from './dom.js';
import { toast } from './ui.js';

const estado = {
  preguntas: [],
  bloque: 'Todos',
  texto: '',
};

function textoBuscable(pregunta) {
  const partes = [pregunta.pregunta, pregunta.bloque, pregunta.fuente];
  for (const bloque of pregunta.bloques || []) {
    if (bloque.contenido) partes.push(bloque.contenido);
    if (bloque.filas) partes.push(bloque.filas.flat().join(' '));
    if (bloque.columnas) partes.push(bloque.columnas.join(' '));
  }
  return normalizar(partes.join(' '));
}

function visibles() {
  const texto = normalizar(estado.texto.trim());
  return estado.preguntas.filter((p) => {
    if (estado.bloque !== 'Todos' && p.bloque !== estado.bloque) return false;
    if (texto && !textoBuscable(p).includes(texto)) return false;
    return true;
  });
}

function crearChips() {
  const contenedor = qs('#chips-bloques');
  if (!contenedor) return;

  const bloques = ['Todos', ...new Set(estado.preguntas.map((p) => p.bloque))];
  contenedor.innerHTML = '';

  for (const bloque of bloques) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = `chip ${estado.bloque === bloque ? 'activo' : ''}`;
    boton.textContent = bloque;
    boton.dataset.bloque = bloque;
    boton.addEventListener('click', () => {
      estado.bloque = bloque;
      qsa('#chips-bloques .chip').forEach((c) => {
        c.classList.toggle('activo', c.dataset.bloque === bloque);
      });
      render();
    });
    contenedor.appendChild(boton);
  }
}

function crearBloque(bloque) {
  switch (bloque.tipo) {
    case 'texto': {
      const p = document.createElement('p');
      p.textContent = bloque.contenido;
      return p;
    }

    case 'nota': {
      const div = document.createElement('div');
      div.className = 'bloque-nota';
      const p = document.createElement('p');
      p.textContent = bloque.contenido;
      div.appendChild(p);
      return div;
    }

    case 'codigo':
      return bloqueCodigo(bloque.contenido, {
        lenguaje: bloque.lenguaje || 'javascript',
      });

    case 'tabla': {
      const wrapper = document.createElement('div');
      wrapper.className = 'bloque-tabla';
      const scroll = document.createElement('div');
      scroll.className = 'tabla-scroll';

      const tabla = document.createElement('table');
      tabla.className = 'tabla';

      const thead = document.createElement('thead');
      const fila = document.createElement('tr');
      for (const col of bloque.columnas || []) {
        const th = document.createElement('th');
        th.textContent = col;
        fila.appendChild(th);
      }
      thead.appendChild(fila);

      const tbody = document.createElement('tbody');
      for (const filaDatos of bloque.filas || []) {
        const tr = document.createElement('tr');
        for (const celda of filaDatos) {
          const td = document.createElement('td');
          td.textContent = celda;
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      }

      tabla.append(thead, tbody);
      scroll.appendChild(tabla);
      wrapper.appendChild(scroll);
      return wrapper;
    }

    default: {
      const p = document.createElement('p');
      p.textContent = bloque.contenido || '';
      return p;
    }
  }
}

function crearTarjeta(pregunta) {
  const articulo = document.createElement('article');
  articulo.className = 'pregunta-card';
  articulo.id = `p-${pregunta.n}`;
  articulo.dataset.n = String(pregunta.n);

  const cabecera = document.createElement('div');
  cabecera.className = 'pregunta-cabecera';

  const numero = document.createElement('div');
  numero.className = 'numero-pregunta';
  numero.textContent = String(pregunta.n);

  const titulos = document.createElement('div');
  const bloque = document.createElement('div');
  bloque.className = 'pregunta-bloque';
  bloque.textContent = pregunta.bloque;
  const h3 = document.createElement('h3');
  h3.textContent = pregunta.pregunta;
  titulos.append(bloque, h3);

  cabecera.append(numero, titulos);

  const cuerpo = document.createElement('div');
  cuerpo.className = 'pregunta-cuerpo';
  for (const bloqueContenido of pregunta.bloques || []) {
    cuerpo.appendChild(crearBloque(bloqueContenido));
  }

  const pie = document.createElement('div');
  pie.className = 'pregunta-pie';

  if (pregunta.fuente) {
    const enlace = document.createElement('a');
    enlace.className = 'fuente';
    enlace.href = pregunta.fuente;
    enlace.target = '_blank';
    enlace.rel = 'noopener noreferrer';
    enlace.title = pregunta.fuente;

    let host = 'Fuente oficial';
    try {
      host = new URL(pregunta.fuente).hostname.replace(/^www\./, '');
    } catch {
      // Si la URL no es válida, dejamos el texto genérico.
    }
    enlace.append(iconoExterno(), document.createTextNode(`${host} · Fuente oficial`));
    pie.appendChild(enlace);
  } else {
    pie.appendChild(document.createElement('span'));
  }

  const acciones = document.createElement('div');
  acciones.className = 'grupo-botones';
  if (pregunta.practica) {
    acciones.appendChild(botonConsola(pregunta.practica, 'Probar en la consola'));
  }
  pie.appendChild(acciones);

  articulo.append(cabecera, cuerpo, pie);
  return articulo;
}

function crearIndice(lista) {
  const contenedor = qs('#indice');
  if (!contenedor) return;
  contenedor.innerHTML = '';

  for (const pregunta of lista) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'indice-boton';
    boton.dataset.n = String(pregunta.n);

    const numero = document.createElement('span');
    numero.className = 'indice-numero';
    numero.textContent = String(pregunta.n);

    const texto = document.createElement('span');
    texto.className = 'indice-texto';
    texto.textContent = pregunta.pregunta;

    boton.append(numero, texto);
    boton.addEventListener('click', () => irAPregunta(pregunta.n));
    contenedor.appendChild(boton);
  }
}

function irAPregunta(n) {
  const carta = document.getElementById(`p-${n}`);
  if (!carta) return;

  carta.scrollIntoView({ behavior: 'smooth', block: 'start' });
  carta.classList.add('destacada');
  setTimeout(() => carta.classList.remove('destacada'), 1600);
  marcarActiva(n);
}

function marcarActiva(n) {
  qsa('#indice .indice-boton').forEach((boton) => {
    boton.classList.toggle('activo', Number(boton.dataset.n) === n);
  });
}

function render() {
  const lista = visibles();
  const contenedor = qs('#lista-preguntas');
  const vacio = qs('#sin-resultados');
  const contador = qs('#contador');
  const limpiar = qs('#limpiar-filtros');

  contenedor.innerHTML = '';

  if (lista.length === 0) {
    vacio.classList.remove('oculto');
  } else {
    vacio.classList.add('oculto');
    const fragmento = document.createDocumentFragment();
    for (const pregunta of lista) fragmento.appendChild(crearTarjeta(pregunta));
    contenedor.appendChild(fragmento);
  }

  crearIndice(lista);

  const filtro = estado.bloque !== 'Todos' ? ` · bloque «${estado.bloque}»` : '';
  contador.textContent = `Mostrando ${lista.length} de ${estado.preguntas.length} preguntas${filtro}`;

  const hayFiltros = estado.bloque !== 'Todos' || estado.texto.trim() !== '';
  limpiar.classList.toggle('oculto', !hayFiltros);

  if (lista.length > 0) marcarActiva(lista[0].n);
  actualizarActiva();
}

let pendienteScroll = false;
function actualizarActiva() {
  if (pendienteScroll) return;
  pendienteScroll = true;

  requestAnimationFrame(() => {
    pendienteScroll = false;
    const cartas = qsa('.pregunta-card');
    if (cartas.length === 0) return;

    const limite = 150;
    let actual = cartas[0];

    for (const carta of cartas) {
      if (carta.getBoundingClientRect().top <= limite) actual = carta;
      else break;
    }

    marcarActiva(Number(actual.dataset.n));
  });
}

function conectarEventos() {
  const busqueda = qs('#busqueda');
  busqueda?.addEventListener('input', () => {
    estado.texto = busqueda.value;
    render();
  });

  qs('#limpiar-filtros')?.addEventListener('click', () => {
    estado.bloque = 'Todos';
    estado.texto = '';
    if (busqueda) busqueda.value = '';
    qsa('#chips-bloques .chip').forEach((c) => {
      c.classList.toggle('activo', c.dataset.bloque === 'Todos');
    });
    render();
  });

  window.addEventListener('scroll', actualizarActiva, { passive: true });
  window.addEventListener('hashchange', enfocarHash);
}

function enfocarHash() {
  const coincidencia = location.hash.match(/^#p-(\d+)$/);
  if (!coincidencia) return;
  setTimeout(() => irAPregunta(Number(coincidencia[1])), 60);
}

async function iniciar() {
  const contenedor = qs('#lista-preguntas');
  try {
    const datos = await api.preguntas();
    estado.preguntas = datos.preguntas || [];
    crearChips();
    render();
    conectarEventos();
    enfocarHash();
  } catch (error) {
    contenedor.innerHTML = '';
    const aviso = document.createElement('div');
    aviso.className = 'aviso aviso-error';
    const p = document.createElement('p');
    p.textContent = error.message || 'No se pudieron cargar las preguntas.';
    aviso.appendChild(p);
    contenedor.appendChild(aviso);
    toast('No se pudieron cargar las preguntas', 'error');
  }
}

iniciar();
