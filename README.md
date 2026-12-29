# SocPublic Registro

Bitácora personal, checklist ejecutable y Prompt Maestro para las tareas de SocPublic. Estado actual: **1 tarea seleccionada** (`#3203236`, Suscribirte al canal), **4 espacios pendientes** y **1 tarea descartada** (`#3147549`, `descartada_enlace_roto`) conservada en el archivo de descartes.

**URL pública:** <https://ilianavsc.github.io/socpublic-registro/>

## Qué incluye

- **5 plazas**: 1 tarea seleccionada (`#3203236`) y 4 espacios vacíos con estado `pendiente`.
- **Archivo de descartes**: `#3147549` se conserva con estado `descartada_enlace_roto`. Se puede consultar en el filtro **Descartadas**, con la etiqueta «Descartada · Enlace roto». No ocupa una de las 5 plazas, no aparece en el checklist y no suma en los contadores ni en los importes.
- **Filtros por estado**: Todas (5), Seleccionadas (1), Pendientes (4), Hechas (0) y Descartadas (1). «Todas» muestra las 5 plazas activas/pendientes; el archivo de descartes se consulta en su propio filtro.
- **Checklist ejecutable** de `#3203236`: 2 pasos marcables, progreso en vivo y cierre bloqueado hasta completar la captura obligatoria.
- **Comprobación de entrega** de `#3203236`: una captura de pantalla donde se vean la suscripción al canal y la reacción en la publicación (obligatoria).
- **Pago no indicado**: la captura de `#3203236` no muestra importe; el registro lo muestra como «No indicado» y no inventa una cifra. Los totales económicos no lo suman.
- **Cierre y reapertura**: «Marcar como hecha» se activa cuando el checklist está completo. Al cerrar, la ruta activa se marca como completada; puedes reabrir la tarea conservando sus pasos y capturas. Existe «Deshacer» inmediato.
- **Progreso independiente de los huecos y descartes**: el resumen y la ruta cuentan solo la tarea activa (1). Los 4 espacios pendientes no bloquean la ruta ni cuentan como tareas hechas; las tareas descartadas tampoco.
- **Prompt Maestro SocPublic** con las reglas duras actuales, texto completo visible y botón **«Copiar prompt»** que copia literalmente el texto de `data/prompt-maestro.json`.
- **Visor de capturas**: amplía la captura de referencia de la tarea y las evidencias que adjuntes.
- **Todo local**: estados, checklist, respuestas y capturas se guardan en este navegador. No hay backend, cuentas, analítica ni peticiones a terceros.
- Diseño adaptable, teclado, foco visible, etiquetas semánticas, avisos accesibles y respeto por `prefers-reduced-motion`.
- Fuentes autoalojadas (sin CDN): Fraunces, DM Sans y JetBrains Mono.

## Estado actual del registro

| Plaza | Estado | Contenido |
| --- | --- | --- |
| 01 | `seleccionada` | `#3203236` · Suscribirte al canal · pago no indicado · 5 minutos para informar |
| 02–05 | `pendiente` | Vacías |
| Archivo | `descartada_enlace_roto` | `#3147549` · Registro Hotskins · 14,00 ₽ · enlace roto |

Las tareas y capturas anteriores (`2472355`, `3090986`, `3032318`, `2553644`, `2943172`; y la referencia a `3200194`) se eliminaron del registro. Se conservan `assets/tasks/3147549.png` (para la ficha descartada) y `assets/tasks/3203236.png` (tarea activa).

## Estructura

```text
.
├── index.html                 # Estructura y contenido accesible
├── styles.css                 # Diseño, animaciones y adaptación
├── app.js                     # Checklist, estados, evidencias, filtros y visor
├── data/
│   ├── prompt-maestro.json    # Prompt Maestro: título y texto literal
│   └── tasks.json             # 1 activa + 4 espacios + 1 descartada
├── assets/
│   ├── favicon.svg
│   ├── fonts/                 # Fuentes WOFF2 y licencias OFL
│   └── tasks/
│       ├── 3203236.png        # Captura de Suscribirte al canal
│       └── 3147549.png        # Captura archivada de Registro Hotskins
├── .nojekyll
└── README.md
```

## Prompt Maestro SocPublic

El texto que se muestra y se copia vive en [`data/prompt-maestro.json`](data/prompt-maestro.json). Incluye las reglas duras actuales:

- Descartar VK / VKontakte (`vk.com`, `vk.ru`).
- Descartar Twitter/X (`x.com`).
- Descartar tareas que pidan compartir, repost o share en redes.
- Descartar si supera **10 acciones atómicas** (contando cada like, clic, registro, suscripción o vinculación individual).
- Descartar si exige instalar o usar una **app móvil** (Android/iOS).
- Descartar si menciona **Ozon** o exige un **número de teléfono ruso**.
- Se retiró la regla antigua de «más de 5 pasos»; el límite duro vigente es de 10 acciones.

Se mantienen la sección de rojos (penalizan, no descartan), la priorización por pago/Reutilizable/Rápido y la salida obligatoria con Top 5 y lista de descartadas. Para cambiar el prompt, edita solo `texto` en el JSON; el botón **«Copiar prompt»** usa el contenido exacto, conserva los saltos de línea y tiene un método alternativo si el portapapeles principal falla.

## Actualizar las tareas

Edita [`data/tasks.json`](data/tasks.json). La tarea activa actual tiene esta forma:

```json
{
  "id": "3203236",
  "titulo": "Suscribirte al canal",
  "pago": "No indicado",
  "estado": "seleccionada",
  "prioridad": 1,
  "tiempo_informe": "5 minutos",
  "repeticion": "No indicada",
  "enlace": "https://t.me/tarsko",
  "pasos": [
    "Suscribirse a https://t.me/tarsko",
    "Poner cualquier reacción en la publicación"
  ],
  "informe": "Captura de pantalla donde se vea la suscripción y la reacción.",
  "imagen": "assets/tasks/3203236.png",
  "comprobaciones": [
    {
      "id": "captura-suscripcion",
      "tipo": "captura",
      "etiqueta": "Captura · Suscripción y reacción",
      "ayuda": "Sube la captura donde se vean la suscripción al canal y la reacción en la publicación.",
      "requerido": true
    }
  ]
}
```

Un espacio vacío se representa así (sin id y con los campos de texto y listas vacíos):

```json
{
  "id": null,
  "titulo": "",
  "pago": "",
  "estado": "pendiente",
  "prioridad": 2,
  "tiempo_informe": "",
  "repeticion": "",
  "enlace": "",
  "pasos": [],
  "informe": "",
  "imagen": "",
  "comprobaciones": []
}
```

Reglas:

- Las tareas activas (`estado`: `seleccionada` o `hecha`) deben tener `id` único y todos los campos obligatorios. Se muestran en el checklist y en la biblioteca; los filtros, el resumen, la ruta y el orden por pago operan sobre ellas.
- Los espacios `pendiente` no llevan `id` ni contenido. Aparecen al final de la biblioteca (y en **Pendientes**), pero no en el checklist ni en la ruta activa.
- Para **descartar** una tarea, conserva su objeto completo, su `id` y su captura, y cambia `estado` por un valor que empiece por `descartada_` (por ejemplo `descartada_enlace_roto`). La app lo interpreta como descarte: la ficha pasa a **Descartadas**, con la etiqueta legible «Descartada · Enlace roto», y queda fuera de las 5 plazas, del checklist, de los totales y del orden por pago. El estado literal se conserva en `data/estado` de la tarjeta y en el pie de la ficha.
- `prioridad` ordena las tareas activas y los espacios pendientes. El archivo de descartes se muestra en el orden del JSON.
- `comprobaciones` admite tipos `captura`, `url` y `respuesta`; solo las marcadas con `"requerido": true` bloquean el cierre. Las capturas de evidencia se guardan en IndexedDB (máximo 12 MB por imagen); las URL se validan y normalizan; las respuestas son texto libre.
- Si cambias la captura de referencia de una tarea, actualiza también `IMAGE_SIZES` en `app.js` (no es obligatorio para que funcione).
- Los avances guardados de IDs que ya no están en `tasks.json` no se muestran en el registro. Los de una tarea descartada tampoco se cargan en el checklist activo. Para empezar de cero en un navegador con datos antiguos, usa las instrucciones de limpieza de la sección siguiente.

## Dónde se guarda el avance

| Dato | Almacén | Clave |
| --- | --- | --- |
| Estado de las tareas activas | `localStorage` | `socpublic-registro:estado:v1` |
| Pasos y campos de texto | `localStorage` | `socpublic-registro:checklist:v1` |
| Capturas adjuntas | IndexedDB | Base `socpublic-registro:evidencias:v1`, almacén `capturas` |

Nada de esto se envía a GitHub ni a otro servidor: vive solo en el perfil del navegador que uses. Los cambios de estado y del checklist se sincronizan entre pestañas abiertas; las capturas adjuntas se leen del almacén local al cargar.

Para borrar todo el avance manualmente, abre la consola del navegador:

```js
localStorage.removeItem("socpublic-registro:estado:v1");
localStorage.removeItem("socpublic-registro:checklist:v1");
indexedDB.deleteDatabase("socpublic-registro:evidencias:v1");
location.reload();
```

## Probar en local

La página carga los JSON con `fetch`, así que necesita un servidor HTTP (no funciona abriendo `index.html` con `file://`):

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Después abre <http://127.0.0.1:8765/>.

## Publicación

El sitio se publica desde la rama `main` mediante GitHub Pages. Al ser 100 % estático, no requiere compilación ni acciones de GitHub. `.nojekyll` evita el procesado de Jekyll.

## Créditos

- Tipografías [DM Sans](https://fonts.google.com/specimen/DM+Sans), [Fraunces](https://fonts.google.com/specimen/Fraunces) y [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono), autoalojadas bajo SIL Open Font License 1.1. Las licencias están en `assets/fonts/`.
- Captura y datos de las tareas: facilitados por la persona propietaria de esta bitácora.
