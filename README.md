# SocPublic Registro

Bitácora personal de tareas SocPublic: una página estática, sin build ni dependencias de servidor, para revisar el estado, el pago, los plazos, los pasos, el informe y la captura de cada tarea.

**URL pública:** <https://ilianavsc.github.io/socpublic-registro/>

## Qué incluye

- Vista de tarjetas con las 5 tareas iniciales.
- Filtro por estado: todas, seleccionadas y hechas.
- Orden por pago: de mayor a menor o de menor a mayor.
- Resumen en vivo de tareas completadas, valor hecho y valor pendiente.
- Botón «Marcar como hecha» en cada tarjeta y opción para reabrir la tarea.
- Aviso con opción de deshacer después de cada cambio.
- Visor ampliado de las capturas originales, con cierre por Escape, botón o fondo.
- Persistencia del avance en `localStorage` (clave `socpublic-registro:estado:v1`) y sincronización entre pestañas.
- Diseño adaptable a escritorio, tableta y móvil; foco visible, etiquetas semánticas y soporte para movimiento reducido.
- Fuentes autoalojadas: la página no depende de CDN, rastreadores ni peticiones a terceros.

## Estructura

```text
.
├── index.html                 # Estructura y contenido accesible
├── styles.css                 # Diseño, animaciones y adaptación
├── app.js                     # Carga de JSON, estado, filtros, visor y localStorage
├── data/
│   └── tasks.json             # Fuente de verdad de las tareas
├── assets/
│   ├── favicon.svg
│   ├── fonts/                 # Fuentes WOFF2 y licencias OFL
│   └── tasks/
│       ├── 3032318.png
│       ├── 2943172.png
│       ├── 3090986.png
│       ├── 2553644.png
│       └── 2472355.png
├── .nojekyll
└── README.md
```

## Actualizar las tareas

Edita [`data/tasks.json`](data/tasks.json). Cada tarea usa este formato:

```json
{
  "id": "3032318",
  "titulo": "Suscríbete al canal de Telegram",
  "pago": "1,00 ₽",
  "estado": "seleccionada",
  "tiempo_informe": "3 horas",
  "repeticion": "una vez cada 3 horas",
  "enlace": "https://t.me/filosof_bogat",
  "pasos": ["Suscribirse al canal"],
  "informe": "Nombre del intercambio del mensaje fijado",
  "imagen": "assets/tasks/3032318.png"
}
```

- `estado` admite `seleccionada` o `hecha` como valor inicial. Lo guardado en el navegador tiene prioridad.
- El orden por pago se calcula a partir del número de `pago`; el símbolo `₽` se muestra tal cual.
- Para añadir una tarea, crea su captura en `assets/tasks/<id>.png` y actualiza `imagen`.
- Si añades una captura con otras dimensiones, actualiza también `IMAGE_SIZES` en `app.js` para reservar bien el espacio; no es obligatorio para que funcione.
- Los identificadores deben ser únicos. El resto de campos de texto se inserta con `textContent`, nunca como HTML.

## Probar en local

La página carga el JSON con `fetch`, así que necesita un servidor HTTP (no funciona abriendo `index.html` con `file://`):

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Después abre <http://127.0.0.1:8765/>.

Para comprobar la persistencia: marca una tarea como hecha, recarga la página y verifica que sigue marcada. Para borrar todo el avance manualmente desde la consola del navegador:

```js
localStorage.removeItem("socpublic-registro:estado:v1");
location.reload();
```

## Publicación

El sitio se publica desde la rama `main` mediante GitHub Pages. Al ser 100 % estático, no requiere compilación ni acciones de GitHub. `.nojekyll` evita el procesado de Jekyll.

## Créditos

- Tipografías [DM Sans](https://fonts.google.com/specimen/DM+Sans), [Fraunces](https://fonts.google.com/specimen/Fraunces) y [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono), autoalojadas bajo SIL Open Font License 1.1. Las licencias están en `assets/fonts/`.
- Capturas y datos de las tareas: facilitados por la persona propietaria de esta bitácora.
