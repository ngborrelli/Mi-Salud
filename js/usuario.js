var App = window.App || {};

App.Usuario = {
  CLAVE: 'usuario-actual',

  crear: function (nombre) {
    return App.DB.agregar('usuarios', { nombre: nombre.trim(), creadoEn: new Date().toISOString() });
  },

  listar: function () {
    return App.DB.obtenerTodos('usuarios');
  },

  obtener: function (id) {
    return App.DB.obtener('usuarios', id);
  },

  actualizarNombre: function (id, nombre) {
    var self = this;
    return this.obtener(id).then(function (u) {
      if (!u) throw new Error('Usuario no encontrado');
      u.nombre = nombre.trim();
      return App.DB.actualizar('usuarios', u);
    });
  },

  eliminar: function (id) {
    var p1 = App.DB.eliminarPorValor('glucosa', 'usuarioId', id);
    var p2 = App.DB.eliminarPorValor('presion', 'usuarioId', id);
    var p3 = App.DB.eliminar('usuarios', id);
    var self = this;
    return Promise.all([p1, p2, p3]).then(function () {
      if (self.obtenerActualId() === id) self.limpiarActual();
    });
  },

  guardarActualId: function (id) {
    try { localStorage.setItem(this.CLAVE, String(id)); } catch (e) {}
  },

  obtenerActualId: function () {
    var v = null;
    try { v = localStorage.getItem(this.CLAVE); } catch (e) {}
    return v ? Number(v) : null;
  },

  limpiarActual: function () {
    try { localStorage.removeItem(this.CLAVE); } catch (e) {}
  }
};
