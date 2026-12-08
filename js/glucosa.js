var App = window.App || {};

App.Glucosa = {
  CONTEXTOS: {
    desayuno: 'Antes del desayuno',
    almuerzo: 'Antes del almuerzo',
    cena: 'Antes de la cena'
  },

  registrar: function (usuarioId, valor, contexto, notas, fecha) {
    return App.DB.agregar('glucosa', {
      usuarioId: usuarioId,
      valor: Number(valor),
      contexto: contexto || 'otros',
      notas: notas || '',
      fecha: fecha || new Date().toISOString()
    });
  },

  listar: function (usuarioId, desde, hasta) {
    if (desde && hasta) {
      var rango = IDBKeyRange.bound([usuarioId, desde], [usuarioId, hasta + '\uffff']);
      return App.DB.obtenerPorIndice('glucosa', 'usuario', rango);
    }
    return App.DB.obtenerPorIndice('glucosa', 'usuarioId', IDBKeyRange.only(usuarioId));
  },

  obtenerRecientes: function (usuarioId, limite) {
    limite = limite || 5;
    return this.listar(usuarioId).then(function (datos) {
      datos.sort(function (a, b) { return b.fecha.localeCompare(a.fecha); });
      return datos.slice(0, limite);
    });
  },

  eliminar: function (id) {
    return App.DB.eliminar('glucosa', id);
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
      return App.DB.eliminarBatch('glucosa', ids);
    });
  },

  contarTodos: function (usuarioId) {
    return this.listar(usuarioId).then(function (datos) { return datos.length; });
  },

  eliminarTodos: function (usuarioId) {
    var self = this;
    return self.listar(usuarioId).then(function (datos) {
      var ids = datos.map(function (r) { return r.id; });
      return App.DB.eliminarBatch('glucosa', ids);
    });
  }
};
