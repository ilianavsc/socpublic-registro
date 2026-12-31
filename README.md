# Bitácora de Microtareas

Bitácora personal multi-plataforma para registrar microtareas (SocPublic, Aviso y similares): saldos combinados, posiciones agrupadas en tandas de 5, pagos reales, tareas en revisión, descartadas, checklist local y Prompt Maestro.

**URL pública (GitHub Pages):** <https://ilianavsc.github.io/socpublic-registro/>

## Qué incluye

- **Saldos por plataforma + total combinado**: lectura desde [`data/plataformas.json`](data/plataformas.json) mostrando cada cuenta (`SocPublic`, `Aviso`) y el total unificado en `₽`.
- **Tandas de 5 con color distintivo**: barra de tandas (`Tanda 1`, `Tanda 2`, `Tanda 3`…) con acento visual propio y separación clara entre **Pagadas** (con suma real en `₽`), **En revisión** y **Descartadas**.
- **Tarjetas compactas por posición**: muestran a primera vista el número de posición, ícono y tipo de tarea, `#ID`, insignia corta de plataforma (`SP` / `AV`), anunciante, estado de pago y monto; los detalles extra (nota corta, plazo, informe, pasos, enlace y checklist) se despliegan al hacer clic.
- **Filtros combinables**: pestañas por estado (`Todas`, `Pagadas`, `En revisión`, `Descartadas`), filtro rápido por plataforma (`Todas | SocPublic | Aviso`), selector de `Tipo` reutilizable entre plataformas y orden por posición o monto.
- **Prompt Maestro multi-plataforma**: texto completo visible en [`data/prompt-maestro.json`](data/prompt-maestro.json) con copia literal en un clic.
- **Almacenamiento 100 % local**: pasos del checklist, respuestas y capturas adjuntas viven solo en este navegador (`localStorage` + IndexedDB), sin backend ni analítica.

## Estructura

```text
.
├── index.html                 # Estructura y vista principal multi-plataforma
├── styles.css                 # Diseño visual, tandas, insignias y adaptación móvil
├── app.js                     # Carga de JSON, saldos, filtros, checklist y visor
├── data/
│   ├── plataformas.json       # Cuentas y saldos por plataforma (SocPublic, Aviso)
│   ├── tasks.json             # Tareas por posición, plataforma, tanda y descartadas
│   └── prompt-maestro.json    # Prompt Maestro neutral multi-plataforma
├── assets/
│   ├── favicon.svg
│   ├── fonts/                 # Fuentes WOFF2 autoalojadas (Fraunces, DM Sans, JetBrains Mono)
│   └── tasks/                 # Capturas de referencia opcionales
├── .nojekyll
└── README.md
```

## Esquema de datos

### `data/plataformas.json`

Registra el saldo y metadatos de cada cuenta (por ejemplo `socpublic` y `aviso`). La barra superior calcula automáticamente el total combinado sumando `saldo_total`.

### `data/tasks.json`

Cada tarea incluye:

- `plataforma`: clave corta en minúsculas (`"socpublic"`, `"aviso"`, etc.).
- `prioridad` y `tanda`: posición global (`1`, `2`, `3`…) y tanda de 5 (`1`, `2`, `3`…).
- `estado`: `"hecha"`, `"seleccionada"`, `"pendiente"` o prefijo `"descartada_..."`.
- `estado_pago`: `"pagada"` o `"en_revision"`.
- `pago` y `monto`: etiqueta visible y valor numérico real (o `null`).
- `tipo` y `tipo_etiqueta`: claves reutilizables entre plataformas (`yt-ver`, `yt-suscripcion`, `yt-ver-like-sub`, `yt-ver-like-comentario`, `tg-vista`, `tg-yt-ver-sub`, `kick-suscripcion`, `steam-wishlist`, etc.).
- `imagen`: ruta a captura opcional o `null`.

## Probar en local

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Luego abre <http://127.0.0.1:8765/>.

## Publicación

Sitio 100 % estático publicado desde la rama `main` mediante GitHub Pages (`.nojekyll` evita el procesado de Jekyll).
