// Constructor visual de consultas contra miTienda.

import { api } from './api.js';
import { enviarAConsola, qs } from './dom.js';
import { copiar, crearTabla, toast } from './ui.js';

const OPERADORES = [
  ['$eq', '$eq — igual a'],
  ['$ne', '$ne — distinto de'],
  ['$gt', '$gt — mayor que'],
  ['$gte', '$gte — mayor o igual'],
  ['$lt', '$lt — menor que'],
  ['$lte', '$lte — menor o igual'],
  ['$in', '$in — está en la lista'],
  ['$nin', '$nin — no está en la lista'],
  ['$exists', '$exists — el campo existe'],
];

const AYUDA = {
  $eq: 'Igual a un valor. Es el operador implícito cuando escribís { precio: 50 }.',
  $ne: 'Distinto de un valor. Incluye documentos donde el campo no existe.',
  $gt: 'Mayor que el valor indicado.',
  $gte: 'Mayor o igual que el valor indicado.',
  $lt: 'Menor que el valor indicado.',
  $lte: 'Menor o igual que el valor indicado.',
  $in: 'Coincide con al menos uno de los valores de la lista.',
  $nin: 'No coincide con ninguno de los valores de la lista.',
  $exists: 'true si el campo existe en el documento; false si no existe.',
};

const PRESETS = [
  {
    etiqueta: 'Precio ≥ 50 y stock > 0',
    coleccion: 'productos',
    condiciones: [
      { campo: 'precio', operador: '$gte', valor: '50' },
      { campo: 'stock', operador: '$gt', valor: '0' },
    ],
  },
  {
    etiqueta: 'Audio o Monitores',
    coleccion: 'productos',
    condiciones: [{ campo: 'categoria', operador: '$in', valor: 'Audio, Monitores' }],
  },
  {
    etiqueta: 'Precio 25, 50 u 80',
    coleccion: 'productos',
    condiciones: [{ campo: 'precio', operador: '$in', valor: '25, 50, 80' }],
  },
  {
    etiqueta: 'Productos que no son Audio',
    coleccion: 'productos',
    condiciones: [{ campo: 'categoria', operador: '$ne', valor: 'Audio' }],
  },
  {
    etiqueta: 'Clientes de Buenos Aires',
    coleccion: 'clientes',
    condiciones: [{ campo: 'ciudad', operador: '$eq', valor: 'Buenos Aires' }],
  },
  {
    etiqueta: 'Pedidos con total ≥ 200',
    coleccion: 'pedidos',
    condiciones: [{ campo: 'total', operador: '$gte', valor: '200' }],
  },
  {
    etiqueta: 'Pedidos de marzo y abril',
    coleccion: 'pedidos',
    condiciones: [
      { campo: 'fecha', operador: '$gte', valor: '2025-03-01' },
      { campo: 'fecha', operador: '$lt', valor: '2025-05-01' },
    ],
  },
];

const estado = {
  meta: null,
  coleccion: 'productos',
  logica: '$and',
  condiciones: [],
  ultimoComando: '',
};

let temporizadorPreview = null;

function camposDe(nombre) {
  const coleccion = estado.meta?.colecciones.find((c) => c.nombre === nombre);
  return coleccion?.campos || [];
}

function tipoDe(campo) {
  const tipos = (campo?.tipos || []).filter((t) => t !== 'null');
  const prioridad = ['number', 'string', 'boolean', 'date', 'objectId'];
  for (const tipo of prioridad) {
    if (tipos.includes(tipo)) return tipo;
  }
  return tipos[0] || 'string';
}

function ejemploDe(tipo) {
  if (tipo === 'number') return '50';
  if (tipo === 'boolean') return 'true';
  if (tipo === 'date') return '2025-03-01';
  if (tipo === 'objectId') return '650000000000000000000101';
  return 'Audio';
}

function crearCondicion(campoNombre) {
  const campos = camposDe(estado.coleccion);
  const campo = campos.find((c) => c.nombre === campoNombre) || campos[0];
  return {
    campo: campo?.nombre || '',
    operador: '$eq',
    valor: '',
    negar: false,
  };
}

function condicionesIniciales(coleccion) {
  if (coleccion === 'productos') {
    return [
      { campo: 'precio', operador: '$gte', valor: '50' },
      { campo: 'stock', operador: '$gt', valor: '0' },
    ];
  }
  if (coleccion === 'clientes') {
    return [{ campo: 'ciudad', operador: '$eq', valor: 'Buenos Aires' }];
  }
  if (coleccion === 'pedidos') {
    return [{ campo: 'total', operador: '$gte', valor: '100' }];
  }
  const primero = camposDe(coleccion).find((c) => c.nombre !== '_id');
  return [{ campo: primero?.nombre || '', operador: '$eq', valor: '' }];
}

function convertir(valor, tipo) {
  if (tipo === 'number') {
    const numero = Number(valor);
    return Number.isFinite(numero) ? numero : valor;
  }
  if (tipo === 'boolean') return String(valor).toLowerCase() === 'true';
  return valor;
}

function valorPreview(condicion) {
  const campo = camposDe(estado.coleccion).find((c) => c.nombre === condicion.campo);
  const tipo = tipoDe(campo);

  if (condicion.operador === '$exists') {
    return String(condicion.valor).toLowerCase() === 'true';
  }

  if (condicion.operador === '$in' || condicion.operador === '$nin') {
    return String(condicion.valor)
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean)
      .map((v) => convertir(v, tipo));
  }

  return convertir(condicion.valor, tipo);
}

function construirFiltro() {
  const partes = [];

  for (const condicion of estado.condiciones) {
    if (!condicion.campo) continue;
    let expresion = { [condicion.operador]: valorPreview(condicion) };
    if (condicion.negar) expresion = { $not: expresion };
    partes.push({ [condicion.campo]: expresion });
  }

  if (partes.length === 0) return {};
  if (partes.length === 1 && estado.logica !== '$nor') return partes[0];
  return { [estado.logica]: partes };
}

function limiteActual() {
  const valor = Number(qs('#limite')?.value);
  if (!Number.isFinite(valor)) return 20;
  return Math.min(Math.max(Math.round(valor), 1), 50);
}

function comandoPreview() {
  const filtro = construirFiltro();
  return `db.${estado.coleccion}.find(${JSON.stringify(filtro)}).limit(${limiteActual()})`;
}

function actualizarPreview() {
  const preview = qs('#preview');
  if (preview) preview.textContent = comandoPreview();
}

function programarPreview() {
  clearTimeout(temporizadorPreview);
  temporizadorPreview = setTimeout(actualizarPreview, 120);
}

function actualizarPlaceholder(input, condicion) {
  if (!input) return;
  const campo = camposDe(estado.coleccion).find((c) => c.nombre === condicion.campo);
  const tipo = tipoDe(campo);

  if (condicion.operador === '$exists') {
    input.placeholder = 'true o false';
  } else if (condicion.operador === '$in' || condicion.operador === '$nin') {
    input.placeholder = 'valor1, valor2, …';
  } else {
    input.placeholder = ejemploDe(tipo);
  }
}

function crearSelect(opciones, valor, alCambiar) {
  const select = document.createElement('select');
  for (const [clave, etiqueta] of opciones) {
    const option = document.createElement('option');
    option.value = clave;
    option.textContent = etiqueta;
    if (clave === valor) option.selected = true;
    select.appendChild(option);
  }
  select.addEventListener('change', () => alCambiar(select.value));
  return select;
}

function renderCondiciones() {
  const contenedor = qs('#condiciones');
  contenedor.innerHTML = '';

  if (estado.condiciones.length === 0) {
    const vacio = document.createElement('div');
    vacio.className = 'condicion-vacia';
    vacio.textContent =
      'Sin condiciones: la consulta devuelve todos los documentos (hasta el límite).';
    contenedor.appendChild(vacio);
    qs('#btn-agregar').disabled = false;
    return;
  }

  estado.condiciones.forEach((condicion, indice) => {
    const fila = document.createElement('div');
    fila.className = 'condicion';

    const campos = camposDe(estado.coleccion);

    const campoSelect = crearSelect(
      campos.map((c) => [c.nombre, c.nombre]),
      condicion.campo,
      (valor) => {
        condicion.campo = valor;
        condicion.valor = '';
        entradaValor.value = '';
        actualizarPlaceholder(entradaValor, condicion);
        actualizarPreview();
      }
    );

    const operadorSelect = crearSelect(
      OPERADORES,
      condicion.operador,
      (valor) => {
        condicion.operador = valor;
        if (valor === '$exists') {
          condicion.valor = 'true';
          entradaValor.value = 'true';
        }
        actualizarPlaceholder(entradaValor, condicion);
        actualizarPreview();
      }
    );

    const entradaValor = document.createElement('input');
    entradaValor.type = 'text';
    entradaValor.value = condicion.valor;
    entradaValor.autocomplete = 'off';
    entradaValor.setAttribute('aria-label', `Valor de la condición ${indice + 1}`);
    actualizarPlaceholder(entradaValor, condicion);
    entradaValor.addEventListener('input', () => {
      condicion.valor = entradaValor.value;
      programarPreview();
    });

    const negarLabel = document.createElement('label');
    negarLabel.className = 'condicion-negar';
    negarLabel.title = 'Invierte esta condición con $not';
    const negar = document.createElement('input');
    negar.type = 'checkbox';
    negar.checked = Boolean(condicion.negar);
    negar.addEventListener('change', () => {
      condicion.negar = negar.checked;
      actualizarPreview();
    });
    const negarTexto = document.createElement('span');
    negarTexto.textContent = 'NOT';
    negarLabel.append(negar, negarTexto);

    const quitar = document.createElement('button');
    quitar.type = 'button';
    quitar.className = 'condicion-quitar';
    quitar.textContent = '×';
    quitar.title = 'Quitar esta condición';
    quitar.setAttribute('aria-label', `Quitar condición ${indice + 1}`);
    quitar.addEventListener('click', () => {
      estado.condiciones.splice(indice, 1);
      renderCondiciones();
      actualizarPreview();
    });

    const cajaCampo = document.createElement('label');
    cajaCampo.className = 'campo';
    const spanCampo = document.createElement('span');
    spanCampo.textContent = 'Campo';
    cajaCampo.append(spanCampo, campoSelect);

    const cajaOperador = document.createElement('label');
    cajaOperador.className = 'campo';
    const spanOperador = document.createElement('span');
    spanOperador.textContent = 'Operador';
    cajaOperador.append(spanOperador, operadorSelect);

    const cajaValor = document.createElement('label');
    cajaValor.className = 'campo';
    const spanValor = document.createElement('span');
    spanValor.textContent = 'Valor';
    cajaValor.append(spanValor, entradaValor);

    fila.append(cajaCampo, cajaOperador, cajaValor, negarLabel, quitar);
    contenedor.appendChild(fila);
  });

  qs('#btn-agregar').disabled = estado.condiciones.length >= 10;
}

function renderAyuda() {
  const contenedor = qs('#ayuda-operadores');
  contenedor.innerHTML = '';
  for (const [clave] of OPERADORES) {
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = clave;
    badge.title = AYUDA[clave] || '';
    contenedor.appendChild(badge);
  }
}

function renderPresets() {
  const contenedor = qs('#presets');
  contenedor.innerHTML = '';

  for (const preset of PRESETS) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'chip';
    boton.textContent = preset.etiqueta;
    boton.title = `${preset.coleccion} · ${preset.condiciones.length} condición(es)`;
    boton.addEventListener('click', () => aplicarPreset(preset));
    contenedor.appendChild(boton);
  }
}

function aplicarPreset(preset) {
  estado.coleccion = preset.coleccion;
  estado.logica = preset.logica || '$and';
  estado.condiciones = preset.condiciones.map((c) => ({
    campo: c.campo,
    operador: c.operador,
    valor: c.valor,
    negar: Boolean(c.negar),
  }));

  qs('#coleccion').value = estado.coleccion;
  qs('#logica').value = estado.logica;
  qs('#limite').value = '20';

  renderCondiciones();
  actualizarPreview();
  toast('Consulta cargada. Presioná «Ejecutar consulta».', 'info');
  qs('#btn-ejecutar').focus();
}

function validar() {
  for (let i = 0; i < estado.condiciones.length; i += 1) {
    const condicion = estado.condiciones[i];
    if (!condicion.campo) {
      toast(`Elegí un campo para la condición ${i + 1}.`, 'alerta');
      return false;
    }

    if (condicion.operador === '$exists') continue;

    if (String(condicion.valor).trim() === '') {
      toast(`Completá el valor de la condición ${i + 1}.`, 'alerta');
      return false;
    }

    const campo = camposDe(estado.coleccion).find((c) => c.nombre === condicion.campo);
    const tipo = tipoDe(campo);

    if (
      (condicion.operador === '$in' || condicion.operador === '$nin') &&
      String(condicion.valor)
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean).length === 0
    ) {
      toast(`La lista de la condición ${i + 1} está vacía.`, 'alerta');
      return false;
    }

    if (tipo === 'number' && condicion.operador !== '$in' && condicion.operador !== '$nin') {
      if (!Number.isFinite(Number(condicion.valor))) {
        toast(`La condición ${i + 1} espera un número.`, 'alerta');
        return false;
      }
    }
  }

  return true;
}

function mostrarErrorResultado(mensaje, detalle = '') {
  const resultado = qs('#resultado');
  resultado.innerHTML = '';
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
  resultado.appendChild(aviso);
}

function renderResultado(respuesta) {
  const meta = qs('#resultado-meta');
  meta.innerHTML = '';

  const badgeTotal = document.createElement('span');
  badgeTotal.className = 'badge badge-verde';
  badgeTotal.textContent = `${respuesta.total} coincidencia(s)`;

  const badgeMostrados = document.createElement('span');
  badgeMostrados.className = 'badge';
  badgeMostrados.textContent = `${respuesta.mostrados} mostrado(s)`;

  meta.append(badgeTotal, badgeMostrados);

  const resultado = qs('#resultado');
  resultado.innerHTML = '';

  const cajaComando = document.createElement('div');
  cajaComando.className = 'consola-consulta';

  const codigo = document.createElement('code');
  codigo.textContent = respuesta.comando;

  const acciones = document.createElement('div');
  acciones.className = 'grupo-botones';

  const copiarBoton = document.createElement('button');
  copiarBoton.type = 'button';
  copiarBoton.className = 'btn btn-chico';
  copiarBoton.textContent = 'Copiar';
  copiarBoton.addEventListener('click', () => copiar(respuesta.comando));

  const consolaBoton = document.createElement('button');
  consolaBoton.type = 'button';
  consolaBoton.className = 'btn btn-chico btn-primario';
  consolaBoton.textContent = 'Abrir en consola';
  consolaBoton.addEventListener('click', () => enviarAConsola(comandoPreview()));

  acciones.append(copiarBoton, consolaBoton);
  cajaComando.append(codigo, acciones);

  resultado.append(cajaComando, crearTabla(respuesta.documentos));

  if (respuesta.total > respuesta.mostrados) {
    const nota = document.createElement('p');
    nota.className = 'texto-3 mt-1';
    nota.style.fontSize = '0.8rem';
    nota.textContent = `Hay ${respuesta.total} documentos que coinciden; se muestran los primeros ${respuesta.mostrados} por el límite.`;
    resultado.appendChild(nota);
  }

  estado.ultimoComando = respuesta.comando;
}

async function ejecutar() {
  if (!estado.meta) {
    toast('El constructor todavía se está cargando.', 'alerta');
    return;
  }
  if (!validar()) return;

  const boton = qs('#btn-ejecutar');
  boton.disabled = true;
  boton.textContent = 'Ejecutando…';

  try {
    const respuesta = await api.ejecutarConsulta({
      coleccion: estado.coleccion,
      condiciones: estado.condiciones,
      logica: estado.logica,
      limite: limiteActual(),
    });

    if (respuesta.ok === false) {
      mostrarErrorResultado(
        respuesta.error?.mensaje || 'La consulta no se pudo ejecutar.',
        respuesta.error?.tipo || ''
      );
      toast('Revisá las condiciones de la consulta', 'error');
      return;
    }

    renderResultado(respuesta);
    toast(`${respuesta.total} documento(s) coinciden`, 'ok');
  } catch (error) {
    mostrarErrorResultado(error.message || 'No se pudo conectar con el servidor.');
    toast('No se pudo ejecutar la consulta', 'error');
  } finally {
    boton.disabled = false;
    boton.textContent = 'Ejecutar consulta';
  }
}

function restablecer() {
  estado.logica = '$and';
  estado.condiciones = condicionesIniciales(estado.coleccion);
  qs('#logica').value = '$and';
  qs('#limite').value = '20';
  renderCondiciones();
  actualizarPreview();

  const resultado = qs('#resultado');
  resultado.innerHTML = '';
  const vacio = document.createElement('div');
  vacio.className = 'estado-vacio';
  const icono = document.createElement('div');
  icono.className = 'estado-vacio-icono';
  icono.textContent = '◇';
  const p = document.createElement('p');
  p.textContent = 'Consultas restablecidas.';
  const small = document.createElement('small');
  small.textContent = 'Presioná «Ejecutar consulta» para volver a probar.';
  vacio.append(icono, p, small);
  resultado.appendChild(vacio);

  qs('#resultado-meta').innerHTML = '';
  toast('Constructor restablecido', 'info');
}

function renderConstructor() {
  const selectColeccion = qs('#coleccion');
  selectColeccion.innerHTML = '';

  for (const coleccion of estado.meta.colecciones) {
    const option = document.createElement('option');
    option.value = coleccion.nombre;
    option.textContent = `${coleccion.nombre} (${coleccion.documentos})`;
    selectColeccion.appendChild(option);
  }

  if (!estado.meta.colecciones.some((c) => c.nombre === estado.coleccion)) {
    estado.coleccion = estado.meta.colecciones[0]?.nombre || '';
  }

  selectColeccion.value = estado.coleccion;
  qs('#logica').value = estado.logica;
  qs('#limite').value = String(limiteActual());

  estado.condiciones = condicionesIniciales(estado.coleccion);

  renderCondiciones();
  renderAyuda();
  renderPresets();
  actualizarPreview();
}

function conectarEventos() {
  qs('#coleccion').addEventListener('change', (evento) => {
    estado.coleccion = evento.target.value;
    estado.condiciones = condicionesIniciales(estado.coleccion);
    renderCondiciones();
    actualizarPreview();
  });

  qs('#logica').addEventListener('change', (evento) => {
    estado.logica = evento.target.value;
    actualizarPreview();
  });

  qs('#limite').addEventListener('input', programarPreview);

  qs('#btn-agregar').addEventListener('click', () => {
    if (estado.condiciones.length >= 10) {
      toast('El constructor acepta como máximo 10 condiciones.', 'alerta');
      return;
    }
    const campos = camposDe(estado.coleccion);
    const sugerido = campos.find((c) => c.nombre !== '_id')?.nombre;
    estado.condiciones.push(crearCondicion(sugerido));
    renderCondiciones();
    actualizarPreview();
  });

  qs('#btn-ejecutar').addEventListener('click', ejecutar);
  qs('#btn-limpiar').addEventListener('click', restablecer);
  qs('#btn-consola').addEventListener('click', () => enviarAConsola(comandoPreview()));
  qs('#btn-copiar-preview').addEventListener('click', () => copiar(comandoPreview()));
}

async function iniciar() {
  try {
    estado.meta = await api.meta();
    if (!estado.meta.colecciones || estado.meta.colecciones.length === 0) {
      mostrarErrorResultado(
        'La base no tiene colecciones.',
        'Cargá los datos de ejemplo desde la página Datos.'
      );
      return;
    }
    renderConstructor();
    conectarEventos();
  } catch (error) {
    mostrarErrorResultado(
      error.message || 'No se pudo cargar el constructor.',
      'Revisá que MongoDB esté corriendo.'
    );
    toast('No se pudo cargar el constructor', 'error');
  }
}

iniciar();
