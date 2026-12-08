var App = window.App || {};

App.Graficos = {
  _chart: null,
  _fuente: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  _texto: '#5B647C',
  _textoTenue: '#8A93A9',
  _grilla: 'rgba(26, 35, 126, 0.07)',

  _opcionesBase: function (unidad) {
    var fuente = this._fuente;
    return {
      responsive: true,
      maintainAspectRatio: true,
      aspectRatio: 1.55,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 8,
            boxHeight: 8,
            padding: 16,
            color: this._texto,
            font: { size: 13, family: fuente, weight: '600' }
          }
        },
        tooltip: {
          backgroundColor: 'rgba(26, 35, 126, 0.95)',
          titleColor: '#FFFFFF',
          bodyColor: 'rgba(255, 255, 255, 0.92)',
          padding: 12,
          cornerRadius: 12,
          boxPadding: 4,
          titleFont: { size: 13, family: fuente, weight: '600' },
          bodyFont: { size: 13, family: fuente },
          filter: function (item) {
            return item.parsed.y !== null && item.parsed.y !== undefined;
          },
          callbacks: {
            label: function (item) {
              var unidadItem = item.dataset.unidad || unidad;
              return '  ' + item.dataset.label + ': ' + item.parsed.y + ' ' + unidadItem;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: this._textoTenue,
            font: { size: 12, family: fuente },
            maxRotation: 0,
            autoSkipPadding: 12
          }
        },
        y: {
          beginAtZero: false,
          grace: '8%',
          grid: { color: this._grilla },
          border: { display: false },
          ticks: {
            color: this._textoTenue,
            font: { size: 12, family: fuente },
            padding: 8
          }
        }
      },
      elements: {
        line: { borderWidth: 2.5, tension: 0.35 },
        point: {
          radius: 4,
          hoverRadius: 7,
          borderWidth: 2,
          hoverBorderWidth: 3,
          backgroundColor: '#FFFFFF'
        }
      }
    };
  },

  actualizar: function (usuarioId, tipo, mes) {
    var partes = mes.split('-');
    var anio = partes[0];
    var mesNum = partes[1];
    var inicio = anio + '-' + mesNum + '-01T00:00:00.000Z';
    var finDate = new Date(anio, mesNum, 0);
    var fin = anio + '-' + mesNum + '-' + String(finDate.getDate()).padStart(2, '0') + 'T23:59:59.999Z';

    var promesa = tipo === 'glucosa'
      ? App.Glucosa.listar(usuarioId, inicio, fin)
      : App.Presion.listar(usuarioId, inicio, fin);

    var self = this;
    return promesa.then(function (datos) {
      datos.sort(function (a, b) { return a.fecha.localeCompare(b.fecha); });

      var ctx = document.getElementById('canvas-grafico');
      if (!ctx) return;

      var sinDatos = document.getElementById('sin-datos-grafico');
      var contenedor = document.getElementById('contenedor-grafico');
      if (datos.length === 0) {
        sinDatos.hidden = false;
        if (contenedor) contenedor.hidden = true;
        if (self._chart) { self._chart.destroy(); self._chart = null; }
        return;
      }
      sinDatos.hidden = true;
      if (contenedor) contenedor.hidden = false;

      if (tipo === 'glucosa') {
        var grupos = {};
        var etiquetasUnicas = [];
        datos.forEach(function (r) {
          var d = new Date(r.fecha);
          var lbl = d.getDate() + '/' + (d.getMonth() + 1);
          if (etiquetasUnicas.indexOf(lbl) === -1) etiquetasUnicas.push(lbl);
          if (!grupos[r.contexto]) grupos[r.contexto] = {};
          grupos[r.contexto][lbl] = r.valor;
        });

        var coloresCtx = {
          desayuno: { borde: '#E65100', fondo: 'rgba(230, 81, 0, 0.08)' },
          almuerzo: { borde: '#2E7D32', fondo: 'rgba(46, 125, 50, 0.08)' },
          cena: { borde: '#6A1B9A', fondo: 'rgba(106, 27, 154, 0.08)' }
        };

        var conjuntos = [];
        Object.keys(App.Glucosa.CONTEXTOS).forEach(function (nombreCtx) {
          if (!grupos[nombreCtx]) return;
          var data = etiquetasUnicas.map(function (l) {
            return grupos[nombreCtx][l] !== undefined ? grupos[nombreCtx][l] : null;
          });
          var c = coloresCtx[nombreCtx] || { borde: self._texto, fondo: 'rgba(91, 100, 124, 0.08)' };
          conjuntos.push({
            label: App.Glucosa.CONTEXTOS[nombreCtx],
            data: data,
            borderColor: c.borde,
            backgroundColor: c.fondo,
            pointBorderColor: c.borde,
            fill: true,
            spanGaps: true
          });
        });

        if (self._chart) self._chart.destroy();
        self._chart = new Chart(ctx, {
          type: 'line',
          data: { labels: etiquetasUnicas, datasets: conjuntos },
          options: self._opcionesBase('mg/dL')
        });
        return;
      }

      var sistolicas = datos.map(function (r) { return r.sistolica; });
      var diastolicas = datos.map(function (r) { return r.diastolica; });
      var pulsos = datos.map(function (r) { return r.pulso; });
      var labels = datos.map(function (r) {
        var d = new Date(r.fecha);
        return d.getDate() + '/' + (d.getMonth() + 1);
      });

      if (self._chart) self._chart.destroy();

      self._chart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [
            {
              label: 'Sistólica',
              data: sistolicas,
              unidad: 'mmHg',
              borderColor: '#C62828',
              backgroundColor: 'rgba(198, 40, 40, 0.1)',
              pointBorderColor: '#C62828'
            },
            {
              label: 'Diastólica',
              data: diastolicas,
              unidad: 'mmHg',
              borderColor: '#1565C0',
              backgroundColor: 'rgba(21, 101, 192, 0.1)',
              pointBorderColor: '#1565C0'
            },
            {
              label: 'Pulso',
              data: pulsos,
              unidad: 'lpm',
              borderColor: '#2E7D32',
              backgroundColor: 'rgba(46, 125, 50, 0.1)',
              pointBorderColor: '#2E7D32',
              borderDash: [5, 5]
            }
          ]
        },
        options: self._opcionesBase('mmHg / lpm')
      });
    });
  }
};
