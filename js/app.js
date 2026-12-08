var App = window.App || {};

App.iniciar = function () {

  function bind(id, evento, fn) {
    var el = document.getElementById(id);
    if (el) el.addEventListener(evento, fn);
  }

  function $$(sel) { return document.querySelectorAll(sel); }
  function $(id) { return document.getElementById(id); }

  var usuarioActualId = null;

  /* ==== VISTA USUARIOS ==== */
  function cargarUsuarios() {
    App.Usuario.listar().then(function (usuarios) {
      var cont = $('lista-usuarios');
      cont.innerHTML = '';
      if (!usuarios || usuarios.length === 0) {
        cont.innerHTML = '<p class="sin-datos">No hay usuarios. Crea el primero.</p>';
        return;
      }
      usuarios.forEach(function (u) {
        var btn = document.createElement('button');
        btn.className = 'btn-usuario';
        btn.setAttribute('data-id', u.id);
        btn.addEventListener('click', function () {
          seleccionarUsuario(u.id);
        });

        var avatar = document.createElement('span');
        avatar.className = 'usuario-avatar';
        avatar.setAttribute('aria-hidden', 'true');
        avatar.textContent = (u.nombre || '?').trim().charAt(0).toUpperCase();

        var nombre = document.createElement('span');
        nombre.className = 'usuario-nombre';
        nombre.textContent = u.nombre;

        var flecha = document.createElement('span');
        flecha.className = 'usuario-flecha';
        flecha.setAttribute('aria-hidden', 'true');
        flecha.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="m9 6 6 6-6 6"/></svg>';

        btn.appendChild(avatar);
        btn.appendChild(nombre);
        btn.appendChild(flecha);
        cont.appendChild(btn);
      });
    });
  }

  function seleccionarUsuario(id) {
    usuarioActualId = id;
    App.Usuario.guardarActualId(id);
    App.Usuario.obtener(id).then(function (u) {
      if (!u) return;
      $('nombre-usuario-actual').textContent = u.nombre;
      $('ajuste-nombre-usuario').textContent = u.nombre;
      $('titulo-cabecera').textContent = 'Mi Salud';
      App.UI.mostrarVista('vista-principal');
      cargarResumen();
    });
  }

  bind('btn-nuevo-usuario', 'click', function () {
    $('input-nombre-usuario').value = '';
    App.UI.mostrarVista('vista-nuevo-usuario');
  });

  bind('form-nuevo-usuario', 'submit', function (e) {
    e.preventDefault();
    var nombre = $('input-nombre-usuario').value.trim();
    if (!nombre) return;
    App.Usuario.crear(nombre).then(function () {
      App.UI.mostrarVista('vista-usuarios');
      cargarUsuarios();
    });
  });

  bind('btn-cambiar-usuario', 'click', function () {
    App.UI.mostrarVista('vista-usuarios');
    cargarUsuarios();
  });

  /* ==== NAVEGACION ==== */
  $$('.nav-item').forEach(function (item) {
    item.addEventListener('click', function () {
      var vista = this.getAttribute('data-vista');
      if (vista === 'vista-historial-glucosa') cargarHistorialGlucosa();
      if (vista === 'vista-historial-presion') cargarHistorialPresion();
      if (vista === 'vista-graficos') iniciarGraficos();
      App.UI.mostrarVista(vista);
    });
  });

  bind('btn-atras', 'click', function () {
    var dest = App.UI.vistaAnterior || 'vista-principal';
    App.UI.mostrarVista(dest);
    recargarVistaActual();
  });

  /* ==== ACCIONES RAPIDAS ==== */
  bind('btn-ir-glucosa', 'click', function () {
    $('input-glucosa-valor').value = '';
    $('input-glucosa-notas').value = '';
    $('input-glucosa-fecha').value = App.UI.ahoraISO();
    $$('#opciones-contexto .btn-opcion').forEach(function (b, i) { b.classList.toggle('activo', i === 0); });
    App.UI.mostrarVista('vista-registrar-glucosa');
  });

  bind('btn-ir-presion', 'click', function () {
    $('input-presion-sistolica').value = '';
    $('input-presion-diastolica').value = '';
    $('input-presion-pulso').value = '';
    $('input-presion-notas').value = '';
    $('input-presion-fecha').value = App.UI.ahoraISO();
    App.UI.mostrarVista('vista-registrar-presion');
  });

  /* ==== GRUPO BOTONES (opcion) ==== */
  document.querySelectorAll('.grupo-botones').forEach(function (grupo) {
    grupo.addEventListener('click', function (e) {
      var btn = e.target.closest('.btn-opcion');
      if (!btn) return;
      grupo.querySelectorAll('.btn-opcion').forEach(function (b) { b.classList.remove('activo'); });
      btn.classList.add('activo');
    });
  });

  /* ==== GUARDAR GLUCOSA ==== */
  bind('form-glucosa', 'submit', function (e) {
    e.preventDefault();
    var valor = $('input-glucosa-valor').value;
    if (!valor || Number(valor) < 20 || Number(valor) > 600) {
      App.UI.mostrarModal('Error', 'Ingresa un valor entre 20 y 600 mg/dL');
      return;
    }
    var contexto = 'desayuno';
    var activo = document.querySelector('#opciones-contexto .btn-opcion.activo');
    if (activo) contexto = activo.getAttribute('data-valor');
    var notas = $('input-glucosa-notas').value;
    var fecha = $('input-glucosa-fecha').value;
    if (!fecha) {
      App.UI.mostrarModal('Error', 'Selecciona la fecha y hora');
      return;
    }
    App.Glucosa.registrar(usuarioActualId, valor, contexto, notas, new Date(fecha).toISOString()).then(function () {
      App.Glucosa.limpiarViejos(usuarioActualId);
      App.UI.mostrarModal('Listo', 'Medición de glucosa guardada');
      App.UI.mostrarVista('vista-principal');
      cargarResumen();
    });
  });

  /* ==== GUARDAR PRESION ==== */
  bind('form-presion', 'submit', function (e) {
    e.preventDefault();
    var sist = $('input-presion-sistolica').value;
    var dias = $('input-presion-diastolica').value;
    var pulso = $('input-presion-pulso').value;
    if (!sist || !dias || !pulso) {
      App.UI.mostrarModal('Error', 'Completa todos los valores');
      return;
    }
    if (Number(sist) < 60 || Number(sist) > 250 || Number(dias) < 30 || Number(dias) > 180) {
      App.UI.mostrarModal('Error', 'Valores fuera de rango');
      return;
    }
    var notas = $('input-presion-notas').value;
    var fecha = $('input-presion-fecha').value;
    if (!fecha) {
      App.UI.mostrarModal('Error', 'Selecciona la fecha y hora');
      return;
    }
    App.Presion.registrar(usuarioActualId, sist, dias, pulso, notas, new Date(fecha).toISOString()).then(function () {
      App.Presion.limpiarViejos(usuarioActualId);
      App.UI.mostrarModal('Listo', 'Medición de presión guardada');
      App.UI.mostrarVista('vista-principal');
      cargarResumen();
    });
  });

  /* ==== RESUMEN ==== */
  function cargarResumen() {
    App.Glucosa.obtenerRecientes(usuarioActualId, 3).then(function (datos) {
      var c = $('resumen-glucosa');
      if (!datos || datos.length === 0) {
        c.innerHTML = '<p class="resumen-vacio">Sin mediciones de glucosa hoy</p>';
      } else {
        c.innerHTML = datos.map(function (r) {
          var ctx = App.Glucosa.CONTEXTOS[r.contexto] || '';
          return '<div class="resumen-item">' +
            '<div class="resumen-item-valor">' +
              '<span class="resumen-valor">' + r.valor + '</span>' +
              '<span class="resumen-unidad">mg/dL</span>' +
            '</div>' +
            '<div class="resumen-item-detalle">' +
              (ctx ? '<span class="resumen-contexto">' + App.UI.escapar(ctx) + '</span>' : '') +
              '<span class="resumen-fecha">' + App.UI.formatearFechaTarjeta(r.fecha) + '</span>' +
            '</div>' +
          '</div>';
        }).join('');
      }
    });
    App.Presion.obtenerRecientes(usuarioActualId, 3).then(function (datos) {
      var c = $('resumen-presion');
      if (!datos || datos.length === 0) {
        c.innerHTML = '<p class="resumen-vacio">Sin mediciones de presión hoy</p>';
      } else {
        c.innerHTML = datos.map(function (r) {
          return '<div class="resumen-item">' +
            '<div class="resumen-item-valor">' +
              '<span class="resumen-valor">' + r.sistolica + '/' + r.diastolica + '</span>' +
              '<span class="resumen-unidad">mmHg</span>' +
            '</div>' +
            '<div class="resumen-item-detalle">' +
              '<span class="resumen-contexto">Pulso ' + r.pulso + ' lpm</span>' +
              '<span class="resumen-fecha">' + App.UI.formatearFechaTarjeta(r.fecha) + '</span>' +
            '</div>' +
          '</div>';
        }).join('');
      }
    });
  }

  /* ==== HISTORIAL GLUCOSA ==== */
  function cargarHistorialGlucosa(desde, hasta) {
    App.Glucosa.listar(usuarioActualId, desde, hasta).then(function (datos) {
      datos.sort(function (a, b) { return b.fecha.localeCompare(a.fecha); });
      var cont = $('lista-glucosa');
      var sin = $('sin-glucosa');
      cont.innerHTML = '';
      if (!datos || datos.length === 0) {
        sin.hidden = false;
        return;
      }
      sin.hidden = true;
      datos.forEach(function (r) {
        cont.appendChild(App.UI.tarjetaGlucosa(r));
      });
    });
  }

  bind('btn-filtrar-glucosa', 'click', function () {
    var desde = $('filtro-glucosa-desde').value;
    var hasta = $('filtro-glucosa-hasta').value;
    if (desde) desde += 'T00:00:00.000Z';
    if (hasta) hasta += 'T23:59:59.999Z';
    cargarHistorialGlucosa(desde, hasta);
  });

  bind('btn-pdf-glucosa', 'click', function () {
    App.UI.mostrarVista('vista-pdf');
    var tipo = $('opciones-tipo-pdf');
    tipo.querySelectorAll('.btn-opcion').forEach(function (b) { b.classList.remove('activo'); });
    tipo.querySelector('[data-valor="glucosa"]').classList.add('activo');
  });

  bind('btn-grafico-glucosa', 'click', function () {
    $('select-tipo-grafico').value = 'glucosa';
    $('select-mes-grafico').value = App.UI.mesActualISO();
    App.UI.mostrarVista('vista-graficos');
    iniciarGraficos();
  });

  /* ==== HISTORIAL PRESION ==== */
  function cargarHistorialPresion(desde, hasta) {
    App.Presion.listar(usuarioActualId, desde, hasta).then(function (datos) {
      datos.sort(function (a, b) { return b.fecha.localeCompare(a.fecha); });
      var cont = $('lista-presion');
      var sin = $('sin-presion');
      cont.innerHTML = '';
      if (!datos || datos.length === 0) {
        sin.hidden = false;
        return;
      }
      sin.hidden = true;
      datos.forEach(function (r) {
        cont.appendChild(App.UI.tarjetaPresion(r));
      });
    });
  }

  bind('btn-filtrar-presion', 'click', function () {
    var desde = $('filtro-presion-desde').value;
    var hasta = $('filtro-presion-hasta').value;
    if (desde) desde += 'T00:00:00.000Z';
    if (hasta) hasta += 'T23:59:59.999Z';
    cargarHistorialPresion(desde, hasta);
  });

  bind('btn-pdf-presion', 'click', function () {
    App.UI.mostrarVista('vista-pdf');
    var tipo = $('opciones-tipo-pdf');
    tipo.querySelectorAll('.btn-opcion').forEach(function (b) { b.classList.remove('activo'); });
    tipo.querySelector('[data-valor="presion"]').classList.add('activo');
  });

  bind('btn-grafico-presion', 'click', function () {
    $('select-tipo-grafico').value = 'presion';
    $('select-mes-grafico').value = App.UI.mesActualISO();
    App.UI.mostrarVista('vista-graficos');
    iniciarGraficos();
  });

  function recargarVistaActual() {
    switch (App.UI.vistaActual) {
      case 'vista-historial-glucosa': cargarHistorialGlucosa(); cargarResumen(); break;
      case 'vista-historial-presion': cargarHistorialPresion(); cargarResumen(); break;
      case 'vista-principal': cargarResumen(); break;
    }
  }

  /* ==== ELIMINAR TARJETAS (delegacion) ==== */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.btn-eliminar-tarjeta');
    if (!btn || !usuarioActualId) return;
    var id = Number(btn.getAttribute('data-id'));
    var tipo = btn.getAttribute('data-tipo');
    App.UI.mostrarConfirmacion('Eliminar', '¿Eliminar esta medición?').then(function (ok) {
      if (!ok) return;
      var promesa = tipo === 'glucosa' ? App.Glucosa.eliminar(id) : App.Presion.eliminar(id);
      promesa.then(function () {
        recargarVistaActual();
      }).catch(function (err) {
        App.UI.mostrarModal('Error', 'No se pudo eliminar: ' + err.message);
      });
    });
  });

  /* ==== GRAFICOS ==== */
  function iniciarGraficos() {
    var mes = $('select-mes-grafico').value || App.UI.mesActualISO();
    var tipo = $('select-tipo-grafico').value || 'glucosa';
    if (usuarioActualId) {
      App.Graficos.actualizar(usuarioActualId, tipo, mes);
    }
  }

  bind('btn-actualizar-grafico', 'click', function () {
    iniciarGraficos();
  });

  bind('select-tipo-grafico', 'change', function () {
    iniciarGraficos();
  });

  bind('select-mes-grafico', 'change', function () {
    iniciarGraficos();
  });

  /* ==== PDF ==== */
  bind('form-pdf', 'submit', function (e) {
    e.preventDefault();
    var desde = $('pdf-desde').value;
    var hasta = $('pdf-hasta').value;
    if (!desde || !hasta) {
      App.UI.mostrarModal('Error', 'Selecciona el periodo');
      return;
    }
    var tipo = 'ambos';
    var activo = document.querySelector('#opciones-tipo-pdf .btn-opcion.activo');
    if (activo) tipo = activo.getAttribute('data-valor');

    App.Usuario.obtener(usuarioActualId).then(function (u) {
      var nombre = u ? u.nombre : 'Usuario';
      App.PDF.generar(usuarioActualId, tipo, desde, hasta, nombre).then(function () {
        App.UI.mostrarModal('Listo', 'PDF generado correctamente');
      }).catch(function (err) {
        App.UI.mostrarModal('Error', 'Error al generar PDF: ' + err.message);
      });
    });
  });

  /* ==== EXPORTAR ==== */
  bind('btn-exportar', 'click', function () {
    App.Exportar.exportar(usuarioActualId).then(function () {
      App.UI.mostrarModal('Listo', 'Datos exportados correctamente');
    }).catch(function (err) {
      App.UI.mostrarModal('Error', 'Error al exportar: ' + err.message);
    });
  });

  bind('btn-importar', 'click', function () {
    var input = $('input-importar');
    if (!input.files || input.files.length === 0) {
      App.UI.mostrarModal('Error', 'Selecciona un archivo primero');
      return;
    }
    App.Exportar.importar(usuarioActualId, input.files[0]).then(function (res) {
      App.UI.mostrarModal('Importación completa',
        'Se importaron ' + res.glucosa + ' mediciones de glucosa y ' + res.presion + ' de presión.');
      input.value = '';
    }).catch(function (err) {
      App.UI.mostrarModal('Error', err.message);
    });
  });

  /* ==== AJUSTES ==== */
  bind('btn-cambiar-nombre', 'click', function () {
    var nuevo = prompt('Nuevo nombre:');
    if (nuevo && nuevo.trim()) {
      App.Usuario.actualizarNombre(usuarioActualId, nuevo).then(function () {
        return App.Usuario.obtener(usuarioActualId);
      }).then(function (u) {
        $('ajuste-nombre-usuario').textContent = u.nombre;
        $('nombre-usuario-actual').textContent = u.nombre;
        App.UI.mostrarModal('Listo', 'Nombre actualizado');
      });
    }
  });

  bind('btn-eliminar-usuario', 'click', function () {
    App.UI.mostrarConfirmacion('Eliminar usuario',
      'Se eliminarán TODOS los datos de este usuario. Esta acción no se puede deshacer.')
      .then(function (ok) {
        if (!ok) return;
        App.Usuario.eliminar(usuarioActualId).then(function () {
          usuarioActualId = null;
          App.UI.mostrarVista('vista-usuarios');
          cargarUsuarios();
        });
      });
  });

  bind('btn-eliminar-todos', 'click', function () {
    if (!usuarioActualId) return;
    Promise.all([
      App.Glucosa.contarTodos(usuarioActualId),
      App.Presion.contarTodos(usuarioActualId)
    ]).then(function (conteos) {
      var total = conteos[0] + conteos[1];
      if (total === 0) {
        App.UI.mostrarModal('Sin datos', 'No hay registros que eliminar.');
        return;
      }
      App.UI.mostrarConfirmacion('Eliminar todos los datos',
        'Se eliminarán TODAS las mediciones (' + total + ' registros) de ' + $('ajuste-nombre-usuario').textContent + '. Esta acción no se puede deshacer.')
        .then(function (ok) {
          if (!ok) return;
          Promise.all([
            App.Glucosa.eliminarTodos(usuarioActualId),
            App.Presion.eliminarTodos(usuarioActualId)
          ]).then(function (resultados) {
            var borrados = resultados[0] + resultados[1];
            App.UI.mostrarModal('Listo', borrados + ' registros eliminados.').then(function () {
              recargarVistaActual();
            });
          });
        });
    });
  });

  /* ==== MODAL ==== */
  bind('modal-cerrar', 'click', function () {
    document.getElementById('modal').close();
  });

  document.getElementById('modal').addEventListener('close', function (e) {
    if (e.target === document.getElementById('modal')) { }
  });

  /* ==== INICIO ==== */
  var idGuardado = App.Usuario.obtenerActualId();
  if (idGuardado) {
    App.Usuario.obtener(idGuardado).then(function (u) {
      if (u) {
        seleccionarUsuario(idGuardado);
      } else {
        App.Usuario.limpiarActual();
        App.UI.mostrarVista('vista-usuarios');
        cargarUsuarios();
      }
    });
  } else {
    App.UI.mostrarVista('vista-usuarios');
    cargarUsuarios();
  }
};

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(function () {});
}

document.addEventListener('DOMContentLoaded', function () {
  App.iniciar();
});
