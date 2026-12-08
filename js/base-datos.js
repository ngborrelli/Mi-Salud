var App = window.App || {};

App.DB = {
  NOMBRE: 'glucosaMonitorDB',
  VERSION: 1,

  abrir: function () {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open(App.DB.NOMBRE, App.DB.VERSION);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains('usuarios')) {
          db.createObjectStore('usuarios', { keyPath: 'id', autoIncrement: true });
        }
        if (!db.objectStoreNames.contains('glucosa')) {
          var s = db.createObjectStore('glucosa', { keyPath: 'id', autoIncrement: true });
          s.createIndex('usuario', ['usuarioId', 'fecha'], { unique: false });
          s.createIndex('usuarioId', 'usuarioId', { unique: false });
        }
        if (!db.objectStoreNames.contains('presion')) {
          var s2 = db.createObjectStore('presion', { keyPath: 'id', autoIncrement: true });
          s2.createIndex('usuario', ['usuarioId', 'fecha'], { unique: false });
          s2.createIndex('usuarioId', 'usuarioId', { unique: false });
        }
      };
      req.onsuccess = function (e) { resolve(e.target.result); };
      req.onerror = function (e) { reject(e.target.error); };
    });
  },

  agregar: function (store, datos) {
    return App.DB.abrir().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, 'readwrite');
        var req = tx.objectStore(store).add(datos);
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
        tx.oncomplete = function () { db.close(); };
      });
    });
  },

  obtener: function (store, id) {
    return App.DB.abrir().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, 'readonly');
        var req = tx.objectStore(store).get(id);
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
        tx.oncomplete = function () { db.close(); };
      });
    });
  },

  obtenerTodos: function (store) {
    return App.DB.abrir().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, 'readonly');
        var req = tx.objectStore(store).getAll();
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
        tx.oncomplete = function () { db.close(); };
      });
    });
  },

  actualizar: function (store, datos) {
    return App.DB.abrir().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, 'readwrite');
        var req = tx.objectStore(store).put(datos);
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
        tx.oncomplete = function () { db.close(); };
      });
    });
  },

  eliminar: function (store, id) {
    return App.DB.abrir().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, 'readwrite');
        var req = tx.objectStore(store).delete(id);
        req.onsuccess = function () { resolve(); };
        req.onerror = function () { reject(req.error); };
        tx.oncomplete = function () { db.close(); };
      });
    });
  },

  obtenerPorIndice: function (store, indice, rango) {
    return App.DB.abrir().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, 'readonly');
        var idx = tx.objectStore(store).index(indice);
        var req = rango ? idx.getAll(rango) : idx.getAll();
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
        tx.oncomplete = function () { db.close(); };
      });
    });
  },

  eliminarPorRango: function (store, indice, rango) {
    return App.DB.abrir().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, 'readwrite');
        var os = tx.objectStore(store);
        var idx = os.index(indice);
        var cursorReq = idx.openCursor(rango);
        cursorReq.onsuccess = function (e) {
          var cursor = e.target.result;
          if (cursor) {
            os.delete(cursor.primaryKey);
            cursor.continue();
          }
        };
        tx.oncomplete = function () { db.close(); resolve(); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  },

  eliminarPorValor: function (store, indice, valor) {
    var rango = IDBKeyRange.only(valor);
    return App.DB.eliminarPorRango(store, indice, rango);
  },

  eliminarBatch: function (store, ids) {
    if (!ids || ids.length === 0) return Promise.resolve(0);
    return App.DB.abrir().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, 'readwrite');
        var os = tx.objectStore(store);
        ids.forEach(function (id) { os.delete(id); });
        tx.oncomplete = function () { db.close(); resolve(ids.length); };
        tx.onerror = function () { db.close(); reject(tx.error); };
      });
    });
  }
};
