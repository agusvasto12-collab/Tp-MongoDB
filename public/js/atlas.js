// Página de Atlas: checklist persistente, estado de conexión y acordeón.

import { api } from './api.js';
import { bloqueCodigo, qs, qsa } from './dom.js';
import { toast } from './ui.js';

const CLAVE_CHECKLIST = 'mongoaprende:atlas-checklist';

const PASOS = [
  { id: 'cuenta', texto: 'Creé mi cuenta en cloud.mongodb.com' },
  { id: 'cluster', texto: 'Creé un cluster M0 gratuito' },
  { id: 'usuario', texto: 'Creé un usuario de base de datos' },
  { id: 'ip', texto: 'Agregué mi IP en Network Access' },
  { id: 'uri', texto: 'Copié la cadena mongodb+srv://' },
  { id: 'env', texto: 'Configuré MONGODB_URI en el archivo .env' },
  { id: 'verificar', texto: 'Reinicié la app y verifiqué la conexión' },
];

function leerChecklist() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE_CHECKLIST) || '[]');
    return new Set(Array.isArray(datos) ? datos : []);
  } catch {
    return new Set();
  }
}

function guardarChecklist(hechos) {
  try {
    localStorage.setItem(CLAVE_CHECKLIST, JSON.stringify([...hechos]));
  } catch {
    // Sin persistencia si el navegador lo bloquea.
  }
}

function actualizarProgreso(hechos) {
  const total = PASOS.length;
  const cantidad = hechos.size;
  qs('#checklist-progreso').textContent = `${cantidad} de ${total}`;
  qs('#checklist-barra').style.width = `${(cantidad / total) * 100}%`;
}

function renderChecklist() {
  const contenedor = qs('#checklist');
  const hechos = leerChecklist();
  contenedor.innerHTML = '';

  for (const paso of PASOS) {
    const label = document.createElement('label');
    label.className = `check-item ${hechos.has(paso.id) ? 'hecho' : ''}`;

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = hechos.has(paso.id);
    input.addEventListener('change', () => {
      if (input.checked) hechos.add(paso.id);
      else hechos.delete(paso.id);
      label.classList.toggle('hecho', input.checked);
      guardarChecklist(hechos);
      actualizarProgreso(hechos);
    });

    const texto = document.createElement('span');
    texto.textContent = paso.texto;

    label.append(input, texto);
    contenedor.appendChild(label);
  }

  actualizarProgreso(hechos);
}

function renderEstado(estado) {
  const caja = qs('#estado-actual');
  caja.innerHTML = '';

  const icono = document.createElement('div');
  icono.className = 'icono';
  icono.textContent = estado.atlas ? '☁' : '▣';

  const info = document.createElement('div');
  const titulo = document.createElement('strong');
  titulo.textContent = estado.conectado
    ? `Conectado a MongoDB${estado.version ? ` ${estado.version}` : ''}`
    : 'Sin conexión a MongoDB';

  const detalle = document.createElement('small');
  detalle.textContent = estado.conectado
    ? `${estado.atlas ? 'Atlas (nube)' : 'Local'} · ${estado.host} · base ${estado.db}`
    : estado.ayuda || 'Revisá que MongoDB esté corriendo o la cadena de Atlas.';

  info.append(titulo, detalle);

  const badge = document.createElement('span');
  badge.className = `badge ${estado.conectado ? 'badge-verde' : 'badge-rojo'}`;
  badge.textContent = estado.conectado
    ? estado.atlas
      ? 'Atlas'
      : 'Local'
    : 'Desconectado';

  caja.append(icono, info, badge);

  if (!estado.conectado) {
    const reintentar = document.createElement('button');
    reintentar.type = 'button';
    reintentar.className = 'btn btn-chico';
    reintentar.textContent = 'Reintentar';
    reintentar.addEventListener('click', cargarEstado);
    caja.appendChild(reintentar);
  }
}

async function cargarEstado() {
  try {
    const estado = await api.estado();
    renderEstado(estado);
  } catch {
    renderEstado({
      conectado: false,
      db: 'miTienda',
      host: '—',
      ayuda: 'No se pudo consultar el estado del servidor.',
    });
  }
}

function conectarAcordeon() {
  const botones = qsa('[data-acordeon]');

  for (const boton of botones) {
    const cuerpo = boton.nextElementSibling;
    const signo = boton.querySelector('.signo');

    boton.addEventListener('click', () => {
      const abierto = !cuerpo.classList.contains('oculto');

      for (const otro of botones) {
        const otroCuerpo = otro.nextElementSibling;
        const otroSigno = otro.querySelector('.signo');
        otroCuerpo.classList.add('oculto');
        otro.setAttribute('aria-expanded', 'false');
        if (otroSigno) otroSigno.textContent = '+';
      }

      if (!abierto) {
        cuerpo.classList.remove('oculto');
        boton.setAttribute('aria-expanded', 'true');
        if (signo) signo.textContent = '−';
      }
    });
  }
}

function conectarReset() {
  qs('#btn-reset-checklist').addEventListener('click', () => {
    try {
      localStorage.removeItem(CLAVE_CHECKLIST);
    } catch {
      // Nada que hacer.
    }
    renderChecklist();
    toast('Checklist reiniciado', 'info');
  });
}

function cargarCodigos() {
  qs('#codigo-uri').appendChild(
    bloqueCodigo(
      'mongodb+srv://USUARIO:PASSWORD@cluster0.xxxxx.mongodb.net/miTienda?retryWrites=true&w=majority',
      { lenguaje: 'cadena de conexión' }
    )
  );

  qs('#codigo-env').appendChild(
    bloqueCodigo(
      [
        'MONGODB_URI=mongodb+srv://USUARIO:PASSWORD@cluster0.xxxxx.mongodb.net/miTienda?retryWrites=true&w=majority',
        'MONGODB_DB=miTienda',
        'PORT=3000',
        'HOST=127.0.0.1',
      ].join('\n'),
      { lenguaje: '.env' }
    )
  );

  qs('#codigo-mongosh').appendChild(
    bloqueCodigo(
      'mongosh "mongodb+srv://USUARIO:PASSWORD@cluster0.xxxxx.mongodb.net/miTienda" --file datos.js',
      { lenguaje: 'terminal' }
    )
  );
}

renderChecklist();
conectarReset();
conectarAcordeon();
cargarCodigos();
cargarEstado();
