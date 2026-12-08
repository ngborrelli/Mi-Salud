var App = window.App || {};

App.Exportar = {
  exportar: function (usuarioId) {
    var promesaG = App.Glucosa.listar(usuarioId);
    var promesaP = App.Presion.listar(usuarioId);
    var promesaU = App.Usuario.obtener(usuarioId);

    return Promise.all([promesaG, promesaP, promesaU]).then(function (resultados) {
      var datos = {
        version: '1.0',
        exportadoEn: new Date().toISOString(),
        usuario: resultados[2] ? resultados[2].nombre : 'Usuario',
        glucosa: resultados[0],
        presion: resultados[1]
      };
      var blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'mi-salud-export-' + (resultados[2] ? resultados[2].nombre : 'datos') + '.json';
      a.click();
      URL.revokeObjectURL(url);
      return true;
    });
  },

  importar: function (usuarioId, archivo) {
    return new Promise(function (resolve, reject) {
      var lector = new FileReader();
      lector.onload = function (e) {
        try {
          var datos = JSON.parse(e.target.result);
          if (!datos.glucosa || !datos.presion) {
            reject(new Error('Formato de archivo inválido'));
            return;
          }
          var promesas = [];
          var ahora = Date.now();
          var haceUnAno = ahora - 365 * 24 * 60 * 60 * 1000;

          datos.glucosa.forEach(function (r) {
            var f = new Date(r.fecha).getTime();
            if (f > haceUnAno) {
              promesas.push(App.DB.agregar('glucosa', {
                usuarioId: usuarioId,
                valor: r.valor,
                contexto: r.contexto || 'otros',
                notas: r.notas || '',
                fecha: r.fecha
              }));
            }
          });

          datos.presion.forEach(function (r) {
            var f = new Date(r.fecha).getTime();
            if (f > haceUnAno) {
              promesas.push(App.DB.agregar('presion', {
                usuarioId: usuarioId,
                sistolica: r.sistolica,
                diastolica: r.diastolica,
                pulso: r.pulso,
                notas: r.notas || '',
                fecha: r.fecha
              }));
            }
          });

          Promise.all(promesas).then(function () {
            resolve({ glucosa: datos.glucosa.length, presion: datos.presion.length });
          }).catch(reject);
        } catch (err) {
          reject(new Error('Error al leer el archivo: ' + err.message));
        }
      };
      lector.onerror = function () { reject(new Error('Error al leer el archivo')); };
      lector.readAsText(archivo);
    });
  }
};
