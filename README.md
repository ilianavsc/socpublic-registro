# SocPublic Registro

Bitácora personal, checklist ejecutable y Prompt Maestro para las tareas de SocPublic. El registro está reiniciado: hay **1 tarea seleccionada** (`#3147549`, Registro Hotskins) y **4 espacios pendientes** en la biblioteca.

**URL pública:** <https://ilianavsc.github.io/socpublic-registro/>

## Qué incluye

- **5 espacios de registro**: 1 tarea seleccionada y 4 espacios vacíos con estado `pendiente`.
- **Filtros por estado**: Todas (5), Seleccionadas (1), Pendientes (4) y Hechas (0). La biblioteca muestra la tarea activa y, debajo, los huecos pendientes ordenados por su número de espacio. El orden por pago se aplica a las tareas activas.
- **Checklist ejecutable** para la tarea seleccionada: 6 pasos marcables, progreso en vivo y cierre bloqueado hasta completar todos los pasos y las comprobaciones obligatorias.
- **Comprobaciones de entrega** de #3147549:
  - Captura 1: 150 monedas acreditadas (obligatoria).
  - Captura 2: gasto exitoso en el sitio (obligatoria).
  - URL del sitio o de Bonuses (opcional).
  - Cuenta/correo y detalle del gasto (opcional).
- **Cierre y reapertura**: «Marcar como hecha» se activa cuando el checklist está completo. Al cerrar, la ruta activa se marca como completada; puedes reabrir la tarea conservando sus pasos y capturas. Existe «Deshacer» inmediato.
- **Progreso independiente de los huecos**: el resumen y la ruta cuentan la tarea activa (1). Los 4 espacios pendientes no bloquean la ruta ni cuentan como tareas hechas; se muestran como «1 de 5 seleccionadas · 4 pendientes».
- **Prompt Maestro SocPublic** actualizado con las reglas duras actuales, texto completo visible y botón **«Copiar prompt»** que copia literalmente el texto vigente de `data/prompt-maestro.json`.
- **Visor de capturas**: amplía la captura de referencia de la tarea y las evidencias que adjuntes.
- **Todo local**: estados, checklist, respuestas y capturas se guardan en este navegador. No hay backend, cuentas, analítica ni peticiones a terceros.
- Diseño adaptable, teclado, foco visible, etiquetas semánticas, avisos accesibles y respeto por `prefers-reduced-motion`.
- Fuentes autoalojadas (sin CDN): Fraunces, DM Sans y JetBrains Mono.

## Estado actual del registro

| Espacio | Estado | Contenido |
| --- | --- | --- |
| 01 | `seleccionada` | `#3147549` · Registro Hotskins · 14,00 ₽ · 30 minutos para informar |
| 02–05 | `pendiente` | Vacíos |

Las tareas y capturas anteriores (`2472355`, `3090986`, `3032318`, `2553644`, `2943172`; y la referencia a `3200194`) se eliminaron del JSON y de `assets/tasks/`. La única captura de referencia actual es `assets/tasks/3147549.png`.

## Estructura

```text
.
├── index.html                 # Estructura y contenido accesible
├── styles.css                 # Diseño, animaciones y adaptación
├── app.js                     # Checklist, estados, evidencias, filtros y visor
├── data/
│   ├── prompt-maestro.json    # Prompt Maestro: título y texto literal
│   └── tasks.json             # 1 tarea activa + 4 espacios pendientes
├── assets/
│   ├── favicon.svg
│   ├── fonts/                 # Fuentes WOFF2 y licencias OFL
│   └── tasks/
│       └── 3147549.png        # Captura de Registro Hotskins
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

Edita [`data/tasks.json`](data/tasks.json). Una tarea activa tiene esta forma:

```json
{
  "id": "3147549",
  "titulo": "Registro Hotskins",
  "pago": "14,00 ₽",
  "estado": "seleccionada",
  "prioridad": 1,
  "tiempo_informe": "30 minutos",
  "repeticion": "No indicada",
  "enlace": "https://long-voyage.com/?l=1889813",
  "pasos": [
    "Abrir https://long-voyage.com/?l=1889813 en la barra de direcciones",
    "Registrarse por correo",
    "Ir a Bonuses (Бонусы)",
    "Vincular Telegram desde la app de escritorio",
    "Reclamar el bono de 150 monedas",
    "Gastar las 150 monedas en el sitio"
  ],
  "informe": "Captura 1: 150 monedas acreditadas. Captura 2: gasto exitoso en el sitio.",
  "imagen": "assets/tasks/3147549.png",
  "comprobaciones": [
    {
      "id": "captura-150",
      "tipo": "captura",
      "etiqueta": "Captura 1 · 150 monedas acreditadas",
      "ayuda": "Sube la captura donde se vean las 150 monedas acreditadas tras reclamar el bono.",
      "requerido": true
    },
    {
      "id": "captura-gasto",
      "tipo": "captura",
      "etiqueta": "Captura 2 · Gasto exitoso",
      "ayuda": "Sube la captura donde se vea que las 150 monedas se gastaron con éxito en el sitio.",
      "requerido": true
    },
    {
      "id": "url-sitio",
      "tipo": "url",
      "etiqueta": "Enlace del sitio o de Bonuses",
      "marcador": "https://long-voyage.com/?l=1889813",
      "ayuda": "Opcional. Puedes guardar la URL que usaste.",
      "requerido": false
    },
    {
      "id": "respuesta-cuenta",
      "tipo": "respuesta",
      "etiqueta": "Cuenta o correo y detalle del gasto",
      "marcador": "Ej.: correo@… · gasto en …",
      "ayuda": "Opcional. Te ayudará a recordar con qué cuenta hiciste el registro.",
      "requerido": false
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
- Los espacios `pendiente` no llevan `id` ni contenido. Aparecen al final de la biblioteca (y en el filtro **Pendientes**), pero no en el checklist ni en la ruta activa. Para convertirlos en tarea, rellena sus campos, asígnale un `id` y cambia `estado` a `seleccionada`.
- `prioridad` ordena las tareas activas y los espacios pendientes.
- `comprobaciones` admite tipos `captura`, `url` y `respuesta`; solo las marcadas con `"requerido": true` bloquean el cierre. Las capturas de evidencia se guardan en IndexedDB (máximo 12 MB por imagen); las URL se validan y normalizan; las respuestas son texto libre.
- Si cambias la captura de referencia de una tarea, actualiza también `IMAGE_SIZES` en `app.js` (no es obligatorio para que funcione).
- Los avances guardados de IDs que ya no están en `tasks.json` no se muestran en el registro nuevo. Para empezar de cero en un navegador con datos antiguos, usa las instrucciones de limpieza de la sección siguiente.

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
- Captura y datos de la tarea: facilitados por la persona propietaria de esta bitácora.
