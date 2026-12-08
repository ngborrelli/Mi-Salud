var App = window.App || {};

App.Presion = {
  registrar: function (usuarioId, sistolica, diastolica, pulso, notas, fecha) {
    return App.DB.agregar('presion', {
      usuarioId: usuarioId,
      sistolica: Number(sistolica),
      diastolica: Number(diastolica),
      pulso: Number(pulso),
      notas: notas || '',
      fecha: fecha || new Date().toISOString()
    });
  },

  listar: function (usuarioId, desde, hasta) {
    if (desde && hasta) {
      var rango = IDBKeyRange.bound([usuarioId, desde], [usuarioId, hasta + '\uffff']);
      return App.DB.obtenerPorIndice('presion', 'usuario', rango);
    }
    return App.DB.obtenerPorIndice('presion', 'usuarioId', IDBKeyRange.only(usuarioId));
  },

  obtenerRecientes: function (usuarioId, limite) {
    limite = limite || 5;
    return this.listar(usuarioId).then(function (datos) {
      datos.sort(function (a, b) { return b.fecha.localeCompare(a.fecha); });
      return datos.slice(0, limite);
    });
  },

  eliminar: function (id) {
    return App.DB.eliminar('presion', id);
  },

  contarAntiguos: function (usuarioId) {
    var corte = new Date();
    corte.setFullYear(corte.getFullYear() - 1);
    return this.listar(usuarioId).then(function (datos) {
      return datos.filter(function (r) { return new Date(r.fecha) < corte; }).length;
    });
  },

  limpiarViejos: function (usuarioId) {
    var corte = new Date();
    corte.setFullYear(corte.getFullYear() - 1);
    var self = this;
    return self.listar(usuarioId).then(function (datos) {
      var ids = datos.filter(function (r) { return new Date(r.fecha) < corte; }).map(function (r) { return r.id; });
      return App.DB.eliminarBatch('presion', ids);
    });
  },

  contarTodos: function (usuarioId) {
    return this.listar(usuarioId).then(function (datos) { return datos.length; });
  },

  eliminarTodos: function (usuarioId) {
    var self = this;
    return self.listar(usuarioId).then(function (datos) {
      var ids = datos.map(function (r) { return r.id; });
      return App.DB.eliminarBatch('presion', ids);
    });
  }
};
