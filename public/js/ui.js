// Componentes de interfaz reutilizables: toasts, modales, tablas y copiado.

export function toast(mensaje, tipo = 'info') {
  let contenedor = document.getElementById('toasts');
  if (!contenedor) {
    contenedor = document.createElement('div');
    contenedor.id = 'toasts';
    contenedor.className = 'toasts';
    contenedor.setAttribute('aria-live', 'polite');
    document.body.appendChild(contenedor);
  }

  const el = document.createElement('div');
  el.className = `toast toast-${tipo}`;
  el.textContent = mensaje;
  contenedor.appendChild(el);

  setTimeout(() => {
    el.classList.add('saliendo');
    setTimeout(() => el.remove(), 250);
  }, 3500);
}

export async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    toast('Copiado al portapapeles', 'ok');
  } catch {
    const area = document.createElement('textarea');
    area.value = texto;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
    toast('Copiado al portapapeles', 'ok');
  }
}

/** Texto corto para mostrar un valor EJSON en una tabla. */
export function textoValor(valor) {
  if (valor === null) return 'null';
  if (valor === undefined) return '';
  if (typeof valor === 'object') {
    if (valor.$oid) return `ObjectId('${valor.$oid}')`;
    if (valor.$date) {
      const fecha = new Date(valor.$date);
      return Number.isNaN(fecha.getTime())
        ? String(valor.$date)
        : `ISODate('${fecha.toISOString()}')`;
    }
    try {
      return JSON.stringify(valor);
    } catch {
      return String(valor);
    }
  }
  return String(valor);
}

/** Crea una tabla a partir de un array de documentos EJSON. */
export function crearTabla(documentos) {
  if (!Array.isArray(documentos) || documentos.length === 0) {
    return estadoVacio('No hay documentos para mostrar.');
  }

  const columnas = [];
  for (const doc of documentos) {
    if (!doc || typeof doc !== 'object') continue;
    for (const clave of Object.keys(doc)) {
      if (!columnas.includes(clave)) columnas.push(clave);
    }
  }

  const wrapper = document.createElement('div');
  wrapper.className = 'tabla-scroll';

  const tabla = document.createElement('table');
  tabla.className = 'tabla';

  const thead = document.createElement('thead');
  const filaHead = document.createElement('tr');
  for (const col of columnas) {
    const th = document.createElement('th');
    th.textContent = col;
    filaHead.appendChild(th);
  }
  thead.appendChild(filaHead);

  const tbody = document.createElement('tbody');
  for (const doc of documentos) {
    const tr = document.createElement('tr');
    for (const col of columnas) {
      const td = document.createElement('td');
      td.textContent = textoValor(doc ? doc[col] : undefined);
      if (typeof doc?.[col] === 'object' && doc?.[col] !== null) {
        td.classList.add('celda-json');
      }
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }

  tabla.append(thead, tbody);
  wrapper.appendChild(tabla);
  return wrapper;
}

export function estadoVacio(mensaje, detalle = '') {
  const div = document.createElement('div');
  div.className = 'estado-vacio';

  const icono = document.createElement('div');
  icono.className = 'estado-vacio-icono';
  icono.textContent = '◇';

  const p = document.createElement('p');
  p.textContent = mensaje;

  div.append(icono, p);

  if (detalle) {
    const small = document.createElement('small');
    small.textContent = detalle;
    div.appendChild(small);
  }

  return div;
}

function crearOverlay() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-fondo';
  overlay.setAttribute('role', 'presentation');
  return overlay;
}

function montarModal(overlay, dialogo) {
  overlay.appendChild(dialogo);
  document.body.appendChild(overlay);
  document.body.classList.add('modal-abierto');

  const cerrar = () => {
    overlay.remove();
    document.body.classList.remove('modal-abierto');
  };

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) cerrar();
  });

  const alEscape = (e) => {
    if (e.key === 'Escape') {
      cerrar();
      document.removeEventListener('keydown', alEscape);
    }
  };
  document.addEventListener('keydown', alEscape);

  return cerrar;
}

/** Modal informativo con un nodo o texto. */
export function mostrarInfo(titulo, contenido) {
  const overlay = crearOverlay();
  const dialogo = document.createElement('div');
  dialogo.className = 'modal';
  dialogo.setAttribute('role', 'dialog');
  dialogo.setAttribute('aria-modal', 'true');

  const header = document.createElement('div');
  header.className = 'modal-header';

  const h2 = document.createElement('h2');
  h2.textContent = titulo;

  const cerrarBtn = document.createElement('button');
  cerrarBtn.className = 'btn-icono';
  cerrarBtn.type = 'button';
  cerrarBtn.setAttribute('aria-label', 'Cerrar');
  cerrarBtn.textContent = '×';

  header.append(h2, cerrarBtn);

  const body = document.createElement('div');
  body.className = 'modal-cuerpo';
  if (contenido instanceof Node) {
    body.appendChild(contenido);
  } else {
    const p = document.createElement('p');
    p.textContent = String(contenido);
    body.appendChild(p);
  }

  const footer = document.createElement('div');
  footer.className = 'modal-acciones';
  const ok = document.createElement('button');
  ok.type = 'button';
  ok.className = 'btn btn-primario';
  ok.textContent = 'Cerrar';
  footer.appendChild(ok);

  dialogo.append(header, body, footer);
  const cerrar = montarModal(overlay, dialogo);

  cerrarBtn.addEventListener('click', cerrar);
  ok.addEventListener('click', cerrar);
  setTimeout(() => ok.focus(), 20);

  return { cerrar };
}

/**
 * Modal de confirmación para operaciones destructivas.
 * Devuelve una promesa que resuelve true si el usuario confirma.
 */
export function confirmar({
  titulo = 'Confirmar operación',
  mensaje = '',
  detalle = '',
  textoBoton = 'Confirmar',
  peligro = true,
  palabra = '',
} = {}) {
  return new Promise((resolve) => {
    const overlay = crearOverlay();
    const dialogo = document.createElement('div');
    dialogo.className = 'modal';
    dialogo.setAttribute('role', 'dialog');
    dialogo.setAttribute('aria-modal', 'true');

    const header = document.createElement('div');
    header.className = 'modal-header';

    const h2 = document.createElement('h2');
    h2.textContent = titulo;

    const cerrarBtn = document.createElement('button');
    cerrarBtn.className = 'btn-icono';
    cerrarBtn.type = 'button';
    cerrarBtn.setAttribute('aria-label', 'Cerrar');
    cerrarBtn.textContent = '×';

    header.append(h2, cerrarBtn);

    const body = document.createElement('div');
    body.className = 'modal-cuerpo';

    const p = document.createElement('p');
    p.textContent = mensaje;
    body.appendChild(p);

    if (detalle) {
      const pre = document.createElement('pre');
      pre.className = 'modal-detalle';
      pre.textContent = detalle;
      body.appendChild(pre);
    }

    let input = null;
    if (palabra) {
      const label = document.createElement('label');
      label.className = 'campo';
      const span = document.createElement('span');
      span.textContent = `Escribí "${palabra}" para confirmar`;
      input = document.createElement('input');
      input.type = 'text';
      input.autocomplete = 'off';
      label.append(span, input);
      body.appendChild(label);
    }

    const error = document.createElement('p');
    error.className = 'modal-error oculto';
    error.textContent = 'La palabra de confirmación no coincide.';
    body.appendChild(error);

    const footer = document.createElement('div');
    footer.className = 'modal-acciones';

    const cancelar = document.createElement('button');
    cancelar.type = 'button';
    cancelar.className = 'btn btn-secundario';
    cancelar.textContent = 'Cancelar';

    const aceptar = document.createElement('button');
    aceptar.type = 'button';
    aceptar.className = `btn ${peligro ? 'btn-peligro' : 'btn-primario'}`;
    aceptar.textContent = textoBoton;

    footer.append(cancelar, aceptar);
    dialogo.append(header, body, footer);

    const cerrar = montarModal(overlay, dialogo);

    const finalizar = (valor) => {
      cerrar();
      resolve(valor);
    };

    cerrarBtn.addEventListener('click', () => finalizar(false));
    cancelar.addEventListener('click', () => finalizar(false));
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) finalizar(false);
    });

    aceptar.addEventListener('click', () => {
      if (palabra && input && input.value.trim() !== palabra) {
        error.classList.remove('oculto');
        input.focus();
        return;
      }
      finalizar(true);
    });

    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') aceptar.click();
      });
      setTimeout(() => input.focus(), 30);
    } else {
      setTimeout(() => aceptar.focus(), 30);
    }
  });
}

/** Deshabilita un botón mientras se ejecuta una acción. */
export function bloquearBoton(boton, activo, textoCargando = 'Ejecutando…') {
  if (!boton) return;
  if (activo) {
    boton.dataset.textoOriginal = boton.textContent;
    boton.disabled = true;
    boton.textContent = textoCargando;
  } else {
    boton.disabled = false;
    boton.textContent = boton.dataset.textoOriginal || boton.textContent;
  }
}

export function debounce(fn, ms = 200) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

export function plural(n, singular, plural_) {
  return n === 1 ? singular : plural_;
}
