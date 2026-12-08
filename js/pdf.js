var App = window.App || {};

App.PDF = {
  generar: function (usuarioId, tipo, desde, hasta, nombreUsuario) {
    var promesas = [];
    var etiqueta = '';

    if (tipo === 'glucosa' || tipo === 'ambos') {
      promesas.push(App.Glucosa.listar(usuarioId, desde, hasta).then(function (d) {
        return { tipo: 'glucosa', datos: d };
      }));
      if (tipo === 'glucosa') etiqueta = 'Glucosa';
    }
    if (tipo === 'presion' || tipo === 'ambos') {
      promesas.push(App.Presion.listar(usuarioId, desde, hasta).then(function (d) {
        return { tipo: 'presion', datos: d };
      }));
      if (tipo === 'presion') etiqueta = 'Presión';
    }
    if (tipo === 'ambos') etiqueta = 'Glucosa y Presión';

    var self = this;
    return Promise.all(promesas).then(function (resultados) {
      self._armarPDF(resultados, desde, hasta, nombreUsuario, etiqueta);
    });
  },

  _armarPDF: function (resultados, desde, hasta, nombre, etiqueta) {
    var PDFLib = window.jspdf ? window.jspdf.jsPDF : null;
    if (!PDFLib) { App.UI.mostrarModal('Error', 'La libreria jsPDF no se cargo'); return; }
    var doc = new PDFLib();
    var paginaY = 20;

    function encabezado() {
      doc.setFontSize(18);
      doc.text('Mi Salud - Reporte de ' + etiqueta, 14, paginaY);
      paginaY += 8;
      doc.setFontSize(12);
      doc.text('Usuario: ' + nombre, 14, paginaY);
      paginaY += 6;
      doc.text('Periodo: ' + desde + ' a ' + hasta, 14, paginaY);
      paginaY += 6;
      doc.text('Generado: ' + new Date().toLocaleDateString('es-ES'), 14, paginaY);
      paginaY += 12;
    }

    function piePagina() {
      var totalPaginas = doc.internal.getNumberOfPages();
      for (var i = 1; i <= totalPaginas; i++) {
        doc.setPage(i);
        doc.setFontSize(10);
        doc.text('Página ' + i + ' de ' + totalPaginas, 14, 290);
      }
    }

    encabezado();

    resultados.forEach(function (grupo) {
      if (paginaY > 250) {
        doc.addPage();
        paginaY = 20;
      }

      if (grupo.tipo === 'glucosa') {
        doc.setFontSize(16);
        doc.text('Mediciones de Glucosa', 14, paginaY);
        paginaY += 8;

        var datos = grupo.datos.sort(function (a, b) { return b.fecha.localeCompare(a.fecha); });
        if (datos.length === 0) {
          doc.setFontSize(12);
          doc.text('Sin registros en este periodo.', 14, paginaY);
          paginaY += 8;
        } else {
          var body = datos.map(function (r) {
            var f = new Date(r.fecha);
            var fechaStr = f.toLocaleDateString('es-ES') + ' ' + f.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
            var ctx = App.Glucosa.CONTEXTOS[r.contexto] || r.contexto;
            return [fechaStr, String(r.valor), ctx, r.notas || '-'];
          });

          doc.autoTable({
            startY: paginaY,
            head: [['Fecha', 'Glucosa', 'Contexto', 'Notas']],
            body: body,
            theme: 'grid',
            headStyles: { fillColor: [26, 35, 126] },
            styles: { fontSize: 10 }
          });
          paginaY = doc.lastAutoTable.finalY + 12;
        }
      } else if (grupo.tipo === 'presion') {
        if (paginaY > 230) {
          doc.addPage();
          paginaY = 20;
        }

        doc.setFontSize(16);
        doc.text('Mediciones de Presión Arterial', 14, paginaY);
        paginaY += 8;

        var datos = grupo.datos.sort(function (a, b) { return b.fecha.localeCompare(a.fecha); });
        if (datos.length === 0) {
          doc.setFontSize(12);
          doc.text('Sin registros en este periodo.', 14, paginaY);
          paginaY += 8;
        } else {
          var body = datos.map(function (r) {
            var f = new Date(r.fecha);
            var fechaStr = f.toLocaleDateString('es-ES') + ' ' + f.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
            return [fechaStr, String(r.sistolica), String(r.diastolica), String(r.pulso), r.notas || '-'];
          });

          doc.autoTable({
            startY: paginaY,
            head: [['Fecha', 'Sistólica', 'Diastólica', 'Pulso', 'Notas']],
            body: body,
            theme: 'grid',
            headStyles: { fillColor: [183, 28, 28] },
            styles: { fontSize: 10 }
          });
          paginaY = doc.lastAutoTable.finalY + 12;
        }
      }
    });

    piePagina();
    doc.save('reporte-salud-' + desde + '-a-' + hasta + '.pdf');
  }
};
