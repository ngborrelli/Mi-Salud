[README.md](https://github.com/user-attachments/files/36057513/README.md)
<p align="center">
  <img src="icons/icon-192.png" width="96" height="96" alt="Icono de Mi Salud">
</p>

<h1 align="center">Mi Salud</h1>

<p align="center">
  Medidor personal de <strong>glucosa</strong> y <strong>presión arterial</strong><br>
  PWA minimalista, sin backend y 100&nbsp;% local
</p>

<p align="center">
  <img alt="PWA" src="https://img.shields.io/badge/PWA-instalable-1A237E?style=flat-square">
  <img alt="Vanilla JS" src="https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=000">
  <img alt="IndexedDB" src="https://img.shields.io/badge/IndexedDB-local-1565C0?style=flat-square">
  <img alt="Sin backend" src="https://img.shields.io/badge/sin-backend-2E7D32?style=flat-square">
</p>

**Mi Salud** es una aplicación web progresiva (PWA) para registrar mediciones de glucosa en sangre y presión arterial. Funciona directamente en el navegador, se puede instalar como una app y guarda todos los datos en el propio dispositivo mediante IndexedDB: no hay cuentas, servidores ni sincronización en la nube.

> ⚠️ **Aviso:** esta aplicación es una herramienta de registro personal. No sustituye el diagnóstico, tratamiento ni el consejo de un profesional de la salud.

---

## Tabla de contenidos

- [Características](#características)
- [Cómo usar la aplicación](#cómo-usar-la-aplicación)
  - [Primer inicio: crear un usuario](#primer-inicio-crear-un-usuario)
  - [Pantalla de inicio](#pantalla-de-inicio)
  - [Registrar glucosa](#registrar-glucosa)
  - [Registrar presión arterial](#registrar-presión-arterial)
  - [Historial y filtros](#historial-y-filtros)
  - [Gráficos mensuales](#gráficos-mensuales)
  - [Generar un PDF](#generar-un-pdf)
  - [Exportar e importar datos](#exportar-e-importar-datos)
  - [Ajustes](#ajustes)
- [Instalar como aplicación](#instalar-como-aplicación)
- [Tus datos y privacidad](#tus-datos-y-privacidad)
- [Detalle técnico](#detalle-técnico)
  - [Stack tecnológico](#stack-tecnológico)
  - [Arquitectura](#arquitectura)
  - [Estructura del proyecto](#estructura-del-proyecto)
  - [Modelo de datos](#modelo-de-datos)
  - [Flujo de una medición](#flujo-de-una-medición)
  - [Fechas y zonas horarias](#fechas-y-zonas-horarias)
  - [Gráficos](#gráficos)
  - [Generación de PDF](#generación-de-pdf)
  - [Exportación e importación](#exportación-e-importación)
  - [PWA y service worker](#pwa-y-service-worker)
  - [Accesibilidad y diseño](#accesibilidad-y-diseño)
  - [Retención de datos](#retención-de-datos)
  - [Compatibilidad](#compatibilidad)
- [Desarrollo local](#desarrollo-local)
- [Despliegue en GitHub Pages](#despliegue-en-github-pages)
- [Datos de ejemplo](#datos-de-ejemplo)
- [Limitaciones conocidas](#limitaciones-conocidas)
- [Solución de problemas](#solución-de-problemas)
- [Créditos y licencia](#créditos-y-licencia)

---

## Características

| Función | Descripción |
| --- | --- |
| 👤 **Múltiples usuarios** | Cada persona tiene su propio perfil y sus mediciones quedan aisladas. |
| 🩸 **Glucosa** | Valor en mg/dL, contexto de la medición, notas y fecha/hora. |
| ❤️ **Presión arterial** | Sistólica, diastólica, pulso, notas y fecha/hora. |
| 🏠 **Resumen rápido** | Las 3 mediciones más recientes de cada tipo en la pantalla de inicio. |
| 📅 **Historial filtrable** | Consulta por rango de fechas en ambas mediciones. |
| 📈 **Gráficos mensuales** | Líneas por contexto (glucosa) o por sistólica/diastólica/pulso (presión). |
| 🧾 **PDF** | Reportes de glucosa, presión o ambos en un periodo. |
| 💾 **Exportar / importar** | Copia de seguridad y restauración en JSON, sin servicios externos. |
| 📱 **PWA** | Instalable, con funcionamiento offline tras la primera visita. |
| ♿ **Accesible** | Navegación por teclado, lectores de pantalla, objetivos táctiles de 48 px y tipografía base de 18 px. |

---

## Cómo usar la aplicación

La app está pensada para móvil, pero funciona igual en escritorio. La navegación principal está en la barra inferior: **Inicio**, **Glucosa**, **Presión**, **Gráficos**, **Exportar** y **Ajustes**.

### Primer inicio: crear un usuario

Al abrir la app por primera vez verás la pantalla **“¿Quién eres?”**.

1. Pulsa **Añadir usuario**.
2. Escribe el nombre y pulsa **Guardar**.
3. Selecciona el perfil creado. La app recordará ese usuario en este dispositivo y abrirá directamente su inicio en las próximas visitas.

Para cambiar de persona, entra en **Inicio → Cambiar usuario**. La pantalla de selección muestra un avatar con la inicial y el nombre de cada perfil.

> Los usuarios y sus mediciones son independientes. Eliminar un usuario borra también todas sus mediciones.

### Pantalla de inicio

El inicio muestra:

- Un saludo con el nombre del usuario actual.
- Dos acciones rápidas: **Nueva glucosa** y **Nueva presión**.
- El **Resumen** con las **3 mediciones más recientes** de glucosa y de presión, indicando valor, unidad, contexto o pulso y fecha.

Los datos se actualizan automáticamente al guardar o eliminar una medición.

### Registrar glucosa

1. Pulsa **Nueva glucosa** en la pantalla de inicio.
2. Introduce el valor en **mg/dL** (entre 20 y 600).
3. Elige el **contexto**:
   - Antes del desayuno
   - Antes del almuerzo
   - Antes de la cena
4. Añade **notas** si lo deseas.
5. Ajusta la **fecha y hora** (viene precargada con el momento actual).
6. Pulsa **Guardar medición**.

Verás el cartel **“Medición de glucosa guardada”** y volverás al inicio con el resumen actualizado.

> Al guardar se eliminan automáticamente las mediciones de glucosa de ese usuario con más de **12 meses** de antigüedad (ver [Retención de datos](#retención-de-datos)).

### Registrar presión arterial

1. Pulsa **Nueva presión**.
2. Completa:
   - **Sistólica** (mmHg): 60–250.
   - **Diastólica** (mmHg): 30–180.
   - **Pulso** (lpm): 30–220.
3. Añade **notas** opcionales y ajusta la **fecha y hora**.
4. Pulsa **Guardar medición**.

Se muestra el cartel **“Medición de presión guardada”** y el inicio se actualiza.

### Historial y filtros

Cada pestaña (**Glucosa** y **Presión**) muestra todas las mediciones del usuario, de la más reciente a la más antigua. Cada tarjeta incluye:

- Fecha y hora.
- Valor y unidad (o sistólica/diastólica y pulso).
- Contexto o pulso.
- Notas, si las hay.
- Botón **Eliminar** (icono de papelera).

**Filtrar por fechas:**

1. Indica **Desde** y **Hasta** con el selector de fecha.
2. Pulsa **Filtrar**.

El rango es inclusivo (incluye el día completo de ambas fechas). Para volver a ver todo, borra una o ambas fechas y pulsa **Filtrar**.

Al eliminar una medición se pide confirmación (**Sí / No**). La acción no se puede deshacer.

### Gráficos mensuales

1. Entra en **Gráficos** en la barra inferior.
2. Elige el **tipo**: Glucosa o Presión arterial.
3. Elige el **mes**.
4. Pulsa **Actualizar gráfico** (también se actualiza al cambiar las opciones).

- **Glucosa:** una línea por contexto (antes del desayuno, del almuerzo y de la cena).
- **Presión:** líneas de sistólica, diastólica y pulso; el pulso se dibuja con trazo discontinuo.

Si el mes no tiene datos, se muestra el mensaje **“No hay datos para este periodo”** en lugar del gráfico.

### Generar un PDF

Puedes llegar de dos formas:

- Desde el historial de glucosa o presión, pulsa **PDF** (se preselecciona el tipo correspondiente).
- O directamente desde la vista **Generar PDF**.

Luego:

1. Elige el tipo: **Glucosa**, **Presión** o **Ambos**.
2. Indica **Desde** y **Hasta**.
3. Pulsa **Generar PDF**.

El archivo se genera en el dispositivo con el nombre `reporte-salud-<desde>-a-<hasta>.pdf` e incluye encabezado con usuario y periodo, tablas con las mediciones y numeración de páginas. El PDF se genera localmente; no se sube a ningún servidor.

### Exportar e importar datos

En la pestaña **Exportar**:

- **Exportar mis datos:** descarga un archivo JSON llamado `mi-salud-export-<nombre>.json` con el usuario, todas sus mediciones de glucosa y de presión, la versión del formato y la fecha de exportación.
- **Importar datos:** selecciona un archivo JSON exportado antes y pulsa **Importar datos**. Las mediciones se **agregan al usuario actual** (no se reemplazan) y solo se importan los registros de los **últimos 12 meses**.

> La importación **no deduplica**. Si importas dos veces el mismo archivo, las mediciones recientes se duplicarán.

**Cuándo exportar:** antes de borrar datos del navegador, cambiar de dispositivo o hacer una limpieza. Es la única copia de seguridad que existe, ya que no hay nube.

### Ajustes

- **Cambiar nombre:** abre un cuadro de texto para actualizar el nombre del usuario actual.
- **Eliminar usuario:** borra el perfil y **todas** sus mediciones (pide confirmación).
- **Eliminar todos los datos:** borra todas las mediciones del usuario actual pero conserva el perfil (pide confirmación e indica cuántos registros se eliminarán).
- **Acerca de:** muestra la versión de la app y recuerda que los datos se almacenan en el dispositivo.

---

## Instalar como aplicación

La app se puede instalar para usarla a pantalla completa y sin conexión.

- **Chrome / Edge en escritorio:** icono de instalación en la barra de direcciones o menú **⋮ → Instalar Mi Salud**.
- **Android (Chrome):** menú **⋮ → Instalar aplicación** o **Añadir a pantalla de inicio**.
- **iPhone / iPad (Safari):** botón **Compartir → Añadir a pantalla de inicio**.

Tras la primera visita, el service worker guarda los archivos necesarios y la app funciona **offline**. Los datos siguen guardados en el dispositivo.

> En iOS, las PWA tienen algunas limitaciones impuestas por el sistema (por ejemplo, el almacenamiento puede borrarse si se elimina la app o se limpia Safari). Exporta tus datos con regularidad.

---

## Tus datos y privacidad

- Todos los datos se guardan en **IndexedDB**, dentro del navegador y del dispositivo.
- El usuario activo se recuerda en **localStorage** (`usuario-actual`).
- **No hay servidor, cuentas, cookies, analíticas ni peticiones a servicios externos.** Las librerías (Chart.js, jsPDF) están incluidas en el repositorio.
- Los datos están **aislados por origen**: `http://localhost:8080`, `https://usuario.github.io/...` y cualquier otro origen son almacenamientos distintos.
- Si borras los datos del sitio desde el navegador, **se pierden los registros**. Exporta antes.
- Los archivos exportados y los PDF se generan en el propio dispositivo; compártelos con cuidado porque contienen información de salud.

---

## Detalle técnico

### Stack tecnológico

| Capa | Tecnología |
| --- | --- |
| Interfaz | HTML5 semántico + CSS3 con variables personalizadas |
| Lógica | JavaScript vanilla (sin frameworks ni build) |
| Persistencia | IndexedDB (`glucosaMonitorDB`) + localStorage |
| Gráficos | [Chart.js](https://www.chartjs.org/) **4.4.7** (incluida en `lib/`) |
| PDF | [jsPDF](https://github.com/parallax/jsPDF) **2.5.2** + [AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable) **3.8.3** (incluidas en `lib/`) |
| PWA | Web App Manifest + service worker con caché *cache-first* |
| Despliegue | Cualquier hosting estático (rutas relativas, compatible con GitHub Pages) |

No hay `package.json`, `node_modules`, bundler ni proceso de compilación. El sitio se sirve tal cual.

### Arquitectura

La aplicación sigue un patrón sencillo de módulos globales. Cada archivo agrega un objeto al espacio de nombres `window.App` y `app.js` conecta la interfaz con la lógica:

```
Eventos DOM (app.js)
        │
        ├──► App.Usuario   → perfiles
        ├──► App.Glucosa   ─┐
        ├──► App.Presion   ─┼──► App.DB (IndexedDB)
        ├──► App.Exportar  ─┤
        ├──► App.PDF       ─┘
        ├──► App.Graficos  ───► Chart.js
        └──► App.UI        ───► vistas, tarjetas, diálogos, formatos
```

- **`app.js`** centraliza el arranque (`App.iniciar`), el registro de eventos, la navegación y la orquestación.
- **`base-datos.js`** es un envoltorio de IndexedDB basado en promesas (`abrir`, `agregar`, `obtener`, `obtenerTodos`, `actualizar`, `eliminar`, `obtenerPorIndice`, `eliminarBatch`, etc.).
- **`ui.js`** maneja vistas, modales, formato de fechas, escape de HTML y creación de tarjetas.
- Los módulos de dominio (**`usuario.js`**, **`glucosa.js`**, **`presion.js`**) encapsulan las operaciones sobre sus almacenes.
- **`graficos.js`**, **`pdf.js`** y **`exportar.js`** son consumidores de datos independientes.
- El estado del usuario activo vive en `app.js` (`usuarioActualId`) y se persiste en localStorage.

### Estructura del proyecto

```text
medidor-glucosa/
├── index.html                     # Única página; contiene todas las vistas
├── manifest.json                  # Manifest de la PWA
├── sw.js                          # Service worker (caché y offline)
├── datos-ejemplo-juan-perez.json  # Datos de demostración (exportación JSON)
├── css/
│   └── estilos.css                # Diseño completo, tokens y responsive
├── js/
│   ├── base-datos.js              # Capa de acceso a IndexedDB
│   ├── usuario.js                 # Perfiles de usuario
│   ├── glucosa.js                 # Dominio de glucosa
│   ├── presion.js                 # Dominio de presión
│   ├── pdf.js                     # Reportes PDF
│   ├── graficos.js                # Gráficos con Chart.js
│   ├── exportar.js                # Exportación e importación JSON
│   ├── ui.js                      # Vistas, tarjetas, formatos, modales
│   └── app.js                     # Arranque y eventos de la interfaz
├── lib/
│   ├── chart.umd.min.js           # Chart.js 4.4.7
│   ├── jspdf.umd.min.js           # jsPDF 2.5.2
│   └── jspdf.plugin.autotable.min.js  # jsPDF-AutoTable 3.8.3
└── icons/
    ├── icon-192.png
    └── icon-512.png
```

### Modelo de datos

Base de datos: **`glucosaMonitorDB`**, versión **1**.

| Almacén | Clave primaria | Índices | Campos |
| --- | --- | --- | --- |
| `usuarios` | `id` (autoIncrement) | — | `id`, `nombre`, `creadoEn` (ISO) |
| `glucosa` | `id` (autoIncrement) | `usuario` → `[usuarioId, fecha]`, `usuarioId` | `id`, `usuarioId`, `valor`, `contexto`, `notas`, `fecha` (ISO) |
| `presion` | `id` (autoIncrement) | `usuario` → `[usuarioId, fecha]`, `usuarioId` | `id`, `usuarioId`, `sistolica`, `diastolica`, `pulso`, `notas`, `fecha` (ISO) |

Ejemplo de una medición de glucosa:

```json
{
  "id": 42,
  "usuarioId": 1,
  "valor": 98,
  "contexto": "desayuno",
  "notas": "En ayunas",
  "fecha": "2026-12-08T07:15:00.000Z"
}
```

El contexto se guarda con estas claves: `desayuno`, `almuerzo` y `cena`. Las importaciones antiguas pueden contener otros valores (por ejemplo `ayunas`); se conservan, pero el gráfico de glucosa solo dibuja los tres contextos del formulario.

### Flujo de una medición

1. El usuario envía el formulario en `index.html`.
2. `app.js` valida los valores y la fecha.
3. Llama al módulo de dominio (`App.Glucosa.registrar` o `App.Presion.registrar`).
4. El módulo agrega el registro a IndexedDB a través de `App.DB.agregar`.
5. Se ejecuta la limpieza de registros de más de un año (`limpiarViejos`).
6. Se muestra el cartel de confirmación con `<dialog>`.
7. Se vuelve al inicio y se recalcula el resumen con las consultas más recientes.

La eliminación de tarjetas usa **delegación de eventos**: un único listener global detecta `.btn-eliminar-tarjeta`, pide confirmación y recarga la vista actual.

### Fechas y zonas horarias

- Los formularios usan `datetime-local`; al guardar, la fecha local se convierte con `new Date(valor).toISOString()` y se almacena en **UTC**.
- Las fechas se muestran con `toLocaleDateString('es-ES', …)` en la zona horaria del dispositivo.
- Los filtros de historial construyen límites UTC (`T00:00:00.000Z` y `T23:59:59.999Z`) para incluir el día completo.
- Los índices compuestos `[usuarioId, fecha]` permiten consultar por rango usando `IDBKeyRange.bound`, aprovechando el orden lexicográfico de las fechas ISO.
- El gráfico mensual calcula el primer y último día del mes seleccionado.

### Gráficos

`graficos.js` destruye la instancia anterior antes de crear una nueva (evita fugas de memoria) y usa una configuración común:

- Leyenda inferior con puntos, tooltips con los colores de la marca y filtrado de valores nulos.
- Rejilla horizontal suave, sin borde ni rejilla vertical.
- Líneas con tensión de 0,35, puntos blancos con borde del color de la serie.
- Unidades por conjunto de datos (`mg/dL`, `mmHg`, `lpm`).

Colores de las series:

| Serie | Color |
| --- | --- |
| Glucosa · antes del desayuno | `#E65100` |
| Glucosa · antes del almuerzo | `#2E7D32` |
| Glucosa · antes de la cena | `#6A1B9A` |
| Presión · sistólica | `#C62828` |
| Presión · diastólica | `#1565C0` |
| Presión · pulso (discontinua) | `#2E7D32` |

Si el mes no tiene registros, se oculta el contenedor del canvas y se muestra el estado vacío.

### Generación de PDF

`pdf.js` consulta las mediciones del periodo y arma el documento con jsPDF:

- Encabezado: título, usuario, periodo y fecha de generación.
- Una sección por tipo de medición, con tabla AutoTable y cabecera en el color de la marca (indigo para glucosa, rojo para presión).
- Orden descendente por fecha, notas con guion cuando están vacías.
- Salto de página automático y pie con “Página X de Y”.
- Nombre del archivo: `reporte-salud-<desde>-a-<hasta>.pdf`.

Todo ocurre en el navegador; el PDF se descarga directamente.

### Exportación e importación

Formato del archivo exportado:

```json
{
  "version": "1.0",
  "exportadoEn": "2026-12-08T12:00:00.000Z",
  "usuario": "Juan Pérez",
  "glucosa": [
    { "id": 1, "usuarioId": 1, "valor": 98, "contexto": "desayuno", "notas": "", "fecha": "2026-12-08T07:15:00.000Z" }
  ],
  "presion": [
    { "id": 1, "usuarioId": 1, "sistolica": 120, "diastolica": 80, "pulso": 72, "notas": "", "fecha": "2026-12-08T07:20:00.000Z" }
  ]
}
```

Reglas de importación:

- El archivo debe ser JSON válido y contener las claves `glucosa` y `presion` (aunque estén vacías); si faltan, se rechaza con “Formato de archivo inválido”.
- Se asignan al **usuario actual**, ignorando `id` y `usuarioId` del archivo.
- Solo se importan registros con fecha dentro de los **últimos 12 meses**.
- No hay deduplicación ni reemplazo: es una fusión con los datos existentes.

### PWA y service worker

- `manifest.json` define nombre, colores (`theme_color: #1A237E`, `background_color: #F5F7FB`), orientación vertical e iconos de 192/512 px con propósito `any maskable`.
- `sw.js` precarga todos los archivos propios y las librerías en la instalación, con rutas relativas (`./…`) para funcionar en subdirectorios como GitHub Pages.
- Estrategia **cache-first**: responde desde caché y, si no encuentra el recurso, va a la red.
- En `install` usa `skipWaiting()` y en `activate` elimina cachés antiguas y llama a `clients.claim()`.
- La versión de caché se controla con la constante `CACHE` (`mi-salud-v3`). **Cada cambio de CSS/JS debe subir esa versión** para que los usuarios reciban los archivos nuevos.

### Accesibilidad y diseño

- HTML semántico (`header`, `main`, `nav`, `section`, `article`, `dialog`), `lang="es"` y enlace **“Saltar al contenido principal”**.
- Etiquetas asociadas a todos los campos, `aria-label` en navegación y acciones con icono, `aria-hidden` en SVG decorativos.
- Diálogos nativos `<dialog>` con `showModal()`, foco atrapado y botones de acción claros.
- Tipografía base de 18 px, botones de 20 px y objetivos táctiles mínimos de **48 px**.
- Contraste WCAG AA (la paleta se mantiene: indigo `#1A237E`, azul `#1565C0`, rojo `#B71C1C`).
- Diseño responsive con ancho máximo de 600 px, `viewport-fit=cover`, safe areas y soporte de `prefers-reduced-motion`.
- Meta `theme-color` y `description` para la instalación y el SEO.

Tokens principales en `css/estilos.css`:

| Token | Valor |
| --- | --- |
| `--color-primario` | `#1A237E` |
| `--color-glucosa` | `#1565C0` |
| `--color-presion` | `#B71C1C` |
| `--color-fondo` | `#F5F7FB` |
| `--color-texto` | `#172038` |
| `--radio` / `--radio-g` | `14px` / `20px` |
| `--touch-min` | `48px` |
| `--max-ancho` | `600px` |

### Retención de datos

Para mantener la base de datos ligera, la app aplica una retención de **12 meses**:

- Al guardar una medición de glucosa se eliminan las mediciones de glucosa del usuario con más de un año de antigüedad; al guardar presión ocurre lo mismo con las de presión (`limpiarViejos`).
- Al importar, se omiten los registros con más de 12 meses.
- El historial y los gráficos solo pueden mostrar, por tanto, el último año.

Si necesitas conservar un historial más largo, **exporta o genera el PDF antes** de que los registros superen el año.

### Compatibilidad

Requiere un navegador moderno con soporte de:

- IndexedDB
- Service Workers
- `<dialog>` nativo
- CSS Custom Properties
- `Intl` / `toLocaleDateString`

Funciona en versiones recientes de Chrome, Edge, Firefox y Safari (iOS 15.4+). El service worker requiere **HTTPS** o `localhost`.

---

## Desarrollo local

No hay dependencias que instalar ni compilación. Solo necesitas servir la carpeta por HTTP (el service worker no funciona con `file://`).

```bash
# Opción 1: Python
python -m http.server 8080

# Opción 2: Node
npx serve .
```

Abre `http://localhost:8080`.

> **Durante el desarrollo**, el service worker puede servir versiones antiguas desde la caché. En DevTools → **Application → Service Workers**, activa **Update on reload** o **Bypass for network**, o pulsa **Unregister** y borra la caché. También puedes subir `CACHE` en `sw.js` en cada cambio.

Comprobación rápida de sintaxis:

```bash
for f in js/*.js sw.js; do node --check "$f"; done
```

En PowerShell:

```powershell
Get-ChildItem js\*.js, sw.js | ForEach-Object { node --check $_.FullName }
```

No hay pruebas automatizadas; la verificación es manual (flujos de alta, edición de nombre, filtros, eliminación, gráficos, PDF, exportación/importación e instalación) además de auditorías de accesibilidad.

---

## Despliegue en GitHub Pages

La app es 100&nbsp;% estática y usa rutas relativas, por lo que funciona en la raíz o en un subdirectorio (`https://usuario.github.io/repositorio/`).

1. Sube el contenido del proyecto a un repositorio de GitHub.
2. Ve a **Settings → Pages**.
3. En **Build and deployment**, elige **Deploy from a branch**.
4. Selecciona la rama (`main`) y la carpeta **`/ (root)`**.
5. Guarda y espera a que GitHub publique el sitio.
6. Abre `https://TU-USUARIO.github.io/medidor-glucosa/`.

Notas:

- GitHub Pages sirve por HTTPS, requisito para el service worker.
- Al actualizar archivos, sube también el cambio de `CACHE` en `sw.js`; los usuarios deben recargar o cerrar y abrir la app para recibir la nueva versión.
- No se necesita `.nojekyll` para esta estructura.

Puedes usar cualquier otro hosting estático (Netlify, Vercel, Cloudflare Pages, un servidor propio). Solo asegúrate de servir por HTTPS.

---

## Datos de ejemplo

El repositorio incluye `datos-ejemplo-juan-perez.json`, una exportación de demostración con:

- **1.133** mediciones de glucosa.
- **523** mediciones de presión.
- Fechas entre junio de 2025 y junio de 2026.
- Contextos variados (`desayuno`, `almuerzo`, `cena`, `ayunas`).

Para probarla:

1. Crea un usuario en la app.
2. Ve a **Exportar → Importar datos**.
3. Selecciona el archivo y pulsa **Importar datos**.

Recuerda que solo se importarán los registros de los últimos 12 meses respecto a la fecha actual.

---

## Limitaciones conocidas

- **Un solo dispositivo:** no hay sincronización ni copia en la nube. Usa exportar/importar para mover datos.
- **Sin edición de mediciones:** solo se pueden eliminar y volver a crear.
- **Retención de 12 meses:** los registros más antiguos se eliminan al guardar una nueva medición del mismo tipo.
- **Importación sin deduplicación:** importar el mismo archivo dos veces duplica los registros recientes.
- **Filtro de fechas:** para que se aplique, deben indicarse **ambas** fechas; con una sola, se muestran todos los registros.
- **Gráfico de glucosa:** solo dibuja los contextos del formulario (`desayuno`, `almuerzo`, `cena`). Otros contextos importados se guardan, pero no se grafican.
- **“Resumen del día”:** muestra las 3 mediciones más recientes, aunque sean de días anteriores.
- **Sin autenticación:** cualquiera con acceso al dispositivo y al navegador puede ver los datos.
- **Almacenamiento del navegador:** limpiar los datos del sitio elimina la información; el modo incógnito también la borra al cerrar la sesión.

---

## Solución de problemas

| Problema | Solución |
| --- | --- |
| Veo una versión antigua de la app | Sube `CACHE` en `sw.js`, recarga con `Ctrl+Shift+R` o desregistra el service worker en DevTools → Application. |
| No aparecen mis datos | Comprueba que estás en el mismo navegador y origen (protocolo, dominio y puerto). Cambiar de `localhost` a GitHub Pages crea otro almacenamiento. |
| Perdí los datos al cambiar de dispositivo | No hay sincronización: restaura un JSON con **Importar datos**. |
| El PDF no se genera | Verifica que **Desde** y **Hasta** estén completos, que existan datos en el periodo y que `lib/jspdf*.js` estén presentes. Revisa la consola. |
| “Formato de archivo inválido” al importar | El JSON debe contener las claves `glucosa` y `presion` (aunque sean listas vacías). |
| No se instala en iPhone | Safari no muestra el aviso de instalación: usa **Compartir → Añadir a pantalla de inicio**. |
| El gráfico está vacío | Selecciona un mes con datos y el tipo correcto. El gráfico de glucosa solo muestra los tres contextos del formulario. |

---

## Créditos y licencia

Librerías de terceros incluidas en `lib/`, con sus respectivas licencias MIT:

- [Chart.js](https://www.chartjs.org/) 4.4.7 — © Chart.js Contributors.
- [jsPDF](https://github.com/parallax/jsPDF) 2.5.2 — © James Hall y colaboradores.
- [jsPDF-AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable) 3.8.3 — © Simon Bengtsson.

El código de la aplicación, los estilos y los iconos SVG son parte de este proyecto. **No se incluye un archivo de licencia**; si deseas reutilizar o publicar el proyecto, añade la licencia que corresponda (por ejemplo, MIT).
