# SocPublic Registro

Bitácora personal, checklist ejecutable y Prompt Maestro de tareas SocPublic: una página estática, sin build ni servidor propio, para seguir la ruta de trabajo, marcar pasos, adjuntar evidencias, cerrar cada tarea solo cuando la comprobación esté completa y seleccionar el próximo lote con un prompt listo para copiar.

**URL pública:** <https://ilianavsc.github.io/socpublic-registro/>

## Qué incluye

- **Checklist ejecutable en orden de prioridad**: `#2472355` STEAM → `#3090986` TG todo lo demás → `#3032318` TG canal → `#2943172` Deep Ch → `#2553644` YouTube.
- **Pasos marcables** para cada tarea. El progreso se actualiza en vivo y se conserva.
- **Comprobaciones de entrega** con tres tipos de campo:
  - `captura`: sube una imagen como evidencia (se previsualiza y se puede ampliar, cambiar o quitar).
  - `url`: enlace validado; si omites el protocolo, se completa con `https://`.
  - `respuesta`: texto para pegar la respuesta que vas a enviar.
- **Cierre bloqueado**: «Marcar como hecha» solo se activa cuando todos los pasos y todas las comprobaciones obligatorias están completos. Los campos opcionales no bloquean.
- Al cerrar una tarea se abre automáticamente la siguiente de la ruta. También puedes reabrir una tarea hecha conservando su checklist y sus evidencias.
- **Deshacer** inmediatamente después de cerrar o reabrir una tarea.
- **Biblioteca de referencia**: las 5 tarjetas con ID, título, pago, plazos, repetición, pasos, informe, captura original y enlace al recurso. Filtro por estado (todas, seleccionadas, hechas), orden por pago y restablecer vista.
- **Resumen en vivo**: tareas hechas, importes, próximo paso, progreso y visor de capturas.
- **Prompt Maestro SocPublic**: sección con fondo azul propio que muestra el prompt completo desde JSON y un botón **«Copiar prompt»** que copia el texto literal, con confirmación accesible y método alternativo si la API del portapapeles no está disponible.
- **Todo local**: estados, checklist, respuestas y capturas se guardan en este navegador. No hay backend, cuentas, analítica ni peticiones a terceros.
- Diseño adaptable a escritorio, tableta y móvil; foco visible, teclado, etiquetas semánticas, avisos accesibles y respeto por `prefers-reduced-motion`.
- Fuentes autoalojadas (sin CDN): Fraunces, DM Sans y JetBrains Mono.

## Estructura

```text
.
├── index.html                 # Estructura y contenido accesible
├── styles.css                 # Diseño, animaciones y adaptación
├── app.js                     # Checklist, estados, evidencias, filtros y visor
├── data/
│   ├── prompt-maestro.json    # Prompt Maestro: título y texto literal
│   └── tasks.json             # Fuente de verdad de las tareas y comprobaciones
├── assets/
│   ├── favicon.svg
│   ├── fonts/                 # Fuentes WOFF2 y licencias OFL
│   └── tasks/
│       ├── 2472355.png
│       ├── 3090986.png
│       ├── 3032318.png
│       ├── 2943172.png
│       └── 2553644.png
├── .nojekyll
└── README.md
```

## Prompt Maestro SocPublic

El texto que se muestra y se copia vive en [`data/prompt-maestro.json`](data/prompt-maestro.json):

```json
{
  "id": "prompt-maestro-socpublic",
  "titulo": "Prompt Maestro SocPublic",
  "texto": "Actúa como selector de tareas para SocPublic..."
}
```

- El botón **«Copiar prompt»** deposita el valor exacto de `texto` mediante un evento `copy` con `text/plain`, sin añadir saltos de línea, espacios ni formato. Así se conservan también los saltos LF en Windows. Si ese método no está disponible o falla, recurre a `navigator.clipboard.writeText()`; el portapapeles del sistema puede normalizar los saltos a CRLF en esa alternativa.
- Al copiar, el botón y el estado accesible (`role="status"`) confirman «Prompt copiado al portapapeles.» durante unos segundos. Si todos los métodos fallan, se avisa y se selecciona el texto visible para copiarlo manualmente.
- El texto se muestra íntegro en un `<pre>` con desplazamiento interno. Para cambiar el prompt, edita únicamente `texto` en el JSON; no hace falta tocar HTML ni JS. Conserva los saltos de línea y la puntuación tal como quieras que se copien.
- La sección se carga de forma independiente al checklist: si el JSON del prompt fallara, el resto de la página sigue funcionando y el botón permanece desactivado con un aviso.

## Actualizar las tareas

Edita [`data/tasks.json`](data/tasks.json). Cada tarea tiene este formato:

```json
{
  "id": "2472355",
  "titulo": "Agregar juego de STEAM a la lista de deseos (Reutilizable)",
  "pago": "15,00 ₽",
  "estado": "seleccionada",
  "prioridad": 1,
  "tiempo_informe": "6 horas",
  "repeticion": "una vez cada 2 semanas",
  "enlace": "https://www.twitch.tv/xop0",
  "pasos": ["VPN fuera de CEI + captura 2ip.ru", "..."],
  "informe": "Captura IP no-CEI + captura Steam no-CEI + captura juego...",
  "imagen": "assets/tasks/2472355.png",
  "comprobaciones": [
    {
      "id": "captura-ip",
      "tipo": "captura",
      "etiqueta": "IP fuera de la CEI",
      "ayuda": "Captura de 2ip.ru con una IP de un país permitido.",
      "requerido": true
    },
    {
      "id": "url-steam",
      "tipo": "url",
      "etiqueta": "Enlace del juego o de tu perfil",
      "marcador": "https://store.steampowered.com/...",
      "ayuda": "Opcional. Guárdalo si quieres tener la referencia a mano.",
      "requerido": false
    },
    {
      "id": "respuesta-steam",
      "tipo": "respuesta",
      "etiqueta": "Cuenta y juego elegido",
      "marcador": "Ej.: mi_usuario · Nombre del juego",
      "requerido": false
    }
  ]
}
```

Reglas:

- `prioridad` define el orden del checklist y de la consola «Siguiente en la ruta» (menor primero). Los IDs deben ser únicos.
- `estado` admite `seleccionada` o `hecha` como valor inicial. Lo guardado en el navegador tiene prioridad.
- `comprobaciones` es una lista de campos con `id` único dentro de la tarea, `tipo` (`captura`, `url` o `respuesta`), `etiqueta`, `requerido` y, opcionalmente, `ayuda` y `marcador` (placeholder).
- Las capturas se guardan en **IndexedDB**, no en `localStorage`. Cada archivo debe ser una imagen de hasta 12 MB.
- Las URL aceptan `http://` o `https://`. Al salir del campo se normaliza un dominio sin protocolo añadiendo `https://`; una URL inválida se marca y bloquea el cierre si es obligatoria.
- Los campos `opcional` se pueden rellenar o dejar vacíos; no bloquean «Marcar como hecha».
- Para añadir una tarea, crea su captura de referencia en `assets/tasks/<id>.png` y actualiza `imagen`. Si cambias las dimensiones, ajusta `IMAGE_SIZES` en `app.js` (no es obligatorio para que funcione).
- Si una tarea antigua pasó a `hecha` sin checklist, se puede reabrir; a partir de ahí el cierre vuelve a exigir la comprobación.

## Dónde se guarda el avance

| Dato | Almacén | Clave |
| --- | --- | --- |
| Estado de cada tarea | `localStorage` | `socpublic-registro:estado:v1` |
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

La página carga el JSON con `fetch`, así que necesita un servidor HTTP (no funciona abriendo `index.html` con `file://`):

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Después abre <http://127.0.0.1:8765/>.

## Publicación

El sitio se publica desde la rama `main` mediante GitHub Pages. Al ser 100 % estático, no requiere compilación ni acciones de GitHub. `.nojekyll` evita el procesado de Jekyll.

## Créditos

- Tipografías [DM Sans](https://fonts.google.com/specimen/DM+Sans), [Fraunces](https://fonts.google.com/specimen/Fraunces) y [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono), autoalojadas bajo SIL Open Font License 1.1. Las licencias están en `assets/fonts/`.
- Capturas y datos de las tareas: facilitados por la persona propietaria de esta bitácora.
