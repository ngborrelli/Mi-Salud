var App = window.App || {};

App.UI = {
  vistaActual: null,
  vistaAnterior: null,

  mostrarVista: function (vistaId) {
    document.querySelectorAll('.vista').forEach(function (v) { v.classList.remove('activa'); });
    var vista = document.getElementById(vistaId);
    if (vista) {
      vista.classList.add('activa');
      this.vistaAnterior = this.vistaActual;
      this.vistaActual = vistaId;
    }

    var navItems = document.querySelectorAll('.nav-item');
    var mostrarNav = ['vista-principal', 'vista-historial-glucosa', 'vista-historial-presion', 'vista-graficos', 'vista-ajustes', 'vista-exportar'];
    var nav = document.getElementById('navegacion');
    if (nav) {
      nav.style.display = mostrarNav.indexOf(vistaId) !== -1 ? 'flex' : 'none';
    }

    var btnAtras = document.getElementById('btn-atras');
    if (btnAtras) {
      btnAtras.hidden = mostrarNav.indexOf(vistaId) !== -1;
    }

    navItems.forEach(function (item) {
      item.classList.toggle('activo', item.getAttribute('data-vista') === vistaId);
    });

    window.scrollTo(0, 0);
  },

  mostrarModal: function (titulo, mensaje) {
    var self = this;
    return new Promise(function (resolve) {
      var dialog = document.getElementById('modal');
      document.getElementById('modal-titulo').textContent = titulo;
      document.getElementById('modal-mensaje').textContent = mensaje;
      var cerrar = function () { dialog.close(); dialog.removeEventListener('close', cerrar); resolve(); };
      dialog.addEventListener('close', cerrar);
      dialog.showModal();
    });
  },

  mostrarConfirmacion: function (titulo, mensaje) {
    var self = this;
    return new Promise(function (resolve) {
      var dialog = document.getElementById('confirmacion');
      document.getElementById('confirmacion-titulo').textContent = titulo;
      document.getElementById('confirmacion-mensaje').textContent = mensaje;
      dialog.showModal();

      document.getElementById('confirmacion-si').onclick = function () { dialog.close(); resolve(true); };
      document.getElementById('confirmacion-no').onclick = function () { dialog.close(); resolve(false); };
    });
  },

  formatearFecha: function (iso) {
    var d = new Date(iso);
    return d.toLocaleDateString('es-ES', {
      day: 'numeric', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  },

  formatearFechaCorta: function (iso) {
    var d = new Date(iso);
    return d.toLocaleDateString('es-ES', {
      day: 'numeric', month: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  },

  formatearFechaTarjeta: function (iso) {
    var d = new Date(iso);
    return d.toLocaleDateString('es-ES', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  },

  escapar: function (texto) {
    var div = document.createElement('div');
    div.textContent = texto == null ? '' : String(texto);
    return div.innerHTML;
  },

  limpiarLista: function (id) {
    var cont = document.getElementById(id);
    if (cont) cont.innerHTML = '';
  },

  botonEliminar: function (tipo, id) {
    return '<button class="btn-eliminar-tarjeta" type="button" data-tipo="' + tipo + '" data-id="' + id + '" aria-label="Eliminar medición">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
        '<path d="M3.5 6.5h17"/>' +
        '<path d="M8.5 6.5v-2a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v2"/>' +
        '<path d="M18.8 6.5 17.9 19a2 2 0 0 1-2 1.9H8.1a2 2 0 0 1-2-1.9L5.2 6.5"/>' +
        '<path d="M10 10.5v6M14 10.5v6"/>' +
      '</svg>' +
    '</button>';
  },

  tarjetaGlucosa: function (r) {
    var div = document.createElement('article');
    div.className = 'tarjeta tarjeta-glucosa';
    var ctxLabel = App.Glucosa.CONTEXTOS[r.contexto] || r.contexto || '';
    var ctx = ctxLabel ? '<span class="tarjeta-contexto">' + App.UI.escapar(ctxLabel) + '</span>' : '';
    var notas = r.notas ? '<p class="tarjeta-notas">' + App.UI.escapar(r.notas) + '</p>' : '';
    div.innerHTML =
      '<div class="tarjeta-cabecera">' +
        '<span class="tarjeta-fecha">' + App.UI.formatearFechaTarjeta(r.fecha) + '</span>' +
        App.UI.botonEliminar('glucosa', r.id) +
      '</div>' +
      '<div class="tarjeta-cuerpo">' +
        '<div class="tarjeta-valor"><span>' + r.valor + '</span><span class="tarjeta-unidad">mg/dL</span></div>' +
        ctx +
      '</div>' +
      notas;
    return div;
  },

  tarjetaPresion: function (r) {
    var div = document.createElement('article');
    div.className = 'tarjeta tarjeta-presion';
    var notas = r.notas ? '<p class="tarjeta-notas">' + App.UI.escapar(r.notas) + '</p>' : '';
    div.innerHTML =
      '<div class="tarjeta-cabecera">' +
        '<span class="tarjeta-fecha">' + App.UI.formatearFechaTarjeta(r.fecha) + '</span>' +
        App.UI.botonEliminar('presion', r.id) +
      '</div>' +
      '<div class="tarjeta-cuerpo">' +
        '<div class="tarjeta-valor"><span>' + r.sistolica + '/' + r.diastolica + '</span><span class="tarjeta-unidad">mmHg</span></div>' +
        '<span class="tarjeta-detalles">Pulso ' + r.pulso + ' lpm</span>' +
      '</div>' +
      notas;
    return div;
  },

  hoyISO: function () {
    var d = new Date();
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  },

  ahoraISO: function () {
    var d = new Date();
    var offset = d.getTimezoneOffset();
    var local = new Date(d.getTime() - offset * 60000);
    return local.toISOString().slice(0, 16);
  },

  mesActualISO: function () {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  },

  inicioMes: function (anio, mes) {
    return anio + '-' + mes + '-01T00:00:00.000Z';
  },

  finMes: function (anio, mes) {
    var d = new Date(anio, mes, 0);
    return anio + '-' + mes + '-' + String(d.getDate()).padStart(2, '0') + 'T23:59:59.999Z';
  }
};
